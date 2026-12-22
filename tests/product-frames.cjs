const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
let b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try{const page=await b.newPage({hasTouch:true});page.on('pageerror',e=>console.error(e.message));
let ids=['silver','heart','clock','round','pendant'];
await page.route('https://onlinegiftis.com/**',r=>{let n=ids.findIndex(k=>r.request().url().endsWith(k+'.webp'));return n===-1?r.fulfill({body:'<!doctype html><html dir="rtl" lang="ar"><body></body></html>',contentType:'text/html'}):r.fulfill({path:'assets/design-frames/'+ids[n]+'.webp',contentType:'image/webp'})});
await page.goto('https://onlinegiftis.com/');await page.addScriptTag({path:'assets/product-design.js'});
for(let width of [390,1350]){
await page.setViewportSize({width,height:830});
for(let id of ids){
 await page.evaluate(id=>{window.saved=null;OGProductDesign.open({name:'تجربة',designType:'frame_'+id,customizationType:id==='heart'?'text':'image'},async(f,t)=>{await OGProductDesign.saveAttachment(77,f);const copy=await OGProductDesign.getAttachment(77);window.saved=[copy.name,copy.size,t,copy.type,await copy.slice(0,500).text()]})},id);
 await page.locator('#ogDesignText').fill('عمر');
 if(id!=='heart')await page.locator('#ogDesignPhoto').setInputFiles('assets/design-frames/round.webp');
 await page.waitForFunction(()=>document.querySelector('#ogBackdrop').naturalWidth>0);
 await page.waitForTimeout(350);
 console.log(width,id,await page.locator('#ogFrame').evaluate(x=>[x.clientWidth,x.closest('.og-design-panel').scrollWidth,x.closest('.og-design-panel').clientWidth]));
 assert(await page.locator('#ogFrame').evaluate(x=>x.clientWidth>100&&x.closest('.og-design-panel').scrollWidth<=x.closest('.og-design-panel').clientWidth+1));
 if(id==='round'){
  await page.locator('#ogFrame').scrollIntoViewIfNeeded();
  const b=await page.locator('#ogZone').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+15,y+6);await page.mouse.up();
  assert(Number(await page.inputValue('#ogX'))>0);
  await page.mouse.wheel(0,-60);await page.waitForFunction(()=>+document.querySelector('#ogSize').value>100,null,{timeout:3000});
  const client=await page.context().newCDPSession(page);
  const touch=(type,...xs)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:xs.map((dx,id)=>({x:x+dx,y,id:id+1}))});
  await touch('touchStart',-20,20);await touch('touchMove',-35,35);await touch('touchEnd');
  await page.waitForFunction(()=>+document.querySelector('#ogSize').value>130,null,{timeout:3000});
  await client.detach();
 }
 await page.locator('#ogFrame').screenshot({path:id+width+'.png'});
 await page.locator('#ogDesignApply').click();await page.waitForFunction(()=>window.saved,null,{timeout:3000});
 const result=await page.evaluate(()=>saved);assert(result[1]>1000);
 if(id==='round'){
  assert.equal(result[3],'application/pdf');assert.match(result[0],/^mirror-18cm-.*\.pdf$/);
  assert(result[4].startsWith('%PDF-'));assert(result[4].includes('/MediaBox [0 0 510.236220 510.236220]'));
 }else assert.equal(result[3],'image/png');
}
}
console.log('10 previews and attachments passed')
}finally{await b.close()}
})()