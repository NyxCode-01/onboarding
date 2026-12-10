import { useEffect, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";

import { PoteDeFermento } from "@/components/fermento/pote";

import { useEstadoDoPote } from "./batida";
import { useForno } from "./dados";

/**
 * O potinho que fica no canto da tela (no celular também), enchendo enquanto
 * a pessoa lê. A batida que alimenta mora em batida.ts.
 */

/** O potinho do canto: mostra a meta de hoje enchendo e solta uma bolha a cada batida. */
export function PoteFlutuante() {
  const pote = useEstadoDoPote();
  const forno = useForno();
  const caminho = useLocation({ select: (l) => l.pathname });
  const [borbulhou, setBorbulhou] = useState(false);
  const alimentouEm = forno.fase === "pronto" ? forno.alimentouEm : 0;

  useEffect(() => {
    if (!alimentouEm) return;
    setBorbulhou(true);
    const t = window.setTimeout(() => setBorbulhou(false), 1800);
    return () => window.clearTimeout(t);
  }, [alimentouEm]);

  if (!pote || pote.encomenda.estado === "cancelada") return null;
  if (caminho === "/" || caminho.startsWith("/encomenda")) return null;

  const { estado, encomenda } = pote;
  const hojeMin = Math.round(estado.hoje * encomenda.minutos_por_dia);
  const rotulo = estado.cheio
    ? "Pote cheio! Vá ao cantinho retirar o bolo"
    : estado.hoje >= 1
      ? "Fermento alimentado hoje"
      : `Hoje: ${hojeMin} de ${encomenda.minutos_por_dia} min`;
  const volta = 2 * Math.PI * 30;

  return (
    <Link
      to="/"
      hash="minha-encomenda"
      className={
        "pote-flutuante" +
        (borbulhou ? " pote-flutuante--borbulhou" : "") +
        (estado.hoje >= 1 ? " pote-flutuante--feito" : "")
      }
      aria-label={`${rotulo}. Abrir minha encomenda.`}
      title={rotulo}
    >
      <svg className="pote-flutuante-anel" viewBox="0 0 68 68" aria-hidden="true">
        <circle cx="34" cy="34" r="30" className="pote-flutuante-trilho" />
        <circle
          cx="34"
          cy="34"
          r="30"
          className="pote-flutuante-progresso"
          strokeDasharray={volta}
          strokeDashoffset={volta * (1 - Math.min(1, estado.hoje))}
        />
      </svg>
      <span className="pote-flutuante-pote">
        <PoteDeFermento estado={estado} tamanho="pequeno" animar={false} />
      </span>
      <span className="pote-flutuante-texto" aria-hidden="true">
        {rotulo}
      </span>
      <span className="pote-flutuante-bolha" aria-hidden="true">
        +
      </span>
    </Link>
  );
}
