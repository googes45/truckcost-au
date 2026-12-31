import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),process.env.TC_SOURCE||'..');
const read=f=>readFileSync(path.join(root,f),'utf8');
const html=read('app.html'),auth=read('cloud-auth.js');
const script=html.split('<script>').find(x=>x.includes('function saveJob()')).split('</script>')[0];
const tick=()=>new Promise(r=>setImmediate(r));
const truck={id:4,name:'Test',fuelKmL:2.5,fuelPrice:2};
function store(){
  return {cache:new Map(),writes:0,db:{A:{updated_at:'2026-12-01T00:00:00Z',workspace:{vehicles:[truck],jobs:[{id:15}]}}}};
}
async function open(s,user='A',mode=''){
 const fields={},queue=new Map(),timers=new Map(),prompts=[],watch=[];
 let seq=0,listener,clock=Date.now();
 const FakeDate=class extends Date { constructor(...args){super(...(args.length?args:[clock]))} static now(){return clock} };
 const el=k=>fields[k]??={value:'',children:[],classList:{add(){},remove(){},contains(){return false}},style:{},remove(){},querySelector:el,querySelectorAll:()=>[],append(){},insertAdjacentHTML(){},addEventListener(){}};
 const client={
  auth:{onAuthStateChange(fn){listener=fn},getSession:async()=>({data:{session:{user:{id:user,email:user+'@example.invalid'}}}}),signOut:async()=>{listener('SIGNED_OUT');return {}}},
  functions:{invoke:async()=>({data:{state:'none'}})},
  from(table){
   let cmd,body,filter={};
   return {select(){return this},eq(k,v){filter[k]=v;return this},
    upsert(row,opts){assert.equal(opts.ignoreDuplicates,true);body=row;cmd='insert';return this},
    update(row){body=row;cmd='update';return this},
    async maybeSingle(){
     if(table!=='user_workspaces')return {data:null};
     const id=filter.user_id||body.user_id;assert.equal(id,user);
     if(!cmd)return {data:structuredClone(s.db[id]||null)};
     s.writes++;
     if(s.wait)await s.wait;
     if(s.denied)return {error:{code:'42501'}};
     if(cmd==='insert'?!!s.db[id]:s.db[id]?.updated_at!==filter.updated_at)return {data:null};
     s.db[id]=structuredClone(body);return {data:{updated_at:body.updated_at}};
    }
   }
  }
 };
 const env={Date:FakeDate,URL,URLSearchParams,location:new URL('https://example.invalid/app'+mode),isSecureContext:true,
  supabase:{createClient:()=>client},navigator:{geolocation:{watchPosition(ok,err){watch.push({ok,err});return watch.length},clearWatch(){}}},
  localStorage:{getItem:k=>s.cache.get(k)??null,setItem(k,v){if(s.full)throw Error('quota');s.cache.set(k,v)},removeItem:k=>s.cache.delete(k)},
  document:{getElementById:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener:(k,v)=>queue.set(k,v),documentElement:el('doc')},
  confirm(){return prompts.shift()??false},setTimeout(f,d){timers.set(++seq,{f,d});return seq},clearTimeout(k){timers.delete(k)},addEventListener(){},requestAnimationFrame:f=>f(),scrollTo(){}};
 env.window=env;
 for(const key of 'jd jn jv jr jf jfp jt jdr jo'.split(' '))env[key]=el(key);
 const ctx=vm.createContext(env),run=src=>vm.runInContext(src,ctx);
 run(script);
 run('render=()=>{};releaseReceipt=()=>{};');
 run(auth);
 await tick();
 let time=100000;
 return {env,run,el,watch,prompts,get state(){return run('state')},
   advance(ms){clock+=ms},
   fix(lon,accuracy=5,delta=1000){clock+=delta;watch.at(-1).ok({coords:{latitude:0,longitude:lon,speed:15,accuracy},timestamp:time+=delta})},
   add(name){env.jobModal();env.jv.value='4';env.jn.value=name;env.jr.value='1500';env.jd.value='600';env.loadJobFuel();env.saveJob()},
   expire(){listener('SIGNED_OUT')},
   async flush(){for(const [k,{f,d}] of timers)if(d===900){timers.delete(k);f()}await tick()}
 };
}
test('before debounce, fresh session keeps the pending job; successful write then fresh sign-in',async()=>{
 const s=store(),a=await open(s);a.add('16');assert.equal(s.writes,0);
 const b=await open(s);assert.equal(b.state.jobs[1].name,'16');await b.flush();
 assert.equal(s.db.A.workspace.jobs[1].name,'16');await b.env.signOut();
 assert.equal((await open(s)).state.jobs[1].name,'16');
});
test('write denial: keep on device, isolate user, protect restore and signout',async()=>{
 const s=store();s.denied=true;
 const a=await open(s);a.add('17');await a.flush();assert.match(a.el('cloudStatus').textContent,/DEVICE ONLY/);
 await a.env.signOut();assert.equal(a.state.jobs.length,2);assert.equal(a.run('localBackupContext()'),null);
 a.prompts.push(true);await a.env.signOut();assert.equal(a.state.jobs.length,0);
 assert.equal((await open(s,'B')).state.jobs.length,0);
 assert.equal((await open(s,'A','?demo=1')).state.jobs.length,0);
 const b=await open(s);assert.equal(b.state.jobs[1].name,'17');assert.equal(s.db.A.workspace.jobs.length,1);
 b.expire();assert.equal((await open(s)).state.jobs[1].name,'17');
});
test('server changed and local changed: no replacement in either direction',async()=>{
 const s=store(),a=await open(s);a.add('18');s.db.A.updated_at='2026-12-15T12:00:00Z';s.db.A.workspace.jobs.push({id:99});
 await a.flush();assert.match(a.el('cloudStatus').textContent,/CONFLICT/);
 const b=await open(s);await b.flush();assert.equal(b.state.jobs[1].name,'18');assert.equal(s.db.A.workspace.jobs[1].id,99);assert.equal(s.writes,1);
});
test('older acknowledgement cannot erase a later job',async()=>{
 const s=store(),a=await open(s);let complete;s.wait=new Promise(r=>complete=r);
 a.add('first');await a.flush();a.add('second');complete();await tick();await tick();
 assert.equal((await open(s)).state.jobs[2].name,'second');
});
test('quota and stale tab do not claim job saved or overwrite pending records',async()=>{
 const s=store(),a=await open(s),b=await open(s);a.add('mine');b.add('stale');
 assert.match(b.el('cloudStatus').textContent,/NOT SAVED/);s.full=true;a.add('full');assert.match(a.el('cloudStatus').textContent,/NOT SAVED/);
 s.full=false;const c=await open(s);assert.equal(c.state.jobs.length,2);assert.equal(c.state.jobs[1].name,'mine');
});
test('existing unsigned revision difference is held; legacy with no remote syncs safely',async()=>{
 for(const fresh of [true,false]){
  const s=store();if(fresh)delete s.db.A;
  s.cache.set('truckcost_au_v1',JSON.stringify({user:{id:'A'},vehicles:[truck],jobs:[{id:16}]}));
  const a=await open(s);await a.flush();assert.equal(a.state.jobs[0].id,16);assert.equal(s.db.A.workspace.jobs[0].id,fresh?16:15);
 }
});
for(const kind of ['one','poor','pause','reload','jump','timeout','late-start','early-end','clean','legacy']){
 test('Trip Recorder → job: '+kind,async()=>{
  const s=store();let a=await open(s);a.env.startTrip();if(kind==="late-start")a.advance(31000);a.fix(0);if(kind!=='one')a.fix(.009);
  if(kind==='pause')a.env.pauseTrip();
  if(kind==='reload')a=await open(s);
  if(kind==='pause'||kind==='reload'){assert.equal(a.state.activeTrip.status,'paused');a.env.resumeTrip()}
  if(['poor','pause','reload'].includes(kind)){for(let i=0;i<3;i++)a.fix(.02,100);a.fix(.03);a.fix(.039)}
  if(kind==='jump')a.fix(.04);
  if(kind==='timeout')a.fix(.018,5,31000);
  if(kind==="early-end")a.advance(31000);
  a.env.stopTrip();const t=a.state.trips[0];if(kind==='legacy')delete t.gpsContinuous;
  a.env.renderTripRecorder();a.env.jobFromTrip(t.id);a.env.jr.value='1500';a.env.saveJob();
  if(kind==='clean'){assert.equal(a.state.jobs[1].distance,1);return}
  assert.match(a.el('tripHistory').innerHTML,/Enter total km manually/);
  assert.equal(a.env.jd.value,'');assert.equal(a.state.jobs.length,1);assert.equal(a.el('jp').textContent,'—');
  a.env.jd.value='600';a.env.saveJob();assert.equal(a.state.jobs[1].distance,600);
 });
}

