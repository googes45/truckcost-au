const origins = new Set(['https://localhost', 'capacitor://localhost']);
const valid = value => typeof value === 'string' && /^#[0-9a-f]{6}$/.test(value);

export async function readColours(request, server) {
  const origin = request.headers.get('Origin');
  if (origin && !origins.has(origin)) return new Response(null, { status: 403 });
  const headers = {
    'Vary': 'Origin', 'Cache-Control': 'no-store',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
  };
  if (origin) headers['Access-Control-Allow-Origin'] = origin;
  const reply = (body, status = 200) => Response.json(body, { headers, status });
  if (request.method === 'OPTIONS') return new Response(null, { headers, status: 204 });
  if (request.method !== 'POST') return reply({}, 405);
  const token = request.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return reply({}, 401);
  try {
    const { data: { user }, error } = await server.auth.getUser(token);
    if (error || !user?.id || !user.email_confirmed_at) return reply({}, 401);
    const body = await request.json().catch(() => null);
    if (body?.action !== 'status') return reply({}, 400);
    const result = await server.from('colour_orders').select('base,accent')
      .eq('user_id', user.id).not('paid_at', 'is', null).maybeSingle();
    if (result.error) throw result.error;
    if (!result.data) {
      // Only administrators can set app_metadata. Never accept a grant from
      // editable profile data, request parameters or the client's cached JWT.
      const grant = user.app_metadata?.tca_complimentary_palette;
      if (!valid(grant?.base) || !valid(grant?.accent)) return reply({ state: 'none' });
      // The installed client uses 'paid' as its palette-unlocked state.
      // A complimentary palette never creates or changes a billing record.
      return reply({ state: 'paid', source: 'complimentary', base: grant.base, accent: grant.accent });
    }
    const { base, accent } = result.data;
    if (!valid(base) || !valid(accent)) throw new Error('Invalid scheme');
    return reply({ state: 'paid', base, accent });
  } catch {
    return reply({ state: 'unavailable' }, 503);
  }
}
