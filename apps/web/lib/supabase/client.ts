'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@habitseed/supabase';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/env';

/** Supabase client for Client Components (browser). */
export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
}
