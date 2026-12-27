const { t, igual, verdade } = require("./helpers/harness");
const { carregar, ler } = require("./helpers/site");

const CATS = ["capinhas", "peliculas", "headphones", "eletronicos", "smartwatches", "cabos", "carregadores"];
const ROT = ["Capas", "Películas", "Headphones", "Power bank", "Smartwatch", "Cabos", "Carregador"];
const NOMES = ["Capas premium", "Películas", "Headphones", "Power bank", "Smartwatches", "Cabos", "Carregadores completos"];
const WAS = { PE: "5581999216309", AL: "5582999025126" };

t("nuvem: 7 categorias reais do catálogo (sem foto, só ícones)", () => {
  const a = carregar("home");
  const chips = [...a.doc.querySelectorAll(".nv-c")];
  igual(chips.length, 7);
  igual(chips.map((c) => c.querySelector(".nv-lb").textContent).join(","), ROT.join(","));
  for (const c of CATS) verdade(a.avaliar(`P.some(function(p){return p.c==="${c}"})`), "categoria sem produtos: " + c);
  igual(a.doc.querySelectorAll("[data-nuvem] img").length, 0, "a seção não pode usar foto de produto");
  igual(a.doc.querySelectorAll("[data-nuvem] svg.nv-sv .a").length, 7, "faltam camadas do acessório no celular");
  igual(a.erros.length, 0, a.erros.join(" | "));
});
t("nuvem: é o topo da home e substitui o celular antigo (um dispositivo só)", () => {
  const a = carregar("home");
  const main = a.doc.querySelector("main") || a.doc.body;
  const primeira = main.querySelector("section");
  verdade(primeira && primeira.hasAttribute("data-nuvem"), "a nuvem deve ser a primeira seção da home");
  igual(a.doc.querySelectorAll(".hero, .phone, .ha, .himg").length, 0, "o celular/hero antigo não pode existir");
  igual(a.doc.querySelectorAll("h1").length, 1, "deve haver um único h1");
  verdade(/Proteção que acompanha/.test(a.doc.querySelector("h1").textContent));
  verdade(a.doc.querySelector('[data-nuvem] .nv-st[data-flux="hero"]'), "linhas de fundo ficam no palco fixo");
  verdade(a.doc.querySelector('.nv-lk a[href="#loja"]'), "falta o caminho para a coleção");
});
t("nuvem: só na home; película e kit antigos não existem mais", () => {
  const a = carregar("home");
  igual(a.doc.querySelectorAll("[data-nuvem]").length, 1);
  igual(a.doc.querySelectorAll("[data-pel],[data-kit]").length, 0);
  for (const r of ["loja", "contato", "garantia", "produto-pb-35"]) { a.w.location.hash = r; a.avaliar("route()"); igual(a.doc.querySelectorAll("[data-nuvem]").length, 0, "apareceu em #" + r); }
  igual(a.erros.length, 0, a.erros.join(" | "));
});
const minCat = (a, c) => a.avaliar(`Math.min.apply(null,P.filter(function(p){return p.c==="${c}"&&!esgot(p)}).map(pv))`);
t("nuvem: painel só com o nome da categoria, 'a partir de' o menor preço real e dois botões; começa em capas", () => {
  const a = carregar("home");
  const pn = a.doc.querySelector(".nv-pn"), el = a.doc.querySelector("[data-nuvem]");
  igual(el.getAttribute("data-sel"), "capinha");
  igual(pn.querySelector(".nv-n").textContent, "Capas premium");
  const pr = pn.querySelector(".nv-pr").textContent.replace(/\s/g, " ");
  verdade(/a partir de/.test(pr) && pr.includes(a.avaliar(`money(${minCat(a, "capinhas")})`).replace(/\s/g, " ")), "preço deve ser o menor da categoria: " + pr);
  igual(pn.querySelector(".nv-d"), null, "não mostra descrição de produto específico");
  igual(pn.querySelector('a[href^="#produto-"]'), null, "não aponta para um produto específico");
  verdade(pn.querySelector('a[href="#loja-capinhas"]'), "Ver produtos deve abrir a categoria");
  verdade(pn.querySelector('a[href^="https://wa.me/' + WAS.PE + '?text="]'), "falta WhatsApp PE");
  verdade(pn.querySelector('a[href^="https://wa.me/' + WAS.AL + '?text="]'), "falta WhatsApp AL");
});
t("nuvem: cada ícone mostra a sua categoria, nome simples e o menor preço real", () => {
  const a = carregar("home", { antes: (w) => { w.matchMedia = () => ({ matches: true }); } }); // movimento reduzido: sem timers
  const el = a.doc.querySelector("[data-nuvem]"), chips = [...a.doc.querySelectorAll(".nv-c")];
  chips.forEach((c, i) => {
    c.click();
    const pn = a.doc.querySelector(".nv-pn"), pr = pn.querySelector(".nv-pr").textContent.replace(/\s/g, " ");
    igual(c.getAttribute("aria-pressed"), "true");
    igual(pn.querySelector(".nv-n").textContent, NOMES[i]);
    verdade(/a partir de/.test(pr) && pr.includes(a.avaliar(`money(${minCat(a, CATS[i])})`).replace(/\s/g, " ")), CATS[i] + ": preço " + pr);
    verdade(pn.querySelector(`a[href="#loja-${CATS[i]}"]`), "Ver produtos de " + CATS[i]);
    verdade(!/Kapbom|A.GOLD|PEJE|Tecido|Cerâmica/.test(pn.textContent), "nome de produto específico apareceu");
  });
  igual(el.getAttribute("data-sel"), "carregador");
  igual(a.erros.length, 0, a.erros.join(" | "));
});
t("nuvem: mensagem do WhatsApp identifica o item, a origem e pede o modelo do celular, sem prometer desconto", () => {
  const a = carregar("home");
  const href = a.doc.querySelector('.nv-pn a[href^="https://wa.me/' + WAS.PE + '"]').getAttribute("href");
  const msg = decodeURIComponent(href.split("?text=")[1]);
  verdade(/Capas premium/.test(msg) && /a partir de R\$/.test(msg) && /no site da DJF Acessórios/.test(msg) && /Meu aparelho é:/.test(msg) && /compatibilidade/.test(msg));
  verdade(!/desconto|promoção|\d+\s?%/i.test(msg));
  const al = a.doc.querySelector('.nv-pn a[href^="https://wa.me/' + WAS.AL + '"]');
  verdade(al && al.getAttribute("target") === "_blank" && /noopener/.test(al.getAttribute("rel")));
});
t("nuvem: acessível (botões reais, rótulos) e respeita 'reduzir movimento'", () => {
  const a = carregar("home");
  for (const c of a.doc.querySelectorAll(".nv-c")) { igual(c.tagName, "BUTTON"); verdade(/ver como fica/.test(c.getAttribute("aria-label")), "rótulo ausente"); }
  const js = ler("js/nuvem.js");
  verdade(/prefers-reduced-motion/.test(js) && /reduz\(\) \|\| !window\.requestAnimationFrame/.test(js), "deve respeitar reduzir movimento");
  verdade(!/setInterval/.test(js), "sem temporizador: só o dedo move a seção");
  const b = carregar("home", { antes: (w) => { w.matchMedia = () => ({ matches: true }); } });
  verdade(b.doc.querySelector("[data-nuvem]").classList.contains("ready"), "no modo reduzido deve ficar pronto sem animar");
});
t("nuvem: sem dependências externas, sem script inline, sem cor fora da paleta", () => {
  const js = ler("js/nuvem.js");
  verdade(!/https?:\/\/(?!wa\.me)/.test(js) && !/\beval\(|new Function|document\.write/.test(js));
  const css = ler("css/styles.css").split('/* v1.3 · "Escolha o seu acessório"')[1] || "";
  verdade(css.length > 800, "CSS da nuvem ausente");
  verdade(!/#39ff14/i.test(css + js), "cor fora da paleta");
  verdade(/<script[^>]*src="js\/nuvem\.js"[^>]*defer/.test(ler("index.html")));
});
t("nuvem: independente da rolagem — não prende a página, não troca sozinha ao rolar", () => {
  const css = ler("css/styles.css"), js = ler("js/nuvem.js");
  verdade(!/position:sticky/.test((css.match(/\.nvs[^{]*\{[^}]*\}/g) || []).join("")), "a seção do topo não pode ficar grudada");
  const nvs = (css.match(/\.nvs\{[^}]*\}/) || [""])[0];
  verdade(/height:var\(--sh\)\}/.test(nvs) && !/\+\s*\d+s?vh/.test(nvs), "a seção deve ter só a altura de uma tela (sem rolagem extra)");
  const pm = ler("css/premium.css"); verdade(/\.nvs\{height:auto;min-height:var\(--sh\)\}/.test(pm) && /\.nvs \.nv-st\{height:auto;min-height:var\(--sh\)/.test(pm), "o palco deve crescer com o conteúdo em telas baixas");
  verdade(!/preventDefault|scrollTo\(|scrollBy\(|wheel|touchmove/.test(js), "não pode sequestrar a rolagem");
  verdade(!/nuvemProgress|nuvemIndex|escolher\(i\);\s*\}\s*\n\s*\}/.test(js) , "não pode haver troca ligada à rolagem");
  const a = carregar("home"); const antes = a.doc.querySelector("[data-nuvem]").getAttribute("data-sel");
  a.w.dispatchEvent(new a.w.Event("scroll")); igual(a.doc.querySelector("[data-nuvem]").getAttribute("data-sel"), antes, "rolar a página não pode trocar o acessório");
});
t("girar com o dedo: arrastar para o lado troca o acessório; um toque simples não é arrasto", () => {
  const a = carregar("home", { antes: (w) => { w.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} }); } });
  const d = a.doc, ar = d.querySelector(".nv-ar"), w = a.w;
  const ev = (tipo, x, y, extra) => { const e = new w.Event(tipo, { bubbles: true, cancelable: true }); const ts = (extra && extra.timeStamp) || 0; Object.defineProperty(e, "timeStamp", { value: ts }); Object.assign(e, { clientX: x, clientY: y, pointerId: 1, isPrimary: true, button: 0 }); ar.dispatchEvent(e); };
  const sel0 = d.querySelector("[data-nuvem]").getAttribute("data-sel");
  ev("pointerdown", 100, 100); ev("pointermove", 103, 100, { timeStamp: 16 }); ev("pointerup", 103, 100, { timeStamp: 32 });
  igual(d.querySelector("[data-nuvem]").getAttribute("data-sel"), sel0, "movimento de 3px não pode girar");
  ev("pointerdown", 100, 100); ev("pointermove", 160, 102, { timeStamp: 40 }); ev("pointermove", 330, 102, { timeStamp: 80 }); ev("pointerup", 330, 102, { timeStamp: 120 });
  verdade(d.querySelector("[data-nuvem]").getAttribute("data-sel") !== sel0, "arrastar bastante tem que trocar o acessório");
  const pn = d.querySelector(".nv-pw").textContent; verdade(/R\$/.test(pn), "o painel segue com preço depois do giro");
  ev("pointerdown", 100, 100); ev("pointermove", 110, 220, { timeStamp: 40 }); ev("pointerup", 110, 220, { timeStamp: 80 });
  const s2 = d.querySelector("[data-nuvem]").getAttribute("data-sel");
  ev("pointerdown", 100, 100); ev("pointermove", 112, 260, { timeStamp: 40 }); ev("pointermove", 260, 262, { timeStamp: 70 }); ev("pointerup", 260, 262, { timeStamp: 90 });
  verdade(d.querySelector("[data-nuvem]").getAttribute("data-sel") === s2, "movimento mais vertical que horizontal é rolagem da página, não giro");
  const css = ler("css/premium.css"); verdade(/\.nv-ar\{[^}]*touch-action:pan-y/.test(css), "falta touch-action: pan-y (senão a página não rola com o dedo no celular)");
});

