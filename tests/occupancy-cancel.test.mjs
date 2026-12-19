import assert from "node:assert/strict";
import test from "node:test";
import {
  createPublishedEvent,
  partnerBuy,
  partnerGet,
  sql,
  waitFor
} from "./helpers.mjs";

test("pending ocupa vaga e recusa libera", async () => {
  const eventId = await createPublishedEvent({ capacity: 1, name: "Ocupa" });
  const pending = await partnerBuy(eventId, {
    buyerEmail: "slow@example.com",
    cardNumber: "4000000000000004"
  });
  assert.equal(pending.status, 202);
  const body = await pending.json();
  const list = await partnerGet("/api/partner/events");
  const ev = (await list.json()).find((e) => e.id === eventId);
  assert.equal(ev.availableSeats, 0);
  const declined = await waitFor(async () => {
    const r = await partnerGet(`/api/partner/tickets/${body.ticketId}`);
    const t = await r.json();
    return t.status === "declined" ? t : null;
  }, { timeout: 50000 });
  assert.equal(declined.status, "declined");
  const list2 = await partnerGet("/api/partner/events");
  const ev2 = (await list2.json()).find((e) => e.id === eventId);
  assert.equal(ev2.availableSeats, 1);
});

test("cancelamento: pending vira cancelled e gateway tardio não reabre", async () => {
  const eventId = await createPublishedEvent({ capacity: 2, name: "Cancela" });
  const slow = await partnerBuy(eventId, {
    buyerEmail: "t5@example.com",
    cardNumber: "4000000000000003"
  });
  const fast = await partnerBuy(eventId, {
    buyerEmail: "t6@example.com",
    cardNumber: "4000000000000001"
  });
  const started = Date.now();
  const t5 = await slow.json();
  const t6 = await fast.json();
  await waitFor(async () => {
    const r = await partnerGet(`/api/partner/tickets/${t6.ticketId}`);
    const t = await r.json();
    return t.status === "confirmed";
  });
  sql(
    `UPDATE events SET status = 'cancelled' WHERE id = '${eventId}';
     UPDATE tickets SET status = 'refunded' WHERE event_id = '${eventId}' AND status = 'confirmed';
     UPDATE tickets SET status = 'cancelled' WHERE event_id = '${eventId}' AND status = 'pending';`
  );

  const after = await partnerGet(`/api/partner/tickets/${t5.ticketId}`);
  assert.equal((await after.json()).status, "cancelled");
  const buy = await partnerBuy(eventId, {
    buyerEmail: "late@example.com",
    cardNumber: "4000000000000001"
  });
  assert.equal(buy.status, 404);
  assert.deepEqual(await buy.json(), { error: "event_not_available" });

  const remain = 45000 - (Date.now() - started);
  if (remain > 0) await new Promise((r) => setTimeout(r, remain));
  const still = await partnerGet(`/api/partner/tickets/${t5.ticketId}`);
  assert.equal((await still.json()).status, "cancelled");
  const refunded = await partnerGet(`/api/partner/tickets/${t6.ticketId}`);
  assert.equal((await refunded.json()).status, "refunded");
});
