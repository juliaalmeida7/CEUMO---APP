import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Sun,
  MessageCircle,
  Clock3,
  ArrowUpRight,
  ChevronRight,
  CalendarDays,
  Coffee,
  BookOpen,
  HeartHandshake,
  Bell,
  Wallet,
  UserRound,
  Settings2,
} from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { Button } from "@/components/ui/button";
import { publicDataOptions, pageHead } from "@/lib/ceumo-query";
import { dateLabel, eventTypeLabels, todayISO } from "@/lib/ceumo-rules";
import { visibleAdminTools } from "@/lib/ceumo-admin";
import photo from "@/assets/ceumo-candles.asset.json";
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicDataOptions),
  head: () =>
    pageHead(
      "Nossa casa",
      "Calendário, consultas e comunidade do CEUMO. Um espaço de fé, acolhimento e caridade.",
    ),
  component: HomePage,
});
function HomePage() {
  const { data } = useSuspenseQuery(publicDataOptions);
  const account = useAccount();
  const today = todayISO();
  const meeting = (e: { tipo: string }) => e.tipo !== "folga" && e.tipo !== "recesso";
  const next = data.events.find((e) => e.data >= today && meeting(e));
  const sameDay = next ? data.events.filter((e) => e.data === next.data && meeting(e)) : [];
  const nextDate = next ? new Date(`${next.data}T12:00:00`) : null;
  const community = sameDay.every((e) => ["festa", "homenagem", "mutirao"].includes(e.tipo));
  const tools = visibleAdminTools(account.has);
  return (
    <CeumoShell>
      <div className="greeting">
        <div>
          <span className="eyebrow">QUE BOM TER VOCÊ AQUI</span>
          <h1 className="page-heading mt-1">
            {account.profile?.nome
              ? `Olá, ${account.profile.nome.split(" ")[0]}.`
              : "Seja bem-vindo."}
          </h1>
          <p>Um espaço de fé, cuidado e acolhimento.</p>
        </div>
        <Sun className="greeting-sun" strokeWidth={1.3} />
      </div>
      <section className="consultation-card">
        <div className="consultation-top">
          <MessageCircle size={16} />
          <span>Um momento para você</span>
        </div>
        <h2>Consultas espirituais</h2>
        <p>Orientação e acolhimento nas sessões de caridade da nossa casa.</p>
        <div className="consultation-schedule">
          <Clock3 size={15} />
          <span>Marcação às terças · 18h30 às 21h30</span>
        </div>
        <Button asChild className="cta-gold">
          <Link to="/consultas">
            Saiba como marcar <ArrowUpRight size={18} />
          </Link>
        </Button>
      </section>
      <div className="section-head">
        <h2>Próximo encontro</h2>
        <Link to="/calendario">
          Ver calendário <ChevronRight size={14} />
        </Link>
      </div>
      {next && nextDate ? (
        <Link to="/calendario" className="event-row no-underline text-foreground">
          <div className="date-block">
            <strong>{next.data.slice(-2)}</strong>
            <span>
              {[
                nextDate.toLocaleDateString("pt-BR", { month: "short" }),
                nextDate.toLocaleDateString("pt-BR", { weekday: "short" }),
              ]
                .map((part) => part.replace(".", ""))
                .join(" · ")}
            </span>
          </div>
          <div className="event-copy">
            <h3>
              {sameDay.length > 1
                ? community
                  ? "Festas e homenagens"
                  : "Encontros da casa"
                : next.titulo}
            </h3>
            <p>
              {sameDay.length > 1
                ? sameDay.map((e) => e.titulo).join(" · ")
                : [next.hora_inicio?.slice(0, 5), next.descricao].filter(Boolean).join(" · ") ||
                  dateLabel(next.data)}
            </p>
            <span className="pill">
              {community
                ? "Encontro da comunidade"
                : (eventTypeLabels[next.tipo] ?? "Encontro da casa")}
            </span>
          </div>
          <ChevronRight size={17} className="text-muted-foreground shrink-0" />
        </Link>
      ) : (
        <div className="event-row">
          <p className="prose-copy">Novas datas serão informadas pela casa.</p>
        </div>
      )}
      <div className="section-head">
        <h2>A nossa casa</h2>
        <span className="eyebrow">Juntos, fazemos o CEUMO</span>
      </div>
      <div className="module-grid">
        <Link to="/calendario" className="module-link">
          <span className="module-icon">
            <CalendarDays size={22} strokeWidth={1.5} />
          </span>
          <strong>Calendário</strong>
          <small>Sessões e encontros</small>
        </Link>
        <Link to="/cantina" className="module-link">
          <span className="module-icon rose">
            <Coffee size={22} strokeWidth={1.5} />
          </span>
          <strong>Cantina</strong>
          <small>Um lanche com carinho</small>
        </Link>
        <Link to="/informacoes" className="module-link">
          <span className="module-icon green">
            <BookOpen size={22} strokeWidth={1.5} />
          </span>
          <strong>Sobre o CEUMO</strong>
          <small>História e orientações</small>
        </Link>
        <Link to="/consultas" className="module-link">
          <span className="module-icon rose">
            <HeartHandshake size={22} strokeWidth={1.5} />
          </span>
          <strong>Consultas</strong>
          <small>Acolhimento espiritual</small>
        </Link>
        {account.profile?.status === "ativo" && (
          <>
            <Link to="/mensalidade" className="module-link">
              <span className="module-icon">
                <Wallet />
              </span>
              <strong>Mensalidade</strong>
              <small>Minha contribuição</small>
            </Link>
            <Link to="/medium" className="module-link">
              <span className="module-icon green">
                <UserRound />
              </span>
              <strong>Minha ficha</strong>
              <small>Dados da casa</small>
            </Link>
          </>
        )}
        {tools.length > 0 && (
          <Link to="/admin" className="module-link">
            <span className="module-icon">
              <Settings2 />
            </span>
            <strong>Administração</strong>
            <small>Ferramentas da casa</small>
          </Link>
        )}
      </div>
      {data.notices[0] && (
        <Link to="/avisos" className="notice no-underline text-foreground">
          <Bell size={18} />
          <div className="flex-1">
            <strong>{data.notices[0].titulo}</strong>
            <p>{data.notices[0].corpo}</p>
            <span className="eyebrow inline-flex items-center gap-1 mt-2">
              Ver todos os avisos <ChevronRight size={12} />
            </span>
          </div>
        </Link>
      )}
      <div className="welcome-photo">
        <img src={photo.url} alt="Velas, folhas e tecido branco em um espaço de acolhimento" />
        <div>
          <h2>Fé que acolhe. Caridade que une.</h2>
          <p>Que o bem seja sempre o nosso caminho.</p>
        </div>
      </div>
      <footer className="page-footer">CEUMO · Feito de pessoas, cuidado e axé.</footer>
    </CeumoShell>
  );
}
