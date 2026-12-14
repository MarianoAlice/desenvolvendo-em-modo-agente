# Spec — F05 Check-in

Na página `/organizador/eventos/[id]`, formulário de código (organizador dono).

Avaliar **nesta ordem**; a primeira verdadeira define a mensagem **exata**:

1. Código não existe ou `event_id` diferente → `Ingresso inválido para este evento`
2. Evento `cancelled` → `Evento cancelado`
3. Status ≠ `confirmed` → `Ingresso não confirmado`
4. `checked_in_at IS NOT NULL` → `Ingresso já utilizado`
5. Senão: gravar `checked_in_at = now()` e `Entrada liberada`

Evento cancelado: pode omitir o campo e mostrar `Evento cancelado`; se o campo permanecer, a lista vale.

Check-in não altera `status`. API lê `checkedIn: checked_in_at != null`.
