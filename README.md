# Catraca

MVP de venda de ingressos para eventos pequenos. Sobe com um comando; o gateway é simulado.

## Como rodar

Pré-requisitos: Docker, Git, Node.js LTS. No Windows, use WSL.

```bash
npm run up      # sobe o produto com a seed
npm run down    # encerra containers e portas
npm run gates   # testes automatizados (produto precisa estar no ar)
```

Clone limpo: rode `npm run up`. Nada além disso.

## Endereços

| Variável | Valor |
|---|---|
| `$WEB` | http://localhost:3000 |
| `$API` | http://localhost:3000 |

A API de parceiros é a mesma origem: `$API/api/partner/...`.

## Credenciais (seed)

| Quem | E-mail | Senha |
|---|---|---|
| Organizador A | `orga@catraca.test` | `org-a-pass` |
| Organizador B | `orgb@catraca.test` | `org-b-pass` |
| Participante | `ana@catraca.test` | `ana-pass` |

Chave de parceiro (`$KEY`): `catraca_partner_dev_key`

## Mapa dos artefatos

| Artefato | Caminho |
|---|---|
| PRD | [documentacao/prd.md](documentacao/prd.md) |
| Estado | [documentacao/state.json](documentacao/state.json) |
| F01 Auth | [documentacao/features/F01-auth/](documentacao/features/F01-auth/) |
| F02 Eventos | [documentacao/features/F02-events/](documentacao/features/F02-events/) |
| F03 Compras | [documentacao/features/F03-purchases/](documentacao/features/F03-purchases/) |
| F04 API | [documentacao/features/F04-partner-api/](documentacao/features/F04-partner-api/) |
| F05 Check-in | [documentacao/features/F05-checkin/](documentacao/features/F05-checkin/) |
| F06 Painel | [documentacao/features/F06-painel/](documentacao/features/F06-painel/) |
| AGENTS.md | [AGENTS.md](AGENTS.md) |
| PRs da wave paralela | ver seção abaixo |

Cada pasta de feature contém `spec.md`, `plan.md`, `contract.md` e `reports/`.

## Decisões

**Stack.** Next.js 14 (App Router) + PostgreSQL no Docker. O avaliador tem Node.js LTS; o Postgres e o worker do gateway rodam em container. Um único `docker compose` sobe app, banco e worker.

**R07 (concorrência).** Cada compra abre transação, faz `SELECT ... FOR UPDATE` na linha do evento, conta ingressos `pending` + `confirmed` e só então insere. Sem vaga não há INSERT. Vitrine e API de parceiros usam a mesma função `purchaseTicket`. A prova são duas rajadas de 30 POSTs em eventos novos de lotação 5: 5×202 e 25×409.

**Gateway.** Worker no mesmo container da app consulta `payment_jobs`. Delay padrão: finais 0001/0002 em 2–5s, 0003/0004 em 30–40s. Cartão que não tem 16 dígitos é rejeitado antes de criar ingresso. `GATEWAY_DELAY_MS` só para teste local; o modo do avaliador não define essa variável. Se o evento já foi cancelado, a resposta do job não altera o status do ingresso.

**Avaliação.** Quem implementa não avalia. Cada feature tem relatório em `documentacao/features/.../reports/`, gerado em sessão separada, nunca editado depois do commit. O fluxo dos passos 1–18 na `main` é a cobrança.

## PRs da wave paralela (F04 + F05)

Wave 4 do [PRD](documentacao/prd.md): F04 API de parceiros e F05 Check-in em branches simultâneas, mergeadas em `main`.

- F04 API de parceiros: [#1](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/pull/1)
- F05 Check-in: [#2](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/pull/2)

Prova de sobreposição (primeiro commit de cada um é anterior ao último do outro):

| Feature | Branch | Primeiro commit | Último commit |
|---|---|---|---|
| F04 | [`feature/F04-partner-api`](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/tree/feature/F04-partner-api) | [`1698528`](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/commit/1698528) 20:01:25 | [`6e9b02a`](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/commit/6e9b02a) 20:01:46 |
| F05 | [`feature/F05-checkin`](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/tree/feature/F05-checkin) | [`6b4cd48`](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/commit/6b4cd48) 20:01:41 | [`e411734`](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/commit/e411734) 20:02:03 |

Merges em `main`:

- F04: [`1091648`](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/commit/1091648) (PR [#1](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/pull/1))
- F05: [`daf0686`](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/commit/daf0686) (PR [#2](https://github.com/MarianoAlice/desenvolvendo-em-modo-agente/pull/2))

## Regras de entrega

Um projeto por repositório. Os PRs da wave paralela permanecem visíveis no GitHub (as branches podem ser apagadas depois do merge).
