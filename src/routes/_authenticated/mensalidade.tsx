import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Wallet } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/ceumo-query";
import { money, todayISO } from "@/lib/ceumo-rules";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/mensalidade")({
  head: () => pageHead("Mensalidade", "Acompanhe sua contribuição mensal para a casa CEUMO."),
  component: Dues,
});
function Dues() {
  const account = useAccount();
  const query = useQueryClient();
  const [message, setMessage] = useState("");
  const [user, setUser] = useState("");
  const [value, setValue] = useState("");
  const [due, setDue] = useState("");
  const rows = useQuery({
    queryKey: ["ceumo-dues", account.user?.id],
    enabled: account.profile?.status === "ativo",
    queryFn: async () => {
      let req = supabase
        .from("mensalidades")
        .select("*")
        .order("competencia", { ascending: false });
      if (!account.has("setor_mensalidade") && account.user)
        req = req.eq("user_id", account.user.id);
      const res = await req;
      if (res.error) throw res.error;
      return res.data;
    },
  });
  const pix = useQuery({
    queryKey: ["ceumo-pix"],
    queryFn: async () => {
      const res = await supabase
        .from("configuracoes")
        .select("valor")
        .eq("chave", "pix_chave")
        .maybeSingle();
      if (res.error) throw res.error;
      return res.data?.valor ?? "";
    },
  });
  const people = useQuery({
    queryKey: ["ceumo-dues-people"],
    enabled: account.has("setor_mensalidade"),
    queryFn: async () => {
      const res = await supabase.from("profiles").select("id,nome").eq("status", "ativo");
      if (res.error) throw res.error;
      return res.data;
    },
  });
  async function mark(id: string) {
    const { error } = await supabase
      .from("mensalidades")
      .update({
        status: "paga",
        pago_em: new Date().toISOString(),
        metodo: "registro_manual",
        registrado_por: account.user?.id ?? null,
      })
      .eq("id", id);
    setMessage(error ? "Não foi possível registrar o pagamento." : "Pagamento registrado.");
    void query.invalidateQueries({ queryKey: ["ceumo-dues"] });
  }
  async function add() {
    if (!user || !due || !Number.isFinite(Number(value)) || Number(value) <= 0) {
      setMessage("Confira a pessoa, o valor e o vencimento.");
      return;
    }
    const { error } = await supabase.from("mensalidades").insert({
      user_id: user,
      competencia: `${due.slice(0, 7)}-01`,
      valor: Number(value),
      vencimento: due,
      registrado_por: account.user?.id ?? null,
    });
    setMessage(
      error
        ? "Não foi possível salvar. Verifique se a mensalidade já existe."
        : "Mensalidade criada.",
    );
    void query.invalidateQueries({ queryKey: ["ceumo-dues"] });
  }
  return (
    <CeumoShell title="Mensalidade">
      {account.loading ? (
        <p>Carregando…</p>
      ) : account.profile?.status !== "ativo" ? (
        <div className="empty-state">
          <Wallet />
          <h2>Acesso da casa</h2>
          <p>Disponível após aprovação e confirmação da primeira gira.</p>
        </div>
      ) : (
        <>
          <p className="prose-copy -mt-3">Sua contribuição cuida da nossa casa.</p>
          {rows.isError && (
            <p role="alert" className="error-text">
              Não foi possível carregar as mensalidades.
            </p>
          )}
          {rows.data?.length ? (
            rows.data.map((r) => (
              <article key={r.id} className="content-panel">
                <h2>
                  {new Date(`${r.competencia}T12:00:00`).toLocaleDateString("pt-BR", {
                    month: "long",
                    year: "numeric",
                  })}
                </h2>
                {account.has("setor_mensalidade") && (
                  <p className="prose-copy">{people.data?.find((p) => p.id === r.user_id)?.nome}</p>
                )}
                <strong className="text-3xl font-serif">{money(r.valor)}</strong>
                <p className="prose-copy mt-2">
                  Vencimento: {new Date(`${r.vencimento}T12:00:00`).toLocaleDateString("pt-BR")}
                </p>
                <span className="pill">
                  {r.status === "paga"
                    ? "Paga"
                    : r.vencimento < todayISO()
                      ? "Atrasada"
                      : "Em aberto"}
                </span>
                {account.has("setor_mensalidade") && r.status !== "paga" && (
                  <Button className="w-full mt-4" onClick={() => mark(r.id)}>
                    Registrar pagamento
                  </Button>
                )}
              </article>
            ))
          ) : (
            <div className="empty-state">
              <Wallet size={30} />
              <h2>Tudo em dia por aqui</h2>
              <p>Nenhuma mensalidade cadastrada para você.</p>
            </div>
          )}
          {account.has("setor_mensalidade") && (
            <section className="content-panel">
              <h2>Nova mensalidade</h2>
              <div className="form-stack">
                <label>
                  Médium
                  <select
                    className="border rounded-md min-h-11 px-3 bg-background"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                  >
                    <option value="">Selecione uma pessoa</option>
                    {people.data?.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Valor (R$)
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                  />
                </label>
                <label>
                  Vencimento
                  <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
                </label>
                <Button onClick={add}>Criar mensalidade</Button>
              </div>
            </section>
          )}
          {pix.data ? (
            <div className="notice">
              <Wallet size={19} />
              <div>
                <strong>Pague pelo Pix da casa</strong>
                <p>
                  Chave: {pix.data}. Depois de pagar, avise o setor de mensalidades para registrar.
                </p>
              </div>
            </div>
          ) : (
            <p className="prose-copy">
              Pix e cartão serão disponibilizados após a configuração dos pagamentos da casa.
            </p>
          )}
        </>
      )}
      {message && (
        <p role="status" className="prose-copy">
          {message}
        </p>
      )}
    </CeumoShell>
  );
}
