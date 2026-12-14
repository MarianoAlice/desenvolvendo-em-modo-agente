import { requireOrganizer } from "../../../actions-auth";
import { createEventAction } from "../../../actions-events";

export default async function NovoEvento({
  searchParams
}: {
  searchParams: { erro?: string };
}) {
  await requireOrganizer();
  return (
    <main>
      <h1>Novo evento</h1>
      {searchParams.erro === "passado" && (
        <div className="flash err">A data de início precisa estar no futuro.</div>
      )}
      {searchParams.erro === "dados" && (
        <div className="flash err">Preencha todos os campos com valores válidos.</div>
      )}
      <form action={createEventAction} className="card">
        <label htmlFor="name">Nome</label>
        <input id="name" name="name" required />
        <label htmlFor="startsAt">Data e hora de início</label>
        <input id="startsAt" name="startsAt" type="datetime-local" required />
        <label htmlFor="venue">Local</label>
        <input id="venue" name="venue" required />
        <label htmlFor="capacity">Lotação</label>
        <input id="capacity" name="capacity" type="number" min={1} required />
        <label htmlFor="price">Preço (reais)</label>
        <input id="price" name="price" required placeholder="100,00" />
        <button type="submit">Criar rascunho</button>
      </form>
    </main>
  );
}
