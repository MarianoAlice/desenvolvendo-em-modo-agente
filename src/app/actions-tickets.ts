"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { purchaseTicket } from "@/lib/purchase";
import { checkIn } from "@/lib/checkin";
import { requireOrganizer } from "./actions-auth";
import { eventForOrganizer } from "@/lib/events";

export async function buyAction(formData: FormData) {
  const session = getSession();
  const eventId = String(formData.get("eventId") || "");
  const cardNumber = String(formData.get("cardNumber") || "").replace(/\s/g, "");
  if (!session || session.role !== "participant") {
    redirect(`/login?next=/`);
  }
  const result = await purchaseTicket({
    eventId,
    buyerEmail: session.email,
    cardNumber,
    userId: session.userId,
    channel: "storefront"
  });
  if (!result.ok) {
    if (result.error === "sold_out") redirect(`/?erro=esgotados&evento=${eventId}`);
    if (result.error === "invalid_card") redirect(`/?erro=cartao&evento=${eventId}`);
    redirect(`/?erro=indisponivel&evento=${eventId}`);
  }
  redirect("/meus-ingressos");
}

export async function checkInAction(formData: FormData) {
  const session = await requireOrganizer();
  const eventId = String(formData.get("eventId") || "");
  const code = String(formData.get("code") || "");
  const event = await eventForOrganizer(eventId, session.userId);
  if (!event) redirect("/organizador");
  const message = await checkIn(eventId, code);
  redirect(
    `/organizador/eventos/${eventId}?checkin=${encodeURIComponent(message)}`
  );
}
