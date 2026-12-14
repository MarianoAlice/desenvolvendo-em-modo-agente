# Contrato — F05 Check-in

## Pré-requisitos

- Evento E1 publicado com C1 confirmado (vitrine), C2 declined (API `...0004`), e C3 de outro evento (E2).

## Itens verificáveis

| Item | Como verificar | Mapeia |
|---|---|---|
| C-F05-01 | C1 → `Entrada liberada`; C1 de novo → `Ingresso já utilizado` | CA-F05-01 (R10), XF-03-05 |
| C-F05-02 | C2 (não confirmado) → `Ingresso não confirmado` | CA-F05-01, XF-03-05 |
| C-F05-03 | `ZZZZZZZZ` → `Ingresso inválido para este evento` | CA-F05-01 |
| C-F05-04 | C3 (outro evento) no check-in de E1 → `Ingresso inválido para este evento` | CA-F05-03 |
| C-F05-05 | Evento cancelado: mensagem `Evento cancelado` (no campo ou no lugar dele). Código confirmed estornado não libera entrada | CA-F05-02 (R10) |

## Cross-feature neste contrato

- XF-03-05: C-F05-01, C-F05-02
