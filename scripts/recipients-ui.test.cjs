const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
test('Arabic address book works on phone and desktop without overflow or markup injection',async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try {for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let rows=[];
  await page.route('https://api.onlinegiftis.com/api/store/ar/recipients',async route=>{
   const request=route.request(),method=request.method(),body=request.postDataJSON();
   if(method==='POST'){rows.push({...body,id:'abc'});await route.fulfill({json:{recipient:rows.at(-1)}});return;}
   if(method==='PUT'){rows=[{...body}];await route.fulfill({json:{recipient:body}});return;}
   if(method==='DELETE'){rows=[];await route.fulfill({json:{ok:true}});return;}
   await route.fulfill({json:{recipients:rows}});
  });
  await page.setContent('<!doctype html><html lang="ar" dir="rtl"><body><div id="accountMemberView"><button id="accountLogout">خروج</button></div><div class="checkout-grid"><input id="checkoutName"><input id="checkoutPhone"><select id="checkoutCity"><option value="İstanbul">İstanbul</option></select><select id="checkoutDistrict"><option value="Fatih">Fatih</option></select><textarea id="checkoutAddress"></textarea></div></body></html>');
  await page.evaluate(()=>{window.OG_TR_LOCATIONS={'İstanbul':['Fatih']};window.OGCustomerAuth={getAccessToken:async()=>'local-fixture'};});
  await page.addScriptTag({content:readFileSync(__dirname+'/../assets/og-ar-redesign/recipients.js','utf8')});
  await page.getByRole('button',{name:'إضافة مستلم',exact:true}).click();
  await page.locator('[name=name]').fill('<img src=x onerror=alert(1)>');
  await page.locator('[name=label]').fill('المنزل');await page.locator('[name=phone]').fill('+905551234567');
  await page.locator('[name=city]').selectOption('İstanbul');await page.locator('[name=district]').selectOption('Fatih');await page.locator('[name=address]').fill('عنوان اختبار محلي طويل');
  await page.getByRole('button',{name:'حفظ المستلم',exact:true}).click();
  await page.locator('#recipientStatus').filter({hasText:'تم حفظ المستلم'}).waitFor();
  assert.equal(await page.locator('#recipientList img').count(),0);
  await page.locator('#checkoutRecipientSaved').selectOption('abc');
  assert.equal(await page.locator('#checkoutName').inputValue(),'<img src=x onerror=alert(1)>');
  await page.getByRole('button',{name:'تعديل',exact:true}).click();await page.locator('[name=name]').fill('اسم معدل');await page.getByRole('button',{name:'حفظ المستلم',exact:true}).click();
  await page.locator('#recipientList').filter({hasText:'اسم معدل'}).waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'حذف',exact:true}).click();
  await page.locator('#recipientStatus').filter({hasText:'تم حذف المستلم'}).waitFor();
  await page.evaluate(()=>window.OGRecipients.sync(false));assert.equal(await page.locator('#checkoutRecipientSaved').isVisible(),false);
  assert.deepEqual(errors,[]);await page.close();
 }}finally {await browser.close();}
});
test('Turkish page receives no address UI changes',async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try {const page=await browser.newPage();await page.setContent('<html lang="tr"><body><div id="accountMemberView"></div></body></html>');await page.addScriptTag({content:readFileSync(__dirname+'/../assets/og-ar-redesign/recipients.js','utf8')});assert.equal(await page.locator('.og-recipient-book').count(),0);}finally{await browser.close();}
});
