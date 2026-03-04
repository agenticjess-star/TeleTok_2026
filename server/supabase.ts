import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

export const supabaseConfigured = !!(supabaseUrl && supabaseKey);

if (!supabaseConfigured) {
  console.warn('Supabase URL or key is missing. Running with in-memory storage. Auth features will be unavailable.');
}

export const supabase: SupabaseClient = supabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : createClient('https://placeholder.supabase.co', 'placeholder-key-that-will-not-be-used');
