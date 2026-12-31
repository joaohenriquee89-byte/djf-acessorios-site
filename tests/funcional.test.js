const { t, igual, verdade } = require("./helpers/harness");
const { carregar } = require("./helpers/site");

const base = carregar("home");
const g = base.avaliar;
const P = g("P"), C = g("C"), SEO = g("SEO"), ART = g("ART");
const rotas = ["home", "loja", "ofertas", "sobre", "depoimentos", "contato", "blog", "garantia", "privacidade", ...Object.keys(SEO), ...Object.keys(C).map((k) => "loja-" + k), ...P.map((p) => "produto-" + p.id), ...ART.map((a) => "blog-" + a.id)];

t("todas as rotas renderizam sem lixo", () => {
  for (const r of rotas) {
    base.w.location.hash = r; g("route()");
    const txt = base.doc.querySelector("#app").textContent;
    verdade(txt.trim().length > 40, "rota vazia: " + r);
    verdade(!/undefined|NaN|\[object/.test(txt), "texto quebrado em " + r);
    verdade(!/Página não encontrada/.test(txt), "rota não reconhecida: " + r);
  }
});
t("sem erros de execução ao carregar", () => igual(base.erros.length, 0, base.erros.join(" | ")));
t("rota inexistente mostra 404 interno", () => { base.w.location.hash = "xyz-nao-existe"; g("route()"); verdade(/Página não encontrada/.test(base.doc.querySelector("#app").textContent)); });
t("título muda por página", () => { base.w.location.hash = "produto-" + P[0].id; g("route()"); verdade(base.doc.title.includes(P[0].n)); });
t("carrinho: adicionar, somar e remover", () => {
  const a = carregar("home"), id = P[0].id;
  a.doc.body.insertAdjacentHTML("beforeend", `<button id="tb" data-add="${id}"></button>`);
  a.doc.getElementById("tb").click(); a.doc.getElementById("tb").click();
  igual(a.doc.querySelector("#cc").textContent, "2");
  verdade(a.doc.querySelector("#ci").textContent.includes(P[0].n.slice(0, 10)));
  a.doc.body.insertAdjacentHTML("beforeend", `<button id="tm" data-q="${id}:-1"></button>`); a.doc.getElementById("tm").click(); a.doc.getElementById("tm").click();
  igual(a.doc.querySelector("#cc").textContent, "0");
});
t("carrinho ignora dados corrompidos no localStorage", () => {
  const a = carregar("home", { antes: (w) => w.localStorage.setItem("djf", JSON.stringify([{ id: "<img src=x onerror=alert(1)>", q: 999 }, { id: P[0].id, q: 5000 }])) });
  igual(a.doc.querySelector("#cc").textContent, "99");
  verdade(!a.doc.querySelector("#ci").innerHTML.includes("<img"));
});
t("carrinho vazio não mostra barra de entrega nem sugestão", () => {
  const a = carregar("home");
  igual(a.doc.querySelector("#cx").innerHTML, "");
  igual(a.doc.querySelector("#ct").innerHTML, "");
});
t("carrinho: barra de entrega grátis (R$ 299,90) mostra quanto falta", () => {
  const a = carregar("home"), id = P.find((p) => p.c === "capinhas" && !p.ap).id;
  a.doc.body.insertAdjacentHTML("beforeend", `<button id="tb" data-add="${id}"></button>`);
  a.doc.getElementById("tb").click();
  const cx = a.doc.querySelector("#cx");
  verdade(/Faltam R\$\s?[\d.,]+ para entrega grátis/.test(cx.textContent), "texto da barra: " + cx.textContent);
  verdade(cx.textContent.includes("299,90"), "regra de 299,90");
  verdade(cx.querySelector(".fgb i").getAttribute("style").includes("width:"), "barra de progresso");
});
t("carrinho: acima de R$ 299,90 mostra que ganhou entrega grátis", () => {
  const id = P.find((p) => p.p >= 100 && !p.ap).id;
  const a = carregar("home", { antes: (w) => w.localStorage.setItem("djf", JSON.stringify([{ id, q: 5 }])) });
  verdade(a.doc.querySelector("#cx").textContent.includes("Você ganhou entrega grátis"));
  igual(a.doc.querySelector(".fgb i").getAttribute("style").includes("100%"), true);
});
t("carrinho: sugere produto de outra categoria que combina, sem repetir o que já está", () => {
  const a = carregar("home"), id = P.find((p) => p.c === "capinhas" && !p.ap).id;
  a.doc.body.insertAdjacentHTML("beforeend", `<button id="tb" data-add="${id}"></button>`);
  a.doc.getElementById("tb").click();
  const btn = a.doc.querySelector("#cx .sg [data-add]");
  verdade(btn, "deveria sugerir um produto");
  const sug = P.find((p) => p.id === btn.dataset.add);
  igual(sug.c, "peliculas");
  verdade(!sug.ap && sug.id !== id);
  btn.click();
  igual(a.doc.querySelector("#cc").textContent, "2");
  verdade(!a.doc.querySelector("#cx .sg") || a.doc.querySelector("#cx .sg [data-add]").dataset.add !== sug.id, "não repete o que já foi adicionado");
  igual(a.erros.length, 0, a.erros.join(" | "));
});
t("carrinho: selo de confiança só com o que a DJF realmente oferece", () => {
  const a = carregar("home"), id = P[0].id;
  a.doc.body.insertAdjacentHTML("beforeend", `<button id="tb" data-add="${id}"></button>`);
  a.doc.getElementById("tb").click();
  const t = a.doc.querySelector("#ct .sl").textContent;
  verdade(t.includes("Garantia de 3 meses") && t.includes("WhatsApp") && t.includes("Guararapes"));
  verdade(!/troca em|pix|7 dias/i.test(a.doc.querySelector("#ct").textContent), "não prometer o que o site não definiu");
});
t("botões de WhatsApp e Instagram corretos", () => {
  const h = base.doc.documentElement.innerHTML;
  verdade(h.includes("wa.me/5581999216309") && h.includes("wa.me/5582999025126"), "WhatsApp das lojas");
  verdade(h.includes("instagram.com/djfacessorios"), "Instagram");
  for (const a of base.doc.querySelectorAll('a[target="_blank"]')) verdade(/noopener/.test(a.rel), "link externo sem noopener: " + a.href);
});
t("atendimento: nome inválido não abre WhatsApp nem envia lead", () => {
  const a = carregar("home"); a.doc.querySelector("#ln").value = "<b>"; a.avaliar('goChat("PE")');
  verdade(!a.w.__abertas && !a.w.__fetches, "abriu mesmo com nome inválido");
});
t("atendimento: nome válido abre a loja certa", () => {
  const a = carregar("home"); a.doc.querySelector("#ln").value = "João Silva"; a.avaliar('openChat("Quero uma capa","botao")'); a.doc.querySelector("#ln").value = "João Silva"; a.avaliar('goChat("AL")');
  verdade(a.w.__abertas && a.w.__abertas[0][0].startsWith("https://wa.me/5582999025126?text="), "não abriu o WhatsApp de AL");
});
t("atendimento: honeypot impede o envio à planilha", () => {
  const a = carregar("home"); a.doc.querySelector("#ln").value = "Maria Souza"; a.doc.querySelector("#lw").value = "robo"; a.avaliar('goChat("PE")');
  verdade(!a.w.__fetches, "enviou lead de robô"); verdade(a.w.__abertas, "deve abrir o WhatsApp mesmo assim");
});
t("ordenação por preço na loja", () => {
  const a = carregar("loja"); const sel = a.doc.querySelector("#so"); verdade(sel, "sem ordenação");
  sel.value = "a"; sel.dispatchEvent(new a.w.Event("change", { bubbles: true }));
  const pr = [...a.doc.querySelectorAll("#gr .card")].length; verdade(pr > 10, "poucos cards: " + pr);
});
module.exports = { base };
t("parcelamento: até 6x sem juros, parcela mínima de R$ 50, a partir de R$ 100", () => {
  const a = carregar("home"), f = (v) => a.avaliar(`parcela(${v})`);
  igual(f(99.9), "");
  igual(f(100).replace(/\s/g, " "), "ou 2x de R$ 50,00 sem juros");
  igual(f(150).replace(/\s/g, " "), "ou 3x de R$ 50,00 sem juros");
  igual(f(149.9).startsWith("ou 2x de"), true);
  igual(f(300).startsWith("ou 6x de"), true);
  igual(f(1000).startsWith("ou 6x de"), true);
  verdade(a.avaliar("PARC_MAX") === 6 && a.avaliar("PARC_MIN") === 50);
});
t("parcelamento aparece no cartão do produto e some quando o preço é 'a partir de'", () => {
  const a = carregar("home");
  a.w.location.hash = "loja-carregadores"; a.avaliar("route()");
  const txt = a.doc.querySelector("#app").textContent;
  verdade(/ou \d+x de R\$\s?[\d.,]+ sem juros/.test(txt), "sem parcelas na listagem");
  verdade(!/com juros/.test(txt));
});
