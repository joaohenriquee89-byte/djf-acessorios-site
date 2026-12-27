/* DJF · "A película cura a tela": a rolagem da página desliza a película sobre uma tela rachada.
   Sem bibliotecas. Expõe: pelHTML() (markup da seção), pelSync() (liga ao DOM atual), pelProgress() (cálculo puro). */
(function () {
  "use strict";
  function rng(s) { return function () { s |= 0; s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var f1 = function (n) { return Math.round(n * 10) / 10; };
  var path = function (pts) { return "M" + pts.map(function (p) { return f1(p[0]) + " " + f1(p[1]); }).join("L"); };

  /* Rachadura desenhada de forma determinística (sempre igual), no formato de uma tela 228x488. */
  function rachaduras() {
    var r = rng(11), cx = 150, cy = 126, N = 13, linhas = [], ang = [], ram = [], aneis = [];
    for (var i = 0; i < N; i++) {
      var a = (i / N) * Math.PI * 2 + (r() - 0.5) * 0.36, tam = 130 + r() * 320, pts = [[cx, cy]], passos = 3 + Math.floor(r() * 3);
      ang.push(a);
      for (var k = 1; k <= passos; k++) { var d = tam * k / passos; a += (r() - 0.5) * 0.3; pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
      linhas.push(pts);
      if (r() > 0.3) { var m = pts[1 + Math.floor(r() * (pts.length - 2))], b = a + (r() > 0.5 ? 1 : -1) * (0.5 + r() * 0.7), l2 = 40 + r() * 80; ram.push([m, [m[0] + Math.cos(b) * l2, m[1] + Math.sin(b) * l2]]); }
    }
    [22, 48, 84, 130].forEach(function (R) {
      var pts = [];
      for (var i = 0; i <= N; i++) { var j = i % N, rr = R * (0.82 + r() * 0.34); pts.push([cx + Math.cos(ang[j]) * rr, cy + Math.sin(ang[j]) * rr]); }
      aneis.push(pts);
    });
    var d1 = linhas.map(path).join(" ") + " " + aneis.slice(0, 2).map(path).join(" ");
    var d2 = ram.map(path).join(" ") + " " + aneis.slice(2).map(path).join(" ");
    return '<svg class="pel-cr" viewBox="0 0 228 488" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
      '<path d="' + d1 + '" fill="none" stroke="#000" stroke-opacity=".7" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="' + d2 + '" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="' + d1 + '" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".9" stroke-linejoin="round"/>' +
      '<path d="' + d2 + '" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".55" stroke-linejoin="round"/>' +
      '<circle cx="150" cy="126" r="9" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/><circle cx="150" cy="126" r="3" fill="#fff" fill-opacity=".9"/></svg>';
  }

  function bolhas() {
    var r = rng(5), h = "";
    for (var i = 0; i < 10; i++) h += '<i class="pel-bb" data-y="' + f1(0.12 + (i / 10) * 0.8 + r() * 0.05) + '" style="left:' + f1(8 + r() * 80) + '%;--s:' + f1(6 + r() * 9) + 'px"></i>';
    return h;
  }

  var PAREDE = '<div class="pel-wall"><b>DJF</b><small>ACESSÓRIOS</small></div>';

  window.pelHTML = function () {
    return '<section class="sec pel" data-pel><div class="w"><div class="pel-tx rv"><div class="eb">Proteção</div><h2>Sua tela, protegida.</h2>' +
      '<p>Role a página e veja a película cobrir a tela. Na DJF você escolhe entre vidro, cerâmica, hidrogel e privacidade, com garantia de 3 meses contra descolamento e bolhas.</p>' +
      '<div class="row"><a class="btn" href="#loja-peliculas">Ver películas</a><a class="btn o" href="#garantia">Ver condições da garantia</a></div></div>' +
      '<div class="pel-st"><div class="pel-ph" role="img" aria-label="Uma tela de celular rachada sendo coberta por uma película">' +
      '<div class="pel-sc"><div class="pel-lay pel-crk">' + PAREDE + rachaduras() + '</div>' +
      '<div class="pel-lay pel-cln">' + PAREDE + '<span class="pel-sheen"></span></div>' +
      '<div class="pel-bbs">' + bolhas() + '</div><span class="pel-edge"></span><span class="pel-ok">Tela protegida</span></div></div></div></div></section>';
  };

  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  /* 0 quando mais da metade do celular já aparece (55%), 1 quando o topo chega perto do alto da tela (12%). */
  window.pelProgress = function (top, vh, h) { var ini = vh - 0.55 * (h || 0), fim = 0.12 * vh; return clamp((ini - top) / (ini - fim || 1), 0, 1); };

  var EL = null, PH = null, BB = [], cur = 1, tar = 1, raf = 0, ligado = false;
  var reduz = function () { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } };

  function pr() { var r = PH.getBoundingClientRect(); return window.pelProgress(r.top, window.innerHeight || 800, r.height); }
  function aplicar(p) {
    if (!EL) return;
    EL.style.setProperty("--p", p.toFixed(4));
    EL.style.setProperty("--eo", p < 0.012 || p > 0.995 ? "0" : "1");
    EL.classList.toggle("done", p > 0.985);
    for (var i = 0; i < BB.length; i++) {
      var y = Math.max(BB[i].y, p + 0.035), vis = p > 0.02 && y < 0.975;
      BB[i].el.style.top = (y * 100).toFixed(2) + "%";
      BB[i].el.style.opacity = vis ? "1" : "0";
    }
  }
  function passo() {
    raf = 0; var d = tar - cur;
    if (Math.abs(d) < 0.0008) { cur = tar; aplicar(cur); return; }
    cur += d * 0.2; aplicar(cur); raf = requestAnimationFrame(passo);
  }
  function medir() {
    if (!EL || !PH || !EL.isConnected) return;
    tar = pr();
    if (!raf) raf = requestAnimationFrame(passo);
  }

  window.pelSync = function () {
    EL = document.querySelector("[data-pel]"); PH = EL ? EL.querySelector(".pel-ph") : null; BB = [];
    if (!EL || !PH) return;
    EL.querySelectorAll(".pel-bb").forEach(function (el) { BB.push({ el: el, y: parseFloat(el.getAttribute("data-y")) || 0.5 }); });
    if (reduz() || !window.requestAnimationFrame) { cur = tar = 1; aplicar(1); return; }
    cur = tar = pr(); aplicar(cur);
    if (!ligado) { ligado = true; window.addEventListener("scroll", medir, { passive: true }); window.addEventListener("resize", medir, { passive: true }); }
  };
})();
