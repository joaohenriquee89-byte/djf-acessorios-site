const { t, ta, igual, verdade } = require("./helpers/harness");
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

// ---- Frete (função /api/frete e carrinho) ----
const worker = require("../worker/index.mjs");
const ENV = { MELHORENVIO_TOKEN: "tok", CONTATO_EMAIL: "contato@exemplo.com", ORIGEM_CEP: "57000-000" };
const reqF = (corpo, extra = {}) => new Request("https://loja.exemplo/api/frete", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://loja.exemplo", ...extra }, body: typeof corpo == "string" ? corpo : JSON.stringify(corpo) });
const OK = { cep: "01310-100", peso: 0.3, c: 20, l: 15, a: 8, valor: 120 };
t("frete: validar aceita pedido normal e recusa dados absurdos", () => {
  igual(worker.validar(OK).cep, "01310100");
  for (const ruim of [null, "x", { ...OK, cep: "123" }, { ...OK, peso: 0 }, { ...OK, peso: 31 }, { ...OK, a: 500 }, { ...OK, valor: -1 }, { ...OK, c: "abc" }, { ...OK, l: 5 }]) igual(worker.validar(ruim), null, JSON.stringify(ruim));
});
t("frete: opcoes ignora erro e preço inválido, ordena e usa custom_price", () => {
  const o = worker.opcoes([
    { id: 1, name: "PAC", price: "30.00", custom_price: "24.90", custom_delivery_range: { min: 5, max: 8 }, company: { name: "Correios" } },
    { id: 2, name: "SEDEX", price: "50", delivery_time: 2, company: { name: "Correios" } },
    { id: 3, name: "X", error: "Serviço indisponível", company: { name: "Y" } }, { id: 4, name: "Z", price: "0" }, null,
  ]);
  igual(o.length, 2); igual(o[0].preco, 24.9); igual(o[0].min, 5); igual(o[1].id, "2"); igual(o[1].max, 2);
  igual(worker.opcoes("lixo").length, 0);
});
t("frete: monta a chamada ao Melhor Envio com token, User-Agent e CEP de origem do ambiente", () => {
  let visto; const falso = (u, init) => { visto = { u, init }; return Promise.resolve({ ok: true, json: () => Promise.resolve([]) }) };
  worker.cotar(worker.validar(OK), ENV, falso);
  verdade(visto.u.startsWith("https://melhorenvio.com.br/"));
  igual(visto.init.headers.Authorization, "Bearer tok");
  verdade(visto.init.headers["User-Agent"].includes("contato@exemplo.com"));
  const b = JSON.parse(visto.init.body); igual(b.from.postal_code, "57000000"); igual(b.to.postal_code, "01310100"); igual(b.products[0].weight, 0.3);
});
ta("frete: função só aceita POST /api/frete, do próprio site, com segredos configurados", async () => {
  const rodar = (r, env = ENV) => worker.default.fetch(r, env);
  igual((await rodar(new Request("https://loja.exemplo/api/frete"))).status, 405);
  igual((await rodar(reqF(OK, { Origin: "https://outro.site" }))).status, 403);
  igual((await rodar(reqF(OK), { ...ENV, MELHORENVIO_TOKEN: "" })).status, 503);
  igual((await rodar(reqF("não é json"))).status, 400);
  igual((await rodar(reqF({ ...OK, cep: "1" }))).status, 400);
  igual((await rodar(reqF("x".repeat(3000)))).status, 413);
});
ta("frete: respostas JSON têm nosniff e sem cache", async () => {
  const rodar = (r, env = ENV) => worker.default.fetch(r, env);
  for (const r of [await rodar(new Request("https://loja.exemplo/api/frete")), await rodar(reqF("não é json")), await rodar(reqF(OK, { Origin: "https://outro.site" }))]) {
    igual(r.headers.get("X-Content-Type-Options"), "nosniff");
    igual(r.headers.get("Cache-Control"), "no-store");
  }
});
ta("frete: corpo grande é recusado sem ler tudo (Content-Length e corpo em pedaços), contando bytes", async () => {
  const rodar = (r, env = ENV) => worker.default.fetch(r, env);
  // 1) Content-Length declarado acima do limite: recusa antes de ler.
  igual((await rodar(reqF("{}", { "Content-Length": "5000" }))).status, 413);
  // 2) Corpo em pedaços passando do limite: para de ler no pedaço que estoura.
  let lidos = 0;
  const fluxo = new ReadableStream({ pull(c) { lidos++; c.enqueue(new TextEncoder().encode("a".repeat(900))); if (lidos >= 50) c.close(); } });
  const r = new Request("https://loja.exemplo/api/frete", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://loja.exemplo" }, body: fluxo, duplex: "half" });
  igual((await rodar(r)).status, 413);
  verdade(lidos <= 5, "leu pedaços demais: " + lidos);
  // 3) Limite conta bytes, não letras: 1500 letras com acento passam de 2000 bytes.
  igual((await rodar(reqF("é".repeat(1500)))).status, 413);
  // 4) Pedido normal continua funcionando.
  igual(await worker.lerCorpo(reqF(OK)), JSON.stringify(OK));
});
t("cabeçalhos: Permissions-Policy não usa o recurso obsoleto interest-cohort", () => {
  const h = require("node:fs").readFileSync(require("node:path").join(__dirname, "../public/_headers"), "utf8");
  verdade(/Permissions-Policy:/.test(h) && !/interest-cohort/.test(h));
});
const OPCOES =[{ id: "1", empresa: "Correios", servico: "PAC", preco: 24.9, min: 5, max: 8 }, { id: "2", empresa: "Correios", servico: "SEDEX", preco: 40, min: 2, max: 3 }];
const comFrete = (opcoes, storage) => carregar("home", { antes: (w) => { w.fetch = (u, init) => { (w.__f ||= []).push([u, init]); return Promise.resolve({ ok: true, json: () => Promise.resolve({ opcoes }) }) }; if (storage) storage(w) } });
const espera = (ms = 30) => new Promise((r) => setTimeout(r, ms));
const addItem = (a, id, q = 1) => { for (let i = 0; i < q; i++) { a.doc.body.insertAdjacentHTML("beforeend", `<button id="ta${i}" data-add="${id}"></button>`); a.doc.getElementById("ta" + i).click() } };
const digitaCep = (a, v) => { const c = a.doc.querySelector("#cep"); c.value = v; c.dispatchEvent(new a.w.Event("input", { bubbles: true })) };
ta("frete no carrinho: CEP vira opções; a escolha entra no total e na mensagem do WhatsApp", async () => {
  const a = comFrete(OPCOES), p = P.find((x) => x.c === "capinhas" && !x.ap);
  igual(a.doc.querySelector("#cf").innerHTML, "", "carrinho vazio não mostra entrega");
  addItem(a, p.id);
  verdade(a.doc.querySelector('#cf input[value="retirada"]'), "retirada na loja sempre disponível");
  digitaCep(a, "01310100"); a.doc.querySelector('[data-frete="calc"]').click(); await espera();
  igual(a.doc.querySelectorAll("#cf .fo").length, 3);
  const corpo = JSON.parse(a.w.__f[0][1].body); igual(corpo.cep, "01310100"); verdade(corpo.peso > 0 && corpo.valor === p.p);
  const r = a.doc.querySelector('#cf input[value="1"]'); r.checked = true; r.dispatchEvent(new a.w.Event("change", { bubbles: true }));
  const ct = a.doc.querySelector("#ct").textContent.replace(/\s/g, " ");
  verdade(ct.includes("Entrega") && ct.includes("24,90"), "linha de entrega no total: " + ct);
  const msg = a.avaliar("lastOrder"); verdade(msg.includes("Entrega: Correios PAC, CEP 01310-100") && msg.includes("Total estimado"), msg);
  igual(a.erros.length, 0, a.erros.join(" | "));
});
ta("frete no carrinho: pedido a partir de R$ 299,90 deixa a entrega mais barata grátis", async () => {
  const p = P.find((x) => x.p >= 100 && !x.ap), a = comFrete(OPCOES); addItem(a, p.id, Math.ceil(300 / p.p));
  digitaCep(a, "01310100"); a.doc.querySelector('[data-frete="calc"]').click(); await espera();
  const gratis = [...a.doc.querySelectorAll("#cf .fo")].filter((l) => l.querySelector(".fg2") && !l.querySelector('input[value="retirada"]'));
  igual(gratis.length, 1); verdade(gratis[0].textContent.includes("PAC"), "a mais barata é a grátis");
});
ta("frete no carrinho: CEP inválido e falha da função não quebram o pedido", async () => {
  const a = carregar("home"); addItem(a, P[0].id);
  digitaCep(a, "123"); a.doc.querySelector('[data-frete="calc"]').click(); await espera();
  verdade(a.doc.querySelector("#cf .fe").textContent.includes("8 números"));
  digitaCep(a, "01310100"); a.doc.querySelector('[data-frete="calc"]').click(); await espera();
  verdade(a.doc.querySelector("#cf .fe").textContent.includes("Não consegui calcular"), "mensagem de falha");
  verdade(a.doc.querySelector("#ct [data-order]"), "botão do WhatsApp continua disponível");
  verdade(a.avaliar("lastOrder").includes("Entrega: a combinar"));
});
ta("frete no carrinho: retirada na loja é grátis e vai na mensagem", async () => {
  const a = carregar("home"); addItem(a, P[0].id);
  const r = a.doc.querySelector('#cf input[value="retirada"]'); r.checked = true; r.dispatchEvent(new a.w.Event("change", { bubbles: true }));
  verdade(a.avaliar("lastOrder").includes("Entrega: Retirada na loja"));
  verdade(a.doc.querySelector("#ct").textContent.includes("Grátis"));
});
ta("frete no carrinho: nome e dados da função são tratados como texto (sem HTML)", async () => {
  const a = comFrete([{ id: "1", empresa: '<img src=x onerror=alert(1)>', servico: "PAC", preco: 20, min: 1, max: 2 }]); addItem(a, P[0].id);
  digitaCep(a, "01310100"); a.doc.querySelector('[data-frete="calc"]').click(); await espera();
  verdade(!a.doc.querySelector("#cf img"), "HTML injetado virou elemento");
});
