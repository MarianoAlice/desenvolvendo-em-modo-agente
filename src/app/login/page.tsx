import { loginAction } from "../actions-auth";

export default function Login({
  searchParams
}: {
  searchParams: { erro?: string; next?: string };
}) {
  return (
    <main>
      <h1>Entrar</h1>
      {searchParams.erro && (
        <div className="flash err">E-mail ou senha inválidos.</div>
      )}
      <form action={loginAction} className="card">
        <input type="hidden" name="next" value={searchParams.next || "/"} />
        <label htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" required />
        <label htmlFor="password">Senha</label>
        <input id="password" name="password" type="password" required />
        <button type="submit">Entrar</button>
      </form>
    </main>
  );
}
