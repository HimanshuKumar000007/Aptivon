const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in .env');
}

/**
 * Supabase admin client (server-side).
 * Uses the Service Role key when available for elevated privileges,
 * otherwise falls back to the anon key.
 */
const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = { supabase };
