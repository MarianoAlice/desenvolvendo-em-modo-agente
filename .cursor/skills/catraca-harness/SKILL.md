---
name: catraca-harness
description: Harness da Catraca — Docker Compose, seed idempotente, comandos up/down/gates e AGENTS.md. Use ao criar ou alterar ambiente, scripts, seed, README de execução ou AGENTS.md.
---

# Harness Catraca

Avaliador: Linux ou macOS, Docker, Git, Node.js LTS. Runtime além de Node vai no container.

## Comandos (raiz)

- `npm run up` — compose up, migrate, seed; produto em `$WEB` sem outro passo
- `npm run down` — encerra containers e portas do projeto (`docker ps` limpo do compose)
- `npm run gates` — testes automatizados, inclusive R07; passa na main

Subir de novo após derrubar funciona; seed é idempotente.

## Seed

Dois organizadores + um participante + chave de parceiro. Valores no README. Gateway simulado; nenhuma chave real. Modo padrão **sem** `GATEWAY_DELAY_MS`.

## AGENTS.md

Porta de entrada: comandos, regras (quem implementou não avalia), mapa `documentacao/`. Se existir `CLAUDE.md` / `.cursorrules`, apontar para `AGENTS.md`.
