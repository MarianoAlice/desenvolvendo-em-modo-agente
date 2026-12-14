import { pool } from "./db";
import { makeId, ticketCode } from "./ids";
import { occupiedSeats } from "./occupancy";
import { cardLast4, gatewayDelayMs, isSixteenDigits } from "./gateway";

export type PurchaseOk = {
  ok: true;
  ticketId: string;
  code: string;
  status: "pending";
};

export type PurchaseErr = {
  ok: false;
  error:
    | "invalid_card"
    | "event_not_available"
    | "sold_out";
};

export async function purchaseTicket(opts: {
  eventId: string;
  buyerEmail: string;
  cardNumber: string;
  userId: string | null;
  channel: "storefront" | "partner";
}): Promise<PurchaseOk | PurchaseErr> {
  if (!isSixteenDigits(opts.cardNumber)) {
    return { ok: false, error: "invalid_card" };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows: events } = await client.query(
      `SELECT id, status, capacity, price_cents FROM events WHERE id = $1 FOR UPDATE`,
      [opts.eventId]
    );
    const event = events[0];
    if (!event || event.status !== "published") {
      await client.query("ROLLBACK");
      return { ok: false, error: "event_not_available" };
    }
    const occupied = await occupiedSeats(client, event.id);
    if (occupied >= event.capacity) {
      await client.query("ROLLBACK");
      return { ok: false, error: "sold_out" };
    }

    const ticketId = makeId("tkt_");
    let code = ticketCode();
    let inserted = false;
    for (let i = 0; i < 8; i++) {
      try {
        await client.query(
          `INSERT INTO tickets (id, event_id, user_id, buyer_email, code, status, price_cents, channel)
           VALUES ($1,$2,$3,$4,$5,'pending',$6,$7)`,
          [
            ticketId,
            event.id,
            opts.userId,
            opts.buyerEmail,
            code,
            event.price_cents,
            opts.channel
          ]
        );
        inserted = true;
        break;
      } catch (err: unknown) {
        const e = err as { code?: string };
        if (e.code === "23505") {
          code = ticketCode();
          continue;
        }
        throw err;
      }
    }
    if (!inserted) {
      throw new Error("could not allocate ticket code");
    }

    const last4 = cardLast4(opts.cardNumber);
    const delay = gatewayDelayMs(last4);
    await client.query(
      `INSERT INTO payment_jobs (id, ticket_id, card_last4, run_at)
       VALUES ($1,$2,$3, now() + ($4 || ' milliseconds')::interval)`,
      [makeId("job_"), ticketId, last4, String(delay)]
    );

    await client.query("COMMIT");
    return { ok: true, ticketId, code, status: "pending" };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
