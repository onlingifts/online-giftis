(()=>{
'use strict';
// Lightweight visual design attachment: produces an image file for order preparation.
// This is a request preview, not a manufacturing-accurate product mockup.
let overlay=null, resolveCallback=null, imageBitmap=null, productLabel='',template='generic';
const $=id=>overlay?.querySelector('#'+id);
const tr=()=>document.documentElement.lang==='tr';
const t=(ar,tk)=>tr()?tk:ar;
function node(tag,cls,txt){
 const el=document.createElement(tag);if(cls)el.className=cls;
 if(txt!=null)el.textContent=txt;return el
}
const frames={frame_silver:[388,644,444,137],frame_heart:[902,474,133,69],frame_clock:[114,338,618,616],frame_round:[220,162,672,682],frame_pendant:[670,472,180,488]};
let activeFrame=null,requiredText=false,requiredImage=false;
function configureFrame(product){
 const canvas=$('ogDesignCanvas'),box=$('ogFrame'),zone=$('ogZone');
 activeFrame=Object.hasOwn(frames,template)?frames[template]:null;
 box.hidden=$('ogAdjust').hidden=!activeFrame;
 canvas.style.display=activeFrame?'none':'block';
 canvas.width=canvas.height=1080;
 if(!activeFrame)return;
 const [x,y,w,h]=activeFrame,pendant=template==='frame_pendant',heart=template==='frame_heart',mirror=template==='frame_clock'||template==='frame_round';
 const W=pendant?1536:1254,H=pendant?1024:1254;
 requiredText=product.requiresCustomizationText||['text','text_and_image'].includes(product.customizationType);
 requiredImage=template==='frame_round'||product.requiresCustomizationImage||['image','text_and_image'].includes(product.customizationType);
 $('ogDesignLabelText').textContent=t('الاسم أو العبارة','İsim veya yazı')+(requiredText?' *':'');
 $('ogDesignLabelPhoto').textContent=t('صورة التصميم','Tasarım fotoğrafı')+(requiredImage?' *':'');
 $('ogDesignTitle').textContent=productLabel;
 $('ogDesignNote').textContent=t('اسحب الصورة بالماوس أو بإصبعك. كبّر وصغّر بالعجلة أو بإصبعين.','Fotoğrafı sürükleyin. İki parmakla veya tekerlekle yakınlaştırın.');
 if(template==='frame_round')$('ogDesignNote').textContent+=t(' يُرفق ملف PDF دائري بقطر 18 سم دون الإطار.',' Çerçevesiz, 18 cm çaplı PDF eklenir.');
 box.style.aspectRatio=W+' / '+H;
 $('ogBackdrop').src='/assets/design-frames/'+template.slice(6)+'.webp';
 Object.assign(zone.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%',transform:heart?'rotate(-21deg)':'none',borderRadius:mirror?'50%':heart?'24%':'4%',clipPath:template==='frame_silver'?'polygon(0 0,24% 10%,50% 17%,78% 20%,100% 19%,100% 98%,75% 100%,49% 97%,23% 89%,0 78%)':'none',background:mirror?'#eeeae5':heart?'#fffefa':pendant?'linear-gradient(100deg,#ddd,#fafafa,#dcdcdc)':'linear-gradient(97deg,#bfa89a,#f7e8dc 9%,#d5bca9 38%,#f4decb 82%,#c7a994)'});
 zone.style.mixBlendMode='normal';
 $('ogArtwork').style.mixBlendMode=mirror?'normal':'multiply';
 canvas.width=pendant?540:1200;canvas.height=mirror?1200:Math.round(canvas.width*h/w);
 resetFrame();
}
function resetFrame(){for(const input of $('ogAdjust').querySelectorAll('input'))input.value=input.defaultValue}
function drawFrame(ctx,w,h,text,printing=false){
 const mirror=template==='frame_round'||template==='frame_clock';
 ctx.clearRect(0,0,w,h);ctx.save();
 if(printing||template==='frame_round'){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)}
 if(mirror){ctx.beginPath();ctx.arc(w/2,h/2,w/2,0,2*Math.PI);ctx.clip()}
 ctx.translate(w/2,h/2);
 if(imageBitmap){
  ctx.save();ctx.translate(w*Number($('ogX').value)/100,h*Number($('ogY').value)/100);
  ctx.rotate(Number($('ogAngle').value)*Math.PI/180);
  const scale=Math.max(w/imageBitmap.width,h/imageBitmap.height)*Number($('ogSize').value)/100;
  ctx.scale(scale,scale);if(!mirror)ctx.filter='grayscale(1)';
  ctx.drawImage(imageBitmap,-imageBitmap.width/2,-imageBitmap.height/2);ctx.restore()
 }
 if(text){
  const vertical=template==='frame_pendant';
  if(vertical)ctx.rotate(Math.PI/2);
  const length=vertical?h:w,depth=vertical?w:h;
  ctx.font='bold '+Math.round(Math.min(length*.21,depth*.52))+'px Arial';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=/[\u0600-\u06ff]/.test(text)?'rtl':'ltr';
  const y=imageBitmap?depth*.22:0;
  if(imageBitmap){ctx.strokeStyle='white';ctx.lineWidth=5*w/1200;ctx.strokeText(text,0,y,length*.79)}
  ctx.fillStyle='#231e1b';ctx.fillText(text,0,y,length*.79)
 }
 ctx.restore();
 if(printing)return;
 const preview=$('ogArtwork');preview.width=w;preview.height=h;preview.getContext('2d').drawImage(ctx.canvas,0,0)
}
async function roundPrint(canvas){
 const jpeg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.96));
 if(!jpeg)throw Error('JPEG encoding failed');
 const side=(180*72/25.4).toFixed(6);
 const parts=[],offsets=[0];
 let length=0;
 function write(data){parts.push(data);length+=typeof data==='string'?data.length:data.size}
 function object(id,body){offsets[id]=length;write(id+' 0 obj\n'+body+'\nendobj\n')}
 write('%PDF-1.4\n');
 object(1,'<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>');
 object(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
 object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+side+' '+side+'] /Resources << /XObject << /Photo 4 0 R >> >> /Contents 5 0 R >>');
 offsets[4]=length;
 write('4 0 obj\n<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.size+' >>\nstream\n');
 write(jpeg);write('\nendstream\nendobj\n');
 const stream='q\n'+side+' 0 0 '+side+' 0 0 cm\n/Photo Do\nQ\n';
 object(5,'<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream');
 const start=length;
 write('xref\n0 6\n0000000000 65535 f \n');
 for(const pos of offsets.slice(1))write(String(pos).padStart(10,'0')+' 00000 n \n');
 write('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
 return new File(parts,'mirror-18cm-'+Date.now()+'.pdf',{type:'application/pdf'});
}
function bindFrameGestures(){
 const box=$('ogFrame'),points=new Map();
 const input=k=>$('og'+k);
 const read=k=>Number(input(k).value);
 function gesture(){
  const [a,b=a]=points.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
 }
 function move(a,b,factor){
  const rect=$('ogZone').getBoundingClientRect();
  const zone=$('ogZone'),angle=template==='frame_heart'?21*Math.PI/180:0;
  function local(p){
   const x=p.x-rect.left-rect.width/2,y=p.y-rect.top-rect.height/2;
   return [(x*Math.cos(angle)-y*Math.sin(angle))*100/zone.offsetWidth,(x*Math.sin(angle)+y*Math.cos(angle))*100/zone.offsetHeight];
  }
  const old=read('Size');
  input('Size').value=old*factor;
  const scale=read('Size')/old,from=local(a),to=local(b);
  for(const [i,key] of ['X','Y'].entries())input(key).value=to[i]+(read(key)-from[i])*scale;
  draw();
 }
 box.addEventListener('pointerdown',e=>{
  if(!imageBitmap||e.button!==0||points.size>=2)return;
  e.preventDefault();box.setPointerCapture(e.pointerId);
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});box.style.cursor='grabbing';
 });
 box.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId)||!imageBitmap)return;
  const a=gesture();points.set(e.pointerId,{x:e.clientX,y:e.clientY});const b=gesture();
  move(a,b,a.d>3&&b.d>3?b.d/a.d:1);
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(event,e=>{points.delete(e.pointerId);if(!points.size)box.style.cursor='grab'});
 box.addEventListener('wheel',e=>{
  if(!imageBitmap||!e.deltaY)return;
  e.preventDefault();const p={x:e.clientX,y:e.clientY};move(p,p,e.deltaY<0?1.08:1/1.08);
 },{passive:false});
 box.ondragstart=()=>false;
 for(const k of ['X','Y','Size'])input(k).step='0.01';
}
function ensure(){
 if(overlay)return;
 overlay=node('div','og-design-overlay');overlay.hidden=true;
 overlay.innerHTML=`
  <div class="og-design-panel" role="dialog" aria-modal="true" aria-labelledby="ogDesignTitle">
   <div class="og-design-header">
    <h2 id="ogDesignTitle"></h2><button type="button" id="ogDesignClose" aria-label="Close">×</button>
   </div>
   <div class="og-design-body">
    <div class="og-design-tools">
      <label id="ogDesignLabelText" for="ogDesignText"></label>
      <input id="ogDesignText" maxlength="200" autocomplete="off"><label id="ogDesignSecondLabel" for="ogDesignSecondText"></label><input id="ogDesignSecondText" maxlength="80" autocomplete="off">
      <label id="ogDesignLabelPhoto" for="ogDesignPhoto"></label>
      <input id="ogDesignPhoto" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif">
      <div id="ogAdjust" hidden><label>الحجم<input id="ogSize" type="range" dir="ltr" min="20" max="300" value="100" style="padding:0"></label><label>يمين ويسار<input id="ogX" type="range" dir="ltr" min="-100" max="100" value="0" style="padding:0"></label><label>أعلى وأسفل<input id="ogY" type="range" dir="ltr" min="-100" max="100" value="0" style="padding:0"></label><label>الدوران<input id="ogAngle" type="range" dir="ltr" min="-180" max="180" value="0" style="padding:0"></label></div>
      <p id="ogDesignNote"></p>
      <button type="button" id="ogDesignClear"></button>
    </div>
    <div id="ogFrame" hidden style="position:relative;align-self:center;width:100%;min-width:0;overflow:hidden;border-radius:16px"><img alt="" id="ogBackdrop" style="position:absolute;inset:0;width:100%;height:100%"><div id="ogZone" style="position:absolute;overflow:hidden"><canvas id="ogArtwork" aria-label="معاينة على المنتج" style="width:100%;height:100%;max-height:none;aspect-ratio:auto;border:0;border-radius:0;object-fit:fill"></canvas></div></div>
    <canvas id="ogDesignCanvas" width="1080" height="1080" aria-label="Design preview"></canvas>
   </div>
   <div class="og-design-actions"><button type="button" id="ogDesignCancel"></button><button type="button" id="ogDesignApply"></button></div>
  </div>`;
 document.body.appendChild(overlay);
 bindFrameGestures();
 $('ogAdjust').oninput=draw;
 $('ogDesignClose').onclick=close;
 $('ogDesignCancel').onclick=close;
 overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 $('ogDesignText').addEventListener('input',draw);$('ogDesignSecondText').addEventListener('input',draw);
 $('ogDesignPhoto').addEventListener('change',async()=>{
  const file=$('ogDesignPhoto').files?.[0];
  if(imageBitmap){imageBitmap.close?.();imageBitmap=null}
  if(file){
   if(file.size>10*1024*1024){alert(t('الصورة أكبر من 10MB','Görsel 10MB sınırını aşıyor'));$('ogDesignPhoto').value='';return}
   try{const decoded=await createImageBitmap(file);if(overlay.hidden||file!==$('ogDesignPhoto').files?.[0]){decoded.close?.();return}imageBitmap=decoded}catch{
    alert(t('تعذر قراءة الصورة؛ اختر JPG أو PNG أو WebP.','Görsel açılamadı; JPG, PNG veya WebP seçin.'));$('ogDesignPhoto').value=''
   }
  }
  draw()
 });
 $('ogDesignClear').onclick=()=>{resetFrame();$('ogDesignText').value='';$('ogDesignSecondText').value='';$('ogDesignPhoto').value='';if(imageBitmap){imageBitmap.close?.();imageBitmap=null}draw()};
 $('ogDesignApply').onclick=()=>{
   const canvas=$('ogDesignCanvas'),label=[$('ogDesignText').value.trim(),$('ogDesignSecondText').value.trim()].filter(Boolean).join(' · ');
   if(activeFrame&&requiredText&&!label){alert(t("أدخل النص المطلوب","Metni girin"));return}
   if(activeFrame&&requiredImage&&!imageBitmap){alert(t("اختر صورة التصميم","Fotoğraf seçin"));return}
   if(template==='name_lamp'&&!$('ogDesignText').value.trim()){alert(t('أدخل الاسم الأول للأباجور.','Lamba için birinci ismi yazın.'));return}
   if(template==='mirror_heart'&&!imageBitmap){alert(t('اختر الصورة اللي بدك تطبعها على المراية.','Aynaya basılacak fotoğrafı seçin.'));return}
   if(!label&&!imageBitmap){alert(t('أدخل نصًا أو اختر صورة للتصميم.','Tasarım için metin yazın veya görsel seçin.'));return}
   $('ogDesignApply').disabled=true;
   if(template==='frame_round'){
    const sheet=document.createElement('canvas'),save=resolveCallback;
    sheet.width=sheet.height=2126;
    drawFrame(sheet.getContext('2d'),2126,2126,label,true);
    roundPrint(sheet).then(async file=>{
     if(save!==resolveCallback)return;
     await save(file,label);
     if(save===resolveCallback)close();
    }).catch(()=>alert(t('تعذر إرفاق ملف الطباعة. أعد المحاولة.','PDF eklenemedi. Tekrar deneyin.'))).finally(()=>{$('ogDesignApply').disabled=false});
    return;
   }
   canvas.toBlob(async blob=>{
    $('ogDesignApply').disabled=false;
    if(!blob){alert(t('تعذر حفظ التصميم.','Tasarım kaydedilemedi.'));return}
    const file=new File([blob],'online-gifts-'+template+'-design-'+Date.now()+'.png',{type:'image/png'});
    const save=resolveCallback;
    try{await save?.(file,label);close()}catch(error){alert(t('تعذر إرفاق التصميم. جرّب مرة تانية.','Tasarım eklenemedi. Lütfen tekrar deneyin.'))}
   },'image/png')
 };
 document.addEventListener('keydown',e=>{if(!overlay?.hidden&&e.key==='Escape')close()});
}
function draw(){
 const canvas=$('ogDesignCanvas'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;if(!ctx)return;
 if(activeFrame)return drawFrame(ctx,w,h,$('ogDesignText').value.trim());
 ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
 const text=$('ogDesignText').value.trim(),second=$('ogDesignSecondText').value.trim();
 const fit=(value,y,start=100)=>{let size=start;ctx.font='bold '+size+'px Cairo, Arial';while(size>24&&ctx.measureText(value).width>900){size-=3;ctx.font='bold '+size+'px Cairo, Arial'}ctx.fillStyle='#222';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,w/2,y,900)};
 if(template==='name_lamp'){
  fit(text||t('الاسم الأول','Birinci isim'),second?410:540,140);
  if(second){fit('♡',540,100);fit(second,680,140)}
  return
 }
 ctx.save();
 if(template==='mirror_heart'){
  ctx.beginPath();ctx.moveTo(540,840);ctx.bezierCurveTo(120,580,30,230,295,160);ctx.bezierCurveTo(420,125,515,210,540,290);ctx.bezierCurveTo(565,210,660,125,785,160);ctx.bezierCurveTo(1050,230,960,580,540,840);ctx.closePath();ctx.clip()
 }
 if(imageBitmap){const scale=template==='mirror_heart'?Math.max(900/imageBitmap.width,720/imageBitmap.height):Math.min(900/imageBitmap.width,720/imageBitmap.height);const dw=imageBitmap.width*scale,dh=imageBitmap.height*scale;ctx.drawImage(imageBitmap,540-dw/2,490-dh/2,dw,dh)}else{ctx.fillStyle='#fff0f5';ctx.fillRect(90,130,900,720);ctx.font='120px Arial';ctx.fillStyle='#d65582';ctx.textAlign='center';ctx.fillText('♡',540,500)}
 ctx.restore();if(text)fit(text,940,64)
}
function close(){
 if(!overlay)return;
 overlay.hidden=true;document.body.classList.remove('og-design-open');
 if(imageBitmap){imageBitmap.close?.();imageBitmap=null}
 resolveCallback=null
}
function open(product,onSave){
 ensure();
 productLabel=String(product?.name||'').slice(0,100);template=product?.designType||product?.storefront?.details?.designTemplate||'generic';
 resolveCallback=onSave;
 $('ogDesignTitle').textContent=template==='name_lamp'?t('صمّم أباجور الأسماء','İsim lambanı tasarla'):template==='mirror_heart'?t('صمّم صورتك للمراية','Ayna fotoğrafını tasarla'):t('صمّم هديتك','Hediyeni tasarla');
 $('ogDesignLabelText').textContent=template==='name_lamp'?t('الاسم الأول *','Birinci isim *'):t('الاسم أو العبارة — اختياري','İsim veya yazı — isteğe bağlı');
 $('ogDesignSecondLabel').textContent=t('الاسم الثاني — اختياري','İkinci isim — isteğe bağlı');$('ogDesignSecondLabel').hidden=template!=='name_lamp';$('ogDesignSecondText').hidden=template!=='name_lamp';$('ogDesignSecondText').value='';
 $('ogDesignLabelPhoto').textContent=template==='mirror_heart'?t('اختر الصورة للمراية *','Ayna fotoğrafını seç *'):t('ارفع صورتك للتصميم (اختياري)','Tasarım için görsel yükle (isteğe bağlı)');
 $('ogDesignNote').textContent=t('هذه معاينة لتوضيح طلبك وليست شكل المنتج النهائي. سيتم إرفاق التصميم بالطلب.','Bu görsel sipariş tercihinizin önizlemesidir; nihai ürünün birebir görünümü değildir. Dosya siparişe eklenecektir.');
 $('ogDesignClear').textContent=t('مسح التصميم','Tasarımı temizle');
 $('ogDesignCancel').textContent=t('إلغاء','İptal');
 $('ogDesignApply').textContent=t('اعتماد التصميم وإرفاقه بالطلب','Tasarımı kaydet ve siparişe ekle');
 const existing=String(product?.customizationText||'');const names=existing.split(' · ');$('ogDesignText').value=template==='name_lamp'?names[0]:existing;$('ogDesignText').maxLength=template==='name_lamp'?80:200;if(template==='name_lamp')$('ogDesignSecondText').value=names.slice(1).join(' · ');
 $('ogDesignPhoto').value='';$('ogDesignPhoto').hidden=template==='name_lamp';$('ogDesignLabelPhoto').hidden=template==='name_lamp';
 if(imageBitmap){imageBitmap.close?.();imageBitmap=null}
 configureFrame(product);
 overlay.hidden=false;document.body.classList.add('og-design-open');
 draw();$('ogDesignText').focus()
}
const css=node('style');
css.textContent=`
#ogFrame{touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
#ogFrame img{pointer-events:none}
.og-design-panel *{box-sizing:border-box;min-width:0}
.og-design-panel [hidden]{display:none!important}
.og-design-header h2{overflow-wrap:anywhere}
.og-design-panel .og-design-tools input{max-width:100%}
.og-design-overlay[hidden]{display:none!important}
.og-design-overlay{position:fixed;z-index:999999;inset:0;background:rgba(17,12,17,.72);display:flex;align-items:center;justify-content:center;padding:12px}
.og-design-panel{width:min(790px,100%);max-height:94vh;overflow:auto;border-radius:22px;background:white;color:#241b1c;box-shadow:0 22px 80px #0005}
.og-design-header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #eae1e0;padding:16px 22px}
.og-design-header h2{font-size:22px;margin:0}
.og-design-header button{border:0;background:#eee6e6;width:36px;height:36px;border-radius:50%;font-size:25px;cursor:pointer}
.og-design-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:18px;padding:20px}
.og-design-tools{display:flex;flex-direction:column;gap:10px;font-size:14px}
.og-design-tools label{font-weight:700}
.og-design-tools input{border:1px solid #ded1d1;border-radius:11px;padding:11px;width:100%;font-size:14px}
.og-design-tools p{font-size:12px;line-height:1.8;color:#736264}
.og-design-tools button,.og-design-actions button{border-radius:12px;border:1px solid #e1d3d1;background:white;padding:12px 16px;font-weight:700;cursor:pointer}
.og-design-body canvas{display:block;width:100%;max-height:460px;aspect-ratio:1/1;object-fit:contain;border-radius:14px;border:1px solid #eee4e3;background:#faf0ef}
.og-design-actions{display:flex;justify-content:flex-end;gap:10px;padding:16px 20px;border-top:1px solid #eee4e3}
#ogDesignApply{background:#2d2324;color:white}
#ogDesignApply:disabled{opacity:.5}
.og-design-open{overflow:hidden}
.og-design-trigger{display:block;margin:9px 0;border:1px solid #ba8b94;background:#fff1f4;color:#7a2f46;border-radius:12px;padding:11px 14px;font-weight:800;cursor:pointer}
@media(max-width:640px){.og-design-body{grid-template-columns:minmax(0,1fr)}#ogFrame{grid-row:1}.og-design-header h2{font-size:18px}.og-design-actions{flex-direction:column-reverse}}
`;
document.head.appendChild(css);
async function attachment(action,id,file){
 return new Promise((resolve,reject)=>{const request=indexedDB.open('og-order-designs',1);request.onupgradeneeded=()=>request.result.createObjectStore('attachments');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('attachments',action==='get'?'readonly':'readwrite'),store=tx.objectStore('attachments');let operation=action==='get'?store.get(String(id)):action==='delete'?store.delete(String(id)):store.put({blob:file,name:file.name,type:file.type},String(id));let value;operation.onsuccess=()=>{value=operation.result};tx.oncomplete=()=>{db.close();resolve(action==='get'&&value?new File([value.blob],value.name,{type:value.type}):value)};tx.onerror=()=>{db.close();reject(tx.error)}}})
}
window.OGProductDesign={hasFrame:p=>Object.hasOwn(frames,p?.designType),open,saveAttachment:(id,file)=>attachment('put',id,file),getAttachment:id=>attachment('get',id),removeAttachment:id=>attachment('delete',id)};
})();