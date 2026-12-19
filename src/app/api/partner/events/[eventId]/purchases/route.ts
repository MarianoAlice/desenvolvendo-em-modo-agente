import { jsonError, validPartnerKey } from "@/lib/partner";
import { validEmail } from "@/lib/email";
import { isSixteenDigits } from "@/lib/gateway";
import { purchaseTicket } from "@/lib/purchase";

export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: { eventId: string } }
) {
  const key = req.headers.get("x-api-key");
  if (!(await validPartnerKey(key))) {
    return jsonError("unauthorized", 401);
  }

  let body: { buyerEmail?: unknown; cardNumber?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    return jsonError("invalid_request", 422);
  }
  const buyerEmail = typeof body.buyerEmail === "string" ? body.buyerEmail : "";
  const cardNumber = typeof body.cardNumber === "string" ? body.cardNumber : "";
  if (!buyerEmail || !cardNumber || !validEmail(buyerEmail) || !isSixteenDigits(cardNumber)) {
    return jsonError("invalid_request", 422);
  }

  const result = await purchaseTicket({
    eventId: params.eventId,
    buyerEmail,
    cardNumber,
    userId: null,
    channel: "partner"
  });
  if (!result.ok) {
    if (result.error === "event_not_available") {
      return jsonError("event_not_available", 404);
    }
    if (result.error === "sold_out") {
      return jsonError("sold_out", 409);
    }
    return jsonError("invalid_request", 422);
  }
  return Response.json(
    { ticketId: result.ticketId, code: result.code, status: result.status },
    { status: 202 }
  );
}