t("nuvem: se o sistema pede 'reduzir movimento', avisa e o botão 'Ativar animação' liga o giro suave neste aparelho", () => {
  const reduzido = (w) => { w.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} }); };
  const a = carregar("home", { antes: reduzido });
  const rm = a.doc.querySelector(".nv-rm");
  verdade(rm && !rm.hidden && /Ativar animação/.test(rm.textContent), "o aviso deve aparecer quando o sistema reduz o movimento");
  rm.click();
  verdade(rm.hidden, "o aviso some depois de ativar");
  igual(a.w.localStorage.getItem("djf-anim"), "1");
  const b = carregar("home", { antes: (w) => { w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} }); } });
  verdade(b.doc.querySelector(".nv-rm").hidden, "sem 'reduzir movimento' o aviso não aparece");
  igual(a.erros.length + b.erros.length, 0, a.erros.concat(b.erros).join(" | "));
});

t("nuvem: no notebook, parar o mouse sobre um ícone o traz para a frente (passar rápido ou girar por baixo não conta)", () => {
  const fila = [];
  const a = carregar("home", { antes: (w) => { w.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} }); w.setTimeout = (f, ms) => { fila.push({ f, ms }); return fila.length; }; w.clearTimeout = (id) => { if (fila[id - 1]) fila[id - 1].f = null; }; } });
  const d = a.doc, w = a.w, chips = [...d.querySelectorAll(".nv-c")], el = d.querySelector("[data-nuvem]");
  const mover = (alvo, tipo, buttons) => { const e = new w.Event("pointermove", { bubbles: true, cancelable: true }); Object.defineProperty(e, "timeStamp", { value: 1 }); Object.assign(e, { clientX: 50, clientY: 50, pointerId: 1, isPrimary: true, pointerType: tipo, buttons: buttons || 0 }); alvo.dispatchEvent(e); };
  const rodar = () => { while (fila.length) { const x = fila.shift(); if (x.f) x.f(); } };
  mover(chips[3], "touch"); rodar(); igual(el.getAttribute("data-sel"), "capinha", "toque não é 'passar o mouse'");
  mover(chips[3], "mouse", 1); rodar(); igual(el.getAttribute("data-sel"), "capinha", "com botão apertado é arrasto, não hover");
  mover(chips[3], "mouse"); mover(chips[4], "mouse"); mover(d.querySelector(".nv-ph"), "mouse"); rodar();
  igual(el.getAttribute("data-sel"), "capinha", "passar rápido por cima (saiu do ícone antes de parar) não escolhe");
  mover(chips[3], "mouse"); rodar(); igual(el.getAttribute("data-sel"), "powerbank", "parar o mouse sobre o ícone escolhe");
  verdade(/nv-m/.test(d.querySelector(".nv-cap").innerHTML), "dica para mouse");
  igual(a.erros.length, 0, a.erros.join(" | "));
});
