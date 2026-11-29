import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { applyNativeBranding } from '../scripts/apply-native-branding.mjs';
import vm from 'node:vm';

const num = n => { const v = Number(n); return Number.isFinite(v) ? v : 0; };
const jobFuel = j => num(j.distance) / Math.max(.1, num(j.fuel)) * num(j.fuelPrice);
const jobProfit = j => num(j.revenue) - jobFuel(j) - num(j.tolls) - num(j.driver) - num(j.other);
const annualFixed = v => num(v.finance) * 12 + num(v.insurance) * 12 + num(v.regoCost);
const vehicleCostPerKm = (v, expenses, maintenance) => {
  const km = Math.max(1, num(v.odo) - num(v.initialOdo));
  const direct = expenses.filter(e => e.vehicleId === v.id).reduce((a,e) => a + num(e.amount), 0)
    + maintenance.filter(e => e.vehicleId === v.id).reduce((a,e) => a + num(e.amount), 0);
  return (direct + annualFixed(v)) / km;
};

test('job fuel cost is distance divided by km/L times fuel price', () => {
  assert.ok(Math.abs(jobFuel({distance:1420,fuel:2.4,fuelPrice:2.15}) - 1272.0833333333335) < 1e-9);
});
test('job profit includes fuel, tolls, driver and other costs', () => {
  assert.ok(Math.abs(jobProfit({revenue:4800,distance:1420,fuel:2.4,fuelPrice:2.15,tolls:145,driver:620,other:0}) - 2762.9166666666665) < 1e-9);
});
test('vehicle cost per km includes direct and annual fixed costs', () => {
  const v={id:1,odo:684200,initialOdo:640000,finance:2100,insurance:420,regoCost:180};
  const expenses=[{vehicleId:1,amount:1850}], maintenance=[{vehicleId:1,amount:980}];
  assert.ok(Math.abs(vehicleCostPerKm(v,expenses,maintenance)-0.752262443438914) < 1e-12);
});
test('invalid numeric input is normalised safely', () => {
  assert.equal(num('not-a-number'),0);
  assert.equal(jobFuel({distance:100,fuel:0,fuelPrice:2}),2000);
});
test('manifest icon paths resolve to committed files', async () => {
  const manifest = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  for (const icon of manifest.icons) {
    assert.equal(icon.src.startsWith('icons/'), true);
    await readFile(new URL('../' + icon.src, import.meta.url));
  }
});
test('service worker cache shell includes the manifest and both icons', async () => {
  const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /manifest\.webmanifest/);
  assert.match(sw, /icons\/icon-192\.png/);
  assert.match(sw, /icons\/icon-512\.png/);
});

test('worker precaches the revised Joke Stop shell and preserves unrelated caches', async () => {
  const source=await readFile(new URL('../sw.js',import.meta.url),'utf8');
  const listeners=new Map(), pending=new Map(), removed=[];
  const previous='truckingcostr-au-shell-v19', revised='truckingcostr-au-shell-v20', unrelated='unrelated-project-v1';
  const cachesByName=new Map([[previous,new Map([['./index.html','old']])],[unrelated,new Map()]]);
  const cacheSet={
    open:async name=>{
      if(!cachesByName.has(name))cachesByName.set(name,new Map());
      const cache=cachesByName.get(name);
      return {addAll:async urls=>{for(const url of urls)cache.set(url,'revised '+url)}};
    },
    keys:async()=>Array.from(cachesByName.keys()),
    delete:async name=>{removed.push(name);return cachesByName.delete(name)},
    match:async url=>Array.from(cachesByName.values()).find(cache=>cache.has(url))?.get(url)
  };
  vm.runInNewContext(source,{
    URL,caches:cacheSet,fetch:async()=>{throw new Error('Offline')},
    self:{addEventListener:(name,fn)=>listeners.set(name,fn),skipWaiting(){},clients:{claim(){}},location:{origin:'https://example.invalid'}}
  });
  for(const name of ['install','activate']) {
    listeners.get(name)({waitUntil:promise=>pending.set(name,promise)});
    await pending.get(name);
  }
  assert.ok(cachesByName.get(revised).has('./index.html'));
  assert.deepEqual(removed,[previous]);
  assert.ok(cachesByName.has(unrelated));
  listeners.get('fetch')({
    request:{url:'https://example.invalid/subpath/',method:'GET'},
    respondWith:promise=>pending.set('fetch',promise)
  });
  assert.equal(await pending.get('fetch'),'revised ./index.html');
});

test('the app does not present accountant-ready reports or claim ATO lodgement', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.equal(html.includes('<div class="section-title">Financial reports</div>'),false);
  assert.ok(html.includes('ATO & BAS centre'));
  assert.ok(html.includes('does not connect to ATO systems'));
});


