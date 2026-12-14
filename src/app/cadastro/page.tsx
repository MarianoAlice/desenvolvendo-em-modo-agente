import { signupAction } from "../actions-auth";

export default function Cadastro({
  searchParams
}: {
  searchParams: { erro?: string };
}) {
  return (
    <main>
      <h1>Criar conta de participante</h1>
      {searchParams.erro === "dados" && (
        <div className="flash err">Preencha nome, e-mail válido e senha.</div>
      )}
      {searchParams.erro === "email" && (
        <div className="flash err">Este e-mail já está em uso.</div>
      )}
      <form action={signupAction} className="card">
        <label htmlFor="name">Nome</label>
        <input id="name" name="name" required />
        <label htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" required />
        <label htmlFor="password">Senha</label>
        <input id="password" name="password" type="password" required />
        <button type="submit">Cadastrar</button>
      </form>
    </main>
  );
}
