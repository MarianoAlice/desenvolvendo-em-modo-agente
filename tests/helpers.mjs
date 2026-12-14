import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";

export const WEB = process.env.WEB || "http://localhost:3000";
export const API = process.env.API || WEB;
export const KEY = process.env.PARTNER_KEY || "catraca_partner_dev_key";

export function id(prefix) {
  return prefix + randomBytes(4).toString("hex");
}

export function sql(query) {
  return execFileSync(
    "docker",
    [
      "compose",
      "exec",
      "-T",
      "db",
      "psql",
      "-U",
      "catraca",
      "-d",
      "catraca",
      "-t",
      "-A",
      "-c",
      query
    ],
    { encoding: "utf8" }
  ).trim();
}

export function createPublishedEvent({
  capacity = 5,
  priceCents = 10000,
  organizerId = "usr_orga",
  name = "Evento teste"
} = {}) {
  const eventId = id("evt_");
  const starts = new Date(Date.now() + 40 * 24 * 3600 * 1000).toISOString();
  const safeName = name.replace(/'/g, "''");
  sql(
    `INSERT INTO events (id, organizer_id, name, starts_at, venue, capacity, price_cents, status)
     VALUES ('${eventId}','${organizerId}','${safeName}','${starts}','Sala', ${capacity}, ${priceCents}, 'published')`
  );
  return eventId;
}

export async function partnerGet(path, key = KEY) {
  const headers = {};
  if (key !== undefined && key !== null) headers["X-Api-Key"] = key;
  return fetch(`${API}${path}`, { headers });
}

export async function partnerBuy(eventId, body, key = KEY) {
  return fetch(`${API}/api/partner/events/${eventId}/purchases`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(key ? { "X-Api-Key": key } : {})
    },
    body: JSON.stringify(body)
  });
}

export async function waitFor(fn, { timeout = 15000, interval = 400 } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const last = await fn();
    if (last) return last;
    await new Promise((r) => setTimeout(r, interval));
  }
  throw new Error("timeout");
}
