(() => {
 'use strict';
 if(document.documentElement.lang!=='ar')return;
 const member=document.getElementById('accountMemberView');if(!member)return;
 const section=document.createElement('section');section.className='og-customer-orders';
 section.innerHTML='<h3>طلباتي</h3><p id="customerOrderSummary"></p><p id="customerOrderStatus" role="status" aria-live="polite"></p><div id="customerOrderList"></div><button type="button" id="customerOrderMore" hidden>عرض طلبات أقدم</button><button type="button" id="customerOrderRefresh">تحديث الطلبات</button>';
 member.insertBefore(section,document.getElementById('accountLogout'));
 const style=document.createElement('style');style.textContent='.og-customer-orders{background:#fff;border:1px solid #eadfda;border-radius:16px;padding:16px;margin:16px 0;color:#36070a;overflow-wrap:anywhere}.og-customer-orders h3{margin:0}.og-customer-orders article{border-top:1px solid #eee;padding:14px 0}.og-customer-orders summary{cursor:pointer;min-height:44px}.og-customer-orders button{font:inherit;min-height:44px;background:#590912;color:#fff;border:0;border-radius:9px;padding:10px 14px;margin:5px}.og-customer-orders button:disabled{opacity:.6}.og-customer-orders [hidden]{display:none!important}.og-customer-orders ul{padding-inline-start:20px}.og-customer-orders li{margin:10px 0}.og-customer-orders p{margin:8px 0;font-size:14px}';document.head.appendChild(style);
 const $=id=>document.getElementById(id), money=value=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(value)+' ₺';
 const statuses={new:'جديد',preparing:'قيد التجهيز',shipped:'تم الشحن',delivered:'تم التسليم',cancelled:'ملغى',returned:'مرتجع',returned_shipping:'مرتجع شحن',returned_full:'مرتجع كامل'};
 let logged=false,generation=0,cursor=null;
 async function refresh(append=false){
  const current=generation;const more=$('customerOrderMore'),reload=$('customerOrderRefresh');more.disabled=reload.disabled=true;$('customerOrderStatus').textContent='جارٍ تحميل الطلبات…';
  try{
   const token=await window.OGCustomerAuth?.getAccessToken();if(!token)throw Error('سجّل الدخول لعرض طلباتك');
   const response=await fetch('https://api.onlinegiftis.com/api/store/ar/order-history'+(append&&cursor?'?before='+cursor:''),{cache:'no-store',headers:{Authorization:'Bearer '+token}});
   const data=await response.json();if(!response.ok)throw Error(data.error||'تعذر تحميل الطلبات');if(current!==generation||!logged)return;
   if(!append)$('customerOrderList').replaceChildren();
   const summary=data.summary;$('customerOrderSummary').textContent=`الطلبات المسجلة في حسابك: ${summary.orderCount} · المسلّمة: ${summary.deliveredCount} · قيمة الطلبات المسلّمة: ${money(summary.deliveredOrderValue)}. هذه القيمة لا تؤكد التحصيل المالي.`;
   for(const order of data.orders){
    const article=document.createElement('article'),details=document.createElement('details'),title=document.createElement('summary'),meta=document.createElement('p'),list=document.createElement('ul');
    title.textContent=`${order.orderNumber} · ${statuses[order.status]||order.status} · ${money(order.total)}`;
    const date=new Date(order.createdAt.replace(' ','T')+'Z');meta.textContent=[Number.isNaN(date.getTime())?order.createdAt:new Intl.DateTimeFormat('ar',{dateStyle:'medium',timeZone:'Europe/Istanbul'}).format(date),order.recipientName,order.city,order.district].filter(Boolean).join(' · ');
    for(const item of order.items){
     const row=document.createElement('li'),link=document.createElement('a');link.href='/products/'+encodeURIComponent(item.productId)+'/';link.textContent=item.name;row.append(link,` × ${item.quantity} · سعر القطعة: ${money(item.unitPrice)}`);
     if(item.customizationText){const note=document.createElement('p');note.textContent='التخصيص: '+item.customizationText;row.appendChild(note);}list.appendChild(row);
    }
    details.append(title,meta,list);if(order.trackingCode){const tracking=document.createElement('p');tracking.textContent='رمز التتبع: '+order.trackingCode;details.appendChild(tracking);}article.appendChild(details);
    if(order.westernStatus)window.Western?.history(article,order);
    $('customerOrderList').appendChild(article);
   }
   cursor=data.nextCursor;more.hidden=!cursor;$('customerOrderStatus').textContent=summary.orderCount?'':'لا توجد طلبات مسجلة في حسابك بعد.';
  }catch(error){if(current===generation)$('customerOrderStatus').textContent=error.message;}
  finally{if(current===generation)more.disabled=reload.disabled=false;}
 }
 $('customerOrderMore').onclick=()=>refresh(true);$('customerOrderRefresh').onclick=()=>refresh();
 window.OGCustomerOrders={sync(isLogged){const changed=logged!==isLogged;logged=isLogged;if(!logged){generation++;cursor=null;$('customerOrderList').replaceChildren();$('customerOrderSummary').textContent='';$('customerOrderStatus').textContent='';$('customerOrderMore').hidden=true;return;}if(changed)refresh();}};
 window.OGCustomerOrders.sync(!member.hidden);
})();
