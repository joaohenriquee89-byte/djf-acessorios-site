# Frete por CEP (Melhor Envio)

O carrinho calcula o frete chamando `POST /api/frete`, uma função do Cloudflare Workers (`worker/index.mjs`)
que consulta a API de cotação do Melhor Envio. O token fica só no painel do Cloudflare.

## Configurar (uma vez)
No painel do Cloudflare: Workers e Pages > `loja` > Configurações > Variáveis e segredos.
Adicione **os três como "Secret" (segredo)**, não como variável de texto:

| Nome | Valor |
|---|---|
| `MELHORENVIO_TOKEN` | token gerado no Melhor Envio, só com a permissão de cálculo de frete (`shipping-calculate`) |
| `CONTATO_EMAIL` | e-mail de contato (o Melhor Envio exige no cabeçalho User-Agent) |
| `ORIGEM_CEP` | CEP de origem dos envios, só números |

Sem esses três, a função responde 503 e o carrinho mostra "Não consegui calcular o frete agora" e segue
funcionando pelo WhatsApp.

## Pesos e medidas
Ficam em `public/js/frete.js` (`FRETE_PACOTE`, por categoria, de UMA unidade já embalada). Os valores atuais são
provisórios: conferir com balança e régua. Valor errado = frete mostrado errado.

## Regras do carrinho
- Entrega grátis a partir de R$ 299,90 (`FRETE_GRATIS` em `public/js/app.js`): a opção mais barata vira "Grátis".
- "Retirar na loja" é sempre grátis.
- Nos previews do Netlify (`deploy-preview-N--…`) o site mostra valores de SIMULAÇÃO, porque a função só existe no Cloudflare.
