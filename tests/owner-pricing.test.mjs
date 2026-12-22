import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const home = readFileSync(new URL('../home.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

async function visit(response) {
  const link = { hidden: true }, note = {}, calls = [];
  const menu = { addEventListener() {} };
  const elements = { 'site-links': menu, 'owner-subscribe': link, 'owner-availability': note };
  const document = {
    querySelector: () => menu, getElementById: id => elements[id], addEventListener() {}
  };
  const context = {
    navigator: {}, window: { addEventListener() {} }, document,
    AbortController, setTimeout, clearTimeout,
    fetch: async (url, options) => {
      calls.push({ url, options });
      if (response instanceof Error) throw response;
      return { ok: response.ok, json: async () => response.body };
    }
  };
  vm.runInNewContext(home, context);
  await new Promise(resolve => setImmediate(resolve));
  return { link, note, calls };
}

test('Owner-Driver links to the account screen, never directly to a payment session', async () => {
  assert.match(html, /id="owner-subscribe" href="\.\/app\.html\?plan=owner-driver" hidden/);
  assert.match(html, /href="\.\/app\.html\?demo=1">Try the free demo/);
  assert.doesNotMatch(html, /Paid checkout is still in setup/);
  const { link, note, calls } = await visit({ ok: true, body: { enabled: true } });
  assert.equal(link.hidden, false);
  assert.match(note.textContent, /confirm.*Stripe/);
  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /\/functions\/v1\/owner-billing$/);
  assert.equal(calls[0].options.credentials, 'omit');
  assert.equal(calls[0].options.cache, 'no-store');
  assert.equal(calls[0].options.method || 'GET', 'GET');
});

test('disabled, malformed or failed responses keep checkout hidden', async () => {
  for (const response of [
    { ok: true, body: { enabled: false } }, { ok: true, body: { enabled: 'true' } },
    { ok: false, body: { enabled: true } }, { ok: true, body: null }, new Error('offline')
  ]) {
    const { link, note } = await visit(response);
    assert.equal(link.hidden, true);
    assert.match(note.textContent, /unavailable|couldn’t check/);
  }
});

const auth = readFileSync(new URL('../cloud-auth.js', import.meta.url), 'utf8');
async function driver(plan, suffix, enabled = true, options = {}) {
  const events = [], redirects = [], storage = options.storage || new Map();
  const location = new URL('https://example.test/app.html' + suffix);
  location.assign = url => redirects.push(url);
  const session = plan ? { user: { id: 'fixture', email: 'driver@example.invalid' } } : null;
  const calls = [], screens = [], elements = new Map();
  const field = id => {
    if (!elements.has(id)) elements.set(id, {
      classList: { add() {}, remove() {} }, style: {}, isConnected: true,
      querySelector: field, insertAdjacentHTML() {}, remove() {}, focus() {}, scrollIntoView() {}, checkValidity: () => true, value: ''
    });
    return elements.get(id);
  };
  const subscribe = { dataset: { ownerBilling: 'checkout' }, hidden: true };
  const manage = { dataset: { ownerBilling: 'portal' }, hidden: true };
  const client = {
    auth: {
      onAuthStateChange() {}, getSession: async () => ({ data: { session } }),
      signOut: async () => { events.push('signed-out'); return {}; },
      signUp: async info => { events.push(['signup',info.options.emailRedirectTo]); return { data: {}, error: options.signUpError }; },
      resend: async info => { events.push(['resend',info.type,info.email,info.options.emailRedirectTo]); return {}; }
    },
    from: table => ({ upsert: async () => { events.push('write'); return {}; }, select: () => ({ eq: () => ({ maybeSingle: async () => ({
      data: table === 'user_workspaces' && !options.empty ? { workspace: { jobs: [] } } : null
    }) }) }) }),
    functions: { invoke: async (name, request) => {
      if (name === 'colour-checkout') {
        events.push(['colour-checkout',request.body.action]);
        return { data: { state: 'none' } };
      }
      calls.push([name, request.body.action]);
      if (['checkout','portal'].includes(request.body.action)) return {data:{url: options.url}};
      return { data: { enabled, plan, manage: plan === 'owner' } };
    } }
  };
  const window = {
    URL, fleetPage: () => screens.push('fleet'), supabase: { createClient: () => client }, save() {}, showApp() { screens.push('home'); },
    go: tab => screens.push(tab), requestAnimationFrame: callback => callback()
  };
  vm.runInNewContext(auth, {
    window, document: { getElementById: field, querySelectorAll: () => [subscribe, manage] },
    location, URLSearchParams, emptyState: () => ({jobs:[]}), toast() {},
    confirm: () => !!options.accept,
    localStorage: { setItem: (k, v) => storage.set(k, v), getItem: k => storage.get(k), removeItem: k => storage.delete(k) },
    normalise: data => data, state: {}, clearTimeout, setTimeout
  });
  await new Promise(resolve => setImmediate(resolve));
  return { calls, screens, subscribe, manage, field, events, redirects, window };
}

test('the plan link only checks eligibility after sign-in and never starts payment', async () => {
  const route = '?plan=owner-driver';
  const guest = await driver(null, route);
  assert.equal(guest.field('h2').textContent, 'Owner-Driver subscription');
  assert.deepEqual(guest.calls, []);
  for (const plan of ['free', 'owner', 'lifetime']) {
    const result = await driver(plan, route);
    assert.deepEqual(result.screens, ['home', 'more']);
    assert.deepEqual(result.calls, [['owner-billing', 'status']]);
    assert.equal(result.subscribe.hidden, plan !== 'free');
    assert.equal(result.manage.hidden, plan !== 'owner');
  }
  assert.equal((await driver('free', route, false)).subscribe.hidden, true);
});

test('ordinary and password recovery links do not start billing checks', async () => {
  for (const suffix of ['', '#type=recovery', '?plan=owner-driver#type=recovery', '?billing=cancel']) {
    const result = await driver('free', suffix);
    assert.deepEqual(result.calls, []);
    assert.equal(result.screens.includes('more'), false);
  }
});

test('only an explicit click redirects to the right Stripe service', async () => {
  for (const [plan, action, host] of [['free','checkout','checkout'], ['owner','portal','billing']]) {
    const url = 'https://' + host + '.stripe.com/example';
    const result = await driver(plan, '?plan=owner-driver', true, {url});
    assert.deepEqual(result.redirects, []);
    assert.deepEqual(result.events,[['colour-checkout','status']]);
    await result.window.ownerBilling(action);
    assert.deepEqual(result.redirects, [url]);
    for (const unsafe of ['http://' + host + '.stripe.com/example', url.replace('.com/', '.com.example/'), 'https://example.com', 'https://name@' + host + '.stripe.com/']) {
      const other = await driver(plan,'?plan=owner-driver',true,{url:unsafe});
      await other.window.ownerBilling(action);
      assert.deepEqual(other.redirects, []);
    }
  }
});

test('checkout return refreshes server state without authorising access or starting another payment', async () => {
  for (const plan of ['free','owner']) {
    const result = await driver(plan, '?billing=return');
    assert.deepEqual(result.calls, [['owner-billing', 'refresh']]);
    assert.deepEqual(result.redirects, []);
    assert.equal(result.subscribe.hidden, true);
    assert.match(result.field('ownerBillingStatus').textContent,plan==='owner'?/active/:/not been confirmed/);
  }
});

test('a new free account signs out without a rejected empty cloud write', async () => {
  const user = await driver('free','?plan=owner-driver',true,{empty:true});
  assert.equal(user.field('cloudStatus').textContent,'● DEVICE ONLY');
  await user.window.signOut();
  assert.ok(user.events.includes('signed-out'));
  assert.ok(!user.events.includes('write'));
});

test('a free driver can cancel sign-out and export changes stored only on this device', async () => {
  const user = await driver('free','?plan=owner-driver',true,{empty:true});
  user.window.save();
  await user.window.signOut();
  assert.ok(!user.events.includes('signed-out'));
  assert.ok(!user.events.includes('write'));
});

test('signup and resend preserve fleet choice and never start a payment', async () => {
  const storage = new Map();
  const user = await driver(null, '?plan=fleet',true,{storage});
  user.field('cloudEmail').value = 'driver@example.invalid';
  user.field('cloudPassword').value = 'test-fixture';
  await user.field('cloudSignUp').onclick();
  user.field('cloudPassword').value = '';
  await user.field('cloudResend').onclick();
  assert.deepEqual(user.events,[['signup','https://example.test/'],['resend','signup','driver@example.invalid','https://example.test/']]);
  assert.equal(storage.size,1);
  assert.doesNotMatch([...storage.values()].join(''),/test-fixture|driver@/);
  const confirmed = await driver('free','#type=signup',true,{storage});
  assert.deepEqual(confirmed.screens,['home','fleet']);
  assert.equal(storage.size,0);
  for(const suffix of ['?plan=fleet','?fleet=return','?fleet=cancel']) {
    const fleet = await driver('free',suffix);
    assert.deepEqual(fleet.screens,['home','fleet']);
    assert.deepEqual(fleet.calls,[]);
  }
  assert.match(html,/href="\.\/app\.html\?plan=fleet"/);
});

test('failed email offers a manual enquiry with no credentials or automatic payment', async () => {
  assert.doesNotMatch(html,/Ask about the Owner-Driver plan|Owner-Driver%20enquiry/i);
  assert.match(html,/id="owner-subscribe"[^>]+>Subscribe now/);
  assert.match(html,/Try the free demo/);
  for (const [route,plan] of [['fleet','Fleet HQ'],['owner-driver','Owner-Driver']]) {
    const user = await driver(null,'?plan='+route,true,{signUpError:{status:500,message:'SMTP failure'}});
    user.field('cloudEmail').value='driver@example.invalid';
    user.field('cloudPassword').value='private-fixture';
    await user.field('cloudSignUp').onclick();
    assert.match(user.field('cloudAuthMessage').textContent,/Email delivery failed/);
    const help = user.field('cloudEmailHelp');
    assert.equal(help.hidden,false);
    assert.equal(decodeURIComponent(help.href),'mailto:jeemswelding2@gmail.com?subject=TruckingCostr AU '+plan+' email help');
    assert.deepEqual(user.redirects,[]);
    assert.deepEqual(user.calls,[]);
  }
});
