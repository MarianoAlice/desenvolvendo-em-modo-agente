# Contrato — F06 Painel

## Pré-requisitos

- Fluxo do avaliador passos 5–9 (E1: três confirmed, preços 100+100+150, lotação 3, sem check-in ainda).

## Itens verificáveis

| Item | Como verificar | Mapeia |
|---|---|---|
| C-F06-01 | Painel E1: Confirmados 3, Pendentes 0, Check-ins 0, Vagas disponíveis 0, Receita R$ 350,00, Estornados 0 | CA-F06-01…05 (R12, R03), XF-03-06, XF-04-06 |
| C-F06-02 | Após check-in de C1: Check-ins 1; Confirmados continua 3 | CA-F06-03 |
| C-F06-03 | E3 cancelado (1 refunded, 1 cancelled): Confirmados 0, Pendentes 0, Check-ins 0, Vagas 0, Receita R$ 0,00, Estornados 1 | CA-F06-04, CA-F06-06, XF-02-06 |
| C-F06-04 | E4 após rajada: Confirmados 5, Vagas 0 (em ≤10s) | CA-F06-01, XF-04-06 |

## Cross-feature neste contrato

- XF-02-06: C-F06-03
- XF-03-06: C-F06-01
- XF-04-06: C-F06-01, C-F06-04
