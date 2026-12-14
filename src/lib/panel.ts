import { pool } from "./db";
import { occupiedSeats, availableSeats } from "./occupancy";
import { formatBRL } from "./money";

export async function eventPanel(eventId: string) {
  const client = await pool.connect();
  try {
    const { rows: events } = await client.query(
      `SELECT * FROM events WHERE id = $1`,
      [eventId]
    );
    const event = events[0];
    if (!event) return null;
    const { rows } = await client.query(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'confirmed')::int AS confirmed,
         COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
         COUNT(*) FILTER (WHERE status = 'confirmed' AND checked_in_at IS NOT NULL)::int AS checkins,
         COUNT(*) FILTER (WHERE status = 'refunded')::int AS refunded,
         COALESCE(SUM(price_cents) FILTER (WHERE status = 'confirmed'), 0)::int AS revenue_cents
       FROM tickets WHERE event_id = $1`,
      [eventId]
    );
    const stats = rows[0];
    const occupied = await occupiedSeats(client, eventId);
    return {
      confirmed: stats.confirmed,
      pending: stats.pending,
      checkins: stats.checkins,
      refunded: stats.refunded,
      available: availableSeats(event.capacity, occupied, event.status),
      revenueLabel: formatBRL(stats.revenue_cents)
    };
  } finally {
    client.release();
  }
}
