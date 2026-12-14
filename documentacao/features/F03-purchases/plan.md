# Plano — F03 Compras

1. Tables `tickets` e `payment_jobs`.
2. Função `purchaseTicket` com `SELECT FOR UPDATE`.
3. Worker `worker/gateway.mjs` no Compose.
4. Formulário de compra na vitrine; mensagem `Ingressos esgotados`.
5. Página `/meus-ingressos`.
6. Transição síncrona no cancelamento do evento.
7. Testes: pending ocupa, recusa libera, cartão curto não cria, delay 0001 ≤5s, cancelamento + job tardio.
