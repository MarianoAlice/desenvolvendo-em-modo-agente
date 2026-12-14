---
name: catraca-implement-feature
description: Implementa uma feature da Catraca contra spec e contrato, sem autoavaliar. Use ao codificar F01–F06, corrigir regressão ou integrar PRs da wave paralela.
---

# Implementar feature Catraca

1. Ler `documentacao/prd.md`, depois `spec.md`, `plan.md` e `contract.md` da feature.
2. Ler skill `catraca-domain`. Se a mudança toca vagas/compras, ler `catraca-r07-concurrency`.
3. Implementar só o Provides desta feature. Não “fechar” o contrato da vizinha; preserve lotação, cancelamento e painel.
4. Quem implementou **não** avalia. Não preencher relatório. Não marcar a feature `done` no `state.json`.
5. Subir o ambiente (`npm run up`) e garantir que os itens do contrato são exercitáveis. Correção de item reprovado volta aqui; a reavaliação é outra sessão.

Wave 4 (F04 e F05): branches/worktrees simultâneas, PRs para `main`. Conflito de merge é esperado.
