import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CeumoShell } from "@/components/ceumo-shell";
import { publicDataOptions, pageHead } from "@/lib/ceumo-query";
import { dateLabel, todayISO } from "@/lib/ceumo-rules";
import { useAccount } from "@/components/ceumo-session";
import { EventEditor } from "@/components/ceumo-event-editor";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/calendario")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicDataOptions),
  head: () =>
    pageHead(
      "Calendário da casa",
      "Sessões de caridade, desenvolvimento, festas, homenagens e recessos do CEUMO.",
    ),
  component: CalendarPage,
});
function CalendarPage() {
  const { data } = useSuspenseQuery(publicDataOptions);
  const today = todayISO();
  const [month, setMonth] = useState(
    () => new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, 1),
  );
  const [selected, setSelected] = useState<number | null>(null);
  const account = useAccount();
  const privateEvents = useQuery({
    queryKey: ["ceumo-private-events", account.user?.id],
    enabled: !!account.user,
    queryFn: async () => {
      const res = await supabase
        .from("eventos")
        .select("id,data,hora_inicio,tipo,titulo,descricao,com_consulta,cantina_aberta,restrito")
        .eq("restrito", true)
        .order("data");
      if (res.error) throw res.error;
      return res.data;
    },
  });
  const allEvents = [...data.events, ...(privateEvents.data ?? [])];
  const prefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  const events = allEvents.filter((e) => e.data.startsWith(prefix));
  const visible = selected ? events.filter((e) => Number(e.data.slice(-2)) === selected) : events;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const offset = month.getDay();
  function move(delta: number) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));
    setSelected(null);
  }
  return (
    <CeumoShell title="Calendário">
      <p className="prose-copy -mt-3 mb-5">Nossos encontros, sessões e celebrações.</p>
      <section className="content-panel">
        <div className="calendar-toolbar">
          <Button variant="ghost" size="icon" aria-label="Mês anterior" onClick={() => move(-1)}>
            <ChevronLeft />
          </Button>
          <h2>{month.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</h2>
          <Button variant="ghost" size="icon" aria-label="Próximo mês" onClick={() => move(1)}>
            <ChevronRight />
          </Button>
        </div>
        <div className="calendar-grid">
          {["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"].map((d) => (
            <span key={d} className="weekday">
              {d}
            </span>
          ))}
          {Array.from({ length: offset }, (_, i) => (
            <span key={`empty-${i}`} />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const d = i + 1;
            const found = events.some((e) => Number(e.data.slice(-2)) === d);
            return (
              <Button
                key={d}
                variant="ghost"
                className={`day ${selected === d ? "selected" : ""} ${`${prefix}-${String(d).padStart(2, "0")}` === today ? "today" : ""}`}
                aria-label={`${d} de ${month.toLocaleDateString("pt-BR", { month: "long" })}${found ? ", com evento" : ""}`}
                aria-pressed={selected === d}
                onClick={() => setSelected(selected === d ? null : d)}
              >
                {d}
                {found ? <span className="day-dot" /> : <span className="h-1" />}
              </Button>
            );
          })}
        </div>
        <div className="legend">
          <span>
            <i className="day-dot" />
            Encontro da casa
          </span>
          <span>Novas datas são anunciadas pela casa</span>
        </div>
      </section>
      <div className="section-head">
        <h2>{selected ? `Dia ${selected}` : "Neste mês"}</h2>
        {selected && (
          <Button variant="link" onClick={() => setSelected(null)}>
            Ver todos
          </Button>
        )}
      </div>
      <div className="event-list">
        {visible.length ? (
          visible.map((e) => (
            <article key={e.id} className="event-row">
              <div className="date-block">
                <strong>{e.data.slice(-2)}</strong>
                <span>
                  {new Date(`${e.data}T12:00:00`)
                    .toLocaleDateString("pt-BR", { weekday: "short" })
                    .replace(".", "")}
                </span>
              </div>
              <div className="event-copy">
                <h3>{e.titulo}</h3>
                <p>{e.descricao || dateLabel(e.data)}</p>
                {e.hora_inicio && <p>{e.hora_inicio.slice(0, 5)}</p>}
                {e.com_consulta && <span className="pill">Com consulta</span>}
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <CalendarDays size={30} />
            <h2>Nenhum encontro anunciado</h2>
            <p>As novas datas serão compartilhadas pela casa.</p>
          </div>
        )}
      </div>
      {account.has("acesso_total") && <EventEditor events={allEvents} />}
    </CeumoShell>
  );
}
