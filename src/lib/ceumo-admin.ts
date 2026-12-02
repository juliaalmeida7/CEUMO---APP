/** Ferramentas internas da casa e a atribuição que libera cada uma. */
export const adminTools = [
  {
    to: "/admin/atribuicoes",
    title: "Atribuições",
    description: "Quem cuida de cada setor",
    permission: "acesso_total",
  },
  {
    to: "/admin/configuracoes",
    title: "Configurações",
    description: "WhatsApp e Pix da casa",
    permission: "acesso_total",
  },
  {
    to: "/avisos",
    title: "Avisos",
    description: "Recados para a comunidade",
    permission: "acesso_total",
  },
  {
    to: "/admin/escala",
    title: "Escala",
    description: "Médiuns nas obrigações",
    permission: "setor_camb_escala",
  },
  {
    to: "/calendario",
    title: "Calendário",
    description: "Sessões e encontros",
    permission: "acesso_total",
  },
  {
    to: "/medium",
    title: "Médiuns",
    description: "Aprovações e fichas",
    permission: "aprovar_medium",
  },
  {
    to: "/medium",
    title: "Fichas",
    description: "Dados dos médiuns",
    permission: "ficha_todos",
  },
  {
    to: "/mensalidade",
    title: "Mensalidades",
    description: "Cobranças e pagamentos",
    permission: "setor_mensalidade",
  },
  {
    to: "/cantina",
    title: "Cantina",
    description: "Cardápio e pedidos",
    permission: "setor_cantina",
  },
  {
    to: "/informacoes",
    title: "Informações",
    description: "História e orientações",
    permission: "setor_info",
  },
  {
    to: "/admin/auditoria",
    title: "Registro de ações",
    description: "Histórico de alterações",
    permission: "acesso_total",
  },
] as const;

/** Ferramentas visíveis para quem tem as atribuições, sem repetir o mesmo destino. */
export function visibleAdminTools(has: (key: string) => boolean) {
  const seen = new Set<string>();
  return adminTools.filter((tool) => {
    if (!has(tool.permission) || seen.has(tool.to)) return false;
    seen.add(tool.to);
    return true;
  });
}
