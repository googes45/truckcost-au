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
    // Use only bundled catalogues, with a persisted RTL choice across reloads.
    const language = async code => {
      await page.selectOption('#tc-language',code);
      await page.waitForFunction(c => document.documentElement.lang.split('-')[0] === c,code);
    };
    assert.equal(await page.locator('#tc-language option').count(),27);
    await language('es');
    assert.equal(await page.locator('#cloudSignIn').innerText(),'Iniciar sesión');
    await language('ar');
    await page.reload();
    await page.locator('html[lang="ar"][dir="rtl"] #cloudSignIn').waitFor();
    await capture('welcome-ar');
    await language('en');
    assert.equal(await page.locator('#cloudSignIn').innerText(),'Sign in');
    const scheme = () => page.locator('html').getAttribute('data-scheme');
    assert.equal(await scheme(),'blue');
    await click('#language-bar .choose-colours');
    await click('[data-choice="red"]');
    await click('#colour-designer summary');
    await page.fill('#custom-base','#fafafa');
    await page.fill('#custom-accent','#000000');
    assert.equal(await page.locator('#colour-sample').evaluate(el=>getComputedStyle(el).color),'rgb(0, 0, 0)');
    assert.equal(await page.locator('#colour-order').isVisible(),false);
    assert.equal(await page.locator('html').getAttribute('data-custom'),null);
    await capture('colours');
    await click('#colour-dialog>form button');
    await page.reload();
    assert.equal(await scheme(),'red');
    await click('#language-bar .choose-colours');
    await click('[data-choice="gold"]');
    await click('#colour-dialog>form button');
    await click('a[href="?device=demo"]');
    await page.locator('#app:not(.hidden)').waitFor();
    assert.equal(await scheme(),'gold');
    await nav('more');
    await click('#content .choose-colours');
    await click('[data-choice="blue"]');
    await click('#colour-dialog>form button');
    await nav('home');
    assert.equal(await scheme(),'blue');
    await capture('dashboard');
    for(const tab of ['jobs','vehicles','expenses','jokes','more']){
      await nav(tab);
      await capture(tab);
      if(tab==='vehicles'){
        const label=page.getByText('Measured fuel use',{exact:true});
        assert.ok(await label.evaluate(el=>el.getBoundingClientRect().width>=92),'Narrow fuel label');
        await page.getByText('Incl. annual fixed costs',{exact:true}).waitFor();
      }
    }
    assert.equal(await page.locator('[data-owner-billing], #plan-heading, [onclick="fleetPage()"]').count(),0);
    await click('button[onclick="signOut()"]');
    await click('a[href="?device=local"]');
    await nav('vehicles');
    assert.equal(await page.getByText('Workhorse',{exact:true}).count(),0);
    await click('[onclick="vehicleModal()"]');
    await page.fill('#vn','Local test rig');
    await click('[onclick="saveVehicle(0)"]');
    await page.getByText('Add distance',{exact:true}).waitFor();
    await nav('jobs');
    await click('[onclick="jobModal()"]');
    await page.fill('#jn','Local test load');
    const profit = await page.locator('#jp').innerText();
    await language('zh');
    assert.equal(await page.locator('#jn').inputValue(),'Local test load');
    assert.equal(await page.locator('#jp').innerText(),profit);
    assert.doesNotMatch(await page.locator('#jm').innerText(),/true-cost margin/);
    await language('en');
    await click('[onclick="saveJob()"]');
    await page.reload();await nav('jobs');
    await page.getByText('Local test load',{exact:true}).waitFor();
    await nav('expenses');
    await click('[onclick="receiptModal()"]');
    const photo=resolve(root,'icons/icon-192.png');
    await page.locator('#riCamera').setInputFiles(photo);
    const preview=page.locator('#rpreview img');
    await preview.waitFor();
    await preview.evaluate(el=>el.decode());
    await click('#rpreview button');
    assert.equal(await preview.count(),0);
    await page.locator('#ri').setInputFiles(photo);
    await preview.waitFor();
    await page.fill('#rs','Offline supplier');
    await page.fill('#ra','110');
    await page.fill('#rg','120');
    await click('[onclick="saveReceiptExpense()"]');
    assert.equal(await page.locator('#modal.open').count(),1);
    await page.fill('#rg','10');
    // Simulate a write failure in this isolated fixture without filling disk.
    await page.evaluate(()=>{
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key==='truckcost_au_device_v1_local')throw new DOMException('Full','QuotaExceededError');
        write.call(this,key,value);
      };
      window.restoreTestStorage=()=>{Storage.prototype.setItem=write};
    });
    await click('[onclick="saveReceiptExpense()"]');
    await page.locator('dialog#saveWarning[open]').waitFor();
    assert.equal(await preview.count(),0);
    const stored=()=>page.evaluate(()=>localStorage.getItem('truckcost_au_device_v1_local'));
    assert.equal(JSON.parse(await stored()).expenses.length,0);
    await page.evaluate(()=>window.restoreTestStorage());
    await click('#saveWarning button:last-child');
    assert.equal(await page.locator('#saveWarning').count(),0);
    const snapshot=await stored(), rows=JSON.parse(snapshot).expenses;
    assert.equal(rows.length,1);
    assert.equal(rows[0].gst,10);
    assert.equal(rows[0].amount,110);
    assert.doesNotMatch(snapshot,/blob:|data:image|icon-192.png/);
    await page.reload();await nav('jobs');
    await page.getByText(/Excluded until you record distance/).first().waitFor();
    await click('[onclick="jobModal()"]');
    assert.match(await page.locator('#jcostdetail').innerText(),/excluded until you record distance/);
    await click('#modal .close');
    await nav('expenses');
    await page.getByText(/Offline supplier/).first().waitFor();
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
    console.log(name, width+'x'+height, 'offline launch, six tabs, truck, job, receipt, local save recovery, demo isolation and billing checks passed');
    await page.close();
  }
} finally { await browser.close(); }
