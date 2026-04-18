import { createClient } from '@supabase/supabase-js';

// Public configuration. The "publishable" key is intentionally exposed in the
// browser bundle — Supabase Row Level Security policies enforce what anyone
// holding it may actually do (read prompts, insert prompts/ratings, etc.).
// Never put a "secret" (sb_secret_...) key here.
const SUPABASE_URL = 'https://xbufuqmnhjdlgjgxlhol.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_1-b98F6DNaF0DRq2uv0WdA_Pq3Zvhp-';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false },
});
