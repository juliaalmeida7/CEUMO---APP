import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ShieldCheck, MessageCircle, Clock3 } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/ceumo-query";
import { whatsappDigits } from "@/lib/ceumo-rules";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/admin/configuracoes")({
  head: () => pageHead("Configurações", "WhatsApp de atendimento e chave Pix da casa CEUMO."),
  component: Settings,
});
function Settings() {
  const account = useAccount();
  const query = useQueryClient();
  const allowed = account.has("acesso_total");
  const [phone, setPhone] = useState("");
  const [text, setText] = useState("");
  const [pix, setPix] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const settings = useQuery({
    queryKey: ["ceumo-settings"],
    enabled: allowed,
    queryFn: async () => {
      const res = await supabase.from("configuracoes").select("chave,valor");
      if (res.error) throw res.error;
      return Object.fromEntries(res.data.map((c) => [c.chave, c.valor])) as Record<
        string,
        string | undefined
      >;
    },
  });
  useEffect(() => {
    if (!settings.data) return;
    setPhone(settings.data["whatsapp_numero"] ?? "");
    setText(settings.data["whatsapp_mensagem"] ?? "");
    setPix(settings.data["pix_chave"] ?? "");
  }, [settings.data]);
  async function save() {
    setMessage("");
    const digits = phone.trim() ? whatsappDigits(phone) : "";
    if (digits === null) {
      setMessage("Informe o WhatsApp com DDD, por exemplo (22) 99765-8242.");
      return;
    }
    setBusy(true);
    const rows = [
      { chave: "whatsapp_numero", valor: digits },
      {
        chave: "whatsapp_mensagem",
        valor: text.trim() || "Olá! Gostaria de marcar uma consulta no CEUMO.",
      },
      { chave: "pix_chave", valor: pix.trim() },
    ];
    const keep = rows.filter((r) => r.valor);
    const clear = rows.filter((r) => !r.valor).map((r) => r.chave);
    const saved = await supabase.from("configuracoes").upsert(keep, { onConflict: "chave" });
    const cleared = clear.length
      ? await supabase.from("configuracoes").delete().in("chave", clear)
      : { error: null };
    setBusy(false);
    setMessage(
      saved.error || cleared.error
        ? "Não foi possível salvar as configurações."
        : "Configurações salvas.",
    );
    void query.invalidateQueries({ queryKey: ["ceumo-settings"] });
    void query.invalidateQueries({ queryKey: ["ceumo-public"] });
  }
  const preview = whatsappDigits(phone);
  return (
    <CeumoShell title="Configurações" back="/admin">
      {!allowed ? (
        <div className="empty-state">
          <ShieldCheck />
          <h2>Acesso reservado</h2>
          <p>Somente as responsáveis com acesso total podem mudar as configurações da casa.</p>
        </div>
      ) : (
        <>
          <p className="prose-copy -mt-3">Dados usados nas páginas públicas do app.</p>
          <section className="content-panel">
            <h2>Atendimento pelo WhatsApp</h2>
            <div className="form-stack">
              <label>
                Número com DDD
                <Input
                  type="tel"
                  placeholder="(22) 99999-9999"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
              <label>
                Mensagem inicial
                <textarea
                  className="rounded-md border border-input bg-background p-3 min-h-24"
                  value={text}
                  maxLength={300}
                  onChange={(e) => setText(e.target.value)}
                />
              </label>
              {preview && (
                <a
                  className="eyebrow inline-flex items-center gap-2"
                  href={`https://wa.me/${preview}?text=${encodeURIComponent(text)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={14} />
                  Testar o link do WhatsApp
                </a>
              )}
            </div>
          </section>
          <section className="content-panel">
            <h2>Pix da casa</h2>
            <div className="form-stack">
              <label>
                Chave Pix
                <Input
                  placeholder="CNPJ, e-mail, telefone ou chave aleatória"
                  value={pix}
                  maxLength={140}
                  onChange={(e) => setPix(e.target.value)}
                />
              </label>
              <p className="prose-copy">
                Com a chave preenchida, a cantina passa a aceitar pedidos com Pix antecipado e a
                chave aparece na mensalidade. A confirmação do pagamento continua sendo feita pelo
                setor responsável.
              </p>
            </div>
          </section>
          <div className="notice">
            <Clock3 size={19} />
            <div>
              <strong>Prazo da cantina: 2 horas antes da sessão</strong>
              <p>Esse prazo é garantido pelo banco de dados e não muda por aqui.</p>
            </div>
          </div>
          <Button className="w-full mt-6" disabled={busy || settings.isLoading} onClick={save}>
            Salvar configurações
          </Button>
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
