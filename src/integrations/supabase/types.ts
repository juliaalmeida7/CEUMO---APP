export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      atribuicoes: {
        Row: {
          chave: string
          concedido_por: string | null
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          concedido_por?: string | null
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          chave?: string
          concedido_por?: string | null
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "atribuicoes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria: {
        Row: {
          acao: string
          created_at: string
          id: string
          registro_id: string | null
          tabela: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string
          id?: string
          registro_id?: string | null
          tabela: string
          user_id?: string | null
        }
        Update: {
          acao?: string
          created_at?: string
          id?: string
          registro_id?: string | null
          tabela?: string
          user_id?: string | null
        }
        Relationships: []
      }
      avisos: {
        Row: {
          corpo: string
          escopo: string
          id: string
          publicado_em: string | null
          publicado_por: string | null
          titulo: string
        }
        ComputedFields: never
        Insert: {
          corpo: string
          escopo?: string
          id?: string
          publicado_em?: string | null
          publicado_por?: string | null
          titulo: string
        }
        Update: {
          corpo?: string
          escopo?: string
          id?: string
          publicado_em?: string | null
          publicado_por?: string | null
          titulo?: string
        }
        Relationships: []
      }
      cantina_itens: {
        Row: {
          ativo: boolean
          exemplo: boolean
          id: string
          nome: string
          ordem: number
          preco: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          exemplo?: boolean
          id?: string
          nome: string
          ordem?: number
          preco: number
        }
        Update: {
          ativo?: boolean
          exemplo?: boolean
          id?: string
          nome?: string
          ordem?: number
          preco?: number
        }
        Relationships: []
      }
      cantina_pedido_itens: {
        Row: {
          item_id: string
          pedido_id: string
          preco_unit: number
          qtd: number
        }
        ComputedFields: never
        Insert: {
          item_id: string
          pedido_id: string
          preco_unit: number
          qtd: number
        }
        Update: {
          item_id?: string
          pedido_id?: string
          preco_unit?: number
          qtd?: number
        }
        Relationships: [
          {
            foreignKeyName: "cantina_pedido_itens_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "cantina_itens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cantina_pedido_itens_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "cantina_pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      cantina_pedidos: {
        Row: {
          created_at: string
          evento_id: string
          forma_pagamento: string
          id: string
          nome_cliente: string
          pagamento_status: string
          status: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          evento_id: string
          forma_pagamento: string
          id?: string
          nome_cliente: string
          pagamento_status?: string
          status?: string
          total: number
          user_id: string
        }
        Update: {
          created_at?: string
          evento_id?: string
          forma_pagamento?: string
          id?: string
          nome_cliente?: string
          pagamento_status?: string
          status?: string
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cantina_pedidos_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cantina_pedidos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracoes: {
        Row: {
          chave: string
          valor: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          valor: string
        }
        Update: {
          chave?: string
          valor?: string
        }
        Relationships: []
      }
      eventos: {
        Row: {
          cantina_aberta: boolean
          com_consulta: boolean
          created_at: string
          criado_por: string | null
          data: string
          descricao: string
          hora_inicio: string | null
          id: string
          restrito: boolean
          tipo: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cantina_aberta?: boolean
          com_consulta?: boolean
          created_at?: string
          criado_por?: string | null
          data: string
          descricao?: string
          hora_inicio?: string | null
          id?: string
          restrito?: boolean
          tipo: string
          titulo: string
          updated_at?: string
        }
        Update: {
          cantina_aberta?: boolean
          com_consulta?: boolean
          created_at?: string
          criado_por?: string | null
          data?: string
          descricao?: string
          hora_inicio?: string | null
          id?: string
          restrito?: boolean
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      fichas_medium: {
        Row: {
          contato_emergencia: string
          data_entrada: string | null
          observacoes: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contato_emergencia?: string
          data_entrada?: string | null
          observacoes?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          contato_emergencia?: string
          data_entrada?: string | null
          observacoes?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fichas_medium_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      informacoes: {
        Row: {
          chave: string
          corpo_md: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          corpo_md: string
          titulo: string
        }
        Update: {
          chave?: string
          corpo_md?: string
          titulo?: string
        }
        Relationships: []
      }
      mensalidades: {
        Row: {
          competencia: string
          id: string
          metodo: string | null
          pago_em: string | null
          registrado_por: string | null
          status: string
          user_id: string
          valor: number
          vencimento: string
        }
        ComputedFields: never
        Insert: {
          competencia: string
          id?: string
          metodo?: string | null
          pago_em?: string | null
          registrado_por?: string | null
          status?: string
          user_id: string
          valor: number
          vencimento: string
        }
        Update: {
          competencia?: string
          id?: string
          metodo?: string | null
          pago_em?: string | null
          registrado_por?: string | null
          status?: string
          user_id?: string
          valor?: number
          vencimento?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensalidades_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      obrigacao_escalados: {
        Row: {
          evento_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          evento_id: string
          user_id: string
        }
        Update: {
          evento_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "obrigacao_escalados_evento_id_fkey"
            columns: ["evento_id"]
            isOneToOne: false
            referencedRelation: "eventos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obrigacao_escalados_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          created_at: string
          id: string
          lgpd_aceite_em: string | null
          nome: string
          primeira_gira_em: string | null
          status: string
          telefone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          created_at?: string
          id: string
          lgpd_aceite_em?: string | null
          nome?: string
          primeira_gira_em?: string | null
          status?: string
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          created_at?: string
          id?: string
          lgpd_aceite_em?: string | null
          nome?: string
          primeira_gira_em?: string | null
          status?: string
          telefone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_medium: {
        Args: { p_first_gira: boolean; p_user: string }
        Returns: undefined
      }
      has_perm: { Args: { k: string }; Returns: boolean }
      is_medium: { Args: Record<PropertyKey, never>; Returns: boolean }
      place_cantina_order: {
        Args: {
          p_evento: string
          p_itens: Json
          p_metodo: string
          p_nome: string
        }
        Returns: string
      }
      register_profile: {
        Args: { p_aceite: boolean; p_medium: boolean; p_nome: string }
        Returns: undefined
      }
      set_assignment: {
        Args: { p_grant: boolean; p_key: string; p_user: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
