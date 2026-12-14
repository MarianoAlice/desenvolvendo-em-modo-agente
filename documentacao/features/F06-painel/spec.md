# Spec — F06 Painel

Na gestão do evento, bloco de números (vitrine + API):

| Campo | Definição |
|---|---|
| Confirmados | count `status = confirmed` (com check-in inclusive) |
| Pendentes | count `pending` |
| Check-ins | count `confirmed` AND `checked_in_at IS NOT NULL` |
| Vagas disponíveis | R05; 0 se evento cancelado |
| Receita | soma `price_cents` dos `confirmed`, formatada em reais |
| Estornados | count `refunded` |

`declined` e `cancelled` (ingresso) não entram em Confirmados nem Receita.

Recarregar a página atualiza (sem websocket).
