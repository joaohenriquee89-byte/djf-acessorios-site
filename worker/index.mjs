// Função de frete da DJF Acessórios (Cloudflare Workers, plano gratuito).
// Só responde a POST /api/frete. Todo o resto é servido como arquivo estático do site.
//
// Segredos/variáveis (definidos no painel do Cloudflare, NUNCA neste repositório):
//   MELHORENVIO_TOKEN  token de acesso do Melhor Envio (só permissão de cálculo de frete)
//   CONTATO_EMAIL      e-mail de contato exigido pelo Melhor Envio no cabeçalho User-Agent
//   ORIGEM_CEP         CEP de origem dos envios (8 dígitos)
const API = "https://melhorenvio.com.br/api/v2/me/shipment/calculate";
const LIM = { peso: [0.01, 30], c: [16, 100], l: [11, 100], a: [2, 100], valor: [0, 10000] };
const JSON_H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
const MAX_CORPO = 2000;

// Lê o corpo do pedido parando assim que passar do limite (não carrega corpo enorme na memória).
// Devolve o texto, ou null se o corpo for maior que o limite.
export async function lerCorpo(request, max = MAX_CORPO) {
  const declarado = Number(request.headers.get("Content-Length"));
  if (Number.isFinite(declarado) && declarado > max) return null;
  if (!request.body) return "";
  const leitor = request.body.getReader(), dec = new TextDecoder();
  let texto = "", total = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) { try { await leitor.cancel(); } catch {} return null; }
    texto += dec.decode(value, { stream: true });
  }
  return texto + dec.decode();
}

const resp =(obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: JSON_H });
const num = (v, [min, max]) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? n : null; };

// Valida o corpo vindo do site. Devolve { cep, peso, c, l, a, valor } ou null.
export function validar(b) {
  if (!b || typeof b !== "object") return null;
  const cep = String(b.cep ?? "").replace(/\D/g, "");
  if (cep.length !== 8) return null;
  const peso = num(b.peso, LIM.peso), c = num(b.c, LIM.c), l = num(b.l, LIM.l), a = num(b.a, LIM.a), valor = num(b.valor ?? 0, LIM.valor);
  if ([peso, c, l, a, valor].includes(null)) return null;
  return { cep, peso, c, l, a, valor };
}

// Transforma a resposta do Melhor Envio em opções simples. Ignora serviços com erro ou sem preço.
export function opcoes(lista) {
  if (!Array.isArray(lista)) return [];
  const out = [];
  for (const s of lista) {
    if (!s || s.error) continue;
    const preco = Number(s.custom_price ?? s.price);
    if (!Number.isFinite(preco) || preco <= 0) continue;
    const r = s.custom_delivery_range || s.delivery_range || {};
    const dias = Number(s.custom_delivery_time ?? s.delivery_time);
    const min = Number(r.min ?? dias), max = Number(r.max ?? dias);
    out.push({
      id: String(s.id),
      empresa: String(s.company?.name || "").slice(0, 40),
      servico: String(s.name || "").slice(0, 40),
      preco: Math.round(preco * 100) / 100,
      min: Number.isFinite(min) ? min : null,
      max: Number.isFinite(max) ? max : null,
    });
  }
  return out.sort((x, y) => x.preco - y.preco).slice(0, 6);
}

export async function cotar(dados, env, buscar = fetch) {
  const corpo = {
    from: { postal_code: String(env.ORIGEM_CEP).replace(/\D/g, "") },
    to: { postal_code: dados.cep },
    products: [{ id: "pedido", width: dados.l, height: dados.a, length: dados.c, weight: dados.peso, insurance_value: dados.valor, quantity: 1 }],
  };
  const r = await buscar(API, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: "Bearer " + env.MELHORENVIO_TOKEN,
      "User-Agent": "DJF Acessorios (" + env.CONTATO_EMAIL + ")",
    },
    body: JSON.stringify(corpo),
  });
  if (!r.ok) throw new Error("melhorenvio " + r.status);
  return opcoes(await r.json());
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/frete") return env.ASSETS ? env.ASSETS.fetch(request) : new Response("Não encontrado", { status: 404 });
    if (request.method !== "POST") return resp({ erro: "metodo" }, 405);
    const origem = request.headers.get("Origin");
    if (origem && origem !== url.origin) return resp({ erro: "origem" }, 403);
    if (!env.MELHORENVIO_TOKEN || !env.CONTATO_EMAIL || !/^\d{8}$/.test(String(env.ORIGEM_CEP || "").replace(/\D/g, ""))) return resp({ erro: "indisponivel" }, 503);
    let texto;
    try { texto = await lerCorpo(request); } catch { return resp({ erro: "corpo" }, 400); }
    if (texto === null) return resp({ erro: "corpo" }, 413);
    let dados;
    try { dados = validar(JSON.parse(texto)); } catch { dados = null; }
    if (!dados) return resp({ erro: "dados" }, 400);
    try { return resp({ opcoes: await cotar(dados, env) }); }
    catch { return resp({ erro: "indisponivel" }, 502); }
  },
};
