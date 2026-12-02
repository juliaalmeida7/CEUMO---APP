import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { UserRound, Check } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/ceumo-query";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/medium")({
  head: () =>
    pageHead(
      "Ficha e médiuns",
      "Dados pessoais e acompanhamento dos médiuns do CEUMO, com acesso protegido.",
    ),
  component: Medium,
});
function Medium() {
  const account = useAccount();
  const query = useQueryClient();
  const [emergency, setEmergency] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState("");
  const admin = account.has("ficha_todos") || account.has("aprovar_medium");
  const id = target || account.user?.id;
  const people = useQuery({
    queryKey: ["ceumo-medium-list"],
    enabled: admin,
    queryFn: async () => {
      const res = await supabase
        .from("profiles")
        .select("id,nome,status,aprovado_em")
        .in("status", ["ativo", "aguardando"])
        .order("nome");
      if (res.error) throw res.error;
      return res.data;
    },
  });
  const record = useQuery({
    queryKey: ["ceumo-record", id],
    enabled: !!id && account.profile?.status === "ativo",
    queryFn: async () => {
      if (!id) return null;
      const res = await supabase.from("fichas_medium").select("*").eq("user_id", id).maybeSingle();
      if (res.error) throw res.error;
      return res.data;
    },
  });
  async function save() {
    if (!id) return;
    const { error } = await supabase
      .from("fichas_medium")
      .upsert({
        user_id: id,
        contato_emergencia: emergency || record.data?.contato_emergencia || "",
        observacoes: notes || record.data?.observacoes || "",
        updated_at: new Date().toISOString(),
      });
    setMessage(error ? "Não foi possível salvar sua ficha." : "Ficha salva.");
    void query.invalidateQueries({ queryKey: ["ceumo-record", id] });
  }
  async function approve(user: string, first: boolean) {
    const { error } = await supabase.rpc("approve_medium", { p_user: user, p_first_gira: first });
    setMessage(
      error
        ? "Não foi possível confirmar. Verifique a aprovação."
        : first
          ? "Primeira gira confirmada. Acesso liberado."
          : "Entrada aprovada. Falta confirmar a primeira gira.",
    );
    void query.invalidateQueries({ queryKey: ["ceumo-medium-list"] });
  }
  return (
    <CeumoShell title={admin ? "Ficha e médiuns" : "Minha ficha"}>
      {account.profile?.status !== "ativo" ? (
        <div className="empty-state">
          <UserRound />
          <h2>Seu caminho na casa</h2>
          <p>O acesso é liberado depois da aprovação e da primeira gira.</p>
        </div>
      ) : (
        <>
          {admin && (
            <section>
              <h2 className="font-serif text-xl mb-4">Médiuns da casa</h2>
              {people.data?.map((p) => (
                <article className="content-panel" key={p.id}>
                  <strong>{p.nome}</strong>
                  <p className="prose-copy">
                    {p.status === "ativo"
                      ? "Ativo"
                      : p.aprovado_em
                        ? "Aguardando primeira gira"
                        : "Aguardando aprovação"}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {p.status === "ativo" && account.has("ficha_todos") && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          setTarget(p.id);
                          setEmergency("");
                          setNotes("");
                        }}
                      >
                        Ver ficha
                      </Button>
                    )}
                    {p.status === "aguardando" && account.has("aprovar_medium") && (
                      <Button onClick={() => approve(p.id, !!p.aprovado_em)}>
                        <Check />
                        {p.aprovado_em ? "Confirmar primeira gira" : "Aprovar entrada"}
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </section>
          )}
          <section className="content-panel">
            <h2>{target ? people.data?.find((p) => p.id === target)?.nome : "Seus dados"}</h2>
            <div className="form-stack">
              <label>
                Contato de emergência
                <Input
                  value={emergency}
                  placeholder={record.data?.contato_emergencia || "Nome e telefone"}
                  onChange={(e) => setEmergency(e.target.value)}
                />
              </label>
              <label>
                Observações
                <textarea
                  className="border rounded-md bg-background p-3 min-h-28"
                  value={notes}
                  placeholder={record.data?.observacoes || "Somente informações necessárias"}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>
              <Button onClick={save}>Salvar ficha</Button>
              {target && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setTarget("");
                    setNotes("");
                    setEmergency("");
                  }}
                >
                  Voltar à minha ficha
                </Button>
              )}
            </div>
          </section>
        </>
      )}
      {message && (
        <p className="prose-copy mt-4" role="status">
          {message}
        </p>
      )}
    </CeumoShell>
  );
}
