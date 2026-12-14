import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

function outcome(last4) {
  if (last4 === "0001" || last4 === "0003") return "confirmed";
  return "declined";
}

async function tick() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows: jobs } = await client.query(
      `SELECT id, ticket_id, card_last4
       FROM payment_jobs
       WHERE processed_at IS NULL AND run_at <= now()
       ORDER BY run_at
       FOR UPDATE SKIP LOCKED
       LIMIT 20`
    );
    for (const job of jobs) {
      const { rows: tickets } = await client.query(
        `SELECT t.id, t.status, e.status AS event_status
         FROM tickets t
         JOIN events e ON e.id = t.event_id
         WHERE t.id = $1
         FOR UPDATE OF t`,
        [job.ticket_id]
      );
      const ticket = tickets[0];
      if (
        ticket &&
        ticket.status === "pending" &&
        ticket.event_status !== "cancelled"
      ) {
        const next = outcome(job.card_last4);
        await client.query(`UPDATE tickets SET status = $1 WHERE id = $2`, [
          next,
          ticket.id
        ]);
      }
      await client.query(
        `UPDATE payment_jobs SET processed_at = now() WHERE id = $1`,
        [job.id]
      );
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("gateway tick", err);
  } finally {
    client.release();
  }
}

console.log("gateway worker started");
setInterval(() => {
  tick().catch((err) => console.error(err));
}, 400);
