# Contrato — F03 Compras, ocupação e gateway

## Pré-requisitos

- F01 e F02 no ar. Evento publicado. Conta de participante (nova ou seed). Gateway no modo padrão (sem `GATEWAY_DELAY_MS`).

## Itens verificáveis

| Item | Como verificar | Mapeia |
|---|---|---|
| C-F03-01 | Comprar E1 na vitrine com `4000000000000001`. Meus ingressos mostra pendente; em ≤5s (reload) confirmado, com evento e código | CA-F03-01, CA-F03-03, CA-F03-04 (R06, R08, R09) |
| C-F03-02 | Compra API com `...0004` (pending). Antes de 30s, vitrine de E1 (lotação 2, 1 confirmado + 1 pending) mostra `Ingressos esgotados`. Depois do decline, vaga volta | CA-F03-01, CA-F03-02, CA-F03-03 (R05, R07, R08), XF-03-04 |
| C-F03-03 | Cartão `123` na vitrine não cria ingresso | CA-F03-07 |
| C-F03-04 | Após mudar preço para R$ 150, nova compra confirmada entra na receita com 150; as anteriores seguem 100 (ver F06) | CA-F03-05 (R03) |
| C-F03-05 | Cancelar com um confirmed e um pending (cartão lento 0003): em ≤10s confirmed→refunded, pending→cancelled; 45s depois o pending continua cancelled | CA-F03-06 (R11), XF-02-03 |
| C-F03-06 | Códigos únicos; Meus ingressos lista só os do participante logado | CA-F03-04 (R09) |

## Cross-feature neste contrato

- XF-02-03: C-F03-05
- XF-03-04: C-F03-02 (ocupação compartilhada; contrato F04 cobre o 409)
