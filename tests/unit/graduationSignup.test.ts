import { describe, expect, it } from "vitest";
import { safeNext } from "@/modules/auth/safeNext";
import { contactLink, organizerRows, parseCurrentSignup, parsePreviousSignup, signupOutcome, signupWindow } from "@/modules/graduation/signup";
import { eventLine } from "@/modules/graduation/signupText";

describe("situação da inscrição", () => {
  it("quem concluiu o Voz entra confirmado; qualquer falta deixa pendente e diz o que é", () => {
    expect(signupOutcome({ hasVoz: true, attendanceOk: true, examOk: true })).toEqual({ status: "confirmada", pendencies: [] });
    expect(signupOutcome({ hasVoz: true, attendanceOk: true, examOk: false })).toEqual({ status: "pendente", pendencies: ["avaliacao"] });
    expect(signupOutcome({ hasVoz: true, attendanceOk: false, examOk: false })).toEqual({ status: "pendente", pendencies: ["frequencia", "avaliacao"] });
    expect(signupOutcome({ hasVoz: false, attendanceOk: false, examOk: false })).toEqual({ status: "pendente", pendencies: ["sem_voz"] });
  });

  it("janela: aberta só com inscrições ligadas e dentro do prazo", () => {
    const edition = { signupsOpen: true, deadline: "2026-12-04T23:59:59-03:00" };
    expect(signupWindow(edition, new Date("2026-12-04T22:00:00-03:00"))).toBe("aberta");
    expect(signupWindow(edition, new Date("2026-12-05T00:00:01-03:00"))).toBe("encerrada");
    expect(signupWindow({ ...edition, signupsOpen: false }, new Date("2026-12-01T00:00:00Z"))).toBe("indisponivel");
    expect(signupWindow(null, new Date())).toBe("indisponivel");
  });
});

describe("validação do que a pessoa digita", () => {
  const previous = { participation: "cerimonia", fullName: "  Maria   da Silva ", cpf: "529.982.247-25", phone: "(62) 99999-0000", vozWhen: "2026.1", essenciaWhen: "2025.1", caminhoWhen: "2025.2", note: "" };

  it("inscrição de semestre anterior: normaliza nome, CPF e WhatsApp", () => {
    const r = parsePreviousSignup(previous);
    expect(r.ok && r.data).toMatchObject({ fullName: "Maria da Silva", cpf: "52998224725", phone: "62999990000", note: null });
  });

  it("exige nome completo, CPF válido, WhatsApp e quando cursou cada módulo", () => {
    const r = parsePreviousSignup({ ...previous, fullName: "Maria", cpf: "111.111.111-11", phone: "99999", vozWhen: "", essenciaWhen: "", caminhoWhen: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["caminhoWhen", "cpf", "essenciaWhen", "fullName", "phone", "vozWhen"]);
  });

  it("aluno logado não digita CPF, mas informa quando fez Essência e Caminho", () => {
    expect(parseCurrentSignup({ participation: "so_certificado", fullName: "João Souza", phone: "62999990000", essenciaWhen: "2025", caminhoWhen: "2026", note: "" }).ok).toBe(true);
    expect(parseCurrentSignup({ participation: "so_certificado", fullName: "João Souza", phone: "62999990000", essenciaWhen: "", caminhoWhen: "", note: "" }).ok).toBe(false);
  });
});

describe("links e textos", () => {
  it("o destino depois do login é uma lista fechada: nada de redirecionar para fora", () => {
    expect(safeNext("/formatura")).toBe("/formatura");
    const exam = "/avaliacoes/7f180c4b-37f4-45bb-93e6-70aa72f1d2ce";
    expect(safeNext(exam)).toBe(exam);
    for (const bad of [`${exam}/prova`, `${exam}?x=1`, "/avaliacoes/abc", `https://malicioso.example${exam}`]) expect(safeNext(bad)).toBeNull();
    for (const bad of ["https://malicioso.example", "//malicioso.example", "/coordenacao", "/formatura/../x", "", null, undefined]) expect(safeNext(bad)).toBeNull();
  });

  it("WhatsApp da pessoa responsável, com e sem código do país", () => {
    expect(contactLink("62981509393", "Olá!")).toBe("https://wa.me/5562981509393?text=Ol%C3%A1!");
    expect(contactLink("5562981509393", "a b")).toBe("https://wa.me/5562981509393?text=a%20b");
  });

  it("linha do evento sem inventar data", () => {
    expect(eventLine({ eventDate: "2026-12-06", eventTime: "18:00", locationName: null })).toBe("Domingo, 06 de dezembro de 2026, no culto das 18h.");
    expect(eventLine({ eventDate: null, eventTime: null, locationName: null })).toBe("Data da cerimônia a confirmar.");
  });
});

describe("lista da organização do evento", () => {
  it("mostra só nome e se está confirmado, em ordem, sem os não aprovados e sem dados pessoais", () => {
    const rows = organizerRows([
      { full_name: "Zeca Lima", status: "confirmada", phone: "62999990000" } as never,
      { full_name: "Ana Souza", status: "pendente" },
      { full_name: "Bia Rocha", status: "recusada" },
    ]);
    expect(rows).toEqual([
      { name: "Ana Souza", confirmed: false, attending: true },
      { name: "Zeca Lima", confirmed: true, attending: true },
    ]);
  });
});

describe("participação: cerimônia ou apenas certificado", () => {
  const base = { fullName: "João Souza", phone: "62999990000", essenciaWhen: "2025", caminhoWhen: "2026", note: "" };

  it("a escolha é obrigatória e só aceita as duas opções", () => {
    for (const participation of ["", "talvez"]) {
      const r = parseCurrentSignup({ ...base, participation });
      expect(r.ok === false && r.errors.participation).toBeTruthy();
    }
    expect(parseCurrentSignup({ ...base, participation: "cerimonia" }).ok).toBe(true);
    expect(parseCurrentSignup({ ...base, participation: "so_certificado" }).ok).toBe(true);
  });

  it("quem quer só o certificado aparece à parte para a organização", () => {
    expect(organizerRows([{ full_name: "Ana Souza", status: "confirmada", participation: "so_certificado" }])).toEqual([
      { name: "Ana Souza", confirmed: true, attending: false },
    ]);
  });
});
