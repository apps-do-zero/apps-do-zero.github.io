/*
  Para adicionar um app novo, inclua um item no INÍCIO da lista APPS.
  status: "no-ar" (tem link e botão) ou "em-breve" (só o badge).
  O primeiro app "no-ar" da lista é o mais novo e ganha o botão verde.
*/
var APPS = [
  {
    nome: "Cofre Zero",
    frase: "Gere senhas fortes direto no navegador. Nada é guardado.",
    link: "https://apps-do-zero.github.io/cofre-zero/",
    status: "no-ar"
  },
  {
    nome: "Foco Zero",
    frase: "Um Pomodoro simples para você manter o foco.",
    link: "",
    status: "em-breve"
  },
  {
    nome: "Pasta Zero",
    frase: "Organize a sua pasta de Downloads sem esforço.",
    link: "",
    status: "em-breve"
  }
];

/* Ícones Lucide (traço 1.75), embutidos para não carregar nada de fora. */
var SVG_ABRE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var ICONES = {
  instagram: SVG_ABRE + '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>',
  tiktok: SVG_ABRE + '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  linkedin: SVG_ABRE + '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>'
};

var ICONE_SETA = SVG_ABRE + '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

var REDES = [
  { nome: "Instagram", icone: "instagram", link: "https://www.instagram.com/apps.do.zero/" },
  { nome: "TikTok", icone: "tiktok", link: "https://www.tiktok.com/@apps.do.zero" },
  { nome: "LinkedIn", icone: "linkedin", link: "https://www.linkedin.com/in/rafael-dozero-241019458/" }
];

function el(tag, classe, texto) {
  var e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto) e.textContent = texto;
  return e;
}

function titulo(nome) {
  var h = el("h3", "card-title", nome);
  h.appendChild(el("span", "us", "_"));
  return h;
}

var reduzMovimento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* No PC a entrada é mais longa e cheia de etapas (o CSS faz o resto). */
var ehPC = window.matchMedia && window.matchMedia("(min-width: 960px)").matches;

/* Revela cada card quando ele entra na tela. */
var observador = null;
if (!reduzMovimento && "IntersectionObserver" in window) {
  observador = new IntersectionObserver(function (itens) {
    itens.forEach(function (item) {
      if (item.isIntersecting) {
        item.target.classList.add("in");
        observador.unobserve(item.target);
      }
    });
  }, { threshold: 0.15 });
}

function revelar(li, atraso) {
  if (!observador) return;
  li.classList.add("reveal");
  li.style.transitionDelay = atraso + "ms";
  li.style.setProperty("--d", atraso + "ms");
  /* O atraso vale só para a entrada; depois disso o hover não pode herdá-lo. */
  li.addEventListener("transitionend", function limpar(e) {
    if (e.target !== li || e.propertyName !== "opacity") return;
    li.style.transitionDelay = "";
    li.removeEventListener("transitionend", limpar);
  });
  observador.observe(li);
}

function enderecoCurto(link) {
  return link.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function criarPrevia(app) {
  var prev = el("a", "preview");
  prev.href = app.link;
  prev.tabIndex = -1;
  prev.setAttribute("aria-hidden", "true");

  var barra = el("div", "preview-bar");
  barra.appendChild(el("i"));
  barra.appendChild(el("i"));
  barra.appendChild(el("i"));
  barra.appendChild(el("span", "preview-url", enderecoCurto(app.link)));
  prev.appendChild(barra);

  var vista = el("div", "preview-view");
  var frame = document.createElement("iframe");
  frame.src = app.link;
  frame.loading = "lazy";
  frame.tabIndex = -1;
  frame.title = "Prévia de " + app.nome;
  frame.setAttribute("sandbox", "allow-scripts allow-same-origin");
  vista.appendChild(frame);
  prev.appendChild(vista);
  return prev;
}

/* Janelinha vazia para os apps que ainda vêm (só aparece no PC). */
function criarMolde() {
  var molde = el("div", "preview preview-soon");
  molde.setAttribute("aria-hidden", "true");

  var barra = el("div", "preview-bar");
  barra.appendChild(el("i"));
  barra.appendChild(el("i"));
  barra.appendChild(el("i"));
  barra.appendChild(el("span", "preview-url", "em construção"));
  molde.appendChild(barra);

  var vista = el("div", "preview-view");
  var linha = el("p", "molde-texto", "construindo");
  linha.appendChild(el("span", "us cursor", "_"));
  vista.appendChild(linha);
  molde.appendChild(vista);
  return molde;
}

/* Atalho de teclado: a tecla A abre o app mais novo. */
var linkAtalho = "";
document.addEventListener("keydown", function (e) {
  if (!linkAtalho || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat) return;
  var alvo = e.target;
  if (alvo && (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName))) return;
  if (e.key === "a" || e.key === "A") window.location.href = linkAtalho;
});

