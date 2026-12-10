import { useEffect, useSyncExternalStore } from "react";

import type { Database } from "@/lib/database.types";
import { diaDaEncomenda, type DiaDeEstudo } from "@/lib/fermento";

import { cliente, useConta } from "../conta/conta";
import type { Horario, Minutos, Partida, Semanas } from "./destinos";

/**
 * A encomenda e o fermento de quem entrou, num lugar só: o painel do
 * cantinho, o pote flutuante das aulas e o pedido leem daqui, e uma batida de
 * estudo atualiza todos ao mesmo tempo.
 */

export type Encomenda = Database["public"]["Tables"]["encomendas"]["Row"];

export type Forno =
  | { fase: "carregando" }
  | { fase: "sem-conta" }
  | { fase: "erro" }
  | {
      fase: "pronto";
      encomenda: Encomenda | null;
      dias: DiaDeEstudo[];
      bolos: number;
      /** Quando foi a última batida que alimentou (para a bolha do pote). */
      alimentouEm: number;
    };

let forno: Forno = { fase: "carregando" };
let donoDoForno: string | null = null;
const ouvintes = new Set<() => void>();

function mudar(novo: Forno) {
  forno = novo;
  ouvintes.forEach((f) => f());
}

async function carregar(usuario: string) {
  const c = await cliente();
  const { data: encomenda, error } = await c
    .from("encomendas")
    .select("*")
    .neq("estado", "cancelada")
    .order("criada_em", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;

  const { count } = await c
    .from("encomendas")
    .select("id", { count: "exact", head: true })
    .eq("estado", "pronta");

  let dias: DiaDeEstudo[] = [];
  if (encomenda) {
    const resposta = await c
      .from("alimentadas")
      .select("dia, segundos, meta_segundos")
      .gte("dia", diaDaEncomenda(encomenda.criada_em))
      .order("dia");
    if (resposta.error) throw resposta.error;
    dias = resposta.data ?? [];
  }
  if (donoDoForno !== usuario) return; // trocou de conta no meio
  mudar({ fase: "pronto", encomenda, dias, bolos: count ?? 0, alimentouEm: 0 });
}

export function recarregarForno() {
  if (!donoDoForno) return Promise.resolve();
  return carregar(donoDoForno).catch(() => mudar({ fase: "erro" }));
}

/** A encomenda de quem está estudando (ou o motivo de não ter uma). */
export function useForno(): Forno {
  const conta = useConta();
  const usuario = conta.fase === "dentro" ? conta.conta.id : null;

  useEffect(() => {
    if (conta.fase === "carregando") return;
    if (!usuario) {
      donoDoForno = null;
      mudar({ fase: "sem-conta" });
      return;
    }
    if (donoDoForno === usuario && forno.fase !== "erro") return;
    donoDoForno = usuario;
    mudar({ fase: "carregando" });
    void recarregarForno();
  }, [conta.fase, usuario]);

  return useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    () => forno,
    () => forno,
  );
}

export type Rascunho = {
  partida: Partida;
  destino: string;
  fora: boolean;
  medos: string[];
  medo_texto: string;
  minutos_por_dia: Minutos;
  dias_por_semana: number;
  horario: Horario;
  semanas: Semanas;
  porque: string;
};

export async function levarAoForno(usuario: string, r: Rascunho) {
  const c = await cliente();
  const { error } = await c.from("encomendas").insert({
    usuario,
    partida: r.partida,
    destino: r.destino,
    fora: r.fora,
    medos: r.medos,
    medo_texto: r.medo_texto.trim() || null,
    minutos_por_dia: r.minutos_por_dia,
    dias_por_semana: r.dias_por_semana,
    horario: r.horario,
    semanas: r.semanas,
    porque: r.porque.trim() || null,
  });
  if (error) throw error;
  await recarregarForno();
}

/**
 * Uma batida de estudo. Quem decide quanto vale é o servidor (no máximo 30
 * segundos por batida, e nunca além da meta do dia).
 */
export async function alimentar(aula: string): Promise<DiaDeEstudo | null> {
  const c = await cliente();
  const { data, error } = await c.rpc("alimentar_fermento", { p_aula: aula });
  if (error || !data) return null;
  if (forno.fase === "pronto") {
    const antes = forno.dias.find((d) => d.dia === data.dia);
    const cresceu = !antes || data.segundos > antes.segundos;
    const dias = antes
      ? forno.dias.map((d) => (d.dia === data.dia ? data : d))
      : [...forno.dias, data];
    mudar({ ...forno, dias, alimentouEm: cresceu ? Date.now() : forno.alimentouEm });
  }
  return data;
}

export async function retirarBolo(): Promise<boolean> {
  const c = await cliente();
  const { data, error } = await c.rpc("retirar_bolo");
  if (error) throw error;
  await recarregarForno();
  return Boolean(data);
}

export async function cancelarEncomenda() {
  const c = await cliente();
  const { error } = await c.rpc("cancelar_encomenda");
  if (error) throw error;
  await recarregarForno();
}

// ---------- O rascunho do pedido (sobrevive à ida ao GitHub) ----------

const CHAVE_RASCUNHO = "unidunedev:estudos:encomenda:rascunho:v1";

export function guardarRascunho(r: Partial<Rascunho> & { passo?: number }) {
  try {
    localStorage.setItem(CHAVE_RASCUNHO, JSON.stringify(r));
  } catch {
    // Sem armazenamento: o pedido segue só nesta visita.
  }
}

export function lerRascunho(): (Partial<Rascunho> & { passo?: number }) | null {
  try {
    const bruto = localStorage.getItem(CHAVE_RASCUNHO);
    const valor: unknown = bruto ? JSON.parse(bruto) : null;
    return valor && typeof valor === "object" ? (valor as Partial<Rascunho>) : null;
  } catch {
    return null;
  }
}

export function apagarRascunho() {
  try {
    localStorage.removeItem(CHAVE_RASCUNHO);
  } catch {
    // Ignora.
  }
}
