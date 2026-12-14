import assert from "node:assert/strict";
import test from "node:test";
import { WEB } from "./helpers.mjs";

test("produto responde na raiz", async () => {
  const res = await fetch(WEB);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /Vitrine/);
});

test("área de organizador sem login redireciona", async () => {
  const res = await fetch(`${WEB}/organizador`, { redirect: "manual" });
  assert.ok([302, 303, 307].includes(res.status));
});

test("health", async () => {
  const res = await fetch(`${WEB}/api/health`);
  assert.equal(res.status, 200);
});
