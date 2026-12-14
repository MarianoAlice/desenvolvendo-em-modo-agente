import { requireParticipant } from "../actions-auth";
import { pool } from "@/lib/db";
import { formatBRL, statusLabel, toOffsetISO } from "@/lib/money";

export default async function MeusIngressos() {
  const session = await requireParticipant();
  const { rows } = await pool.query(
    `SELECT t.code, t.status, t.price_cents, e.name, e.starts_at, e.venue
     FROM tickets t
     JOIN events e ON e.id = t.event_id
     WHERE t.user_id = $1
     ORDER BY t.created_at DESC`,
    [session.userId]
  );
  return (
    <main>
      <h1>Meus ingressos</h1>
      {rows.length === 0 && <p>Você ainda não comprou ingressos.</p>}
      {rows.map((t) => (
        <article className="card" key={t.code}>
          <h2>{t.name}</h2>
          <p>
            {toOffsetISO(t.starts_at)} · {t.venue}
          </p>
          <p>
            Status: <strong>{statusLabel(t.status)}</strong> ({t.status})
          </p>
          <p>
            Código: <strong>{t.code}</strong>
          </p>
          <p className="muted">{formatBRL(t.price_cents)}</p>
        </article>
      ))}
    </main>
  );
}
