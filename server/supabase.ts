import { createClient, SupabaseClient } from '@supabase/supabase-js';

const sanitizeEnvVar = (val: string | undefined): string => {
  if (!val) return '';
  let cleaned = val.trim();
  
  // If it contains "URL=" or "KEY=", try to extract the value after the equals sign
  if (cleaned.includes('=')) {
    // Look for URL patterns or key patterns
    const urlMatch = cleaned.match(/https:\/\/[^\s"']+/);
    if (urlMatch) return urlMatch[0];
    
    const parts = cleaned.split('=');
    cleaned = parts[parts.length - 1].trim().split(' ')[0].replace(/['";]/g, '');
  }
  
  return cleaned;
};

const rawUrl = process.env.SUPABASE_URL || '';
const rawKey = process.env.SUPABASE_ANON_KEY || '';

const supabaseUrl = sanitizeEnvVar(rawUrl);
const supabaseKey = sanitizeEnvVar(rawKey);

export const supabaseConfigured = !!(supabaseUrl && supabaseKey && supabaseUrl.startsWith('http'));

if (!supabaseConfigured) {
  console.warn('Supabase URL or key is missing or invalid. Running with in-memory storage. Auth features will be unavailable.');
}

export const supabase: SupabaseClient = supabaseConfigured
  ? createClient(supabaseUrl, supabaseKey)
  : createClient('https://placeholder.supabase.co', 'placeholder-key-that-will-not-be-used');
