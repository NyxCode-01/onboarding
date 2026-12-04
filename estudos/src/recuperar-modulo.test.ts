import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registrarRecuperacaoDeModulo } from "./recuperar-modulo";

describe("recuperação de módulos após deploy", () => {
  let remover: () => void;
  const recarregar = vi.fn();
  const falhar = () => {
    const evento = new Event("vite:preloadError", { cancelable: true });
    window.dispatchEvent(evento);
    return evento;
  };

  beforeEach(() => {
    sessionStorage.clear();
    recarregar.mockClear();
    vi.spyOn(Date, "now").mockReturnValue(100_000);
    remover = registrarRecuperacaoDeModulo(window, recarregar);
  });

  afterEach(() => {
    remover();
    vi.restoreAllMocks();
  });

  it("recarrega na primeira falha e bloqueia um loop mesmo após reiniciar", () => {
    expect(falhar().defaultPrevented).toBe(true);
    expect(recarregar).toHaveBeenCalledTimes(1);
    remover();
    remover = registrarRecuperacaoDeModulo(window, recarregar);
    expect(falhar().defaultPrevented).toBe(false);
    expect(recarregar).toHaveBeenCalledTimes(1);
    vi.mocked(Date.now).mockReturnValue(161_000);
    falhar();
    expect(recarregar).toHaveBeenCalledTimes(2);
  });

  it("preserva o erro quando está offline", () => {
    vi.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    expect(falhar().defaultPrevented).toBe(false);
    expect(recarregar).not.toHaveBeenCalled();
  });

  it("preserva o erro quando o armazenamento está bloqueado", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Armazenamento bloqueado");
    });
    expect(falhar().defaultPrevented).toBe(false);
    expect(recarregar).not.toHaveBeenCalled();
  });
});
