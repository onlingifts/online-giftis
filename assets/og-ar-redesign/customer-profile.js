(() => {
 'use strict';if(document.documentElement.lang!=='ar')return;
 const member=document.getElementById('accountMemberView');if(!member)return;
 const section=document.createElement('section');section.className='og-customer-profile';
 section.innerHTML='<h3>بيانات حسابي</h3><p id="customerBlockNotice" role="status" hidden>حسابك موقوف عن إنشاء الطلبات. تواصل مع خدمة العملاء.</p><form id="customerCountryForm"><label for="customerResidenceCountry">بلد الإقامة (اختياري)</label><input id="customerResidenceCountry" autocomplete="country-name" maxlength="100" placeholder="اكتب اسم بلد إقامتك"><button type="submit">حفظ بلد الإقامة</button></form><p id="customerCountryStatus" role="status" aria-live="polite"></p>';
 member.prepend(section);
 const style=document.createElement('style');style.textContent='.og-customer-profile{background:#fff;border:1px solid #eadfda;border-radius:16px;margin:16px 0;padding:16px;color:#39070b}.og-customer-profile h3{margin-top:0}.og-customer-profile form{display:grid;gap:10px}.og-customer-profile input{box-sizing:border-box;width:100%;font:inherit;font-size:16px;padding:12px;border:1px solid #d9ceca;border-radius:10px}.og-customer-profile button{font:inherit;min-height:44px;background:#590912;color:#fff;border:0;border-radius:10px;padding:10px}.og-customer-profile [hidden]{display:none!important}#customerBlockNotice{background:#fff4eb;padding:12px;border-radius:10px}';document.head.appendChild(style);
 const $=id=>document.getElementById(id);let customerId=null,generation=0;
 $('customerCountryForm').onsubmit=async event=>{
  event.preventDefault();const current=generation,button=event.currentTarget.querySelector('button');button.disabled=true;
  try{
   const token=await window.OGCustomerAuth?.getAccessToken();if(!token)throw Error('سجّل الدخول أولاً');
   const response=await fetch('https://api.onlinegiftis.com/api/store/ar/profile',{method:'PATCH',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({residenceCountry:$('customerResidenceCountry').value})});
   const data=await response.json();if(!response.ok)throw Error(data.error||'تعذر حفظ بلد الإقامة');if(current!==generation)return;
   $('customerResidenceCountry').value=data.residenceCountry||'';$('customerBlockNotice').hidden=!data.blocked;$('customerCountryStatus').textContent='تم حفظ بلد الإقامة.';
  }catch(error){if(current===generation)$('customerCountryStatus').textContent=error.message;}
  finally{button.disabled=false;}
 };
 window.OGCustomerProfile={sync(customer){
  if(!customer){generation++;customerId=null;$('customerCountryForm').reset();$('customerCountryStatus').textContent='';$('customerBlockNotice').hidden=true;return;}
  if(customerId!==customer.id){customerId=customer.id;generation++;$('customerResidenceCountry').value=customer.residenceCountry||'';}
  $('customerBlockNotice').hidden=!customer.blocked;
 }};
 if(!member.hidden) (async()=>{const current=generation;const token=await window.OGCustomerAuth?.getAccessToken();if(!token)return;const response=await fetch('https://api.onlinegiftis.com/api/store/ar/profile',{headers:{Authorization:'Bearer '+token},cache:'no-store'});if(response.ok&&!member.hidden&&current===generation){const data=await response.json();$('customerResidenceCountry').value=data.residenceCountry||'';$('customerBlockNotice').hidden=!data.blocked;}})().catch(()=>{});
})();
