// Tipos das tabelas públicas (supabase/migrations/).
export type Database = {
  public: {
    Tables: {
      inscricoes: {
        Row: {
          id: string;
          created_at: string;
          github_username: string;
          nome: string;
          avatar: string;
          periodo: string;
          areas: string[];
          frase: string;
          ideia_projeto: string;
          ideia_texto: string;
          sugestao_nome: string;
          estilo_artistico: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          github_username: string;
          nome: string;
          avatar: string;
          periodo: string;
          areas: string[];
          frase?: string;
          ideia_projeto: string;
          ideia_texto?: string;
          sugestao_nome?: string;
          estilo_artistico: string;
        };
        Update: Partial<Database["public"]["Tables"]["inscricoes"]["Insert"]>;
        Relationships: [];
      };
      medos: {
        Row: { id: string; created_at: string; medos: string[] };
        Insert: { id?: string; created_at?: string; medos: string[] };
        Update: Partial<Database["public"]["Tables"]["medos"]["Insert"]>;
        Relationships: [];
      };
      encomendas: {
        Row: {
          id: string;
          usuario: string;
          github: string;
          partida: "zero" | "comecando" | "trabalho" | "experiente";
          destino: string;
          minutos_por_dia: 15 | 30 | 45 | 60;
          dias_por_semana: number;
          horario: "manha" | "almoco" | "tarde" | "noite";
          semanas: 4 | 8 | 12;
          fora: boolean;
          medos: string[];
          medo_texto: string | null;
          porque: string | null;
          estado: "assando" | "pronta" | "cancelada";
          criada_em: string;
          pronta_em: string | null;
        };
        Insert: {
          id?: string;
          usuario: string;
          /** Preenchido pelo servidor a partir do login do GitHub; o que vier daqui é ignorado. */
          github?: string;
          partida: "zero" | "comecando" | "trabalho" | "experiente";
          destino: string;
          minutos_por_dia: 15 | 30 | 45 | 60;
          dias_por_semana: number;
          horario: "manha" | "almoco" | "tarde" | "noite";
          semanas: 4 | 8 | 12;
          fora?: boolean;
          medos?: string[];
          medo_texto?: string | null;
          porque?: string | null;
        };
        Update: never;
        Relationships: [];
      };
      alimentadas: {
        Row: {
          usuario: string;
          dia: string;
          segundos: number;
          meta_segundos: number;
          ultima_batida: string | null;
          aulas: string[];
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      resumo_inscricoes: {
        Args: Record<string, never>;
        Returns: { total: number; areas: Record<string, number> };
      };
      resumo_medos: {
        Args: Record<string, never>;
        Returns: { total: number; medos: Record<string, number> };
      };
      alimentar_fermento: {
        Args: { p_aula?: string | null };
        Returns: { dia: string; segundos: number; meta_segundos: number } | null;
      };
      retirar_bolo: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      cancelar_encomenda: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      confeitaria: {
        Args: Record<string, never>;
        Returns: {
          no_forno: number;
          confeiteiros: { github: string; bolos: number; destino: string; ultimo: string }[];
        };
      };
      fermento_publico: {
        Args: { p_github: string };
        Returns: {
          destino: string;
          semanas: 4 | 8 | 12;
          dias_por_semana: number;
          minutos_por_dia: 15 | 30 | 45 | 60;
          estado: "assando" | "pronta";
          criada_em: string;
          pronta_em: string | null;
          bolos: number;
          dias: { dia: string; segundos: number; meta_segundos: number }[];
        } | null;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
