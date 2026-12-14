"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { purchaseTicket } from "@/lib/purchase";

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
