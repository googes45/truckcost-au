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
  assert.match(html, /href="\.\/app\.html">Try the free demo/);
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
async function driver(plan, suffix, enabled = true) {
  const session = plan ? { user: { id: 'fixture', email: 'driver@example.invalid' } } : null;
  const calls = [], screens = [], elements = new Map();
  const field = id => {
    if (!elements.has(id)) elements.set(id, {
      classList: { add() {}, remove() {} }, style: {}, isConnected: true,
      querySelector: field, focus() {}, scrollIntoView() {}
    });
    return elements.get(id);
  };
  const subscribe = { dataset: { ownerBilling: 'checkout' }, hidden: true };
  const manage = { dataset: { ownerBilling: 'portal' }, hidden: true };
  const client = {
    auth: { onAuthStateChange() {}, getSession: async () => ({ data: { session } }) },
    from: table => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({
      data: table === 'user_workspaces' ? { workspace: { jobs: [] } } : null
    }) }) }) }),
    functions: { invoke: async (name, options) => {
      calls.push([name, options.body.action]);
      return { data: { enabled, plan, manage: plan === 'owner' } };
    } }
  };
  const window = {
    supabase: { createClient: () => client }, save() {}, showApp() { screens.push('home'); },
    go: tab => screens.push(tab), requestAnimationFrame: callback => callback()
  };
  vm.runInNewContext(auth, {
    window, document: { getElementById: field, querySelectorAll: () => [subscribe, manage] },
    location: new URL('https://example.test/app.html' + suffix),
    normalise: data => data, state: {}, clearTimeout, setTimeout
  });
  await new Promise(resolve => setImmediate(resolve));
  return { calls, screens, subscribe, manage, field };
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
