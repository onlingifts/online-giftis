(() => {
 'use strict';
 if(document.documentElement.lang !== 'ar') return;
 const productId=Number(document.body.dataset.productId)||Number(new URLSearchParams(location.search).get('id'));
 const main=document.querySelector('main');if(!main||!productId||document.getElementById('ogProductReviews'))return;
 const section=document.createElement('section');section.id='ogProductReviews';section.className='container';
 section.innerHTML='<div class="og-review-panel"><h2>تقييمات المنتج</h2><p id="productReviewSummary" role="status">جارٍ تحميل التقييمات…</p><div id="productReviewList"></div><p id="productReviewEligibility"></p><form id="productReviewForm" hidden><label for="productReviewRating">تقييمك<select id="productReviewRating" required><option value="">اختر التقييم</option><option value="5">5 — ممتاز</option><option value="4">4 — جيد جداً</option><option value="3">3 — جيد</option><option value="2">2 — مقبول</option><option value="1">1 — ضعيف</option></select></label><label for="productReviewText">رأيك في المنتج<textarea id="productReviewText" required minlength="5" maxlength="1000" rows="3"></textarea></label><button type="submit">نشر التقييم</button></form><p id="productReviewStatus" role="status" aria-live="polite"></p><button type="button" id="productReviewsRetry">تحديث التقييمات</button></div>';
 main.appendChild(section);
 const style=document.createElement('style');style.textContent='#ogProductReviews{box-sizing:border-box;margin:24px auto;padding-bottom:90px;max-width:1200px}#ogProductReviews .og-review-panel{background:#fff;border:1px solid #eadfda;border-radius:18px;padding:20px;color:#39070b}#ogProductReviews article{padding:14px 0;border-bottom:1px solid #eee;overflow-wrap:anywhere}#ogProductReviews article p{white-space:pre-wrap}#ogProductReviews form{display:grid;gap:12px;margin:16px 0}#ogProductReviews [hidden]{display:none!important}#ogProductReviews label{display:grid;gap:6px}#ogProductReviews select,#ogProductReviews textarea{box-sizing:border-box;width:100%;max-width:100%;font:inherit;font-size:16px;padding:12px;border:1px solid #d5c9c5;border-radius:10px;background:#fff}#ogProductReviews button{background:#590912;color:#fff;border:0;border-radius:10px;padding:12px 18px;min-height:44px;font:inherit;cursor:pointer}#ogProductReviews button:disabled{opacity:.6}';document.head.appendChild(style);
 const $=id=>document.getElementById(id), form=$('productReviewForm');
 let generation=0;
 const endpoint='https://api.onlinegiftis.com/api/store/ar/product-reviews?productId='+productId;
 async function refresh(){
  const current=++generation;
  try{
   const token=await window.OGCustomerAuth?.getAccessToken();
   const response=await fetch(endpoint,{cache:'no-store',headers:token?{Authorization:'Bearer '+token}:{}});
   const data=await response.json();if(!response.ok)throw Error(data.error||'تعذر تحميل التقييمات');if(current!==generation)return;
   $('productReviewSummary').textContent=data.count?`${Number(data.average).toFixed(1)} من 5 · ${data.count} تقييم`:'لا توجد تقييمات لهذا المنتج بعد.';
   $('productReviewList').replaceChildren();
   for(const review of data.reviews){
    const row=document.createElement('article'),heading=document.createElement('strong'),text=document.createElement('p');
    heading.textContent=`${review.name} · ${review.rating} من 5 · شراء موثّق`;text.textContent=review.text;row.append(heading,text);$('productReviewList').appendChild(row);
   }
   form.hidden=!data.eligible;
   const eligibility=$('productReviewEligibility');eligibility.replaceChildren();
   if(!token){eligibility.append('سجّل الدخول بحساب الطلب لتقييم المنتج بعد استلامه. ');const link=document.createElement('a');link.href='/products/?account=1';link.textContent='تسجيل الدخول';eligibility.appendChild(link);}
   else eligibility.textContent=data.eligible?'تقييمك يُنشر مباشرةً بعد الإرسال.':'يمكنك تقييم المنتج بعد استلام طلب يحتوي عليه.';
   if(data.mine&&data.eligible){$('productReviewRating').value=data.mine.rating;$('productReviewText').value=data.mine.text;form.querySelector('button').textContent='تحديث التقييم';}
  }catch(error){if(current!==generation)return;form.hidden=true;$('productReviewSummary').textContent='تعذر تحميل التقييمات. أعد المحاولة.';}
 }
 form.onsubmit=async event=>{
  event.preventDefault();if(!form.reportValidity())return;
  const button=form.querySelector('button');button.disabled=true;
  try{
   const token=await window.OGCustomerAuth?.getAccessToken();if(!token)throw Error('سجّل الدخول أولاً');
   const response=await fetch(endpoint,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({rating:Number($('productReviewRating').value),text:$('productReviewText').value})});
   const data=await response.json();if(!response.ok)throw Error(data.error||'تعذر نشر التقييم');
   $('productReviewStatus').textContent='تم نشر تقييمك. شكراً لمشاركتنا تجربتك.';await refresh();
  }catch(error){$('productReviewStatus').textContent=error.message;}finally{button.disabled=false;}
 };
 $('productReviewsRetry').onclick=refresh;
 window.addEventListener('og-customer-auth-changed',()=>{form.reset();form.hidden=true;$('productReviewStatus').textContent='';refresh();});
 refresh();
})();
