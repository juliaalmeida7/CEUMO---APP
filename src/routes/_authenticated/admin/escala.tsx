import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ShieldCheck, Users, X, Plus } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/ceumo-query";
import { dateLabel, todayISO } from "@/lib/ceumo-rules";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/admin/escala")({
  head: () => pageHead("Escala", "Escala protegida dos médiuns nas obrigações do CEUMO."),
  component: Schedule,
});
function Schedule() {
  const account = useAccount();
  const query = useQueryClient();
  const allowed = account.has("setor_camb_escala");
  const editor = account.has("acesso_total");
  const names =
    editor ||
    account.has("ficha_todos") ||
    account.has("aprovar_medium") ||
    account.has("setor_mensalidade");
  const [past, setPast] = useState(false);
  const [adding, setAdding] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const today = todayISO();
  const events = useQuery({
    queryKey: ["ceumo-obligations"],
    enabled: allowed,
    queryFn: async () => {
      const res = await supabase
        .from("eventos")
        .select("id,data,hora_inicio,titulo,descricao")
        .eq("tipo", "obrigacao")
        .order("data");
      if (res.error) throw res.error;
      return res.data;
    },
  });
  const allocated = useQuery({
    queryKey: ["ceumo-allocated"],
    enabled: allowed,
    queryFn: async () => {
      const res = await supabase.from("obrigacao_escalados").select("evento_id,user_id");
      if (res.error) throw res.error;
      return res.data;
    },
  });
  const people = useQuery({
    queryKey: ["ceumo-schedule-people"],
    enabled: allowed && names,
    queryFn: async () => {
      const res = await supabase
        .from("profiles")
        .select("id,nome")
        .eq("status", "ativo")
        .order("nome");
      if (res.error) throw res.error;
      return res.data;
    },
  });
  const nameOf = (id: string) => people.data?.find((p) => p.id === id)?.nome ?? "Médium da casa";
  async function add(event: string) {
    const user = adding[event];
    if (!user) return;
    const { error } = await supabase
      .from("obrigacao_escalados")
      .insert({ evento_id: event, user_id: user });
    setMessage(
      error ? "Não foi possível escalar. A pessoa já está na escala?" : "Médium escalado.",
    );
    setAdding((a) => ({ ...a, [event]: "" }));
    void query.invalidateQueries({ queryKey: ["ceumo-allocated"] });
  }
  async function remove(event: string, user: string) {
    const { error } = await supabase
      .from("obrigacao_escalados")
      .delete()
      .eq("evento_id", event)
      .eq("user_id", user);
    setMessage(error ? "Não foi possível retirar da escala." : "Médium retirado da escala.");
    void query.invalidateQueries({ queryKey: ["ceumo-allocated"] });
  }
  const visible = (events.data ?? []).filter((e) => (past ? e.data < today : e.data >= today));
  return (
    <CeumoShell title="Escala" back="/admin">
      {!allowed ? (
        <div className="empty-state">
          <ShieldCheck />
          <h2>Acesso reservado</h2>
          <p>A escala das obrigações fica com o setor de escala dos cambonos.</p>
        </div>
      ) : (
        <>
          <p className="prose-copy -mt-3">
            Obrigações são encontros privados: só os médiuns escalados as veem no calendário.
          </p>
          <div className="flex gap-2 mt-5">
            <Button variant={past ? "outline" : "default"} onClick={() => setPast(false)}>
              Próximas
            </Button>
            <Button variant={past ? "default" : "outline"} onClick={() => setPast(true)}>
              Anteriores
            </Button>
          </div>
          {events.isError && (
            <p role="alert" className="error-text mt-4">
              Não foi possível carregar as obrigações.
            </p>
          )}
          {visible.length ? (
            visible.map((e) => {
              const list = (allocated.data ?? []).filter((a) => a.evento_id === e.id);
              const free = (people.data ?? []).filter((p) => !list.some((a) => a.user_id === p.id));
              return (
                <article key={e.id} className="content-panel">
                  <span className="eyebrow capitalize">{dateLabel(e.data)}</span>
                  <h2 className="mt-1">{e.titulo}</h2>
                  {(e.descricao || e.hora_inicio) && (
                    <p className="prose-copy">
                      {[e.hora_inicio?.slice(0, 5), e.descricao].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <div className="section-head mt-4 mb-2">
                    <h2 className="text-base">Escalados</h2>
                    <span className="eyebrow">{list.length}</span>
                  </div>
                  {list.length ? (
                    list.map((a) => (
                      <div
                        key={a.user_id}
                        className="flex items-center justify-between gap-3 py-2 border-b"
                      >
                        <span>{names ? nameOf(a.user_id) : "Médium da casa"}</span>
                        {editor && (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Retirar ${nameOf(a.user_id)} da escala`}
                            onClick={() => remove(e.id, a.user_id)}
                          >
                            <X />
                          </Button>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="prose-copy">Ninguém escalado ainda.</p>
                  )}
                  {editor && free.length > 0 && (
                    <div className="flex gap-2 mt-4">
                      <select
                        className="min-h-11 flex-1 min-w-0 rounded-md border bg-background px-3"
                        aria-label="Escolher médium"
                        value={adding[e.id] ?? ""}
                        onChange={(ev) => setAdding((a) => ({ ...a, [e.id]: ev.target.value }))}
                      >
                        <option value="">Escolher médium</option>
                        {free.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nome}
                          </option>
                        ))}
                      </select>
                      <Button disabled={!adding[e.id]} onClick={() => add(e.id)}>
                        <Plus />
                        Escalar
                      </Button>
                    </div>
                  )}
                </article>
              );
            })
          ) : (
            <div className="empty-state">
              <Users size={30} />
              <h2>{past ? "Nenhuma obrigação anterior" : "Nenhuma obrigação marcada"}</h2>
              <p>
                {editor
                  ? "Crie uma obrigação privada no calendário para montar a escala."
                  : "Quando houver uma obrigação, ela aparece aqui."}
              </p>
              {editor && (
                <Button asChild variant="outline" className="mt-2">
                  <Link to="/calendario">Abrir calendário</Link>
                </Button>
              )}
            </div>
          )}
          {!names && (
            <p className="prose-copy mt-4">
              Os nomes aparecem para as responsáveis com acesso às fichas dos médiuns.
            </p>
          )}
        </>
      )}
      {message && (
        <p role="status" className="prose-copy mt-4">
          {message}
        </p>
      )}
    </CeumoShell>
  );
}
