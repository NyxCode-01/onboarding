import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  MEDOS,
  carimbosDo,
  diasNaComunidade,
  numeroDoMembro,
  porcentagensDosMedos,
  pulsoDa,
  quemPodeAjudar,
  saudacao,
  textoDeTempo,
  turmaDo,
} from "./cantinho";
import type { Member } from "./community";

function membro(github: string, extra: Partial<Member> = {}): Member {
  return {
    github,
    nome: github,
    avatar: "/avatares/feminino/01.svg",
    periodo: "1º",
    areas: ["Front-end"],
    frase: "",
    entrouEm: "2026-11-10",
    ...extra,
  };
}

const HOJE = new Date(2026, 11, 4); // 4 de dezembro de 2026

describe("Meu cantinho", () => {
  it("conta os dias na comunidade e escreve de um jeito humano", () => {
    expect(diasNaComunidade("2026-11-10", HOJE)).toBe(24);
    expect(diasNaComunidade("2026-12-04", HOJE)).toBe(0);
    expect(textoDeTempo(0)).toBe("chegou hoje");
    expect(textoDeTempo(24)).toBe("há 24 dias na mesa");
    expect(textoDeTempo(65)).toBe("há 2 meses na mesa");
  });

  it("cumprimenta conforme a hora", () => {
    expect(saudacao(8)).toBe("Bom dia");
    expect(saudacao(14)).toBe("Boa tarde");
    expect(saudacao(23)).toBe("Boa noite");
    expect(saudacao(3)).toBe("Boa noite");
  });

  it("numera o passaporte pela ordem de chegada", () => {
    const a = membro("ana", { entrouEm: "2026-11-01" });
    const b = membro("bia", { entrouEm: "2026-11-05" });
    const c = membro("caio", { entrouEm: "2026-11-03" });
    expect(numeroDoMembro(b, [a, b, c])).toBe(3);
    expect(numeroDoMembro(c, [a, b, c])).toBe(2);
  });

  it("dá carimbos só pelo que dá para conferir", () => {
    const eu = membro("eu", { estilo: "lofi", areas: ["Front-end", "Back-end", "Mobile"] });
    const carimbos = carimbosDo(eu, [eu], {
      escolheuMissao: false,
      contouMedos: true,
      hoje: HOJE,
    });
    const ganhos = carimbos.filter((c) => c.ganhou).map((c) => c.id);
    expect(ganhos).toEqual(["mesa", "pioneiro", "voto", "coragem", "curioso"]);
    expect(carimbos.find((c) => c.id === "mes")?.comoConseguir).toContain("faltam 6");
  });

  it("monta a turma por área (mais áreas em comum primeiro), período e chegada", () => {
    const eu = membro("eu", { areas: ["Front-end", "Back-end"], periodo: "2º" });
    const duas = membro("duas", { areas: ["Back-end", "Front-end"] });
    const uma = membro("uma", { areas: ["Back-end"], periodo: "2º" });
    const nada = membro("nada", { areas: ["Mobile"], entrouEm: "2026-12-01" });
    const todos = [eu, duas, uma, nada];
    expect(turmaDo(eu, todos, "area", HOJE).map((m) => m.github)).toEqual(["duas", "uma"]);
    expect(turmaDo(eu, todos, "periodo", HOJE).map((m) => m.github)).toEqual(["uma"]);
    expect(turmaDo(eu, todos, "chegaram", HOJE).map((m) => m.github)).toEqual(["nada"]);
  });

  it("junta quem quer aprender com quem pode ajudar", () => {
    const eu = membro("eu", { aprendendo: ["Git e GitHub", "Inglês"] });
    const ajuda = membro("ajuda", { ajudo: ["Git e GitHub"] });
    expect(quemPodeAjudar(eu, [eu, ajuda])).toEqual([{ tema: "Git e GitHub", pessoas: [ajuda] }]);
  });

  it("resume a comunidade e os votos do projeto", () => {
    const pulso = pulsoDa(
      [membro("a", { estilo: "lofi" }), membro("b", { estilo: "lofi" }), membro("c")],
      HOJE,
    );
    expect(pulso.total).toBe(3);
    expect(pulso.totalVotos).toBe(2);
    expect(pulso.votos[0]).toEqual({ estilo: "lofi", votos: 2 });
  });

  it("calcula a porcentagem de cada medo sobre quem respondeu", () => {
    const lista = porcentagensDosMedos({ total: 4, medos: { ia: 3, ingles: 1 } });
    expect(lista[0]).toMatchObject({ id: "ia", porcentagem: 75 });
    expect(lista.find((m) => m.id === "errar")?.porcentagem).toBe(0);
  });

  it("usa no site os mesmos medos que o banco aceita", () => {
    const sql = readFileSync(
      resolve(__dirname, "../../supabase/migrations/0005_medos.sql"),
      "utf8",
    );
    const lista = /array\[([^\]]+)\]::text\[\]/.exec(sql)?.[1] ?? "";
    const doBanco = lista.split(",").map((s) => s.trim().replace(/'/g, ""));
    expect(doBanco).toEqual(MEDOS.map((m) => m.id));
  });
});
