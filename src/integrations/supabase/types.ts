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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      accomplishments: {
        Row: {
          content: string
          created_at: string | null
          expires_at: string | null
          id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      anger_processing_responses: {
        Row: {
          aligned_action: string | null
          auto_delete_at: string | null
          created_at: string
          emotions: Json | null
          expires_at: string | null
          id: string
          keep_recording: boolean | null
          notification_sent: boolean | null
          perspective_shift: string | null
          session_id: string | null
          updated_at: string
          user_id: string
          voice_recording_path: string | null
          what_happened: string | null
        }
        Insert: {
          aligned_action?: string | null
          auto_delete_at?: string | null
          created_at?: string
          emotions?: Json | null
          expires_at?: string | null
          id?: string
          keep_recording?: boolean | null
          notification_sent?: boolean | null
          perspective_shift?: string | null
          session_id?: string | null
          updated_at?: string
          user_id: string
          voice_recording_path?: string | null
          what_happened?: string | null
        }
        Update: {
          aligned_action?: string | null
          auto_delete_at?: string | null
          created_at?: string
          emotions?: Json | null
          expires_at?: string | null
          id?: string
          keep_recording?: boolean | null
          notification_sent?: boolean | null
          perspective_shift?: string | null
          session_id?: string | null
          updated_at?: string
          user_id?: string
          voice_recording_path?: string | null
          what_happened?: string | null
        }
        Relationships: []
      }
      grounding_sessions: {
        Row: {
          completed_at: string | null
          created_at: string
          expires_at: string | null
          hear_responses: string[] | null
          id: string
          see_responses: string[] | null
          session_notes: string | null
          smell_responses: string[] | null
          strongest_sensation: string | null
          taste_responses: string[] | null
          touch_responses: string[] | null
          touch_sensations: Json | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          expires_at?: string | null
          hear_responses?: string[] | null
          id?: string
          see_responses?: string[] | null
          session_notes?: string | null
          smell_responses?: string[] | null
          strongest_sensation?: string | null
          taste_responses?: string[] | null
          touch_responses?: string[] | null
          touch_sensations?: Json | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          expires_at?: string | null
          hear_responses?: string[] | null
          id?: string
          see_responses?: string[] | null
          session_notes?: string | null
          smell_responses?: string[] | null
          strongest_sensation?: string | null
          taste_responses?: string[] | null
          touch_responses?: string[] | null
          touch_sensations?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      intentions: {
        Row: {
          content: string
          created_at: string
          id: string
          timeframe: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          timeframe?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          timeframe?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          content: string | null
          created_at: string | null
          id: string
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          id?: string
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string | null
          id?: string
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      self_worth_sessions: {
        Row: {
          completed_at: string | null
          created_at: string
          expires_at: string | null
          id: string
          session_data: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          session_data?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          session_data?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          created_at: string
          id: string
          last_login: string
          last_mood_checkin: string | null
          login_count: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_login?: string
          last_mood_checkin?: string | null
          login_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_login?: string
          last_mood_checkin?: string | null
          login_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      voice_memo_grounding_sessions: {
        Row: {
          auto_delete_at: string | null
          completed_at: string | null
          created_at: string | null
          file_path: string
          grounding_session_id: string | null
          id: string
          keep_recording: boolean | null
          notification_sent: boolean | null
          step_type: string
          user_id: string
        }
        Insert: {
          auto_delete_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          file_path: string
          grounding_session_id?: string | null
          id?: string
          keep_recording?: boolean | null
          notification_sent?: boolean | null
          step_type: string
          user_id: string
        }
        Update: {
          auto_delete_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          file_path?: string
          grounding_session_id?: string | null
          id?: string
          keep_recording?: boolean | null
          notification_sent?: boolean | null
          step_type?: string
          user_id?: string
        }
        Relationships: []
      }
      voice_memo_sessions: {
        Row: {
          auto_delete_at: string | null
          completed_at: string | null
          created_at: string | null
          file_path: string
          id: string
          keep_recording: boolean | null
          notification_sent: boolean | null
          practice_type: string | null
          user_id: string | null
        }
        Insert: {
          auto_delete_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          file_path: string
          id?: string
          keep_recording?: boolean | null
          notification_sent?: boolean | null
          practice_type?: string | null
          user_id?: string | null
        }
        Update: {
          auto_delete_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          file_path?: string
          id?: string
          keep_recording?: boolean | null
          notification_sent?: boolean | null
          practice_type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      voice_recordings: {
        Row: {
          created_at: string
          exercise_type: string
          expires_at: string
          id: string
          keep_recording: boolean | null
          observations: string | null
          recording_blob: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          exercise_type?: string
          expires_at?: string
          id?: string
          keep_recording?: boolean | null
          observations?: string | null
          recording_blob?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          exercise_type?: string
          expires_at?: string
          id?: string
          keep_recording?: boolean | null
          observations?: string | null
          recording_blob?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cleanup_expired_accomplishments: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_anger_responses: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_grounding_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_self_worth_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_voice_memo_grounding_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_voice_memos: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_accomplishments: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_anger_responses: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_grounding_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_self_worth_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_expired_recordings: {
        Args: Record<PropertyKey, never>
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
