import { useEffect, useState } from "react";

import type { Database } from "@/lib/database.types";
import { supabase, supabaseConfigured } from "@/lib/supabase";

/**
 * Quem já tirou bolo do forno no Café de Estudos, para o mural.
 * Vem da função confeitaria() (migração 0007): só GitHub, quantidade de
 * bolos e destino do último — mais quantos fermentos estão no forno agora.
 */
export type Confeitaria = Database["public"]["Functions"]["confeitaria"]["Returns"];
export type Confeiteiro = Confeitaria["confeiteiros"][number];

export function useConfeitaria(): Confeitaria | null {
  const [dados, setDados] = useState<Confeitaria | null>(null);

  useEffect(() => {
    if (!supabaseConfigured) return;
    let vivo = true;
    supabase.rpc("confeitaria").then(({ data, error }) => {
      // Antes da migração 0007, a função não existe: o mural segue sem a vitrine.
      if (vivo && !error && data) setDados(data);
    });
    return () => {
      vivo = false;
    };
  }, []);

  return dados;
}

/** github → quantidade de bolos, para o selinho nos cards. */
export function bolosPorGithub(dados: Confeitaria | null): Map<string, number> {
  return new Map((dados?.confeiteiros ?? []).map((c) => [c.github.toLowerCase(), c.bolos]));
}
