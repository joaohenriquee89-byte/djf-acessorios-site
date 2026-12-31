// Frete no carrinho: CEP -> opções de entrega (via /api/frete) + retirada na loja.
// ATENÇÃO: os pesos e medidas abaixo são PROVISÓRIOS. Conferir com balança/régua antes de publicar:
// c = comprimento (cm), l = largura (cm), a = altura (cm), p = peso (kg) de UMA unidade já embalada.
const FRETE_PACOTE = {
  peliculas: { p: .06, c: 16, l: 11, a: 2 }, capinhas: { p: .15, c: 18, l: 12, a: 3 }, cabos: { p: .1, c: 16, l: 11, a: 2 },
  carregadores: { p: .25, c: 18, l: 12, a: 6 }, smartwatches: { p: .3, c: 18, l: 12, a: 8 }, eletronicos: { p: .4, c: 18, l: 12, a: 5 },
  fones: { p: .15, c: 16, l: 12, a: 5 }, headphones: { p: .4, c: 22, l: 20, a: 9 }, microfone: { p: .3, c: 20, l: 12, a: 6 },
  suportes: { p: .3, c: 20, l: 15, a: 8 }, teclados: { p: .5, c: 30, l: 15, a: 4 }, hub: { p: .2, c: 16, l: 12, a: 4 }
};
const FRETE_PADRAO = { p: .3, c: 20, l: 15, a: 8 };
const FRETE_PREVIEW = /^deploy-preview-\d+--/.test(location.hostname); // só nos testes (preview): mostra valores de SIMULAÇÃO
const fr = { cep: "", digitado: null, ops: null, sel: "", busy: false, erro: "", chave: "", tm: 0, n: 0 };
try { const s = JSON.parse(localStorage.getItem("djf-frete") || "{}"); if (/^\d{8}$/.test(s.cep)) fr.cep = s.cep; } catch (e) {}

const freteCep = d => d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d;
const fretePrazo = o => { const a = o.min, b = o.max; if (!(a > 0 || b > 0)) return ""; return (a > 0 && b > 0 && a != b ? a + " a " + b : (b || a)) + " dias úteis"; };

function fretePacote() {
  let p = 0, c = 0, l = 0, a = 0, v = 0;
  for (const i of cart) { const x = P.find(y => y.id == i.id); if (!x) continue; const k = FRETE_PACOTE[x.c] || FRETE_PADRAO; p += k.p * i.q; c = Math.max(c, k.c); l = Math.max(l, k.l); a += k.a * i.q; v += pv(x) * i.q }
  return { peso: Math.round(p * 1000) / 1000, c, l, a: Math.max(a, 2), valor: Math.round(v * 100) / 100 };
}

// Opções com a regra de entrega grátis aplicada à mais barata (pedido a partir de FRETE_GRATIS).
function freteOpcoes(tot) {
  const o = (fr.ops || []).map(x => ({ ...x }));
  if (tot >= FRETE_GRATIS && o.length) { const m = o.reduce((a, b) => b.preco < a.preco ? b : a); m.gratis = true }
  return o;
}
// Resumo da escolha atual, usado no total e na mensagem do WhatsApp. null = nada escolhido.
function freteResumo(tot) {
  if (fr.sel == "retirada") return { valor: 0, texto: "Retirada na loja (grátis)" };
  const o = freteOpcoes(tot).find(x => x.id == fr.sel);
  if (!o) return null;
  const v = o.gratis ? 0 : o.preco;
  return { valor: v, texto: o.empresa + " " + o.servico + ", CEP " + freteCep(fr.cep) + (fretePrazo(o) ? " (" + fretePrazo(o) + ")" : "") + (o.gratis ? " - entrega grátis" : " - " + money(v)) };
}

