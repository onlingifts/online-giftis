const {test}=require('node:test');const assert=require('node:assert/strict');const {chromium}=require('playwright');const {readFileSync}=require('node:fs');
test('out-of-stock visitor can sign in, subscribe/unsubscribe and sees availability on refresh',async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:900}});let subscribed=false,available=false,logged=false;const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://api.onlinegiftis.com/api/store/ar/restock?productId=71',async route=>{
   const method=route.request().method();if(method==='POST')subscribed=true;if(method==='DELETE')subscribed=false;await route.fulfill({json:{available,subscribed,loggedIn:logged}});
  });
  await page.setContent('<html lang="ar" dir="rtl"><body data-product-id="71"><main><div class="info"></div></main></body></html>');await page.evaluate(()=>{window.OGCustomerAuth={getAccessToken:async()=>null};});await page.addScriptTag({content:readFileSync(__dirname+'/../assets/og-ar-redesign/restock.js','utf8')});
  await page.locator('#ogRestock').waitFor({state:'visible'});await page.getByRole('button',{name:'أبلغني عند توفره',exact:true}).click();assert.equal(await page.locator('#ogRestockLogin').isVisible(),true);
  logged=true;await page.evaluate(()=>{window.OGCustomerAuth.getAccessToken=async()=>'local-fixture';window.dispatchEvent(new Event('og-customer-auth-changed'));});await page.locator('#ogRestockLogin').waitFor({state:'hidden'});
  await page.getByRole('button',{name:'أبلغني عند توفره',exact:true}).click();await page.getByRole('button',{name:'إلغاء إشعار التوفر',exact:true}).waitFor();assert.equal(subscribed,true);
  await page.getByRole('button',{name:'إلغاء إشعار التوفر',exact:true}).click();await page.getByRole('button',{name:'أبلغني عند توفره',exact:true}).waitFor();assert.equal(subscribed,false);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  available=true;await page.getByRole('button',{name:'تحديث التوفر',exact:true}).click();await page.locator('#ogRestock').waitFor({state:'hidden'});assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close();}
});
