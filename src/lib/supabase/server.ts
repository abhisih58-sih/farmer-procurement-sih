// ============================================================================
// Farmer Procurement Management System (SIH)
// Supabase Server Client Utility
// ============================================================================

import { createClient } from '@supabase/supabase-js';

export function createSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    '';

  const effectiveUrl = supabaseUrl || 'https://placeholder-project.supabase.co';
  const effectiveKey = supabaseKey || 'placeholder-anon-key-sih-2024';

  return createClient(effectiveUrl, effectiveKey, {
    auth: {
      persistSession: false,
    },
  });
}
