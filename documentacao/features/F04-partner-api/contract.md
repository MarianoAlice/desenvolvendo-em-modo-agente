# Contrato — F04 API de parceiros

## Pré-requisitos

- F02 e F03 no ar. `$API`, `$KEY`. `curl` disponível.

## Itens verificáveis

| Item | Como verificar | Mapeia |
|---|---|---|
| C-F04-01 | Nas três rotas, sem header e com chave errada: 401 `{"error":"unauthorized"}` | CA-F04-01 |
| C-F04-02 | GET events após publicar E1: item com `availableSeats` 2, `priceCents` 10000, `startsAt` com offset | CA-F04-02, XF-03-04 |
| C-F04-03 | POST purchases válido → 202 pending. `cardNumber: "123"` → 422 `invalid_request`. Evento rascunho/cancelado/inexistente → 404 `event_not_available`. Sem vaga → 409 `sold_out` | CA-F04-03 |
| C-F04-04 | GET ticket existente 200 com `checkedIn`. Id inexistente → 404 `ticket_not_found` | CA-F04-04 |
| C-F04-05 | Evento lotação 5; 30 POSTs paralelos: exatamente 5×202 e 25×409. Repetir em evento novo | CA-F04-05 (R07) |
| C-F04-06 | Ingresso da API ocupa vaga, aparece no check-in e no painel, e cancela/estorna com o evento | XF-04-06, XF-03-04 |

## Cross-feature neste contrato

- XF-03-04: C-F04-02, C-F04-03, C-F04-05
- XF-04-06: C-F04-06
