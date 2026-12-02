import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Settings2,
  SlidersHorizontal,
  Bell,
  Users,
  CalendarDays,
  HeartHandshake,
  UserRound,
  Wallet,
  Coffee,
  BookOpen,
  History,
} from "lucide-react";
import type { ReactNode } from "react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { pageHead } from "@/lib/ceumo-query";
import { visibleAdminTools } from "@/lib/ceumo-admin";
export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => pageHead("Administração", "Ferramentas internas dos setores do CEUMO."),
  component: AdminHome,
});
const icons: Record<string, { icon: ReactNode; tone: string }> = {
  "/admin/atribuicoes": { icon: <Settings2 size={22} strokeWidth={1.5} />, tone: "" },
  "/admin/configuracoes": {
    icon: <SlidersHorizontal size={22} strokeWidth={1.5} />,
    tone: "green",
  },
  "/avisos": { icon: <Bell size={22} strokeWidth={1.5} />, tone: "rose" },
  "/admin/escala": { icon: <Users size={22} strokeWidth={1.5} />, tone: "" },
  "/calendario": { icon: <CalendarDays size={22} strokeWidth={1.5} />, tone: "green" },
  "/medium": { icon: <UserRound size={22} strokeWidth={1.5} />, tone: "rose" },
  "/mensalidade": { icon: <Wallet size={22} strokeWidth={1.5} />, tone: "" },
  "/cantina": { icon: <Coffee size={22} strokeWidth={1.5} />, tone: "rose" },
  "/informacoes": { icon: <BookOpen size={22} strokeWidth={1.5} />, tone: "green" },
  "/admin/auditoria": { icon: <History size={22} strokeWidth={1.5} />, tone: "" },
};
function AdminHome() {
  const account = useAccount();
  const tools = visibleAdminTools(account.has);
  return (
    <CeumoShell title="Administração">
      {account.loading ? (
        <p className="prose-copy">Carregando…</p>
      ) : !tools.length ? (
        <div className="empty-state">
          <ShieldCheck />
          <h2>Acesso reservado</h2>
          <p>As ferramentas da casa aparecem aqui quando uma responsável libera seu setor.</p>
        </div>
      ) : (
        <>
          <p className="prose-copy -mt-3 mb-5">Cada setor cuida de uma parte da nossa casa.</p>
          <div className="module-grid">
            {tools.map((tool) => (
              <Link key={tool.to} to={tool.to} className="module-link">
                <span className={`module-icon ${icons[tool.to]?.tone ?? ""}`}>
                  {icons[tool.to]?.icon ?? <HeartHandshake size={22} strokeWidth={1.5} />}
                </span>
                <strong>{tool.title}</strong>
                <small>{tool.description}</small>
              </Link>
            ))}
          </div>
        </>
      )}
    </CeumoShell>
  );
}
