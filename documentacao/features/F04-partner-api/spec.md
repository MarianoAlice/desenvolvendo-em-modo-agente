# Spec — F04 API de parceiros

Contrato fixo. Base `$API` = origem do Next (`http://localhost:3000`). Header `X-Api-Key` em todas as rotas.

## Auth

Sem header ou chave ≠ seed → 401 `{"error":"unauthorized"}`.

## GET /api/partner/events

200 array de publicados não cancelados:

```json
{ "id": "evt_...", "name": "...", "startsAt": "2026-12-05T21:00:00-03:00", "priceCents": 10000, "availableSeats": 2 }
```

`startsAt` em ISO-8601 com offset `-03:00`. `availableSeats` = R05.

## POST /api/partner/events/{eventId}/purchases

Body JSON `{ "buyerEmail", "cardNumber" }`. Não vincula `user_id`.

Ordem de erro **depois** da chave:

1. corpo inválido (campo faltando, e-mail malformado, cartão ≠ 16 dígitos) → 422 `{"error":"invalid_request"}`
2. evento inexistente, rascunho ou cancelado → 404 `{"error":"event_not_available"}`
3. sem vaga → 409 `{"error":"sold_out"}`

Sucesso: 202 `{ "ticketId", "code", "status": "pending" }`. Mesma `purchaseTicket` de F03 (lock).

## GET /api/partner/tickets/{ticketId}

200 `{ "ticketId", "code", "eventId", "status", "checkedIn" }` qualquer canal. 404 `{"error":"ticket_not_found"}`.
