const {test}=require('node:test');const assert=require('node:assert/strict');const {chromium}=require('playwright');const {readFileSync}=require('node:fs');
test('customer history paginates, renders escaped product snapshots and clears on logout',async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://api.onlinegiftis.com/api/store/ar/order-history**',async route=>{
   const next=route.request().url().includes('before=4');
   await route.fulfill({json:{orders:[{id:next?3:5,orderNumber:next?'web3':'web5',status:'delivered',recipientName:'مستلم',city:'İstanbul',district:'Fatih',total:100,createdAt:'2026-12-11 08:00:00',items:[{productId:71,name:'<img src=x onerror=alert(1)>',quantity:1,unitPrice:50,customizationText:'اسم مخصص'}]}],nextCursor:next?null:4,summary:{orderCount:2,deliveredCount:2,deliveredOrderValue:200}}});
  });
  await page.setContent('<html lang="ar" dir="rtl"><body><div id="accountMemberView"><button id="accountLogout">خروج</button></div></body></html>');
  await page.evaluate(()=>{window.OGCustomerAuth={getAccessToken:async()=>'local-fixture'};});
  await page.addScriptTag({content:readFileSync(__dirname+'/../assets/og-ar-redesign/customer-orders.js','utf8')});
  await page.locator('#customerOrderSummary').filter({hasText:'200'}).waitFor();
  assert.equal(await page.locator('#customerOrderList img').count(),0);
  await page.getByRole('button',{name:'عرض طلبات أقدم'}).click();await page.locator('#customerOrderList').filter({hasText:'web3'}).waitFor();
  assert.equal(await page.locator('#customerOrderList article').count(),2);
  assert.equal(await page.locator('#customerOrderMore').isVisible(),false);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.evaluate(()=>window.OGCustomerOrders.sync(false));assert.equal(await page.locator('#customerOrderList article').count(),0);
  assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close();}
});
