# Contrato — F02 Eventos

## Pré-requisitos

- F01 no ar; login organizador A.
- `$WEB`, `$API`, `$KEY` do README.

## Itens verificáveis

| Item | Como verificar | Mapeia |
|---|---|---|
| C-F02-01 | Como A, criar evento com data de ontem é rejeitado. Criar E1 (lotação 2, R$ 100, mês seguinte) sem publicar funciona | CA-F02-01 (R01) |
| C-F02-02 | Deslogado, vitrine não mostra E1. `GET $API/api/partner/events` com `$KEY` não inclui E1 | CA-F02-02 (R02) |
| C-F02-03 | Publicar E1: vitrine e API passam a listar com `availableSeats` 2 e `priceCents` 10000 | CA-F02-02, CA-F02-04 |
| C-F02-04 | URL `/organizador/eventos/{id}` existe e, como A, permite editar/publicar/cancelar | CA-F02-04 (R04) |
| C-F02-05 | Após compras que ocupam 2 (F03/F04), reduzir lotação para 1 é rejeitado; lotação 3 e preço R$ 150 são aceitos | CA-F02-03 (R03) |
| C-F02-06 | Cancelar publicado: some da vitrine e da API; POST compra API → 404 `event_not_available`; formulário de edição some/bloqueia; republicar não existe | CA-F02-05 (R11), XF-02-03 |

## Cross-feature neste contrato

- XF-02-03: C-F02-02, C-F02-06 (transição de tickets fechada no contrato F03).
- XF-01-02: C-F01-04 (F01) exercita a URL deste feature.
