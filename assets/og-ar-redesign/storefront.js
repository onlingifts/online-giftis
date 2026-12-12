(() => {
  'use strict';
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  if (root.lang !== 'ar' || /^\/(tr|en|admin)(\/|$)/.test(location.pathname) || ['tr','en'].includes(query.get('lang')) || document.querySelector('.og-store-shell')) return;

  const categories = [
    ['الورود','category=cat_3cd33c02-2fb9-4609-82c0-2898be0264a6'], ['القلادات','category=cat_bb6c6aa1-4628-457f-a482-639e011bc174'],
    ['العطور','category=perfumes_accessories'], ['الفضة','category=laser'], ['الأطفال','category=kids'],
    ['بكجات','category=personalized'], ['حسب الطلب','category=assorted'], ['الأراكيل','category=thermal']
  ];
  const shop = '/products/?';
  const catalog = location.pathname === '/products/';
  const categoryLinks = categories.map(([label, filter]) => {
    const params = new URLSearchParams(filter);
    const active = catalog && [...params].every(([key,value]) => query.get(key) === value);
    return '<a href="' + shop + params.toString() + '"' + (active ? ' aria-current="page"' : '') + '>' + label + '</a>';
  }).join('');
  const cart = '<a href="' + shop + 'cart=1" data-og-action="navCart">السلة <b data-og-count>0</b></a>';
  const account = '<a href="' + shop + 'account=1" data-og-action="customerAccountBtn">حسابي</a>';
  const favorites = '<a href="' + shop + 'favorites=1">المفضلة</a>';
  const bestseller = '<a href="' + shop + 'bestseller=1">الأكثر طلباً</a>';

  const header = document.createElement('header');
  header.className = 'og-store-shell';
  header.innerHTML = '<div class="og-store-top"><a class="og-store-brand" href="/" aria-label="Online Gifts"><img width="114" height="54" src="/assets/og-ar-redesign/logo-gold.svg" alt="Online Gifts"></a>' +
    '<form class="og-store-search" action="/products/" role="search"><input type="search" name="q" aria-label="ابحث عن منتج" placeholder="ابحث عن منتج…" maxlength="150"><button type="submit">بحث</button></form>' +
    '<div class="og-store-actions">' + account + favorites + cart + bestseller + '<select aria-label="عملة عرض الأسعار" title="التحويل تقريبي. إجمالي الطلب بالليرة التركية." id="ogDisplayCurrency"><option value="TRY">TRY</option><option value="USD">USD</option></select></div></div>' +
    '<nav class="og-store-categories" id="ogStoreCategories" aria-label="تصنيفات المتجر"><a href="/">الرئيسية</a>' + categoryLinks + '</nav>';
  header.querySelector('input').value = query.get('q') || '';
  const legacy = document.querySelector('body > header, header.pink-header, header.header, header.nav');
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/assets/og-ar-redesign/storefront.css?v=20261212-mobile-categories';
  style.addEventListener('load', () => {
    legacy?.classList.add('og-store-legacy');
    document.body.prepend(header);
    document.body.append(bottom);
    root.classList.add('og-store-ready');
  });
  document.head.append(style);

  const bottom = document.createElement('nav');
  bottom.className = 'og-store-bottom';
  bottom.setAttribute('aria-label','التنقل على الهاتف');
  bottom.innerHTML = '<a href="/">الرئيسية</a><button type="button" aria-haspopup="dialog" aria-controls="ogMobileCategoryDialog">الأقسام</button>' + favorites + cart + account;
  const categoryButton = bottom.querySelector('button');
  const categoryDialog = document.createElement('dialog');
  categoryDialog.id = 'ogMobileCategoryDialog';
  categoryDialog.setAttribute('aria-label', 'الأقسام');
  categoryDialog.innerHTML = '<form method="dialog"><strong>الأقسام</strong><button autofocus aria-label="إغلاق الأقسام">×</button></form>' +
    '<nav aria-label="تصنيفات المتجر"><a href="/products/">كل المنتجات</a>' + categoryLinks + '</nav>';
  categoryButton.addEventListener('click', () => {
    const drawer = document.getElementById('homeCategoryDrawer');
    const dialog = drawer || categoryDialog;
    if (!dialog.isConnected) document.body.append(dialog);
    if (!dialog.open) dialog.showModal();
  });
  function routeAction(event) {
    const action = event.target.closest('[data-og-action]');
    const button = action && document.getElementById(action.dataset.ogAction);
    if (catalog && button) {
      event.preventDefault();
      button.click();
    }
  }
  header.addEventListener('click', routeAction);
  bottom.addEventListener('click', routeAction);

  function stored(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function save(key,value) { try { localStorage.setItem(key,value); } catch {} }
  function syncCart() {
    let count=0;
    try {
      const items=JSON.parse(stored('og_cart_v1') || '[]');
      if(Array.isArray(items)) count=items.reduce((sum,item)=>sum+Math.max(0,Number(item.quantity)||0),0);
    } catch {}
    for (const scope of [header,bottom]) {
      const badge=scope.querySelector('[data-og-count]');
      if (badge.textContent !== String(count)) badge.textContent=String(count);
    }
  }
  syncCart();
  document.addEventListener('click',()=>setTimeout(syncCart,0));
  window.addEventListener('storage',syncCart);
  window.addEventListener('pageshow',syncCart);

  const currency=header.querySelector('select');
  const preferences='og-ar-display-currency-v1';
  const markets={TR:'TRY',US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',SE:'SEK',NO:'NOK',SA:'SAR',AE:'AED',QA:'QAR',KW:'KWD',JO:'JOD',IQ:'IQD',OM:'OMR',BH:'BHD',DE:'EUR',FR:'EUR',NL:'EUR',ES:'EUR',IT:'EUR',BE:'EUR',AT:'EUR',FI:'EUR',IE:'EUR',PT:'EUR',GR:'EUR',CY:'EUR'};
  const supported=new Set(Object.values(markets));
  let rates={TRY:1};
  let selected='TRY';
  const priceSelector='.pink-product-price,.product-price,#livePrice,.compare-price,.og-old-price,#memberDiscountAmount[data-store-coupon]';
  const rawPrices=new WeakMap();
  function renderPrices() {
    for(const el of document.querySelectorAll(priceSelector)) {
      for(const node of el.childNodes) {
        if (node.nodeType!==Node.TEXT_NODE) continue;
        const match=node.data.trim().match(/^(-?[\d.]+(?:,\d+)?)\s*₺$/);
        if(match) rawPrices.set(node,{text:node.data,value:Number(match[1].replaceAll('.','').replace(',','.'))});
        const original=rawPrices.get(node);
        if(!original || !Number.isFinite(original.value)) continue;
        const value=selected==='TRY' ? original.text : '≈ '+new Intl.NumberFormat('ar',{style:'currency',currency:selected}).format(original.value*rates[selected]);
        const display=selected!=='TRY'&&el.hasAttribute('data-store-coupon') ? original.text+' ('+value+')' : value;
        if(node.data!==display) node.data=display;
      }
    }
  }
  function setCurrency(code) {
    selected=Object.hasOwn(rates,code)?code:'TRY';
    currency.value=selected;
    renderPrices();
  }
  currency.addEventListener('change',()=>{save(preferences,currency.value);setCurrency(currency.value);});
  const observe = new MutationObserver((records)=>{
    if(records.some(record=>record.type==='childList')) renderPrices();
  });
  observe.observe(document.body,{childList:true,subtree:true});
  async function exchangeRates() {
    const cache='og-ar-rates-v1';
    try {
      const snapshot=JSON.parse(stored(cache)||'null');
      if(snapshot?.rates?.USD>0 && Date.now()-snapshot.time<12*60*60*1000) return snapshot.rates;
    } catch {}
    const quotes=[...supported].filter(code=>code!=='TRY').join(',');
    const response=await fetch('https://api.frankfurter.dev/v2/rates?base=TRY&quotes='+quotes,{signal:AbortSignal.timeout(6000)});
    if(!response.ok) throw new Error('Exchange rates unavailable');
    const values={TRY:1};
    for(const entry of await response.json()) {
      if(entry.base==='TRY'&&supported.has(entry.quote)&&Number.isFinite(entry.rate)&&entry.rate>0) values[entry.quote]=entry.rate;
    }
    save(cache,JSON.stringify({time:Date.now(),rates:values}));
    return values;
  }
  async function country() {
    try {
      const response=await fetch('/cdn-cgi/trace',{signal:AbortSignal.timeout(3000)});
      if(response.ok) {
        const match=(await response.text()).match(/^loc=([A-Z]{2})$/m);
        if(match) return match[1];
      }
    } catch {}
    try { return new Intl.Locale(navigator.language).region; } catch { return null; }
  }
  currency.querySelector('option[value=USD]').disabled=true;
  Promise.all([exchangeRates().catch(()=>({TRY:1})),country()]).then(([values,region])=>{
    rates=values;
    for(const code of supported) {
      if(code!=='TRY'&&code!=='USD'&&rates[code]) currency.add(new Option(code,code));
    }
    currency.querySelector('option[value=USD]').disabled=!rates.USD;
    setCurrency(stored(preferences)||markets[region]||'TRY');
  });
})();
