# Contrato — F01 Auth e acesso

## Pré-requisitos

- `npm run up` deixou `$WEB` no ar com a seed.
- Credenciais do README.

## Itens verificáveis

| Item | Como verificar | Mapeia |
|---|---|---|
| C-F01-01 | POST cadastro com nome, e-mail novo e senha; login com esse e-mail funciona; logout encerra a sessão | CA-F01-01 |
| C-F01-02 | Seed documentada: login de `orga@catraca.test`, `orgb@catraca.test`, `ana@catraca.test`. Rodar seed de novo sai 0 | CA-F01-02 |
| C-F01-03 | Sem login, GET `/organizador` redireciona para login. Logado como ana, a área de organizador não é acessível | CA-F01-03, XF-01-02 |
| C-F01-04 | Logado como A, a lista não inclui eventos de B (quando F02 existir). Abrir URL de gestão de evento de B não mostra nome, números nem ingressos | CA-F01-03, XF-01-02 |

## Cross-feature neste contrato

XF-01-02 coberto por C-F01-03 e C-F01-04 (C-F01-04 completa após F02 existir; o item permanece neste contrato).