function freteDesenha(tot) {
  const el = $("#cf"); if (!el) return;
  if (!cart.length) { el.innerHTML = ""; return }
  const foco = document.activeElement && document.activeElement.id == "cep";
  const dig = fr.digitado != null ? fr.digitado : fr.cep;
  const ops = freteOpcoes(tot);
  const linha = (id, titulo, sub, preco) => `<label class="fo"><input type="radio" name="fo" value="${esc(id)}"${fr.sel == id ? " checked" : ""}><span><strong>${esc(titulo)}</strong>${sub ? `<small>${esc(sub)}</small>` : ""}</span><b>${preco}</b></label>`;
  el.innerHTML = `<div class="fr"><b class="ft">Entrega</b><div class="fc"><input id="cep" inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="Seu CEP" aria-label="CEP" value="${esc(freteCep(dig))}"><button class="btn o" type="button" data-frete="calc"${fr.busy ? " disabled" : ""}>${fr.busy ? "Calculando…" : "Calcular"}</button></div><a class="fa" href="https://buscacepinter.correios.com.br/app/endereco/index.php" target="_blank" rel="noopener noreferrer">Não sei meu CEP</a>`
    + (fr.erro ? `<p class="fe" role="alert">${esc(fr.erro)}</p>` : "")
    + `<div class="fl2" role="radiogroup" aria-label="Opções de entrega">`
    + ops.map(o => linha(o.id, o.empresa + " " + o.servico, fretePrazo(o), o.gratis ? `<span class="fg2">Grátis</span>` : money(o.preco))).join("")
    + linha("retirada", "Retirar na loja", "Guararapes (PE) ou Pátio Maceió (AL). Combine no WhatsApp.", `<span class="fg2">Grátis</span>`)
    + `</div>${FRETE_PREVIEW && ops.length ? `<p class="note">Simulação: valores de teste, só aparecem neste preview.</p>` : ""}</div>`;
  if (foco) { const n = $("#cep"); n.focus(); n.setSelectionRange(n.value.length, n.value.length) }
}

async function freteCalcular() {
  const d = String(fr.digitado != null ? fr.digitado : fr.cep).replace(/\D/g, "");
  if (d.length != 8) { fr.erro = "Digite um CEP com 8 números."; return upd() }
  const antes = fr.sel; fr.cep = d; fr.digitado = null; fr.erro = "";
  try { localStorage.setItem("djf-frete", JSON.stringify({ cep: d })) } catch (e) {}
  const k = fretePacote();
  if (k.peso > 30 || k.a > 100) { fr.ops = null; fr.erro = "Pedido grande: o valor da entrega é combinado no atendimento."; return upd() }
  const id = ++fr.n; fr.busy = true; fr.chave = d + JSON.stringify(k); upd();
  let ops = null, erro = "";
  try {
    if (FRETE_PREVIEW) ops = [{ id: "sim1", empresa: "Simulação", servico: "Econômico", preco: 24.9, min: 6, max: 9 }, { id: "sim2", empresa: "Simulação", servico: "Expresso", preco: 42.5, min: 2, max: 3 }];
    else {
      const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 12000);
      const r = await fetch("/api/frete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cep: d, peso: k.peso, c: k.c, l: k.l, a: k.a, valor: k.valor }), signal: ac.signal });
      clearTimeout(tm);
      const j = await r.json();
      if (!r.ok || !Array.isArray(j.opcoes)) throw 0;
      ops = j.opcoes.filter(o => o && /^[\w-]{1,20}$/.test(String(o.id)) && Number(o.preco) > 0).map(o => ({ id: String(o.id), empresa: String(o.empresa || "").slice(0, 40), servico: String(o.servico || "").slice(0, 40), preco: Number(o.preco), min: Number(o.min) || 0, max: Number(o.max) || 0 }));
      if (!ops.length) erro = "Nenhuma transportadora atende esse CEP agora. Fale com a equipe pelo WhatsApp.";
    }
  } catch (e) { erro = "Não consegui calcular o frete agora. Você pode finalizar pelo WhatsApp e a equipe confirma o valor." }
  if (id != fr.n) return;
  fr.busy = false; fr.ops = erro ? null : ops; fr.erro = erro; fr.sel = antes == "retirada" || (fr.ops && fr.ops.some(o => o.id == antes)) ? antes : ""; upd();
}

// Chamado no fim de upd(): redesenha e, se o carrinho mudou depois de um cálculo, recalcula.
function freteSync(tot) {
  freteDesenha(tot);
  if (!fr.ops || fr.busy || !/^\d{8}$/.test(fr.cep) || fr.digitado != null) return;
  const chave = fr.cep + JSON.stringify(fretePacote());
  if (chave != fr.chave) { clearTimeout(fr.tm); fr.tm = setTimeout(freteCalcular, 700) }
}

document.addEventListener("click", e => { if (e.target.closest('[data-frete="calc"]')) freteCalcular() });
document.addEventListener("input", e => { if (e.target.id == "cep") { const d = e.target.value.replace(/\D/g, "").slice(0, 8); fr.digitado = d; if (d != fr.cep) { fr.ops = null; if (fr.sel != "retirada") fr.sel = ""; fr.erro = "" } e.target.value = freteCep(d); freteDesenha(0) } });
document.addEventListener("keydown", e => { if (e.target.id == "cep" && e.key == "Enter") { e.preventDefault(); freteCalcular() } });
document.addEventListener("change", e => { if (e.target.name == "fo") { fr.sel = e.target.value; upd() } });
