import { createClient } from '@supabase/supabase-js';

// Publishable key: intended for browser use. Access is controlled by database RLS.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://rydeghrphfmdpchybtwe.supabase.co';
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_fIPGgkpiWJNmfQNYYt8LLw_DKFlQ131';

export const supabase = createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});