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
  const next = data.events.find(
    (e) => e.data >= "2026-12-02" && e.tipo !== "folga" && e.tipo !== "recesso",
  );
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
      {next ? (
        <Link to="/calendario" className="event-row no-underline text-foreground">
          <div className="date-block">
            <strong>{next.data.slice(-2)}</strong>
            <span>DEZ · SÁB</span>
          </div>
          <div className="event-copy">
            <h3>Festas e homenagens</h3>
            <p>Homenagem Faca · Iansã · Exu de Calunga</p>
            <span className="pill">Encontro da comunidade</span>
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
        {account.has("acesso_total") && (
          <Link to="/admin/atribuicoes" className="module-link">
            <span className="module-icon">
              <Settings2 />
            </span>
            <strong>Administração</strong>
            <small>Atribuições da casa</small>
          </Link>
        )}
      </div>
      {data.notices[0] && (
        <aside className="notice">
          <Bell size={18} />
          <div>
            <strong>{data.notices[0].titulo}</strong>
            <p>{data.notices[0].corpo}</p>
          </div>
        </aside>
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
