'use strict';
(() => {
  if(window.TruckingCostrNative?.mode || window.tcPublicDemo)return;
  const projectUrl = 'https://yxbuafwhfyxyrfvzbzpb.supabase.co';
  const KEY = 'sb_publishable_7Bf7EPeN_AsCz1ZQbPcc3w_WeHDUDgK';
  if (!window.supabase || typeof window.supabase.createClient !== 'function') return;
  let backupAuthRequests = 0, backupAuthGeneration = 0, backupSessionKnown = false, backupAuthHasSession = false;
  // A file can finish reading after an account change; fail closed during auth.
  window.localBackupRestoreContext = () => !JSON.parse(localStorage.getItem('truckcost_au_v1')||'null')?.user?.id && backupSessionKnown && !backupAuthRequests && !backupAuthHasSession && !session && !recoveringPassword ? backupAuthGeneration : null;
  const client = window.supabase.createClient(projectUrl, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  let session = null, workspace = null, timer = null, leaving = false, lifetimeFree = false, recoveringPassword = false;
  const login = document.getElementById('login');
  const app = document.getElementById('app');
  const originalSave = window.save;
  // Recovery links can establish a session before the PASSWORD_RECOVERY event is delivered.
  // Keep the password form visible until the user chooses a new password.
  const recoveryLink = /(?:[?#&])type=recovery(?:[&#]|$)/.test(location.href);
  if (recoveryLink) recoveringPassword = true;
  // Remember only the plan choice across email verification. Never persist a callback or token.
  const web = !window.TruckingCostrNative?.isNative;
  const confirmation = web && !recoveryLink && /[?#&]type=signup(?:[&#]|$)/.test(location.href);
  const choiceKey = 'tc-signup-plan';
  let route = web && !location.hash && !recoveryLink ? location.search : '';
  if (confirmation) {
    try {
      const choice = JSON.parse(localStorage.getItem(choiceKey));
      if (choice?.until > Date.now() && ['?plan=fleet','?plan=owner-driver'].includes(choice.route)) route = choice.route;
      localStorage.removeItem(choiceKey);
    } catch {}
    if (!route) route = '?plan=choose';
  }
  let ownerPlanRequested = route === '?plan=owner-driver';
  let ownerReturn = route === '?billing=return' || route === '?billing=manage';
  let fleetRequested = ['?plan=fleet','?fleet=return','?fleet=cancel'].includes(route);
  function rememberPlan() {
    if (!web) return;
    try {
      if (route === '?plan=fleet' || route === '?plan=owner-driver') {
        localStorage.setItem(choiceKey,JSON.stringify({route,until:Date.now()+3600000}));
      } else localStorage.removeItem(choiceKey);
    } catch {}
  }
  function message(text) { const el = document.getElementById('cloudAuthMessage'); if (el) el.textContent = text; }
  function showEmailHelp() {
    const link = document.getElementById('cloudEmailHelp');
    if (!link) return;
    const plan = route === '?plan=fleet' ? 'Fleet HQ' : route === '?plan=owner-driver' ? 'Owner-Driver' : 'account';
    // Customer-initiated only. Do not put form fields or verification links in the email.
    link.href = 'mailto:jeemswelding2@gmail.com?subject=' + encodeURIComponent('TruckingCostr AU ' + plan + ' email help');
    link.hidden = false;
  }
  function status(text) { const el = document.getElementById('cloudStatus'); if (el) el.textContent = text; }
  function renderLogin() {
    if (app) app.classList.add('hidden');
    if (!login) return;
    login.classList.remove('hidden');
    const plan = ownerPlanRequested || fleetRequested;
    const signIn = '<button id="cloudSignIn" class="btn'+(plan?' secondary':'')+'" type="button">Sign in</button>';
    const signUp = '<button id="cloudSignUp" class="btn'+(plan?'':' secondary')+'" type="button">Create account</button>';
    login.innerHTML = `<div class="loginbox">
      <div class="logo">TruckingCostr <span>AU</span></div>
      <h2>Driver account</h2><p class="muted">Sign in for your account and fleet records.</p>
      <div class="field"><label for="cloudEmail">Email address</label><input id="cloudEmail" type="email" autocomplete="email" placeholder="you@example.com"></div>
      <div class="field"><label for="cloudPassword">Password</label><input id="cloudPassword" type="password" autocomplete="current-password" minlength="8" placeholder="At least 8 characters"></div>
      <div class="account-actions">${plan?signUp+signIn:signIn+signUp}</div>
      <p id="cloudAuthMessage" class="muted" role="status" aria-live="polite"></p>
      <a class="small" hidden id="cloudEmailHelp">No email? Contact TruckingCostr AU for help</a>
      <div class="account-help">
        <button id="cloudReset" type="button">Forgot password?</button>
        <button id="cloudResend" type="button">Resend verification email</button>
      </div>
      <button id="cloudResume" class="btn" style="width:100%;margin-top:8px;display:none">Resume saved workspace</button>
      <a id="cloudDemo" class="btn secondary demo-entry" href="./app.html?demo=1">Try the free demo</a>
      <p class="small"><a href="./">Website home</a> · <a href="https://truckingcostrau.com.au/international">International calculator</a> · <a href="./contact.html">Contact</a> · <a href="privacy.html">Privacy policy</a> · <a href="terms.html">Terms of use</a></p>
    </div>`;
    for (const [id,action] of Object.entries({cloudSignIn:'signin',cloudSignUp:'signup',cloudResend:'resend',cloudReset:'reset'})) {
      document.getElementById(id).onclick = () => auth(action);
    }
    const resume = document.getElementById('cloudResume');
    if (state?.user && !state.user.id && ['demo@truckingcostr.au','Local operator'].includes(state.user.email)) {
      resume.style.display='block';
      resume.onclick=()=>window.showApp();
    }
  }
  function showLogin() {
    renderLogin();
    if (web || !login) return;
    const intro = login.querySelector('h2 + p');
    if (intro) intro.textContent = 'Sign in for your account and fleet records.';
    login.querySelector('.logo')?.insertAdjacentHTML('afterend',
      '<div class="mobile-entry"><a class="btn" href="?device=local">Open local workspace</a><a class="btn secondary" href="?device=demo">Try demo</a></div>' +
      '<p class="small muted mobile-hint">Works offline. Local records stay on this phone, separate from demo and cloud records.</p>');
    document.getElementById('cloudDemo')?.remove();
    login.querySelector('a[href="./"]')?.parentElement?.replaceChildren();
    const links = document.createElement('p');
    links.className='small';
    links.innerHTML='<a href="privacy.html">Privacy policy</a> · <a href="terms.html">Terms of use</a> · <a href="mailto:jeemswelding2@gmail.com">Support</a>';
    login.querySelector('.loginbox')?.append(links);
  }
  async function auth(mode) {
    const email = document.getElementById('cloudEmail').value.trim();
    const password = document.getElementById('cloudPassword').value;
    if (backupAuthRequests) return;
    if (!email || !document.getElementById('cloudEmail').checkValidity()) return message('Enter a valid email address.');
    if (['signup','signin'].includes(mode) && password.length < 8) return message('Enter a password of at least 8 characters.');
    const redirectTo = window.TruckingCostrNative?.isNative ? 'truckingcostrau://auth/callback' : new window.URL('./', location.href).href;
    message(mode === 'signup' ? 'Creating account…' : mode === 'reset' ? 'Sending password reset link…' : 'Signing in…');
    if (mode !== 'signin') showEmailHelp();
    backupAuthRequests++; backupAuthGeneration++;
    try {
      if (mode === 'resend') {
        message('Requesting a new verification link…');
        rememberPlan();
        const { error } = await client.auth.resend({ type: 'signup', email, options: { emailRedirectTo: redirectTo } });
        if (error) throw error;
        return message('If your account needs verification, check your inbox and spam folder for the new link.');
      }
      if (mode === 'signup') rememberPlan();
      if (mode === 'reset') {
        const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });
        if (error) throw error;
        return message('Password reset link sent. Check your email.');
      }
      const result = mode === 'signup'
        ? await client.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } })
        : await client.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (result.data.session) await loadWorkspace(result.data.session);
      else message('Account created. Check your email for the confirmation link, then sign in here.');
    } catch (e) {
      if (e.code === 'email_not_confirmed' || e.status === 429 || e.status >= 500) showEmailHelp();
      if (mode !== 'signin' && e.status >= 500) message('Email delivery failed. Try again later or contact us below. Never email your password or a sign-in link.');
      else if (e.code === 'email_not_confirmed') message('Confirm your email before signing in. Check your spam folder or select Resend verification email.');
      else if (e.status === 429) message('Too many requests. Wait a few minutes before trying again.');
      else message(e.message || 'Authentication failed.');
    } finally {
      backupAuthRequests--;
    }
  }
  function showPasswordRecovery() {
    clearColour();
    if (app) app.classList.add('hidden');
    if (!login) return;
    login.classList.remove('hidden');
    login.innerHTML = '<div class="loginbox"><div class="logo">TruckingCostr <span>AU</span></div><h2>Choose a new password</h2><p class="muted">Use at least 8 characters. This updates the password for your account.</p><div class="field"><label for="newPassword">New password</label><input id="newPassword" type="password" autocomplete="new-password" minlength="8"></div><button id="saveNewPassword" class="btn" style="width:100%">Save new password</button><p id="cloudAuthMessage" class="small muted" role="status" aria-live="polite"></p></div>';
    document.getElementById('saveNewPassword').onclick = async () => {
      const nextPassword = document.getElementById('newPassword').value;
      if (nextPassword.length < 8) return message('Use at least 8 characters.');
      message('Updating password…');
      try {
        const { error } = await client.auth.updateUser({ password: nextPassword });
        if (error) throw error;
        recoveringPassword = false;
        if (recoveryLink) history.replaceState(null, '', location.pathname);
        const { data, error: sessionError } = await client.auth.getSession();
        if (sessionError) throw sessionError;
        if (data.session) await loadWorkspace(data.session);
        else message('Password updated. Sign in with your new password.');
      } catch (e) {
        message(e.message || 'Could not update password.');
      }
    };
  }
  function hasLocalData() { return ['vehicles','jobs','expenses','maintenance','tyres','trips','diaryEntries','weighReports','jokes','atoReminders'].some(k => Array.isArray(state[k]) && state[k].length); }
  function setSyncState(scope, label) {
    if(workspace===scope&&scope.saveFailed){status('● NOT SAVED');return}
    if (workspace === scope) status(scope.conflict&&label!=='● NOT SAVED'?'● SYNC CONFLICT':label);
  }
  // One-off custom colours belong to the authenticated account only.
  const colourQuery = new URLSearchParams(location.search);
  const colourMode = colourQuery.get('colour');
  const validColour = v => typeof v === 'string' && /^#[0-9a-f]{6}$/.test(v);
  const requested = ['base','accent'].map(k => '#' + colourQuery.get(k));
  const colourOffer = web && colourMode === 'review' && requested.every(validColour);
  const colourReturn = web && (colourMode === 'return' || colourMode === 'cancel');
  function clearColour(){
    window.TruckColours?.clear();
    document.getElementById('colour-review')?.remove();
  }
  // Native shells can only read an existing paid pair, never create or cancel an order.
  async function restoreNativeColour(scope){
    try{
      const {data:auth}=await client.auth.getSession();
      if(workspace!==scope||auth.session?.user.id!==scope.user.id)return;
      const {data,error}=await client.functions.invoke('account-colours',{
        headers:{Authorization:'Bearer '+auth.session.access_token},body:{action:'status'}
      });
      if(workspace!==scope||recoveringPassword||leaving)return;
      if(error||!data)throw Error();
      if(data.state==='paid'&&[data.base,data.accent].every(validColour)){
        window.TruckColours?.restore(scope.user.id,data.base,data.accent);
      }else if(data.state==='none'){
        window.TruckColours?.message('Preview only. No custom scheme is saved for this account.');
      }else throw Error();
    }catch{
      if(workspace===scope)window.TruckColours?.message('Could not load custom colours. Sign in again when online.');
    }
  }
  // Reuse the signed-in session and keep unsaved form fields and trips in place.
  if(web)window.reviewAppColours=(base,accent)=>{
    if(!workspace?.ready || recoveringPassword || leaving)return false;
    if(workspace.colourBusy){
      window.TruckColours?.message('Checking your custom colour order…');
      return true;
    }
    if(![base,accent].every(validColour))return false;
    void checkColour(workspace,'review',[base,accent]);
    return true;
  };
  async function checkColour(scope,action='status',colours=requested){
    if(workspace!==scope||!scope.ready||window.TruckingCostrNative?.isNative||scope.colourBusy)return;
    scope.colourBusy=true;
    const show=text=>{
      document.getElementById('colour-review')?.remove();
      const box=document.createElement('section');
      box.id='colour-review';box.className='card';box.setAttribute('role','status');
      box.textContent=text;app.prepend(box);box.scrollIntoView?.({block:'start'});
      return box;
    };
    const button=(box,label,fn)=>{
      const el=document.createElement('button');el.type='button';el.className='btn secondary';
      el.style.cssText='display:block;margin-top:10px;width:100%';
      el.textContent=label;el.onclick=fn;box.append(el);
    };
    const dismiss=box=>button(box,'Close',()=>{box.remove();if(colourOffer||colourReturn)history.replaceState(null,'',location.pathname)});
    if(action!=='status'||colourOffer||colourReturn)show('Checking your custom colour order…');
    try{
      const {data:auth}=await client.auth.getSession();
      if(workspace!==scope||auth.session?.user.id!==scope.user.id)return;
      const {data,error}=await client.functions.invoke('colour-checkout',{headers:{Authorization:'Bearer '+auth.session.access_token},body:action==='checkout'?{action,base:colours[0],accent:colours[1]}:{action:action==='review'?'status':action}});
      if(workspace!==scope||recoveringPassword||leaving)return;
      if(error||!data)throw Error();
      if(data.state==='checkout'&&action==='checkout'&&new window.URL(data.url).origin==='https://checkout.stripe.com'){
        location.assign(data.url);return;
      }
      if(data.state==='paid'){
        if(![data.base,data.accent].every(validColour))throw Error();
        clearColour();
        window.TruckColours?.restore(scope.user.id,data.base,data.accent,colourReturn||colourOffer||action==='checkout'||action==='review');
        if(colourReturn||colourOffer||action!=='status')dismiss(show('Custom colours active for this account. '+data.base+' / '+data.accent+'. No further payment is needed.'));
        return;
      }
      if(data.state==='pending'||data.state==='none'||data.state==='expired'){
        const pending=data.state==='pending';
        if(!pending&&!colourOffer&&action!=='review'){
          if(colourReturn||action!=='status')dismiss(show('No active colour order. Choose your colours on the homepage to start again.'));
          return;
        }
        const pair=pending?[data.base,data.accent]:colours;
        if(!pair.every(validColour))throw Error();
        const box=show((pending?'Unpaid order. ':'')+'One custom scheme for '+scope.user.email+' only. Background '+pair[0]+' and accent '+pair[1]+'. A$53.90 once including GST. This does not include a subscription.');
        const swatch=document.createElement('div');swatch.style.cssText='height:42px;margin-top:10px;border:1px solid white;border-radius:8px;background:linear-gradient(90deg,'+pair[0]+' 60%,'+pair[1]+' 60%)';box.append(swatch);
        button(box,'Continue to Stripe · A$53.90',()=>checkColour(scope,'checkout',pair));
        if(pending)button(box,'Cancel unpaid order',()=>checkColour(scope,'cancel'));
        dismiss(box);return;
      }
      if(!['retry','processing'].includes(data.state))throw Error();
      const box=show('Waiting for Stripe confirmation. Do not pay again.');
      button(box,'Check payment',()=>checkColour(scope));dismiss(box);
    }catch{
      if(workspace===scope&&(colourOffer||colourReturn||action!=='status')){
        const box=show('Unable to verify payment. If you paid, check again before starting another order.');
        button(box,'Check again',()=>checkColour(scope,action==='review'?'review':'status',colours));dismiss(box);
      }
    }finally{scope.colourBusy=false}
  }
  function invalidateWorkspace() {
    clearColour();
    clearTimeout(timer);
    timer = null;
    workspace = null;
    session = null;
    lifetimeFree = false;
  }
  // A single atomic record per account, only while there are unconfirmed edits.
  // The guest/local restore path never reads these records.
  const draftKey = id => 'tc-pending-v1:' + id;
  function sameRecord(a,b) {
    if(a===b)return true;
    if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
    const keys=Object.keys(a);
    return keys.length===Object.keys(b).length&&keys.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&sameRecord(a[k],b[k]));
  }
  function cacheDraft(scope, pending) {
    const key=draftKey(scope.user.id);
    if(localStorage.getItem(key)!==scope.raw)throw Error('Another tab changed your records. Reload before editing.');
    const next=pending?JSON.stringify({base:scope.base,conflict:!!scope.conflict,workspace:state}):null;
    if(next) localStorage.setItem(key,next);
    else localStorage.removeItem(key);
    scope.raw=localStorage.getItem(key);
    if((scope.raw??null)!==next)throw Error('Could not verify saved changes.');
  }
  function holdConflict(scope){
    scope.conflict=true;
    setSyncState(scope,'● SYNC CONFLICT');
    toast('Different copies found. Showing device records only. Cloud unchanged. Export your records before clearing device changes.');
    return false;
  }
  function markDirty(scope) {
    scope.revision++;
    if(scope.conflict)return setSyncState(scope,'● SYNC CONFLICT');
    if (scope.localOnly) return setSyncState(scope, '● DEVICE ONLY');
    setSyncState(scope, '● SYNC PENDING');
    clearTimeout(timer);
    timer = setTimeout(() => { if (!leaving) void sync(scope); }, 900);
  }
  function sync(scope = workspace) {
    if (!scope || workspace !== scope || !scope.ready || scope.saved === scope.revision) return Promise.resolve(true);
    if (scope.conflict || scope.localOnly) return Promise.resolve(false);
    if (scope.inFlight) return scope.inFlight;
    const revision = scope.revision;
    scope.inFlight = Promise.resolve().then(async () => {
      if (workspace !== scope || session?.user.id !== scope.user.id) return false;
      try {
        const payload = JSON.parse(scope.raw).workspace;
        payload.user = { email: scope.user.email || '', id: scope.user.id };
        if(localStorage.getItem(draftKey(scope.user.id))!==scope.raw)return holdConflict(scope);
        // Never overwrite a row that changed after the last confirmed read/write.
        const stamp=new Date(Math.max(Date.now(),(Date.parse(scope.base)||0)+1)).toISOString();
        const change={workspace:payload,updated_at:stamp};
        const query=scope.base===null
          ?client.from('user_workspaces').upsert({...change,user_id:scope.user.id},{onConflict:'user_id',ignoreDuplicates:true})
          :client.from('user_workspaces').update(change).eq('user_id',scope.user.id).eq('updated_at',scope.base);
        const { data:written, error } = await query.select('updated_at').maybeSingle();
        if (error) throw error;
        if (workspace !== scope) return false;
        if(!written?.updated_at)return holdConflict(scope);
        scope.base=written.updated_at;
        cacheDraft(scope,scope.revision!==revision);
        scope.saved = revision;
        setSyncState(scope, scope.saved === scope.revision
          ? (lifetimeFree ? '★ LIFETIME FREE ACCESS' : '● CLOUD SYNCED')
          : '● SYNC PENDING');
        return true;
      } catch (e) {
        if (e?.code === '42501' && workspace === scope) {
          // The database denies personal cloud writes for a free account.
          scope.localOnly = true;
          setSyncState(scope, '● DEVICE ONLY');
          toast(web ? 'Saved on this device. Check your plan in More for cloud sync.' : 'Saved on this device. Export a readable copy before clearing device changes.');
          return false;
        }
        setSyncState(scope, '● SYNC ISSUE');
        console.error('TruckingCostr cloud sync failed', e);
        return false;
      }
    }).then(ok => {
      scope.inFlight = null;
      if (ok && workspace === scope && !leaving && scope.saved < scope.revision) void sync(scope);
      return ok;
    });
    return scope.inFlight;
  }
  async function loadWorkspace(nextSession) {
    if (workspace?.user.id === nextSession.user.id) return;
    invalidateWorkspace();
    if (app) app.classList.add('hidden');
    const scope = { user: nextSession.user, ready: false, revision: 0, saved: 0, inFlight: null };
    workspace = scope;
    session = nextSession;
    status('● LOADING CLOUD');
    try {
      const { data, error } = await client.from('user_workspaces').select('workspace,updated_at').eq('user_id', scope.user.id).maybeSingle();
      if (workspace !== scope) return;
      if (error) throw error;
      const hasCloud = data?.workspace && Object.keys(data.workspace).length;
      const id=scope.user.id, user={email:scope.user.email||'',id};
      scope.base=data?.updated_at??null;
      scope.raw=localStorage.getItem(draftKey(id));
      const draft=scope.raw?JSON.parse(scope.raw):null;
      if(scope.raw && draft?.workspace?.user?.id!==id)throw Error('Device records could not be verified.');
      const remote=normalise(data?.workspace||emptyState());
      remote.user=user;
      const legacy=localStorage.getItem('truckcost_au_v1');
      const previous=legacy?JSON.parse(legacy):null;
      const owned=previous?.user?.id===id;
      if(owned&&draft){
        const prior=normalise(previous);
        prior.user=user;
        if(!sameRecord(prior,normalise(draft.workspace))&&!sameRecord(prior,remote))
          throw Error('Two different device copies exist for this account. Both are preserved. Contact support before changing or deleting device records.');
      }
      const local=draft?.workspace||(owned?previous:null);
      let pending=false;
      if(local&&!sameRecord(normalise(local),remote)){
        state=normalise(local);
        pending=true;
        // Legacy differences have no trusted cloud revision. Never guess a winner.
        scope.conflict=draft?(draft.conflict||draft.base!==scope.base):!!hasCloud;
      }else if(!local&&!hasCloud&&!state.user?.id&&['demo@truckingcostr.au','Local operator'].includes(state.user?.email)&&hasLocalData()&&
        confirm('This account has no cloud data yet. Keep the demo records in this account? Choose Cancel to start empty.')){
        pending=true;
      }else state=remote;
      state.user=user;
      if(state.activeTrip){
        if(state.activeTrip.status!=='paused'||state.activeTrip.gpsContinuous!==false)pending=true;
        state.activeTrip.status='paused';state.activeTrip.gpsContinuous=false;
        state.activeTrip.pausedAt ||= new Date().toISOString();
      }
      if(pending||scope.raw)cacheDraft(scope,pending);
      if(owned&&localStorage.getItem('truckcost_au_v1')===legacy)localStorage.removeItem('truckcost_au_v1');
      const { data: grant, error: grantError } = await client.from('lifetime_access_grants').select('grant_type,reason,granted_at').eq('user_id', scope.user.id).maybeSingle();
      if (workspace !== scope) return;
      if (grantError) throw grantError;
      lifetimeFree = !!grant && grant.grant_type === 'lifetime_free';
      scope.ready = true;
      // Avoid an empty upsert for a new free account, which would fail and trap sign-out.
      if (pending) markDirty(scope);
      window.showApp();
      if(scope.conflict)holdConflict(scope);
      if(web)void checkColour(scope);
      else void restoreNativeColour(scope);
      if (route === '?plan=choose' && !recoveringPassword) {
        window.go('more');
        route = '';
      } else if (fleetRequested && !recoveringPassword) {
        fleetRequested = false;
        window.requestAnimationFrame(() => {
          if (workspace === scope && scope.ready && !leaving && !recoveringPassword) void window.fleetPage();
        });
      } else if ((ownerPlanRequested || ownerReturn) && !recoveringPassword) {
        const reconcile = ownerReturn;
        ownerPlanRequested = ownerReturn = false;
        window.requestAnimationFrame(() => {
          if (workspace !== scope || !scope.ready || leaving || recoveringPassword) return;
          window.go('more');
          const plan = document.getElementById('ownerBillingStatus');
          if (!plan) return;
          plan.tabIndex = -1;
          plan.focus({ preventScroll: true });
          plan.scrollIntoView({ block: 'center' });
          // Opening this link must never create a Checkout Session or start a payment.
          void window.ownerBilling(reconcile ? 'refresh' : 'status');
        });
      }
      if (scope.saved === scope.revision) status(lifetimeFree ? '★ LIFETIME FREE ACCESS' : hasCloud ? '● CLOUD SYNCED' : '● SIGNED IN');
      if (route === '?billing=cancel') toast('Checkout closed. Review your plan in More.');
    } catch (e) {
      if (workspace !== scope) return;
      invalidateWorkspace();
      status('● CLOUD ERROR');
      showLogin();
      message('Could not load your cloud workspace: ' + (e.message || 'Try again.'));
    }
  }
  window.save = function () {
    const scope=workspace;
    if(!scope?.ready){
      const previous=localStorage.getItem('truckcost_au_v1');
      if(state.user?.id||session||JSON.parse(previous||'null')?.user?.id)return false;
      return originalSave();
    }
    if(session?.user.id!==scope.user.id||(state.user?.id&&state.user.id!==scope.user.id))return false;
    state.user={email:scope.user.email||'',id:scope.user.id};
    try { cacheDraft(scope,true); }
    catch(e){
      scope.saveFailed=true;
      setSyncState(scope,'● NOT SAVED');
      toast('Not saved. Check device space and other tabs. Export records before reloading.');
      return false;
    }
    scope.saveFailed=false;
    markDirty(scope);
    return true;
  };
  window.deviceChanges = () => workspace?.saveFailed?'Some changes could not be saved. Export a readable copy before leaving.':workspace?.ready && workspace.saved<workspace.revision
    ? (workspace.conflict?'Cloud and device versions differ. Device version shown. Automatic sync paused.':'Changes not confirmed in the cloud.') : '';
  window.signOut = async function (clearDevice=false) {
    if (leaving) return;
    const scope = workspace;
    if (state.activeTrip?.status === 'recording') return toast('Finish or pause the active trip before signing out.');
    if(scope?.saveFailed&&clearDevice!==true)return toast('Some changes were not saved to this device. Stay signed in and retry or export a readable records copy before leaving. Account exports cannot be restored.');
    if(clearDevice===true){
      if(!scope?.ready||scope.inFlight||!scope.raw||localStorage.getItem(draftKey(scope.user.id))!==scope.raw)return toast('Workspace changed. Review records before clearing.');
      if(!confirm('Permanently discard unsynced changes on this device and sign out? Cloud records stay unchanged. Cancel to export a readable copy first (not restorable).'))return;
    }
    leaving = true;
    if (app) app.inert = true;
    clearTimeout(timer);
    let deadline;
    try {
      const timeout = new Promise(resolve => { deadline = setTimeout(() => resolve(false), 8000); });
      while (scope && workspace === scope && scope.saved < scope.revision) {
        if(clearDevice===true)break;
        if (scope.localOnly || scope.conflict) {
          if (!confirm('Unsynced changes. Sign out and KEEP them on this device for this account? On a shared device, cancel and use More to export and discard device changes.')) return;
          break;
        }
        if (!await Promise.race([sync(scope), timeout])) {
          setSyncState(scope, '● SYNC ISSUE');
          return toast('Your latest changes are not confirmed in the cloud. You are still signed in. Try again or export a readable copy.');
        }
      }
      if (scope && workspace !== scope) return;
      const { error } = await client.auth.signOut();
      if (error) throw error;
      if(clearDevice===true&&scope&&localStorage.getItem(draftKey(scope.user.id))===scope.raw)localStorage.removeItem(draftKey(scope.user.id));
    } catch (e) {
      toast('Sign-out failed. Please try again.');
    } finally {
      clearTimeout(deadline);
      leaving = false;
      if (app) app.inert = false;
    }
  };
  // Authenticated Owner-Driver billing. The server determines price and entitlement.
  let billingBusy = false;
  window.ownerBilling = async function (action) {
    if (!web) return;
    const scope = workspace;
    const panel = document.getElementById('ownerBillingStatus');
    if (!panel || billingBusy) return;
    if (!scope?.ready || !session || recoveringPassword || leaving) { panel.textContent = 'Sign in to manage subscriptions.'; return; }
    billingBusy = true;
    const buttons = Array.from(document.querySelectorAll('[data-owner-billing]'));
    buttons.forEach(b => b.disabled = true);
    panel.textContent = 'Checking billing…';
    try {
      const { data: auth, error: authError } = await client.auth.getSession();
      if (authError || !auth.session || auth.session.user.id !== scope.user.id || workspace !== scope) throw Error('session');
      const { data, error } = await client.functions.invoke('owner-billing', { body: { action }, headers: { Authorization: 'Bearer ' + auth.session.access_token } });
      if (workspace !== scope || !panel.isConnected) return;
      if (error || !data || data.error) throw Error('billing');
      if (action === 'checkout' || action === 'portal') {
        const url = new window.URL(data.url);
        const expected = action === 'checkout' ? 'https://checkout.stripe.com' : 'https://billing.stripe.com';
        if (url.origin !== expected || url.username || url.password) throw Error('redirect');
        location.assign(url.href);
        return;
      }
      const covered = ['owner','lifetime','beta'].includes(data.plan);
      if (data.plan === 'free') {
        scope.localOnly = true;
        setSyncState(scope, '● DEVICE ONLY');
      } else if (covered) {
        scope.localOnly = false;
        if (scope.saved < scope.revision) void sync(scope);
        else setSyncState(scope, lifetimeFree ? '★ LIFETIME FREE ACCESS' : '● CLOUD READY');
      }
      const pending = route === '?billing=return' && !covered;
      panel.textContent = pending
        ? 'Payment has not been confirmed. Check subscription status again before paying. If you were charged, contact support.'
        : covered ? (data.plan === 'owner' ? 'Owner-Driver active. Cloud sync is included.' : 'Cloud access included. No subscription needed.')
        : data.plan === 'free' ? (data.enabled ? 'Free plan. Subscribe to sync your personal records across devices.' : 'Checkout temporarily unavailable.')
        : 'Check subscription status before purchasing.';
      buttons.forEach(b => { if (b.dataset.ownerBilling === 'checkout') b.hidden = pending || data.plan !== 'free' || !data.enabled; if (b.dataset.ownerBilling === 'portal') b.hidden = !data.manage; });
    } catch (_) {
      if (workspace === scope && panel.isConnected) panel.textContent = 'Billing could not be completed. Refresh status or try again.';
    } finally {
      billingBusy = false;
      buttons.forEach(b => b.disabled = false);
    }
  };
  window.deleteAccount = async function () {
    if (leaving) return;
    if (!session || !workspace?.ready) return message('Sign in before requesting account deletion.');
    if (!confirm('Permanently delete your TruckingCostr AU account and its cloud workspace? This cannot be undone. Export a readable copy first. Account exports cannot be restored.')) return;
    const scope = workspace;
    leaving = true;
    if (app) app.inert = true;
    clearTimeout(timer);
    message('Deleting your account and cloud data…');
    try {
      if (scope.inFlight) await scope.inFlight;
      if (workspace !== scope) return;
      const { error } = await client.functions.invoke('delete-account', { method: 'POST' });
      if (error) throw error;
      invalidateWorkspace();
      try { await client.auth.signOut({ scope: 'local' }); } catch (_) {}
      localStorage.removeItem(draftKey(scope.user.id));
      state = emptyState();
      showLogin();
      message('Your account and cloud workspace have been deleted.');
    } catch (e) {
      const details = await e?.context?.json?.().catch(() => null);
      if (details?.error === 'cancel_subscription_before_deletion') {
        toast('Contact support to cancel your existing renewal before deleting your account.');
        return;
      }
      toast('Account deletion failed. Please try again or contact support.');
    } finally {
      leaving = false;
      if (app) app.inert = false;
    }
  };
  client.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') { window.pauseTrip?.('Paused — signed out'); backupAuthGeneration++; backupAuthHasSession = false; invalidateWorkspace(); state = emptyState();
      window.closeModal?.();
      for(const key of ['content','modalBody','modalTitle'])document.getElementById(key)?.replaceChildren?.();
      showLogin(); }
    if (event === 'PASSWORD_RECOVERY') { backupAuthGeneration++; recoveringPassword = true; showPasswordRecovery(); }
    if (event === 'SIGNED_IN') {
      backupAuthGeneration++;
      backupAuthHasSession = true;
      if (recoveringPassword) showPasswordRecovery();
      else if (backupSessionKnown && !backupAuthRequests && !workspace && !login?.classList.contains('hidden')) {
        // Verification may have finished in a different tab. Wait for the auth lock to clear.
        setTimeout(async () => {
          const { data, error } = await client.auth.getSession();
          if (!error && data.session && !workspace && !leaving && !recoveringPassword && !login?.classList.contains('hidden')) {
            await loadWorkspace(data.session);
          }
        }, 0);
      }
    }
  });
  if (recoveringPassword) showPasswordRecovery(); else showLogin();
  if (!recoveringPassword && /[?#&]error_code=otp_expired(?:[&#]|$)/.test(location.href)) {
    showEmailHelp();
    message('This email link expired. Request another verification link or password reset.');
  }
  if ((colourOffer||colourReturn)&&!recoveringPassword) {
    const intro=login?.querySelector('h2 + p');
    if(intro)intro.textContent=colourOffer?'Sign in to review your custom colours. A$53.90 once including GST. Confirm payment on Stripe.':'Sign in with the account used at checkout to check your colour order.';
  }
  if (fleetRequested && !recoveringPassword) {
    const heading = login?.querySelector('h2');
    if (heading) heading.textContent = 'Fleet HQ';
    const intro = login?.querySelector('h2 + p');
    if (intro) intro.textContent = 'Sign in or create an account to register your fleet. Review A$15.40 per truck per month including GST before you pay.';
  }
  if (ownerPlanRequested && !recoveringPassword) {
    const heading = login?.querySelector('h2');
    if (heading) heading.textContent = 'Owner-Driver subscription';
    const intro = login?.querySelector('h2 + p');
    if (intro) intro.textContent = 'Sign in or create an account to review the A$16.49 monthly plan including GST. You’ll confirm payment on Stripe.';
  }
  client.auth.getSession().then(({ data, error }) => { if (error) return message(error.message); backupSessionKnown = true; backupAuthHasSession ||= !!data.session; if (recoveringPassword) return showPasswordRecovery(); if (data.session) loadWorkspace(data.session); });
})();
