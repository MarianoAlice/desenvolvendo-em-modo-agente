export function reaisToCents(raw: string) {
  const n = Number(String(raw).trim().replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100);
}

export function formatBRL(cents: number) {
  const v = (cents / 100).toFixed(2).replace(".", ",");
  return `R$ ${v}`;
}

export function toOffsetISO(date: Date | string) {
  const d = date instanceof Date ? date : new Date(date);
  const utc = d.getTime();
  const sp = new Date(utc - 3 * 3600 * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${sp.getUTCFullYear()}-${p(sp.getUTCMonth() + 1)}-${p(sp.getUTCDate())}T${p(sp.getUTCHours())}:${p(sp.getUTCMinutes())}:${p(sp.getUTCSeconds())}-03:00`;
}

export function parseBrazilDateTime(value: string) {
  if (!value) return null;
  const iso = value.length === 16 ? `${value}:00-03:00` : `${value}-03:00`;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

export function statusLabel(status: string) {
  const map: Record<string, string> = {
    pending: "pendente",
    confirmed: "confirmado",
    declined: "recusado",
    cancelled: "cancelado",
    refunded: "estornado"
  };
  return map[status] ?? status;
}
