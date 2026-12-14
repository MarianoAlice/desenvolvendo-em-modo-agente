# Spec — F02 Eventos

## Modelo

`events`: `id` (text `evt_` + nanoid), `organizer_id`, `name`, `starts_at` (timestamptz), `venue`, `capacity` int ≥1, `price_cents` int >0, `status` (`draft` | `published` | `cancelled`).

UI mostra preço em reais; persistência em centavos.

## Regras

- Create/update: `starts_at` > now (comparar em UTC; UI em America/Sao_Paulo).
- Create: status = `draft`.
- Publicar: só `draft` → `published`.
- Cancelar: só `published` → `cancelled`. Irreversível. Sem edição, sem republicar.
- Editar: só `draft` ou `published`. Lotação nova ≥ ocupados (pending+confirmed). Preço novo não reescreve `tickets.price_cents`.
- Vitrine e GET partner: `status = published` apenas.
- URL de gestão: `/organizador/eventos/[id]`.

## Cancelamento e F03

F02 persiste `cancelled` e dispara a transição de ingressos (job imediato no mesmo request ou worker em ≤10s). F03 implementa a transição; F02 não deixa o evento editável depois.
