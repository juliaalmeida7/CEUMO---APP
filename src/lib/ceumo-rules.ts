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
export const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const dateLabel = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
