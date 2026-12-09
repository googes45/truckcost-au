import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const source = await readFile(new URL('../home-route.js', import.meta.url), 'utf8');
function route(url, installed = false) {
  const location = new URL(url);
  let destination = null;
  location.replace = next => { destination = next; };
  vm.runInNewContext(source, { URL, URLSearchParams, location, window: { matchMedia: () => ({ matches: installed }) }, navigator: {} });
  return destination;
}
test('ordinary visitors and feature anchors stay on the public homepage', () => {
  for (const suffix of ['', '#features', '#pricing', '?utm_source=google']) {
    assert.equal(route('https://truckingcostrau.com.au/' + suffix), null);
  }
});
test('existing email links preserve recovery tokens and errors at the app route', () => {
  for (const suffix of ['#access_token=test&refresh_token=test&type=recovery', '?code=test', '#error=access_denied&error_description=Expired']) {
    assert.equal(route('https://truckingcostrau.com.au/' + suffix), 'https://truckingcostrau.com.au/app.html' + suffix);
  }
});
test('callbacks stay on their origin and support GitHub project paths', () => {
  assert.equal(route('https://example.github.io/truckcost-au/index.html?code=test&redirect=https://other.example'), 'https://example.github.io/truckcost-au/app.html?code=test&redirect=https://other.example');
});
test('existing installed apps still open the workspace', () => {
  assert.equal(route('https://truckingcostrau.com.au/', true), 'https://truckingcostrau.com.au/app.html');
});
test('homepage and installed-app entry points have separate purposes', async () => {
  const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const app = await readFile(new URL('../app.html', import.meta.url), 'utf8');
  const manifest = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  assert.match(home, /<h1>Know your costs\./);
  assert.doesNotMatch(home, /id="login"/);
  assert.match(home, /href="\.\/app.html"/);
  assert.match(home, /rel="canonical" href="https:\/\/truckingcostrau.com.au\/"/);
  assert.match(app, /id="login"/);
  assert.equal(manifest.start_url, './app.html');
  assert.equal(manifest.id, './');
});
test('per-kilometre prices retain cents and fractional tyre costs', async () => {
  const app = await readFile(new URL('../app.html', import.meta.url), 'utf8');
  const formatter = app.match(/const moneyRate=([^;]+);/)[1];
  const format = vm.runInNewContext('(' + formatter + ')', { Intl });
  assert.equal(format(0.064027), '$0.064');
  assert.equal(format(1.498), '$1.498');
  assert.equal(format(0), '$0.00');
});
