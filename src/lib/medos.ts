import { useCallback, useEffect, useState } from "react";

import { MAX_MEDOS, MEDOS, type MedoId, type ResumoMedos } from "@/lib/cantinho";
import { supabase, supabaseConfigured } from "@/lib/supabase";

/** Guardamos só QUAIS medos esta pessoa marcou, neste navegador, para mostrar as respostas. */
export const CHAVE_MEDOS = "unidunedev:comunidade:medos:v1";
const IDS = new Set<string>(MEDOS.map((m) => m.id));

export function lerMeusMedos(): MedoId[] | null {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_MEDOS) ?? "null");
    if (!Array.isArray(salvo)) return null;
    const validos = salvo.filter((id): id is MedoId => typeof id === "string" && IDS.has(id));
    return validos.length ? validos.slice(0, MAX_MEDOS) : null;
  } catch {
    return null;
  }
}

export function guardarMeusMedos(medos: MedoId[]) {
  try {
    localStorage.setItem(CHAVE_MEDOS, JSON.stringify(medos));
  } catch {
    // Sem armazenamento: as respostas aparecem só nesta visita.
  }
}

type Estado = "carregando" | "pronto" | "indisponivel";

/**
 * O resumo anônimo dos medos (só números) e o envio da resposta.
 * Sem banco configurado, ou antes da migração 0005 rodar, a seção mostra um aviso e segue.
 */
export function useMedos() {
  const [resumo, setResumo] = useState<ResumoMedos | null>(null);
  const [estado, setEstado] = useState<Estado>(supabaseConfigured ? "carregando" : "indisponivel");
  const [meus, setMeus] = useState<MedoId[] | null>(lerMeusMedos);

  const buscar = useCallback(async () => {
    if (!supabaseConfigured) return;
    const { data, error } = await supabase.rpc("resumo_medos");
    if (error || !data) {
      setEstado("indisponivel");
      return;
    }
    setResumo(data as ResumoMedos);
    setEstado("pronto");
  }, []);

  useEffect(() => {
    void buscar();
  }, [buscar]);

  /**
   * "contado": entrou no resumo da galera. "so-aqui": o banco não respondeu, mas as respostas
   * aparecem mesmo assim para a pessoa (e ela pode tentar de novo depois).
   */
  const responder = useCallback(
    async (medos: MedoId[], contar = true): Promise<"contado" | "so-aqui"> => {
      const escolha = medos.slice(0, MAX_MEDOS);
      let contado = false;
      // Quem só está mudando a resposta não entra de novo na contagem (para não contar em dobro).
      if (contar && supabaseConfigured && escolha.length > 0) {
        const { error } = await supabase.from("medos").insert({ medos: escolha });
        contado = !error;
      }
      guardarMeusMedos(escolha);
      setMeus(escolha);
      if (contado) await buscar();
      return contado ? "contado" : "so-aqui";
    },
    [buscar],
  );

  return { resumo, estado, meus, responder };
}
