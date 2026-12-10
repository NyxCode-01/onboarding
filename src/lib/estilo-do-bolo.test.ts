import { describe, expect, it } from "vitest";

import { ESTILOS } from "@/lib/community";
import { ESTILOS_DO_BOLO, estiloDoBolo } from "@/lib/estilo-do-bolo";

describe("estilo do bolo", () => {
  it("tem um bolo para cada estilo do card do mural", () => {
    expect([...ESTILOS_DO_BOLO].sort()).toEqual([...ESTILOS].sort());
  });

  it("estilo desconhecido ou vazio vira o bolo clássico", () => {
    expect(estiloDoBolo("lofi")).toBe("lofi");
    expect(estiloDoBolo("neon")).toBeUndefined();
    expect(estiloDoBolo(undefined)).toBeUndefined();
  });
});
