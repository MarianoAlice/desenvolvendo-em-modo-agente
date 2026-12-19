import { listPublishedWithAvailability } from "@/lib/events";
import { toOffsetISO } from "@/lib/money";
import { jsonError, validPartnerKey } from "@/lib/partner";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const key = req.headers.get("x-api-key");
  if (!(await validPartnerKey(key))) {
    return jsonError("unauthorized", 401);
  }
  const events = await listPublishedWithAvailability();
  return Response.json(
    events.map((e) => ({
      id: e.id,
      name: e.name,
      startsAt: toOffsetISO(e.starts_at),
      priceCents: e.price_cents,
      availableSeats: e.availableSeats
    }))
  );
}
