import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, History } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { pageHead } from "@/lib/ceumo-query";
import { auditLabel } from "@/lib/ceumo-rules";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/admin/auditoria")({
  head: () => pageHead("Registro de ações", "Histórico protegido das alterações feitas no CEUMO."),
  component: Audit,
});
function Audit() {
  const account = useAccount();
  const allowed = account.has("acesso_total");
  const rows = useQuery({
    queryKey: ["ceumo-audit"],
    enabled: allowed,
    queryFn: async () => {
      const res = await supabase
        .from("auditoria")
        .select("id,user_id,acao,tabela,registro_id,created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (res.error) throw res.error;
      return res.data;
    },
  });
  const people = useQuery({
    queryKey: ["ceumo-audit-people"],
    enabled: allowed,
    queryFn: async () => {
      const res = await supabase.from("profiles").select("id,nome");
      if (res.error) throw res.error;
      return res.data;
    },
  });
  const name = (id: string | null) =>
    (id && people.data?.find((p) => p.id === id)?.nome) || "Alguém da casa";
  return (
    <CeumoShell title="Registro de ações" back="/admin">
      {!allowed ? (
        <div className="empty-state">
          <ShieldCheck />
          <h2>Acesso reservado</h2>
          <p>O histórico fica disponível para as responsáveis com acesso total.</p>
        </div>
      ) : (
        <>
          <p className="prose-copy -mt-3 mb-5">
            Aprovações de médiuns e mudanças de atribuição ficam registradas aqui.
          </p>
          {rows.isError && (
            <p role="alert" className="error-text">
              Não foi possível carregar o histórico.
            </p>
          )}
          {rows.isLoading ? (
            <p className="prose-copy">Carregando…</p>
          ) : rows.data?.length ? (
            <div className="event-list">
              {rows.data.map((r) => {
                const when = new Date(r.created_at);
                return (
                  <article key={r.id} className="event-row">
                    <div className="date-block">
                      <strong>{String(when.getDate()).padStart(2, "0")}</strong>
                      <span>
                        {when.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}
                      </span>
                    </div>
                    <div className="event-copy">
                      <h3>{name(r.user_id)}</h3>
                      <p>
                        {auditLabel(r.acao)}
                        {r.registro_id && ` · ${name(r.registro_id)}`}
                      </p>
                      <p>
                        {when.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <History size={30} />
              <h2>Nada registrado ainda</h2>
              <p>As próximas aprovações e atribuições aparecem aqui.</p>
            </div>
          )}
        </>
      )}
    </CeumoShell>
  );
}
