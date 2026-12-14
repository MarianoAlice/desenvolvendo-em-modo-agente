# PRD — Catraca MVP

Produto de venda de ingressos para eventos pequenos (shows em bar, workshops, meetups). Este PRD traduz o brief da fundadora (R01–R13) em features conectadas. O avaliador externo cobra o produto no fluxo dos passos 1–18; critério verde isolado não conta se as features se quebram ao se encontrarem.

Stack: Next.js App Router, PostgreSQL, gateway simulado, Docker Compose. Um comando sobe o produto com a seed carregada.

## Personas

| Persona | Como entra | O que faz |
|---|---|---|
| Visitante | sem login | vê a vitrine |
| Participante | cria conta (nome, e-mail, senha) | compra na vitrine, vê Meus ingressos |
| Organizador | contas vêm da seed; não se cadastra pelo produto | cria e opera os próprios eventos |
| Parceiro | sistema externo, `X-Api-Key` | lista eventos e compra pela API |

## Status de ingresso

| Rótulo na UI | Valor na API | Quando |
|---|---|---|
| pendente | `pending` | compra criada, aguardando o gateway |
| confirmado | `confirmed` | gateway aprovou |
| recusado | `declined` | gateway recusou |
| cancelado | `cancelled` | estava pendente quando o evento foi cancelado |
| estornado | `refunded` | estava confirmado quando o evento foi cancelado |

Check-in não é status: campo à parte `checkedIn` (API) / informação na gestão.

## Features

### F01 — Auth e acesso

**ID:** F01  
**Wave:** 1

**Provides:**
- Cadastro de participante (nome, e-mail, senha), login e logout.
- Sessão com papel `participant` ou `organizer`.
- Seed idempotente: organizador A, organizador B, um participante, chave de parceiro.
- Isolamento da área de organizador (R13).

**Consumes:** nada (fundação).

**Critérios de aceite:**
- CA-F01-01. Visitante cria conta de participante com nome, e-mail e senha e passa a entrar e sair. (acesso)
- CA-F01-02. Seed cria dois organizadores e um participante; rodar de novo não falha. Credenciais e chave de parceiro estão no README. (harness)
- CA-F01-03 (R13). Na área de organizador, cada organizador só vê e opera os próprios eventos, inclusive ao abrir a URL de gestão de um evento de outro. Participante e visitante não acessam a área de organizador.

### F02 — Eventos

**ID:** F02  
**Wave:** 2

**Provides:**
- Evento com nome, data/hora de início, local, lotação (≥1) e preço (>0 em reais).
- Estados: todo evento nasce `draft`; pode ser `published`; cancelamento de publicado é irreversível (`cancelled`).
- Página de gestão com URL própria por evento.
- Regras de edição: data futura; lotação nunca menor que vagas ocupadas; preço novo só vale para compras posteriores.

**Consumes:** F01 (identidade de organizador e isolamento).

**Critérios de aceite:**
- CA-F02-01 (R01). Criar e editar exigem nome, data/hora de início no futuro, local, lotação inteira ≥1 e preço em reais >0. Data no passado é rejeitada.
- CA-F02-02 (R02). Evento rascunho não aparece na vitrine nem na listagem da API de parceiros e não aceita compras. Publicado e não cancelado aparece e aceita.
- CA-F02-03 (R03). Reduzir lotação abaixo das vagas ocupadas (R05) é rejeitado; aumentar é aceito. Mudança de preço não altera compras já feitas.
- CA-F02-04 (R04). Cada evento tem URL própria de gestão onde o organizador edita, publica, cancela, faz check-in e vê o painel.
- CA-F02-05 (R11). Organizador cancela evento publicado; o cancelamento é irreversível: sai da vitrine e da API, não vende mais, não edita nem republica.

### F03 — Compras, ocupação e gateway

**ID:** F03  
**Wave:** 3

**Provides:**
- Compra de um ingresso (vitrine), nascendo `pending` e já ocupando vaga, sem esperar o gateway.
- Ocupação: pending + confirmed; disponíveis = lotação − ocupadas; cancelado → disponíveis = 0.
- Recusa sem vaga: vitrine exibe `Ingressos esgotados`. Ocupados nunca passam da lotação, inclusive com compras simultâneas.
- Gateway simulado pelos 4 finais do cartão; cartão ≠ 16 dígitos rejeitado antes de criar ingresso.
- Transições: aprova → `confirmed`; recusa → `declined` e libera vaga.
- Código único por ingresso; Meus ingressos mostra evento, status e código.
- Ao cancelar o evento: confirmed → `refunded`, pending → `cancelled` em até 10s; resposta tardia do gateway não muda esses status.

