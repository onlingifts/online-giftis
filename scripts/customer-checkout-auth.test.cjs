const {test}=require('node:test');const assert=require('node:assert/strict');const {chromium}=require('playwright');const {readFileSync}=require('node:fs');
test('actual Arabic checkout asks guests to sign in, preserves cart/recipient and never auto submits',async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:900}});let orderRequests=0;const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
   localStorage.setItem('og_lang','ar');localStorage.setItem('og_cart_v1',JSON.stringify([{productId:71,quantity:1}]));
   let token=null;window.OGCustomerAuth={consumeOAuthCallback:()=>null,providerEnabled:async()=>false,getAccessToken:async()=>token,signIn:async()=>{token='local-fixture'},signOut:async()=>{token=null}};
  });
  await page.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(url.hostname==='fixture.test'&&url.pathname==='/products/'){
    const keep=['boutique-presentation.js','responsive-images.js','tr-location-data.js'];
    const html=readFileSync('products/index.html','utf8').replace(/<script\b[^>]*\bsrc=[^>]*>[\s\S]*?<\/script>/gi,tag=>keep.some(file=>tag.includes('/assets/'+file))?tag:'');
    await route.fulfill({contentType:'text/html',body:html});return;
   }
   if(url.hostname==='fixture.test'&&url.pathname.startsWith('/assets/')){await route.fulfill({contentType:'application/javascript',body:readFileSync(url.pathname.slice(1),'utf8')});return;}
   if(url.hostname==='api.onlinegiftis.com'){
    let data={};
    if(url.pathname.endsWith('/config'))data={config:{deliveryFee:100,codFee:0,maxCodCollection:10000,freeDelivery:false,bankConfigured:false}};
    else if(url.pathname.endsWith('/products'))data={products:[{id:71,name:'هدية الاختبار المحلي',price:1000,stockQuantity:10,orderable:true,categories:[],hasImage:false,paymentPolicy:'cod',customizationType:'none'}]};
    else if(url.pathname.endsWith('/categories'))data={categories:[]};
    else if(url.pathname.endsWith('/account'))data={customer:{id:1,displayName:'عميل الاختبار',email:'buyer@example.test',phone:'05551234567'},benefits:{weekly:{}}};
    else if(url.pathname.endsWith('/notifications'))data={notifications:[],unreadCount:0};
    else if(url.pathname.endsWith('/orders')){orderRequests++;throw Error('Checkout must not submit during authentication');}
    await route.fulfill({json:data});return;
   }
   await route.abort();
  });
  await page.goto('https://fixture.test/products/?cart=1');
  await page.locator('#cartModal.open').waitFor();await page.locator('#checkoutName').fill('مستلم محفوظ');
  try{await page.locator('#checkoutSubmit:enabled').waitFor({timeout:5000});}catch(error){console.log(JSON.stringify({errors,cart:await page.locator('#cartItems').innerText(),button:await page.locator('#checkoutSubmit').evaluate(el=>({disabled:el.disabled,display:getComputedStyle(el).display})),storage:await page.evaluate(()=>localStorage.getItem('og_cart_v1')),body:await page.locator('body').innerText()}));throw error;}await page.locator('#checkoutSubmit').click();
  await page.locator('#accountModal.open').waitFor();assert.match(await page.locator('#accountResult').innerText(),/سجّل الدخول أو أنشئ حساباً/);
  await page.locator('#accountEmail').fill('buyer@example.test');await page.locator('#accountPassword').fill('LocalFixture123');await page.locator('#accountSubmit').click();
  await page.locator('#cartModal.open').waitFor();assert.equal(await page.locator('#checkoutName').inputValue(),'مستلم محفوظ');
  assert.equal(JSON.parse(await page.evaluate(()=>localStorage.getItem('og_cart_v1'))).length,1);assert.equal(orderRequests,0);assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close();}
});
