import { useEffect, useMemo, useRef } from "react";

import { estadoDoFermento, hojeEmSaoPaulo, type EstadoDoFermento } from "@/lib/fermento";

import { alimentar, useForno, type Encomenda } from "./dados";

/** O pote de quem está estudando, já interpretado pelas regras do fermento. */
export function useEstadoDoPote(): { encomenda: Encomenda; estado: EstadoDoFermento } | null {
  const forno = useForno();
  return useMemo(() => {
    if (forno.fase !== "pronto" || !forno.encomenda) return null;
    return { encomenda: forno.encomenda, estado: estadoDoFermento(forno.encomenda, forno.dias) };
  }, [forno]);
}

const BATIDA_MS = 30_000;
const PARADO_MS = 60_000;

/**
 * Enquanto a aula está aberta, na frente, e a pessoa mexeu na página no
 * último minuto, manda uma batida a cada 30 segundos. Aba escondida, celular
 * bloqueado ou pessoa longe não contam — e o servidor ainda confere o resto.
 */
export function useAlimentarNaAula(aula: string) {
  const forno = useForno();
  const assando = forno.fase === "pronto" && forno.encomenda?.estado === "assando";
  const metaBatida =
    forno.fase === "pronto"
      ? (forno.dias.find((d) => d.dia === hojeEmSaoPaulo())?.segundos ?? 0) >=
        (forno.encomenda?.minutos_por_dia ?? 0) * 60
      : false;
  const ultimoMovimento = useRef(Date.now());

  useEffect(() => {
    if (!aula || !assando || metaBatida) return;
    const mexeu = () => {
      ultimoMovimento.current = Date.now();
    };
    const eventos = ["scroll", "keydown", "pointerdown", "pointermove", "touchstart", "wheel"];
    eventos.forEach((e) => window.addEventListener(e, mexeu, { passive: true }));
    ultimoMovimento.current = Date.now();

    const relogio = window.setInterval(() => {
      const presente =
        document.visibilityState === "visible" && Date.now() - ultimoMovimento.current < PARADO_MS;
      if (presente) void alimentar(aula);
    }, BATIDA_MS);

    return () => {
      window.clearInterval(relogio);
      eventos.forEach((e) => window.removeEventListener(e, mexeu));
    };
  }, [assando, metaBatida, aula]);
}