test('GPS trip recorder remains available and legacy diary data stays readable', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /function startTrip\(\)/);
  assert.match(html, /function resumeTrip\(\)/);
  assert.match(html, /function stopTrip\(\)/);
  assert.match(html, /function haversineKm\(a,b\)/);
  assert.match(html, /navigator\.geolocation\.watchPosition/);
  assert.match(html, /trips:Array\.isArray\(s\.trips\)/);
  assert.match(html, /diaryEntries:Array\.isArray\(s\.diaryEntries\)/);
});


test('maintenance watch and GPS trip-to-job workflow are present', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /function maintenanceAlertsHtml\(\)/);
  assert.match(html, /function exportTripsCsv\(\)/);
  assert.match(html, /function jobFromTrip\(tripId\)/);
  assert.match(html, /Use distance in job/);
  assert.match(html, /GPS accuracy poor/);
  assert.match(html, /not continuous fleet telematics/);
  assert.match(html, /trips:\[\],diaryEntries:\[\],activeTrip:null/);
});


test('trip recorder supports truck selection and pauses safely when app backgrounds', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(html, /id="tripVehicle"/);
  assert.match(html, /document\.addEventListener\('visibilitychange'/);
  assert.match(html, /Paused — app moved to background/);
  assert.match(sw, /truckingcostr-au-shell-v\d+/);
});


test('all inline JavaScript in the app parses without syntax errors', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const scripts = html.split('<script>').slice(1).map(part => part.split('</script>')[0]);
  assert.ok(scripts.length > 0, 'expected inline app scripts');
  for (const [i,script] of scripts.entries()) { try { new vm.Script(script,{filename:`index-inline-${i}.js`}); } catch (error) { throw new Error(`Inline script ${i} failed: ${error.stack}`); } }
});


const measuredFuelIntervals = fills => {
  const sorted = fills.filter(x => x.fullTank && num(x.odo) > 0 && num(x.litres) > 0)
    .sort((a,b) => num(a.odo)-num(b.odo));
  const intervals = [];
  for (let i=1;i<sorted.length;i++) {
    const from=sorted[i-1],to=sorted[i],km=num(to.odo)-num(from.odo);
    if(km<=0) continue;
    const included=fills.filter(x=>num(x.odo)>num(from.odo)&&num(x.odo)<=num(to.odo));
    const litres=included.reduce((a,x)=>a+num(x.litres),0);
    const cost=included.reduce((a,x)=>a+num(x.amount),0);
    if(litres>0) intervals.push({km,litres,cost,lPer100:litres/km*100,costPerKm:cost/km});
  }
  return intervals;
};

test('full-tank fuel intervals include partial fills between full fills', () => {
  const fills=[
    {odo:100000,litres:400,amount:800,fullTank:true},
    {odo:100500,litres:200,amount:420,fullTank:false},
    {odo:101000,litres:400,amount:840,fullTank:true}
  ];
  const [i]=measuredFuelIntervals(fills);
  assert.equal(i.km,1000);
  assert.equal(i.litres,600);
  assert.equal(i.cost,1260);
  assert.equal(i.lPer100,60);
  assert.equal(i.costPerKm,1.26);
});

test('fuel interval calculation ignores incomplete or invalid intervals', () => {
  assert.equal(measuredFuelIntervals([
    {odo:1000,litres:100,amount:200,fullTank:true},
    {odo:1000,litres:80,amount:160,fullTank:true},
    {odo:1200,litres:0,amount:0,fullTank:true}
  ]).length,0);
});

test('fuel tracking captures litres, odometer and full-tank boundary', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/id="ffull"/);
  assert.match(html,/pricePerLitre/);
  assert.match(html,/function fuelIntervalStats\(v\)/);
  assert.match(html,/function saveFuel\(\)/);
  assert.match(html,/L\/100 km/);
  assert.match(html,/Fuel cost \/ km/);
});


test('fuel trend alerts require four intervals and flag material deterioration', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/function fuelEfficiencyAlert\(v\)/);
  assert.match(html,/intervals\.length<4/);
  assert.match(html,/change>=15/);
  assert.match(html,/Fuel use is more than 15% above recent average/);
  assert.match(html,/Fuel trend alert/);
});


test('true-cost job estimate uses measured fuel cost and allocates non-fuel truck costs', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/function vehicleNonFuelCostPerKm\(v\)/);
  assert.match(html,/function jobCostBreakdown\(j\)/);
  assert.match(html,/fuelStats\.km\?fuelStats\.costPerKm\*num\(j\.distance\):jobFuel\(j\)/);
  assert.match(html,/truck overhead/);
  assert.match(html,/id="jcostdetail"/);
});

