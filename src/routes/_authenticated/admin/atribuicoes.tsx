import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/ceumo-query";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/admin/atribuicoes")({
  head: () =>
    pageHead("Atribuições", "Administração protegida das atribuições dos médiuns do CEUMO."),
  component: Assignments,
});
const permissions = [
  ["acesso_total", "Acesso total"],
  ["aprovar_medium", "Aprovar médiuns"],
  ["ficha_todos", "Fichas dos médiuns"],
  ["setor_cantina", "Cantina"],
  ["setor_mensalidade", "Mensalidades"],
  ["setor_info", "Informações e história"],
  ["ver_custos", "Ver custos"],
  ["setor_camb_escala", "Escala dos cambonos"],
] as const;
function Assignments() {
  const account = useAccount();
  const query = useQueryClient();
  const [target, setTarget] = useState("");
  const [message, setMessage] = useState("");
  const allowed = account.has("acesso_total");
  const people = useQuery({
    queryKey: ["ceumo-admin-people"],
    enabled: allowed,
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
  const roles = useQuery({
    queryKey: ["ceumo-admin-roles", target],
    enabled: allowed && !!target,
    queryFn: async () => {
      const res = await supabase.from("atribuicoes").select("chave").eq("user_id", target);
      if (res.error) throw res.error;
      return res.data;
    },
  });
  async function change(key: string, grant: boolean) {
    const { error } = await supabase.rpc("set_assignment", {
      p_user: target,
      p_key: key,
      p_grant: grant,
    });
    setMessage(error ? "Não foi possível alterar a atribuição." : "Atribuição atualizada.");
    void query.invalidateQueries({ queryKey: ["ceumo-admin-roles", target] });
  }
  return (
    <CeumoShell title="Atribuições">
      {!allowed ? (
        <div className="empty-state">
          <ShieldCheck />
          <h2>Acesso reservado</h2>
          <p>Somente as responsáveis com acesso total podem alterar atribuições.</p>
        </div>
      ) : (
        <>
          <p className="prose-copy">Cada atribuição libera o cuidado de um setor da casa.</p>
          <label className="form-stack mt-5">
            Médium da casa
            <select
              className="border rounded-md min-h-11 bg-card px-3"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            >
              <option value="">Selecione uma pessoa</option>
              {people.data?.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </label>
          {target &&
            permissions.map(([key, label]) => {
              const assigned = roles.data?.some((r) => r.chave === key);
              return (
                <div key={key} className="flex items-center justify-between gap-3 py-4 border-b">
                  <span>{label}</span>
                  <Button
                    variant={assigned ? "default" : "outline"}
                    aria-pressed={!!assigned}
                    onClick={() => change(key, !assigned)}
                  >
                    {assigned ? "Retirar" : "Conceder"}
                  </Button>
                </div>
              );
            })}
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
