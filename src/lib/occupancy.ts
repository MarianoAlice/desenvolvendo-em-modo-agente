import type pg from "pg";

export async function occupiedSeats(client: pg.PoolClient, eventId: string) {
  const { rows } = await client.query(
    `SELECT COUNT(*)::int AS n
     FROM tickets
     WHERE event_id = $1 AND status IN ('pending', 'confirmed')`,
    [eventId]
  );
  return rows[0].n as number;
}

export function availableSeats(
  capacity: number,
  occupied: number,
  status: string
) {
  if (status === "cancelled") return 0;
  return Math.max(0, capacity - occupied);
}
