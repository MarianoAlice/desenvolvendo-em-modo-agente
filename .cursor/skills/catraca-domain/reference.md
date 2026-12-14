# Contrato HTTP da API de parceiros

Rotas sob `$API`:

- `GET /api/partner/events`
- `POST /api/partner/events/{eventId}/purchases` body `{ "buyerEmail", "cardNumber" }`
- `GET /api/partner/tickets/{ticketId}`

IDs string (`evt_…`, `tkt_…`). Compras da API não vinculam conta, mas valem para lotação, painel, check-in e cancelamento.
