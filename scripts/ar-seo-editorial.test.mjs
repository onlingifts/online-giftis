import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { generateArabicEditorial } from "./ar-seo-editorial.mjs";

const site="https://onlinegiftis.com";
test("approved Arabic content, real canonicals and safe snapshot fallback",async t=>{
 const root=mkdtempSync(join(tmpdir(),"seo-editorial-"));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const page={kind:"blog",slug:"gift-guide",path:"/blog/gift-guide/",title:"عنوان مقال اختبار",
   summary:"وصف مقال تجريبي معتمد لا يتغير",body:"<script>example</script> محتوى تجريبي للمقال المعتمد",
   links:[{label:"الهدايا",url:site+"/products/"}]};
 const urls=await generateArabicEditorial(root,async()=>({revision:"approved",pages:[page]}));
 assert.ok(urls.some(([url])=>url===site+page.path));
 assert.ok(urls.some(([url])=>url===site+"/occasions/birthday/"));
 const html=readFileSync(join(root,page.path,"index.html"),"utf8");
 assert.match(html,/<html lang="ar" dir="rtl">/);
 assert.match(html,/rel="canonical" href="https:\/\/onlinegiftis.com\/blog\/gift-guide\/"/);
 assert.match(html,/&lt;script&gt;example/);
 assert.ok(!existsSync(join(root,"tr")));
 const next=await generateArabicEditorial(root,async()=>({pages:[{...page,path:"/tr/products/1/"}]}));
 assert.deepEqual(next,urls);
 assert.equal(readFileSync(join(root,page.path,"index.html"),"utf8"),html);
});
test("an empty blog is kept out of the sitemap until a post is published",async t=>{
 const root=mkdtempSync(join(tmpdir(),"seo-editorial-empty-"));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const urls=await generateArabicEditorial(root,async()=>({pages:[]}));
 assert.ok(!urls.some(([url])=>url===site+"/blog/"));
 assert.match(readFileSync(join(root,"blog/index.html"),"utf8"),/noindex,follow/);
});
