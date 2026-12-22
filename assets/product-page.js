(()=>{
 const API='https://api.onlinegiftis.com';
 const WA='https://wa.me/message/LR3NY7SMCEM3B1/';
 const params=new URLSearchParams(location.search);
 const id=Number(document.body.dataset.productId)||Number(params.get('id'))||0;
 let product=null;
 const initialBuy=document.getElementById('buyBtn');
 if(initialBuy){initialBuy.disabled=true;initialBuy.setAttribute('aria-busy','true');}
 let selectedQuantity=1;
 let intentHandled=false;
 let categoryMeta={};
 const $=x=>document.getElementById(x);
 const money=v=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(Number(v||0))+' ₺';
 const requested=params.get('lang');
 const currentLang=requested==='tr'?'tr':requested==='ar'?'ar':document.body.dataset.renderedLang||(location.pathname.startsWith('/tr/')?'tr':/^\/products\/\d+\/?$/.test(location.pathname)?'ar':localStorage.getItem('og_lang')==='tr'?'tr':'ar');
 const txt=(ar,tr)=>currentLang==='tr'?tr:ar;
 document.documentElement.lang=currentLang;document.documentElement.dir=currentLang==='tr'?'ltr':'rtl';
 const loadingCopy=document.querySelector('.copy');if(loadingCopy&&!document.body.dataset.renderedLang)loadingCopy.hidden=true;
 if(currentLang==='tr'&&document.body.dataset.renderedLang!=='tr'){document.title='Ürün detayları | Online Gifts';const h=document.querySelector('.info h1');if(h)h.textContent='Ürün yükleniyor…';if($('buyBtn'))$('buyBtn').textContent='Yükleniyor…'}
 const localizedName=p=>{
  const s=p?.storefront||{};
  return currentLang==='tr'?(s.nameTr||p.name||''):(s.nameAr||p.name||'');
 };
 const localizedDescription=p=>{
  const s=p?.storefront||{};
  return currentLang==='tr'?(s.descriptionTr||s.shortDescriptionTr||''):(s.descriptionAr||s.shortDescriptionAr||p.description||'');
 };
 function setText(selector,value){const el=document.querySelector(selector);if(el)el.textContent=value}
 function setHref(selector,value){const el=document.querySelector(selector);if(el)el.setAttribute('href',value)}
 function updateCategoryLink(p){
  const cat=document.querySelector('.product-options a');
  if(cat&&window.OGThemes){let key=OGThemes.productCategory(p,params.get('category'));if(Object.keys(categoryMeta).length&&!categoryMeta[key])key=OGThemes.list(p).find(c=>categoryMeta[c])||'all';const info=OGThemes.info(key);const meta=categoryMeta[key];cat.textContent=currentLang==='tr'?(meta?.nameTr||info.tr):(meta?.nameAr||info.ar);cat.href=(currentLang==='tr'?'/tr/products/?':'/products/?')+'category='+encodeURIComponent(key)}
 }
 function applyLanguageShell(p){
  document.documentElement.lang=currentLang;
  document.documentElement.dir=currentLang==='tr'?'ltr':'rtl';
  localStorage.setItem('og_lang',currentLang);
  const name=localizedName(p),description=localizedDescription(p);
  const localizedUrl=location.origin+(currentLang==='tr'&&p.storefront?.nameTr&&(p.storefront?.descriptionTr||p.storefront?.shortDescriptionTr)?'/tr':'')+'/products/'+id+'/';
  const canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=localizedUrl;
  if(currentLang==='tr'){
   const s=p.storefront||{};
   document.title=s.seoTitleTr||((name||'Ürün')+' | Online Gifts Türkiye');
   const meta=document.querySelector('meta[name="description"]');if(meta)meta.content=s.metaDescriptionTr||description||'Online Gifts kişiye özel hediye ürünü.';
   setHref('.brand','/tr/');
   setText('.nav-actions .store','Tüm ürünler');setHref('.nav-actions .store','/tr/products/');
   setText('.nav-actions .wa','WhatsApp');
   const crumb=document.querySelector('.crumb');if(crumb)crumb.innerHTML='<a href="/tr/">Ana sayfa</a> / <a href="/tr/products/">Ürünler</a> / '+escapeHtml(name);
   const badge=document.querySelector('.info .badge');if(badge)badge.textContent='Çok satan';
   const trusts=document.querySelectorAll('.trust div');
   if(trusts[0])trusts[0].innerHTML='<i class="fa-solid fa-palette"></i>Kişiye özel üretim';
   if(trusts[1])trusts[1].innerHTML='<i class="fa-solid fa-box"></i>Özenli paketleme';
   if(trusts[2])trusts[2].innerHTML='<i class="fa-solid fa-truck-fast"></i>Türkiye içi teslimat';
   const panels=document.querySelectorAll('.copy .panel');
   if(panels[0]){
    const h=panels[0].querySelector('h2');if(h)h.textContent='Bu ürün hakkında';
    const ps=panels[0].querySelectorAll('p');if(ps[0])ps[0].textContent=description||name;if(ps[1])ps[1].textContent='Görünen fiyat ve stok Online Gifts sisteminden güncellenir. Kişiye özel ürünlerde metin, görsel veya tasarım dosyanızı sipariş sırasında ekleyebilirsiniz.'
   }
   if(panels[1]){
    const h=panels[1].querySelector('h2');if(h)h.textContent='Online Gifts · 2016’dan beri';
    const ul=panels[1].querySelector('ul');if(ul)ul.innerHTML='<li>Ürüne göre kişiye özel tasarım, baskı ve hazırlık.</li><li>Transfer baskı, lazer kazıma, 3D baskı ve NFC ürünleri.</li><li>Türkiye içi teslimat.</li><li>Özel adet ve tasarımlar için WhatsApp desteği.</li>'
   }
   const footer=document.querySelector('.footer .container');if(footer)footer.innerHTML='<span>© Online Gifts — 2016’dan beri</span><span><a href="/tr/istanbul-hediye/">İstanbul hediyeleri</a> · <a href="/tr/kisiye-ozel-hediye/">Kişiye özel hediyeler</a> · <a href="/tr/returns/">İade ve değişim politikası</a></span>';
  }
  if(currentLang==='ar'){
   const s=p.storefront||{},brand='اونلاين للهدايا';
   const rawTitle=String(s.seoTitleAr||name||'تفاصيل المنتج').replace(/Online Gifts(?: Türkiye)?/gi,brand).replace(/أونلاين للهدايا|اون لاين للهدايا/g,brand);
   document.title=rawTitle.includes(brand)?rawTitle:rawTitle+' | '+brand;
   const rawDescription=s.metaDescriptionAr||description||name;
   const brandedDescription=String(rawDescription).includes(brand)?rawDescription:brand+': '+rawDescription;
   for(const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]']){const meta=document.querySelector(selector);if(meta)meta.content=brandedDescription;}
   for(const selector of ['meta[property="og:title"]','meta[name="twitter:title"]']){const meta=document.querySelector(selector);if(meta)meta.content=document.title;}
  }
  const seoSku=document.body.dataset.seoSku;
  if(currentLang==='tr'&&seoSku){
   document.title=document.title.replace(/Online Gifts/g,'Online Giftis')+' · '+seoSku;
   const meta=document.querySelector('meta[name="description"]');if(meta)meta.content=meta.content+' · '+seoSku;
  }
  setText('.info h1',name);
  setText('.info .desc',description);const desc=document.querySelector('.info .desc');if(desc)desc.hidden=!description;
  const media=document.querySelector('.media img');if(media)media.alt=name;
  updateCategoryLink(p);
  const options=document.querySelector('.product-options span');
  if(options)options.textContent=currentLang==='tr'?(options.dataset.tr||options.textContent):(options.dataset.ar||options.textContent);
  const wa=document.querySelector('.nav-actions .wa');if(wa){const message=txt('مرحبا، أريد طلب المنتج: ','Merhaba, şu ürünü sipariş etmek istiyorum: ')+name+' - '+location.href;wa.href=WA+(WA.includes('?')?'&':'?')+'text='+encodeURIComponent(message)}
 }
 function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
 function renderProductContent(p){
  const sf=p.storefront||{},d=sf.details||{},name=localizedName(p),description=localizedDescription(p);
  let badge=document.querySelector('.info .badge');if(!badge&&(sf.isBestseller||sf.isNew||sf.isFeatured)){badge=document.createElement('span');badge.className='badge';document.querySelector('.info')?.prepend(badge)}if(badge){badge.hidden=!(sf.isBestseller||sf.isNew||sf.isFeatured);badge.textContent=sf.isNew?txt('جديد','Yeni'):sf.isBestseller?txt('الأكثر طلباً','Çok satan'):txt('مميز','Öne çıkan')}
  const localized=k=>currentLang==='tr'?(d[k+'Tr']||(!/[\u0600-\u06ff]/.test(String(d[k]||''))?d[k]:'')):(d[k+'Ar']||d[k]||'');
  const rows=[['material',txt('الخامة','Malzeme')],['dimensions',txt('الأبعاد','Ölçüler')],['colors',txt('الألوان','Renkler')]].map(([k,label])=>[label,localized(k)]).filter(x=>String(x[1]||'').trim());
  if(Number(d.weightGrams)>0)rows.push([txt('الوزن','Ağırlık'),d.weightGrams+' '+txt('غرام','g')]);
  if(Number(d.preparationDaysMin)>0||Number(d.preparationDaysMax)>0)rows.push([txt('مدة التجهيز','Hazırlık süresi'),[d.preparationDaysMin,d.preparationDaysMax].filter(v=>Number(v)>0).filter((v,i,a)=>i===0||v!==a[0]).join('–')+' '+txt('يوم','gün')]);
  const panels=[];
  if(description)panels.push('<article class="panel"><h2>'+txt('عن المنتج','Ürün hakkında')+'</h2><p class="product-long-description">'+escapeHtml(description)+'</p></article>');
  if(rows.length)panels.push('<article class="panel"><h2>'+txt('المواصفات','Özellikler')+'</h2><dl class="product-specs">'+rows.map(([k,v])=>'<div><dt>'+escapeHtml(k)+'</dt><dd>'+escapeHtml(v)+'</dd></div>').join('')+'</dl></article>');
  for(const [k,title] of [['boxContents',txt('محتويات العلبة','Kutu içeriği')],['importantNotes',txt('ملاحظات قبل الطلب','Sipariş öncesi notlar')]]){const value=localized(k);if(value)panels.push('<article class="panel"><h2>'+title+'</h2><p class="product-long-description">'+escapeHtml(value)+'</p></article>')}
  const copy=document.querySelector('.copy');if(copy){copy.hidden=!panels.length;const grid=copy.querySelector('.copy-grid');if(grid)grid.innerHTML=panels.join('')}
  const options=document.querySelector('.product-options span');if(options){options.hidden=!(p.requiresCustomizationText||p.requiresCustomizationImage||p.requiresDesignInput);options.textContent=txt('يمكنك إضافة تفاصيل التخصيص عند الطلب','Kişiselleştirme bilgilerini sipariş sırasında ekleyebilirsin')}
  const trusts=document.querySelectorAll('.trust div');if(trusts[0])trusts[0].textContent=p.requiresCustomizationText||p.requiresCustomizationImage?txt('هدية بلمستك','Sana özel hediye'):txt('تجهيز بعناية','Özenle hazırlanır');
  if(trusts[1])trusts[1].textContent=txt('تغليف مرتب','Özenli paketleme');
  if(trusts[2])trusts[2].textContent=txt('توصيل داخل تركيا','Türkiye içi teslimat');
  const wa=document.querySelector('.actions .whatsapp');if(wa)wa.href=WA;
  const actions=document.querySelector('.nav-actions');if(actions&&!actions.querySelector('.language-switch')){const link=document.createElement('a');link.className='language-switch';link.href=currentLang==='tr'?'/products/'+encodeURIComponent(String(id))+'/':p.storefront?.nameTr&&(p.storefront?.descriptionTr||p.storefront?.shortDescriptionTr)?'/tr/products/'+encodeURIComponent(String(id))+'/':'/tr/products/';link.textContent=currentLang==='tr'?'العربية':'Türkçe';actions.append(link)}
 }
 function renderGallery(p){
  const media=document.querySelector('.media');if(!media)return;
  const primary=currentLang==='tr'?(p.imageUrlTr??p.imageUrl):(p.imageUrlAr??p.imageUrl);
  const raw=[{imageUrl:primary,altAr:localizedName(p),altTr:localizedName(p)},...(p.storefront?.gallery||[])];
  const seen=new Set();const gallery=raw.filter(im=>im?.imageUrl&&!seen.has(im.imageUrl)&&seen.add(im.imageUrl));
  if(!gallery.length)return;
  let host=document.querySelector('.product-gallery');if(!host){host=document.createElement('div');host.className='product-gallery';host.setAttribute('aria-label',txt('صور المنتج','Ürün görselleri'));media.after(host)}
  host.innerHTML=gallery.map((im,i)=>'<button type="button" data-image-index="'+i+'" aria-label="'+txt('عرض الصورة ','Görseli göster ')+(i+1)+'" aria-pressed="'+(i===0)+'"><img '+(i===0&&currentLang==='ar'&&window.OGImages&&primary?OGImages.product(p,'80px'):'src="'+escapeHtml(new URL(im.imageUrl,API).href)+'"')+' alt="'+escapeHtml(currentLang==='tr'?im.altTr||localizedName(p):im.altAr||localizedName(p))+'" loading="lazy"></button>').join('');
  host.querySelectorAll('button').forEach(button=>button.onclick=()=>{const im=gallery[Number(button.dataset.imageIndex)],img=media.querySelector('img');if(img){delete img.dataset.imageFallback;img.src=new URL(im.imageUrl,API).href;img.removeAttribute('srcset');img.alt=currentLang==='tr'?im.altTr||localizedName(p):im.altAr||localizedName(p)}host.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))})
  const image=media.querySelector('img');if(image){image.tabIndex=0;image.setAttribute('role','button');image.setAttribute('aria-label',txt('تكبير صورة المنتج','Ürün görselini büyüt'));const show=()=>{
   let viewer=$('productImageViewer');if(!viewer){viewer=document.createElement('dialog');viewer.id='productImageViewer';viewer.className='boutique-image-viewer';viewer.setAttribute('aria-label',txt('صورة المنتج','Ürün görseli'));viewer.innerHTML='<button type="button" aria-label="'+txt('إغلاق','Kapat')+'">×</button><img alt="">';document.body.append(viewer);viewer.querySelector('button').onclick=()=>viewer.close();viewer.onclick=e=>{if(e.target===viewer)viewer.close()};}
   const full=viewer.querySelector('img');full.src=image.dataset.imageFallback||image.src;full.alt=image.alt;viewer.showModal();
  };image.onclick=show;image.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show()}};}
 }
 function enhanceBoutiqueProduct(p){
  const productInfo=document.querySelector('.info');
  if(productInfo){
   if(currentLang==='ar'&&!productInfo.querySelector('.giftDelivery'))productInfo.insertAdjacentHTML('beforeend','<div class="giftDelivery"><strong>شحن مجاني لكل ولايات تركيا</strong> · التوصيل المتوقع للهدايا العادية خلال 3 إلى 4 أيام. الورود الطبيعية في اليوم نفسه في جميع الولايات بتنسيق مسبق. تنسيق الورود وتحديد تاريخ وساعة الوصول حصراً عبر <a href="https://wa.me/message/LR3NY7SMCEM3B1/" target="_blank" rel="noopener noreferrer">واتساب</a>.</div>');
   if(!productInfo.querySelector('.boutique-product-title')){const title=document.createElement('div');title.className='boutique-product-title';const heading=productInfo.querySelector('h1'),price=$('livePrice');if(heading){heading.before(title);title.append(heading);if(price)title.append(price);}}
   const description=productInfo.querySelector('.desc');if(description&&!productInfo.querySelector('.boutique-product-description')){const section=document.createElement('section');section.className='boutique-product-description';const heading=document.createElement('h2');heading.textContent=txt('تفاصيل المنتج','Ürün detayları');description.before(section);section.append(heading,description);const controls=productInfo.querySelector('.actions');if(controls)controls.after(section);}
   if(!productInfo.querySelector('.boutique-rating')&&OGBoutique.rating(p)){const rating=document.createElement('div');rating.innerHTML=OGBoutique.rating(p);productInfo.querySelector('.boutique-product-title')?.after(rating);}
  }
  const actions=document.querySelector('.actions');
  if(actions&&!$('productQuantity')){
   const quantity=document.createElement('div');quantity.className='boutique-quantity';
   quantity.innerHTML='<button type="button" data-quantity-minus aria-label="'+txt('تقليل الكمية','Adedi azalt')+'">−</button><output id="productQuantity" aria-live="polite">1</output><button type="button" data-quantity-plus aria-label="'+txt('زيادة الكمية','Adedi artır')+'">+</button>';
   actions.prepend(quantity);quantity.querySelector('[data-quantity-minus]').onclick=()=>{selectedQuantity=Math.max(1,selectedQuantity-1);$('productQuantity').textContent=selectedQuantity};quantity.querySelector('[data-quantity-plus]').onclick=()=>{selectedQuantity=Math.min(Math.max(1,product.stockQuantity),selectedQuantity+1);$('productQuantity').textContent=selectedQuantity};
  }
  const media=document.querySelector('.media');
  if(media&&!media.querySelector('.boutique-detail-favorite')){
   const favorite=document.createElement('button');favorite.type='button';favorite.className='boutique-detail-favorite';favorite.setAttribute('aria-label',txt('المفضلة','Favoriler'));
   let ids=new Set();try{ids=new Set(JSON.parse(localStorage.getItem('og_favorites_v1')||'[]').map(String))}catch{}
   const render=()=>{const active=ids.has(String(id));favorite.innerHTML='<i class="fa-'+(active?'solid':'regular')+' fa-heart"></i>';favorite.setAttribute('aria-pressed',String(active))};render();
   favorite.onclick=()=>{ids.has(String(id))?ids.delete(String(id)):ids.add(String(id));localStorage.setItem('og_favorites_v1',JSON.stringify([...ids]));render()};media.append(favorite);
  }
  const info=document.querySelector('.info');
  if(info&&!info.querySelector('.boutique-accordion')){
   const host=document.createElement('div');
   host.innerHTML='<details class="boutique-accordion"><summary>'+txt('معلومات التوصيل','Teslimat bilgileri')+'</summary><p>'+txt('نخفي اسمك عن المستلم، ونرفق رسالتك الشخصية، ونرسل لك صورة الهدية قبل الشحن حسب اختيارك مجاناً.','Siparişi onaylamadan önce sepetten il ve ilçeyi seçerek teslimat ücretini ve toplamı görebilirsin.')+'</p></details><details class="boutique-accordion"><summary>'+txt('الاستبدال والاسترجاع','Değişim ve iade')+'</summary><p>'+txt('تواصل مع خدمة العملاء لمعرفة شروط الاستبدال والاسترجاع للمنتج قبل الطلب.','Sipariş öncesinde bu ürünün değişim ve iade koşulları için müşteri hizmetlerine ulaşabilirsin.')+' <a href="'+WA+'">WhatsApp</a></p></details><details class="boutique-accordion"><summary>'+txt('تقييم المتجر على Google','Müşteri yorumları')+'</summary><p><a href="https://g.page/r/CRAfNQ9SrlvSEAE/review" target="_blank" rel="noopener">'+txt('اطّلع على تقييمات المتجر على Google','Google mağaza yorumlarını gör')+'</a></p></details>';
   info.append(host);
  }
 }
 function setProduct(p){
  product=p;
  if(currentLang==='ar'&&!document.getElementById('og-review-loader')){
   const reviews=()=>{const script=document.createElement('script');script.id='og-review-loader';script.src='/assets/og-ar-redesign/product-reviews.js?v=1';document.body.appendChild(script)};
   if(window.OGCustomerAuth)reviews();else{const auth=document.createElement('script');auth.src='/assets/customer-auth.js?v=20261017-audit1';auth.onload=reviews;auth.onerror=reviews;document.body.appendChild(auth);}
  }
  // Keep the existing Product node in sync when live price/stock changes.
  document.querySelectorAll('script[type="application/ld+json"]').forEach(node=>{
   let value;try{value=JSON.parse(node.textContent)}catch{return}
   if(value['@type']!=='Product')return;
   value.name=localizedName(p);value.description=localizedDescription(p)||value.name;
   if(Number(p.price)>0){value.offers={...value.offers,'@type':'Offer',price:Number(p.price),priceCurrency:'TRY',availability:'https://schema.org/'+(p.stockQuantity>0?'InStock':'OutOfStock')};}else delete value.offers;
   node.textContent=JSON.stringify(value).replace(/</g,'\\u003c');
  });
  if(window.OGThemes){const key=OGThemes.productCategory(p,params.get('category')),meta=categoryMeta[key];window.OGBoutique?.applyPalette(meta);OGThemes.apply(key,meta?.customColors?meta.colors:null);}
  applyLanguageShell(p);
  renderProductContent(p);
  const media=document.querySelector('.media');
  if(media){
   const imageUrl=currentLang==='tr'?(p.imageUrlTr!==undefined?p.imageUrlTr:p.imageUrl):(p.imageUrlAr!==undefined?p.imageUrlAr:p.imageUrl);
   if(p.hasImage&&imageUrl){
    let img=media.querySelector('img');
    if(!img){media.innerHTML='<img alt="" decoding="async" fetchpriority="high">';img=media.querySelector('img')}
    if(currentLang==='ar'&&window.OGImages?.setProduct){
     OGImages.setProduct(img,p,'(max-width:760px) 100vw, 600px');
     if(img.dataset.imageFallback)img.src=img.dataset.imageFallback;
    }else{img.removeAttribute('srcset');img.removeAttribute('sizes');img.src=API+imageUrl}
    img.alt=localizedName(p);
   }else if(!media.querySelector('.no-image')){
    media.innerHTML='<div class="no-image"><i class="fa-solid fa-gift"></i></div>';
   }
  }
  renderGallery(p);
  enhanceBoutiqueProduct(p);
  if(p.requiresDesignInput||p.requiresCustomizationText||p.requiresCustomizationImage){
   let button=$('designBtn');if(!button){button=document.createElement('button');button.id='designBtn';button.type='button';button.className='og-design-trigger';document.querySelector('.actions')?.before(button)}
   button.textContent=txt('صمّم هديتك هنا','Hediyeni burada tasarla');button.disabled=!p.orderable;
   button.onclick=()=>{if(!window.OGProductDesign)return;OGProductDesign.open({...p,name:localizedName(p)},async(file,label)=>{await OGProductDesign.saveAttachment(id,file);await add(label,true)})}
  }
  if($('livePrice'))$('livePrice').textContent=p.price!==null?money(p.price):txt('السعر عند الطلب','Fiyat için iletişime geçin');
  const oldPrice=Number(p.storefront?.compareAtPrice);if(oldPrice>Number(p.price)&&p.price!==null){const el=document.createElement('del');el.className='compare-price';el.textContent=money(oldPrice);$('livePrice')?.after(el)}
  if($('liveStock'))$('liveStock').textContent=p.stockQuantity>0?txt('متوفر حالياً: ','Stokta: ')+p.stockQuantity:txt('غير متوفر حالياً','Şu anda stokta yok');
  const btn=$('buyBtn');
  if(btn){btn.removeAttribute('aria-busy');btn.disabled=!p.orderable;btn.innerHTML=p.orderable?'<i class="fa-solid fa-bag-shopping"></i> '+txt('اطلب المنتج','Sipariş ver'):txt('غير متاح للطلب المباشر','Doğrudan siparişe kapalı')}
 }
 async function refresh(){
  try{
   if(!id)throw new Error('missing_product_id');
   const signal=ms=>typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(ms):undefined;
   async function directory(){
    const arabic=currentLang==='ar';
    for(let i=0;i<(arabic?2:1);i++){
     try{
      const response=await fetch(API+'/api/store/categories',{cache:'no-store',signal:signal(arabic?15000:8000)});
      if(response.ok)return await response.json();
      if(response.status<500)return null;
     }catch{}
     if(arabic&&!i&&typeof setTimeout==='function')await new Promise(resolve=>setTimeout(resolve,700));
    }
   }
   const categoryRequest=directory().then(data=>{
     if(!Array.isArray(data?.categories))return;
     categoryMeta=Object.fromEntries(data.categories.map(c=>[c.key,c]));
     if(currentLang==='ar'&&window.dispatchEvent){
      window.OGStoreCategories=data.categories;
      window.dispatchEvent(new Event('og-directory-ready'));
      if(product){
       updateCategoryLink(product);
       const key=window.OGThemes?.productCategory(product,params.get('category'));
       const meta=categoryMeta[key];
       window.OGBoutique?.applyPalette(meta);
       window.OGThemes?.apply(key,meta?.customColors?meta.colors:null);
      }
     }
    }).catch(()=>{});
   const read=()=>fetch(API+'/api/store/products?ts='+Date.now(),{cache:'no-store',signal:signal(15000)});
   const r=await read().catch(error=>{
    if(currentLang!=='ar'||!['TimeoutError','AbortError'].includes(error.name)||navigator.onLine===false)throw error;
    return read();
   });
   const d=await r.json();
   if(currentLang==='tr')await categoryRequest;
   if(!r.ok||!Array.isArray(d.products))throw new Error('products');
   const p=d.products.find(x=>Number(x.id)===id);
   if(!p){
    // A stale static page must not remain indexable after catalogue removal.
    for(const name of ['robots','googlebot']){let meta=document.querySelector('meta[name="'+name+'"]');if(!meta){meta=document.createElement('meta');meta.name=name;document.head.append(meta)}meta.content='noindex,follow';}
    document.title=txt('المنتج غير موجود | Online Giftis','Ürün bulunamadı | Online Giftis');
    const main=document.querySelector('main');
    if(main)main.innerHTML='<section class="copy"><div class="container"><article class="panel"><h2>'+txt('المنتج غير موجود','Ürün bulunamadı')+'</h2><p>'+txt('قد يكون المنتج محذوفاً أو غير منشور.','Ürün silinmiş veya yayından kaldırılmış olabilir.')+'</p></article></div></section>';
    return
   }
   // Load the native document, rather than masking a noindex fallback with history.
   // Also normalize legacy language queries so HTML, schema and canonical agree.
   const translated=p.storefront?.nameTr&&(p.storefront.descriptionTr||p.storefront.shortDescriptionTr);
   const path=(currentLang==='tr'&&translated?'/tr':'')+'/products/'+id+'/';
   if(location.pathname!==path||params.has('lang')){
    const target=new URL(location.href);target.pathname=path;
    target.searchParams.delete('id');target.searchParams.delete('lang');
    // New products can reach the API before their static document is generated.
    // Keep the functional noindex fallback until that document actually exists.
    const native=await fetch(target.href,{method:'HEAD',signal:AbortSignal.timeout(8000)}).catch(()=>null);
    if(native?.ok){location.replace(target.href);return;}
   }
   setProduct(window.OGCatalogContent?.product(p)||p);
   if(currentLang==='ar')arabicOptions(p,d.products);
   if(params.get('intent')==='add'&&!intentHandled&&p.orderable){intentHandled=true;
    if(currentLang==='ar'){
     const url=new URL(location.href);url.searchParams.delete('intent');history.replaceState(null,'',url);
     if(p.requiresCustomizationImage||p.requiresCustomizationText||p.requiresDesignInput)return;
    }
    add('',true,true);return;}
  }catch(error){
   console.error('Product load failed',error);
   if($('buyBtn')){$('buyBtn').disabled=true;$('buyBtn').removeAttribute('aria-busy');}
   if($('liveStock'))$('liveStock').textContent=txt('تعذر تحميل المنتج. حاول مجدداً.','Ürün yüklenemedi. Lütfen tekrar dene.');
   const info=document.querySelector('.info');if(info&&!info.querySelector('.retry-product')){const button=document.createElement('button');button.className='buy retry-product';button.textContent=txt('إعادة المحاولة','Tekrar dene');button.onclick=()=>{button.remove();refresh()};info.append(button)}
  }
 }
 function requestArabicCustomization(){
  const dialog=document.createElement('dialog');
  dialog.dir='rtl';
  dialog.setAttribute('aria-labelledby','product-customization-title');
  Object.assign(dialog.style,{width:'min(28rem, calc(100% - 2rem))',boxSizing:'border-box',padding:'1.25rem',border:'1px solid #ead8d5',borderRadius:'1rem',background:'#fff',color:'#222'});
  dialog.innerHTML=`<form>
   <h2 id="product-customization-title">تخصيص المنتج</h2>
   <label for="product-customization-text">الاسم أو العبارة المطلوبة</label>
   <textarea id="product-customization-text" required maxlength="500" rows="3" style="display:block;width:100%;box-sizing:border-box;margin:.5rem 0 1rem"></textarea>
   <button class="buy" type="submit">أضف إلى السلة</button>
   <button type="button" data-cancel style="margin-inline-start:.5rem">إلغاء</button>
  </form>`;
  const field=dialog.querySelector('textarea');
  dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  field.addEventListener('input',()=>field.setCustomValidity(''));
  dialog.querySelector('form').onsubmit=event=>{
   event.preventDefault();
   const value=field.value.trim();
   if(!value){
    field.setCustomValidity('اكتب الاسم أو العبارة المطلوبة.');
    field.reportValidity();
    return;
   }
   dialog.close();
   add(value,true,true);
  };
  document.body.append(dialog);
  dialog.showModal();
  field.focus();
 }

 let adding=false;
 function arabicOptions(p,products){
  const actions=document.querySelector('.actions'),media=document.querySelector('.media');
  if(!actions||!media||$('ogOptions'))return;
  const options=document.createElement('section');
  options.id='ogOptions';
  const label=document.createElement('p');
  label.textContent=p.requiresPrepayment||p.paymentPolicy==='prepaid_only'?'الدفع بحوالة بنكية مسبقة':'الدفع عند الاستلام أو التحويل حسب توفره';
  options.append(label);
  const videoUrl=p.storefront?.videoUrl||p.videoUrl;
  if(videoUrl){
   let source;
   try{source=new URL(videoUrl,API)}catch{}
   if(source&&[API,location.origin].includes(source.origin)&&source.protocol==='https:'){
    const player=document.createElement('video');player.controls=true;player.playsInline=true;player.preload='none';player.src=source.href;options.append(player);
   }
  }
  if(!window.OGProductDesign?.hasFrame?.(p)&&(p.requiresCustomizationText||p.requiresDesignInput))options.insertAdjacentHTML('beforeend','<label>الاسم أو النص المطلوب<textarea id="ogText" maxlength="500" rows="2"></textarea></label>');
  if(!window.OGProductDesign?.hasFrame?.(p)&&(p.requiresCustomizationImage||p.requiresDesignInput))options.insertAdjacentHTML('beforeend','<label>صورة التخصيص<input type="file" accept="image/*" id="ogFile"></label>');
  options.insertAdjacentHTML('beforeend','<p id="ogWarning" role="alert"></p>');
  ($('designBtn')||actions).before(options);
  if(!p.requiresDesignInput&&p.requiresCustomizationText&&!p.requiresCustomizationImage&&$('designBtn'))$('designBtn').hidden=true;
  fetch(API+'/api/store/config').then(r=>r.ok?r.json():null).then(d=>{
   const rows=d?.config?.giftWrappingOptions;if(!rows?.length)return;
   const select=document.createElement('select');select.id='ogWrap';
   for(const row of rows)select.add(new Option(row.labelAr+' · '+money(row.fee),row.type));
   select.value=localStorage.getItem('og_gift_wrapping_v1')||'none';
   const wrap=document.createElement('label');wrap.textContent='تغليف الطلب بالكامل';wrap.append(select);options.append(wrap);
  }).catch(()=>{});
  let start;
  media.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  media.addEventListener('touchend',e=>{
   if(!start)return;
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){
    const current=document.querySelector('.product-gallery [aria-pressed=true]');
    (dx>0?current?.nextElementSibling:current?.previousElementSibling)?.click();
   }
   start=null;
  });
  const related=products.filter(q=>q.id!==p.id&&q.hasImage&&q.orderable&&q.categories?.some(k=>p.categories?.includes(k))).slice(0,4);
  if(related.length&&window.OGImages){
   const section=document.createElement('section');section.className='og-related container';
   section.innerHTML='<h2>قد يعجبك أيضاً</h2><div>'+related.map(q=>'<a href="/products/'+Number(q.id)+'/"><img loading="lazy" '+OGImages.product(q,'180px')+' alt=""><strong>'+escapeHtml(localizedName(q))+'</strong><b class="product-price">'+money(q.price)+'</b></a>').join('')+'</div>';
   document.querySelector('main').append(section);
  }
 }
 async function add(customOverride,skipPrompt=false,forceIncrement=false){
  if(!product||!product.orderable)return;
  if(!skipPrompt&&window.OGProductDesign?.hasFrame?.(product))return $('designBtn')?.click();
  let custom=typeof customOverride==='string'?customOverride:'';
  const needsText=Boolean(product.requiresCustomizationText??(product.customizationType==='text'||product.customizationType==='text_and_image'));
  if(currentLang==='ar'){
   if(adding)return;
   const warning=$('ogWarning'),file=$('ogFile')?.files?.[0];
   const fail=msg=>{adding=false;warning.textContent=msg;warning.scrollIntoView({block:'center'})};
   custom=$('ogText')?.value.trim()||custom;
   if(needsText&&!custom)return fail('اكتب النص المطلوب للتخصيص');
   if(!skipPrompt&&!file&&(product.requiresCustomizationImage||product.requiresDesignInput&&!custom))return fail('أرفق صورة التخصيص');

   if(file&&file.size>10*1024*1024)return fail('الحد الأقصى للملف 10 ميغابايت');
   adding=true;
   try{
    if(file)await OGProductDesign.saveAttachment(id,file);
    if($('ogWrap')?.value)localStorage.setItem('og_gift_wrapping_v1',$('ogWrap').value);
   }catch{return fail('تعذر حفظ التخصيص على الجهاز. أعد المحاولة.')}
   skipPrompt=true;forceIncrement=true;
  }
  if(needsText&&!skipPrompt){
   if(currentLang==='ar'){requestArabicCustomization();return;}
   custom=prompt(txt('اكتب الاسم أو النص المطلوب لهذا المنتج:','Bu ürün için isim veya istediğiniz metni yazın:'))?.trim()||'';
   if(!custom)return
  }
  let cart=[];
  try{cart=JSON.parse(localStorage.getItem('og_cart_v1')||'[]');if(!Array.isArray(cart))cart=[]}catch{}
  const existing=cart.find(x=>Number(x.productId)===id);
  if(existing){if(skipPrompt&&!forceIncrement){existing.customizationText=custom}else{if(existing.quantity+selectedQuantity<=product.stockQuantity)existing.quantity+=selectedQuantity;else{if(currentLang==='ar'){adding=false;$('ogWarning').textContent='وصلت إلى حد المخزون المتاح في السلة'}return}if(custom)existing.customizationText=custom}}
  else cart.push({productId:id,name:localizedName(product),price:product.price,quantity:selectedQuantity,stock:product.stockQuantity,customizationText:custom});
  try{localStorage.setItem('og_cart_v1',JSON.stringify(cart))}
  catch{adding=false;if($('ogWarning'))$('ogWarning').textContent='تعذر حفظ السلة. تحقق من مساحة التخزين في المتصفح.';return}
  location.href=currentLang==='tr'?'/tr/products/?cart=1':'/products/?cart=1'
 }
 $('buyBtn')?.addEventListener('click',()=>add());
 refresh()
})();


;(() => {
  const footer = document.querySelector('body > footer');
  if (!footer || footer.querySelector('.og-company') || document.querySelector('script[data-company-footer]')) return;
  const script = document.createElement('script');
  script.dataset.companyFooter = '';
  script.src = '/assets/company-footer.js';
  document.head.append(script);
})();
