import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export const getPublicData = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("A conexão da casa não está disponível.");
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const [events, notices, info, menu, config] = await Promise.all([
    client
      .from("eventos")
      .select("id,data,hora_inicio,tipo,titulo,descricao,com_consulta,cantina_aberta")
      .eq("restrito", false)
      .order("data"),
    client
      .from("avisos")
      .select("id,titulo,corpo")
      .eq("escopo", "todos")
      .order("publicado_em", { ascending: false }),
    client.from("informacoes").select("chave,titulo,corpo_md"),
    client.from("cantina_itens").select("id,nome,preco,exemplo").eq("ativo", true).order("ordem"),
    client.from("configuracoes").select("chave,valor"),
  ]);
  for (const result of [events, notices, info, menu, config])
    if (result.error) throw new Error("Não foi possível carregar os dados da casa.");
  return {
    events: events.data ?? [],
    notices: notices.data ?? [],
    info: info.data ?? [],
    menu: menu.data ?? [],
    config: config.data ?? [],
  };
});
