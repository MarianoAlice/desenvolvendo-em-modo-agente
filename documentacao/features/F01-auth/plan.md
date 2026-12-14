# Plano — F01 Auth e acesso

1. Tabela `users` (id, name, email unique, password_hash, role) e `partner_keys` (key unique, label).
2. Helpers `hashPassword` / `verifyPassword` e sessão cookie.
3. Páginas `/cadastro` e `/login`; logout POST.
4. Middleware das áreas `/organizador` e `/meus-ingressos`.
5. Seed idempotente com A, B, participante e chave.
6. Guard de evento alheio: 404 sem dados (hook usado por F02).
7. Testes: cadastro, login, organizador vs participante, seed reentrante.
