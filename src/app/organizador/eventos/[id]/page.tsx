import { notFound } from "next/navigation";
import { requireOrganizer } from "../../../actions-auth";
import { eventForOrganizer } from "@/lib/events";
import { eventPanel } from "@/lib/panel";
import { formatBRL, toOffsetISO } from "@/lib/money";
import {
  cancelEventAction,
  publishEventAction,
  updateEventAction
} from "../../../actions-events";
import { checkInAction } from "../../../actions-tickets";

function toLocalInput(d: Date | string) {
  const date = d instanceof Date ? d : new Date(d);
  const utc = date.getTime();
  const sp = new Date(utc - 3 * 3600 * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${sp.getUTCFullYear()}-${p(sp.getUTCMonth() + 1)}-${p(sp.getUTCDate())}T${p(sp.getUTCHours())}:${p(sp.getUTCMinutes())}`;
}

export default async function GestaoEvento({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { erro?: string; ok?: string; checkin?: string };
}) {
  const session = await requireOrganizer();
  const event = await eventForOrganizer(params.id, session.userId);
  if (!event) notFound();
  const panel = await eventPanel(event.id);
  const cancelled = event.status === "cancelled";
  const priceReais = (event.price_cents / 100).toFixed(2).replace(".", ",");

  return (
    <main>
      <h1>Gestão: {event.name}</h1>
      <p className="muted">
        {event.id} · {event.status} · {toOffsetISO(event.starts_at)}
      </p>
      {searchParams.erro === "passado" && (
        <div className="flash err">A data de início precisa estar no futuro.</div>
      )}
      {searchParams.erro === "lotacao" && (
        <div className="flash err">
          A lotação não pode ficar menor que as vagas ocupadas.
        </div>
      )}
      {searchParams.erro === "dados" && (
        <div className="flash err">Dados inválidos.</div>
      )}
      {searchParams.erro === "cancelado" && (
        <div className="flash err">Evento cancelado não pode ser editado.</div>
      )}
      {searchParams.ok && <div className="flash ok">Alterações salvas.</div>}

      {panel && (
        <section>
          <h2>Painel</h2>
          <dl className="panel">
            <div>
              <dt>Confirmados</dt>
              <dd>{panel.confirmed}</dd>
            </div>
            <div>
              <dt>Pendentes</dt>
              <dd>{panel.pending}</dd>
            </div>
            <div>
              <dt>Check-ins</dt>
              <dd>{panel.checkins}</dd>
            </div>
            <div>
              <dt>Vagas disponíveis</dt>
              <dd>{panel.available}</dd>
            </div>
            <div>
              <dt>Receita</dt>
              <dd>{panel.revenueLabel}</dd>
            </div>
            <div>
              <dt>Estornados</dt>
              <dd>{panel.refunded}</dd>
            </div>
          </dl>
        </section>
      )}

      {cancelled ? (
        <p className="flash err">Evento cancelado. Edição encerrada.</p>
      ) : (
        <form action={updateEventAction} className="card">
          <h2>Editar</h2>
          <input type="hidden" name="id" value={event.id} />
          <label htmlFor="name">Nome</label>
          <input id="name" name="name" defaultValue={event.name} required />
          <label htmlFor="startsAt">Data e hora de início</label>
          <input
            id="startsAt"
            name="startsAt"
            type="datetime-local"
            defaultValue={toLocalInput(event.starts_at)}
            required
          />
          <label htmlFor="venue">Local</label>
          <input id="venue" name="venue" defaultValue={event.venue} required />
          <label htmlFor="capacity">Lotação</label>
          <input
            id="capacity"
            name="capacity"
            type="number"
            min={1}
            defaultValue={event.capacity}
            required
          />
          <label htmlFor="price">Preço (reais)</label>
          <input id="price" name="price" defaultValue={priceReais} required />
          <p className="muted">Preço atual: {formatBRL(event.price_cents)}</p>
          <button type="submit">Salvar</button>
        </form>
      )}

      {!cancelled && event.status === "draft" && (
        <form action={publishEventAction}>
          <input type="hidden" name="id" value={event.id} />
          <button type="submit">Publicar</button>
        </form>
      )}
      {!cancelled && event.status === "published" && (
        <form action={cancelEventAction}>
          <input type="hidden" name="id" value={event.id} />
          <button className="danger" type="submit">
            Cancelar evento
          </button>
        </form>
      )}

      <section className="card">
        <h2>Check-in</h2>
        {searchParams.checkin && (
          <div
            className={
              searchParams.checkin === "Entrada liberada" ? "flash ok" : "flash err"
            }
          >
            {searchParams.checkin}
          </div>
        )}
        {cancelled ? (
          <p>Evento cancelado</p>
        ) : (
          <form action={checkInAction}>
            <input type="hidden" name="eventId" value={event.id} />
            <label htmlFor="code">Código do ingresso</label>
            <input id="code" name="code" required />
            <button type="submit">Registrar</button>
          </form>
        )}
      </section>
    </main>
  );
}
