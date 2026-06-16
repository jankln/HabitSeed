import {
  createClient,
  type SupabaseClient,
  type SupabaseClientOptions,
} from '@supabase/supabase-js';
import type { Database } from './database.types';

export type HabitSeedClient = SupabaseClient<Database>;

/**
 * Create a typed Supabase client. Each app passes its own URL/anon key and
 * platform-specific options (e.g. AsyncStorage/SecureStore auth storage on
 * mobile, cookie-based SSR storage on web).
 */
export function createSupabaseClient(
  url: string,
  anonKey: string,
  options?: SupabaseClientOptions<'public'>,
): HabitSeedClient {
  if (!url || !anonKey) {
    throw new Error('Supabase URL and anon key are required');
  }
  return createClient<Database>(url, anonKey, options);
}

export * from './database.types';
