import { requireOrganizer } from "../actions-auth";
import { listOrganizerEvents } from "@/lib/events";
import { toOffsetISO } from "@/lib/money";

export default async function OrganizadorHome() {
  const session = await requireOrganizer();
  const events = await listOrganizerEvents(session.userId);
  return (
    <main>
      <h1>Meus eventos</h1>
      <p>
        <a className="btn" href="/organizador/eventos/novo">
          Novo evento
        </a>
      </p>
      {events.length === 0 && <p>Nenhum evento ainda.</p>}
      {events.map((ev) => (
        <article className="card" key={ev.id}>
          <h2>
            <a href={`/organizador/eventos/${ev.id}`}>{ev.name}</a>
          </h2>
          <p>
            {toOffsetISO(ev.starts_at)} · {ev.venue} · {ev.status}
          </p>
        </article>
      ))}
    </main>
  );
}
