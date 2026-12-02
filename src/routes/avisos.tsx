import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bell, Pencil, Trash2 } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { publicDataOptions, pageHead } from "@/lib/ceumo-query";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/avisos")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicDataOptions),
  head: () => pageHead("Avisos", "Recados e comunicados da casa CEUMO para a comunidade."),
  component: Notices,
});
type Notice = {
  id: string;
  titulo: string;
  corpo: string;
  escopo?: string;
  publicado_em?: string | null;
};
function Notices() {
  const { data } = useSuspenseQuery(publicDataOptions);
  const account = useAccount();
  const query = useQueryClient();
  const admin = account.has("acesso_total");
  const [id, setId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [scope, setScope] = useState("todos");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const members = useQuery({
    queryKey: ["ceumo-notices", account.user?.id],
    enabled: !!account.user,
    queryFn: async () => {
      const res = await supabase
        .from("avisos")
        .select("id,titulo,corpo,escopo,publicado_em")
        .order("publicado_em", { ascending: false });
      if (res.error) throw res.error;
      return res.data;
    },
  });
  const notices: Notice[] = members.data ?? data.notices;
  function edit(n?: Notice) {
    setId(n?.id ?? "");
    setTitle(n?.titulo ?? "");
    setBody(n?.corpo ?? "");
    setScope(n?.escopo ?? "todos");
    setMessage("");
  }
  function refresh() {
    void query.invalidateQueries({ queryKey: ["ceumo-notices"] });
    void query.invalidateQueries({ queryKey: ["ceumo-public"] });
  }
  async function save() {
    if (title.trim().length < 2 || body.trim().length < 2) {
      setMessage("Preencha o título e o texto do aviso.");
      return;
    }
    setBusy(true);
    const values = { titulo: title.trim(), corpo: body.trim(), escopo: scope };
    const res = id
      ? await supabase.from("avisos").update(values).eq("id", id)
      : await supabase.from("avisos").insert({
          ...values,
          publicado_por: account.user?.id ?? null,
          publicado_em: new Date().toISOString(),
        });
    setBusy(false);
    if (res.error) {
      setMessage("Não foi possível salvar o aviso.");
      return;
    }
    setMessage(id ? "Aviso atualizado." : "Aviso publicado.");
    edit();
    refresh();
  }
  async function remove(notice: Notice) {
    if (!window.confirm(`Apagar o aviso “${notice.titulo}”?`)) return;
    const { error } = await supabase.from("avisos").delete().eq("id", notice.id);
    setMessage(error ? "Não foi possível apagar o aviso." : "Aviso apagado.");
    if (id === notice.id) edit();
    refresh();
  }
  return (
    <CeumoShell title="Avisos">
      <p className="prose-copy -mt-3">Recados da nossa casa para você.</p>
      <div className="event-list mt-5">
        {notices.length ? (
          notices.map((n) => (
            <article key={n.id} className="content-panel mt-0">
              <div className="flex items-start gap-3">
                <span className="module-icon mb-0 shrink-0">
                  <Bell size={19} />
                </span>
                <div className="flex-1 min-w-0">
                  <h2 className="mb-1">{n.titulo}</h2>
                  {n.publicado_em && (
                    <span className="eyebrow">
                      {new Date(n.publicado_em).toLocaleDateString("pt-BR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  )}
                  {n.escopo === "medium" && <span className="pill ml-2">Somente médiuns</span>}
                  <p className="prose-copy mt-2">{n.corpo}</p>
                </div>
              </div>
              {admin && (
                <div className="flex flex-wrap gap-2 mt-3">
                  <Button variant="outline" onClick={() => edit(n)}>
                    <Pencil />
                    Editar
                  </Button>
                  <Button variant="ghost" onClick={() => remove(n)}>
                    <Trash2 />
                    Apagar
                  </Button>
                </div>
              )}
            </article>
          ))
        ) : (
          <div className="empty-state">
            <Bell size={30} />
            <h2>Nenhum aviso no momento</h2>
            <p>Quando a casa tiver um recado, ele aparece aqui.</p>
          </div>
        )}
      </div>
      {admin && (
        <section className="content-panel">
          <h2>{id ? "Editar aviso" : "Novo aviso"}</h2>
          <div className="form-stack">
            <label>
              Título
              <Input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label>
              Texto
              <textarea
                className="rounded-md border border-input bg-background p-3 min-h-32"
                value={body}
                maxLength={2000}
                onChange={(e) => setBody(e.target.value)}
              />
            </label>
            <label>
              Quem pode ver
              <select
                className="min-h-11 rounded-md border bg-background px-3"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
              >
                <option value="todos">Toda a comunidade</option>
                <option value="medium">Somente médiuns da casa</option>
              </select>
            </label>
            <Button disabled={busy} onClick={save}>
              {id ? "Salvar alterações" : "Publicar aviso"}
            </Button>
            {id && (
              <Button variant="ghost" onClick={() => edit()}>
                Cancelar edição
              </Button>
            )}
          </div>
        </section>
      )}
      {message && (
        <p role="status" className="prose-copy mt-4">
          {message}
        </p>
      )}
    </CeumoShell>
  );
}
