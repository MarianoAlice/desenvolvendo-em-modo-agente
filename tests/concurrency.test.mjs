import assert from "node:assert/strict";
import test from "node:test";
import { createPublishedEvent, partnerBuy, partnerGet, waitFor } from "./helpers.mjs";

async function burst(eventId) {
  const statuses = await Promise.all(
    Array.from({ length: 30 }, (_, i) =>
      partnerBuy(eventId, {
        buyerEmail: `carga${i}@example.com`,
        cardNumber: "4000000000000001"
      }).then((r) => r.status)
    )
  );
  const ok = statuses.filter((s) => s === 202).length;
  const sold = statuses.filter((s) => s === 409).length;
  return { ok, sold, statuses };
}

test("R07 rodada 1: 30 compras, lotação 5", async () => {
  const eventId = await createPublishedEvent({ capacity: 5, name: "Carga 1" });
  const { ok, sold } = await burst(eventId);
  assert.equal(ok, 5);
  assert.equal(sold, 25);
  await waitFor(async () => {
    const list = await partnerGet("/api/partner/events");
    const ev = (await list.json()).find((e) => e.id === eventId);
    return ev && ev.availableSeats === 0;
  });
});

test("R07 rodada 2: 30 compras, lotação 5, evento novo", async () => {
  const eventId = await createPublishedEvent({ capacity: 5, name: "Carga 2" });
  const { ok, sold } = await burst(eventId);
  assert.equal(ok, 5);
  assert.equal(sold, 25);
});