**Consumes:** F01 (participante autenticado na vitrine), F02 (evento publicado, lotação, preço vigente, cancelamento).

**Critérios de aceite:**
- CA-F03-01 (R05, R06). Compra na vitrine nasce pendente, já ocupa vaga e responde sem esperar o gateway. Vagas ocupadas = pending + confirmed. Em evento cancelado, disponíveis = 0.
- CA-F03-02 (R07). Sem vaga, a vitrine exibe `Ingressos esgotados`. Ocupados nunca excedem a lotação, nem com compras simultâneas.
- CA-F03-03 (R08). Cartão final 0001 confirma em até 5s (modo padrão 2–5s). Recusa libera a vaga.
- CA-F03-04 (R09). Cada ingresso tem código único. Em Meus ingressos o participante vê evento, status e código dos que comprou.
- CA-F03-05 (R03). O valor pago congelado no ingresso é o preço vigente no momento da compra.
- CA-F03-06 (R11). Em até 10s após cancelar: confirmados viram estornados, pendentes viram cancelados. Resposta do gateway depois disso não altera esses status.
- CA-F03-07. Cartão que não tem 16 dígitos é rejeitado antes de criar ingresso.

### F04 — API de parceiros

**ID:** F04  
**Wave:** 4 (paralela com F05)

**Provides:**
- `GET /api/partner/events`, `POST /api/partner/events/{eventId}/purchases`, `GET /api/partner/tickets/{ticketId}` no contrato fixo.
- Autenticação por `X-Api-Key`; compras pela API ocupam vaga, entram no painel, check-in e cancelamento como as da vitrine (não vinculam conta de participante).

**Consumes:** F02 (eventos publicados), F03 (ocupação, compra, código, status, gateway).

**Critérios de aceite:**
- CA-F04-01. As três rotas seguem o contrato: campos, HTTP e erros. Sem chave ou chave inválida → 401 `{"error":"unauthorized"}`.
- CA-F04-02. Listagem só traz publicados não cancelados, com `availableSeats` conforme R05 e `priceCents` em centavos.
- CA-F04-03. Compra: corpo inválido → 422 `invalid_request`; evento inexistente/rascunho/cancelado → 404 `event_not_available`; sem vaga → 409 `sold_out`; sucesso → 202 pending com `ticketId`, `code`, `status`.
- CA-F04-04. Consulta de ingresso de qualquer canal; inexistente → 404 `ticket_not_found`.
- CA-F04-05 (R07). Em evento novo com lotação 5, 30 compras simultâneas pela API resultam em exatamente 5 respostas 202 e 25 respostas 409. Repetir em um segundo evento novo.

### F05 — Check-in

**ID:** F05  
**Wave:** 4 (paralela com F04)

**Provides:**
- Check-in na página de gestão pelo código, com as mensagens exatas de R10 na ordem da lista.
- Campo `checkedIn` / `checked_in_at`; check-in não é status de ingresso.

**Consumes:** F02 (página de gestão, estado do evento), F03 (código, status do ingresso, canal de venda).

**Critérios de aceite:**
- CA-F05-01 (R10). A primeira situação verdadeira, nesta ordem, define a mensagem:
  1. código inexistente ou de outro evento → `Ingresso inválido para este evento`
  2. evento cancelado → `Evento cancelado`
  3. ingresso não confirmado → `Ingresso não confirmado`
  4. já passou pelo check-in → `Ingresso já utilizado`
  5. nenhuma das anteriores → `Entrada liberada`
- CA-F05-02 (R10). Em evento cancelado, `Evento cancelado` pode aparecer no lugar do campo; se o campo continuar visível, vale a lista.
- CA-F05-03. Ingresso de outro evento (inclusive comprado na API) neste check-in resulta em `Ingresso inválido para este evento`.

### F06 — Painel

**ID:** F06  
**Wave:** 5

**Provides:**
- Painel na página de gestão com as contas de R12, somando vitrine e API.

**Consumes:** F02 (evento, lotação, cancelamento), F03 (ingressos e preço congelado), F04 (vendas da API entram nas mesmas contas).

