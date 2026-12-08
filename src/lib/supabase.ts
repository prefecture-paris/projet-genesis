import { createClient, type SupabaseClient } from '@supabase/supabase-js';

declare global {
  interface Window { HORIZON_CONFIG?: { supabaseUrl?: string; supabaseAnonKey?: string } }
}

const url = window.HORIZON_CONFIG?.supabaseUrl?.trim() || '';
const cle = window.HORIZON_CONFIG?.supabaseAnonKey?.trim() || '';

/** Client Supabase, ou null si la base n'est pas configurée */
export const supabase: SupabaseClient | null =
  url && cle ? createClient(url, cle, { auth: { persistSession: true, storageKey: 'ohz-admin' } }) : null;

export function messageErreur(e: unknown): string {
  const m = (e as { message?: string })?.message ?? String(e);
  if (/Invalid login credentials/i.test(m)) return 'Identifiants incorrects.';
  if (/row-level security|permission denied/i.test(m)) return "Action refusée : ce compte n'est pas administrateur.";
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Impossible de joindre la base. Vérifiez la connexion.';
  if (/check constraint/i.test(m)) return 'Une valeur ne respecte pas le format attendu.';
  return m;
}
