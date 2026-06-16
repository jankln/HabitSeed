/**
 * Database row types matching migrations/0001_init.sql.
 *
 * Hand-written for now; regenerate from a running Supabase instance with
 * `pnpm --filter @habitseed/supabase gen:types` once the project is linked.
 * Shaped like the Supabase CLI output so the swap is drop-in.
 */

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type HabitFrequency = 'daily' | 'weekdays' | 'weekly';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          display_name?: string | null;
          avatar_url?: string | null;
        };
        Relationships: [];
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          emoji: string;
          color: string;
          frequency: HabitFrequency;
          weekdays: number[];
          target_per_week: number;
          reminder_time: string | null;
          reminder_enabled: boolean;
          sort_order: number;
          created_at: string;
          archived_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          emoji?: string;
          color?: string;
          frequency?: HabitFrequency;
          weekdays?: number[];
          target_per_week?: number;
          reminder_time?: string | null;
          reminder_enabled?: boolean;
          sort_order?: number;
          created_at?: string;
          archived_at?: string | null;
        };
        Update: Partial<Database['public']['Tables']['habits']['Insert']>;
        Relationships: [];
      };
      habit_logs: {
        Row: {
          id: string;
          habit_id: string;
          user_id: string;
          date: string;
          value: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          habit_id: string;
          user_id: string;
          date: string;
          value?: number;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['habit_logs']['Insert']>;
        Relationships: [];
      };
      push_tokens: {
        Row: {
          id: string;
          user_id: string;
          platform: 'android' | 'web';
          token: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          platform: 'android' | 'web';
          token: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['push_tokens']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      habit_frequency: HabitFrequency;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
