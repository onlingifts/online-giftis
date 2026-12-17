import { generateArabicEditorial } from './ar-seo-editorial.mjs';
import { rmSync, mkdirSync, writeFileSync, readdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { merchantFeed } from './merchant-feed.mjs';
import {breadcrumbSchema, hasTurkish, productPath, productLanguageLinks, turkishProductPage} from './seo-localization.mjs';
import {generateCatalog} from './catalog-seo.mjs';
import {generateHomeSnapshot} from './home-snapshot.mjs';
import {applyDocumentSecurity} from './site-security.mjs';
import {generateSearchPages} from './search-landing-pages.mjs';
import {createSitemapDates, relatedProductLinks} from './indexing-support.mjs';

import '../assets/themes.js';
import '../assets/catalog-content.js';
const {info:themeInfo,list:categoryList,productCategory}=globalThis.OGThemes;
const API = process.env.STOREFRONT_API || 'https://api.onlinegiftis.com/api/store/products';
const SITE = 'https://onlinegiftis.com';
const BACKEND = 'https://api.onlinegiftis.com';
const IMAGE_DIR = 'product-images';
const ARABIC_BRAND = 'اونلاين للهدايا';
const sitemapDates = createSitemapDates();
// Product SEO pages always mirror the current independent retail catalog.

function esc(v=''){return String(v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function clean(v=''){return String(v).replace(/\s+/g,' ').trim()}
function money(v){return new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(Number(v||0))+' ₺'}
function productUrl(p){return SITE+'/products/'+p.id+'/'}
function dynamicImage(p){return p.hasImage && p.imageUrl ? BACKEND+p.imageUrl : SITE+'/assets/cover-new.webp'}
function absImage(p){return p.seoImage?.url || SITE+'/assets/cover-new.webp'}
function imageAlt(p){return clean(p.name)+' - '+ARABIC_BRAND}
function safeToken(v=''){
  return String(v).normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9]+/g,'-')
    .replace(/^-+|-+$/g,'')
    .slice(0,70);
}
function imageExtension(contentType='',bytes){
  const ct=String(contentType).split(';')[0].trim().toLowerCase();
  if(ct==='image/jpeg'||ct==='image/jpg') return 'jpg';
  if(ct==='image/png') return 'png';
  if(ct==='image/webp') return 'webp';
  if(ct==='image/gif') return 'gif';
  if(ct==='image/avif') return 'avif';
  if(bytes?.length>=12){
    if(bytes[0]===0xff&&bytes[1]===0xd8&&bytes[2]===0xff) return 'jpg';
    if(bytes[0]===0x89&&bytes[1]===0x50&&bytes[2]===0x4e&&bytes[3]===0x47) return 'png';
    const head=bytes.subarray(0,12).toString('ascii');
    if(head.startsWith('GIF8')) return 'gif';
    if(head.startsWith('RIFF')&&head.slice(8,12)==='WEBP') return 'webp';
    if(head.slice(4,12).includes('ftypavif')) return 'avif';
  }
  return null;
}
function existingImageFor(p){
  if(!existsSync(IMAGE_DIR)) return null;
  const prefix=String(p.id)+'-';
  const name=readdirSync(IMAGE_DIR).find(x=>x.startsWith(prefix));
  return name ? {file:name,url:SITE+'/product-images/'+encodeURIComponent(name)} : null;
}
async function syncProductImage(p){
  const previous=existingImageFor(p);
  if(!p.hasImage||!p.imageUrl) return null;
  try{
    const response=await fetch(BACKEND+p.imageUrl,{
      redirect:'follow',signal:AbortSignal.timeout(30000),
      headers:{Accept:'image/avif,image/webp,image/png,image/jpeg,image/gif,image/*;q=0.8,*/*;q=0.1'}
    });
    if(!response.ok) throw new Error('HTTP '+response.status);
    const bytes=Buffer.from(await response.arrayBuffer());
    const ext=imageExtension(response.headers.get('content-type'),bytes);
    if(!ext||!bytes.length) throw new Error('Unsupported image response');
    const token=safeToken(p.sku)||('gift-'+p.id);
    const file=String(p.id)+'-'+token+'.'+ext;
    for(const name of readdirSync(IMAGE_DIR)){
      if(name.startsWith(String(p.id)+'-')&&name!==file) rmSync(join(IMAGE_DIR,name),{force:true});
    }
    writeFileSync(join(IMAGE_DIR,file),bytes);
    return {
      file,
      url:SITE+'/product-images/'+encodeURIComponent(file),
      bytes:bytes.length,
      contentType:response.headers.get('content-type')||('image/'+ext)
    };
  }catch(error){
    console.warn('Image sync failed for product '+p.id+': '+(error instanceof Error?error.message:String(error)));
    return previous;
  }
}

function productImagesFor(p){
  const urls=[];
  if(p.seoLanguage==='tr'&&p.imageUrlTr)urls.push(new URL(p.imageUrlTr,BACKEND).href);
  if(p.seoImage?.url) urls.push(p.seoImage.url);
  else if(p.hasImage&&p.imageUrl) urls.push(new URL(p.imageUrl,BACKEND).href);
  for(const image of p.storefront?.gallery||[]){
    if(image.imageUrl&&image.imageUrl!==p.imageUrl) urls.push(new URL(image.imageUrl,BACKEND).href);
  }
  return [...new Set(urls)];
}
function webPageSchemaFor(p){
  const image=productImagesFor(p)[0];
  return JSON.stringify({
    '@context':'https://schema.org','@type':'WebPage',
    '@id':productUrl(p)+'#webpage',url:productUrl(p),
    name:p.name+' | '+ARABIC_BRAND,inLanguage:'ar',
    isPartOf:{'@id':SITE+'/#website'},mainEntity:{'@id':productUrl(p)+'#product'},
    ...(image?{primaryImageOfPage:{'@type':'ImageObject',contentUrl:image,url:image,caption:p.name}}:{})
  }).replace(/</g,'\\u003c');
}

function descriptionFor(p){
  const d=clean(p.description);
  const core=d||('صفحة '+p.name+' من Online Giftis تعرض معلومات المنتج والسعر والمخزون وخيارات الطلب الحالية داخل تركيا.');
  return ARABIC_BRAND+': '+p.name+' — '+core.slice(0,105);
}
function schemaFor(p){
  const image=absImage(p);
  const s={
    '@context':'https://schema.org',
    '@type':'Product',
    '@id':productUrl(p)+'#product',
    mainEntityOfPage:{'@id':productUrl(p)+'#webpage'},
    name:p.name,
    description:clean(p.description)||p.name,
    sku:p.sku||String(p.id),
    ...(productImagesFor(p).length?{image:productImagesFor(p)}:{}),
    url:productUrl(p),
    brand:{'@type':'Brand',name:'Online Giftis',alternateName:ARABIC_BRAND}
  };
  if(p.price!==null && Number(p.price)>0){
    s.offers={
      '@type':'Offer',
      url:productUrl(p),
      priceCurrency:'TRY',
      price:Number(p.price),
      availability:p.stockQuantity>0?'https://schema.org/InStock':'https://schema.org/OutOfStock',
      itemCondition:'https://schema.org/NewCondition',
      seller:{'@type':'Organization','@id':SITE+'/#store',name:'Online Giftis',alternateName:ARABIC_BRAND}
    };
  }
  return JSON.stringify(s).replace(/</g,'\\u003c');
}
function pageFor(p){
  const title='شراء '+p.name+' في تركيا | Online Giftis';
  const desc=descriptionFor(p);
  const image=absImage(p);
  const alt=imageAlt(p);
  const price=p.price!==null?money(p.price):'السعر عند الطلب';
  const stock=p.stockQuantity>0?'متوفر حالياً: '+p.stockQuantity:'غير متوفر حالياً';
  const wa='https://wa.me/905349154274?text='+encodeURIComponent('مرحبا، أريد طلب المنتج: '+p.name+' - '+productUrl(p));
  const imageHead=p.seoImage
    ? '<link rel="preload" as="image" href="'+image+'"><link rel="image_src" href="'+image+'">'
    : '';
  return `<!doctype html><html lang="ar" dir="rtl" data-theme="${themeInfo(productCategory(p)).theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="${p.storefront?.indexable===false?'noindex,follow':'index,follow,max-image-preview:large'}"><meta name="googlebot" content="${p.storefront?.indexable===false?'noindex,follow':'index,follow,max-image-preview:large'}"><link rel="canonical" href="${productUrl(p)}">${productLanguageLinks(p)}${imageHead}<meta property="og:type" content="product"><meta property="og:site_name" content="${ARABIC_BRAND}"><meta property="og:title" content="${esc(p.name)} | ${ARABIC_BRAND}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${productUrl(p)}"><meta property="og:image" content="${image}"><meta property="og:image:secure_url" content="${image}"><meta property="og:image:alt" content="${esc(alt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.name)} | ${ARABIC_BRAND}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${esc(alt)}"><meta property="product:price:currency" content="TRY">${p.price!==null?'<meta property="product:price:amount" content="'+Number(p.price)+'">':''}<link rel="preconnect" href="https://api.onlinegiftis.com"><link rel="stylesheet" href="/assets/store-fonts.css"><link rel="stylesheet" href="/assets/product-page.css?v=20261008-catalog1"><link rel="stylesheet" href="/assets/themes.css?v=20261010-colors1"><link rel="stylesheet" href="/assets/luxury-boutique-preview.css?v=20261013-banner-fit1"><script type="application/ld+json">${schemaFor(p)}</script><script type="application/ld+json">${JSON.stringify(breadcrumbSchema(p)).replace(/</g,'\\u003c')}</script><script type="application/ld+json">${webPageSchemaFor(p)}</script><link id="site-favicon" rel="icon" type="image/png" sizes="96x96" href="/favicon.png"><link rel="shortcut icon" href="/favicon.ico"><link id="site-touch-icon" rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><script src="/assets/site-icons.js?v=20261010-gift1" defer></script><link rel="manifest" href="/manifest.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Online Giftis"><link rel="stylesheet" href="/assets/customer-pwa.css?v=20261015-1"><script src="/assets/customer-pwa.js?v=gifts-1216d" defer></script></head><body data-seo-sku="${esc(p.sku||p.id)}" data-rendered-lang="ar" data-product-id="${p.id}" data-product-categories="${esc(JSON.stringify(categoryList(p)))}"><script src="/assets/boutique-presentation.js?v=20261017-banners1"></script><script src="/assets/themes.js?v=20261010-colors1"></script><header class="header"><div class="container nav"><a class="brand" href="/"><img src="/assets/brand-logo.webp" alt="Online Giftis"><div><strong>Online Giftis</strong><span>PERSONALIZED GIFTS</span></div></a><div class="nav-actions"><a class="store" href="/products/"><i class="fa-solid fa-store"></i> كل المنتجات</a><a class="wa" href="${wa}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> واتساب</a></div></div></header><main><div class="container crumb"><a href="/">الرئيسية</a> / <a href="/products/">المنتجات</a> / ${esc(p.name)}</div><section class="product"><div class="container product-grid"><div class="media">${p.seoImage?'<img src="'+image+'" alt="'+esc(alt)+'" itemprop="image" decoding="async" fetchpriority="high">':'<div class="no-image"><i class="fa-solid fa-gift"></i></div>'}</div><article class="info">${p.isFeatured?'<span class="badge">الأكثر طلباً</span>':''}<h1>${esc(p.name)}</h1><p class="desc">${esc(clean(p.description)||'منتج من Online Giftis يمكن طلبه حسب حالة المخزون وخيارات التخصيص المتاحة.')}</p><div class="price" id="livePrice">${price}</div><div class="stock" id="liveStock">${stock}</div><div class="product-options"><a href="/products/?category=${encodeURIComponent(productCategory(p))}">${esc(themeInfo(productCategory(p)).ar)}</a><span data-ar="${esc((p.requiresCustomizationText?'نص مخصص · ':'')+(p.requiresCustomizationImage?'صورة مخصصة · ':'')+(p.requiresDesignInput?'تفاصيل تصميم · ':'')+(p.requiresPrepayment||p.paymentPolicy==='prepaid_only'?'دفع مسبق بالتحويل البنكي':'الدفع عند الاستلام أو التحويل البنكي'))}" data-tr="${esc((p.requiresCustomizationText?'Özel metin · ':'')+(p.requiresCustomizationImage?'Özel görsel · ':'')+(p.requiresDesignInput?'Tasarım detayları · ':'')+(p.requiresPrepayment||p.paymentPolicy==='prepaid_only'?'Banka havalesi ile ön ödeme':'Kapıda ödeme veya banka havalesi'))}">${esc((p.requiresCustomizationText?'نص مخصص · ':'')+(p.requiresCustomizationImage?'صورة مخصصة · ':'')+(p.requiresDesignInput?'تفاصيل تصميم · ':'')+(p.requiresPrepayment||p.paymentPolicy==='prepaid_only'?'دفع مسبق بالتحويل البنكي':'الدفع عند الاستلام أو التحويل البنكي'))}</span></div><div class="actions"><button class="buy" id="buyBtn" type="button" disabled aria-busy="true">${p.orderable?'<i class="fa-solid fa-bag-shopping"></i> اطلب المنتج':'غير متاح للطلب المباشر'}</button><a class="whatsapp" href="${wa}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i></a></div><div class="trust"><div><i class="fa-solid fa-palette"></i>تنفيذ حسب الطلب</div><div><i class="fa-solid fa-box"></i>تغليف مرتب</div><div><i class="fa-solid fa-truck-fast"></i>التوصيل مجاني داخل تركيا</div></div></article></div></section><section class="copy"><div class="container copy-grid"><article class="panel"><h2>عن هذا المنتج</h2><p>${esc(clean(p.description)||p.name)}</p><p>السعر والمخزون الظاهرين يتم تحديثهما من نظام Online Giftis. المنتجات المخصصة يمكن إدخال النص أو رفع الصورة والملف المطلوب من داخل سلة المتجر قبل تثبيت الطلب.</p></article><article class="panel"><h2>${ARABIC_BRAND} · Online Giftis منذ 2016</h2><ul><li>تصميم وطباعة وتجهيز حسب نوع المنتج.</li><li>طباعة حرارية، حفر ليزر، طباعة 3D ومنتجات NFC.</li><li>نجهّز الطلبات ونوصّلها مجاناً داخل تركيا.</li><li>يمكن رفع ملفات التخصيص وإشعار التحويل مباشرة من المتجر، وللكميات الخاصة يمكن التواصل عبر واتساب.</li></ul></article></div></section></main><footer class="footer"><div class="container"><span>© ${ARABIC_BRAND} · Online Giftis — منذ 2016</span><span><a href="/send-gifts-turkey/">إرسال هدايا لجميع مدن تركيا</a> · <a href="/about/">من نحن</a> · <a href="/gifts-istanbul/">هدايا في إسطنبول</a> · <a href="/custom-gifts-turkey/">هدايا مخصصة في تركيا</a> · <a href="/returns/">سياسة الإرجاع والاستبدال</a> · <a href="#install" data-og-install-app>تثبيت التطبيق</a></span></div><div style="text-align:center;font-size:12px;padding:12px"><a href="/privacy/">سياسة الخصوصية</a></div></footer><script src="/assets/image-manifest.js?v=20261017-banners1" defer></script><script src="/assets/responsive-images.js?v=20261017-banners1" defer></script><script src="/assets/product-design.js?v=20261008-designer1" defer></script><script src="/assets/catalog-content.js?v=20261017-audit1" defer></script><script src="/assets/product-page.js?v=gifts-1216c" defer></script><script src="/assets/boutique-commerce.js?v=20261012-desktop2" defer></script></body></html>`;
}

let data;
if(process.env.STOREFRONT_SNAPSHOT) {
  data=JSON.parse(readFileSync(process.env.STOREFRONT_SNAPSHOT,'utf8'));
} else {
  const res=await fetch(API,{headers:{accept:'application/json'},signal:AbortSignal.timeout(30000)});
  if(!res.ok) throw new Error('Storefront API failed: '+res.status);
  data=await res.json();
}
if(!Array.isArray(data.products)||data.products.length===0) throw new Error('Refusing to replace published SEO pages with an empty or invalid catalogue');
const products=globalThis.OGCatalogContent.products(data.products).filter(p=>p&&Number.isInteger(Number(p.id))&&Number(p.id)>0).map(p=>({...p,name:p.storefront?.nameAr||p.name,description:p.storefront?.descriptionAr||p.description}));

if(products.length!==data.products.length||new Set(products.map(p=>String(p.id))).size!==products.length) throw new Error('Refusing invalid or duplicate product IDs');

mkdirSync('products',{recursive:true});
mkdirSync(IMAGE_DIR,{recursive:true});
for (const entry of readdirSync('products',{withFileTypes:true})) {
  if (entry.isDirectory() && /^\d+$/.test(entry.name))
    rmSync(join('products',entry.name),{recursive:true,force:true});
}

// Local read-only verification can reuse committed image assets without downloads.
for(const p of products) p.seoImage=process.env.SEO_REUSE_IMAGES==='1'?existingImageFor(p):await syncProductImage(p);
writeFileSync(join(IMAGE_DIR,'.localized-sources.json'),JSON.stringify(Object.fromEntries(products.filter(p=>p.hasImage&&p.imageUrlTr&&p.imageUrlTr!==p.imageUrl).map(p=>[String(p.id),p.imageUrlTr]))));
writeFileSync(join(IMAGE_DIR,'.sources.json'),JSON.stringify(Object.fromEntries(products.filter(p=>p.seoImage).map(p=>[String(p.id),p.imageUrl]))));

const activeIds=new Set(products.map(p=>String(p.id)));
for(const file of readdirSync(IMAGE_DIR)){
  const id=file.match(/^(\d+)-/)?.[1];
  if(id&&!activeIds.has(id)) rmSync(join(IMAGE_DIR,file),{force:true});
}

// Keep the contact links available even when older storefront scripts are cached.
function readCompanyLinks(file) {
  const home = readFileSync(file, 'utf8');
  const block = home.match(/<section class="og-company">[\s\S]*?<\/section>/);
  if (!block) throw new Error('Missing company links in '+file);
  return block[0];
}
const profiles = {ar:readCompanyLinks('index.html'),tr:readCompanyLinks('tr/index.html')};
function withCompanyLinks(html, lang) {
  if (html.includes('class="og-company"') || !html.includes('</footer>')) return html;
  return html.replace('</head>', '<link rel="stylesheet" href="/assets/company-links.css"></head>')
    .replace('</footer>', () => profiles[lang]+'</footer>');
}

mkdirSync('tr/products',{recursive:true});
for(const entry of readdirSync('tr/products',{withFileTypes:true}))if(entry.isDirectory()&&/^\d+$/.test(entry.name))rmSync(join('tr/products',entry.name),{recursive:true,force:true});
for(const p of products){
  const dir=join('products',String(p.id));
  mkdirSync(dir,{recursive:true});
  writeFileSync(join(dir,'index.html'),withCompanyLinks(pageFor(p),'ar').replace('</main>',relatedProductLinks(p,products,'ar')+'</main>'));
  if(hasTurkish(p)){
    const trDir=join('tr/products',String(p.id));mkdirSync(trDir,{recursive:true});
    writeFileSync(join(trDir,'index.html'),withCompanyLinks(turkishProductPage(p,themeInfo(productCategory(p))),'tr').replace('</main>',relatedProductLinks(p,products,'tr')+'</main>'));
  }
}

generateCatalog(products);
try{
 const categories=process.env.STOREFRONT_CATEGORIES_SNAPSHOT?JSON.parse(readFileSync(process.env.STOREFRONT_CATEGORIES_SNAPSHOT,'utf8')):await fetch(BACKEND+'/api/store/categories',{signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw Error('Categories '+r.status);return r.json()});
 generateHomeSnapshot(categories);
}catch(error){console.warn('Home snapshot retained: '+error.message)}
const searchPaths=generateSearchPages(products);
const editorialUrls=await generateArabicEditorial();
const staticUrls=[
  [SITE+'/contact/',0.7,'monthly'],
  [SITE+'/tr/contact/',0.7,'monthly'],
  ...editorialUrls,
  ...searchPaths.map(path=>[SITE+path,0.8,'weekly']),
  [SITE+'/',1.0,'daily'],
  [SITE+'/products/',0.95,'daily'],
  [SITE+'/tr/products/',0.95,'daily'],
  [SITE+'/tr/',1.0,'daily'],
  [SITE+'/gifts-istanbul/',0.9,'weekly'],
  [SITE+'/gifts-gaziantep/',0.8,'weekly'],
  [SITE+'/gifts-konya/',0.8,'weekly'],
  [SITE+'/gifts-bursa/',0.8,'weekly'],
  [SITE+'/tr/gaziantep-hediye/',0.8,'weekly'],
  [SITE+'/tr/konya-hediye/',0.8,'weekly'],
  [SITE+'/tr/bursa-hediye/',0.8,'weekly'],
  [SITE+'/en/send-gifts-turkey/',0.8,'weekly'],
  [SITE+'/tr/turkiyeye-hediye-gonder/',0.8,'weekly'],
  [SITE+'/send-gifts-turkey/',0.95,'weekly'],
  [SITE+'/about/',0.8,'monthly'],
  [SITE+'/tr/about/',0.8,'monthly'],
  [SITE+'/custom-gifts-turkey/',0.9,'weekly'],
  [SITE+'/tr/istanbul-hediye/',0.9,'weekly'],
  [SITE+'/tr/kisiye-ozel-hediye/',0.9,'weekly'],
  [SITE+'/returns/',0.4,'monthly'],
  [SITE+'/tr/returns/',0.4,'monthly'],
  [SITE+'/privacy/',0.4,'monthly'],
  [SITE+'/tr/privacy/',0.4,'monthly'],

];
// Hash the final published HTML, including security metadata.
applyDocumentSecurity();
const productSitemapRows=products.flatMap(p=>[p,...(hasTurkish(p)?[{...p,seoLanguage:'tr'}]:[])]).filter(p=>p.storefront?.indexable!==false&&p.storefront?.includeInSitemap!==false).map(p=>{
  const imageXml=productImagesFor(p).map(image=>'<image:image><image:loc>'+esc(image)+'</image:loc></image:image>').join('');
  return '  <url><loc>'+SITE+productPath(p,p.seoLanguage||'ar')+'</loc>'+sitemapDates.tag(SITE+productPath(p,p.seoLanguage||'ar'))+'<changefreq>daily</changefreq><priority>0.8</priority>'+imageXml+'</url>';
});
const urls=[
  ...staticUrls.map(([loc,priority,changefreq])=>'  <url><loc>'+loc+'</loc>'+sitemapDates.tag(loc)+'<changefreq>'+changefreq+'</changefreq><priority>'+priority+'</priority></url>'),
  ...productSitemapRows
];
writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+urls.join('\n')+'\n</urlset>\n');

const imageRows=products.flatMap(p=>[p,...(hasTurkish(p)?[{...p,seoLanguage:'tr'}]:[])]).filter(p=>productImagesFor(p).length&&p.storefront?.indexable!==false&&p.storefront?.includeInSitemap!==false).map(p=>
  '  <url><loc>'+SITE+productPath(p,p.seoLanguage||'ar')+'</loc>'+productImagesFor(p).map(image=>'<image:image><image:loc>'+esc(image)+'</image:loc></image:image>').join('')+'</url>'
);
writeFileSync('image-sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+imageRows.join('\n')+'\n</urlset>\n');

console.log('Generated '+products.length+' product SEO pages, '+imageRows.length+' same-domain product images, sitemap.xml and image-sitemap.xml.');



// Use the same public retail snapshot as the SEO pages. No database writes.
mkdirSync('feeds',{recursive:true});
for (const lang of ['ar','tr']) {
  const merchant = merchantFeed(products,lang);
  writeFileSync('feeds/google-products-'+lang+'.xml',merchant.xml);
  console.log('Merchant feed '+lang+': '+merchant.count+' products; skipped '+JSON.stringify(merchant.skipped));
}

sitemapDates.save();
