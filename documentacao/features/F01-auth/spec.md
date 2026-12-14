# Spec — F01 Auth e acesso

## Decisões

- Autenticação por cookie httpOnly assinado (HMAC com `SESSION_SECRET`), sem NextAuth.
- Senhas com `bcrypt` (custo 10).
- Papéis: `participant` | `organizer`. Não existe cadastro de organizador na UI.
- Rotas de página: `/` vitrine; `/login`; `/cadastro`; `/meus-ingressos`; `/organizador`; `/organizador/eventos/[id]`.
- Middleware Next.js: `/organizador/**` exige sessão `organizer`; `/meus-ingressos` exige `participant`.
- Isolamento R13: queries de evento sempre filtram `organizer_id = session.userId`. Acesso à URL de outro organizador → 404, sem vazar nome, números ou ingressos.
- Seed em `scripts/seed.mjs`, idempotente por e-mail / chave (`ON CONFLICT`).

## Seed (valores canônicos, também no README)

| Conta | E-mail | Senha | Papel |
|---|---|---|---|
| Organizador A | `orga@catraca.test` | `org-a-pass` | organizer |
| Organizador B | `orgb@catraca.test` | `org-b-pass` | organizer |
| Participante | `ana@catraca.test` | `ana-pass` | participant |

Chave de parceiro: `catraca_partner_dev_key`.

## Fora desta feature

CRUD de eventos, compras, API, check-in, painel — só o casco de rotas e o guard.
