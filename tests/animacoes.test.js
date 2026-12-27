const { t, igual, verdade } = require("./helpers/harness");
const { carregar, ler } = require("./helpers/site");

const sessao = (w) => { const m = new Map(); Object.defineProperty(w, "sessionStorage", { value: { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }, configurable: true }); return m; };
const introLigada = (hash, antes) => { const a = carregar(hash, { antes: (w) => { sessao(w); if (antes) antes(w); } }); return a.doc.documentElement.classList.contains("intro-on"); };

t("abertura 'A placa acende': roda na home, 1x por sessão", () => {
  verdade(introLigada("home"), "deveria rodar na home");
  verdade(introLigada(""), "deveria rodar sem hash");
  const a = carregar("home", { antes: (w) => { const m = sessao(w); m.set("djf-intro", "1"); } });
  verdade(!a.doc.documentElement.classList.contains("intro-on"), "não pode repetir na mesma sessão");
});
t("abertura não roda em link direto (produto, loja) nem com 'reduzir movimento'", () => {
  verdade(!introLigada("produto-pb-35"), "não pode atrasar link de produto");
  verdade(!introLigada("loja-capinhas"), "não pode atrasar link de loja");
  verdade(!introLigada("home", (w) => { w.matchMedia = () => ({ matches: true }); }), "deve respeitar reduzir movimento");
});
t("abertura é pulável e tem plano B em CSS (nunca trava o site)", () => {
  const css = ler("css/styles.css");
  verdade(/html\.intro-on #intro\{[^}]*animation:introOut/.test(css), "falta saída automática em CSS");
  verdade(/intro-skip/.test(ler("js/intro.js")) && /pointerdown/.test(ler("js/intro.js")), "falta pular com toque");
  verdade(/#intro\{display:none/.test(css), "overlay deve começar escondido");
  verdade(/aria-hidden="true"/.test(ler("index.html").match(/<div id="intro"[^>]*>/)[0]), "overlay deve ser aria-hidden");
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