**Critérios de aceite:**
- CA-F06-01 (R12). Confirmados: ingressos `confirmed`, inclusive já com check-in.
- CA-F06-02 (R12). Pendentes: `pending`.
- CA-F06-03 (R12). Check-ins: confirmados com check-in.
- CA-F06-04 (R05, R12). Vagas disponíveis conforme R05 (0 se cancelado).
- CA-F06-05 (R03, R12). Receita: soma do valor pago pelos confirmados, preço vigente no momento de cada compra.
- CA-F06-06 (R12). Estornados: ingressos `refunded`. Confirmados estornados saem de Confirmados e da Receita.

## Grafo de dependências

```
F01 Auth
  └── F02 Eventos
        └── F03 Compras
              ├── F04 API de parceiros
              ├── F05 Check-in
              └── F06 Painel
        └── F06 Painel (estado do evento / cancelamento)
F04 ─── F06 Painel (vendas da API nas contas)
```

Arestas: F01→F02, F02→F03, F03→F04, F03→F05, F03→F06, F02→F06, F04→F06.

## Critérios cross-feature

Cada aresta do grafo tem pelo menos um critério que prova que o que uma feature provê chega na que consome.

| ID | Aresta | Critério |
|---|---|---|
| XF-01-02 | F01 → F02 | Organizador A não vê nem opera evento de B na lista nem na URL de gestão; participante e visitante não acessam a gestão. (R13) |
| XF-02-03 | F02 → F03 | Rascunho não aceita compra na vitrine; publicado aceita. Cancelar (F02) em até 10s transforma ingressos de F03: confirmed→refunded, pending→cancelled; gateway tardio não reabre. (R02, R11) |
| XF-03-04 | F03 → F04 | Compra na API usa a mesma ocupação e o mesmo gateway de F03: pending ocupa vaga; sem vaga → 409 `sold_out`; `availableSeats` na listagem = R05. |
| XF-03-05 | F03 → F05 | Código gerado na compra (vitrine ou API) é o código do check-in; status não confirmado → `Ingresso não confirmado`. |
| XF-02-06 | F02 → F06 | Evento cancelado: painel com Vagas disponíveis 0; edição bloqueada. |
| XF-03-06 | F03 → F06 | Painel reflete ingressos da vitrine: confirmados, pendentes, receita pelo preço congelado, estornados após cancelamento. |
| XF-04-06 | F04 → F06 | Compras pela API entram no painel, na lotação, no check-in e no cancelamento exatamente como as da vitrine. |

## Waves

| Wave | Features | Modo |
|---|---|---|
| 1 | F01 | sequencial |
| 2 | F02 | sequencial (consome F01) |
| 3 | F03 | sequencial (consome F02) |
| 4 | F04, F05 | **paralela** — branches/worktrees simultâneas, PRs para `main` |
| 5 | F06 | sequencial (consome F02, F03, F04) |

Prova da wave 4: PRs mergeados listados no README; o primeiro commit de cada PR é anterior ao último commit do outro.

## Rastreio R01–R13

| Regra | Critérios |
|---|---|
| R01 | CA-F02-01 |
| R02 | CA-F02-02, XF-02-03 |
| R03 | CA-F02-03, CA-F03-05, CA-F06-05 |
| R04 | CA-F02-04 |
| R05 | CA-F03-01, CA-F06-04, XF-03-04 |
| R06 | CA-F03-01 |
| R07 | CA-F03-02, CA-F04-05 |
| R08 | CA-F03-03 |
| R09 | CA-F03-04 |
| R10 | CA-F05-01, CA-F05-02, CA-F05-03 |
| R11 | CA-F02-05, CA-F03-06, XF-02-03 |
| R12 | CA-F06-01 … CA-F06-06 |
| R13 | CA-F01-03, XF-01-02 |

## Fora de escopo

- Deploy e qualquer ambiente além do local.
- Gateway de pagamento real, e-mail e notificações.
- App mobile e qualidade visual (nenhum critério avalia design).
- Cadastro de organizador pelo produto.
- Mais de um ingresso por compra, mapa de assentos, cancelamento ou transferência de ingresso pelo participante.
- Atualização em tempo real: recarregar a página para ver o status novo basta.
- Fuso horário: America/Sao_Paulo; o fluxo usa datas com pelo menos um dia de folga.

## Artefatos por feature

Cada feature em `documentacao/features/F0N-<slug>/` tem `spec.md`, `plan.md`, `contract.md` e `reports/`. O estado agregado está em `documentacao/state.json`.
