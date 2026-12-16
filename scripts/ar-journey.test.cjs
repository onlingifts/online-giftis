const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');

test('Arabic retail flow stays offline, preserves edits, and only confirms an accepted order',async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 try{
  for(const width of [360,390,430,820,1024,1440,1920]){
   const page=await browser.newPage({viewport:{width,height:880},serviceWorkers:'block'});
   page.setDefaultTimeout(5000);
   const errors=[],requests=[];
   page.on('pageerror',error=>errors.push(error.message));
   const headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'OPTIONS,GET,POST'};
   await page.route('**/*',route=>{
    const req=route.request(),u=new URL(req.url()),file=path.resolve('.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
    if(req.method()==='OPTIONS')return route.fulfill({headers,status:204});
    if(u.host==='onlinegiftis.com'&&file.startsWith(process.cwd()+path.sep)&&fs.existsSync(file))return route.fulfill({path:file});
    if(u.host!=='api.onlinegiftis.com')return route.fulfill({status:404,headers});
    const data={
     products:{products:[{id:10,name:'هدية اختبار',categories:['kids'],price:100,stockQuantity:5,orderable:true,storefront:{},customizationType:'none'}]},
     categories:{categories:[{nameAr:'الأطفال',key:'kids'}]},
     config:{config:{freeDelivery:true,giftServices:true,deliveryFee:0,codFee:5,bankConfigured:false}},
     account:{customer:{id:'fixture',displayName:'اختبار'},benefits:{}},
     'ar/recipients':{recipients:[]},notifications:{notifications:[]},
     'ar/order-history':{orders:[],summary:{orderCount:0,deliveredCount:0}}
    };
    const key=u.pathname.slice('/api/store/'.length);
    if(key==='ar/orders'){
     requests.push(req.postDataBuffer().toString());
     if(requests.length===1)return route.fulfill({headers,status:409,json:{error:'تغير المخزون'}});
     return route.fulfill({headers,status:201,json:{order:{orderNumber:'LOCAL-1',total:105,saleTotal:100,deliveryFee:0,codFee:5,paymentMethod:'cod'}}});
    }
    return route.fulfill({headers,json:data[key]||{}});
   });
   await page.addInitScript(()=>{
    localStorage.setItem('og_customer_session_v1',JSON.stringify({accessToken:'offline-test',expiresAt:Date.now()+300000}));
    localStorage.setItem('og_cart_v1',JSON.stringify([{productId:10,quantity:1}]));
   });
   await page.goto('https://onlinegiftis.com/products/?cart=1');
   await page.waitForSelector('#cartModal.open');
   assert.equal(await page.isVisible('#influencerCheckout'),false);
   assert.equal(await page.isVisible('.checkout-costs'),false);
   await page.click('#checkoutNext');
   assert.equal(await page.locator('#checkoutCity option').count(),82);
   await page.fill('#ogGift','<em>هدية</em>');
   await page.locator('#ogHide').check();
   await page.locator('#ogPhoto').check();
   await page.reload();
   await page.waitForSelector('#cartModal.open');
   await page.click('#checkoutNext');
   assert.equal(await page.inputValue('#ogGift'),'<em>هدية</em>');
   assert.equal(await page.isChecked('#ogHide'),true);
   assert.equal(await page.isChecked('#ogPhoto'),true);
   await page.fill('#checkoutPhone','05550000000');
   await page.fill('#checkoutName','تجربة محلية');
   await page.selectOption('#checkoutCity',{index:1});
   await page.selectOption('#checkoutDistrict',{index:1});
   await page.fill('#checkoutAddress','عنوان محلي للتجربة');
   await page.fill('#ogGift','<em>هدية</em>');
   await page.click('#checkoutNext');
   assert.equal(await page.locator('#ogPreview em').count(),0);
   assert.equal(await page.isVisible('#influencerCheckout'),true);
   await page.locator('#ogPreview button').last().click();
   assert.equal(await page.inputValue('#ogGift'),'<em>هدية</em>');
   await page.click('#checkoutNext');
   assert.match(await page.innerText('#checkoutGrandTotal'),/105/);
   await page.click('#checkoutSubmit');
   await page.waitForSelector('#checkoutResult.err');
   assert.equal(await page.isVisible('#orderSuccessModal'),false);
   await page.evaluate(()=>{const button=document.querySelector('#checkoutSubmit');button.click();button.click()});
   await page.waitForSelector('#orderSuccessModal.open');
   assert.equal(await page.innerText('#orderSuccessNumber'),'LOCAL-1');
   assert.equal(requests.length,2);
   assert.ok(requests[1].includes('"giftServices":{"message":"<em>هدية</em>","hideSender":true,"photoBeforeShipping":true'));
   assert.equal(await page.evaluate(()=>sessionStorage.getItem('ar-gift-draft-v1')),null);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
});
