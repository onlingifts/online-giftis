const {test}=require('node:test');const assert=require('node:assert/strict');const {chromium}=require('playwright');const {readFileSync}=require('node:fs');
test('customer declares residence and sees blocked status on phone and desktop',async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:900}});let country=null;const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://api.onlinegiftis.com/api/store/ar/profile',async route=>{
   if(route.request().method()==='PATCH'){const body=route.request().postDataJSON();assert.deepEqual(Object.keys(body),['residenceCountry']);country=body.residenceCountry;}
   await route.fulfill({json:{residenceCountry:country,blocked:true}});
  });
  await page.setContent('<html lang="ar" dir="rtl"><body><div id="accountMemberView"></div></body></html>');await page.evaluate(()=>{window.OGCustomerAuth={getAccessToken:async()=>'local-fixture'};});
  await page.addScriptTag({content:readFileSync(__dirname+'/../assets/og-ar-redesign/customer-profile.js','utf8')});
  await page.locator('#customerBlockNotice').waitFor({state:'visible'});
  assert.equal(await page.locator('#customerResidenceCountry').inputValue(),'');
  await page.locator('#customerResidenceCountry').fill('تركيا');await page.getByRole('button',{name:'حفظ بلد الإقامة'}).click();await page.locator('#customerCountryStatus').filter({hasText:'تم حفظ'}).waitFor();assert.equal(country,'تركيا');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.evaluate(()=>window.OGCustomerProfile.sync(null));assert.equal(await page.locator('#customerResidenceCountry').inputValue(),'');assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close();}
});
