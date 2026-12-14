"use server";

import { redirect } from "next/navigation";
import {
  clearSessionCookie,
  findUserByEmail,
  getSession,
  hashPassword,
  setSessionCookie,
  verifyPassword
} from "@/lib/auth";
import { pool } from "@/lib/db";
import { makeId } from "@/lib/ids";
import { validEmail } from "@/lib/email";

export async function signupAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  if (!name || !validEmail(email) || password.length < 4) {
    redirect("/cadastro?erro=dados");
  }
  const existing = await findUserByEmail(email);
  if (existing) redirect("/cadastro?erro=email");
  const id = makeId("usr_");
  const password_hash = await hashPassword(password);
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role)
     VALUES ($1,$2,$3,$4,'participant')`,
    [id, name, email, password_hash]
  );
  setSessionCookie({ userId: id, role: "participant", email, name });
  redirect("/");
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/");
  const user = await findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    redirect("/login?erro=1");
  }
  setSessionCookie({
    userId: user.id,
    role: user.role,
    email: user.email,
    name: user.name
  });
  if (user.role === "organizer" && next === "/") redirect("/organizador");
  redirect(next.startsWith("/") ? next : "/");
}

export async function logoutAction() {
  clearSessionCookie();
  redirect("/");
}

export async function requireOrganizer() {
  const s = getSession();
  if (!s || s.role !== "organizer") redirect("/login?next=/organizador");
  return s;
}

export async function requireParticipant() {
  const s = getSession();
  if (!s || s.role !== "participant") redirect("/login?next=/meus-ingressos");
  return s;
}
