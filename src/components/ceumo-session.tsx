import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
const SessionContext = createContext<{ user: User | null; ready: boolean }>({
  user: null,
  ready: false,
});
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      setUser(session?.user ?? null);
      setReady(true);
      if (event === "SIGNED_OUT") queryClient.removeQueries({ queryKey: ["ceumo-account"] });
      else void queryClient.invalidateQueries({ queryKey: ["ceumo-account"] });
      void router.invalidate();
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient, router]);
  return <SessionContext.Provider value={{ user, ready }}>{children}</SessionContext.Provider>;
}
export function useAccount() {
  const session = useContext(SessionContext);
  const result = useQuery({
    queryKey: ["ceumo-account", session.user?.id],
    enabled: !!session.user,
    queryFn: async () => {
      if (!session.user) return null;
      const [profile, permissions] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", session.user.id).maybeSingle(),
        supabase.from("atribuicoes").select("chave").eq("user_id", session.user.id),
      ]);
      if (profile.error || permissions.error)
        throw new Error("Não foi possível carregar sua conta.");
      return { profile: profile.data, permissions: permissions.data?.map((p) => p.chave) ?? [] };
    },
  });
  const profile = result.data?.profile;
  const has = (key: string): boolean =>
    profile?.status === "ativo" &&
    !!(result.data?.permissions.includes(key) || result.data?.permissions.includes("acesso_total"));
  return { ...session, profile, has, loading: result.isLoading, error: result.error };
}
