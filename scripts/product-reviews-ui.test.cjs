const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
test('product reviews show honest empty state, verified form and direct publication on phone/desktop',async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{for(const width of [375,1280]){
  const page=await browser.newPage({viewport:{width,height:900}});let saved=null;
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.route('https://api.onlinegiftis.com/api/store/ar/product-reviews?productId=71',async route=>{
   if(route.request().method()==='POST'){const body=route.request().postDataJSON();saved={...body,name:'عمر',verifiedPurchase:true};await route.fulfill({json:{review:saved}});return;}
   const eligible=Boolean(route.request().headers().authorization);
   await route.fulfill({json:{count:saved?1:0,average:saved?saved.rating:null,reviews:saved?[saved]:[],eligible,mine:eligible?saved:null}});
  });
  await page.setContent('<html lang="ar" dir="rtl"><body data-product-id="71"><main></main></body></html>');
  await page.evaluate(()=>{window.OGCustomerAuth={getAccessToken:async()=>null};});
  await page.addScriptTag({content:readFileSync(__dirname+'/../assets/og-ar-redesign/product-reviews.js','utf8')});
  await page.locator('#productReviewSummary').filter({hasText:'لا توجد تقييمات'}).waitFor();
  assert.equal(await page.locator('#productReviewForm').isVisible(),false);
  assert.equal(await page.getByRole('link',{name:'تسجيل الدخول'}).getAttribute('href'),'/products/?account=1');
  await page.evaluate(()=>{window.OGCustomerAuth.getAccessToken=async()=>'local-token';window.dispatchEvent(new Event('og-customer-auth-changed'));});
  await page.locator('#productReviewForm').waitFor({state:'visible'});
  await page.locator('#productReviewRating').selectOption('4');await page.locator('#productReviewText').fill('<img src=x onerror=alert(1)> ممتاز');
  await page.getByRole('button',{name:'نشر التقييم',exact:true}).click();
  await page.locator('#productReviewStatus').filter({hasText:'تم نشر تقييمك'}).waitFor();
  await page.locator('#productReviewSummary').filter({hasText:'4.0 من 5'}).waitFor();
  assert.equal(await page.locator('#productReviewList img').count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.deepEqual(errors,[]);await page.close();
 }}finally{await browser.close();}
});
