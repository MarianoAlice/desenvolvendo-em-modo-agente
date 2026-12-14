import { pool } from "@/lib/db";
import { jsonError, validPartnerKey } from "@/lib/partner";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: { ticketId: string } }
) {
  const key = req.headers.get("x-api-key");
  if (!(await validPartnerKey(key))) {
    return jsonError("unauthorized", 401);
  }
  const { rows } = await pool.query(`SELECT * FROM tickets WHERE id = $1`, [
    params.ticketId
  ]);
  const t = rows[0];
  if (!t) return jsonError("ticket_not_found", 404);
  return Response.json({
    ticketId: t.id,
    code: t.code,
    eventId: t.event_id,
    status: t.status,
    checkedIn: Boolean(t.checked_in_at)
  });
}
