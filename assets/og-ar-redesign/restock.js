(() => {
 'use strict';if(document.documentElement.lang!=='ar')return;
 const id=Number(document.body.dataset.productId)||Number(new URLSearchParams(location.search).get('id'));
 const parent=document.querySelector('.info')||document.querySelector('main');if(!parent||!id||document.getElementById('ogRestock'))return;
 const section=document.createElement('section');section.id='ogRestock';section.hidden=true;
 section.innerHTML='<button type="button" id="ogRestockSubscribe">أبلغني عند توفره</button><p id="ogRestockStatus" role="status" aria-live="polite"></p><a href="/products/?account=1" id="ogRestockLogin" hidden>تسجيل الدخول</a><button type="button" id="ogRestockRefresh">تحديث التوفر</button>';parent.appendChild(section);
 const style=document.createElement('style');style.textContent='#ogRestock{margin:16px 0;padding:14px;border:1px solid #eadfda;border-radius:14px;background:#fff;color:#39070b}#ogRestock[hidden],#ogRestock [hidden]{display:none!important}#ogRestock button{font:inherit;min-height:44px;border-radius:10px;padding:10px 14px;border:0;background:#590912;color:white;margin:4px}#ogRestock p{font-size:14px;overflow-wrap:anywhere}';document.head.appendChild(style);
 const $=id=>document.getElementById(id);let subscribed=false,logged=false,generation=0;
 const endpoint='https://api.onlinegiftis.com/api/store/ar/restock?productId='+id;
 async function api(method){
  const token=await window.OGCustomerAuth?.getAccessToken();
  const response=await fetch(endpoint,{method,cache:'no-store',headers:token?{Authorization:'Bearer '+token}:{}});
  const data=await response.json();if(!response.ok)throw Error(data.error||'تعذر تحديث إشعار التوفر');return data;
 }
 async function refresh(){
  const current=++generation;$('ogRestockSubscribe').disabled=true;
  try{
   const data=await api('GET');if(current!==generation)return;
   section.hidden=data.available;subscribed=data.subscribed;logged=data.loggedIn;
   $('ogRestockSubscribe').textContent=subscribed?'إلغاء إشعار التوفر':'أبلغني عند توفره';
   $('ogRestockLogin').hidden=logged;
   $('ogRestockStatus').textContent=subscribed?'ستتلقى إشعاراً داخل حسابك عند تحديث المخزون.':'يمكنك طلب إشعار داخل حسابك عند عودة المنتج.';
  }catch(error){section.hidden=false;$('ogRestockStatus').textContent=error.message;}
  finally{if(current===generation)$('ogRestockSubscribe').disabled=false;}
 }
 $('ogRestockSubscribe').onclick=async()=>{
  if(!logged){$('ogRestockLogin').hidden=false;$('ogRestockStatus').textContent='سجّل الدخول لتلقي إشعار التوفر داخل حسابك.';return;}
  const button=$('ogRestockSubscribe');button.disabled=true;
  try{await api(subscribed?'DELETE':'POST');await refresh();}catch(error){$('ogRestockStatus').textContent=error.message;}finally{button.disabled=false;}
 };
 $('ogRestockRefresh').onclick=refresh;window.addEventListener('og-customer-auth-changed',refresh);refresh();
})();
