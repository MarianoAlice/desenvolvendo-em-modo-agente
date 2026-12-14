# AGENTS.md — Catraca

Porta de entrada para agentes. Quem implementou uma feature **não** a avalia (outra sessão ou subagente de contexto vazio).

## Comandos

```bash
npm run up      # sobe Docker (app + postgres + worker), migrate, seed
npm run down    # derruba containers e libera portas
npm run gates   # testes automatizados (inclui R07)
```

Após clone limpo, só `npm run up`. Endereços: `$WEB` e `$API` = `http://localhost:3000`.

## Regras

- Brief: `arquivosIniciais/` (R01–R13). Produto: regras só valem se valerem juntas.
- Skills em `.cursor/skills/`: `catraca-domain`, `catraca-sdd`, `catraca-implement-feature`, `catraca-evaluate-feature`, `catraca-harness`, `catraca-r07-concurrency`.
- Relatório de avaliação: arquivo novo, nunca editar o commitado.

## Mapa

| Artefato | Caminho |
|---|---|
| PRD | `documentacao/prd.md` |
| Estado | `documentacao/state.json` |
| Feature F0N | `documentacao/features/F0N-*/{spec,plan,contract}.md` |
| Relatórios | `documentacao/features/F0N-*/reports/` |
| Seed / credenciais | `README.md` |