function renderApps() {
  var ul = document.getElementById("apps");
  var primarioFeito = false;

  APPS.forEach(function (app, i) {
    var noAr = app.status === "no-ar" && app.link;
    var li = el("li", noAr ? "card card-live" : "card card-soon");
    var cab = el("div", "card-head");
    cab.appendChild(titulo(app.nome));
    cab.appendChild(noAr ? el("span", "badge badge-ok", "no ar") : el("span", "badge", "em breve"));

    li.appendChild(cab);
    li.appendChild(el("p", "card-text", app.frase));

    if (noAr) {
      li.appendChild(criarPrevia(app));

      var a = el("a", "btn", "Abrir");
      a.insertAdjacentHTML("beforeend", ICONE_SETA);
      a.href = app.link;
      a.setAttribute("aria-label", "Abrir " + app.nome);
      if (!primarioFeito) {
        a.className = "btn btn-primary";
        a.setAttribute("aria-keyshortcuts", "A");
        a.appendChild(el("kbd", "atalho", "A"));
        linkAtalho = app.link;
        primarioFeito = true;
      }
      li.appendChild(a);
    } else {
      li.appendChild(criarMolde());
    }
    ul.appendChild(li);
    /* No PC os cards entram em fila, depois do topo; no celular, logo que aparecem. */
    revelar(li, ehPC ? 800 + i * 220 : (i === 0 ? 0 : 60));
  });
}

/* Resumo: quantos apps estão no ar e quantos vêm por aí. */
function renderStatus() {
  var ul = document.getElementById("status");
  var noAr = APPS.filter(function (a) { return a.status === "no-ar" && a.link; }).length;
  var breve = APPS.length - noAr;

  [[noAr + (noAr === 1 ? " app no ar" : " apps no ar"), "badge badge-ok"],
   [breve + " em breve", "badge"]].forEach(function (par, k) {
    var li = el("li");
    li.style.setProperty("--k", k);
    li.appendChild(el("span", par[1], par[0]));
    ul.appendChild(li);
  });
}

/* Digita o texto letra por letra. O que falta digitar já ocupa espaço (sem pular). */
function digitar(alvo, texto, passo, fim) {
  var lido = el("span", "sr-only", texto);
  var on = el("span");
  var off = el("span", "t-off", texto);
  on.setAttribute("aria-hidden", "true");
  off.setAttribute("aria-hidden", "true");
  alvo.textContent = "";
  alvo.appendChild(lido);
  alvo.appendChild(on);
  alvo.appendChild(off);

  var n = 0;
  (function proximo() {
    n++;
    on.textContent = texto.slice(0, n);
    off.textContent = texto.slice(n);
    if (n < texto.length) setTimeout(proximo, passo);
    else if (fim) fim();
  })();
}

/* PC: o "</>" chega em três peças e solta uma onda verde pela grade do fundo. */
function animarLogo() {
  var logo = document.querySelector(".logo");
  if (!logo) return;
  logo.textContent = "";
  ["<", "/", ">"].forEach(function (c, i) {
    logo.appendChild(el("span", "lg lg-" + "abc".charAt(i), c));
  });
  setTimeout(function () {
    var r = logo.getBoundingClientRect();
    if (window.fundoOnda) window.fundoOnda(r.left + r.width / 2, r.top + r.height / 2);
  }, 650);
}

function animarTopo() {
  if (reduzMovimento) return;
  if (ehPC) animarLogo();
  var marca = document.getElementById("marca");
  var frase = document.getElementById("frase");
  var textoFrase = frase.textContent;
  frase.style.visibility = "hidden";
  digitar(marca, marca.textContent, 70, function () {
    frase.style.visibility = "";
    frase.style.animation = "none";
    digitar(frase, textoFrase, 22);
  });
}

function renderRedes() {
  var ul = document.getElementById("redes");

  REDES.forEach(function (rede, k) {
    var li = el("li");
    li.style.setProperty("--k", k);
    var a = el("a", "social-link");
    a.insertAdjacentHTML("beforeend", ICONES[rede.icone]);
    a.setAttribute("aria-label", rede.nome);
    a.title = rede.nome;

    if (rede.link.indexOf("http") === 0) {
      a.href = rede.link;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    } else {
      /* Link ainda não preenchido: botão desativado, sem link quebrado. */
      a.setAttribute("aria-disabled", "true");
      a.setAttribute("role", "link");
    }
    li.appendChild(a);
    ul.appendChild(li);
  });
}

renderStatus();
renderApps();
renderRedes();
animarTopo();
