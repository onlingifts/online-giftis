(() => {
 'use strict';
 if (document.documentElement.lang !== 'ar') return;
 const $ = id => document.getElementById(id);
 const endpoint = 'https://api.onlinegiftis.com/api/store/ar/recipients';
 let recipients = [], logged = false, generation = 0, loading = false;
 const section = document.createElement('section');
 section.className = 'og-recipient-book';
 section.innerHTML = '<h3>دفتر المستلمين</h3><p>احفظ عناوين من تحب لاختيارها عند الطلب.</p><div id="recipientList"></div><button type="button" id="recipientNew">إضافة مستلم</button><form id="recipientForm" hidden><input name="id" type="hidden"><label>اسم العنوان<input name="label" maxlength="60" placeholder="مثلاً: المنزل"></label><label>اسم المستلم<input name="name" autocomplete="name" required minlength="2" maxlength="100"></label><label>رقم الهاتف<input name="phone" autocomplete="tel" type="tel" dir="ltr" required maxlength="30"></label><label>الولاية<select name="city" required></select></label><label>المنطقة<select name="district" required></select></label><label class="full">العنوان الكامل<textarea name="address" autocomplete="street-address" required minlength="10" maxlength="600"></textarea></label><div class="full"><button type="submit">حفظ المستلم</button> <button type="button" id="recipientCancel">إلغاء</button></div></form><p id="recipientStatus" role="status" aria-live="polite"></p>';
 const member = $('accountMemberView');
 if (!member) return;
 member.insertBefore(section, $('accountLogout'));
 const style = document.createElement('style');
 style.textContent = '.og-recipient-book{background:#fff;border:1px solid #eadfda;border-radius:16px;padding:16px;margin:16px 0;color:#36070a}.og-recipient-book h3{margin:0}.og-recipient-book p{font-size:14px}.og-recipient-book button{background:#590912;color:#fff;border:0;border-radius:9px;padding:10px 14px;min-height:44px;font:inherit;cursor:pointer}.og-recipient-book button:disabled{opacity:.6}.og-recipient-book form{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}.og-recipient-book [hidden]{display:none!important}.og-recipient-book label{display:grid;gap:5px;min-width:0}.og-recipient-book input,.og-recipient-book select,.og-recipient-book textarea{box-sizing:border-box;width:100%;max-width:100%;border:1px solid #d9ceca;border-radius:9px;background:#fff;padding:10px;font:inherit;font-size:16px}.og-recipient-book .full{grid-column:1/-1}.og-recipient-row{padding:12px 0;border-bottom:1px solid #eee;overflow-wrap:anywhere}.og-recipient-row p{margin:5px 0}.og-recipient-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}#checkoutRecipientSaved{font-size:16px;max-width:100%}@media(max-width:480px){.og-recipient-book form{grid-template-columns:1fr}}';
 document.head.appendChild(style);
 const form = $('recipientForm'), fields = form.elements;
 const checkout = $('checkoutName')?.closest('.checkout-grid');
 const chooser = document.createElement('div');
 chooser.className = 'field full'; chooser.hidden = true;
 chooser.innerHTML = '<label for="checkoutRecipientSaved">اختيار مستلم محفوظ</label><select id="checkoutRecipientSaved"><option value="">إدخال عنوان جديد</option></select><button type="button" id="recipientSaveCheckout">حفظ بيانات هذا المستلم في دفتر العناوين</button><p id="recipientCheckoutStatus" role="status" aria-live="polite"></p>';
 checkout?.prepend(chooser);
 const locations = window.OG_TR_LOCATIONS || {};
 function options(select, values, placeholder) {
  select.replaceChildren(new Option(placeholder, ''), ...values.map(value => new Option(value, value)));
 }
 options(fields.city, Object.keys(locations).sort((a,b)=>a.localeCompare(b,'tr')), 'اختر الولاية');
 function districts(value = '') { options(fields.district, locations[fields.city.value] || [], 'اختر المنطقة'); fields.district.value = value; }
 fields.city.addEventListener('change', () => districts());
 async function api(method, body) {
  const token = await window.OGCustomerAuth?.getAccessToken();
  if (!token) throw Error('سجّل الدخول لاستخدام دفتر المستلمين');
  const response = await fetch(endpoint, { method, cache:'no-store', headers:{ Authorization:'Bearer ' + token, 'Content-Type':'application/json' }, body:body ? JSON.stringify(body) : undefined });
  const data = await response.json();
  if (!response.ok) throw Error(data.error || 'تعذر إكمال العملية. حاول مجدداً.');
  return data;
 }
 function status(message, checkout = false) { $(checkout ? 'recipientCheckoutStatus' : 'recipientStatus').textContent = message; }
 function edit(recipient = {}) {
  form.reset(); for (const name of ['id','label','name','phone','city','address']) fields[name].value = recipient[name] || '';
  districts(recipient.district || ''); form.hidden = false; fields.name.focus();
 }
 function render() {
  const list = $('recipientList'); list.replaceChildren();
  if (!recipients.length) list.textContent = 'لم تحفظ أي مستلم بعد.';
  for (const recipient of recipients) {
   const row = document.createElement('article'); row.className = 'og-recipient-row';
   const title = document.createElement('strong'); title.textContent = [recipient.label, recipient.name].filter(Boolean).join(' — ');
   const info = document.createElement('p'); info.textContent = [recipient.phone, recipient.city, recipient.district, recipient.address].join('، ');
   const actions = document.createElement('div'); actions.className = 'og-recipient-actions';
   const change = document.createElement('button'); change.type = 'button'; change.textContent = 'تعديل'; change.onclick = () => edit(recipient);
   const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'حذف'; remove.onclick = async () => {
    if (!confirm('حذف هذا المستلم من دفتر العناوين؟')) return;
    remove.disabled = true;
    try { await api('DELETE', {id:recipient.id}); await refresh(); status('تم حذف المستلم. الطلبات السابقة محفوظة.'); }
    catch(error) { status(error.message); } finally { remove.disabled = false; }
   };
   actions.append(change, remove); row.append(title, info, actions); list.appendChild(row);
  }
  if ($('checkoutRecipientSaved')) options($('checkoutRecipientSaved'), [], 'إدخال عنوان جديد');
  for (const recipient of recipients) $('checkoutRecipientSaved')?.add(new Option([recipient.label, recipient.name].filter(Boolean).join(' — '), recipient.id));
 }
 async function refresh() {
  const current = generation; loading = true;
  try { const data = await api('GET'); if (current !== generation || !logged) return; recipients = data.recipients; render(); }
  finally { if(current === generation) loading = false; }
 }
 $('recipientNew').onclick = () => edit();
 $('recipientCancel').onclick = () => {form.hidden = true; form.reset();};
 form.onsubmit = async event => {
  event.preventDefault(); if(!form.reportValidity()) return;
  const button = form.querySelector('[type=submit]'); button.disabled = true;
  const data = Object.fromEntries(new FormData(form));
  try { await api(data.id ? 'PUT' : 'POST', data); form.hidden = true; form.reset(); await refresh(); status('تم حفظ المستلم.'); }
  catch(error) { status(error.message); } finally { button.disabled = false; }
 };
 $('checkoutRecipientSaved')?.addEventListener('change', event => {
  const recipient = recipients.find(item => item.id === event.target.value); if (!recipient) return;
  const city = $('checkoutCity');
  if (!Array.from(city.options).some(option => option.value === recipient.city)) {status('اختر الولاية والمنطقة من القوائم الحالية لتحديث هذا العنوان.',true);return;}
  city.value = recipient.city; city.dispatchEvent(new Event('change',{bubbles:true}));
  $('checkoutDistrict').value = recipient.district;
  for (const [key,id] of [['name','checkoutName'],['phone','checkoutPhone'],['address','checkoutAddress']]) {$(id).value = recipient[key]; $(id).dispatchEvent(new Event('input',{bubbles:true}));}
  $('checkoutDistrict').dispatchEvent(new Event('change',{bubbles:true})); status('تم اختيار المستلم. راجع البيانات قبل متابعة الطلب.',true);
 });
 $('recipientSaveCheckout')?.addEventListener('click', async event => {
  const button = event.currentTarget; button.disabled = true;
  const data = {name:$('checkoutName').value,phone:$('checkoutPhone').value,city:$('checkoutCity').value,district:$('checkoutDistrict').value,address:$('checkoutAddress').value};
  try { await api('POST',data); await refresh(); status('تم حفظ المستلم في دفتر العناوين.',true); }
  catch(error) { status(error.message,true); } finally {button.disabled = false;}
 });
 window.OGRecipients = {sync(isLogged) {
  const changed = logged !== isLogged; logged = isLogged; chooser.hidden = !logged;
  if (!logged) {generation++; recipients = []; loading = false; render(); form.reset(); form.hidden = true; status(''); status('',true); return;}
  if (changed && !loading) refresh().catch(error => status(error.message));
 }};
 window.OGRecipients.sync(!member.hidden);
})();
