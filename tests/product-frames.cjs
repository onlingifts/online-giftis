const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try{const page=await b.newPage();page.on('pageerror',e=>console.error(e.message));
let ids=['silver','heart','clock','round','pendant'];
await page.route('https://onlinegiftis.com/**',r=>{let n=ids.findIndex(k=>r.request().url().endsWith(k+'.webp'));return n===-1?r.fulfill({body:'<!doctype html><html dir="rtl" lang="ar"><body></body></html>',contentType:'text/html'}):r.fulfill({path:'assets/design-frames/'+ids[n]+'.webp',contentType:'image/webp'})});
await page.goto('https://onlinegiftis.com/');await page.addScriptTag({path:'assets/product-design.js'});
for(let width of [390,1350]){
await page.setViewportSize({width,height:830});
for(let id of ids){
 await page.evaluate(id=>{window.saved=null;OGProductDesign.open({name:'تجربة',designType:'frame_'+id,customizationType:id==='heart'?'text':'image'},async(f,t)=>{window.saved=[f.name,f.size,t]})},id);
 await page.locator('#ogDesignText').fill('عمر');
 if(id!=='heart')await page.locator('#ogDesignPhoto').setInputFiles('assets/design-frames/round.webp');
 await page.waitForFunction(()=>document.querySelector('#ogBackdrop').naturalWidth>0);
 await page.waitForTimeout(350);
 console.log(width,id,await page.locator('#ogFrame').evaluate(x=>[x.clientWidth,x.closest('.og-design-panel').scrollWidth,x.closest('.og-design-panel').clientWidth]));
 assert(await page.locator('#ogFrame').evaluate(x=>x.clientWidth>100&&x.closest('.og-design-panel').scrollWidth<=x.closest('.og-design-panel').clientWidth+1));
 await page.locator('#ogFrame').screenshot({path:id+width+'.png'});
 await page.locator('#ogDesignApply').click();await page.waitForFunction(()=>window.saved,null,{timeout:3000});
 assert((await page.evaluate(()=>saved))[1]>1000);
}
}
console.log('10 previews and attachments passed')
}finally{await b.close()}
})()