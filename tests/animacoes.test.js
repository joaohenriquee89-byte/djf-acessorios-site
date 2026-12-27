const { t, igual, verdade } = require("./helpers/harness");
const { carregar, ler } = require("./helpers/site");

const sessao = (w) => { const m = new Map(); Object.defineProperty(w, "sessionStorage", { value: { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }, configurable: true }); return m; };
const introLigada = (hash, antes) => { const a = carregar(hash, { antes: (w) => { sessao(w); if (antes) antes(w); } }); return a.doc.documentElement.classList.contains("acende"); };

t("'A placa acende' (logo do topo): roda na home, 1x por sessão", () => {
  verdade(introLigada("home"), "deveria rodar na home");
  verdade(introLigada(""), "deveria rodar sem hash");
  const a = carregar("home", { antes: (w) => { const m = sessao(w); m.set("djf-intro", "1"); } });
  verdade(!a.doc.documentElement.classList.contains("acende"), "não pode repetir na mesma sessão");
});
t("animação do logo não roda em link direto (produto, loja) nem com 'reduzir movimento'", () => {
  verdade(!introLigada("produto-pb-35"), "não pode atrasar link de produto");
  verdade(!introLigada("loja-capinhas"), "não pode atrasar link de loja");
  verdade(!introLigada("home", (w) => { w.matchMedia = () => ({ matches: true }); }), "deve respeitar reduzir movimento");
});
t("logo acende em até 0,5 s, sem tela de bloqueio e sem esconder conteúdo", () => {
  const css = ler("css/styles.css"), idx = ler("index.html"), js = ler("js/intro.js");
  verdade(!/id="intro"/.test(idx) && !/#intro\b/.test(css), "não pode existir overlay de abertura");
  const m = css.match(/html\.acende header \.logo i\{animation:logoOn ([\d.]+)s/);
  verdade(m && parseFloat(m[1]) <= 0.5, "animação deve durar no máximo 0,5 s");
  verdade(!/(opacity:0|visibility:hidden|display:none)/.test(css.match(/@keyframes logoOn\{[^]*?\}\}/)[0]), "keyframes não podem esconder o logo");
  verdade(/\},\s*600\)/.test(js), "classe deve sair logo após a animação");
});
t("endereço com ?neon força o efeito do logo, sem mudar o comportamento normal", () => {
  const js = ler("js/intro.js");
  verdade(/\[\?&\]neon/.test(js) && /!forca && sessionStorage\.getItem/.test(js), "falta o gatilho ?neon");
  verdade(js.indexOf("prefers-reduced-motion") < js.indexOf("forca"), "?neon não pode ignorar 'reduzir movimento'");
});
t("seção da película existe só na home e liga ao DOM sem erro", () => {
  const a = carregar("home");
  igual(a.doc.querySelectorAll("[data-pel]").length, 1);
  verdade(a.doc.querySelector(".pel-cln") && a.doc.querySelector(".pel-crk svg.pel-cr"), "faltam camadas da tela");
  igual(a.doc.querySelectorAll(".pel-bb").length, 10);
  a.avaliar("pelSync()");
  verdade(a.doc.querySelector("[data-pel]").style.getPropertyValue("--p") !== "", "pelSync deveria definir --p");
  for (const r of ["loja", "contato", "garantia", "produto-pb-35"]) { a.w.location.hash = r; a.avaliar("route()"); igual(a.doc.querySelectorAll("[data-pel]").length, 0, "película fora da home em " + r); }
  igual(a.erros.length, 0, a.erros.join(" | "));
});
t("progresso da película: 0 antes, 1 depois, cresce com a rolagem", () => {
  const a = carregar("home"), f = (top) => a.avaliar(`pelProgress(${top}, 800, 480)`);
  igual(f(2000), 0); igual(f(-500), 1);
  verdade(f(500) > f(400) === false && f(300) > f(500), "deve crescer quando o topo sobe");
  verdade(f(360) > 0 && f(360) < 1);
});
t("película: link para películas e garantia, sem promessa além da política", () => {
  const a = carregar("home"), tx = a.doc.querySelector(".pel-tx").textContent;
  verdade(a.doc.querySelector('.pel-tx a[href="#loja-peliculas"]') && a.doc.querySelector('.pel-tx a[href="#garantia"]'));
  verdade(/3 meses contra descolamento e bolhas/.test(tx), "texto deve citar a garantia real");
  verdade(!/(incorr|inquebr|à prova|indestrut)/i.test(tx), "sem promessa de resistência a quebra");
});
t("animações sem dependências externas e sem violar CSP", () => {
  const js = ler("js/anim.js") + ler("js/intro.js");
  verdade(!/https?:\/\//.test(js) && !/\beval\(|new Function|innerHTML\s*=\s*.*location|document\.write/.test(js));
  verdade(!/<script(?![^>]*\bsrc=)/.test(ler("index.html").replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, "")), "script inline");
});
