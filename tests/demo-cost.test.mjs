import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../app.html',import.meta.url),'utf8');
const inline=source.split('<script>').slice(1).map(p=>p.split('</script>')[0]);
const script=inline.find(s=>s.includes('function demoState()'));
function runtime(search='?demo=1',hash='',native=undefined,preview=false){
  const dom=new Map(), scripts=[], writes=[], reads=[];
  const element=id=>{
    if(!dom.has(id)) dom.set(id,{classList:{add(){},remove(){}},querySelector(){return null},replaceChildren(){},innerHTML:'',textContent:''});
    return dom.get(id);
  };
  const ctx=vm.createContext({location:{search,hash},window:{TruckingCostrNative:native,scrollTo(){},...(preview?{self:{},top:{},name:'tc-dashboard-sample'}:{})},
    localStorage:{getItem:k=>{reads.push(k);return null}, setItem:(k,v)=>writes.push([k,v])},
    document:{documentElement:{classList:{add(){}}},addEventListener(){},querySelectorAll(){return []},querySelector(){return null},
      createElement:()=>({}),body:{append:el=>scripts.push(el.src)},getElementById:element}});
  vm.runInContext(script,ctx);
  vm.runInContext(inline.at(-1),ctx);
  return {ctx,scripts,reads,writes,element,state:vm.runInContext('state',ctx)};
}
const sampleRuntime=()=>runtime('?demo=1','',undefined,true);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} expected ${b}`);

test('public demo opens immediately and does not read, replace or upload real workspace data',()=>{
  const {ctx,scripts,reads,writes,element}=runtime();
  assert.equal(ctx.window.tcPublicDemo,true);
  assert.match(element('content').innerHTML,/Add your first truck to begin/);
  assert.doesNotMatch(element('content').innerHTML,/Kenworth T610/);
  assert.match(element('content').innerHTML,/Start fresh demo workspace/);
  for(const key of ['vehicles','jobs','expenses','maintenance','tyres','trips','diaryEntries','weighReports','jokes','atoReminders']) assert.equal(vm.runInContext('state',ctx)[key].length,0,key);
  ctx.vehicleModal();
  for(const key of ['vf','vfin','vi','vreg','vfp']) assert.match(element('modalBody').innerHTML,new RegExp('id="'+key+'"[^>]*value=""'));
  vm.runInContext('state.vehicles.push({id:1,name:"Trial truck"})',ctx);
  assert.equal(runtime().state.vehicles.length,0);
  assert.match(element('content').innerHTML,/app\.html\?plan=owner-driver/);
  assert.equal(ctx.localBackupContext(),null);
  ctx.save();
  assert.deepEqual([scripts,reads,writes],[[],[],[]]);
});
test('callback and native routes cannot select the public demo or expose web checkout in native mode',()=>{
  for(const [query,hash] of [['?demo=1','#type=recovery'],['?demo=1&code=x',''],['?plan=owner-driver',''],['','']]){
    const {ctx,scripts}=runtime(query,hash);
    assert.equal(ctx.window.tcPublicDemo,false);
    assert.ok(scripts.some(s=>s.startsWith('cloud-auth.js')));
  }
  const {ctx,element}=runtime('?device=demo','',{mode:'demo',isNative:true,storageKey:'test'});
  assert.equal(ctx.window.tcPublicDemo,false);
  assert.doesNotMatch(element('content').innerHTML,/plan=owner-driver/);
});
test('only the embedded homepage preview retains illustrative sample data',()=>{const {ctx,state,element,writes,reads}=sampleRuntime();assert.equal(state.vehicles.length,1);assert.match(element('content').innerHTML,/Kenworth T610/);assert.match(element('content').innerHTML,/\$1\.648\/km/);assert.deepEqual([reads,writes],[[],[]]);});
test('the demo uses job fuel, maintenance and explicitly annualised finance, insurance and rego',()=>{
  const {ctx,state}=sampleRuntime(), v=state.vehicles[0], j=state.jobs[0];
  const truck=ctx.truckEstimate(v);
  assert.equal(truck.fixed,30420);
  assert.equal(truck.recorded,2830);
  assert.equal(truck.annualKm,44200);
  close(truck.fuelRate,2.15/2.4);
  const expected=2.15/2.4+30420/44200+2830/44200;
  close(ctx.vehicleCostPerKm(v),expected);
  close(ctx.dashboardCosting(state).rate,expected);
  close(ctx.jobCostBreakdown(j).total,expected*1420+145+620);
  close(ctx.jobProfit(j),1694.7039969834086);
  v.annualKm=95000;
  close(ctx.dashboardCosting(state).rate,2.15/2.4+30420/95000+2830/44200);
});
test('fuel estimates weight saved jobs by distance, measured fuel replaces them, and duplicate bills are excluded',()=>{
  const {ctx,state}=sampleRuntime(), v=state.vehicles[0], j=state.jobs[0];
  state.jobs.push({...j,distance:500,fuel:2,fuelPrice:2});
  close(ctx.truckEstimate(v).fuelRate,(1420*2.15/2.4+500)/1920);
  for(const [odo,litres,fullTank] of [[650000,100,true],[650500,200,false],[651000,300,true]]){
    state.expenses.push({vehicleId:1,category:'Fuel',odo,litres,amount:litres*2,fullTank});
  }
  for(const category of ['Fuel','Tolls','Insurance','Registration'])state.expenses.push({vehicleId:1,category,amount:10000});
  const truck=ctx.truckEstimate(v);
  assert.equal(truck.fuelRate,1);
  assert.equal(truck.recorded,2830);
  close(ctx.jobCostBreakdown(j).fuel,1420);
  close(ctx.dashboardCosting(state).rate,1+33250/44200);
});
test('missing annual distance and missing fuel require input instead of a partial headline',()=>{
  const {ctx,state}=sampleRuntime(), v=state.vehicles[0];
  delete v.annualKm;
  assert.equal(ctx.vehicleCostPerKm(v),null);
  assert.equal(ctx.jobCostBreakdown(state.jobs[0]).needsAnnualKm,true);
  v.annualKm=100000; state.jobs=[];
  close(ctx.truckEstimate(v).fuelRate,v.fuelPrice/v.fuelKmL);
  v.fuelKmL=0;
  assert.equal(ctx.dashboardCosting(state).rate,null);
});
test('dashboard weights only eligible trucks by their own odometer distance',()=>{
  const {ctx,state}=sampleRuntime(), v=state.vehicles[0];
  state.vehicles.push({...v,id:2,initialOdo:0,odo:10000,fuelPrice:2,fuelKmL:2,annualKm:100000});
  state.vehicles.push({...v,id:3,annualKm:null});
  const costs=ctx.dashboardCosting(state);
  assert.equal(costs.eligibleTrucks,2);
  assert.equal(costs.eligibleKm,54200);
  close(costs.rate,(44200*ctx.vehicleCostPerKm(v)+10000*1.3042)/54200);
});

test('editing a job changes the quote and matches the saved-profit calculation',()=>{
  const {ctx,state,element}=sampleRuntime();
  for(const [key,value] of Object.entries({jv:1,jr:4800,jd:1420,jt:145,jdr:620,jo:0,jf:'',jfp:'',jmargin:20})){
    ctx[key]=element(key);
    ctx[key].value=String(value);
  }
  ctx.loadJobFuel();
  assert.equal(element('jp').textContent,'$1,694.70');
  assert.match(element('jm').textContent,/35\.3%/);
  assert.match(element('jminimum').textContent,/\$3,881\.63 \(\$2\.74\/km\)/);
  ctx.jd.value='800'; ctx.jf.value='2'; ctx.jfp.value='2';
  ctx.calcJob();
  const quote=ctx.jobCostBreakdown({...state.jobs[0],distance:800,fuel:2,fuelPrice:2});
  assert.equal(element('jp').textContent,new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD'}).format(quote.profit));
  ctx.jf.value='';
  assert.equal(ctx.calcJob(),false);
  assert.equal(element('jp').textContent,'—');
  for(const [odo,amount] of [[640000,500],[641000,850]]) state.expenses.push({vehicleId:1,category:'Fuel',litres:amount/2,amount,odo,fullTank:true});
  assert.equal(ctx.calcJob(),true);
  assert.equal(ctx.jf.disabled,true);
  assert.match(element('jcostdetail').textContent,/Fuel \$680/);
});
