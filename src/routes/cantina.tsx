import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Coffee, Plus, Minus, Clock3 } from "lucide-react";
import { CeumoShell } from "@/components/ceumo-shell";
import { useAccount } from "@/components/ceumo-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { publicDataOptions, pageHead } from "@/lib/ceumo-query";
import { money, canOrder, todayISO } from "@/lib/ceumo-rules";
import { supabase } from "@/integrations/supabase/client";
import { MenuEditor } from "@/components/ceumo-menu-editor";
export const Route = createFileRoute("/cantina")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicDataOptions),
  head: () =>
    pageHead(
      "Cantina",
      "Cardápio e pedidos de lanche para as sessões do CEUMO. Pedidos até duas horas antes da sessão.",
    ),
  component: Cantina,
});
const orderStatus: Record<string, string> = {
  recebido: "Recebido",
  preparando: "Preparando",
  entregue: "Entregue",
  cancelado: "Cancelado",
};
function Cantina() {
  const { data } = useSuspenseQuery(publicDataOptions);
  const account = useAccount();
  const query = useQueryClient();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("menu");
  const [method, setMethod] = useState<"pagar_retirada" | "pix_antecipado">("pagar_retirada");
  const pix = data.config.find((c) => c.chave === "pix_chave")?.valor ?? "";
  const next = data.events.find((e) => e.cantina_aberta && e.data >= todayISO());
  const start = next?.hora_inicio ? `${next.data}T${next.hora_inicio}-03:00` : null;
  const open = canOrder(start, !!next?.cantina_aberta);
  const total = data.menu.reduce((s, i) => s + i.preco * (quantities[i.id] ?? 0), 0);
  const orders = useQuery({
    queryKey: ["ceumo-orders", account.user?.id, next?.id],
    enabled: !!account.user,
    queryFn: async () => {
      let req = supabase
        .from("cantina_pedidos")
        .select("*,cantina_pedido_itens(qtd,preco_unit,cantina_itens(nome))")
        .order("created_at", { ascending: false });
      if (!account.has("setor_cantina") && account.user) req = req.eq("user_id", account.user.id);
      if (next) req = req.eq("evento_id", next.id);
      const res = await req;
      if (res.error) throw res.error;
      return res.data;
    },
  });
  useEffect(() => {
    if (!account.user || !next) return;
    const channel = supabase
      .channel(`cantina-${next.id}-${account.user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "cantina_pedidos",
          filter: `evento_id=eq.${next.id}`,
        },
        () => {
          void query.invalidateQueries({ queryKey: ["ceumo-orders"] });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "cantina_pedidos",
          filter: `evento_id=eq.${next.id}`,
        },
        () => {
          void query.invalidateQueries({ queryKey: ["ceumo-orders"] });
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [account.user, next, query]);
  async function place() {
    if (!next) return;
    setBusy(true);
    setMessage("");
    const { error } = await supabase.rpc("place_cantina_order", {
      p_evento: next.id,
      p_nome: name || account.profile?.nome || "",
      p_metodo: pix ? method : "pagar_retirada",
      p_itens: Object.entries(quantities)
        .filter(([, q]) => q > 0)
        .map(([id, q]) => ({ item_id: id, qtd: q })),
    });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage(
      pix && method === "pix_antecipado"
        ? `Pedido recebido! Envie o Pix para a chave ${pix} e mostre o comprovante na retirada.`
        : "Pedido recebido! Você paga ao retirar.",
    );
    setQuantities({});
    void query.invalidateQueries({ queryKey: ["ceumo-orders"] });
  }
  async function updateStatus(id: string, values: { status?: string; pagamento_status?: string }) {
    const { error } = await supabase.from("cantina_pedidos").update(values).eq("id", id);
    setMessage(error ? "Não foi possível atualizar." : "Pedido atualizado.");
    void query.invalidateQueries({ queryKey: ["ceumo-orders"] });
  }
  return (
    <CeumoShell title="Cantina">
      <p className="prose-copy -mt-3">Um lanche com carinho, preparado pela casa.</p>
      <div className="notice">
        <Clock3 size={20} />
        <div>
          <strong>{open ? "Cantina aberta para pedidos" : "Cantina fechada para pedidos"}</strong>
          <p>
            {next
              ? "Pedidos até 2 horas antes da sessão."
              : "Não há sessão com cantina anunciada. Aguarde as próximas datas da casa."}
          </p>
        </div>
      </div>
      {account.user && (
        <div className="flex gap-2 mt-5">
          <Button variant={tab === "menu" ? "default" : "outline"} onClick={() => setTab("menu")}>
            Cardápio
          </Button>
          <Button
            variant={tab === "orders" ? "default" : "outline"}
            onClick={() => setTab("orders")}
          >
            {account.has("setor_cantina") ? "Pedidos recebidos" : "Meus pedidos"}
          </Button>
        </div>
      )}
      {tab === "menu" ? (
        <>
          <div className="section-head">
            <h2>Cardápio</h2>
            <span className="eyebrow">
              {data.menu.some((i) => i.exemplo) ? "Valores de exemplo" : "Cardápio da casa"}
            </span>
          </div>
          {data.menu.map((i) => (
            <div className="menu-item" key={i.id}>
              <span className="module-icon rose mb-0">
                <Coffee size={20} />
              </span>
              <div className="item-copy">
                <strong>{i.nome}</strong>
                <p>{money(i.preco)}</p>
              </div>
              <div className="stepper">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Diminuir ${i.nome}`}
                  disabled={!quantities[i.id]}
                  onClick={() =>
                    setQuantities((q) => ({ ...q, [i.id]: Math.max(0, (q[i.id] ?? 0) - 1) }))
                  }
                >
                  <Minus />
                </Button>
                <span>{quantities[i.id] ?? 0}</span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Adicionar ${i.nome}`}
                  disabled={(quantities[i.id] ?? 0) >= 20}
                  onClick={() => setQuantities((q) => ({ ...q, [i.id]: (q[i.id] ?? 0) + 1 }))}
                >
                  <Plus />
                </Button>
              </div>
            </div>
          ))}
          <div className="flex justify-between mt-6 font-semibold">
            <span>Total</span>
            <span>{money(total)}</span>
          </div>
          {account.user ? (
            <div className="form-stack mt-5">
              <label>
                Nome para retirada
                <Input
                  value={name}
                  placeholder={account.profile?.nome || "Seu nome"}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              {pix ? (
                <label>
                  Pagamento
                  <select
                    className="min-h-11 rounded-md border bg-background px-3"
                    value={method}
                    onChange={(e) =>
                      setMethod(
                        e.target.value === "pix_antecipado" ? "pix_antecipado" : "pagar_retirada",
                      )
                    }
                  >
                    <option value="pagar_retirada">Pagar ao retirar</option>
                    <option value="pix_antecipado">{`Pix antecipado (chave: ${pix})`}</option>
                  </select>
                </label>
              ) : (
                <p className="prose-copy">Pagamento ao retirar · Pix ainda não disponível.</p>
              )}
              <Button
                disabled={
                  busy ||
                  !open ||
                  total === 0 ||
                  data.menu.some((i) => i.exemplo && (quantities[i.id] ?? 0) > 0)
                }
                onClick={place}
              >
                Confirmar pedido
              </Button>
            </div>
          ) : (
            <Button asChild variant="outline" className="mt-5 w-full">
              <Link to="/entrar">Entrar para fazer um pedido</Link>
            </Button>
          )}
        </>
      ) : (
        <div className="mt-5 event-list">
          {orders.data?.length ? (
            orders.data.map((o) => (
              <article className="content-panel" key={o.id}>
                <h2>{o.nome_cliente}</h2>
                {o.cantina_pedido_itens.map((i, n) => (
                  <p className="prose-copy" key={n}>
                    {i.qtd} × {i.cantina_itens?.nome}
                  </p>
                ))}
                <p className="prose-copy">
                  {money(o.total)} · {orderStatus[o.status] ?? o.status} ·{" "}
                  {o.pagamento_status === "pago"
                    ? "Pago"
                    : o.forma_pagamento === "pix_antecipado"
                      ? "Pix a confirmar"
                      : "Paga na retirada"}
                </p>
                {account.has("setor_cantina") && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    <Button
                      variant="outline"
                      onClick={() => updateStatus(o.id, { status: "preparando" })}
                    >
                      Preparando
                    </Button>
                    <Button onClick={() => updateStatus(o.id, { status: "entregue" })}>
                      Entregue
                    </Button>
                    {o.pagamento_status !== "pago" && (
                      <Button
                        variant="outline"
                        onClick={() => updateStatus(o.id, { pagamento_status: "pago" })}
                      >
                        Pagamento recebido
                      </Button>
                    )}
                  </div>
                )}
              </article>
            ))
          ) : (
            <div className="empty-state">
              <Coffee size={28} />
              <p>Nenhum pedido por aqui ainda.</p>
            </div>
          )}
        </div>
      )}
      {account.has("setor_cantina") && <MenuEditor items={data.menu} />}{" "}
      {message && (
        <p role="status" className="prose-copy mt-4">
          {message}
        </p>
      )}
    </CeumoShell>
  );
}
