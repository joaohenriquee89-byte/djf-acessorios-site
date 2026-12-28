/* "O celular que se monta" — trecho da home, logo depois das Coleções.
   Um celular grande fica à vista enquanto a página rola NORMALMENTE (só "sticky" em CSS, sem prender nem controlar a rolagem).
   Quatro capítulos de texto passam ao lado; quando um deles chega ao meio da tela, o celular ganha a peça daquele passo:
   capa encaixa (com faíscas), película passa e "cura" a tela, cabo conecta e a carga sobe, e no fim tudo junto.
   Cada troca é uma animação curta (até 0,8 s) que dispara sozinha ao aparecer; nada acompanha o dedo. Só SVG e CSS,
   sem fotos de produto. Os preços "a partir de" vêm do catálogo real. Respeita prefers-reduced-motion (troca sem animar). */
(function () {
  "use strict";
  var CAP = [
    { n: "01", eb: "Capa", t: "Comece pela proteção.", x: "Capas premium em vários materiais e cores. Escolha a do seu modelo.", pr: [["capinhas", "A partir de"]], bt: "Ver capas", cat: "capinhas" },
    { n: "02", eb: "Película", t: "Depois, a tela.", x: "Películas para proteger contra riscos. Confirme a compatibilidade com o seu aparelho no WhatsApp.", pr: [["peliculas", "A partir de"]], bt: "Ver películas", cat: "peliculas", ex: 'Garantia de 3 meses em películas. <a href="#garantia">Ver condições</a>' },
    { n: "03", eb: "Energia", t: "E mantenha ligado.", x: "Cabos e carregadores completos, prontos para usar.", pr: [["carregadores", "Carregadores completos · a partir de"], ["cabos", "Cabos · a partir de"]], bt: "Ver carregadores", cat: "carregadores", bt2: "Ver cabos", cat2: "cabos" },
    { n: "04", eb: "Pronto", t: "Pronto para o dia.", x: "Fale com a equipe, tire as dúvidas de compatibilidade e monte o seu kit.", fim: true }
  ];

  function minimo(cat) {
    var min = 0;
    for (var i = 0; i < P.length; i++) if (P[i].c === cat && !esgot(P[i])) { var v = pv(P[i]); if (!min || v < min) min = v; }
    return min;
  }
  function zap(loja) {
    var t = "Olá! Quero montar o meu kit (capa, película e carregador) que vi no site da DJF Acessórios e confirmar disponibilidade e compatibilidade com o meu celular.\n\nMeu aparelho é: ";
    return "https://wa.me/" + WAS[loja] + "?text=" + enc(t);
  }
  function capitulo(c, i) {
    var pr = (c.pr || []).map(function (p) {
      var m = minimo(p[0]); return m ? '<div class="hs-pr"><small>' + esc(p[1]) + "</small>" + esc(money(m)) + "</div>" : "";
    }).join("");
    var bt = "";
    if (c.fim) {
      bt = '<div class="row"><a class="btn" target="_blank" rel="noopener noreferrer" href="' + zap("PE") + '">Chamar no WhatsApp</a><a class="btn o" href="#loja">Explorar coleção</a></div>' +
        '<p class="hs-ex"><a target="_blank" rel="noopener noreferrer" href="' + zap("AL") + '">ou WhatsApp do Pátio Maceió (AL)</a></p>';
    } else {
      bt = '<div class="row"><a class="btn o" href="#loja-' + esc(c.cat) + '">' + esc(c.bt) + "</a>" + (c.cat2 ? '<a class="btn o" href="#loja-' + esc(c.cat2) + '">' + esc(c.bt2) + "</a>" : "") + "</div>" + (c.ex ? '<p class="hs-ex">' + c.ex + "</p>" : "");
    }
    return '<article class="hs-c" data-i="' + i + '"><div class="hs-n"><b>' + c.n + "</b>" + esc(c.eb) + "</div><h3>" + esc(c.t) + "</h3><p>" + esc(c.x) + "</p>" + pr + bt + "</article>";
  }

  /* O celular (titânio, vidro, ilha) e as peças de cada passo: capa, película (com varredura), carga (cabo + cartão na tela) e faíscas. */
  function celular() {
    var spark = [[70, 50, -14, -14], [290, 50, 14, -14], [70, 490, -14, 14], [290, 490, 14, 14], [180, 44, 0, -18], [180, 496, 0, 18], [64, 270, -18, 0], [296, 270, 18, 0]]
      .map(function (s, k) { return '<path class="hs-sp" style="animation-delay:' + (k % 4) * 0.04 + 's" d="M' + s[0] + " " + s[1] + "l" + s[2] + " " + s[3] + '"/>'; }).join("");
    return '<svg class="hs-sv" viewBox="0 0 360 560" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="hsf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8a8a8"/><stop offset=".22" stop-color="#2b2b2b"/><stop offset=".5" stop-color="#707070"/><stop offset=".78" stop-color="#1c1c1c"/><stop offset="1" stop-color="#8f8f8f"/></linearGradient>' +
      '<radialGradient id="hsw" cx=".86" cy=".04" r="1.05"><stop offset="0" stop-color="#2f6000"/><stop offset=".5" stop-color="#0a1204"/><stop offset="1" stop-color="#040404"/></radialGradient>' +
      '<linearGradient id="hsg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset=".42" stop-color="#fff" stop-opacity=".02"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".09"/></linearGradient>' +
      '<linearGradient id="hsc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4a4a"/><stop offset=".45" stop-color="#161616"/><stop offset="1" stop-color="#3a3a3a"/></linearGradient>' +
      '<linearGradient id="hsk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a8a8a"/><stop offset=".5" stop-color="#e4e4e4"/><stop offset="1" stop-color="#7a7a7a"/></linearGradient>' +
      '<radialGradient id="hss" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="hsh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9aff00" stop-opacity=".26"/><stop offset="1" stop-color="#9aff00" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="hsb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="hsl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#4b63a8"/><stop offset=".5" stop-color="#0b1020"/><stop offset="1" stop-color="#000"/></radialGradient>' +
      '<clipPath id="hsp"><rect x="90" y="70" width="180" height="400" rx="27"/></clipPath></defs>' +
      '<ellipse class="hs-gl" cx="180" cy="290" rx="196" ry="262" fill="url(#hsh)"/>' +
      '<ellipse cx="180" cy="510" rx="106" ry="13" fill="url(#hss)"/>' +
      '<rect x="76" y="132" width="5" height="30" rx="2.5" fill="url(#hsf)"/><rect x="76" y="176" width="5" height="52" rx="2.5" fill="url(#hsf)"/><rect x="279" y="170" width="5" height="64" rx="2.5" fill="url(#hsf)"/>' +
      '<rect x="80" y="60" width="200" height="420" rx="36" fill="url(#hsf)"/><rect x="84" y="64" width="192" height="412" rx="32" fill="#060606"/>' +
      '<rect fill="url(#hsw)" x="90" y="70" width="180" height="400" rx="27"/>' +
      '<g><text class="hs-wm" x="180" y="252" text-anchor="middle">DJF</text><text class="hs-sub" x="180" y="274" text-anchor="middle">ACESSÓRIOS</text>' +
      '<rect x="106" y="85" width="3" height="5" rx="1" fill="#fff" opacity=".8"/><rect x="111" y="83" width="3" height="7" rx="1" fill="#fff" opacity=".8"/><rect x="116" y="81" width="3" height="9" rx="1" fill="#fff" opacity=".8"/>' +
      '<rect x="232" y="82" width="22" height="9" rx="3" fill="none" stroke="#fff" stroke-opacity=".7"/><rect x="234" y="84" width="14" height="5" rx="1.5" fill="#fff" opacity=".8"/>' +
      '<rect x="152" y="80" width="56" height="16" rx="8" fill="#000"/><circle cx="198" cy="88" r="4" fill="url(#hsl)"/>' +
      '<rect x="150" y="452" width="60" height="4" rx="2" fill="#fff" opacity=".5"/></g>' +
      '<g class="hs-chg"><rect x="110" y="304" width="140" height="62" rx="18" fill="#0a0a0a" stroke="#fff" stroke-opacity=".16"/><path class="hs-bolt" d="M130 322l-8 13h7l-3 11 10-15h-7z"/><text class="hs-ct" x="146" y="333">Carregando</text><rect x="126" y="348" width="108" height="6" rx="3" fill="#fff" fill-opacity=".16"/><rect class="hs-bat" x="126" y="348" width="108" height="6" rx="3"/></g>' +
      '<g clip-path="url(#hsp)"><rect x="90" y="70" width="180" height="400" fill="url(#hsg)"/></g>' +
      '<g class="hs-film"><rect class="hs-fe" x="92" y="72" width="176" height="396" rx="25"/><path class="hs-br" d="M96 100V82q0-6 6-6h18M264 100V82q0-6-6-6h-18M96 440v18q0 6 6 6h18M264 440v18q0 6-6 6h-18"/>' +
      '<g clip-path="url(#hsp)"><rect class="hs-sw" x="90" y="70" width="64" height="400" fill="url(#hsb)"/></g>' +
      '<rect class="hs-pl" x="124" y="418" width="112" height="26" rx="13"/><text class="hs-pt" x="180" y="435.5" text-anchor="middle">✓ Tela protegida</text></g>' +
      '<g class="hs-cab"><rect x="162" y="474" width="36" height="20" rx="5" fill="#0d0d0d" stroke="#8d8d8d" stroke-width="2.2"/><path d="M180 494C180 540 212 532 238 532" fill="none" stroke="url(#hsk)" stroke-width="7" stroke-linecap="round"/><rect x="236" y="506" width="72" height="52" rx="14" fill="#0d0d0d" stroke="#8d8d8d" stroke-width="2.2"/><path d="M308 522h14M308 542h14" fill="none" stroke="#e4e4e4" stroke-width="3" stroke-linecap="round"/><path class="hs-lz" d="M276 520l-10 16h14l-10 16"/></g>' +
      '<g class="hs-case"><rect x="70" y="50" width="220" height="440" rx="44" fill="none" stroke="url(#hsc)" stroke-width="12"/><rect x="75.5" y="55.5" width="209" height="429" rx="38.5" fill="none" stroke="#9aff00" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="3 5"/><rect x="288" y="140" width="7" height="56" rx="3.5" fill="url(#hsc)"/><rect x="65" y="128" width="7" height="34" rx="3.5" fill="url(#hsc)"/></g>' +
      '<g class="hs-sps">' + spark + "</g></svg>";
  }

  window.historiaHTML = function () {
    var intro = '<article class="hs-c hs-c0" data-i="0"><div class="eb">Monte a proteção</div><h2>Do celular nu ao completo.</h2><p>Role a página e veja o celular ganhar capa, película e carga. Cada passo leva à categoria certa.</p></article>';
    return '<section class="sec hs" data-historia data-s="0" aria-label="O celular que se monta"><div class="w hs-in">' +
      '<div class="hs-stage"><div class="hs-ph">' + celular() + "</div></div>" +
      '<div class="hs-ch">' + intro + CAP.map(function (c, i) { return capitulo(c, i + 1); }).join("") + "</div></div></section>";
  };

  /* Quem decide o passo é o trecho de texto que cruza uma faixa no meio da tela (IntersectionObserver): não há ouvinte de rolagem
     e nada segue o dedo. Sem IntersectionObserver o celular aparece completo, sem animação. */
  var io = null, bp = null, ligado = false;
  function aplicar(el, i) {
    el.setAttribute("data-s", String(i));
    for (var k = 1; k <= 4; k++) el.classList.toggle("c" + k, k <= i);
    var cs = el.querySelectorAll(".hs-c");
    for (var j = 0; j < cs.length; j++) cs[j].classList.toggle("on", j === i);
  }
  function ligar() {
    if (io) { io.disconnect(); io = null; }
    var el = document.querySelector("[data-historia]"); if (!el) return;
    var cs = el.querySelectorAll(".hs-c"); if (!cs.length) return;
    if (!("IntersectionObserver" in window)) { aplicar(el, 4); return; }
    bp = !!(window.matchMedia && window.matchMedia("(min-width:900px)").matches);
    el.classList.add("js"); aplicar(el, 0);
    io = new IntersectionObserver(function (es) {
      for (var n = 0; n < es.length; n++) if (es[n].isIntersecting) aplicar(el, parseInt(es[n].target.getAttribute("data-i"), 10) || 0);
    }, { rootMargin: bp ? "-45% 0px -45% 0px" : "-64% 0px -22% 0px", threshold: 0 });
    for (var i = 0; i < cs.length; i++) io.observe(cs[i]);
  }
  window.historiaSync = function () {
    ligar();
    if (!ligado) {
      ligado = true;
      window.addEventListener("resize", function () { /* troca de celular em pé para notebook: refaz a faixa de leitura */
        var largo = !!(window.matchMedia && window.matchMedia("(min-width:900px)").matches);
        if (largo !== bp && document.querySelector("[data-historia]")) ligar();
      }, { passive: true });
    }
  };
})();
