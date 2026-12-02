import { describe, expect, it } from "vitest";
import {
  canOrder,
  consultationWednesday,
  canAccessMedium,
  normalizePhone,
  todayISO,
  whatsappDigits,
  auditLabel,
} from "@/lib/ceumo-rules";
describe("Regras da casa CEUMO", () => {
  it("permite pedidos exatamente duas horas antes e bloqueia depois do prazo", () => {
    const now = Date.parse("2026-12-02T16:00:00-03:00");
    expect(canOrder("2026-12-02T18:00:00-03:00", true, now)).toBe(true);
    expect(canOrder("2026-12-02T17:59:59-03:00", true, now)).toBe(false);
  });
  it("bloqueia cantina fechada ou sem horário definido", () => {
    expect(canOrder("2026-12-02T18:00:00-03:00", false, 0)).toBe(false);
    expect(canOrder(null, true, 0)).toBe(false);
  });
  it("consulta nas três primeiras quartas e não na quarta quarta-feira", () => {
    for (const day of [2, 9, 16]) expect(consultationWednesday(new Date(2026, 8, day))).toBe(true);
    expect(consultationWednesday(new Date(2026, 8, 23))).toBe(false);
    expect(consultationWednesday(new Date(2026, 8, 30))).toBe(false);
    expect(consultationWednesday(new Date(2026, 8, 12))).toBe(false);
  });
  it("exige aprovação e primeira gira para liberar médium", () => {
    expect(canAccessMedium("ativo", "2026-11-01", "2026-11-04")).toBe(true);
    expect(canAccessMedium("aguardando", "2026-11-01", null)).toBe(false);
    expect(canAccessMedium("ativo", null, "2026-11-04")).toBe(false);
    expect(canAccessMedium("ativo", "2026-11-01", null)).toBe(false);
  });
  it("normaliza telefone brasileiro no formato E.164", () => {
    expect(normalizePhone("(11) 99999-9999")).toBe("+5511999999999");
    expect(normalizePhone("+55 11 99999-9999")).toBe("+5511999999999");
    expect(normalizePhone("123")).toBe(null);
  });
  it("usa o WhatsApp informado para o terreiro", () => {
    expect(normalizePhone("22 997658242")).toBe("+5522997658242");
  });
  it("encerra pedidos de caridade às 17h30 para sessão das 19h30", () => {
    expect(
      canOrder("2026-12-02T19:30:00-03:00", true, Date.parse("2026-12-02T17:30:00-03:00")),
    ).toBe(true);
    expect(
      canOrder("2026-12-02T19:30:00-03:00", true, Date.parse("2026-12-02T17:30:01-03:00")),
    ).toBe(false);
  });
  it("usa o fuso de São Paulo para a data de hoje", () => {
    expect(todayISO(new Date("2026-12-03T02:30:00Z"))).toBe("2026-12-02");
    expect(todayISO(new Date("2026-12-03T03:30:00Z"))).toBe("2026-12-03");
  });
  it("guarda o WhatsApp só com dígitos e DDI", () => {
    expect(whatsappDigits("(22) 99765-8242")).toBe("5522997658242");
    expect(whatsappDigits("abc")).toBe(null);
  });
  it("descreve as ações da auditoria", () => {
    expect(auditLabel("conceder:setor_cantina")).toBe("Concedeu a atribuição “Cantina”");
    expect(auditLabel("primeira_gira")).toBe("Confirmou a primeira gira");
  });
  it("encerra pedidos de desenvolvimento às 14h30 para sessão das 16h30", () => {
    expect(
      canOrder("2026-12-05T16:30:00-03:00", true, Date.parse("2026-12-05T14:30:00-03:00")),
    ).toBe(true);
    expect(
      canOrder("2026-12-05T16:30:00-03:00", true, Date.parse("2026-12-05T14:30:01-03:00")),
    ).toBe(false);
  });
});
