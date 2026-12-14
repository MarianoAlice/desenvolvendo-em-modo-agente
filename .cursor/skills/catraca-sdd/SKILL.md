---
name: catraca-sdd
description: Escreve e atualiza PRD, spec, plano, contrato e state.json da Catraca em documentacao/. Use ao criar ou alterar features, critérios, waves, contratos ou o arquivo de estado.
disable-model-invocation: true
---

# Catraca — SDD

Artefatos só em `documentacao/` na raiz (não `docs/`).

## Layout

```
documentacao/prd.md
documentacao/state.json
documentacao/features/F0N-slug/{spec.md,plan.md,contract.md,reports/}
```

## PRD

- ≥5 features com ID, Provides, Consumes.
- Grafo e waves; ≥1 wave com 2+ features.
- Critérios por feature; cada aresta do grafo → ≥1 critério cross-feature (`XF-…`).
- Cada R01–R13 citada em ≥1 critério.
- Seção fora de escopo.

## Spec / plano / contrato

- Spec: decisões técnicas da feature.
- Plano: etapas de implementação.
- Contrato: pré-requisitos; itens verificáveis por comando ou efeito observável; mapa critério do PRD → item. Cada XF coberto em ≥1 contrato.

## Estado

`documentacao/state.json`: por feature, `status` e `latestReport` (caminho do relatório mais recente, ou null). Tem de existir no disco.

Relatório: arquivo **novo** em `reports/`. Nunca editar relatório já commitado.
