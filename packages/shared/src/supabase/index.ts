// Fábrica de client do Supabase. Implementação completa/uso real chega com SDD-002/003.
// Este é o único arquivo do monorepo autorizado a importar @supabase/supabase-js.
import { createClient, type SupabaseClient, type Session } from '@supabase/supabase-js';

export type { Session };

let client: SupabaseClient | undefined;

export function getSupabaseClient(): SupabaseClient {
  if (!client) {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (!url || !anonKey) {
      throw new Error('VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY são obrigatórios.');
    }
    client = createClient(url, anonKey);
  }
  return client;
}
