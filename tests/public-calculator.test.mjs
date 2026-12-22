import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {estimate} from '../assets/calculator.js';

const html = readFileSync(new URL('../truck-cost-calculator.html', import.meta.url), 'utf8');
const example = Object.fromEntries([...html.matchAll(/<input id="(\w+)"[^>]+value="([0-9.]+)"/g)]
  .map(([,key,value]) => [key, Number(value)]));
const close = (n, value) => assert.ok(Math.abs(n - value) < 1e-8, n + ' should equal ' + value);

test('the public form agrees with the worked Australian example', () => {
  const r = estimate(example);
  assert.equal(r.distance, 600);
  assert.equal(r.litres, 240);
  assert.equal(r.diesel, 504);
  assert.equal(r.allocated, 152.10);
  assert.equal(r.labour, 405);
  assert.equal(r.wear, 120);
  close(r.truckRate, 1.2935);
  close(r.total, 1211.10);
  close(r.jobRate, 2.0185);
  close(r.balance, 288.90);
  close(r.margin, 19.26);
  assert.equal(r.quote, 1424.83);
  assert.equal(r.rate, 2.85);
  for (const shown of ['$1,211.10', '$288.90', '$1,424.83', '$2.85']) assert.ok(html.includes(shown));
});

test('empty kilometres change the required loaded rate, holding time and tolls constant', () => {
  const r = estimate(example);
  const loadedOnly = estimate({...example, empty: 0});
  close(r.extra, 129.35);
  close(r.extra, r.total - loadedOnly.total);
  close(r.rateIncrease, .2587);
  assert.equal(loadedOnly.extra, 0);
  assert.ok(r.rate > loadedOnly.rate);
  const returnTrip = estimate({...example, empty: 500});
  assert.equal(returnTrip.distance, 1000);
  close(returnTrip.extra, 646.75);
  close(returnTrip.balance, -228.50);
});

test('km/L is equivalent to litres per 100 km and never counted twice', () => {
  const alternate = estimate({...example, burn: 2.5, kmPerLitre: true});
  assert.deepEqual(alternate, estimate(example));
});

test('margin is a share of revenue and each quote is rounded up independently', () => {
  for (const target of [0, 5, 10, 12.5, 15, 30, 99.99]) {
    const r = estimate({...example, target});
    const minimum = r.total / ((100 - target) / 100);
    for (const [actual, threshold] of [[r.quote,minimum], [r.rate,minimum / example.loaded]]) {
      assert.ok(actual + 1e-8 >= threshold);
      assert.ok(actual - 0.01 < threshold);
    }
  }
  assert.equal(estimate({...example, target: 0}).quote, 1211.10);
  const free = estimate({...example, offer: 0});
  assert.equal(free.margin, null);
  assert.equal(free.balance, -free.total);
});

test('incomplete, negative, non-finite and undefined ratios do not yield estimates', () => {
  for (const key of Object.keys(example)) {
    for (const value of [-1, Infinity, NaN, undefined, '']) {
      assert.equal(estimate({...example, [key]: value}), null);
    }
  }
  for (const invalid of [{target:100}, {annual:0}, {loaded:0}, {burn:0}, {offer:1, fixed:1e300}]) {
    assert.equal(estimate({...example, ...invalid}), null);
  }
});

test('the page offers a free demo and account review without a checkout or data submission', () => {
  assert.ok(html.includes('href="./app.html?demo=1"'));
  assert.ok(html.includes('href="./app.html?plan=owner-driver"'));
  assert.doesNotMatch(html, /<form[^>]+action=|<input[^>]+name=|checkout\.stripe/);
  const source = readFileSync(new URL('../assets/calculator.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /fetch\(|localStorage|sessionStorage|sendBeacon|XMLHttpRequest/);
  for (const [,id] of source.matchAll(/(?:get|set)\('([^']+)'/g)) assert.ok(html.includes('id="' + id + '"'), id);
});

import vm from 'node:vm';
test('calculator paints results, updates the empty leg, changes fuel units and clears invalid quotes', () => {
  const els = {};
  for (const m of html.matchAll(/ id="([^"]+)"/g)) {
    const id = m[1];
    els[id] = {
      id,defaultValue:String(example[id] ?? ''),value:String(example[id] ?? ''),style:{},dataset:{},
      validity:{valid:true},get valueAsNumber(){return Number(this.value)},
      labels:[{textContent:id}],setAttribute(){},removeAttribute(){},
      addEventListener(event,fn){this[event]=fn}
    };
  }
  const js=readFileSync(new URL('../assets/calculator.js',import.meta.url),'utf8');
  vm.runInNewContext(js.replace('export function estimate','function estimate'),{
    document:{getElementById:id=>els[id]},window:{addEventListener(){}}
  });
  assert.equal(els.workspace.hidden,false);
  assert.equal(els.balance.textContent,'$288.90');
  assert.equal(els.quote.textContent,'$1,424.83');
  assert.equal(els.rate.textContent,'$2.85');
  assert.match(els.share.style.width,/^83\.33/);
  els.empty.value='500';
  els.inputs.input();
  assert.equal(els.balance.textContent,'-$228.50');
  assert.match(els.status.textContent,/Loss/);
  els.units.value='perL';
  els.units.change();
  assert.equal(els.burn.value,'2.5');
  assert.equal(els.balance.textContent,'-$228.50');
  els.loaded.validity.valid=false;
  els.inputs.input();
  assert.equal(els.numbers.hidden,true);
  assert.equal(els.balance.textContent,'Check entries');
});
