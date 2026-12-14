import { randomBytes } from "crypto";

export function makeId(prefix: string) {
  return `${prefix}${randomBytes(4).toString("hex")}`;
}

export function ticketCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  let out = "";
  for (let i = 0; i < 8; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}
