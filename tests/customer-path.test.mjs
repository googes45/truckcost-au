import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const home=read('index.html');
test('the first homepage action opens an isolated demo, with signup and a load quote available separately',()=>{
  const hero=home.split('<section class="hero">')[1].split('</section>')[0];
  assert.equal(hero.match(/href="([^"]+)"/)[1],'./app.html?demo=1');
  assert.match(hero,/href=".\/truck-cost-calculator.html"/);
  assert.doesNotMatch(hero,/custom-colour|app.html">Try/);
  assert.doesNotMatch(home,/Planned asset identification/);
  assert.ok(home.indexOf('id="road-colour"')>home.indexOf('id="pricing"'));
  assert.match(home,/<iframe[^>]+src=".\/app.html\?demo=1"/);
  assert.match(read('cloud-auth.js'),/href=".\/app.html\?demo=1"/);
});
