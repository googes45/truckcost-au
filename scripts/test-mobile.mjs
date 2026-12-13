// Run against generated files only. Stub every network request. No live account,
// phone services, GPS coordinates or payments are used in this UI smoke test.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { resolve, sep } from 'node:path';
import { mkdir, stat } from 'node:fs/promises';

const browser=await chromium.launch({ executablePath:process.env.CHROMIUM_PATH || undefined });
const screenshotDir=process.env.MOBILE_PREVIEWS;
const sets=[
  ['android',360,800,3,'android/app/src/main/assets/public'],
  ['ios',440,956,3,'ios/App/App/public'],
  ['compact',320,640,1,'www']
];
try {
  for(const [name,width,height,deviceScaleFactor,folder] of sets){
    const root=resolve(folder);
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor,hasTouch:true,isMobile:true,locale:'en-AU'});
    page.setDefaultTimeout(4000);
    const failures=[],external=[];
    page.on('pageerror',error=>{failures.push(error.message); console.error(name,error.message)});
    await page.route('**/*', async route=>{
      const u=new URL(route.request().url());
      if(u.origin!=='https://mobile.invalid'){external.push(u.origin);return route.abort()}
      const path=resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));
      if(!path.startsWith(root+sep)||!(await stat(path).catch(()=>null))?.isFile())return route.fulfill({status:404});
      return route.fulfill({path});
    });
    const capture=async screen=>{
      assert.deepEqual(failures,[]);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), name+' overflow on '+screen);
      if(screenshotDir && name!=='compact'){
        await mkdir(screenshotDir,{recursive:true});
        await page.screenshot({path:resolve(screenshotDir,name+'-'+screen+'.png'),animations:'disabled'});
      }
    };
    const click=selector=>page.locator(selector).first().click();
    const nav=tab=>click('button[data-tab="'+tab+'"]');
    await page.goto('https://mobile.invalid/');
    await page.locator('#cloudSignIn').waitFor();
    await capture('welcome');
    await click('a[href="?device=demo"]');
    await page.locator('#app:not(.hidden)').waitFor();
    await capture('dashboard');
    for(const tab of ['jobs','vehicles','expenses','jokes','more']){
      await nav(tab);
      await capture(tab);
    }
    assert.equal(await page.locator('[data-owner-billing], #plan-heading, [onclick="fleetPage()"]').count(),0);
    await click('button[onclick="signOut()"]');
    await click('a[href="?device=local"]');
    await nav('vehicles');
    assert.equal(await page.getByText('Workhorse',{exact:true}).count(),0);
    await click('[onclick="vehicleModal()"]');
    await page.fill('#vn','Local test rig');
    await click('[onclick="saveVehicle(0)"]');
    await nav('jobs');
    await click('[onclick="jobModal()"]');
    await page.fill('#jn','Local test load');
    await click('[onclick="saveJob()"]');
    await page.reload();await nav('jobs');
    await page.getByText('Local test load',{exact:true}).waitFor();
    await nav('more');
    await click('[onclick="signOut()"]');
    await click('a[href="?device=demo"]');
    await nav('jobs');
    assert.equal(await page.getByText('Local test load',{exact:true}).count(),0);
    await page.getByText('Brisbane → Mackay',{exact:true}).waitFor();
    await page.goto('https://mobile.invalid/?plan=owner-driver');
    await page.locator('#cloudSignIn').waitFor();
    assert.equal(await page.getByText('Owner-Driver subscription').count(),0);
    assert.deepEqual(failures,[]);
    assert.deepEqual(external,[]);
    console.log(name, width+'x'+height, 'offline launch, six tabs, saved truck and job, demo isolation and billing checks passed');
    await page.close();
  }
} finally { await browser.close(); }
