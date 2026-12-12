import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const page = readFileSync(new URL('../index.html',import.meta.url),'utf8');
const section = page.split('id="pricing"')[1].split('</section>')[0];
test('web and fleet monthly prices retain cents, capacity and GST', () => {
  assert.match(section,/A\$14\.99/);
  assert.match(section,/A\$16\.49/);
  const rows = [...section.matchAll(/<th scope="row">(\d+)<\/th><td>\$([\d,]+)<\/td><td>\$([\d,.]+)<\/td>/g)]
    .map(m=>m.slice(1).map(s=>Number(s.replaceAll(',',''))));
  assert.deepEqual(rows,[[5,195,214.5],[10,370,407],[25,875,962.5],[50,1650,1815],[100,3100,3410]]);
  for (const [,base,gross] of rows) assert.equal(Math.round(gross*100),base*110);
});
test('enterprise and fleet plans have an enquiry route without direct payment', () => {
  assert.match(section,/101\+.*Custom quote/);
  assert.match(section,/mailto:.*fleet%20quote/);
  assert.doesNotMatch(section,/buy\.stripe|checkout\.stripe|Pricing pending/i);
  assert.match(section,/minimum-term/);
});
