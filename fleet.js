'use strict';
(() => {
 const mobile=!!window.TruckingCostrNative?.isNative;
 if(window.TruckingCostrNative?.mode||!window.supabase)return;
 const client=window.supabase.createClient('https://yxbuafwhfyxyrfvzbzpb.supabase.co','sb_publishable_7Bf7EPeN_AsCz1ZQbPcc3w_WeHDUDgK',{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'sb-yxbuafwhfyxyrfvzbzpb-auth-token'}});
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const el=()=>document.getElementById('content');
 const statusNames={planned:'Planned',in_progress:'In progress',completed:'Completed',cancelled:'Cancelled'};
 function jobControl(job,owner){
  if(!owner)return '';
  const options=Object.entries(statusNames).map(([key,label])=>'<option value="'+key+'"'+(key===job.status?' selected':'')+'>'+label+'</option>').join('');
  return '<div class="field"><label>Job status<select aria-label="Status for '+escape(job.title)+'" data-job-status="'+escape(job.id)+'" data-previous="'+escape(job.status)+'" data-notes="'+escape(job.notes?' · '+job.notes:'')+'">'+options+'</select></label></div>';
 }
 let current=null;
 const msg=s=>{const e=document.getElementById('fleetMessage');if(e)e.textContent=s};
 async function user(){const {data,error}=await client.auth.getUser();if(error||!data.user)throw Error('Sign in to your cloud account first.');return data.user}
 async function accessPanel(fleet=null,allowed=true){
  const box=document.getElementById('fleetAccess');
  if(!box)return;
  const rpc=async(action_name,extra={})=>{
   const {data,error}=await client.rpc('fleet_invites_v1',{action_name,fleet,...extra});
   if(error)throw error;
   return data;
  };
  const button=(name,action)=>{
   const b=document.createElement('button');
   b.className='btn secondary';b.textContent=name;
   b.onclick=async()=>{
    b.disabled=true;
    try{await action()}catch{msg('Request failed. Check your verified account and refresh Fleet HQ.')}finally{b.disabled=false}
   };
   return b;
  };
  try{
   const rows=await rpc(fleet?'list':'inbox');
   if(!box.isConnected)return;
   box.replaceChildren();
   if(fleet&&allowed){
    box.innerHTML='<b>Fleet access</b><p class="small muted">Invite a verified user inside Fleet HQ. They will see your email and fleet name. Invitations expire after seven days. Members can read all fleet jobs, notes and trucks. No email is sent.</p><div class="field"><label>Account email<input type="email" required maxlength="254"></label></div>';
    const input=box.querySelector('input');
    box.append(button('Create invitation',async()=>{
     if(!input.reportValidity())return;
     await rpc('invite',{email_address:input.value.trim()});
     msg('Invitation saved. Ask the recipient to open Fleet HQ.');
     await accessPanel(fleet,allowed);
    }));
   }else if(fleet)box.innerHTML='<b>Manage existing access</b>';else if(rows.length)box.innerHTML='<b>Fleet invitations</b><p>Only join fleets you recognise. Joining does not share your personal jobs.</p>';
   box.hidden=!fleet&&!rows.length;
   for(const row of rows){
    const item=document.createElement('div');item.className='item';
    item.textContent=row.label+' · '+(fleet?row.state:row.owner);
    const act=action=>async()=>{
     if(action==='revoke'&&!confirm('Remove access or cancel the invitation for '+row.label+'?'))return;
     await rpc(action,{invitation:row.id});
     if(fleet)await accessPanel(fleet,allowed);else await window.fleetPage();
    };
    if(fleet)item.append(button(row.state==='Member'?'Remove member':'Clear invitation',act('revoke')));
    else item.append(button('Join fleet',act('accept')),button('Decline',act('decline')));
    box.append(item);
   }
  }catch{box.hidden=false;box.textContent='Invitations unavailable. Check that your account email is verified.'}
 }
// The return URL is only a navigation hint. Only the backend can enable jobs.
 const checkoutKey='tc-fleet-checkout';
 let returnRoute=!window.TruckingCostrNative?.isNative && typeof location!=='undefined' && !location.hash ? location.search : '';
 let checkingFleet=null;
 function checkoutReturn(owned){
   if(!['?fleet=return','?fleet=cancel'].includes(returnRoute))return;
   const success=returnRoute==='?fleet=return';
   returnRoute='';
   let choice;
   try{
     const saved=JSON.parse(sessionStorage.getItem(checkoutKey));
     if(saved?.until>Date.now())choice=owned.find(f=>f.id===saved.fleet);
     sessionStorage.removeItem(checkoutKey);
   }catch{}
   if(!success){msg('Checkout closed. Open your fleet to review its subscription.');return}
   if(!choice && owned.length===1)choice=owned[0];
   if(!choice){msg('Open the fleet you paid for to check its subscription. Do not pay again.');return}
   checkingFleet=choice.id;
   return window.fleetOpen(choice.id);
 }
 async function fleetStatus(fleet,trucks){
   const {data,error}=await client.functions.invoke('fleet-billing',{body:{action:'status',fleet,trucks}});
   if(error || !data || typeof data.state!=='string')throw Error('Billing status unavailable');
   return data;
 }
 async function billingPanel(fleet,trucks,state){
 if(mobile)return;
 const box=document.getElementById('fleetBilling');
 if(!box)return;
 const call=async action=>{
   const {data,error}=await client.functions.invoke('fleet-billing',{body:{action,fleet,trucks}});
   if(error||!data)throw Error();
   return data;
 };
 try{
   if(!state)throw Error('Missing billing status');
   if(!box.isConnected)return;
   if(checkingFleet===fleet && ['inactive','pending','incomplete'].includes(state.state)){
     box.textContent='Payment has not been confirmed yet. Do not pay again. ';
     const check=document.createElement('button');
     check.className='btn secondary';
     check.textContent='Check subscription status';
     check.onclick=()=>window.fleetOpen(fleet);
     box.append(check);
     return;
   }
   if(checkingFleet===fleet)checkingFleet=null;
   if(state.state!=='inactive'){
     const atLimit=state.state==='active' && trucks>=state.trucks;
     const requested=atLimit?Math.max(trucks,state.trucks+1):trucks;
     box.textContent='Subscription: '+state.state+' · '+state.trucks+' covered. '+trucks+' registered. ';
     if(atLimit){
       const add=document.getElementById('fleetBody').querySelector('button[onclick^="fleetAddVehicle"]');
       if(box.isConnected && add){add.disabled=true;add.textContent='Paid truck limit reached'}
       box.append('Arrange extra coverage before registering another truck. ');
     }
     const link=document.createElement('a');
     link.className='btn secondary';
     link.textContent=atLimit?(requested>100?'Request a custom quote':'Request more trucks'):'Contact billing support';
     const subject=atLimit?'Fleet coverage increase':'Fleet billing enquiry';
     const body='Fleet reference: '+fleet+'\\nRegistered trucks: '+trucks+'\\nCurrent plan: '+state.trucks+' trucks.\\n'+(atLimit?'Please quote for '+requested+' trucks in total.':'Please help with my subscription.');
     link.href='mailto:jeemswelding2@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
     box.append(link,' Changes and cancellations are handled by email.');
     return;
   }
   if(!trucks||trucks>100){box.textContent=trucks?'Contact us for a custom quote.':'Add a truck to subscribe.';return}
   box.textContent='Monthly subscription for '+trucks+' truck(s). Renews until cancelled. Fleet changes require a billing update. ';
   const button=document.createElement('button');
   button.className='btn primary';
   button.textContent='Review A$'+(15.4*trucks).toFixed(2)+'/month incl. GST on Stripe';
   button.onclick=async()=>{
     button.disabled=true;
     try{
       const {url}=await call('checkout');
       const target=new URL(url);
       if(target.origin!=='https://checkout.stripe.com'||target.username||target.password)throw Error();
       try{ sessionStorage.setItem(checkoutKey,JSON.stringify({fleet,until:Date.now()+86400000})); }catch{}
       location.assign(url);
     }catch{box.textContent='Checkout unavailable. Reopen your fleet to check your subscription.'}
   };
   box.append(button);
 }catch{box.textContent='Billing status unavailable. Reopen your fleet to check before paying.'}
}
 function estimate(count){
  if(mobile)return '';
  const total=count>100?'Custom quote required':count?'A$'+(count*14).toFixed(2)+' + GST (A$'+(count*15.4).toFixed(2)+' incl. GST) per month':'Register a truck to see your estimate.';
  return '<div class="card"><b>Fleet estimate · '+count+' trucks</b><p>'+total+'</p><p class="small muted">Devices and connectivity quoted separately.</p><div id="fleetBilling" aria-live="polite">Checking subscription…</div></div>';
 }
 window.fleetPage=async()=>{
  go('more');const c=el();c.innerHTML='<div class="hero"><div class="eyebrow">Fleet accounts · beta</div><h1>Fleet HQ</h1><p class="muted">Owners can manage trucks and jobs. Existing members can view them. Personal jobs stay private. Verified accounts can join by invitation.'+(mobile?'':' Fleet owners can review subscription options under View trucks and jobs.')+'</p></div><div id="fleetMessage" class="small muted">Loading fleets…</div><div id="fleetBody"></div><div class="actions"><button class="btn secondary" onclick="go(\'more\')">Back to More</button></div>';
  try{const u=await user();current=u.id;const {data,error}=await client.from('fleets').select('id,name,owner_id').order('created_at',{ascending:false});if(error)throw error;
  const owned=data.filter(f=>f.owner_id===u.id);
  document.getElementById('fleetBody').innerHTML='<div id="fleetAccess" class="card" hidden></div><div class="card"><b>Create your fleet</b><p class="small muted">Use your registered company or trading name. Fleet names are not verified.</p><div class="field"><label>Fleet name</label><input id="newFleetName" maxlength="120" placeholder="Your transport business"></div><button class="btn" onclick="fleetCreate()">＋ Create fleet</button></div>'+(data.length?data.map(f=>'<div class="card"><b>'+escape(f.name)+'</b><p class="small muted">'+(f.owner_id===u.id?'Owner':'Member')+'</p><button class="btn secondary" onclick="fleetOpen(\''+f.id+'\')">View trucks and jobs</button></div>').join(''):'<p class="muted">No fleet accounts yet.</p>')+'<p class="small muted">Beta: this register does not change your existing personal jobs or automatically include trucks from My Trucks.</p>';
  msg(owned.length+' fleet account(s) owned by you.');
  const returning=checkoutReturn(owned);
  if(returning)return await returning;
  accessPanel();
  }catch(e){msg(e.message)}
 };
 window.fleetCreate=async()=>{try{const u=await user();const name=document.getElementById('newFleetName')?.value.trim();if(!name||name.length<2)throw Error('Enter a fleet name of at least 2 characters.');const {error}=await client.from('fleets').insert({owner_id:u.id,name});if(error)throw error;await fleetPage()}catch(e){msg(e.message)}};
 window.fleetOpen=async id=>{try{const u=await user();const {data:f,error:fe}=await client.from('fleets').select('id,name,owner_id').eq('id',id).single();if(fe)throw fe;const {data:v,error:ve}=await client.from('fleet_vehicles').select('id,registration,label').eq('fleet_id',id).order('created_at',{ascending:false});if(ve)throw ve;
 // Sync any Stripe payment before reading the database access decision.
 const view=document.getElementById('fleetBody');
 let billingState;
 if(!window.TruckingCostrNative?.isNative && f.owner_id===u.id){
   try{billingState=await fleetStatus(id,v.length)}catch{billingState=null}
 }
 if(!view?.isConnected || current!==u.id)return;
 const {data:plan,error:planError}=await client.rpc('fleet_access_v1',{fid:id});
 if(planError||!plan)throw Error('Cannot confirm fleet access. Reopen Fleet HQ.');
 const allowed=plan==='owner'||plan==='covered';
 const canEdit=f.owner_id===u.id;const {data:jobs,error:je}=await client.from('fleet_jobs').select('id,title,status,notes').eq('fleet_id',id).order('created_at',{ascending:false});if(je)throw je;
 if(!view.isConnected || current!==u.id)return;
 view.innerHTML='<div class="card"><b>'+escape(f.name)+'</b><p class="small muted">Fleet truck register</p>'+(canEdit?'<div class="field"><label>Registration</label><input id="fleetRego" maxlength="30" placeholder="Truck rego"></div><div class="field"><label>Truck description</label><input id="fleetLabel" maxlength="120" placeholder="Optional description"></div><button class="btn" onclick="fleetAddVehicle(\''+id+'\')">＋ Register truck</button>':'')+'</div>'+(canEdit?estimate(v.length)+'<div id="fleetAccess" class="card"></div>':'')+(v.length?v.map(x=>'<div class="card"><b>'+escape(x.registration)+'</b><p class="small muted">'+escape(x.label)+'</p></div>').join(''):'<p class="muted">No trucks registered to this fleet yet.</p>')+(allowed?'<div class="section-title">Fleet jobs · beta</div>'+(canEdit?'<div class="card"><div class="field"><label>Job title</label><input id="fleetJobTitle" maxlength="160" placeholder="e.g. Brisbane to Toowoomba"></div><div class="field"><label>Notes</label><input id="fleetJobNotes" maxlength="1000" placeholder="Optional job notes"></div><button class="btn" onclick="fleetAddJob(\''+id+'\')">＋ Add fleet job</button></div>':'')+(jobs.length?jobs.map(j=>'<div class="card"><b>'+escape(j.title)+'</b><p class="small muted">'+escape(statusNames[j.status] || j.status)+(j.notes?' · '+escape(j.notes):'')+'</p>'+jobControl(j,canEdit)+'</div>').join(''):'<p class="muted">No shared fleet jobs yet.</p>'):'<p class="card">'+(canEdit?'Jobs and team access require a current subscription covering all registered trucks.':'Contact the fleet owner to restore access to trucks and jobs.')+'</p>')+'<button class="btn secondary" onclick="fleetPage()">All fleets</button>';
 if(canEdit){
   accessPanel(id,allowed);
   if(!mobile && plan==='owner')document.getElementById('fleetBilling').textContent='Unrestricted owner access. No subscription required.';
   else billingPanel(id,v.length,billingState);
 }
 if(canEdit) document.querySelectorAll('#fleetBody [data-job-status]').forEach(select=>{
  select.onchange=async()=>{
   const old=select.dataset.previous, next=select.value;
   if(!Object.hasOwn(statusNames,next)||old===next)return;
   select.disabled=true;
   try{
    const result=await client.from('fleet_jobs').update({status:next}).eq('fleet_id',id).eq('id',select.dataset.jobStatus).eq('status',old).select('id').single();
    if(result.error||!result.data)throw Error();
    select.dataset.previous=next;
    if(select.isConnected){
     select.closest('.card').querySelector('p').textContent=statusNames[next]+select.dataset.notes;
     msg('Job status saved.');
    }
   }catch{
    select.value=old;
    if(select.isConnected)msg('Status not saved. Reopen the fleet to check the latest status.');
   }finally{select.disabled=false}
  };
 });
 msg(v.length+' fleet truck(s) registered.');
 }catch(e){msg(e.message)}};
 window.fleetAddVehicle=async id=>{try{const registration=document.getElementById('fleetRego')?.value.trim().toUpperCase();const label=document.getElementById('fleetLabel')?.value.trim()||'';if(!registration)throw Error('Enter the truck registration.');const {error}=await client.from('fleet_vehicles').insert({fleet_id:id,registration,label});if(error?.message==='fleet_truck_limit')throw Error('Paid truck limit reached. Request more coverage before adding this truck.');if(error)throw error;await fleetOpen(id)}catch(e){msg(e.message)}};
 window.fleetAddJob=async id=>{try{const u=await user();const title=document.getElementById('fleetJobTitle')?.value.trim();const notes=document.getElementById('fleetJobNotes')?.value.trim()||'';if(!title)throw Error('Enter a fleet job title.');const {error}=await client.from('fleet_jobs').insert({fleet_id:id,created_by:u.id,title,notes});if(error)throw error;await fleetOpen(id)}catch(e){msg(e.message)}};

})();
