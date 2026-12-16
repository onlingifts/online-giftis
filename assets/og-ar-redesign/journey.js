(()=>{
 'use strict';
 const api=window.OGJourney;
 if(!api||document.documentElement.lang!=='ar')return;
 const $=id=>document.getElementById(id);
 const el=(tag,text,cls)=>{
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  return node;
 };
 const money=v=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(v)+' ₺';
 const bar=el('div',null,'og-filter-bar');
 bar.innerHTML='<button type="button">تصفية</button><select aria-label="الترتيب"><option value="">ترتيب المتجر</option><option value="new">الأحدث</option><option value="popular">الأكثر طلباً</option><option value="low">الأقل سعراً</option><option value="high">الأعلى سعراً</option></select><output id="ogResults"></output><a href="/products/">مسح الكل</a>';
 $('productGrid').before(bar);
 const filter=el('dialog',null,'og-filter');
 filter.innerHTML='<form><h2>تصفية الهدايا</h2><label>حتى (₺)<input type="number" min="1" name="maxPrice" inputmode="numeric"></label><label>لمن الهدية؟<select name="for"><option value="">الجميع</option><option value="him">له</option><option value="her">لها</option></select></label><label><input type="checkbox" name="available"> متوفر للطلب</label><label><input type="checkbox" name="sale"> تخفيضات فقط</label><button>عرض النتائج</button><button type="button">إغلاق</button></form>';
 document.body.append(filter);
 const sort=bar.querySelector('select');
 const refresh=()=>{sort.value=new URLSearchParams(location.search).get('sort')||'';api.render()};
 const apply=change=>{
  const u=new URL(location.href);change(u.searchParams);
  history.pushState({},'',u);window.dispatchEvent(new PopStateEvent('popstate'));
 };
 sort.onchange=()=>apply(q=>sort.value?q.set('sort',sort.value):q.delete('sort'));
 bar.querySelector('button').onclick=()=>{
  const q=new URLSearchParams(location.search);
  for(const field of filter.querySelectorAll('[name]')){
   if(field.type==='checkbox')field.checked=q.has(field.name);else field.value=q.get(field.name)||'';
  }
  filter.showModal();
 };
 filter.querySelector('[type=button]').onclick=()=>filter.close();
 filter.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  apply(q=>{
   for(const field of filter.querySelectorAll('[name]')){
    const v=field.type==='checkbox'?(field.checked?'1':''):field.value;
    if(v)q.set(field.name,v);else q.delete(field.name);
   }
  });filter.close();
 };
 sort.value=new URLSearchParams(location.search).get('sort')||'';
 window.addEventListener('popstate',refresh);
 if($('productGrid').querySelector('[data-add-product]'))refresh();
 const cart=$('cartModal'),body=cart.querySelector('.sheet-body');
 const preview=el('section',null,'og-summary');preview.id='ogPreview';preview.dataset.paymentOnly='';
 const costs=body.querySelector('.checkout-costs');
 body.querySelector('.boutique-payment-step').before(preview);
 body.querySelector('#influencerCheckout').after(costs);
 const subtotal=el('div',null,'checkout-cost-row');
 subtotal.innerHTML='<span>إجمالي المنتجات</span><strong data-og-money></strong>';costs.prepend(subtotal);
 const fields=body.querySelector('.checkout-grid');
 fields.insertAdjacentHTML('beforeend','<label class="field full">رسالة إهداء مجانية<textarea id="ogGift" maxlength="250"></textarea></label><label class="field full"><span><input type="checkbox" id="ogHide"> أطلب إخفاء اسم المرسل عن المستلم (مجاني)</span></label><label class="field full"><span><input type="checkbox" id="ogPhoto"> أطلب صورة الهدية قبل إرسالها (مجاني)</span></label><p class="field full">لتنسيق تاريخ أو ساعة وصول الهدية، <a href="https://wa.me/message/LR3NY7SMCEM3B1/" target="_blank" rel="noopener noreferrer">تواصل معنا عبر واتساب</a>.</p>');
 $('checkoutNotes').maxLength=500;
 const draft='ar-gift-draft-v1';
 window.clearGiftDraft=()=>{try{sessionStorage.removeItem(draft)}catch{}};
 try{
  const saved=JSON.parse(sessionStorage.getItem(draft)||'{}');
  $('ogGift').value=String(saved.message||'').slice(0,250);
  $('ogHide').checked=saved.hideSender===true;
  $('ogPhoto').checked=saved.photoBeforeShipping===true;
 }catch{}
 function saveGift(){
  try{sessionStorage.setItem(draft,JSON.stringify({message:$('ogGift').value,hideSender:$('ogHide').checked,photoBeforeShipping:$('ogPhoto').checked}))}catch{}
 }
 for(const id of ['ogGift','ogHide','ogPhoto'])$(id).addEventListener('input',saveGift);
 const recipient=()=>['Name','Phone','City','District','Address'].map(k=>$('checkout'+k).value.trim()).join(' · ');
 function itemsIn(host,items,files){
  items.forEach((item,i)=>{
   const row=el('div',null,'og-item');
   const image=$('cartItems').querySelectorAll('.cart-item')[i]?.querySelector('img');
   if(image)row.append(image.cloneNode());
   const label=el('div',item.name+' × '+item.quantity);
   if(item.customizationText)label.append(el('small',item.customizationText));
   if(files.has(item.productId))label.append(el('small','ملف تخصيص مرفق'));
   const price=el('b',money(item.quantity*item.price));price.dataset.ogMoney='';
   row.append(label,price);host.append(row);
  });
 }
 const edit=(title,index)=>{
  const button=el('button',title+'  ·  تعديل');button.type='button';
  button.onclick=()=>cart.querySelector('button[data-checkout-stage="'+index+'"]').click();
  return button;
 };
 const titles=['سلة الهدايا','بيانات المستلم والتوصيل','الدفع وتأكيد الطلب'];
 function stage(){
  const step=Number(cart.dataset.checkoutStage);
  $('cartTitle').textContent=titles[step];
  preview.replaceChildren();
  if(step!==2)return;
  const {items,notes,files}=api.review();
  preview.append(edit('مراجعة الطلب',0));itemsIn(preview,items,files);
  preview.append(el('p',$('giftWrappingType').selectedOptions[0]?.textContent),edit('المستلم',1),el('p',recipient()));
  if(notes)preview.append(el('p',notes));
  subtotal.lastChild.textContent=money(items.reduce((sum,x)=>sum+x.price*x.quantity,0));
 }
 new MutationObserver(stage).observe(cart,{attributes:true,attributeFilter:['data-checkout-stage']});
 stage();
 const empty=el('a','تسوّق الهدايا','og-shop');empty.href='/products/';empty.dataset.cartOnly='';$('cartItems').after(empty);
 const receipt=el('section',null,'og-summary');receipt.id='ogReceipt';$('orderSuccessTrack').before(receipt);
 api.confirmed=(order,items,payload)=>{
  receipt.replaceChildren();
  const copy=el('button','نسخ رقم الطلب');
  copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(order.orderNumber);copy.textContent='تم النسخ'}
   catch{copy.textContent='حدّد الرقم أعلاه لنسخه'}
  };
  receipt.append(copy,el('p',recipient()),el('strong',order.paymentMethod==='western_union'?'Western Union • بانتظار الحوالة':order.paymentMethod==='cod'?'الدفع عند الاستلام':order.hasTransferReceipt?'أُرفق إشعار التحويل':'تحويل بنكي'));
  const status={new:'جديد',preparing:'قيد التجهيز',shipped:'تم الشحن',delivered:'تم التسليم',returned:'مرتجع',cancelled:'ملغى'};
  if(status[order.status])receipt.append(el('p',status[order.status]));
  const payment={pending:'بانتظار الدفع',paid:'تم الدفع',refunded:'استُرد المبلغ'};
  if(payment[order.paymentStatus])receipt.append(el('p',payment[order.paymentStatus]));
  itemsIn(receipt,items,api.review().files);
  if(payload.notes)receipt.append(el('p',payload.notes));
  for(const [key,label] of Object.entries({grossSaleTotal:'المنتجات',giftWrappingFee:'التغليف',discountAmount:'الخصم',deliveryFee:'التوصيل',codFee:'الدفع عند الاستلام',total:'الإجمالي'})){
   if(order[key]==null||(!Number(order[key])&&key!=='total'))continue;
   const row=el('div',null,'checkout-cost-row'),value=el('b',money(order[key]));value.dataset.ogMoney='';
   row.append(el('span',label),value);receipt.append(row);
  }
  const support=el('a','تواصل عبر واتساب');support.href='https://wa.me/message/LR3NY7SMCEM3B1/';
  const home=el('a','الرئيسية');home.href='/';receipt.append(support,home);
  $('orderSuccessTrack').href='/track/#'+encodeURIComponent(order.orderNumber);
  window.clearGiftDraft();$('ogGift').value='';$('ogHide').checked=false;$('ogPhoto').checked=false;$('checkoutNotes').value='';
  requestAnimationFrame(()=>{$('orderSuccessModal').querySelectorAll('.sheet,.sheet-body').forEach(x=>x.scrollTop=0)});
 };
 const shortcuts=el('nav',null,'og-directory');
 for(const [label,selector] of [['طلباتي','.og-customer-orders'],['المستلمون','.og-recipient-book'],['الإشعارات','.member-notices-card']]){
  const button=el('button',label);button.onclick=()=>document.querySelector(selector)?.scrollIntoView({block:'start'});shortcuts.append(button);
 }
 $('accountMemberView').querySelector('.member-profile-card').after(shortcuts);
 const saved=$('checkoutRecipientSaved');
 saved?.addEventListener('change',()=>{
  if(saved.value)return;
  for(const key of ['Name','Phone','City','District','Address'])$('checkout'+key).value='';
  $('checkoutCity').dispatchEvent(new Event('change'));$('checkoutName').focus();
 });
})();
