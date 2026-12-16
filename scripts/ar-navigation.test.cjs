const test=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');

test('Arabic category and product navigation survives delayed metadata and a failed product request',async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const categories=[{key:'family',nameAr:'هدايا العائلة'},{key:'photo',nameAr:'هدايا الصور'}];
  const products=[{id:116,categories:['family'],price:400,stockQuantity:2,orderable:true,name:'هدية',storefront:{}}];
  let fail=true,hold=false,release;
  const gate=new Promise(resolve=>{release=resolve});
  await page.route('**/*',async route=>{
   const u=new URL(route.request().url());
   const file=path.resolve('.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
   if(u.hostname==='onlinegiftis.com'&&file.startsWith(process.cwd()+path.sep)&&fs.existsSync(file))return route.fulfill({path:file});
   const headers={'access-control-allow-origin':'*'};
   if(u.pathname==='/api/store/categories'){
    if(hold)await gate;
    return route.fulfill({headers,json:{categories}});
   }
   if(u.pathname==='/api/store/products')return route.fulfill({headers,status:fail?503:200,json:{products}});
   return route.fulfill({headers,json:{}});
  });
  await page.addInitScript(()=>{
   const get=window.fetch.bind(window);
   let first=true;
   window.fetch=(url,...args)=>{
    if(first&&String(url).includes('/api/store/products?')){
     first=false;
     window.simulatedTimeout=true;
     return Promise.reject(new DOMException('slow connection','TimeoutError'));
    }
    return get(url,...args);
   };
  });
  await page.goto('https://onlinegiftis.com/products/?category=family');
  await page.waitForSelector('#categories [data-cat=family]');
  assert.equal(await page.isDisabled('#checkoutSubmit'),true);
  fail=false;
  await page.getByText('إعادة المحاولة',{exact:true}).click();
  const card=page.locator('#productGrid a').first();
  await card.waitFor();
  assert.match(await card.getAttribute('href'),/116\/?\?category=family/);
  hold=true;
  await card.click();
  await page.waitForSelector('#buyBtn:enabled');
  assert.equal(await page.evaluate(()=>window.simulatedTimeout),true);
  release();
  await page.waitForSelector('#ogStoreCategories a[href$="category=photo"]',{state:'attached'});
  await page.click('.og-store-bottom button');
  assert.equal(await page.locator('dialog[open]').count(),1);
  assert.equal(await page.locator('dialog[open] nav a[href*="category="]').count(),2);
  await page.keyboard.press('Escape');
  await page.goBack();
  await card.waitFor();
  assert.equal(await page.locator('dialog[open]').count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
});
