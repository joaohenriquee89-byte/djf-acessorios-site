/* DJF · "Monte o seu kit": ao rolar, o celular ganha capinha, película, headphone, power bank e smartwatch.
   Só usa produtos, fotos e preços REAIS do catálogo (P e IMG). Sem bibliotecas.
   Para trocar um item do kit, troque o "id" abaixo por outro id do data/catalogo.csv (o produto precisa ter foto).
   Expõe: kitHTML() (markup), kitSync() (liga ao DOM atual), kitProgress() (cálculo puro). */
(function () {
  "use strict";
  var KIT = [
    { id: "cp-tecido-preto", rot: "Capinha" },
    { id: "pel-ceramics", rot: "Película" },
    { id: "fone-kap9", rot: "Headphone" },
    { id: "pb-agold-225", rot: "Power bank" },
    { id: "sw-peje", rot: "Smartwatch" }
  ];

  function itens() {
    var out = [];
    if (typeof P === "undefined") return out;
    KIT.forEach(function (k) {
      var p = null;
      for (var i = 0; i < P.length; i++) if (P[i].id === k.id) { p = P[i]; break; }
      if (!p) return;
      var g = (typeof IMG !== "undefined" && IMG[p.id] && IMG[p.id][0]) || "";
      out.push({ k: k, p: p, g: g });
    });
    return out;
  }
  var preco = function (p) { return (p.ap ? "a partir de " : "") + money(p.p); };

  function zap(its, loja) {
    var l = ["Olá! Montei este kit no site da DJF Acessórios e quero confirmar disponibilidade e compatibilidade com o meu celular.", "", "Meu aparelho é: ", "", "Itens escolhidos:"];
    its.forEach(function (i) { l.push("• " + i.p.n + " – " + preco(i.p)); });
    l.push("", "Se houver uma opção melhor ou promoção, podem me indicar?");
    return "https://wa.me/" + WAS[loja] + "?text=" + enc(l.join("\n"));
  }
  /* Link do WhatsApp com os n primeiros itens do kit (n = quantos já apareceram; 0 = todos). */
  window.kitMsg = function (n, loja) { var its = itens(); return zap(n > 0 ? its.slice(0, n) : its, loja); };

  var SLOTS = ["s0", "s1", "s2", "s3", "s4"];

  window.kitHTML = function () {
    var its = itens();
    if (!its.length) return "";
    var cards = its.map(function (i, n) {
      return '<a class="kit-c ' + SLOTS[n] + '" href="#produto-' + esc(i.p.id) + '"><span class="kit-im">' +
        (i.g ? '<img src="' + esc(i.g) + '" alt="' + esc(i.p.n) + '" loading="lazy" decoding="async">' : "") +
        '</span><span class="kit-tx"><small>' + esc(i.k.rot) + '</small><b>' + esc(i.p.n) + '</b><i>' + esc(preco(i.p)) + '</i></span></a>';
    }).join("");
    var ck = its.map(function (i, n) { return '<li data-i="' + n + '">' + esc(i.k.rot) + "</li>"; }).join("");
    return '<section class="kit" data-kit aria-label="Monte o seu kit"><div class="kit-st">' +
      '<div class="kit-hd"><div class="eb">Monte o seu kit</div><h2>Seu celular, completo.</h2>' +
      '<p class="kit-cap">Role a página e veja o kit se formar.</p></div>' +
      '<div class="kit-ar"><div class="kit-ph" aria-hidden="true"><div class="kit-sc"><div class="kit-wall"><b>DJF</b><small>ACESSÓRIOS</small></div>' +
      '<ul class="kit-ck">' + ck + '</ul><span class="kit-sheen"></span></div></div>' + cards + '</div>' +
      '<div class="kit-cta"><p>Itens e preços da nossa loja. A DJF confirma disponibilidade, modelo e cor pelo WhatsApp.</p><div class="row">' +
      '<a class="btn" data-l="PE" target="_blank" rel="noopener noreferrer" href="' + zap(its, "PE") + '">WhatsApp Guararapes · PE</a>' +
      '<a class="btn o" data-l="AL" target="_blank" rel="noopener noreferrer" href="' + zap(its, "AL") + '">WhatsApp Pátio Maceió · AL</a></div></div>' +
      '</div></section>';
  };

  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  /* 0 quando o palco gruda no topo (logo abaixo do cabeçalho), 1 quando o palco está prestes a soltar. */
  window.kitProgress = function (top, h, stageH, hh) { return clamp((hh - top) / ((h - stageH) || 1), 0, 1); };
  /* Quantos itens já entraram para um progresso p (N itens): o 1º entra em 8%, o último em 72%; os botões do WhatsApp já aparecem com o 1º item. */
  window.kitCount = function (p, N) {
    var c = 0;
    for (var i = 0; i < N; i++) if (p >= 0.08 + i * (0.64 / (N > 1 ? N - 1 : 1))) c = i + 1;
    return c;
  };

  var EL = null, ST = null, ZAP = [], CARDS = [], CKS = [], CAP = null, ROT = [], N = 0, lastN = -1, raf = 0, ligado = false;
  var reduz = function () { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } };

  function marcar(n) {
    if (!EL) return;
    if (n !== lastN) {
      for (var i = 0; i < CARDS.length; i++) CARDS[i].classList.toggle("on", i < n);
      for (var j = 0; j < CKS.length; j++) CKS[j].classList.toggle("on", j < n);
      EL.classList.toggle("has-case", n >= 1);
      EL.classList.toggle("has-film", n >= 2);
      EL.setAttribute("data-n", String(n));
      if (CAP) CAP.textContent = n === 0 ? "Role a página e veja o kit se formar." : n >= N ? "Kit completo: " + N + " itens." : "Passo " + n + " de " + N + ": " + ROT[n - 1];
      for (var k = 0; k < ZAP.length; k++) ZAP[k].setAttribute("href", window.kitMsg(n, ZAP[k].getAttribute("data-l")));
      lastN = n;
    }
  }

  function medir() {
    raf = 0;
    if (!EL || !ST || !EL.isConnected) return;
    var r = EL.getBoundingClientRect(), hh = parseFloat(window.getComputedStyle(ST).top) || 64;
    var p = window.kitProgress(r.top, r.height, ST.offsetHeight || ((window.innerHeight || 800) - hh), hh);
    marcar(window.kitCount(p, N));
  }
  function agenda() { if (!raf) raf = requestAnimationFrame(medir); }

  window.kitSync = function () {
    EL = document.querySelector("[data-kit]"); ST = EL ? EL.querySelector(".kit-st") : null;
    if (!EL || !ST) return;
    CARDS = EL.querySelectorAll(".kit-c"); CKS = EL.querySelectorAll(".kit-ck li"); CAP = EL.querySelector(".kit-cap"); ZAP = EL.querySelectorAll(".kit-cta a");
    ROT = Array.prototype.map.call(CKS, function (li) { return li.textContent; });
    N = CARDS.length; lastN = -1; raf = 0;
    if (reduz() || !window.requestAnimationFrame) { EL.classList.add("kit-static"); marcar(N); return; }
    EL.classList.remove("kit-static"); marcar(0); medir();
    if (!ligado) { ligado = true; window.addEventListener("scroll", agenda, { passive: true }); window.addEventListener("resize", agenda, { passive: true }); }
  };
})();
