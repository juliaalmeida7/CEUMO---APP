import { Link, useLocation } from "@tanstack/react-router";
import { Home, CalendarDays, MessageCircle, UserRound, ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
export function CeumoShell({
  children,
  title,
  back = "/",
}: {
  children: ReactNode;
  title?: string;
  back?: "/" | "/admin";
}) {
  const path = useLocation().pathname;
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <span>
            <span className="brand-name">CEUMO</span>
            <span className="brand-sub block">Nossa casa. Nossa comunidade.</span>
          </span>
        </Link>
        <Button asChild variant="ghost" size="icon" className="header-account">
          <Link to="/entrar" aria-label="Minha conta">
            <UserRound size={19} />
          </Link>
        </Button>
      </header>
      <main className="page-body">
        {title && (
          <div className="back-heading">
            <Button asChild variant="ghost" size="icon">
              <Link
                to={back}
                aria-label={back === "/" ? "Voltar ao início" : "Voltar à administração"}
              >
                <ArrowLeft />
              </Link>
            </Button>
            <h1 className="page-heading">{title}</h1>
          </div>
        )}
        {children}
      </main>
      <nav className="bottom-nav" aria-label="Navegação principal">
        <Link to="/" className={path === "/" ? "active" : ""}>
          <Home />
          <span>Início</span>
        </Link>
        <Link to="/calendario" className={path === "/calendario" ? "active" : ""}>
          <CalendarDays />
          <span>Calendário</span>
        </Link>
        <Link to="/consultas" className={path === "/consultas" ? "active" : ""}>
          <MessageCircle />
          <span>Consultas</span>
        </Link>
      </nav>
    </div>
  );
}