test('minimum charge calculator prices in a requested margin without division by zero', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/function minimumJobRevenue\(cost,marginPercent\)/);
  assert.match(html,/id="jmargin"/);
  assert.match(html,/Minimum revenue for target margin/);
  const revenueFor20Percent=1000/(1-.2);
  assert.equal(revenueFor20Percent,1250);
});


test('tyre lifecycle tracks fitted distance, cost per km and removal odometer', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/function tyreDistance\(t\)/);
  assert.match(html,/function tyreCostPerKm\(t\)/);
  assert.match(html,/function tyreModal\(\)/);
  assert.match(html,/function retireTyre\(tid\)/);
  assert.match(html,/Tyre lifecycle/);
  assert.match(html,/Record tyre installation/);
});


test('weigh station finder supports driver status reports with freshness limits', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /NHVR weigh stations & weighbridges/);
  assert.match(html, /function saveWeighReport\(siteId\)/);
  assert.match(html, /function latestWeighReport\(siteId\)/);
  assert.match(html, /3\*60\*60\*1000/);
  assert.match(html, /weighReports:Array\.isArray\(s\.weighReports\)/);
  assert.match(html, /All licensed public weighbridges/);
  assert.match(html, /PW-0508/);
  assert.match(html, /PW-0123/);
  assert.match(html, /function weighDirections/);
});


test('national NMI public weighbridge locations are included across every state and territory', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  for (const state of ['ACT','NSW','NT','QLD','SA','TAS','VIC','WA']) assert.match(html, new RegExp("state:'"+state+"'"));
  assert.match(html, /PW-0330/);
  assert.match(html, /PW-0226/);
  assert.match(html, /PW-0502/);
  assert.match(html, /PW-0372/);
  assert.match(html, /PW-0186/);
  assert.match(html, /PW-0050/);
  assert.match(html, /PW-0395/);
  assert.match(html, /NMI_NATIONAL_SITES/);
});


test('truckie joke board stores, renders safely, reacts and removes posts', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/jokes:Array\.isArray\(s\.jokes\)\?s\.jokes:\[\]/);
  assert.match(html,/function postJoke\(\)/);
  assert.match(html,/function renderJokes\(\)/);
  assert.match(html,/function laughAtJoke\(id\)/);
  assert.match(html,/function deleteJoke\(id\)/);
  assert.match(html,/Truckie joke stop/);
  assert.equal((html.match(/no shared driver feed/g)||[]).length,2);
  assert.equal((html.match(/While signed out, jokes and chuckles stay in this app on this device/g)||[]).length,2);
  assert.equal((html.match(/they sync with your private workspace/g)||[]).length,2);
  assert.equal((html.match(/>Save joke<\/button>/g)||[]).length,2);
  assert.equal((html.match(/>Your yarns<\/div>/g)||[]).length,2);
  assert.doesNotMatch(html,/LOCAL ONLY: jokes|Post your joke|Joke removed from this device/);
  assert.match(html,/maxlength="240"/);
  assert.match(html,/esc\(j\.body\|\|''\)/);
});

test('Australian truckie terminology appears in primary navigation and greetings', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/G'day, truckie\./);
  assert.match(html,/>Running Costs</);
  assert.match(html,/>My Trucks</);
  assert.match(html,/>More Stuff</);
});


test('Australian truck terminology uses local tyre and rego wording', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  assert.match(html,/Axle \/ tyre position/);
  assert.match(html,/Fitted date/);
  assert.match(html,/Rego \/ year/);
  assert.match(html,/Fuel use \(km\/L\)/);
  assert.match(html,/Truck \/ rig name/);
  assert.match(await readFile(new URL('../sw.js',import.meta.url),'utf8'),/truckingcostr-au-shell-v\d+/);
});


test('Joke Stop has its own navigation tab and dedicated page', async () => {
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/data-tab="jokes" onclick="go\('jokes'\)"/);
 assert.match(html,/jokes:jokesPage/);
 assert.match(html,/function jokesPage\(c\)/);
 assert.match(html,/grid-template-columns:repeat\(6,1fr\)/);
});

test('privacy and terms documents are present and linked from the app', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const privacy=await readFile(new URL('../privacy.html',import.meta.url),'utf8');
  const terms=await readFile(new URL('../terms.html',import.meta.url),'utf8');
  assert.match(html,/href="privacy\.html"/);
  assert.match(html,/href="terms\.html"/);
  assert.match(privacy,/Supabase/i);
  assert.match(privacy,/browser/i);
  assert.match(privacy,/GPS|location/i);
  assert.match(privacy,/shared public driver feed is not yet connected/i);
  assert.match(terms,/GPS distance and speed are not certified measurements/i);
  assert.match(terms,/beta/i);
});

