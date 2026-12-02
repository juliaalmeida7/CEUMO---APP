import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Clock3, MessageCircle, CalendarDays, HeartHandshake, ArrowUpRight } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { Button } from "@/components/ui/button";
import { publicDataOptions, pageHead } from "@/lib/ceumo-query";
export const Route = createFileRoute("/consultas")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicDataOptions),
  head: () =>
    pageHead(
      "Consultas espirituais",
      "Marcação de consultas do CEUMO pelo WhatsApp, às terças, das 18h30 às 21h30.",
    ),
  component: Consultas,
});
function Consultas() {
  const { data } = useSuspenseQuery(publicDataOptions);
  const number = data.config.find((c) => c.chave === "whatsapp_numero")?.valor.replace(/\D/g, "");
  const message =
    data.config.find((c) => c.chave === "whatsapp_mensagem")?.valor ??
    "Olá! Gostaria de marcar uma consulta no CEUMO.";
  return (
    <CeumoShell title="Consultas">
      <section className="consultation-card">
        <div className="consultation-top">
          <HeartHandshake size={18} />
          Fé e acolhimento
        </div>
        <h2>Um momento de cuidado</h2>
        <p>As consultas acontecem nas sessões de caridade, com orientação de Preto Velho.</p>
        <div className="consultation-schedule">
          <Clock3 size={17} />
          Terças · 18h30 às 21h30
        </div>
        {number ? (
          <Button asChild className="cta-gold">
            <a
              href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle />
              Marcar pelo WhatsApp
              <ArrowUpRight />
            </a>
          </Button>
        ) : (
          <>
            <Button disabled className="cta-gold">
              <MessageCircle />
              Marcar pelo WhatsApp
            </Button>
            <p className="mt-3 text-xs">O número de atendimento será informado pela casa.</p>
          </>
        )}
      </section>
      <div className="content-panel">
        <h2>Quando são as consultas?</h2>
        <p className="prose-copy">
          Nas três primeiras quartas-feiras do mês, durante a sessão de caridade, às 19h30. Na quarta
          quarta-feira, a sessão é dedicada aos trabalhos de fogo e trabalhos agendados, sem
          consultas.
        </p>
        <p className="prose-copy mt-3">
          A marcação é feita somente pelo WhatsApp. Confira as folgas e os recessos no calendário.
        </p>
      </div>
      <div className="notice">
        <CalendarDays size={19} />
        <div>
          <strong>Recesso a partir de 6 de dezembro</strong>
          <p>As próximas consultas serão divulgadas pela equipe da casa.</p>
        </div>
      </div>
    </CeumoShell>
  );
}
