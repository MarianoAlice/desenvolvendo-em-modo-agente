import { pool } from "./db";

export async function validPartnerKey(key: string | null) {
  if (!key) return false;
  const { rows } = await pool.query(
    `SELECT 1 FROM partner_keys WHERE key = $1`,
    [key]
  );
  return rows.length > 0;
}

export function jsonError(error: string, status: number) {
  return Response.json({ error }, { status });
}
