import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { Button } from "@/components/ui/button";
import { publicDataOptions, pageHead } from "@/lib/ceumo-query";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/informacoes")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicDataOptions),
  head: () =>
    pageHead(
      "Sobre o CEUMO",
      "Conheça a casa, sua história e as orientações para visitar o CEUMO.",
    ),
  component: Information,
});
function Information() {
  const { data } = useSuspenseQuery(publicDataOptions);
  const account = useAccount();
  const query = useQueryClient();
  const [edit, setEdit] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  async function save(key: string) {
    const { error } = await supabase
      .from("informacoes")
      .update({ corpo_md: text })
      .eq("chave", key);
    if (error) {
      setStatus("Não foi possível salvar.");
      return;
    }
    setEdit(null);
    setStatus("Texto atualizado.");
    void query.invalidateQueries({ queryKey: ["ceumo-public"] });
  }
  return (
    <CeumoShell title="Sobre o CEUMO">
      <p className="prose-copy -mt-3">Uma casa de fé, respeito e caridade.</p>
      {data.info.map((item) => (
        <section className="content-panel" key={item.chave}>
          <h2>{item.titulo}</h2>
          {edit === item.chave ? (
            <div className="form-stack">
              <label>
                Texto
                <textarea
                  className="rounded-md border border-input bg-background p-3 min-h-40"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </label>
              <Button onClick={() => save(item.chave)}>Salvar texto</Button>
              <Button variant="ghost" onClick={() => setEdit(null)}>
                Cancelar
              </Button>
            </div>
          ) : (
            <>
              <p className="prose-copy">{item.corpo_md}</p>
              {account.has("setor_info") && (
                <Button
                  variant="link"
                  onClick={() => {
                    setEdit(item.chave);
                    setText(item.corpo_md);
                  }}
                >
                  Editar
                </Button>
              )}
            </>
          )}
        </section>
      ))}
      {status && (
        <p role="status" className="prose-copy">
          {status}
        </p>
      )}
      <div className="notice">
        <div>
          <strong>Sua privacidade importa</strong>
          <p>
            Seus dados são usados somente para seu atendimento e a organização da casa. Não
            compartilhamos informações religiosas. Você pode solicitar a exclusão da sua conta.
          </p>
          <Link to="/privacidade" className="eyebrow underline mt-2 inline-block">
            Ler o aviso de privacidade
          </Link>
        </div>
      </div>
    </CeumoShell>
  );
}
