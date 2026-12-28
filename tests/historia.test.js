const { t, igual, verdade } = require("./helpers/harness");
const { ler, carregar } = require("./helpers/site");
const js = ler("js/historia.js"), css = ler("css/premium.css");

// IntersectionObserver falso: guarda quem foi observado e deixa o teste "cruzar a faixa" de um capítulo.
function falso(w) {
  w.__io = [];
  w.IntersectionObserver = class { constructor(cb, o) { this.cb = cb; this.o = o; this.els = []; w.__io.push(this); } observe(e) { this.els.push(e); } unobserve() {} disconnect() { this.els = []; } };
}
const cruzar = (w, i) => { const io = w.__io[w.__io.length - 1]; io.cb([{ target: io.els[i], isIntersecting: true }]); };
const minimo = (a, cat) => a.avaliar("(function(){var m=0;for(var i=0;i<P.length;i++)if(P[i].c==='" + cat + "'&&!esgot(P[i])){var v=pv(P[i]);if(!m||v<m)m=v}return money(m)})()");

t("história do celular: seção na home com introdução e 4 capítulos, depois das Coleções", () => {
  const a = carregar("home"), d = a.doc, h = d.querySelector("[data-historia]");
  verdade(h, "seção existe"); igual(h.querySelectorAll(".hs-c").length, 5, "intro + 4 capítulos");
  verdade(h.querySelector(".hs-sv"), "celular em SVG");
  verdade(d.querySelector("main").textContent.indexOf("Escolha pelo que você procura") < d.querySelector("main").textContent.indexOf("Do celular nu ao completo"), "depois das Coleções");
  igual(d.querySelectorAll("h1").length, 1, "continua só um h1");
  igual(a.erros.length, 0, "sem erro: " + a.erros.join("|"));
});
t("história: links e preços vêm do catálogo real (a partir de)", () => {
  const a = carregar("home"), h = a.doc.querySelector("[data-historia]"), tx = h.textContent;
  for (const c of ["capinhas", "peliculas", "carregadores", "cabos"]) {
    verdade(h.querySelector('a[href="#loja-' + c + '"]'), "link para " + c);
    verdade(tx.includes(minimo(a, c)), "preço mínimo de " + c + " = " + minimo(a, c));
  }
  verdade(!/https?:\/\/(?!wa\.me|www\.google)/.test(h.innerHTML), "nada de recurso externo");
});
t("história: WhatsApp das duas lojas com mensagem, links externos com noopener", () => {
  const h = carregar("home").doc.querySelector("[data-historia]");
  const wa = [...h.querySelectorAll('a[href^="https://wa.me/"]')];
  verdade(wa.some((x) => x.href.includes("5581999216309")) && wa.some((x) => x.href.includes("5582999025126")), "PE e AL");
  verdade(wa.every((x) => decodeURIComponent(x.href).includes("monta") || decodeURIComponent(x.href).includes("meu kit")) , "mensagem do kit");
  verdade(wa.every((x) => /noopener/.test(x.rel) && x.target === "_blank"), "rel/target");
});
t("história: cada capítulo que cruza a faixa liga as peças certas, e voltar desliga", () => {
  const a = carregar("home", { antes: falso }), h = a.doc.querySelector("[data-historia]");
  igual(h.getAttribute("data-s"), "0", "começa sem peça"); verdade(!h.classList.contains("c1"), "sem capa");
  cruzar(a.w, 1); igual(h.getAttribute("data-s"), "1"); verdade(h.classList.contains("c1") && !h.classList.contains("c2"), "só capa");
  cruzar(a.w, 3); igual(h.getAttribute("data-s"), "3"); verdade(h.classList.contains("c1") && h.classList.contains("c2") && h.classList.contains("c3") && !h.classList.contains("c4"), "capa, película, carga");
  cruzar(a.w, 4); verdade(h.classList.contains("c4"), "completo");
  cruzar(a.w, 2); verdade(h.classList.contains("c2") && !h.classList.contains("c3"), "voltar tira a carga");
  cruzar(a.w, 0); igual(h.getAttribute("data-s"), "0"); verdade(!h.classList.contains("c1"), "voltar ao celular nu");
  igual(h.querySelectorAll(".hs-c.on").length, 1, "um capítulo em destaque");
});
t("história: sem IntersectionObserver mostra o celular completo (sem animar e sem esconder texto)", () => {
  const a = carregar("home"), h = a.doc.querySelector("[data-historia]");
  verdade(h.classList.contains("c4") && !h.classList.contains("js"), "completo e sem atenuar textos");
});
t("história: não depende da rolagem (sem ouvinte de scroll) e o celular só é sticky em CSS", () => {
  verdade(!/["']scroll["']/.test(js) && !/getBoundingClientRect|pageYOffset|scrollY/.test(js), "o JS não lê nem escuta a rolagem");
  verdade(/\.hs-stage\{position:sticky/.test(css) && !/\.hs[^{]*\{[^}]*position:fixed/.test(css), "sticky e nunca fixed");
  verdade(!/overflow:\s*hidden/.test(css.slice(css.indexOf("O celular que se monta"))), "overflow hidden quebraria o sticky");
});
t("história: animações curtas, sem repetir para sempre e com movimento reduzido", () => {
  const trecho = css.slice(css.indexOf("O celular que se monta"));
  for (const m of trecho.matchAll(/(?:transition|animation)[^;{}]*?(\d*\.?\d+)s/g)) verdade(parseFloat(m[1]) <= 0.8, "tempo longo: " + m[0]);
  verdade(!/infinite/.test(trecho), "sem animação infinita");
  verdade(/prefers-reduced-motion:reduce\)\{\.hs \*\{transition:none!important;animation:none!important\}/.test(trecho), "movimento reduzido sem animar");
  verdade(!/#39ff14/i.test(trecho) && !/url\(/.test(trecho), "só o verde DJF e nada de url() no CSS");
});
