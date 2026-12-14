# Plano — F02 Eventos

1. Migration `events` + índices (`organizer_id`, `status`).
2. Server actions: criar, editar, publicar, cancelar, com validação R01/R03.
3. Lista do organizador só com `organizer_id` da sessão.
4. Página de gestão por id (404 se outro dono).
5. Vitrine lista só `published`.
6. Hook de cancelamento (status + chamada para transicionar tickets — no-op até F03).
7. Testes: data passada, rascunho fora da vitrine, publicar, lotação.