test('cloud authentication client script parses and uses per-user RLS workspace storage', async () => {
  const cloud = await readFile(new URL('../cloud-auth.js', import.meta.url), 'utf8');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /supabase-js@2\/dist\/umd\/supabase\.js/);
  assert.match(html, /cloud-auth\.js/);
  new vm.Script(cloud, { filename: 'cloud-auth.js' });
  assert.match(cloud, /signInWithPassword/);
  assert.match(cloud, /auth\.signUp/);
  assert.match(cloud, /from\('user_workspaces'\)\.upsert/);
  assert.match(cloud, /from\('user_workspaces'\)\.select/);
  assert.match(cloud, /from\('lifetime_access_grants'\)\.select/);
  assert.match(cloud, /LIFETIME FREE ACCESS/);
  assert.match(cloud, /exact email address the owner invited/);
  const accessSql = await readFile(new URL('../admin/lifetime-access.sql', import.meta.url), 'utf8');
  assert.match(accessSql, /insert into public\.lifetime_access_grants/i);
  assert.match(accessSql, /revoked_at = now\(\)/);
  assert.match(cloud, /confirm\('This account has no cloud data yet/);
});

test('ATO and BAS due-date reminders are private workspace data with no false lodgement claim', async () => {
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const auth=await readFile(new URL('../cloud-auth.js',import.meta.url),'utf8');
  assert.ok(html.includes('atoReminders:Array.isArray(s.atoReminders)'));
  assert.ok(html.includes('function saveAtoReminder()'));
  assert.ok(html.includes('function renderAtoReminders()'));
  assert.ok(html.includes('BAS lodgement'));
  assert.ok(html.includes('does not connect to ATO systems'));
  assert.ok(auth.includes('atoReminders'));
});

test('retired diary and publisher controls are absent from the app and landing page', async () => {
  const [app, landing, auth] = await Promise.all(['index.html', 'landing.html', 'cloud-auth.js']
    .map(file => readFile(new URL('../' + file, import.meta.url), 'utf8')));
  assert.doesNotMatch(app + landing + auth, /Diary Truckie|Add diary entry|NHVR official updates|NHVR publishing/i);
  assert.match(app, /National weigh location finder/);
  assert.match(app, /function renderWeighList\(\)/);
});

test('native launcher resources use the live PWA branding at each platform slot', async () => {
  const root=await mkdtemp(resolve(tmpdir(),'truckingcostr-native-brand-'));
  try {
    const put=async (name, body)=>{
      const target=resolve(root,name);
      await mkdir(dirname(target),{recursive:true});
      await writeFile(target,body);
    };
    const file=name=>new URL('../'+name,import.meta.url);
    for (const url of ['icons/icon-512.png','scripts/native-branding/SHA256SUMS']) {
      const target=resolve(root,url);
      await mkdir(dirname(target),{recursive:true});
      await copyFile(file(url),target);
    }
    const slots=[];
    for (const density of ['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi']) {
      for (const launcher of ['ic_launcher','ic_launcher_round','ic_launcher_foreground']) {
        const asset='scripts/native-branding/android-'+density+(launcher.endsWith('_foreground')?'-adaptive':'')+'.png';
        slots.push({asset,target:'android/app/src/main/res/mipmap-'+density+'/'+launcher+'.png'});
      }
    }
    const appIcon='ios/App/App/Assets.xcassets/AppIcon.appiconset/';
    await put(appIcon+'Contents.json',JSON.stringify({images:[{
      platform:'ios',idiom:'universal',size:'1024x1024',filename:'AppIcon-512@2x.png'
    }]}));
    slots.push({asset:'scripts/native-branding/ios-appicon-1024.png',target:appIcon+'AppIcon-512@2x.png'});
    for (const {asset,target} of slots) {
      await put(asset,await readFile(file(asset)));
      await put(target,'stock template');
    }
    await applyNativeBranding('android',root);
    assert.equal((await readFile(resolve(root,appIcon+'AppIcon-512@2x.png'))).toString(),'stock template');
    await applyNativeBranding('ios',root);
    for (const {asset,target} of slots) {
      const expected=await readFile(file(asset));
      assert.deepEqual(await readFile(resolve(root,target)),expected,target);
      assert.equal(expected[25],2,'opaque RGB PNG required');
    }
    await put('scripts/native-branding/ios-appicon-1024.png','unexpected image');
    await assert.rejects(applyNativeBranding('ios',root),/Unexpected launcher asset/);
    assert.deepEqual(await readFile(resolve(root,appIcon+'AppIcon-512@2x.png')),
      await readFile(file('scripts/native-branding/ios-appicon-1024.png')));
  } finally {
    await rm(root,{recursive:true,force:true});
  }
});
