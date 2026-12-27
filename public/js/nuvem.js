/* Topo da home — celular no centro e 7 ícones girando em volta (nuvem 3D leve, sem bibliotecas).
   É uma seção de UMA tela, independente da rolagem: a página rola normalmente por cima e por baixo.
   Quem escolhe o acessório é o dedo: arrastar para o lado gira a nuvem (encaixa no mais próximo) e tocar num ícone escolhe na hora.
   O painel mostra nome, para que serve, preço real do catálogo e botões (Ver produto / WhatsApp). Sem fotos: só ícones
   e desenho em SVG. Respeita prefers-reduced-motion. Só na home. */
(function () {
  "use strict";
  /* Cada ícone leva a uma CATEGORIA do catálogo (cat = chave em C, em catalog.js). O painel mostra só o nome da categoria e
     "a partir de" o MENOR preço real entre os produtos disponíveis dela; o cliente vê as opções ao tocar em "Ver produtos". */
  var ITENS = [
    { k: "capinha", rot: "Capas", nome: "Capas premium", cat: "capinhas", serve: "Protege o celular no dia a dia." },
    { k: "pelicula", rot: "Películas", nome: "Películas", cat: "peliculas", serve: "Protege a tela contra riscos." },
    { k: "fone", rot: "Headphones", nome: "Headphones", cat: "headphones", serve: "Para ouvir música e vídeos com mais conforto." },
    { k: "powerbank", rot: "Power bank", nome: "Power bank", cat: "eletronicos", serve: "Carga extra para quando a tomada está longe." },
    { k: "smartwatch", rot: "Smartwatch", nome: "Smartwatches", cat: "smartwatches", serve: "Um relógio inteligente para o seu pulso." },
    { k: "cabo", rot: "Cabos", nome: "Cabos", cat: "cabos", serve: "Liga o celular à tomada ou ao computador." },
    { k: "carregador", rot: "Carregador", nome: "Carregadores completos", cat: "carregadores", serve: "Carregador e cabo no mesmo conjunto, prontos para usar." }
  ];
  var IC = {
    capinha: '<rect x="6" y="2.5" width="12" height="19" rx="3.2"/><circle cx="9.8" cy="6.3" r="1.4"/>',
    pelicula: '<path d="M12 3l7 3v5.5c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/>',
    fone: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="13" width="4.5" height="7.5" rx="1.9"/><rect x="16.5" y="13" width="4.5" height="7.5" rx="1.9"/>',
    powerbank: '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M12.8 8l-2.6 4h3.2l-2.6 4"/>',
    smartwatch: '<rect x="7" y="6.5" width="10" height="11" rx="3"/><path d="M9 6.5l.7-3.5h4.6l.7 3.5M9 17.5l.7 3.5h4.6l.7-3.5"/><path d="M12 9.8v2.4l1.6 1"/>',
    cabo: '<rect x="6" y="2.5" width="8" height="5" rx="2"/><path d="M10 7.5v6.5c0 3 2 4 4 4s4 1 4 3.5"/>',
    carregador: '<rect x="6" y="6.5" width="12" height="10.5" rx="2.6"/><path d="M9.5 6.5V3M14.5 6.5V3M12 17v4"/>'
  };
  var icone = function (k) { return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + IC[k] + "</svg>"; };

  function dados() {
    var r = [];
    ITENS.forEach(function (k) {
      var min = 0;
      for (var i = 0; i < P.length; i++) if (P[i].c === k.cat && !esgot(P[i])) { var v = pv(P[i]); if (!min || v < min) min = v; }
      if (min) r.push({ k: k, min: min });
    });
    return r;
  }
  function zap(it, loja) {
    var t = "Olá! Quero ver as opções de " + it.k.nome + " (a partir de " + money(it.min) + ") que vi no site da DJF Acessórios e confirmar disponibilidade e compatibilidade com o meu celular.\n\nMeu aparelho é: ";
    return "https://wa.me/" + WAS[loja] + "?text=" + enc(t);
  }
  function painel(it) {
    return '<div class="nv-pn"><h3 class="nv-n">' + esc(it.k.nome) + '</h3><p class="nv-s">' + esc(it.k.serve) + "</p>" +
      '<div class="nv-pr"><small>a partir de</small>' + esc(money(it.min)) + "</div>" +
      '<div class="row"><a class="btn o" href="#loja-' + esc(it.k.cat) + '">Ver produtos</a>' +
      '<a class="btn" target="_blank" rel="noopener noreferrer" href="' + zap(it, "PE") + '"><span class="nv-x">Chamar no </span>WhatsApp</a></div>' +
      '<div class="nv-lk"><a href="#loja">Explorar coleção</a><a target="_blank" rel="noopener noreferrer" href="' + zap(it, "AL") + '">ou WhatsApp do Pátio Maceió (AL)</a></div></div>';
  }

  /* O celular (vidro, titânio, ilha, reflexo) e as sete peças que se juntam a ele (cada <g class="a a-..."> aparece quando o acessório é escolhido).
     Tudo em SVG estático: o "3D" é só uma leve inclinação por CSS ligada ao giro (transform, sem filtro caro), leve para o iPhone. */
  function celular() {
    return '<svg class="nv-sv" viewBox="0 0 360 560" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="nvf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a9a9a"/><stop offset=".22" stop-color="#2b2b2b"/><stop offset=".5" stop-color="#6c6c6c"/><stop offset=".78" stop-color="#1c1c1c"/><stop offset="1" stop-color="#8a8a8a"/></linearGradient>' +
      '<radialGradient id="nvw" cx=".86" cy=".04" r="1.05"><stop offset="0" stop-color="#2f6000"/><stop offset=".5" stop-color="#0a1204"/><stop offset="1" stop-color="#040404"/></radialGradient>' +
      '<linearGradient id="nvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".42" stop-color="#fff" stop-opacity=".02"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".09"/></linearGradient>' +
      '<linearGradient id="nvb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a5a5a"/><stop offset=".5" stop-color="#1a1a1a"/><stop offset="1" stop-color="#3c3c3c"/></linearGradient>' +
      '<radialGradient id="nvs2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="nvl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#4b63a8"/><stop offset=".5" stop-color="#0b1020"/><stop offset="1" stop-color="#000"/></radialGradient>' +
      '<clipPath id="nvc"><rect x="90" y="70" width="180" height="400" rx="27"/></clipPath></defs>' +
      '<ellipse cx="180" cy="508" rx="104" ry="13" fill="url(#nvs2)"/>' +
      '<g class="a a-powerbank"><rect class="dk" x="236" y="150" width="108" height="250" rx="22"/><path class="ln gr" stroke-width="5" d="M318 220l-20 34h26l-20 34"/><path class="ln" stroke-width="4" d="M294 330h36M294 346h36M294 362h22"/></g>' +
      '<g class="a a-fone"><path class="ln" stroke-width="11" d="M62 296C50 120 112 22 180 22s130 98 118 274"/><rect class="dk" x="40" y="262" width="40" height="92" rx="18"/><rect class="dk" x="280" y="262" width="40" height="92" rx="18"/><path class="ln" stroke-width="3" d="M52 290v36M308 290v36"/></g>' +
      '<rect x="76" y="132" width="5" height="30" rx="2.5" fill="url(#nvf)"/><rect x="76" y="176" width="5" height="52" rx="2.5" fill="url(#nvf)"/><rect x="279" y="170" width="5" height="64" rx="2.5" fill="url(#nvf)"/>' +
      '<rect x="80" y="60" width="200" height="420" rx="36" fill="url(#nvf)"/><rect x="84" y="64" width="192" height="412" rx="32" fill="#060606"/>' +
      '<rect class="sc" fill="url(#nvw)" x="90" y="70" width="180" height="400" rx="27"/>' +
      '<g class="nv-ui"><text class="wm" x="180" y="252" text-anchor="middle">DJF</text><text class="sub" x="180" y="274" text-anchor="middle">ACESSÓRIOS</text>' +
      '<rect x="106" y="85" width="3" height="5" rx="1" fill="#fff" opacity=".8"/><rect x="111" y="83" width="3" height="7" rx="1" fill="#fff" opacity=".8"/><rect x="116" y="81" width="3" height="9" rx="1" fill="#fff" opacity=".8"/>' +
      '<rect x="232" y="82" width="22" height="9" rx="3" fill="none" stroke="#fff" stroke-opacity=".7"/><rect x="234" y="84" width="14" height="5" rx="1.5" fill="#fff" opacity=".8"/>' +
      '<rect x="152" y="80" width="56" height="16" rx="8" fill="#000"/><circle cx="198" cy="88" r="4" fill="url(#nvl)"/>' +
      '<rect x="150" y="452" width="60" height="4" rx="2" fill="#fff" opacity=".5"/></g>' +
      '<g clip-path="url(#nvc)"><rect x="90" y="70" width="180" height="400" fill="url(#nvg)"/><rect class="nv-gl" x="90" y="60" width="60" height="420"/></g>' +
      '<g class="a a-pelicula"><g clip-path="url(#nvc)"><rect x="90" y="70" width="180" height="400" fill="url(#nvg)"/></g>' +
      '<path class="ln" stroke-width="3" d="M96 100V82q0-6 6-6h18M264 100V82q0-6-6-6h-18M96 440v18q0 6 6 6h18M264 440v18q0 6-6 6h-18"/><rect class="pl" x="124" y="418" width="112" height="26" rx="13"/><text class="pill" x="180" y="435.5" text-anchor="middle">✓ Tela protegida</text></g>' +
      '<g class="a a-capinha"><rect x="70" y="50" width="220" height="440" rx="44" fill="none" stroke="url(#nvb)" stroke-width="12"/><rect x="75.5" y="55.5" width="209" height="429" rx="38.5" fill="none" stroke="#9aff00" stroke-opacity=".55" stroke-width="1.2"/><rect x="288" y="140" width="7" height="56" rx="3.5" fill="url(#nvb)"/><rect x="65" y="128" width="7" height="34" rx="3.5" fill="url(#nvb)"/></g>' +
      '<g class="a a-smartwatch"><rect class="dk" x="285" y="352" width="34" height="176" rx="12"/><rect class="dk" x="268" y="402" width="68" height="76" rx="20"/><rect x="274" y="408" width="56" height="64" rx="15" fill="#050505"/><text class="wt" x="302" y="436" text-anchor="middle">10:09</text><path class="ln gr" stroke-width="2.5" d="M282 456h10l4-8 6 14 4-6h10"/></g>' +
      '<g class="a a-cabo"><rect class="dk" x="162" y="474" width="36" height="20" rx="5"/><path class="ln" stroke-width="7" d="M180 494C180 548 120 520 78 546"/><rect class="dk" x="56" y="536" width="34" height="20" rx="5" transform="rotate(-28 73 546)"/></g>' +
      '<g class="a a-carregador"><rect class="dk" x="162" y="474" width="36" height="20" rx="5"/><path class="ln" stroke-width="7" d="M180 494C180 540 212 532 238 532"/><rect class="dk" x="236" y="506" width="72" height="52" rx="14"/><path class="ln" stroke-width="3" d="M308 522h14M308 542h14"/><path class="ln gr" stroke-width="3.5" d="M276 520l-10 16h14l-10 16"/></g></svg>';
  }

  window.nuvemHTML = function () {
    var its = dados(); if (!its.length) return "";
    var chips = its.map(function (it, n) {
      return '<button type="button" class="nv-c" data-i="' + n + '" aria-pressed="' + (n === 0 ? "true" : "false") + '" aria-label="' + esc(it.k.rot) + ': ver como fica no celular"><span class="nv-ic">' + icone(it.k.k) + '</span><span class="nv-lb">' + esc(it.k.rot) + "</span></button>";
    }).join("");
    return '<section class="nvs" data-nuvem data-sel="' + its[0].k.k + '" aria-label="DJF Acessórios"><div class="nv-st" data-flux="hero"><div class="w nv-in">' +
      '<div class="nv-hd"><div class="eb">DJF Acessórios</div><h1>Proteção que acompanha o <em>seu ritmo.</em></h1><p class="nv-cap"><span class="nv-t">Arraste para girar ou toque num ícone.</span><span class="nv-m">Passe o mouse sobre um ícone, arraste ou clique.</span></p><button type="button" class="nv-rm" hidden>Seu aparelho pediu menos movimento. <u>Ativar animação</u></button></div>' +
      '<div class="nv-ar"><div class="nv-ph">' + celular() + "</div>" + chips + '</div><div class="nv-pw">' + painel(its[0]) + "</div></div></div></section>";
  };

  /* ---- movimento ---- */
  var TAU = Math.PI * 2, FRENTE = -0.9; /* ângulo em que o escolhido fica: à frente, um pouco à esquerda */
  var YS = [-0.3, 0.2, -0.06, 0.34, -0.36, 0.08, 0.3]; /* alturas (fração da meia-altura) de cada ícone na órbita */
  /* "Reduzir movimento" do sistema (Windows: Efeitos de animação desligados; Mac/iPhone: Reduzir movimento) deixa tudo parado.
     reduzSO() diz o que o sistema pediu; reduz() considera também o botão "Ativar animação" (guardado só neste aparelho). */
  var reduzSO = function () { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } };
  var forcar = function () { try { return window.localStorage.getItem("djf-anim") === "1"; } catch (e) { return false; } };
  var reduz = function () { return reduzSO() && !forcar(); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var EL = null, ST = null, AR = null, CH = [], ITS = [], N = 0, sel = 0, rot = 0, rotT = 0, raf = 0, tick = 0, A = 0, H = 0, ligado = false;

  function medir() {
    if (!AR) return; var r = AR.getBoundingClientRect(); A = r.width; H = r.height;
    var b = document.querySelector(".bar"); if (EL) EL.style.setProperty("--bar", (b ? b.offsetHeight : 0) + "px"); /* a faixa "Lojas no Shopping…" rola junto: desconta para a seção caber na 1ª tela */
  }
  function posicionar() {
    if (!CH.length) return;
    EL.style.setProperty("--p", (0.5 + 0.5 * Math.sin(rot)).toFixed(3)); /* o celular vira um pouco junto com o giro (só transform, sem layout) */
    var rx = Math.max(0, A / 2 - 36), ry = Math.max(0, H / 2 - 46);
    for (var i = 0; i < N; i++) {
      var th = rot + i * TAU / N, z = Math.cos(th), t = (z + 1) / 2, s = (0.8 + 0.25 * t) * (i === sel ? 1.16 : 1);
      var c = CH[i];
      c.style.transform = "translate(-50%,-50%) translate(" + (Math.sin(th) * rx).toFixed(1) + "px," + (YS[i % YS.length] * ry).toFixed(1) + "px) scale(" + s.toFixed(3) + ")";
      c.style.opacity = (i === sel ? 1 : 0.38 + 0.62 * t).toFixed(2); /* atrás do celular: translúcido por cima, sempre visível e tocável */
      c.style.zIndex = i === sel ? 30 : z > 0 ? 20 : 12;
    }
  }
  function alvo() {
    var t = FRENTE - sel * TAU / N, d = ((t - rot + Math.PI) % TAU + TAU) % TAU - Math.PI; /* caminho mais curto */
    rotT = rot + d;
  }
  function quadro() {
    raf = 0; var d = rotT - rot;
    if (Math.abs(d) < 0.0015) { rot = rotT; posicionar(); return; }
    rot += d * 0.085; posicionar(); raf = requestAnimationFrame(quadro);
  }
  function trocar(i) { /* muda o acessório escolhido (painel, desenho no celular, aria) sem mexer no giro */
    sel = i; ultima = Date.now(); EL.setAttribute("data-sel", ITS[i].k.k);
    for (var j = 0; j < N; j++) CH[j].setAttribute("aria-pressed", j === i ? "true" : "false");
    var pw = EL.querySelector(".nv-pw");
    if (pw) pw.innerHTML = painel(ITS[i]);
  }
  function girarAte() { /* anima (ou salta, com movimento reduzido) até o acessório escolhido ficar à frente */
    alvo();
    if (reduz() || !window.requestAnimationFrame) { rot = rotT; posicionar(); } else if (!raf) raf = requestAnimationFrame(quadro);
  }
  function escolher(i) { if (i === sel) return; trocar(i); girarAte(); }
  /* O ícone cujo ângulo está mais perto da posição "à frente" para um giro rt. */
  function maisPerto(rt) {
    var m = 0, md = 9;
    for (var i = 0; i < N; i++) { var d = Math.abs(((rt + i * TAU / N - FRENTE + Math.PI) % TAU + TAU) % TAU - Math.PI); if (d < md) { md = d; m = i; } }
    return m;
  }
  /* Arrastar/deslizar o dedo (ou o mouse) para os lados gira a nuvem; ao soltar, o mais próximo da frente é escolhido.
     touch-action: pan-y no CSS deixa a rolagem vertical da página funcionar normalmente. */
  var arr = null, foiArrasto = 0, ultima = 0;
  function arrastaIni(e) {
    if (e.button > 0 || !e.isPrimary) return;
    arr = { x: e.clientX, y: e.clientY, rot0: rot, vx: 0, t: e.timeStamp || 0, lx: e.clientX, on: false, id: e.pointerId };
  }
  /* Mouse (notebook): ficar com o mouse sobre um ícone (um instante) o traz para a frente. Passar rápido por cima não conta, e os ícones
     que giram por baixo de um mouse parado também não: só vale se o mouse se mexeu e parou no ícone, com pausa entre trocas. */
  var hov = -1, hovT = 0;
  function passou(e) {
    if (arr || e.pointerType !== "mouse" || e.buttons) return false;
    var b = e.target.closest ? e.target.closest(".nv-c") : null;
    if (!b || !EL.contains(b)) { clearTimeout(hovT); hov = -1; return false; }
    var i = parseInt(b.getAttribute("data-i"), 10);
    if (isNaN(i) || i === sel) { clearTimeout(hovT); hov = -1; return true; }
    if (hov === i) return true;
    hov = i; clearTimeout(hovT);
    hovT = setTimeout(function () { if (hov === i && i !== sel && EL && EL.isConnected) { hov = -1; escolher(i); } }, Math.max(150, 650 - (Date.now() - ultima)));
    return true;
  }
  function arrastaMov(e) {
    if (passou(e)) return;
    if (!arr || e.pointerId !== arr.id) return;
    var dx = e.clientX - arr.x;
    if (!arr.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - arr.y)) return; /* ainda pode ser um toque ou rolagem vertical */
      arr.on = true; EL.classList.add("gira");
      try { AR.setPointerCapture(e.pointerId); } catch (x) {}
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    var k = 2.4 / (A || 320), dt = (e.timeStamp || 0) - arr.t;
    if (dt > 0) arr.vx = (e.clientX - arr.lx) * k / dt; /* rad/ms */
    arr.lx = e.clientX; arr.t = e.timeStamp || 0;
    rot = arr.rot0 + dx * k; rotT = rot; posicionar();
    var m = maisPerto(rot); if (m !== sel) trocar(m);
  }
  function arrastaFim(e) {
    if (!arr || (e && e.pointerId !== arr.id)) return;
    var a = arr; arr = null; EL.classList.remove("gira");
    if (!a.on) return;
    foiArrasto = Date.now(); /* o "click" que o navegador solta logo depois não deve contar como toque no ícone */
    var m = maisPerto(rot + clamp(a.vx, -0.006, 0.006) * 220); /* um empurrão rápido vai um pouco mais longe */
    if (m !== sel) trocar(m);
    girarAte();
  }
  /* A animação NÃO depende da rolagem da página: quem escolhe é o dedo (arrastar ou tocar). A rolagem só serve para
     esconder os botões flutuantes enquanto o painel (que já tem WhatsApp) está na tela. */
  function visivel() {
    tick = 0;
    if (!EL || !EL.isConnected) return;
    var r = EL.getBoundingClientRect(); if (!r.height) return;
    document.documentElement.classList.toggle("nv-on", r.bottom > 80 + r.height * 0.4 && r.top < window.innerHeight * 0.5);
  }
  function agenda() { if (!tick) tick = window.requestAnimationFrame ? requestAnimationFrame(visivel) : (visivel(), 0); }
  function tocou(e) {
    if (Date.now() - foiArrasto < 400) return;
    var b = e.target.closest ? e.target.closest(".nv-c") : null; if (!b || !EL.contains(b)) return;
    var pw = EL.querySelector(".nv-pw"); if (pw) pw.setAttribute("aria-live", "polite");
    escolher(parseInt(b.getAttribute("data-i"), 10) || 0);
  }

  window.nuvemSync = function () {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    EL = document.querySelector("[data-nuvem]"); if (!EL) { document.documentElement.classList.remove("nv-on"); return; }
    ST = EL.querySelector(".nv-st"); AR = EL.querySelector(".nv-ar"); CH = EL.querySelectorAll(".nv-c"); ITS = dados(); N = Math.min(CH.length, ITS.length);
    if (!N) return;
    sel = 0; medir(); alvo();
    var rm = EL.querySelector(".nv-rm");
    if (rm && reduzSO() && !forcar()) {
      rm.hidden = false;
      rm.addEventListener("click", function () {
        try { window.localStorage.setItem("djf-anim", "1"); } catch (e) {}
        rm.hidden = true;
        if (window.requestAnimationFrame) { rot = rotT - 1.7; posicionar(); if (!raf) raf = requestAnimationFrame(quadro); }
      });
    }
    AR.addEventListener("click", tocou);
    AR.addEventListener("pointerdown", arrastaIni); AR.addEventListener("pointermove", arrastaMov);
    AR.addEventListener("pointerup", arrastaFim); AR.addEventListener("pointercancel", arrastaFim);
    if (reduz() || !window.requestAnimationFrame) { rot = rotT; posicionar(); EL.classList.add("ready"); visivel(); }
    else { rot = rotT - 1.7; posicionar(); EL.classList.add("ready"); raf = requestAnimationFrame(quadro); visivel(); }
    if (!ligado) {
      ligado = true;
      window.addEventListener("scroll", agenda, { passive: true });
      window.addEventListener("resize", function () { medir(); posicionar(); agenda(); }, { passive: true });
    }
  };
})();
