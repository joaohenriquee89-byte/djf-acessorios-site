const fs = require("node:fs"), path = require("node:path");
const { t, igual, verdade } = require("./helpers/harness");
const { ler, carregar } = require("./helpers/site");
const css = ler("css/premium.css"), html = ler("index.html");

t("premium.css é carregado depois do styles.css e não usa recursos externos", () => {
  verdade(html.indexOf("css/styles.css") > -1 && html.indexOf("css/premium.css") > html.indexOf("css/styles.css"), "ordem dos CSS");
  verdade(!/https?:\/\//.test(css) && !/@import/.test(css) && !/url\(/.test(css), "CSS premium não pode chamar nada de fora");
});
t("identidade intacta: sem #39ff14 fora do --g3 e sem novas cores de destaque", () => {
  verdade(!/#39ff14/i.test(css), "#39ff14 só pode existir como --g3 no styles.css");
  verdade(/var\(--g\)/.test(css), "o verde DJF (--g) continua sendo a cor de destaque");
});
t("home: barra de confiança, trilhos de produto, seção clara com as duas lojas", () => {
  const a = carregar("home"), d = a.doc;
  verdade(d.querySelector(".pf") && d.querySelectorAll(".pf .w>div").length === 4, "barra de confiança");
  verdade(d.querySelectorAll(".grid.rail").length === 2, "dois trilhos de produtos");
  verdade(d.querySelectorAll(".grid.rail .card [data-add]").length >= 8, "cards precisam manter o botão Adicionar");
  const lt = d.querySelector(".lt"); verdade(lt, "seção clara");
  verdade(lt.textContent.includes("Como comprar") && lt.textContent.includes("Guararapes") && lt.textContent.includes("Pátio Maceió"), "textos da seção clara");
  const wa = [...lt.querySelectorAll('a[href^="https://wa.me/"]')].map((x) => x.getAttribute("href"));
  verdade(wa.some((h) => h.includes("5581999216309")) && wa.some((h) => h.includes("5582999025126")), "WhatsApp das duas lojas");
  verdade(lt.querySelectorAll('a[href^="https://www.google.com/maps/"]').length === 2, "dois links de mapa");
  verdade([...lt.querySelectorAll("a[target=_blank]")].every((x) => /noopener/.test(x.rel)), "links externos com rel=noopener");
});
t("garantia continua com o texto honesto e só um h1 na home", () => {
  const d = carregar("home").doc;
  verdade(d.querySelector(".pf").textContent.includes("Garantia de 3 meses"), "garantia");
  igual(d.querySelectorAll("h1").length, 1, "h1 duplicado");
});
t("movimento: nada longo, nada que pule (transições ≤ .8s fora da inclinação do celular)", () => {
  for (const m of css.matchAll(/(?:transition|animation)[^;{}]*?(\d*\.?\d+)s/g)) verdade(parseFloat(m[1]) <= 0.8, "tempo longo: " + m[0]);
  verdade(!/infinite/.test(css), "sem animação infinita no CSS premium");
  verdade(/prefers-reduced-motion/.test(css), "respeita movimento reduzido");
});
t("botões flutuantes saem da frente ao rolar", () => { verdade(/html\.fab-h \.fab/.test(css) && /fab-h/.test(ler("js/app.js")), "regra fab-h"); });
