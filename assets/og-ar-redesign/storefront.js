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
    '<div class="og-store-actions">' + account + favorites + cart + bestseller + '<select aria-label="عملة عرض الأسعار" title="التحويل إلى الدولار للعرض فقط. عملة الحوالة تُختار عند الدفع." id="ogDisplayCurrency"><option value="TRY">TRY</option><option value="USD">USD</option></select></div></div>' +
    '<nav class="og-store-categories" id="ogStoreCategories" aria-label="تصنيفات المتجر"><a href="/">الرئيسية</a>' + categoryLinks + '</nav>';
  header.querySelector('input').value = query.get('q') || '';
  const legacy = document.querySelector('body > header, header.pink-header, header.header, header.nav');
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = '/assets/og-ar-redesign/storefront.css?v=gifts-1216c';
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


  const paths={
    home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
    grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    heart:'M12 21 3 12C-3 4 7 0 12 6c5-6 15-2 9 6z',
    cart:'M2 3h3l3 13h11l3-10H6M10 20a1 1 0 1 0 0 .1M18 20a1 1 0 1 0 0 .1',
    user:'M17 7a5 5 0 1 1-10 0 5 5 0 1 1 10 0M3 22v-2a9 6 0 0 1 18 0v2z',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 16l6 6',
    menu:'M3 5h18M3 12h18M3 19h18',
    family:'M12 10a4 4 0 1 0 0-8 4 4 0 1 0 0 8M5 21a7 7 0 0 1 14 0zM4 7a3 3 0 1 0 0 6M20 7a3 3 0 1 1 0 6M1 20q0-5 5-5M23 20q0-5-5-5',
    bear:'M5 7C0 5 2 0 7 3l2 2h6l2-2c5-3 7 2 2 4a9 9 0 1 1-14 0M9 11h.2M15 11h.2M9 16a3 2 0 1 0 6 0 3 2 0 1 0-6 0',
    her:'M4 16 6 8a6 6 0 0 1 12 0l2 8M8 9q4 0 6-3l2 3a4 5 0 1 1-8 0M4 22a8 6 0 0 1 16 0z'
  };
  const icon=name=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
  const keys=['home','grid','heart','cart','user'];
  const addIcon=(link,name)=>{
    link.setAttribute('aria-label',link.firstChild.textContent.trim());
    link.insertAdjacentHTML('afterbegin',icon(name));
  };
  [...bottom.children].forEach((link,i)=>addIcon(link,keys[i]));
  const actions=header.querySelector('.og-store-actions');
  ['user','heart','cart'].forEach((name,i)=>addIcon(actions.children[i],name));
  const tools=document.createElement('div');tools.className='og-tools';
  tools.append(actions.querySelector('select'));
  tools.insertAdjacentHTML('beforeend','<a href="/tr/" lang="tr" aria-label="المتجر التركي">TR</a>');
  header.firstChild.append(tools);
  const form=header.querySelector('form'),search=form.querySelector('button');
  search.innerHTML=icon('search');search.setAttribute('aria-label','بحث');
  const menu=document.createElement('button');menu.type='button';menu.innerHTML=icon('menu');
  menu.setAttribute('aria-label','جميع الأقسام');menu.className='og-menu';menu.onclick=()=>categoryButton.click();
  form.before(menu);
  const active=()=>{
    const q=new URLSearchParams(location.search);
    const i=document.querySelector('#accountModal.open')?4:document.querySelector('#cartModal.open')?3:
      location.pathname==='/'?0:q.has('favorites')?2:location.pathname.startsWith('/products/')?1:-1;
    [...bottom.children].forEach((link,j)=>j===i?link.setAttribute('aria-current','page'):link.removeAttribute('aria-current'));
  };
  active();
  document.querySelectorAll('.modal-backdrop').forEach(el=>new MutationObserver(active).observe(el,{attributes:true,attributeFilter:['class']}));
  window.addEventListener('popstate',active);
  window.addEventListener('og-cart-change',syncCart);
  window.addEventListener('og-catalog-ready',active);

  document.querySelectorAll('.retail-choice')[0]?.querySelectorAll('a').forEach((a,i)=>a.insertAdjacentHTML('afterbegin',icon(['user','her','bear','family'][i])));
  document.querySelectorAll('.og-footer-groups nav').forEach(nav=>{
    const title=nav.querySelector('strong');if(!title)return;
    const group=document.createElement('details'),label=document.createElement('summary');
    label.textContent=title.textContent;title.remove();group.open=innerWidth>760;
    nav.before(group);group.append(label,nav);
  });
  const art=['roses','necklaces','perfume','silver','kids','gifts','custom','hookah'];
  function decorate(dialog){
    if(!dialog||dialog.dataset.ready)return;
    dialog.dataset.ready='1';
    const grid=dialog.querySelector('.pink-categories,.boutique-category-screen-grid');
    if(grid){
      const compact=()=>{
        grid.querySelectorAll('.boutique-section-card').forEach(link=>{
          const key=link.dataset.categoryKey,index=categories.findIndex(c=>c[1]==='category='+key);
          const image=link.querySelector('img'),title=link.querySelector('strong');
          link.className='og-directory-tile';
          if(index>=0){
            const tile=document.createElement('img');tile.alt=title?.textContent||categories[index][0];
            tile.src='/assets/og-ar-redesign/'+art[index]+'.jpg';link.replaceChildren(tile);
          }else if(title){
            link.replaceChildren(...(image?[image,title]:[title]));
          }
        });
      };
      compact();new MutationObserver(compact).observe(grid,{childList:true});
    }
    const head=dialog.querySelector('form,header,.pink-category-drawer-head');
    head?.insertAdjacentHTML('afterend','<div class="og-directory"><a href="/products/">كل الهدايا</a><a href="/products/?bestseller=1">الأكثر طلباً</a><a href="/products/?sale=1">التخفيضات</a><a href="/occasions/">المناسبات</a></div>');
  }
  const reviews=[...document.querySelectorAll('.google-review-card')];
  if(reviews.length>4){
    const button=document.createElement('button');button.className='og-more';
    reviews[0].parentNode.after(button);
    const toggle=expanded=>{
      reviews.slice(4).forEach(card=>card.hidden=!expanded);
      button.setAttribute('aria-expanded',String(expanded));button.textContent=expanded?'عرض أقل':'عرض المزيد من التقييمات';
    };
    toggle(false);button.onclick=()=>toggle(button.getAttribute('aria-expanded')==='false');
  }
  const directory=document.getElementById('boutiqueCategories');
  if(directory)decorate(directory);
  else window.addEventListener('og-catalog-ready',()=>decorate(document.getElementById('boutiqueCategories')),{once:true});
  decorate(categoryDialog);decorate(document.getElementById('homeCategoryDrawer'));
  categoryDialog.querySelectorAll('nav a').forEach((a,i)=>{
    if(i)a.innerHTML='<img loading="lazy" width="130" height="130" src="/assets/og-ar-redesign/'+art[i-1]+'.jpg" alt="'+a.textContent+'">';
    else a.remove();
  });
  // Each page publishes its own public API response, even if it arrived before this script.
  const links=header.querySelector('#ogStoreCategories');
  const directoryKey='og-ar-directory-v1';
  function syncDirectory(rows,remember=true){
    if(!Array.isArray(rows)||!rows.length)return;
    const active=[...new Map(rows.filter(r=>r?.key&&r.isActive!==false).map(r=>[r.key,r])).values()];
    if(remember)try{
      const names=active.map(({key,nameAr,sortOrder})=>({key,nameAr,sortOrder}));
      sessionStorage.setItem(directoryKey,JSON.stringify({time:Date.now(),names}));
    }catch{}
    const nav=categoryDialog.querySelector('nav');
    links.replaceChildren(links.firstElementChild);
    nav.replaceChildren();
    for(const row of active.filter(r=>r.key!=='all').sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0))){
      const link=document.createElement('a');
      link.href=shop+'category='+encodeURIComponent(row.key);
      link.textContent=row.nameAr||categories.find(c=>c[1]==='category='+row.key)?.[0]||'هدايا';
      links.append(link);
      const tile=link.cloneNode(true);
      const index=categories.findIndex(c=>c[1]==='category='+row.key);
      if(index>=0){
        const img=document.createElement('img');
        img.alt='';img.loading='lazy';img.src='/assets/og-ar-redesign/'+art[index]+'.jpg';
        tile.prepend(img);
      }
      nav.append(tile);
    }
    highlight();
  }
  function highlight(){
    const key=new URLSearchParams(location.search).get('category');
    for(const a of links.querySelectorAll('a[href*="category="]')){
      if(new URL(a.href).searchParams.get('category')===key)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
  }
  // Reuse only public link labels during navigation. Fresh data replaces them.
  try{
    const saved=JSON.parse(sessionStorage.getItem(directoryKey));
    if(saved&&Date.now()-saved.time<120000)syncDirectory(saved.names,false);
  }catch{}
  syncDirectory(window.OGStoreCategories||window.OGJourney?.catalog?.categories);
  window.addEventListener('og-directory-ready',()=>syncDirectory(window.OGStoreCategories));
  window.addEventListener('og-catalog-ready',e=>syncDirectory(e.detail.categories));
  window.addEventListener('popstate',highlight);
  document.addEventListener('click',e=>{if(e.target.closest('[data-cat],[data-sales],[data-favorites],[data-bestsellers]'))highlight()});
  categoryButton.addEventListener('click',()=>{
    const screen=document.getElementById('boutiqueCategories');
    const home=document.getElementById('homeCategoryDrawer');
    const dialog=screen?.querySelector('.boutique-category-screen-grid a')?screen:
      home?.querySelector('.pink-categories a')?home:categoryDialog;
    if(!dialog.isConnected)document.body.append(dialog);
    decorate(dialog);
    if(!dialog.open)dialog.showModal();
  });
  // A browser history restore must not leave the catalogue behind a modal.
  window.addEventListener('pagehide',()=>{
    for(const dialog of [categoryDialog,document.getElementById('boutiqueCategories'),document.getElementById('homeCategoryDrawer')]){
      if(dialog?.open)dialog.close();
    }
  });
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
  const supported=new Set(['TRY','USD']);
  let rates={TRY:1};
  let selected='TRY';
  const priceSelector='[data-og-money],#checkoutGrandTotal,#cartCurrentTotal,.pink-product-price,.product-price,#livePrice,.compare-price,.og-old-price,#memberDiscountAmount,.cart-item-main small,#cartTotal,#cartCurrentWrapping strong,#giftWrappingFeeAmount,#codFeeAmount,#deliveryFeeAmount,.checkout-cost-row strong';
  const rawPrices=new WeakMap();
  const formatter=new Intl.NumberFormat('ar',{style:'currency',currency:'USD'});
  function renderPrices() {
    for(const option of document.querySelectorAll('#giftWrappingType option,#ogWrap option')){
      const base=option.textContent.split(' (≈')[0];
      const match=base.match(/([\d.]+(?:,\d+)?)\s*₺$/);
      if(!match)continue;
      const amount=Number(match[1].replaceAll('.','').replace(',','.'));
      const display=selected==='USD'&&amount>0?base+' (≈ '+formatter.format(amount*rates.USD)+')':base;
      if(option.textContent!==display)option.textContent=display;
    }
    for(const el of document.querySelectorAll(priceSelector)) {
      for(const node of el.childNodes) {
        if (node.nodeType!==Node.TEXT_NODE) continue;
        const match=node.data.trim().match(/^(-?[\d.]+(?:,\d+)?)\s*₺$/);
        if(match) rawPrices.set(node,{text:node.data,value:Number(match[1].replaceAll('.','').replace(',','.'))});
        const original=rawPrices.get(node);
        if(!match&&original&&node.data!==original.lastDisplay){rawPrices.delete(node);continue;}
        if(!original || !Number.isFinite(original.value)) continue;
        const value=selected==='TRY' ? original.text : '≈ '+formatter.format(original.value*rates[selected]);
        const display=selected!=='TRY'&&el.matches('[data-store-coupon],[data-og-money],#checkoutGrandTotal,#cartCurrentTotal') ? original.text+' ('+value+')' : value;
        original.lastDisplay=display;
        if(node.data!==display) node.data=display;
      }
    }
  }
  function setCurrency(code) {
    selected=supported.has(code)&&Object.hasOwn(rates,code)?code:'TRY';
    currency.value=selected;
    document.querySelectorAll('.retail-choice-grid a[href*="maxPrice"]').forEach(a=>{
      const value=Number(new URL(a.href).searchParams.get('maxPrice'));
      const label=selected==='TRY'?value.toLocaleString('en-US')+' ₺':'≈ '+new Intl.NumberFormat('ar',{style:'currency',currency:selected,maximumFractionDigits:2}).format(value*rates[selected]);
      a.textContent='حتى '+label;
    });
    renderPrices();
  }
  currency.addEventListener('change',()=>{save(preferences,currency.value);setCurrency(currency.value);});
  const observe = new MutationObserver((records)=>{
    if(records.some(record=>record.type==='childList'||record.type==='characterData')) renderPrices();
  });
  observe.observe(document.body,{childList:true,characterData:true,subtree:true});
  async function exchangeRates() {
    const cache='og-ar-ecb-v2';
    const valid=q=>q?.source==='ECB'&&q.currencies?.USD>0&&Number.isFinite(q.currencies.USD)&&Date.parse(q.date)<=Date.now()&&Date.now()-Date.parse(q.date)<5*86400000;
    let quote;
    try{quote=JSON.parse(stored(cache))}catch{}
    if(!valid(quote)||!(Math.abs(Date.now()-quote.time)<3600000)){
      const response=await fetch('https://api.onlinegiftis.com/api/store/ar/rates',{signal:AbortSignal.timeout(30000)});
      if(!response.ok)throw Error('Exchange rates unavailable');
      quote=await response.json();
      if(!valid(quote))return {TRY:1};
      save(cache,JSON.stringify({...quote,time:Date.now()}));
    }
    currency.title='الدولار تقريبي بسعر البنك المركزي الأوروبي يوم '+quote.date+'، الطلب بالليرة التركية';
    return {TRY:1,USD:quote.currencies.USD};
  }
  currency.querySelector('option[value=USD]').disabled=true;
  let fetching=false,lastAttempt=0;
  async function refreshRates(){
    if(fetching||Date.now()-lastAttempt<(rates.USD?3600000:15000))return;
    fetching=true;
    lastAttempt=Date.now();
    try{rates=await exchangeRates()}catch{rates={TRY:1}}
    finally{fetching=false}
    currency.querySelector('option[value=USD]').disabled=!rates.USD;
    if(!rates.USD)currency.title='سعر الدولار غير متاح الآن. سنعيد المحاولة عند فتح قائمة العملات.';
    setCurrency(stored(preferences)==='USD'?'USD':'TRY');
  }
  currency.addEventListener('pointerdown',refreshRates);
  currency.addEventListener('focus',refreshRates);
  window.addEventListener('online',refreshRates);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshRates()});
  refreshRates();
})();
