# Plano — F04 API de parceiros

1. Helper `requirePartnerKey`.
2. Route handlers em `app/api/partner/...`.
3. Reusar `purchaseTicket` e query de ocupação.
4. Testes de contrato (401, 422, 404, 409, 202, GET ticket).
5. Teste de rajada: 30 POSTs paralelos, lotação 5, duas rodadas.
