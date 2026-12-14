# Spec — F03 Compras, ocupação e gateway

## Modelo

`tickets`: `id` (`tkt_` + nanoid), `event_id`, `user_id` nullable (null na API), `buyer_email`, `code` unique (8 chars A-Z0-9), `status`, `price_cents` (congelado), `checked_in_at` null, `channel` (`storefront` | `partner`), `created_at`.

`payment_jobs`: `ticket_id`, `card_last4`, `run_at`, `processed_at`.

## Ocupação (R05, R07)

Em transação:

```
SELECT * FROM events WHERE id = $1 FOR UPDATE;
occupied = COUNT(*) FROM tickets WHERE event_id = $1 AND status IN ('pending','confirmed');
se event.status != 'published' → recusar
se occupied >= capacity → sold_out, sem INSERT
senão INSERT pending + payment_job
```

Nunca decrementar um contador solto. Constraint auxiliar: não substitui o lock, só defesa.

## Gateway

Número com 16 dígitos; senão recusa **antes** do INSERT.

| Final | Resultado | Delay padrão |
|---|---|---|
| 0001 | approved | 2–5s |
| 0002 | declined | 2–5s |
| 0003 | approved | 30–40s |
| 0004 | declined | 30–40s |
| outro | declined | 2–5s |

`GATEWAY_DELAY_MS` (só teste) substitui o delay; modo padrão (avaliador) **não** define essa env.

Worker no Compose: poll `payment_jobs` onde `run_at <= now()` e `processed_at IS NULL`. Se o evento já está `cancelled` ou o ticket não está `pending`, marca processado e **não** muda status (R11).

Aprovado: `pending` → `confirmed`. Recusado: `pending` → `declined` (vaga some do COUNT).

## Vitrine

Participante autenticado; um ingresso por POST. Sem vaga: texto **`Ingressos esgotados`**. Resposta da compra é imediata (pending).

Meus ingressos: evento, rótulo de status, código.

## Cancelamento (R11)

No cancelar de F02: `UPDATE tickets SET status = 'refunded' WHERE event_id AND status = 'confirmed'`; `cancelled` onde `pending`. Deve concluir em ≤10s (síncrono no request de cancelar é aceitável).
