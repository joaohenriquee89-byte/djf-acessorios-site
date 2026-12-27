/* Favos hexagonais em verde neon (canvas 2D, sem bibliotecas) — substitui as linhas de fluxo.
   Aparece somente em elementos marcados com data-flux="hero|tech|footer".
   Grade fixa e leve; hexágonos acendem ao passar o dedo/mouse, ao tocar (onda) e sozinhos de vez em quando.
   Parado = custo zero (só desenha enquanto há hexágono aceso). Desliga com FLUX.ativo=false (config.js).
   Respeita prefers-reduced-motion (grade estática com alguns hexágonos acesos), pausa fora da tela e com a aba oculta. */
(function () {
  "use strict";
  var CFG = window.FLUX || { ativo: true };
  var S3 = Math.sqrt(3);
  var COR = "154,255,0"; // #9AFF00
  /* op = opacidade do conjunto; r = raio do hexágono (px); xmin = onde nascem os acendimentos sozinhos (0 a 1 da largura) */
  var PRE = { hero: { op: 1, r: 40, xmin: 0.42, ln: 0.2 }, tech: { op: 0.85, r: 36, xmin: 0, ln: 0.15 }, footer: { op: 0.7, r: 34, xmin: 0, ln: 0.13 } };
  var DIR = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  var reduz = false;
  try { reduz = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  var inst = [], raf = 0, ouvindo = false;

  function centro(q, r, R) { return [1.5 * R * q, S3 * R * (r + q / 2)]; }
  function caminho(c, x, y, R) {
    c.beginPath();
    for (var k = 0; k < 6; k++) { var a = k * Math.PI / 3; c[k ? "lineTo" : "moveTo"](x + R * Math.cos(a), y + R * Math.sin(a)); }
    c.closePath();
  }
  /* pixel -> hexágono (coordenadas axiais, arredondamento cúbico) */
  function celula(x, y, R) {
    var fq = (2 / 3 * x) / R, fr = (-1 / 3 * x + S3 / 3 * y) / R, fs = -fq - fr;
    var q = Math.round(fq), r = Math.round(fr), s = Math.round(fs);
    var dq = Math.abs(q - fq), dr = Math.abs(r - fr), ds = Math.abs(s - fs);
    if (dq > dr && dq > ds) q = -r - s; else if (dr > ds) r = -q - s;
    return [q, r];
  }

  function criar(el) {
    var tipo = el.getAttribute("data-flux"), pre = PRE[tipo]; if (!pre) return;
    var cv = document.createElement("canvas"); cv.className = "fx"; cv.setAttribute("aria-hidden", "true");
    var ctx = null;
    try { ctx = cv.getContext("2d"); } catch (e) {}
    if (!ctx) return;
    el.insertBefore(cv, el.firstChild);
    cv.style.setProperty("--fo", pre.op);
    var i = { el: el, cv: cv, c: ctx, pre: pre, R: pre.r, vis: true, dead: false, w: 0, h: 0, k: 1, grade: null, luz: [], ultimo: "", amb: 0 };
    dimensionar(i);
    if ("ResizeObserver" in window) { i.ro = new ResizeObserver(function () { dimensionar(i); pintar(i, performance.now()); }); i.ro.observe(el); }
    if ("IntersectionObserver" in window) { i.io = new IntersectionObserver(function (es) { i.vis = es[0].isIntersecting; if (i.vis) { ambiente(i); comecar(); } }, { rootMargin: "80px" }); i.io.observe(el); }
    inst.push(i);
    if (reduz) { for (var n = 0; n < 4; n++) acender(i, null, 0, 0.5, 1e9); }
    pintar(i, performance.now());
    requestAnimationFrame(function () { cv.classList.add("on"); });
    ouvir(); ambiente(i);
  }

  function dimensionar(i) {
    var r = i.el.getBoundingClientRect();
    i.R = window.innerWidth <= 560 ? Math.round(i.pre.r * 0.78) : i.pre.r;
    var k = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(2, Math.round(r.width)), h = Math.max(2, Math.round(r.height));
    if (w === i.w && h === i.h && k === i.k && i.gr === i.R) return;
    i.w = w; i.h = h; i.k = k; i.gr = i.R;
    i.cv.width = Math.round(w * k); i.cv.height = Math.round(h * k);
    var g = document.createElement("canvas"); g.width = i.cv.width; g.height = i.cv.height;
    var c = g.getContext("2d"); if (!c) { i.dead = true; return; }
    c.setTransform(k, 0, 0, k, 0, 0);
    c.strokeStyle = "rgba(" + COR + "," + i.pre.ln + ")"; c.lineWidth = 1; c.lineJoin = "round";
    var R = i.R, qmax = Math.ceil(w / (1.5 * R)) + 1, rmin, rmax;
    for (var q = -1; q <= qmax; q++) {
      rmin = Math.floor(-q / 2 - 1); rmax = Math.ceil(h / (S3 * R) - q / 2 + 1);
      for (var rr = rmin; rr <= rmax; rr++) { var p = centro(q, rr, R); caminho(c, p[0], p[1], R - 0.5); c.stroke(); }
    }
    i.grade = g;
  }

  /* Acende um hexágono (ou, sem q/r, um sorteado) por "dur" ms, com intensidade máxima "pico". "atraso" em ms. */
  function acender(i, qr, atraso, pico, dur) {
    var R = i.R, q, r;
    if (qr) { q = qr[0]; r = qr[1]; }
    else {
      var c = celula(i.w * (i.pre.xmin + Math.random() * (1 - i.pre.xmin)), Math.random() * i.h, R); q = c[0]; r = c[1];
    }
    var agora = performance.now();
    i.luz.push({ q: q, r: r, t0: agora + (atraso || 0), d: dur, pk: pico });
    if (i.luz.length > 220) i.luz.splice(0, i.luz.length - 220);
  }

  /* De vez em quando acende um par de hexágonos vizinhos, sozinho (só enquanto a seção está na tela). */
  function ambiente(i) {
    if (reduz || i.amb || i.dead) return;
    i.amb = setTimeout(function () {
      i.amb = 0;
      if (i.dead || !document.contains(i.el)) return;
      if (i.vis && !document.hidden) {
        var c = celula(i.w * (i.pre.xmin + Math.random() * (1 - i.pre.xmin)), Math.random() * i.h, i.R), d = DIR[Math.floor(Math.random() * 6)];
        acender(i, c, 0, 0.5, 2400); acender(i, [c[0] + d[0], c[1] + d[1]], 260, 0.34, 2400);
        comecar();
      }
      ambiente(i);
    }, 700 + Math.random() * 900);
  }

  function pintar(i, agora) {
    if (i.dead || !i.grade) return false;
    var c = i.c, k = i.k, R = i.R;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, i.cv.width, i.cv.height); c.drawImage(i.grade, 0, 0);
    c.setTransform(k, 0, 0, k, 0, 0); c.lineJoin = "round";
    var viva = [], ativo = false;
    for (var n = 0; n < i.luz.length; n++) {
      var L = i.luz[n], u = (agora - L.t0) / L.d;
      if (u >= 1) continue;
      viva.push(L); ativo = true;
      if (u < 0) continue;
      var a = (L.d >= 1e9 ? 1 : u < 0.1 ? u / 0.1 : Math.pow(1 - (u - 0.1) / 0.9, 1.6)) * L.pk, p = centro(L.q, L.r, R); // d>=1e9: aceso fixo (reduzir movimento)
      caminho(c, p[0], p[1], R - 0.5);
      c.fillStyle = "rgba(" + COR + "," + (a * 0.2).toFixed(3) + ")"; c.fill();
      c.strokeStyle = "rgba(" + COR + "," + Math.min(1, a * 1.15).toFixed(3) + ")"; c.lineWidth = 1.6; c.stroke();
    }
    i.luz = viva;
    return ativo;
  }

  function quadro(agora) {
    raf = 0; var alguma = false;
    if (agora - (quadro.u || 0) >= 33) { // ~30 quadros por segundo
      quadro.u = agora;
      for (var k = 0; k < inst.length; k++) if (inst[k].vis && !inst[k].dead && inst[k].luz.length) { if (pintar(inst[k], agora)) alguma = true; }
    } else alguma = true;
    if (alguma && !document.hidden) raf = requestAnimationFrame(quadro);
  }
  function comecar() { if (!reduz && !raf && !document.hidden) raf = requestAnimationFrame(quadro); }

  function dentro(i, x, y) { var r = i.el.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom ? r : null; }

  function ouvir() {
    if (ouvindo || reduz) return; ouvindo = true;
    addEventListener("pointermove", function (e) {
      for (var k = 0; k < inst.length; k++) {
        var i = inst[k], r = i.vis && !i.dead ? dentro(i, e.clientX, e.clientY) : null; if (!r) continue;
        var c = celula(e.clientX - r.left, e.clientY - r.top, i.R), id = c[0] + "," + c[1];
        if (id !== i.ultimo) { i.ultimo = id; acender(i, c, 0, 0.75, 1500); comecar(); }
      }
    }, { passive: true });
    addEventListener("pointerdown", function (e) {
      for (var k = 0; k < inst.length; k++) {
        var i = inst[k], r = i.vis && !i.dead ? dentro(i, e.clientX, e.clientY) : null; if (!r) continue;
        var c = celula(e.clientX - r.left, e.clientY - r.top, i.R);
        for (var dq = -5; dq <= 5; dq++) for (var dr = -5; dr <= 5; dr++) {
          var d = Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr)); if (d > 5) continue;
          acender(i, [c[0] + dq, c[1] + dr], d * 90, Math.max(0.25, 0.85 - d * 0.1), 1000);
        }
      }
      comecar();
    }, { passive: true });
    document.addEventListener("visibilitychange", comecar);
  }

  function destruir(i) {
    i.dead = true; if (i.amb) clearTimeout(i.amb); if (i.ro) i.ro.disconnect(); if (i.io) i.io.disconnect();
    if (i.cv.parentNode) i.cv.parentNode.removeChild(i.cv);
  }

  // Chamada a cada troca de página: cria o efeito nos elementos novos e remove dos que saíram da tela.
  window.fluxSync = function () {
    if (!CFG.ativo) return;
    inst = inst.filter(function (i) { if (document.contains(i.el)) return true; destruir(i); return false; });
    var els = document.querySelectorAll("[data-flux]");
    for (var k = 0; k < els.length; k++) {
      var el = els[k]; if (!inst.some(function (i) { return i.el === el; })) criar(el);
    }
  };
})();
