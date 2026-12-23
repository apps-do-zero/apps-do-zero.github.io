/*
  Fundo vivo: grade de pontos que acende em verde perto do mouse (ou de uma luz
  que passeia sozinha, no celular) e símbolos de código subindo devagar.
  Só usa as cores do tema (lidas das variáveis CSS). Sem gradiente.
*/
(function () {
  var canvas = document.getElementById("fundo");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var css = getComputedStyle(document.documentElement);
  function cor(nome) { return css.getPropertyValue(nome).trim(); }
  var COR = { linha: cor("--line"), forte: cor("--line-strong"), verde: cor("--green") };

  var reduz = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PASSO = 24;
  var RAIO = 140;
  var TEXTOS = ["0", "1", "</>", "_", "{ }", "( )", "=>", ";", "#", "[ ]", "&&", "//"];

  var w = 0, h = 0, glifos = [];
  var luz = { x: -999, y: -999 };
  var alvo = { x: -999, y: -999 };
  var ultimoToque = -99999;
  var quadro = 0;
  var anterior = 0;
  var onda = null; /* anel verde que se espalha pela grade (entrada da página no PC) */
  var LARG = 90;

  function sorteia(min, max) { return min + Math.random() * (max - min); }

  function novoGlifo(noFundo) {
    return {
      x: sorteia(0, w),
      y: noFundo ? h + sorteia(20, 80) : sorteia(0, h),
      v: sorteia(.12, .4),
      texto: TEXTOS[Math.floor(Math.random() * TEXTOS.length)],
      tam: Math.round(sorteia(14, 30)),
      alfa: sorteia(.07, .16),
      verde: Math.random() < .16,
      fase: sorteia(0, 6.28)
    };
  }

  function ajustar() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var larguraAntes = w;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    /* No celular, a barra de endereço muda só a altura: os símbolos ficam onde estão. */
    if (!glifos.length || w !== larguraAntes) {
      var qtd = Math.max(8, Math.min(26, Math.round(w * h / 38000)));
      glifos = [];
      for (var i = 0; i < qtd; i++) glifos.push(novoGlifo(false));
    }
    desenhar(performance.now());
  }

  function desenhar(agora) {
    ctx.clearRect(0, 0, w, h);

    /* Grade de pontos: os longe em um traço só, os perto um a um. */
    ctx.globalAlpha = 1;
    ctx.fillStyle = COR.linha;
    ctx.beginPath();
    var perto = [];
    var x, y, dx, dy, d, f;
    var e, ex, ey, fo, alcance = onda ? Math.sqrt(w * w + h * h) + LARG : 1;
    for (x = PASSO / 2; x < w; x += PASSO) {
      for (y = PASSO / 2; y < h; y += PASSO) {
        f = 0;
        dx = x - luz.x; dy = y - luz.y;
        if (dx < RAIO && dx > -RAIO && dy < RAIO && dy > -RAIO) {
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < RAIO) f = 1 - d / RAIO;
        }
        if (onda) {
          ex = x - onda.x; ey = y - onda.y;
          e = Math.abs(Math.sqrt(ex * ex + ey * ey) - onda.r);
          if (e < LARG) {
            fo = (1 - e / LARG) * (1 - .7 * onda.r / alcance);
            if (fo > f) f = fo;
          }
        }
        if (f > 0) perto.push(x, y, f);
        else ctx.rect(x - 1, y - 1, 2, 2);
      }
    }
    ctx.fill();

    ctx.fillStyle = COR.verde;
    for (var i = 0; i < perto.length; i += 3) {
      f = perto[i + 2];
      ctx.globalAlpha = .2 + .8 * f;
      ctx.beginPath();
      ctx.arc(perto[i], perto[i + 1], 1 + f * 1.8, 0, 6.2832);
      ctx.fill();
    }

    /* Símbolos de código */
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (var g = 0; g < glifos.length; g++) {
      var o = glifos[g];
      ctx.font = "700 " + o.tam + "px system-ui, sans-serif";
      ctx.fillStyle = o.verde ? COR.verde : COR.forte;
      ctx.globalAlpha = o.alfa;
      ctx.fillText(o.texto, o.x + Math.sin(agora * .0004 + o.fase) * 10, o.y);
    }
    ctx.globalAlpha = 1;
  }

  function passo(agora) {
    var dt = Math.min(agora - anterior, 50) / 16.7;
    anterior = agora;

    /* Sem mouse por um tempo (ou no celular): a luz passeia sozinha. */
    if (agora - ultimoToque > 2500) {
      alvo.x = w * (.5 + .36 * Math.sin(agora * .0003));
      alvo.y = h * (.42 + .3 * Math.sin(agora * .00021 + 1));
    }
    if (luz.x < -900) { luz.x = alvo.x; luz.y = alvo.y; }
    luz.x += (alvo.x - luz.x) * .08 * dt;
    luz.y += (alvo.y - luz.y) * .08 * dt;

    if (onda) {
      onda.r += 15 * dt;
      if (onda.r > Math.sqrt(w * w + h * h) + LARG) onda = null;
    }

    for (var i = 0; i < glifos.length; i++) {
      var o = glifos[i];
      o.y -= o.v * dt;
      if (o.y < -40) glifos[i] = novoGlifo(true);
    }

    desenhar(agora);
    quadro = requestAnimationFrame(passo);
  }

  function iniciar() {
    if (quadro) return;
    anterior = performance.now();
    quadro = requestAnimationFrame(passo);
  }
  function parar() {
    if (quadro) cancelAnimationFrame(quadro);
    quadro = 0;
  }

  document.documentElement.classList.add("fundo-vivo");
  window.addEventListener("resize", ajustar);
  ajustar();

  if (reduz) return; /* Sem movimento: fica o quadro parado, já desenhado. */

  /* Chamado pela página no PC: solta um anel verde a partir de (x, y). */
  window.fundoOnda = function (x, y) { onda = { x: x, y: y, r: 0 }; };

  window.addEventListener("pointermove", function (e) {
    alvo.x = e.clientX;
    alvo.y = e.clientY;
    ultimoToque = performance.now();
  }, { passive: true });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) parar(); else iniciar();
  });
  iniciar();
})();
