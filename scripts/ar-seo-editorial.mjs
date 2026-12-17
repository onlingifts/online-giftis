import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const site = "https://onlinegiftis.com";
const endpoint = "https://api.onlinegiftis.com/api/store/seo-content";
const stateFile = ".ar-editorial-state.json";
const groups = {blog:"المدونة",occasions:"هدايا حسب المناسبة"};
const baseLink = {label:"تصفح هدايا المتجر",url:site+"/products/"};
const escape = text=>String(text??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);

const starter = [
  {slug:"birthday",title:"هدايا عيد الميلاد",summary:"كيفية اختيار هدية عيد ميلاد شخصية وإرسالها إلى عنوان المستلم في تركيا.",
    body:"ابدأ بما يفضله صاحب المناسبة. اختر هدية تعبّر عن اهتمامه أو أضف اسمه أو عبارة قصيرة حيث يتيح المنتج التخصيص.\n\nإذا كنت ترسل الهدية من خارج تركيا، راجع تفاصيل عنوان التسليم ورقم هاتف المستلم. تحقّق من مدة تجهيز المنتج وطريقة التوصيل المتاحة قبل تأكيد الطلب."},
  {slug:"wedding",title:"هدايا الزواج",summary:"أفكار لاختيار هدية زواج تحمل رسالة شخصية وإيصالها إلى العروسين في تركيا.",
    body:"يمكن أن تكون ذكرى مشتركة أو عبارة تهنئة نقطة البداية لاختيار هدية الزواج. راجع صور المنتج وأبعاده وخيارات التخصيص المتوفرة قبل اختيار العبارة.\n\nرتّب وقت الإرسال بما يناسب المستلمين، وحدد عنوان تسليم مناسباً عند الطلب. راجع رسوم التوصيل وموعده في صفحة الدفع."},
  {slug:"new-baby",title:"هدايا المولود الجديد",summary:"دليل مختصر لاختيار هدية تهنئة بالمولود وإضافة رسالة للأسرة.",
    body:"اختر الهدية بما يناسب الأسرة والمناسبة. إذا أردت كتابة اسم المولود، تحقق من تهجئته ومن خيارات التخصيص المتاحة للمنتج.\n\nأضف رسالة تهنئة قصيرة عند توفر هذا الخيار. إذا كان موعد الزيارة غير مؤكد، رتب عنوان التسليم وتوقيته مع المستلم."},
].map(x=>({...x,kind:"occasions",path:"/occasions/"+x.slug+"/",links:[baseLink]}));

function safeLink(url){
  try{
    const parsed=new URL(url);
    return parsed.origin===site && !parsed.search && !parsed.hash && !parsed.username &&
      !/^\/(tr|en)(\/|$)/i.test(parsed.pathname) && !/%2f|%5c/i.test(parsed.pathname);
  }catch{return false;}
}
function validate(page){
  return Object.hasOwn(groups,page?.kind)&&typeof page.slug==="string"&&page.slug.length<=80&&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(page.slug)&&page.path==="/"+page.kind+"/"+page.slug+"/"&&
    typeof page.title==="string"&&page.title.length>=4&&page.title.length<=130&&
    typeof page.summary==="string"&&page.summary.length>=12&&page.summary.length<=220&&
    typeof page.body==="string"&&page.body.length>=24&&page.body.length<=14000&&
    Array.isArray(page.links)&&page.links.length<=24&&page.links.every(x=>typeof x.label==="string"&&safeLink(x.url));
}
function render(title,path,description,body,indexable=true){
  const canonical=site+path;
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    "<title>"+escape(title)+" | Online Gifts</title>"+
    '<meta name="description" content="'+escape(description)+'"><meta name="robots" content="'+(indexable?"index,follow":"noindex,follow")+'">'+
    '<link rel="canonical" href="'+escape(canonical)+'"><link rel="alternate" hreflang="ar" href="'+escape(canonical)+'">'+
    '<style>body{margin:0;background:#f8f5f4;color:#2d2224;font:17px/1.85 system-ui,sans-serif}header{background:#411424;color:white}nav,main{max-width:720px;margin:auto;padding:22px}nav{display:flex;gap:20px;flex-wrap:wrap}nav a{color:white}main{background:white;padding:min(6vw,48px);margin-block:25px;border-radius:16px}h1{line-height:1.4;font-size:clamp(2rem,5vw,3rem);color:#541e31}a{color:#691f3d}li{margin-block:10px}</style>'+
    '<script defer src="/assets/og-ar-redesign/storefront.js?v=gifts-1216d"></script></head><body><header><nav aria-label="التنقل"><a href="/">Online Gifts</a><a href="/products/">المنتجات</a><a href="/occasions/">المناسبات</a><a href="/blog/">المدونة</a></nav></header>'+
    '<main><h1>'+escape(title)+"</h1>"+body+"</main></body></html>\n";
}
function write(root,path,html){
  const dir=join(root,path.slice(1));
  mkdirSync(dir,{recursive:true});
  writeFileSync(join(dir,"index.html"),html);
}
function published(value){
  if(!Array.isArray(value?.pages)||value.pages.length>250||!value.pages.every(validate))
    throw Error("Arabic editorial snapshot invalid");
  return value.pages;
}

export async function generateArabicEditorial(root=".",load=async()=>{
  const response=await fetch(endpoint,{signal:AbortSignal.timeout(10000),headers:{accept:"application/json","cache-control":"no-cache"}});
  if(!response.ok)throw Error("Arabic editorial source "+response.status);
  return response.json();
}){
  const snapshot=join(root,stateFile);
  let approved=[];
  try{
    const result=await load();
    approved=published(result);
    writeFileSync(snapshot,JSON.stringify({revision:result.revision??null,pages:approved},null,2)+"\n");
  }catch(error){
    console.warn("Arabic editorial snapshot retained: "+error.message);
    if(existsSync(snapshot))approved=published(JSON.parse(readFileSync(snapshot,"utf8")));
  }
  const all=[...new Map([...starter,...approved].map(page=>[page.path,page])).values()];
  for(const page of all){
    const paragraphs=page.body.split(/\n\s*\n/).map(p=>"<p>"+escape(p).replaceAll("\n","<br>")+"</p>").join("");
    const links=page.links.length?"<ul>"+page.links.map(link=>'<li><a href="'+escape(link.url)+'">'+escape(link.label)+"</a></li>").join("")+"</ul>":"";
    write(root,page.path,render(page.title,page.path,page.summary,'<article><p>'+escape(page.summary)+"</p>"+paragraphs+links+"</article>"));
  }
  const urls=all.map(page=>[site+page.path,0.65,"monthly"]);
  for(const [kind,title] of Object.entries(groups)){
    const path="/"+kind+"/",pages=all.filter(page=>page.kind===kind);
    const body=pages.length?"<ul>"+pages.map(page=>'<li><a href="'+escape(page.path)+'">'+escape(page.title)+"</a><br>"+escape(page.summary)+"</li>").join("")+"</ul>":'<p><a href="/occasions/">تصفح دليل الهدايا حسب المناسبة</a></p>';
    write(root,path,render(title,path,"محتوى عربي من Online Gifts لاختيار الهدايا وإرسالها داخل تركيا.",body,pages.length>0));
    if(pages.length)urls.push([site+path,0.7,"weekly"]);
  }
  return urls;
}
