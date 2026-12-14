import { getSession } from "@/lib/auth";
import { listPublishedWithAvailability } from "@/lib/events";
import { formatBRL, toOffsetISO, statusLabel } from "@/lib/money";
import { buyAction } from "./actions-tickets";

export default async function Vitrine({
  searchParams
}: {
  searchParams: { erro?: string; evento?: string };
}) {
  const events = await listPublishedWithAvailability();
  const session = getSession();
  return (
    <main>
      <h1>Vitrine</h1>
      <p className="muted">Eventos publicados. Um ingresso por compra.</p>
      {searchParams.erro === "esgotados" && (
        <div className="flash err">Ingressos esgotados</div>
      )}
      {searchParams.erro === "cartao" && (
        <div className="flash err">Número do cartão inválido (16 dígitos).</div>
      )}
      {searchParams.erro === "indisponivel" && (
        <div className="flash err">Evento indisponível.</div>
      )}
      {events.length === 0 && <p>Nenhum evento à venda agora.</p>}
      {events.map((ev) => (
        <article className="card" key={ev.id} data-event-id={ev.id}>
          <h2>{ev.name}</h2>
          <p>
            {toOffsetISO(ev.starts_at)} · {ev.venue}
          </p>
          <p>
            {formatBRL(ev.price_cents)} · vagas disponíveis: {ev.availableSeats}
          </p>
          {ev.availableSeats <= 0 ? (
            <p className="soldout">Ingressos esgotados</p>
          ) : session?.role === "participant" ? (
            <form action={buyAction}>
              <input type="hidden" name="eventId" value={ev.id} />
              <label htmlFor={`card-${ev.id}`}>Número do cartão</label>
              <input
                id={`card-${ev.id}`}
                name="cardNumber"
                inputMode="numeric"
                autoComplete="off"
                required
              />
              <button type="submit">Comprar ingresso</button>
            </form>
          ) : (
            <p>
              <a href="/login">Entre</a> como participante para comprar.
            </p>
          )}
        </article>
      ))}
      <span hidden>{statusLabel("pending")}</span>
    </main>
  );
}
