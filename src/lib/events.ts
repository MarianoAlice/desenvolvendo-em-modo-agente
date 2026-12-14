import { pool } from "./db";
import { occupiedSeats, availableSeats } from "./occupancy";

export async function getEvent(id: string) {
  const { rows } = await pool.query(`SELECT * FROM events WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

export async function listPublishedWithAvailability() {
  const client = await pool.connect();
  try {
    const { rows } = await client.query(
      `SELECT * FROM events WHERE status = 'published' ORDER BY starts_at`
    );
    const out = [];
    for (const ev of rows) {
      const occupied = await occupiedSeats(client, ev.id);
      out.push({
        ...ev,
        availableSeats: availableSeats(ev.capacity, occupied, ev.status)
      });
    }
    return out;
  } finally {
    client.release();
  }
}

export async function listOrganizerEvents(organizerId: string) {
  const { rows } = await pool.query(
    `SELECT * FROM events WHERE organizer_id = $1 ORDER BY created_at DESC`,
    [organizerId]
  );
  return rows;
}

export async function eventForOrganizer(eventId: string, organizerId: string) {
  const { rows } = await pool.query(
    `SELECT * FROM events WHERE id = $1 AND organizer_id = $2`,
    [eventId, organizerId]
  );
  return rows[0] ?? null;
}

export async function cancelEvent(eventId: string, organizerId: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `SELECT id, status FROM events WHERE id = $1 AND organizer_id = $2 FOR UPDATE`,
      [eventId, organizerId]
    );
    const event = rows[0];
    if (!event || event.status !== "published") {
      await client.query("ROLLBACK");
      return { ok: false as const, error: "cannot_cancel" };
    }
    await client.query(
      `UPDATE events SET status = 'cancelled' WHERE id = $1`,
      [eventId]
    );
    await client.query(
      `UPDATE tickets SET status = 'refunded' WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId]
    );
    await client.query(
      `UPDATE tickets SET status = 'cancelled' WHERE event_id = $1 AND status = 'pending'`,
      [eventId]
    );
    await client.query("COMMIT");
    return { ok: true as const };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function occupancyOf(eventId: string) {
  const client = await pool.connect();
  try {
    const { rows } = await client.query(`SELECT * FROM events WHERE id = $1`, [
      eventId
    ]);
    const event = rows[0];
    if (!event) return null;
    const occupied = await occupiedSeats(client, eventId);
    return {
      occupied,
      available: availableSeats(event.capacity, occupied, event.status)
    };
  } finally {
    client.release();
  }
}
