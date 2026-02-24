import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '/utils/supabase/info';

export { publicAnonKey };

export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    }
  }
);

export const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-30115ddd`;

export async function getAuthHeaders() {
  console.log('[GET-AUTH-HEADERS] Getting headers...');
  
  // TEMP: Use publicAnonKey instead of user access_token to bypass auth issues
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${publicAnonKey}`
  };
  
  console.log('[GET-AUTH-HEADERS] Using publicAnonKey for all requests');
  
  return headers;
}