import { createClient } from "@supabase/supabase-js";

// Safe check to support both Vite (import.meta) and Node testing environments (process.env)
const metaEnv = typeof import.meta !== "undefined" ? (import.meta as any).env : undefined;

const supabaseUrl = metaEnv?.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = metaEnv?.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in env variables.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
