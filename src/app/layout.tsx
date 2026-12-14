import "./globals.css";
import { getSession } from "@/lib/auth";
import { logoutAction } from "./actions-auth";

export const metadata = { title: "Catraca" };
export const dynamic = "force-dynamic";

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = getSession();
  return (
    <html lang="pt-BR">
      <body>
        <header className="site">
          <a href="/" style={{ color: "inherit", textDecoration: "none" }}>
            <strong>Catraca</strong>
          </a>
          <nav>
            <a href="/">Vitrine</a>
            {session?.role === "participant" && (
              <a href="/meus-ingressos">Meus ingressos</a>
            )}
            {session?.role === "organizer" && (
              <a href="/organizador">Organizador</a>
            )}
            {session ? (
              <>
                <span className="muted">{session.name}</span>
                <form action={logoutAction} style={{ display: "inline" }}>
                  <button className="secondary" type="submit">
                    Sair
                  </button>
                </form>
              </>
            ) : (
              <>
                <a href="/login">Entrar</a>
                <a href="/cadastro">Criar conta</a>
              </>
            )}
          </nav>
        </header>
        <div className="wrap">{children}</div>
      </body>
    </html>
  );
}
