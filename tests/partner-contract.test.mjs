import assert from "node:assert/strict";
import test from "node:test";
import {
  API,
  KEY,
  createPublishedEvent,
  partnerBuy,
  partnerGet,
  waitFor
} from "./helpers.mjs";

test("401 sem chave e com chave inválida nas três rotas", async () => {
  const eventId = await createPublishedEvent({ name: "Auth API" });
  const routes = [
    ["/api/partner/events", "GET"],
    [`/api/partner/events/${eventId}/purchases`, "POST"],
    ["/api/partner/tickets/tkt_none", "GET"]
  ];
  for (const [path, method] of routes) {
    for (const headers of [{}, { "X-Api-Key": "errada" }]) {
      const res = await fetch(`${API}${path}`, {
        method,
        headers: { "Content-Type": "application/json", ...headers },
        body: method === "POST" ? JSON.stringify({ buyerEmail: "a@b.com", cardNumber: "4000000000000001" }) : undefined
      });
      assert.equal(res.status, 401);
      assert.deepEqual(await res.json(), { error: "unauthorized" });
    }
  }
});

test("listagem, compra, sold_out, ticket e cartão inválido", async () => {
  const eventId = await createPublishedEvent({
    capacity: 1,
    priceCents: 2000,
    name: "Jazz teste"
  });
  const list = await partnerGet("/api/partner/events");
  assert.equal(list.status, 200);
  const events = await list.json();
  const found = events.find((e) => e.id === eventId);
  assert.ok(found);
  assert.equal(found.priceCents, 2000);
  assert.equal(found.availableSeats, 1);
  assert.match(found.startsAt, /-03:00$/);

  const badCard = await partnerBuy(eventId, {
    buyerEmail: "x@example.com",
    cardNumber: "123"
  });
  assert.equal(badCard.status, 422);
  assert.deepEqual(await badCard.json(), { error: "invalid_request" });

  const missing = await partnerBuy("evt_naoexiste", {
    buyerEmail: "x@example.com",
    cardNumber: "4000000000000001"
  });
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: "event_not_available" });

  const ok = await partnerBuy(eventId, {
    buyerEmail: "ok@example.com",
    cardNumber: "4000000000000001"
  });
  assert.equal(ok.status, 202);
  const body = await ok.json();
  assert.equal(body.status, "pending");
  assert.ok(body.ticketId);
  assert.ok(body.code);

  const sold = await partnerBuy(eventId, {
    buyerEmail: "two@example.com",
    cardNumber: "4000000000000001"
  });
  assert.equal(sold.status, 409);
  assert.deepEqual(await sold.json(), { error: "sold_out" });

  const ticket = await waitFor(async () => {
    const r = await partnerGet(`/api/partner/tickets/${body.ticketId}`);
    const t = await r.json();
    return t.status === "confirmed" ? t : null;
  });
  assert.equal(ticket.eventId, eventId);
  assert.equal(ticket.checkedIn, false);

  const missingTicket = await partnerGet("/api/partner/tickets/tkt_zzzzzzzz");
  assert.equal(missingTicket.status, 404);
  assert.deepEqual(await missingTicket.json(), { error: "ticket_not_found" });
});

test("chave no README é a da seed", async () => {
  assert.equal(KEY, "catraca_partner_dev_key");
});
