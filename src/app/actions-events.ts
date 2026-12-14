"use server";

import { redirect } from "next/navigation";
import { requireOrganizer } from "./actions-auth";
import { pool } from "@/lib/db";
import { makeId } from "@/lib/ids";
import { parseBrazilDateTime, reaisToCents } from "@/lib/money";
import { cancelEvent, eventForOrganizer } from "@/lib/events";
import { occupiedSeats } from "@/lib/occupancy";

export async function createEventAction(formData: FormData) {
  const session = await requireOrganizer();
  const name = String(formData.get("name") || "").trim();
  const venue = String(formData.get("venue") || "").trim();
  const starts = parseBrazilDateTime(String(formData.get("startsAt") || ""));
  const capacity = Number(formData.get("capacity"));
  const priceCents = reaisToCents(String(formData.get("price") || ""));
  if (!name || !venue || !starts || !Number.isInteger(capacity) || capacity < 1 || !priceCents) {
    redirect("/organizador/eventos/novo?erro=dados");
  }
  if (starts.getTime() <= Date.now()) {
    redirect("/organizador/eventos/novo?erro=passado");
  }
  const id = makeId("evt_");
  await pool.query(
    `INSERT INTO events (id, organizer_id, name, starts_at, venue, capacity, price_cents, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,'draft')`,
    [id, session.userId, name, starts.toISOString(), venue, capacity, priceCents]
  );
  redirect(`/organizador/eventos/${id}`);
}

export async function updateEventAction(formData: FormData) {
  const session = await requireOrganizer();
  const id = String(formData.get("id") || "");
  const event = await eventForOrganizer(id, session.userId);
  if (!event) redirect("/organizador");
  if (event.status === "cancelled") {
    redirect(`/organizador/eventos/${id}?erro=cancelado`);
  }
  const name = String(formData.get("name") || "").trim();
  const venue = String(formData.get("venue") || "").trim();
  const starts = parseBrazilDateTime(String(formData.get("startsAt") || ""));
  const capacity = Number(formData.get("capacity"));
  const priceCents = reaisToCents(String(formData.get("price") || ""));
  if (!name || !venue || !starts || !Number.isInteger(capacity) || capacity < 1 || !priceCents) {
    redirect(`/organizador/eventos/${id}?erro=dados`);
  }
  if (starts.getTime() <= Date.now()) {
    redirect(`/organizador/eventos/${id}?erro=passado`);
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(`SELECT id FROM events WHERE id = $1 FOR UPDATE`, [id]);
    const occupied = await occupiedSeats(client, id);
    if (capacity < occupied) {
      await client.query("ROLLBACK");
      redirect(`/organizador/eventos/${id}?erro=lotacao`);
    }
    await client.query(
      `UPDATE events SET name=$1, venue=$2, starts_at=$3, capacity=$4, price_cents=$5
       WHERE id=$6 AND organizer_id=$7 AND status <> 'cancelled'`,
      [name, venue, starts.toISOString(), capacity, priceCents, id, session.userId]
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
  redirect(`/organizador/eventos/${id}?ok=salvo`);
}

export async function publishEventAction(formData: FormData) {
  const session = await requireOrganizer();
  const id = String(formData.get("id") || "");
  const event = await eventForOrganizer(id, session.userId);
  if (!event || event.status !== "draft") redirect(`/organizador/eventos/${id}`);
  await pool.query(
    `UPDATE events SET status = 'published' WHERE id = $1 AND organizer_id = $2`,
    [id, session.userId]
  );
  redirect(`/organizador/eventos/${id}`);
}

export async function cancelEventAction(formData: FormData) {
  const session = await requireOrganizer();
  const id = String(formData.get("id") || "");
  await cancelEvent(id, session.userId);
  redirect(`/organizador/eventos/${id}`);
}
