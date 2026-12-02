export function canOrder(start: string | null, open: boolean, now: number = Date.now()) {
  return (
    open &&
    start !== null &&
    Number.isFinite(Date.parse(start)) &&
    Date.parse(start) - now >= 2 * 60 * 60 * 1000
  );
}
export function consultationWednesday(date: Date) {
  return date.getDay() === 3 && Math.ceil(date.getDate() / 7) <= 3;
}
export function canAccessMedium(status: string, approved: string | null, firstGira: string | null) {
  return status === "ativo" && approved !== null && firstGira !== null;
}
export function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");
  const national = digits.startsWith("55") && digits.length >= 12 ? digits.slice(2) : digits;
  return /^\d{10,11}$/.test(national) ? `+55${national}` : null;
}
/** Data de hoje (AAAA-MM-DD) no fuso da casa, para comparar com as datas dos eventos. */
export function todayISO(now: Date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
/** Número do WhatsApp só com dígitos e DDI (ex.: 5522997658242), ou null se inválido. */
export function whatsappDigits(value: string) {
  return normalizePhone(value)?.slice(1) ?? null;
}
export const eventTypeLabels: Record<string, string> = {
  sessao_caridade: "Sessão de caridade",
  sessao_desenvolvimento: "Sessão de desenvolvimento",
  festa: "Festa",
  homenagem: "Homenagem",
  mutirao: "Mutirão",
  folga: "Folga",
  recesso: "Recesso",
  obrigacao: "Obrigação",
};
export const permissionLabels: Record<string, string> = {
  acesso_total: "Acesso total",
  aprovar_medium: "Aprovar médiuns",
  ficha_todos: "Fichas dos médiuns",
  marcar_cambono: "Marcar cambono",
  ver_custos: "Ver custos",
  setor_info: "Informações e história",
  setor_reunioes: "Reuniões",
  setor_mensalidade: "Mensalidades",
  setor_cantina: "Cantina",
  setor_doacoes: "Doações",
  setor_lojinha: "Lojinha",
  setor_bazar: "Bazar",
  setor_festas: "Festas",
  setor_faxinas: "Faxinas",
  setor_lavanderia: "Lavanderia",
  setor_cozinha: "Cozinha",
  setor_limpezas: "Limpezas",
  setor_camb_escala: "Escala dos cambonos",
  setor_camb_geral: "Cambonos (geral)",
  setor_camb_mae: "Cambono da mãe",
};
/** Descrição legível de uma linha da auditoria. */
export function auditLabel(action: string) {
  if (action === "aprovar") return "Aprovou a entrada de um médium";
  if (action === "primeira_gira") return "Confirmou a primeira gira";
  const [verb, key] = action.split(":");
  const label = (key && permissionLabels[key]) || key || "";
  if (verb === "conceder") return `Concedeu a atribuição “${label}”`;
  if (verb === "retirar") return `Retirou a atribuição “${label}”`;
  return action;
}
export const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const dateLabel = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
