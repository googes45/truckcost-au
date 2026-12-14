// Installed apps can restore an existing purchase. All order changes stay on the web.
import { createClient } from 'npm:@supabase/supabase-js@2.89.0';
import { readColours } from './read-colours.mjs';

const server = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
});
Deno.serve(request => readColours(request, server));
