import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../fleet.js',import.meta.url),'utf8');
const owned={id:'truckco',owner_id:'driver',name:'Sample Transport'};
const team={id:'other',owner_id:'someone',name:'Other Transport'};
async function fixture({route='?fleet=return',saved,rows=[owned],status='active',plan='covered',mobile=false}={}){
 const events=[],fields=new Map(),storage=new Map(),redirects=[];
 if(saved)storage.set('tc-fleet-checkout',JSON.stringify({fleet:saved,until:Date.now()+100000}));
 function element(){return {isConnected:true,innerHTML:'',textContent:'',children:[],querySelector:()=>element(),append(...kids){this.children.push(...kids)},replaceChildren(){this.children=[]}}}
 const get=id=>{if(!fields.has(id))fields.set(id,element());return fields.get(id)};
 const document={getElementById:get,createElement:element,querySelectorAll:()=>[]};
 const client={
  auth:{getUser:async()=>({data:{user:{id:'driver'}}})},
  from(table){
   let id;
   return {select(){return this},eq(_,x){id=x;return this},single:async()=>({data:rows.find(row=>row.id===id)}),
    order:async()=>({data:table==='fleets'?rows:table==='fleet_vehicles'?[{registration:'QLD',label:'Truck'}]:[]})}
  },
  rpc:async(name)=>{if(name==='fleet_access_v1'){events.push('access');return {data:plan}}return {data:[]}},
  functions:{invoke:async(name,{body})=>{events.push(body.action+' '+body.fleet);
   if(body.action==='checkout')return {data:{url:'https://checkout.stripe.com/'}};
   return status==='error'?{error:true}:{data:{state:status,trucks:1}};
  }}
 };
 const window={document,supabase:{createClient:()=>client},go(){},URL,location:{search:route,hash:'',assign:url=>redirects.push(url)},sessionStorage:{getItem:k=>storage.get(k),removeItem:k=>storage.delete(k),setItem:(k,v)=>storage.set(k,v)}};
 if(mobile)window.TruckingCostrNative={isNative:true};
 window.window=window;
 vm.runInNewContext(source,window);
 await window.fleetPage();
 return {window,get,events,storage,redirects};
}
test('return synchronises status before reading fleet access and never starts checkout',async()=>{
 const f=await fixture({rows:[owned,team,{...owned,id:'second'}],saved:owned.id});
 assert.deepEqual(f.events,['status truckco','access']);
 assert.match(f.get('fleetBody').innerHTML,/Add fleet job/);
 assert.doesNotMatch(f.get('fleetBody').innerHTML,/request a quote|subject=Fleet%20quote/i);
 assert.equal(f.storage.size,0);
 assert.deepEqual(f.redirects,[]);
});
test('pending payment does not offer a second checkout or unlock jobs',async()=>{
 for(const status of ['inactive','pending','incomplete']){
  const f=await fixture({plan:'restricted',status});
  assert.doesNotMatch(f.get('fleetBody').innerHTML,/Add fleet job/);
  assert.match(f.get('fleetBilling').textContent,/Do not pay again/);
  await f.get('fleetBilling').children[0].onclick();
  assert.deepEqual(f.events,['status truckco','access','status truckco','access']);
 }
});
test('Stripe status never overrides restricted database access',async()=>{
 const f=await fixture({plan:'restricted'});
 assert.doesNotMatch(f.get('fleetBody').innerHTML,/Add fleet job/);
});
test('no checkout on cancellation, ambiguous fleet, forged saved team or unavailable billing',async()=>{
 for(const opts of [{route:'?fleet=cancel',saved:owned.id},{saved:team.id,rows:[team,owned,{...owned,id:'second'}]},{rows:[team]}]){
  const f=await fixture(opts);assert.deepEqual(f.events,[]);assert.deepEqual(f.redirects,[]);
 }
 const f=await fixture({plan:'restricted',status:'error'});
 assert.match(f.get('fleetBilling').textContent,/unavailable/);assert.deepEqual(f.redirects,[]);
});
test('deliberate checkout remembers only the selected fleet and an expiry',async()=>{
 const f=await fixture({plan:'restricted',status:'inactive',route:'?plan=fleet'});
 await f.window.fleetOpen(owned.id);
 assert.equal(f.storage.size,0);
 await f.get('fleetBilling').children[0].onclick();
 assert.deepEqual(f.events,['status truckco','access','checkout truckco']);
 const saved=JSON.parse(f.storage.get('tc-fleet-checkout'));
 assert.deepEqual(Object.keys(saved).sort(),['fleet','until']);
 assert.equal(saved.fleet,owned.id);assert.equal(f.redirects.length,1);
});
test('members never invoke owner billing',async()=>{
 const f=await fixture({rows:[team],route:''});
 await f.window.fleetOpen(team.id);
 assert.deepEqual(f.events,['access']);
});
