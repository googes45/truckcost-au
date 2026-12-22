import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { deviceMode, callbackSuffix, connectLocation, createExports } from '../scripts/native-services.js';

const next=()=>new Promise(resolve=>setImmediate(resolve));
test('only explicit local or demo routes open device workspaces',()=>{
  const mode=s=>deviceMode(new URL('https://localhost/'+s));
  assert.equal(mode('?device=local'),'local');
  assert.equal(mode('?device=demo'),'demo');
  for(const route of ['', '?device=user','?device=local#type=recovery','?device=local&plan=fleet','?code=sample']) assert.equal(mode(route),'');
});
test('native callbacks only carry auth fields on the registered host and path',()=>{
  const valid='truckingcostrau://auth/callback';
  for(const raw of ['invalid','https://auth/callback?code=x','truckingcostrau://other/callback?code=x',
    'truckingcostrau://auth:4/callback?code=x','truckingcostrau://auth/callback2?code=x',
    valid+'?plan=fleet',valid+'#access_token=example',valid+'?device=local']) assert.equal(callbackSuffix(raw),'');
  assert.equal(callbackSuffix(valid+'?code=sample&device=local'),'?'+'code=sample');
  const hash='#access_token=fixture&refresh_token=sample&type=recovery';
  assert.equal(callbackSuffix(valid+'?plan=fleet'+hash),hash);
  assert.equal(callbackSuffix(valid+'#error_code=otp_expired'),'#error_code=otp_expired');
});
test('a late watch ID and callbacks cannot revive a paused trip',async()=>{
  const released=[],updates=[];
  let deliver,finish;
  const provider=connectLocation({
    watchPosition:(_,callback)=>new Promise(resolve=>{deliver=callback;finish=resolve}),
    clearWatch:async ({id})=>released.push(id)
  });
  provider.watchPosition(p=>updates.push(p),e=>updates.push(e));
  await next();provider.clearAll();deliver({coords:{}});deliver(null,{code:1});finish('watch1');
  await next();assert.deepEqual(released,['watch1']);assert.deepEqual(updates,[]);
});
test('watch failure clears native resources once and suppresses duplicate fixes',async()=>{
  let callback;const cleared=[],failures=[];
  const provider=connectLocation({watchPosition:async(_,fn)=>{callback=fn;return '42'},
    clearWatch:async({id})=>cleared.push(id)});
  const id=provider.watchPosition(()=>assert.fail('unexpected point'),e=>failures.push(e.code));
  await next();callback(null,{code:1});callback({coords:{}});provider.clearWatch(id);
  assert.deepEqual(cleared,['42']);assert.deepEqual(failures,[1]);
});
test('exports use app cache and share only selected files, rejecting invalid paths',async()=>{
  const writes=[],shared=[],removed=[];
  const helper=createExports({files:{writeFile:async f=>{writes.push(f);return {uri:'file:///cache/'+f.path}},
    deleteFile:async f=>removed.push(f.path),
    readdir:async()=>({files:[{name:'1-truckingcostr-old.json'},{name:'other.txt'},{name:'99999999-truckingcostr-new.csv'}]})},
    share:{share:async f=>shared.push(f)},cache:'CACHE',utf8:'utf8',now:()=>100000000});
  await assert.rejects(helper.send('../other','data'));
  await helper.send('truckingcostr-test.csv','CSV');
  await helper.prune();
  assert.equal(writes[0].directory,'CACHE');assert.equal(writes[0].data,'CSV');
  assert.deepEqual(shared[0].files,['file:///cache/truckingcostr-exports/100000000-truckingcostr-test.csv']);
  assert.deepEqual(removed,['truckingcostr-exports/1-truckingcostr-old.json']);
});
test('cancelled share discards the temporary copy and can be retried',async()=>{
  let removed=0;
  const helper=createExports({files:{writeFile:async()=>({uri:'file:///sample'}),deleteFile:async()=>removed++},
    share:{share:async()=>{throw Error('cancelled')}}});
  for(let i=0;i<2;i++) await assert.rejects(helper.send('truckingcostr-au-backup.json','{}'));
  assert.equal(removed,2);
});
function recorder() {
  const html=readFileSync(new URL('../app.html',import.meta.url),'utf8');
  const watches=[],cleared=[];
  const state={vehicles:[{id:4}],activeTrip:null,trips:[]};
  const env={state,installed:{isNative:true},window:{isSecureContext:false},document:{getElementById:()=>null},
    save(){},renderTripRecorder(){},toast(){},veh:()=>null,num:Number,id:()=>123,
    gpsWatchId:null,gpsLastPoint:null,gpsStatus:'Stopped',
    navigator:{geolocation:{watchPosition:(ok,err)=>watches.push({ok,err})-1,clearWatch:id=>cleared.push(id)}}};
  vm.runInNewContext(html.slice(html.indexOf('function haversineKm'),html.indexOf('function renderTripRecorder()')),env);
  return {env,watches,cleared,state};
}
test('GPS ignores fixes after pause, gaps between segments and inaccurate points',()=>{
  const {env,state,watches,cleared}=recorder();let clock=100000;
  function fix(lon,accuracy=10){return {coords:{latitude:0,longitude:lon,accuracy,speed:10},timestamp:clock+=1000}}
  env.startTrip();watches[0].ok(fix(0));watches[0].ok(fix(.001));
  const initial=state.activeTrip.distanceKm;assert.ok(initial>.11&&initial<.12);
  env.pauseTrip();watches[0].ok(fix(.004));env.resumeTrip();
  watches[1].ok(fix(.007,100));watches[1].ok(fix(.009));
  assert.equal(state.activeTrip.distanceKm,initial);
  watches[1].ok(fix(.010));env.stopTrip();
  assert.ok(Math.abs(state.trips[0].distanceKm-initial*2)<0.0001);
  assert.equal(state.trips[0].points.length,4);assert.deepEqual(cleared,[0,1]);
});
test('denied GPS permission pauses instead of showing a false recording state',()=>{
  const {env,state,watches}=recorder();
  env.startTrip();watches[0].err({code:'OS-PLUG-GLOC-0003'});
  assert.equal(state.activeTrip.status,'paused');assert.match(env.gpsStatus,/allow location/);
  env.resumeTrip();assert.equal(watches.length,2);assert.equal(state.activeTrip.status,'recording');
});


