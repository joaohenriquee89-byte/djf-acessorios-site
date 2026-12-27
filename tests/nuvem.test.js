const { t, igual, verdade } = require("./helpers/harness");
const { carregar, ler } = require("./helpers/site");

const IDS = ["cp-tecido-preto", "pel-ceramics", "fone-kap9", "pb-agold-225", "sw-peje", "cab-usbc", "carr-turbo"];
const ROT = ["Capinha", "Película", "Fone", "Power bank", "Smartwatch", "Cabo", "Carregador"];
const WAS = { PE: "5581999216309", AL: "5582999025126" };

t("nuvem: 7 acessórios, todos produtos reais do catálogo (sem foto, só ícones)", () => {
  const a = carregar("home");
  const chips = [...a.doc.querySelectorAll(".nv-c")];
  igual(chips.length, 7);
  igual(chips.map((c) => c.querySelector(".nv-lb").textContent).join(","), ROT.join(","));
  for (const id of IDS) verdade(a.avaliar(`P.some(function(p){return p.id==="${id}"})`), "produto fora do catálogo: " + id);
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
t("nuvem: painel com nome, para que serve, preço real e dois botões; começa na capinha", () => {
  const a = carregar("home");
  const pn = a.doc.querySelector(".nv-pn"), el = a.doc.querySelector("[data-nuvem]");
  igual(el.getAttribute("data-sel"), "capinha");
  const p = a.avaliar('P.filter(function(p){return p.id==="cp-tecido-preto"})[0]');
  verdade(pn.textContent.includes(p.n) && pn.textContent.includes(p.d), "faltam nome e descrição reais");
  verdade(pn.querySelector(".nv-pr").textContent.replace(/\s/g, " ").includes(a.avaliar(`money(${p.p})`).replace(/\s/g, " ")), "preço diferente do catálogo");
  verdade(pn.querySelector('a[href="#produto-cp-tecido-preto"]'), "falta Ver produto");
  verdade(pn.querySelector('a[href^="https://wa.me/' + WAS.PE + '?text="]'), "falta WhatsApp PE");
  verdade(pn.querySelector('a[href^="https://wa.me/' + WAS.AL + '?text="]'), "falta WhatsApp AL");
});
t("nuvem: tocar num ícone troca celular e painel; película mostra 'a partir de'", () => {
  const a = carregar("home", { antes: (w) => { w.matchMedia = () => ({ matches: true }); } }); // movimento reduzido: sem timers
  const el = a.doc.querySelector("[data-nuvem]"), chips = [...a.doc.querySelectorAll(".nv-c")];
  chips[1].click();
  igual(el.getAttribute("data-sel"), "pelicula");
  igual(chips[1].getAttribute("aria-pressed"), "true"); igual(chips[0].getAttribute("aria-pressed"), "false");
  const pn = a.doc.querySelector(".nv-pn");
  verdade(/Película de Cerâmica/.test(pn.textContent) && /a partir de/i.test(pn.textContent), "película deve manter 'a partir de'");
  verdade(pn.querySelector('a[href="#produto-pel-ceramics"]'));
  chips[6].click();
  igual(el.getAttribute("data-sel"), "carregador");
  verdade(/Carregador Completo 33W USB-C/.test(a.doc.querySelector(".nv-pn").textContent));
  igual(a.erros.length, 0, a.erros.join(" | "));
});
t("nuvem: mensagem do WhatsApp identifica o item, a origem e pede o modelo do celular, sem prometer desconto", () => {
  const a = carregar("home");
  const href = a.doc.querySelector('.nv-pn a[href^="https://wa.me/' + WAS.PE + '"]').getAttribute("href");
  const msg = decodeURIComponent(href.split("?text=")[1]);
  verdade(/Capa Tecido Preto/.test(msg) && /no site da DJF Acessórios/.test(msg) && /Meu aparelho é:/.test(msg) && /compatibilidade/.test(msg));
  verdade(!/desconto|promoção|\d+\s?%/i.test(msg));
  const al = a.doc.querySelector('.nv-pn a[href^="https://wa.me/' + WAS.AL + '"]');
  verdade(al && al.getAttribute("target") === "_blank" && /noopener/.test(al.getAttribute("rel")));
});
t("nuvem: acessível (botões reais, rótulos) e respeita 'reduzir movimento'", () => {
  const a = carregar("home");
  for (const c of a.doc.querySelectorAll(".nv-c")) { igual(c.tagName, "BUTTON"); verdade(/ver como fica/.test(c.getAttribute("aria-label")), "rótulo ausente"); }
  const js = ler("js/nuvem.js");
  verdade(/prefers-reduced-motion/.test(js) && /reduz\(\) \|\| !window\.requestAnimationFrame/.test(js), "deve respeitar reduzir movimento");
  verdade(!/setInterval/.test(js), "sem temporizador: só rolagem e toque movem a seção");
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
t("nuvem: a rolagem escolhe o acessório (0 no começo, último no fim, só avança)", () => {
  const a = carregar("home");
  const pr = (top) => a.avaliar(`nuvemProgress(${top},2400,700,64)`);
  igual(pr(200), 0); igual(pr(64), 0); igual(pr(64 - 1700), 1); verdade(pr(-500) > 0 && pr(-500) < 1);
  igual(a.avaliar("nuvemIndex(0,7)"), 0); igual(a.avaliar("nuvemIndex(1,7)"), 6); igual(a.avaliar("nuvemIndex(0.5,7)"), 3);
  let ant = 0;
  for (let i = 0; i <= 100; i++) { const n = a.avaliar(`nuvemIndex(${i / 100},7)`); verdade(n >= ant && n <= 6, "índice só pode crescer até 6"); ant = n; }
});
t("nuvem: fica fixa na tela só com CSS sticky (sem sequestrar a rolagem) e curta", () => {
  const css = ler("css/styles.css"), js = ler("js/nuvem.js");
  verdade(/\.nvs \.nv-st\{position:sticky/.test(css), "palco deve usar position:sticky");
  const m = css.match(/height:calc\(var\(--sh\) \+ (\d+)svh\)/);
  verdade(m && parseInt(m[1], 10) <= 220, "rolagem fixa longa demais: " + (m && m[1]));
  verdade(!/preventDefault|scrollTo\(|scrollBy\(|wheel|touchmove/.test(js), "não pode sequestrar a rolagem");
  const nvs = (css.match(/\.nvs\{[^}]*\}/) || [""])[0];
  verdade(nvs && !/overflow/.test(nvs), "a faixa alta (.nvs) não pode ter overflow, senão o sticky quebra");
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
