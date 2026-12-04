const CHAVE = "estudos:ultima-recarga-modulo";
const INTERVALO = 60_000;

// Um deploy pode remover os chunks que uma aba antiga ainda tenta importar.
// O limite persiste após a recarga para não criar um loop se a falha continuar.
export function registrarRecuperacaoDeModulo(
  alvo: Window = window,
  recarregar: () => void = () => alvo.location.reload(),
) {
  function recuperar(evento: Event) {
    if (!alvo.navigator.onLine) return;
    try {
      const agora = Date.now();
      const ultima = alvo.sessionStorage.getItem(CHAVE);
      if (ultima !== null && agora - Number(ultima) < INTERVALO) return;
      alvo.sessionStorage.setItem(CHAVE, String(agora));
    } catch {
      // Sem armazenamento não conseguimos garantir o limite de recargas.
      return;
    }
    evento.preventDefault();
    recarregar();
  }
  alvo.addEventListener("vite:preloadError", recuperar);
  return () => alvo.removeEventListener("vite:preloadError", recuperar);
}
