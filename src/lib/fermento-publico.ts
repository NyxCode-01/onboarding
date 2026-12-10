import { useEffect, useState } from "react";

import type { Database } from "@/lib/database.types";
import { supabase, supabaseConfigured } from "@/lib/supabase";

/**
 * O pote público de um membro, para o Meu cantinho da comunidade.
 *
 * A comunidade não tem login: ela só lê o que o banco aceita mostrar para
 * qualquer um (o destino e os dias de estudo — nunca os medos nem o porquê).
 * Quem alimenta o pote é o Café, com o login do GitHub.
 */
export type FermentoPublico = NonNullable<
  Database["public"]["Functions"]["fermento_publico"]["Returns"]
>;

export type EstadoPublico =
  | { fase: "carregando" }
  | { fase: "indisponivel" }
  | { fase: "pronto"; pote: FermentoPublico | null };

export function useFermentoPublico(github: string): EstadoPublico {
  const [estado, setEstado] = useState<EstadoPublico>(
    supabaseConfigured ? { fase: "carregando" } : { fase: "indisponivel" },
  );

  useEffect(() => {
    if (!supabaseConfigured || !github) return;
    let vivo = true;
    supabase.rpc("fermento_publico", { p_github: github }).then(({ data, error }) => {
      if (!vivo) return;
      // Antes da migração 0006 rodar, a função não existe: mostra o convite assim mesmo.
      setEstado(error ? { fase: "pronto", pote: null } : { fase: "pronto", pote: data ?? null });
    });
    return () => {
      vivo = false;
    };
  }, [github]);

  return estado;
}
