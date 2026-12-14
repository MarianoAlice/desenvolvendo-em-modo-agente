---
name: catraca-domain
description: Regras de domínio da Catraca (R01–R13), status de ingresso, gateway simulado, mensagens de check-in e contrato da API de parceiros. Use ao implementar ou alterar produto, vitrine, gestão, compras, ocupação, cancelamento, painel, check-in ou API.
---

# Catraca — domínio

Fonte: `arquivosIniciais/` e `documentacao/prd.md`. Mensagens e erros são **verbatim**.

## Status de ingresso

UI / API: pendente `pending`, confirmado `confirmed`, recusado `declined`, cancelado `cancelled`, estornado `refunded`. Check-in **não** é status: `checkedIn` / `checked_in_at`.

Ocupados (R05) = `pending` + `confirmed`. Disponíveis = lotação − ocupados; evento cancelado → 0.

## Regras (resumo operacional)

- R01: nome, início futuro, local, lotação ≥1, preço >0 (reais na UI, `priceCents` na API).
- R02: nasce rascunho; só `published` aparece na vitrine/API e aceita compra.
- R03: lotação ≥ ocupados; preço novo só nas compras seguintes (`tickets.price_cents` congelado).
- R04: gestão em `/organizador/eventos/[id]`.
- R06: um ingresso; nasce pending; ocupa vaga; responde sem esperar gateway.
- R07: sem vaga → vitrine `Ingressos esgotados`; API 409 `sold_out`; ocupados nunca > lotação sob concorrência.
- R08: aprova → confirmed; recusa → declined e libera vaga.
- R09: código único; Meus ingressos = evento + status + código.
- R10: ver ordem abaixo.
- R11: cancelar publicado é irreversível; ≤10s confirmed→refunded, pending→cancelled; gateway tardio não muda.
- R12: painel — Confirmados, Pendentes, Check-ins, Vagas disponíveis, Receita (só confirmed, preço da compra), Estornados.
- R13: organizador só os próprios; participante/visitante fora da área.

## Check-in (R10) — ordem e texto exato

1. Código inexistente ou outro evento → `Ingresso inválido para este evento`
2. Evento cancelado → `Evento cancelado`
3. Não confirmed → `Ingresso não confirmado`
4. Já check-in → `Ingresso já utilizado`
5. Senão → `Entrada liberada`

## Gateway

Cartão ≠ 16 dígitos: rejeitar **antes** de criar ingresso.

| Final | Resultado | Delay padrão |
|---|---|---|
| 0001 | aprovado | 2–5s |
| 0002 | recusado | 2–5s |
| 0003 | aprovado | 30–40s |
| 0004 | recusado | 30–40s |
| outro | recusado | 2–5s |

Modo avaliador: sem `GATEWAY_DELAY_MS`.

## API de parceiros

Header `X-Api-Key`. Sem/ inválida → 401 `{"error":"unauthorized"}`.

Depois da chave, erros da compra nesta ordem: 422 `invalid_request` → 404 `event_not_available` → 409 `sold_out`. Sucesso 202 pending.

GET events: só published; `availableSeats` = R05. GET ticket 404 `ticket_not_found`.

Detalhe: [reference.md](reference.md)
