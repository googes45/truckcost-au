import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readColours } from '../supabase/functions/account-colours/read-colours.mjs';

function lookup({ origin='https://localhost', method='POST', token='fixture', verified=true,
  result=null, action='status', error=null }={}) {
  const hits = [];
  const query = {
    select(fields) { hits.push(fields); return this; },
    eq(key,value) { hits.push([key,value]); return this; },
    not(...args) { hits.push(args); return this; },
    maybeSingle() { return {data:result, error}; }
  };
  const server = {
    auth:{getUser: t => ({data:{user:t==='fixture'?{id:'current',email_confirmed_at:verified}:null}})},
    from(name) { hits.push(name); return query; }
  };
  const headers={Origin:origin};
  if(token)headers.Authorization='Bearer '+token;
  const body = method==='POST'?JSON.stringify({action,user_id:'other',base:'#000000',accent:'#ffffff'}):undefined;
  const request = new Request('https://example.invalid/account-colours',{method,headers,body});
  return readColours(request,server).then(response=>({response,hits}));
}
test('both native origins can restore only their own paid colours',async()=>{
  for (const origin of ['https://localhost','capacitor://localhost']) {
    const {response:cors,hits:empty}=await lookup({origin,method:'OPTIONS',token:null});
    assert.equal(cors.status,204);
    assert.equal(cors.headers.get('Access-Control-Allow-Origin'),origin);
    assert.deepEqual(empty,[]);
    const {response,hits}=await lookup({origin,result:{base:'#fafafa',accent:'#000090',checkout_id:'private'}});
    assert.deepEqual(hits,['colour_orders','base,accent',['user_id','current'],['paid_at','is',null]]);
    assert.equal(response.headers.get('Cache-Control'),'no-store');
    assert.deepEqual(await response.json(),{state:'paid',base:'#fafafa',accent:'#000090'});
  }
});
test('no anonymous, unverified or write access to native colour restoration',async()=>{
  for(const [options,status] of [[{token:null},401],[{verified:false},401],[{token:'invalid'},401],
    [{origin:'https://localhost.example'},403],[{method:'GET'},405],[{action:'cancel'},400],[{action:'checkout'},400]]){
    const {response,hits}=await lookup(options);
    assert.equal(response.status,status);
    assert.deepEqual(hits,[]);
  }
});
test('no paid theme is returned for missing, invalid or inaccessible orders',async()=>{
  assert.deepEqual(await (await lookup()).response.json(),{state:'none'});
  for (const options of [{result:{base:'#123456',accent:'red'}},{error:'failed'}]){
    const {response}=await lookup(options);
    assert.equal(response.status,503);
    assert.deepEqual(await response.json(),{state:'unavailable'});
  }
});
test('the homepage, app, offline cache and native packager use the same palettes',()=>{
  const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
  const app=read('app.html'), palettes=read('assets/road-palettes.css'), site=read('index.html');
  assert.match(read('assets/road-colours.css'),/road-palettes\.css/);
  assert.match(palettes,/--ink:#021128/);
  for(const scheme of ['blue','red','gold']){
    assert.ok(site.includes('value="'+scheme+'"'));
    assert.ok(app.includes('data-choice="'+scheme+'"'));
    assert.ok(palettes.includes('[data-scheme='+scheme+']{--rig:url('));
  }
  for(const file of ['assets/road-palettes.css','assets/app-colours.css','assets/app-colours.js']){
    for(const source of [app,read('sw.js'),read('scripts/build-web.mjs')])assert.ok(source.includes(file),file);
  }
});


test('homepage and web app share the versioned blue and silver preview',()=>{
  for (const page of ['index.html','app.html']) {
    const html=readFileSync(new URL('../'+page,import.meta.url),'utf8');
    for (const key of ['og:image','twitter:image']) {
      const attribute=key==='og:image'?'property':'name';
      assert.ok(html.includes('<meta '+attribute+'="'+key+'" content="https://truckingcostrau.com.au/assets/social-blue-silver-v1.jpg">'));
    }
    assert.match(html,/name="theme-color" content="#021128"/);
    assert.match(html,/property="og:image:width" content="1200"/);
    assert.match(html,/property="og:image:height" content="630"/);
  }
  const image=readFileSync(new URL('../assets/social-blue-silver-v1.jpg',import.meta.url));
  assert.equal(image.readUInt16BE(0),0xffd8);
});
