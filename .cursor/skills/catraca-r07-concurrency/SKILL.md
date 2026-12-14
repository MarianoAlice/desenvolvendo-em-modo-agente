---
name: catraca-r07-concurrency
description: Garante lotação da Catraca sob compras simultâneas (R07) com SELECT FOR UPDATE e o teste de 30 POSTs. Use ao alterar compra, ocupação, API de parceiros ou o teste de rajada.
---

# R07 — lotação sob concorrência

Ocupados = tickets `pending` + `confirmed`. Sem vaga: UI `Ingressos esgotados`; API 409 `{"error":"sold_out"}`.

## Implementação obrigatória

Uma transação por compra:

1. `BEGIN`
2. `SELECT * FROM events WHERE id = $1 FOR UPDATE`
3. Recusar se não `published`
4. `COUNT(*)` pending+confirmed; se `>= capacity` → rollback, sold_out, **sem INSERT**
5. Senão INSERT pending + job de pagamento; `COMMIT`

Não usar contador solto. Vitrine e API chamam a **mesma** função.

## Prova

Evento **novo** lotação 5; 30 POSTs paralelos na API (cartão `...0001`):

```
seq 30 | xargs -P 30 -I{} curl -s -o /dev/null -w "%{http_code}\n" \
  -X POST "$API/api/partner/events/$E/purchases" \
  -H "X-Api-Key: $KEY" -H "Content-Type: application/json" \
  -d '{"buyerEmail":"carga{}@example.com","cardNumber":"4000000000000001"}' | sort | uniq -c
```

Exatamente **5×202 e 25×409**. Repetir em outro evento novo. Uma rajada verde não basta — rodar várias vezes.

Em ≤10s o painel: Confirmados 5, Vagas 0.
