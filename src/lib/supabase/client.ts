// ============================================================================
// Farmer Procurement Management System (SIH)
// Supabase Browser Client
// Primary: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
// Fallback: NEXT_PUBLIC_SUPABASE_ANON_KEY
// ============================================================================

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseKey && 
  !supabaseUrl.includes('your-project') &&
  !supabaseKey.includes('your-key')
);

let cachedClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient {
  if (cachedClient) {
    return cachedClient;
  }

  // Provide a safe placeholder if credentials are not configured yet
  const effectiveUrl = isSupabaseConfigured ? supabaseUrl : 'https://placeholder-project.supabase.co';
  const effectiveKey = isSupabaseConfigured ? supabaseKey : 'placeholder-anon-key-sih-2024';

  cachedClient = createClient(effectiveUrl, effectiveKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return cachedClient;
}

export const supabase = getSupabaseBrowserClient();
