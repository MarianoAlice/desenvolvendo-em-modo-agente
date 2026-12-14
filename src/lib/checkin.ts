import { pool } from "./db";

export async function checkIn(eventId: string, code: string) {
  const normalized = code.trim().toUpperCase();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows: events } = await client.query(
      `SELECT id, status FROM events WHERE id = $1 FOR UPDATE`,
      [eventId]
    );
    const event = events[0];
    if (!event) {
      await client.query("ROLLBACK");
      return "Ingresso inválido para este evento";
    }
    const { rows: tickets } = await client.query(
      `SELECT * FROM tickets WHERE code = $1 FOR UPDATE`,
      [normalized]
    );
    const ticket = tickets[0];
    if (!ticket || ticket.event_id !== eventId) {
      await client.query("ROLLBACK");
      return "Ingresso inválido para este evento";
    }
    if (event.status === "cancelled") {
      await client.query("ROLLBACK");
      return "Evento cancelado";
    }
    if (ticket.status !== "confirmed") {
      await client.query("ROLLBACK");
      return "Ingresso não confirmado";
    }
    if (ticket.checked_in_at) {
      await client.query("ROLLBACK");
      return "Ingresso já utilizado";
    }
    await client.query(
      `UPDATE tickets SET checked_in_at = now() WHERE id = $1`,
      [ticket.id]
    );
    await client.query("COMMIT");
    return "Entrada liberada";
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
