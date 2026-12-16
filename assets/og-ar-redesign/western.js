(() => {
  'use strict';
  const states = {
    waiting:'بانتظار إرسال الحوالة', review:'تم إرسال الحوالة — قيد المراجعة',
    paid:'تم استلام المبلغ وتأكيد الدفع', rejected:'الحوالة مرفوضة', correction:'الحوالة تحتاج إلى تصحيح'
  };
  const names = {
    first:'الاسم الأول', middle:'الاسم الثاني', last:'الكنية', latin:'الاسم اللاتيني المطابق للهوية',
    country:'البلد', province:'الولاية', city:'المدينة', phone:'الهاتف الدولي', whatsapp:'واتساب'
  };
  function element(type,text='') {
    const node=document.createElement(type);
    node.textContent=text;
    return node;
  }
  const css=element('style',`
    .wu{box-sizing:border-box;direction:rtl;text-align:right;color:#451422;background:#fffaf5;border:1px solid #d5b476;border-radius:18px;padding:16px;margin-block:14px;overflow-wrap:anywhere;font:inherit;line-height:1.65;min-width:0}
    dialog.wu{margin:auto;width:min(570px,94vw);max-height:90dvh;overflow:auto}
    dialog.wu::backdrop{background:#28051499}
    .wu[hidden]{display:none!important}
    .wu h3,.wu p{margin:8px 0;white-space:pre-line}
    .wu .wu-line{display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #eaddce;padding-block:7px}
    .wu .wu-line bdi{display:block;font-weight:700}
    .wu button,.wu a{display:inline-block;color:white;background:#690f27;border:1px solid #b99858;border-radius:10px;min-height:42px;font:inherit;padding:7px 12px;margin:4px;cursor:pointer;flex-shrink:0}
    .wu button:disabled{opacity:.6}
    .wu label{display:block;min-width:0;margin:6px 0}
    .wu :is(input:not([type=checkbox]),textarea,select){box-sizing:border-box;display:block;width:100%;min-width:0;min-height:44px;font:inherit;font-size:16px;border:1px solid #d9c5b7;border-radius:9px;background:white;color:#421221;padding:8px}
    .wu img{max-width:100%;max-height:400px;object-fit:contain}
    .wu .wu-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:8px}
    .wu mark{display:inline-block;background:#ffda00;color:black;padding:6px 12px;font:bold 18px Arial;border-radius:6px}
  `);
  document.head.append(css);
  function button(title,action) {
    const node=element('button',title);
    node.type='button';
    node.onclick=async()=>{
      node.disabled=true;
      try { await action(node); }
      catch(error) { alert(error.message); }
      finally { node.disabled=false; }
    };
    return node;
  }
  function input(parent,name,label,value='',type='text') {
    const wrap=element('label',label);
    const node=element(type==='textarea'?'textarea':'input');
    if(type!=='textarea')node.type=type;
    node.name=name;
    node.value=value;
    node.maxLength=2000;
    wrap.append(node);
    parent.append(wrap);
    return node;
  }
  function copy(label,value) {
    return button(label,async node=>{
      await navigator.clipboard.writeText(String(value));
      node.textContent='تم النسخ';
      setTimeout(()=>node.textContent=label,1500);
    });
  }
  function rows(parent,values,all) {
    const lines=[];
    for(const [label,value] of Object.entries(values)) {
      if(!value)continue;
      const line=element('div'),text=element('span',label);
      line.className='wu-line';
      text.append(element('bdi',value));
      line.append(text,copy('نسخ',value));
      parent.append(line);
      lines.push(label+' • '+value);
    }
    parent.append(copy(all,lines.join('\n')));
  }
  function recipient(parent,config,amount) {
    const brand=element('mark','Western Union');
    if(/^https:\/\//i.test(config.logo)) {
      const image=element('img');
      image.referrerPolicy='no-referrer';
      image.alt='Western Union';
      image.style.maxHeight='64px';
      image.onerror=()=>image.replaceWith(brand);
      image.src=config.logo;
      parent.append(image);
    } else parent.append(brand);
    parent.append(element('h3',config.name));
    const values={'المبلغ المطلوب':amount};
    for(const [key,label] of Object.entries(names))values[label]=config[key];
    rows(parent,values,'نسخ جميع معلومات الحوالة');
    parent.append(element('p','طابق اسم المستلم حرفياً مع الاسم اللاتيني المعروض قبل إرسال الحوالة.'));
    const list=element('ol');
    for(const step of config.instructions?.split('\n').filter(Boolean)||[])list.append(element('li',step));
    parent.append(list);
    if(config.notes)parent.append(element('p',config.notes));
    if(config.whatsapp){
      const link=element('a','تواصل معنا عبر واتساب');
      link.href='https://wa.me/'+config.whatsapp.replace(/\D/g,'');
      link.target='_blank';
      link.rel='noopener noreferrer';
      parent.append(link);
    }
  }
  if(document.documentElement.lang!=='ar'||location.pathname.startsWith('/tr/'))return;
  const endpoint='https://api.onlinegiftis.com/api/store/ar/western';
  async function api(number,body) {
    const token=await window.OGCustomerAuth?.getAccessToken();
    if(!token)throw Error('سجّل الدخول لمتابعة الحوالة');
    const response=await fetch(endpoint+(number?'?order='+encodeURIComponent(number):''),{
      method:body?'POST':'GET',body,cache:'no-store',headers:{Authorization:'Bearer '+token}
    });
    const result=await response.json();
    if(!response.ok)throw Error(result.error||'تعذر تحميل الحوالة');
    return result;
  }
  let config,option,box,select,summary,session,loading=false;
  async function sync(logged) {
    if(!logged){
      session=null;
      config=null;
      option?.remove();
      box?.remove();
      document.getElementById('westernDialog')?.close();
      return;
    }
    if(loading||config)return;
    const current=session={};
    loading=true;
    try {
      const result=await api();
      if(current!==session||!result.enabled)return;
      config=result;
      option=element('label');
      option.className='payment-option';
      const radio=element('input');
      radio.type='radio';
      radio.id='payWestern';
      radio.name='paymentMethod';
      radio.value='western_union';
      radio.onchange=()=>window.dispatchEvent(new Event('select-western'));
      option.append(radio,element('span',config.name));
      box=element('section');
      box.style.flexBasis='100%';
      box.hidden=true;
      box.className='wu';
      select=element('select');
      select.setAttribute('aria-label','عملة الحوالة');
      for(const code of ['TRY','USD','EUR'].filter(code=>config.currencies[code]>0))select.add(new Option(code,code));
      select.onchange=radio.onchange;
      summary=element('div');
      box.append(element('strong','عملة الحوالة'),select,summary);
      document.getElementById('payBank').closest('label').after(option,box);
    }catch(error){console.warn('Western Union',error.message);}
    finally{loading=false;}
  }
  function checkout(total,method) {
    if(!config)return;
    box.hidden=method!=='western_union';
    if(box.hidden)return;
    summary.replaceChildren();
    const code=select.value;
    const due=Math.round(total*config.currencies[code]*100)/100;
    if(!due||total<Number(config.min)||(config.max&&total>Number(config.max))){
      summary.append(element('p','حدود الدفع بالليرة التركية • '+(config.min||0)+' — '+(config.max||'بلا سقف')));
      document.getElementById('checkoutSubmit').disabled=true;
      return;
    }
    summary.append(element('p','ثبّت الطلب أولاً، ثم أرسل الحوالة وأرفق الإيصال.'));
    recipient(summary,config,due+' '+code);
  }
  async function open(number) {
    const dialog=element('dialog');
    dialog.id='westernDialog';
    dialog.className='wu';
    const area=element('div');
    dialog.append(button('إغلاق',()=>dialog.close()),element('strong','طلب '+number),area);
    document.body.append(dialog);
    dialog.onclose=()=>dialog.remove();
    dialog.showModal();
    async function refresh(){
      area.replaceChildren(element('p','جارٍ تحميل الحوالة…'));
      try{
        const data=await api(number);
        area.replaceChildren(element('h3',states[data.status]));
        if(data.reason)area.append(element('p',data.reason));
        if(!['waiting','correction','rejected'].includes(data.status)){
          area.append(element('p',data.due+' '+data.currency),button('تحديث الحالة',refresh));
          return;
        }
        recipient(area,data.config,data.due+' '+data.currency);
        const form=element('form'),grid=element('div');
        grid.className='wu-grid';
        form.append(element('h3','بيانات المرسل'),grid);
        for(const field of ['first','last','country'])input(grid,field,names[field]).required=true;
        const amount=input(grid,'amount','المبلغ المرسل',data.due,'number');
        amount.min='0.01';
        amount.step='0.01';
        amount.required=true;
        input(grid,'currency','عملة الحوالة',data.currency).readOnly=true;
        const mtcn=input(grid,'mtcn','MTCN • عشرة أرقام');
        mtcn.required=true;
        mtcn.inputMode='numeric';
        mtcn.dir='ltr';
        mtcn.pattern='[0-9]{10}';
        mtcn.maxLength=10;
        mtcn.oninput=()=>mtcn.value=mtcn.value.replace(/[٠-٩۰-۹]/g,c=>c.charCodeAt(0)&15);
        const file=input(form,'receipt','صورة الإيصال • حتى 5 ميغابايت','','file');
        file.required=true;
        file.accept='image/png,image/jpeg,image/webp';
        input(form,'notes','ملاحظات إضافية','','textarea').maxLength=500;
        const submit=element('button','تأكيد إرسال الحوالة'),error=element('p');
        error.role='alert';
        form.append(submit,error);
        form.onsubmit=async event=>{
          event.preventDefault();
          submit.disabled=true;
          try {
            if(file.files[0].size>5242880)throw Error('اختر صورة أصغر من 5 ميغابايت');
            await api(number,new FormData(form));
            await refresh();
            dialog.scrollTop=0;
            document.getElementById('customerOrderRefresh')?.click();
          }catch(e){error.textContent=e.message;}
          finally{submit.disabled=false;}
        };
        area.append(form);
      }catch(error){area.replaceChildren(element('p',error.message),button('إعادة المحاولة',refresh));}
    }
    await refresh();
  }
  function history(article,order){
    article.append(button('Western Union • '+states[order.westernStatus],()=>open(order.orderNumber)));
  }
  function selection(){
    return {westernCurrency:select.value,westernVersion:config.version};
  }
  window.Western={checkout,history,open,selection,sync};
  const member=document.getElementById('accountMemberView');
  if(member&&!member.hidden)sync(true);
})();
