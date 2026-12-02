import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Phone, LogOut, ShieldCheck } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/ceumo-query";
import { normalizePhone } from "@/lib/ceumo-rules";
import { visibleAdminTools } from "@/lib/ceumo-admin";
export const Route = createFileRoute("/entrar")({
  head: () =>
    pageHead(
      "Minha conta",
      "Entre no CEUMO com seu telefone e código de confirmação. Seus dados são protegidos.",
    ),
  component: Login,
});
function Login() {
  const account = useAccount();
  const query = useQueryClient();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [medium, setMedium] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit() {
    setError("");
    const normalized = normalizePhone(phone);
    if (!normalized) {
      setError("Informe um telefone com DDD válido.");
      return;
    }
    setBusy(true);
    try {
      const result = sent
        ? await supabase.auth.verifyOtp({ phone: normalized, token: code, type: "sms" })
        : await supabase.auth.signInWithOtp({ phone: normalized });
      if (result.error) {
        setError(
          sent
            ? "Código inválido ou expirado. Confira e tente novamente."
            : "O envio de SMS ainda não está disponível. A casa precisa configurar o serviço de mensagens.",
        );
        return;
      }
      setSent(true);
    } finally {
      setBusy(false);
    }
  }
  async function register() {
    setBusy(true);
    setError("");
    const { error: err } = await supabase.rpc("register_profile", {
      p_nome: name,
      p_medium: medium,
      p_aceite: consent,
    });
    setBusy(false);
    if (err) {
      setError("Informe seu nome e aceite o aviso de privacidade.");
      return;
    }
    void query.invalidateQueries({ queryKey: ["ceumo-account"] });
  }
  return (
    <CeumoShell title="Minha conta">
      {!account.ready || account.loading ? (
        <p className="prose-copy">Carregando sua conta…</p>
      ) : account.user && account.profile ? (
        <>
          <div className="content-panel">
            <h2>Olá, {account.profile.nome}.</h2>
            <p className="prose-copy">
              {account.profile.status === "aguardando"
                ? "Seu cadastro aguarda a aprovação da casa e a confirmação da primeira gira."
                : account.profile.status === "ativo"
                  ? "Médium da casa"
                  : "Consulente"}
            </p>
            <p className="prose-copy">{account.profile.telefone}</p>
          </div>
          {account.profile.status === "ativo" && (
            <div className="form-stack mt-5">
              {visibleAdminTools(account.has).length > 0 && (
                <Button asChild>
                  <Link to="/admin">Administração da casa</Link>
                </Button>
              )}
              <Button asChild variant="outline">
                <Link to="/medium">Minha ficha</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/mensalidade">Minha mensalidade</Link>
              </Button>
            </div>
          )}
          <Button variant="outline" className="w-full mt-5" onClick={() => supabase.auth.signOut()}>
            <LogOut />
            Sair da conta
          </Button>
        </>
      ) : account.user ? (
        <section className="content-panel">
          <h2>Vamos nos conhecer</h2>
          <div className="form-stack">
            <label>
              Seu nome
              <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </label>
            <label className="flex-row items-center">
              <input
                type="checkbox"
                checked={medium}
                onChange={(e) => setMedium(e.target.checked)}
              />
              Sou médium da casa
            </label>
            <p className="prose-copy">
              Usamos seu nome e telefone para seu atendimento e a organização da casa. Não
              compartilhamos dados religiosos. Você pode solicitar a exclusão da sua conta.
            </p>
            <label className="flex-row items-start">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <span>
                Li e aceito o{" "}
                <Link to="/privacidade" className="underline">
                  aviso de privacidade
                </Link>
                .
              </span>
            </label>
            <Button disabled={busy || !consent || name.trim().length < 2} onClick={register}>
              Concluir cadastro
            </Button>
          </div>
        </section>
      ) : (
        <>
          <div className="empty-state">
            <Phone size={30} />
            <h2>Entre com seu telefone</h2>
            <p>É bom ter você perto da nossa casa.</p>
          </div>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <label>
              Telefone com DDD
              <Input
                type="tel"
                placeholder="(11) 99999-9999"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                disabled={sent}
              />
            </label>
            {sent && (
              <label>
                Código recebido por SMS
                <Input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                />
              </label>
            )}
            <Button type="submit" disabled={busy || (sent && code.length !== 6)}>
              {busy ? "Aguarde…" : sent ? "Confirmar código" : "Receber código"}
            </Button>
            {sent && (
              <Button
                variant="ghost"
                type="button"
                onClick={() => {
                  setSent(false);
                  setCode("");
                }}
              >
                Usar outro número
              </Button>
            )}
          </form>
          <div className="notice">
            <ShieldCheck size={20} />
            <div>
              <strong>Seus dados, com cuidado</strong>
              <p>Você pode ver o calendário e as informações da casa sem entrar.</p>
            </div>
          </div>
        </>
      )}
      {error && (
        <p className="error-text mt-4" role="alert">
          {error}
        </p>
      )}
    </CeumoShell>
  );
}