test('failed local save blocks sign-out even when the preceding revision is synced',async()=>{
 const s=store(),a=await open(s);s.full=true;a.add('unsaved');
 await a.env.signOut();assert.equal(a.state.jobs.length,1);assert.match(a.el('toast').textContent,/not saved.*cannot be restored/);
 s.full=false;a.add('retry');await a.flush();await a.env.signOut();assert.equal(a.state.jobs.length,0);
});
test('different-user legacy cache is preserved even after sign-out and blocks local restore',async()=>{
 const s=store();const legacy=JSON.stringify({user:{id:'A'},vehicles:[truck],jobs:[{id:16}]});s.cache.set('truckcost_au_v1',legacy);
 const b=await open(s,'B');assert.equal(b.state.jobs.length,0);await b.env.signOut();
 assert.equal(s.cache.get('truckcost_au_v1'),legacy);assert.equal(b.run('localBackupContext()'),null);
 b.env.save();assert.equal(s.cache.get('truckcost_au_v1'),legacy);
 const a=await open(s,'A');assert.equal(a.state.jobs[0].id,16);
});
test('distinct same-owner legacy and pending copies never silently overwrite one another',async()=>{
 const s=store(),a=await open(s);a.add('pending');const key='tc-pending-v1:A',pending=s.cache.get(key);
 const legacy=JSON.stringify({user:{id:'A'},vehicles:[truck],jobs:[{id:99}]});s.cache.set('truckcost_au_v1',legacy);
 const b=await open(s);assert.match(b.el('cloudAuthMessage').textContent,/Two different device copies/);
 assert.equal(s.cache.get('truckcost_au_v1'),legacy);assert.equal(s.cache.get(key),pending);assert.equal(s.writes,0);
});
