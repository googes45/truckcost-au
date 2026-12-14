import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const page = readFileSync(new URL('../index.html',import.meta.url),'utf8');
const section = page.split('id="pricing"')[1].split('</section>')[0];
test('web and fleet monthly prices retain cents, capacity and GST', () => {
  assert.match(section,/A\$14\.99/);
  assert.match(section,/A\$16\.49/);
  const rows = [...section.matchAll(/<th scope="row">(\d+)<\/th><td>\$([\d,.]+)<\/td><td>\$([\d,.]+)<\/td>/g)]
    .map(m=>m.slice(1).map(s=>Number(s.replaceAll(',',''))));
  assert.deepEqual(rows,[[5,70,77],[10,140,154],[25,350,385],[50,700,770],[100,1400,1540]]);
  for (const [,base,gross] of rows) assert.equal(Math.round(gross*100),Math.round(base*110));
});
test('fleet pricing opens Fleet HQ without a quote email or direct payment', () => {
  assert.match(section,/101\+.*Custom quote/);
  assert.doesNotMatch(section,/mailto:|Request a fleet quote/i);
  assert.match(section,/href="\.\/app\.html\?plan=fleet">Open Fleet HQ/);
  assert.doesNotMatch(section,/buy\.stripe|checkout\.stripe|Pricing pending/i);
  assert.match(section,/minimum-term/);
});

const app = readFileSync(new URL('../app.html', import.meta.url), 'utf8');
const home = readFileSync(new URL('../home.js', import.meta.url), 'utf8');
const estimate = home.slice(home.indexOf('function monthlyFleetCost('));
const context = { document: { getElementById: () => null } };
vm.runInNewContext(estimate, context);
const { monthlyFleetCost } = context;
test('every truck count has a monotonic price at or below Owner-Driver with GST rounded on the total', () => {
  let previous = 0;
  let previousAverage = 1499;
  for (let count = 1; count <= 100; count++) {
    const { net, gross } = monthlyFleetCost(count);
    assert.ok(Number.isSafeInteger(net));
    assert.ok(net > previous && net <= count * 1499);
    assert.equal(gross, Math.round(net * 110 / 100));
    assert.ok(net / count <= previousAverage + 1e-10);
    assert.equal(net, count * 1400);
    previousAverage = net / count;
    previous = net;
  }
  for (const count of [0, -1, 1.5, NaN, 101, 1000]) assert.equal(monthlyFleetCost(count), null);
});
test('monthly examples and the app agree with the public fleet estimator', () => {
  const examples = [[5,7000,7700],[10,14000,15400],[25,35000,38500],[50,70000,77000],[100,140000,154000]];
  const aud = cents => 'A$' + (cents / 100).toLocaleString('en-AU', {minimumFractionDigits: cents % 100 ? 2 : 0});
  for (const [count, net, gross] of examples) {
    assert.deepEqual({ ...monthlyFleetCost(count) }, { net, gross });
    if ([10, 100].includes(count)) {
      assert.ok(app.includes('A fleet of ' + count + ' costs ' + aud(net) + ' + GST a month (' + aud(gross) + ' including GST)'));
    }
  }
  assert.doesNotMatch(app, /Fleet Boss<\/b><strong>\$39\.99/);
  assert.doesNotMatch(section, /up to|truck limit shown/);
});
test('fleet estimate changes with the input and routes larger fleets to a quote', () => {
  const box = { hidden: true };
  const field = { valueAsNumber: 10, addEventListener(name, fn) { this.update = fn; } };
  const result = { replaceChildren(element, text) { this.textContent = element.textContent + ' ' + text; } };
  const elements = { 'fleet-count': field, 'fleet-result': result, 'fleet-estimate': box };
  vm.runInNewContext(estimate, { document: { getElementById: id => elements[id], createElement: () => ({}) } });
  assert.equal(box.hidden, false);
  for (const n of [1, 6, 16, 37, 70, 100]) {
    field.valueAsNumber = n;
    field.update();
    const price = monthlyFleetCost(n);
    const aud = new Intl.NumberFormat('en-AU', { style:'currency', currency:'AUD' });
    assert.ok(result.textContent.includes(aud.format(price.net/100) + ' before GST'));
    assert.ok(result.textContent.includes(aud.format(price.gross/100) + ' a month incl. GST'));
  }
  field.valueAsNumber = 101;
  field.update();
  assert.match(result.textContent, /custom quote/);
  field.valueAsNumber = NaN;
  field.update();
  assert.match(result.textContent, /whole number/);
});