import { localWriter } from '../scripts/native-services.js';
test('a full device retains its last save and warns until a successful retry',()=>{
  const warnings=[], cache=new Map();
  let full=false;
  const writer=localWriter((key,raw)=>{
    if(full)throw Error('quota');
    cache.set(key,raw);
  }, warning=>warnings.push(warning));
  const data={jobs:['previous']};
  assert.equal(writer.store('local',data),true);
  full=true;data.jobs.push('current');
  assert.equal(writer.store('local',data),false);
  assert.equal(writer.store('local',data),false);
  assert.equal(writer.pending,true);
  assert.deepEqual(JSON.parse(cache.get('local')).jobs,['previous']);
  assert.deepEqual(warnings,[true]);
  full=false;
  assert.equal(writer.store('local',data),true);
  assert.equal(writer.pending,false);
  assert.deepEqual(warnings,[true,false]);
  assert.deepEqual(JSON.parse(cache.get('local')),data);
});

test('GPS does not start if the first device write pauses recording',()=>{
  const {env,state,watches}=recorder();
  env.save=()=>{state.activeTrip.status='paused';return false};
  env.startTrip();
  assert.equal(watches.length,0);
  assert.equal(state.activeTrip.status,'paused');
});

function costFixture(distance) {
  const source=readFileSync(new URL('../app.html',import.meta.url),'utf8');
  const row={name:'Test load',vehicleId:1,date:'2026-12-08',distance:100,revenue:400,fuel:2,fuelPrice:2,tolls:10,other:0,driver:20};
  const state={vehicles:[{name:'Rig',id:1,odo:5000+distance,initialOdo:5000}],jobs:[row],
    expenses:[{date:row.date,vehicleId:1,amount:500,category:'Repairs'}],maintenance:[]};
  const ctx={state,num:v=>Number(v)||0,document:{getElementById:id=>({value:({reportFrom:'2026-12-01',reportTo:'2026-12-31'})[id]})},
    installed:{isNative:true,exportFile:(_,csv)=>csv}};
  vm.runInNewContext(source.slice(source.indexOf('function truckOverhead('),source.indexOf('function minimumJobRevenue(')),ctx);
  for(const name of ['veh','recordedKm','annualFixed','fuelIntervalStats','jobFuel','reportData','exportReportCsv']){
    const line=source.split('\n').find(l=>l.startsWith('function '+name+'('));
    vm.runInNewContext(line,ctx);
  }
  return {ctx,state,row};
}
test('a truck with no distance does not allocate all expenses to every kilometre',()=>{
  const {ctx,row}=costFixture(0);
  const b=ctx.jobCostBreakdown(row);
  assert.equal(b.hasDistance,false);
  assert.equal(b.overhead,0);
  assert.equal(b.profit,270);
  assert.equal(ctx.reportData().jobProfit,270);
});
test('measured fill costs and odometer-based overhead agree on jobs, totals and export',()=>{
  const {ctx,row,state}=costFixture(1000);
  for(const [odo,amount] of [[5000,80],[6000,600]]){
    state.expenses.push({vehicleId:1,date:row.date,category:'Fuel',odo,litres:amount/2,amount,fullTank:true});
  }
  const b=ctx.jobCostBreakdown(row),r=ctx.reportData();
  assert.equal(b.fuel,60);assert.equal(b.overhead,50);
  assert.equal(b.total,140);assert.equal(b.profit,260);
  assert.equal(r.jobProfit,b.profit);assert.equal(r.trucks[0].jobCosts,b.total);
  assert.match(ctx.exportReportCsv(),/"Test load","400","140.00","260.00"/);
});

test('each truck shows only its own tyres and waits for distance before quoting a rate',()=>{
  const {ctx,state}=costFixture(0);
  const src=readFileSync(new URL('../app.html',import.meta.url),'utf8');
  const view=src.slice(src.indexOf('function vehiclesPage('),src.indexOf('\n',src.indexOf('No vehicles yet.</p>')));
  Object.assign(ctx,{moneyRate:n=>String(n),money:String,esc:v=>String(v||''),tyreDistance:()=>0,
    fuelEfficiencyAlert:()=>({text:'Waiting'})});
  state.vehicles.push({id:2,odo:1000,initialOdo:0,finance:50,annualKm:10000,fuelKmL:2,fuelPrice:2});
  state.tyres=[{id:900,vehicleId:1,brand:'Example tyre',position:'Steer',status:'active',cost:800}];
  vm.runInNewContext(view,ctx);
  const page={};
  ctx.vehiclesPage(page);
  assert.equal(ctx.vehicleCostPerKm(state.vehicles[0]),null);
  assert.equal(ctx.vehicleCostPerKm(state.vehicles[1]),1.06);
  assert.equal(page.innerHTML.split('Example tyre').length,2);
});
