/** Os estilos do card no mural, que também decidem a cara do bolo. Mantenha igual a ESTILOS em community.ts. */
export const ESTILOS_DO_BOLO = [
  "gamificado",
  "floresta",
  "clean",
  "lofi",
  "terminal",
  "brutalismo",
] as const;
export type EstiloDoBolo = (typeof ESTILOS_DO_BOLO)[number];

export function estiloDoBolo(valor: unknown): EstiloDoBolo | undefined {
  return ESTILOS_DO_BOLO.find((e) => e === valor);
}
