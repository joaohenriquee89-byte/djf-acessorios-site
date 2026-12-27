const { t, igual, verdade } = require("./helpers/harness");
const { carregar, ler } = require("./helpers/site");

const IDS = ["cp-tecido-preto", "pel-ceramics", "fone-kap9", "pb-agold-225", "sw-peje"];
const WAS = { PE: "5581999216309", AL: "5582999025126" };

t("kit: usa 5 produtos reais do catálogo, com foto, na ordem pedida", () => {
  const a = carregar("home");
  const ids = [...a.doc.querySelectorAll(".kit-c")].map((c) => c.getAttribute("href").replace("#produto-", ""));
  igual(JSON.stringify(ids), JSON.stringify(IDS));
  for (const id of IDS) {
    verdade(a.avaliar(`P.some(function(p){return p.id==="${id}"})`), "produto inexistente no catálogo: " + id);
    verdade(a.avaliar(`!!(IMG["${id}"]&&IMG["${id}"].length)`), "produto sem foto: " + id);
  }
  igual(a.erros.length, 0, a.erros.join(" | "));
});
t("kit: seção só na home, com 5 cartões que abrem o produto certo", () => {
  const a = carregar("home");
  igual(a.doc.querySelectorAll("[data-kit]").length, 1);
  const cards = [...a.doc.querySelectorAll(".kit-c")];
  igual(cards.length, 5);
  IDS.forEach((id, i) => igual(cards[i].getAttribute("href"), "#produto-" + id));
  for (const r of ["loja", "contato", "garantia", "produto-pb-35"]) { a.w.location.hash = r; a.avaliar("route()"); igual(a.doc.querySelectorAll("[data-kit]").length, 0, "kit apareceu em #" + r); }
  igual(a.erros.length, 0, a.erros.join(" | "));
});
t("kit: preço de cada item aparece, sem soma e sem inventar valor", () => {
  const a = carregar("home");
  const txt = a.doc.querySelector("[data-kit]").textContent;
  for (const id of IDS) {
    const p = a.avaliar(`P.filter(function(p){return p.id==="${id}"})[0]`);
    const brl = a.avaliar(`money(${p.p})`);
    verdade(txt.includes(brl.replace(/\s/g, " ")) || txt.replace(/\s/g, " ").includes(brl.replace(/\s/g, " ")), "preço ausente de " + id + " (" + brl + ")");
  }
  verdade(!/\btotal\b|\bsoma\b|\bsubtotal\b|\bR\$\s*[\d.]+,\d\d\s*no kit/i.test(txt), "não pode mostrar total do kit");
  verdade(/a partir de/i.test(txt), "película 'a partir de' deve manter o rótulo");
});
t("kit: botões de WhatsApp usam os números oficiais e levam a lista real do kit", () => {
  const a = carregar("home");
  const links = [...a.doc.querySelectorAll(".kit-cta a")];
  igual(links.length, 2);
  const [pe, al] = links.map((l) => l.getAttribute("href"));
  verdade(pe.startsWith("https://wa.me/" + WAS.PE + "?text="), "link PE errado");
  verdade(al.startsWith("https://wa.me/" + WAS.AL + "?text="), "link AL errado");
  const msg = decodeURIComponent(pe.split("?text=")[1]);
  for (const id of IDS) { const n = a.avaliar(`P.filter(function(p){return p.id==="${id}"})[0].n`); verdade(msg.includes(n), "mensagem sem " + n); }
  verdade(/confirmar disponibilidade e compatibilidade/i.test(msg), "mensagem deve pedir disponibilidade e compatibilidade");
  verdade(/Meu aparelho é:/.test(msg), "mensagem deve pedir o modelo do celular");
  verdade(/Montei este kit no site da DJF/.test(msg), "mensagem deve identificar a origem");
  verdade(!/\bdesconto\b|\d+\s?%/i.test(msg), "mensagem não pode prometer desconto");
  for (const l of links) { igual(l.getAttribute("target"), "_blank"); verdade(/noopener/.test(l.getAttribute("rel")), "falta noopener"); }
});
t("kit: WhatsApp aparece já no 1º item e a mensagem leva só o que já entrou", () => {
  const a = carregar("home");
  const css = ler("css/styles.css");
  verdade(/\.kit\.has-case \.kit-cta\{opacity:1/.test(css), "botões devem aparecer com o 1º item");
  verdade(!/\.kit\.fin\b/.test(css), "não pode depender do fim da rolagem");
  const m2 = decodeURIComponent(a.avaliar('kitMsg(2,"PE")').split("?text=")[1]);
  verdade(m2.includes("Capa Tecido Preto") && m2.includes("Película de Cerâmica"), "faltam os 2 primeiros");
  verdade(!m2.includes("Headphone") && !m2.includes("Smartwatch"), "não pode listar o que ainda não entrou");
  const m0 = decodeURIComponent(a.avaliar('kitMsg(0,"AL")').split("?text=")[1]);
  verdade(m0.includes("Smartwatch PEJE"), "n=0 deve levar o kit inteiro");
  verdade(a.avaliar('kitMsg(1,"AL")').startsWith("https://wa.me/" + WAS.AL + "?text="), "número de AL errado");
});
t("kit: rolagem curta (no máximo 2,5 telas)", () => {
  const m = ler("css/styles.css").match(/\.kit\{position:relative;height:\d+vh;height:calc\(100svh \* ([\d.]+)\)/);
  verdade(m && parseFloat(m[1]) <= 2.5, "seção longa demais: " + (m && m[1]));
});
t("kit: progresso e contagem de itens seguem a rolagem", () => {
  const a = carregar("home");
  const pr = (top) => a.avaliar(`kitProgress(${top},3000,800,64)`);
  igual(pr(200), 0); igual(pr(64), 0); igual(pr(64 - 2200), 1); verdade(pr(-1000) > 0 && pr(-1000) < 1);
  igual(a.avaliar("kitCount(0,5)"), 0);
  igual(a.avaliar("kitCount(0.09,5)"), 1);
  igual(a.avaliar("kitCount(0.73,5)"), 5);
  let ant = 0;
  for (let i = 0; i <= 100; i++) { const n = a.avaliar(`kitCount(${i / 100},5)`); verdade(n >= ant && n <= 5, "contagem deve só crescer até 5"); ant = n; }
});
t("kit: kitSync liga ao DOM sem erro; reduzir movimento mostra tudo de uma vez", () => {
  const a = carregar("home");
  a.avaliar("kitSync()");
  verdade(a.doc.querySelector("[data-kit]").hasAttribute("data-n"), "kitSync deveria definir data-n");
  const b = carregar("home", { antes: (w) => { w.matchMedia = () => ({ matches: true }); } });
  b.avaliar("kitSync()");
  verdade(b.doc.querySelector("[data-kit]").classList.contains("kit-static"), "deveria entrar no modo estático");
  igual(b.doc.querySelectorAll(".kit-c.on").length, 5);
  igual(a.erros.length + b.erros.length, 0, a.erros.concat(b.erros).join(" | "));
});
t("kit: sem dependências externas, sem script inline e sem criar paleta nova", () => {
  const js = ler("js/kit.js");
  verdade(!/https?:\/\/(?!wa\.me)/.test(js) && !/\beval\(|new Function|document\.write/.test(js), "dependência ou padrão proibido");
  verdade(/<script[^>]*src="js\/kit\.js"[^>]*defer/.test(ler("index.html")), "kit.js deve carregar com defer");
  const css = ler("css/styles.css").split("/* v1.3 · \"Monte o seu kit\"")[1] || "";
  verdade(css.length > 500, "CSS do kit ausente");
  verdade(!/#39ff14/i.test(css), "cor fora da paleta");
});
