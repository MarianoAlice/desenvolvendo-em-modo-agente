---
name: catraca-evaluate-feature
description: Avalia uma feature da Catraca contra o contrato em sessão isolada do implementador. Use ao avaliar F01–F06, gerar relatório ou reavaliar após correção.
disable-model-invocation: true
---

# Avaliar feature Catraca

Contexto vazio: não foi quem implementou. Não alterar código para “fazer passar”, salvo o usuário pedir correção **depois** do relatório.

## Passos

1. Ler só o `contract.md` da feature e o PRD (critérios mapeados).
2. Subir o produto se necessário (`npm run up`).
3. Exercitar **cada item** do contrato (comando, HTTP, UI).
4. Gravar um arquivo **novo** `documentacao/features/F0N-…/reports/NNN.md` (próximo número). Nunca editar relatório antigo.
5. Atualizar `documentacao/state.json` (`latestReport`, `status`: `done` só se todos os itens PASS).

## Relatório (obrigatório)

- Data (ISO)
- Commit avaliado (`git rev-parse --short HEAD`)
- Ferramenta e modelo
- Por item: PASS/FAIL + evidência (saída, HTTP, trecho observável)
- Veredito final

Item FAIL → implementador corrige em outra sessão → nova avaliação, novo arquivo.
