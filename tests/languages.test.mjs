import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const codes = ['ar','bn','de','el','es','fil','fr','gu','hi','id','it','mi','ne','pa','pl','pt','ru','si','sm','ta','te','th','to','ur','vi','zh'];
const menu = html => html.match(/<select[^>]*id="tc-language"[^>]*>([\s\S]*?)<\/select>/)[1];

test('the website and driver app offer the same languages with Australian English first', () => {
  const options = menu(read('index.html'));
  assert.equal(options, menu(read('app.html')));
  const found = [...options.matchAll(/<option value="([^"]+)" lang="([^"]+)" dir="(ltr|rtl)">([^<]+)<\/option>/g)];
  assert.equal(found[0][1], 'en');
  assert.equal(found[0][2], 'en-AU');
  assert.deepEqual(found.slice(1).map(m => m[1]).sort(), codes);
  for (const [,code,lang,dir] of found) {
    assert.equal(lang.split('-')[0], code);
    assert.equal(dir, ['ar','ur'].includes(code) ? 'rtl' : 'ltr');
  }
});

test('every catalogue covers the same labels and preserves Australian prices', () => {
  const folder = 'assets/locales/';
  assert.deepEqual(readdirSync(new URL('../' + folder, import.meta.url)).sort(), codes.map(c => c + '.json'));
  const keys = Object.keys(JSON.parse(read(folder + 'es.json'))).sort();
  assert.ok(keys.length >= 426);
  for (const code of codes) {
    const data = JSON.parse(read(folder + code + '.json'));
    assert.deepEqual(Object.keys(data).sort(), keys);
    for (const [source, translation] of Object.entries(data)) {
      const tag = code + ' ' + source;
      assert.ok(translation.trim() && !translation.includes('�'), tag);
      const prices = s => (s.match(/A\$[0-9]+(?:[.,][0-9]{2})?/g) || []).map(x => x.replace(',','.')).sort();
      assert.deepEqual(prices(translation), prices(source), tag);
      if (source.includes('GST')) assert.ok(translation.includes('GST'), tag);
    }
    for (const key of ['Language','Open app','Sign in','New job profitability','Save expense']) {
      assert.notEqual(data[key],key,code + ' ' + key);
    }
  }
});

test('offline and native assets match the two pages and translation loader', () => {
  const packager = read('scripts/build-web.mjs');
  const shell = runInNewContext(read('sw.js') + '\nAPP_SHELL', {self:{addEventListener(){}}});
  for (const asset of ['assets/languages.css','assets/languages.js']) {
    assert.ok(packager.includes("'" + asset + "'"));
    const versioned = shell.find(s => s.startsWith('./' + asset + '?'));
    for (const html of ['index.html','app.html']) assert.ok(read(html).includes(versioned.slice(2)));
  }
  assert.ok(packager.includes("'assets/locales'"));
  const suffix = read('assets/languages.js').match(/\.json\?v=[\d-]+/)[0];
  for (const code of codes) assert.ok(shell.includes('./assets/locales/' + code + suffix));
});
