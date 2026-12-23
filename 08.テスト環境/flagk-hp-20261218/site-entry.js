// Shared entry point. Only an explicitly enabled deployment on the corporate
// origin may load Google tags. Preview never forwards events to a dataLayer.
(()=>{
  'use strict';
  const script = document.currentScript;
  const production = location.origin === 'https://flagk-co.jp';
  const live = production && script.dataset.measurement === 'live';
  const lp = /^\/ubereats-(support|store-opening|partner)(?:\/|$)/.exec(location.pathname)?.[1];
  const key = production ? 'flagk_ad_attribution_v1' : 'flagk_preview:'+new URL('.',location.href).pathname;
  const query = new URLSearchParams(location.search);
  const ids = ['gclid','gbraid','wbraid'];
  const tags = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
  const read = (name,store='sessionStorage')=>{
    try { return JSON.parse(window[store].getItem(name)); } catch { return null; }
  };
  const write = (name,value,store='sessionStorage')=>{
    try { window[store].setItem(name,JSON.stringify(value)); } catch {}
  };
  const valid = value => typeof value==='string' && /^[\w.~-]{1,512}$/.test(value);
  const clean = value => typeof value==='string' && !/[@\r\n]|^\s*[=+\-]/.test(value) ? value.slice(0,200) : '';
  let ad={};
  for (const store of ['localStorage','sessionStorage']) {
    const r=read(key,store), age=Date.now()-Date.parse(r?.ad_landing_at);
    if(age>=-300000 && age<=90*86400000 && ids.some(id=>valid(r[id])) &&
        (!ad.ad_landing_at || r.ad_landing_at>ad.ad_landing_at)) ad=r;
  }
  const incoming=ids.filter(id=>valid(query.get(id)));
  if(incoming.length && ids.some(id=>(query.get(id)||'')!==(ad[id]||''))){
    ad={ad_landing_at:new Date().toISOString(),ad_landing_page:location.pathname};
    for(const id of incoming) ad[id]=query.get(id);
    for(const store of ['localStorage','sessionStorage']) write(key,ad,store);
  }
  const campaign=key+':utm';
  const previous=read(campaign);
  const fresh=tags.some(tag=>query.has(tag)) || (incoming.length && previous?.landing!==ad.ad_landing_at);
  const utm=fresh ? Object.fromEntries(tags.map(t=>[t,clean(query.get(t))])) : (previous||{});
  if(fresh) write(campaign,{...utm,landing:ad.ad_landing_at});
  const path=location.pathname.split('/').pop()||'index.html';
  const page=path.replace(/\.html$/,'');
  const sourceKey=key+':source';
  let ref;
  try {ref=new URL(document.referrer)} catch {}
  const fromLP=ref?.origin===location.origin && /^\/ubereats-(support|store-opening|partner)(?:\/|$)/.exec(ref.pathname)?.[1];
  if(lp||fromLP) write(sourceKey,lp||fromLP);
  else if(fresh || (ref && ref.origin!==location.origin)) write(sourceKey,'');
  const source=read(sourceKey);
  const originLP=['support','store-opening','partner'].includes(source)?source:'';
  const form=document.querySelector('form#contact-form[method="post"]');
  const fields={...Object.fromEntries(tags.map(t=>[t,clean(utm[t])])),origin_lp:originLP};
  for(const id of [...ids,'ad_landing_at','ad_landing_page']) fields[id]=ad[id]||'';
  function sync(target){
    if(target?.method!=='post'||new URL(target.action).origin!==location.origin)return;
    for(const [name,value] of Object.entries(fields)){
      let input=target.elements.namedItem(name);
      if(!input){
        input=document.createElement('input');
        input.type='hidden'; input.name=name; target.append(input);
      }
      if(input.type==='hidden')input.value=value;
    }
  }
  // On LPs preserve existing analytics and conversion handlers.
  if(lp){
    document.querySelectorAll('form').forEach(sync);
    document.addEventListener('formdata',e=>{
      if(e.target.method==='post' && new URL(e.target.action).origin===location.origin)
        for(const [k,v] of Object.entries(fields))e.formData.set(k,v);
    });
    return;
  }
  if(form)sync(form);

  const ga='G-VLQG12Y4E5', ads='AW-18173726920';
  const debug=!production && query.get('measure')==='1';
  const records=[];
  function tag(){window.dataLayer.push(arguments)}
  if(live){
    window.dataLayer=window.dataLayer||[];
    const url=new URL(location.pathname,location.origin);
    for(const id of ids)if(valid(query.get(id)))url.searchParams.set(id,query.get(id));
    const safe={page_location:url.href,page_referrer:ref?ref.origin+ref.pathname:'',send_page_view:false};
    tag('js',new Date());
    tag('set',{page_location:safe.page_location,page_referrer:safe.page_referrer});
    tag('config',ga,safe); tag('config',ads,safe);
    let started=false;
    function load(){
      if(started)return;
      started=true;
      const el=document.createElement('script');
      el.async=true;el.src='https://www.googletagmanager.com/gtag/js?id='+ga;
      document.head.append(el);
    }
    if('requestIdleCallback' in window)requestIdleCallback(load,{timeout:1500});
    else setTimeout(load,500);
    document.addEventListener('pointerdown',load,{once:true,passive:true});
  }
  const trail=key+':events';
  if(debug)write(key+':debug',true);
  if(!production && query.get('measure')==='0'){write(key+':debug',false);write(trail,[])}
  const inspect=!production && read(key+':debug')===true;
  if(inspect)records.push(...(read(trail)||[]).slice(-80));
  if(!live)window.flagkPreviewEvents=records;
  function emit(event,params={}){
    const data={lp_variant:'hp',hp_page:page,...params};
    if(originLP)data.origin_lp=originLP;
    if(live)tag('event',event,{...data,send_to:ga});
    else {
      records.push({event,...data});
      if(records.length>100)records.shift();
      if(inspect)write(trail,records);
    }
  }
  const campaignParams={};
  if(live&&fresh)for(const t of tags)if(utm[t])campaignParams['campaign_'+(t==='utm_campaign'?'name':t.slice(4))]=utm[t];
  emit('page_view',campaignParams);
  const categories=['alliance','partner','recruit','other'];
  const category=()=>form?.querySelector('#category option:checked')?.dataset.kind||'';
  const receiptKey=key+':receipts';
  function complete(id,kind){
    if(!categories.includes(kind)||!/^[a-f0-9]{32}$/.test(id))return;
    const seen=read(receiptKey,'localStorage')||{};
    if(seen[id]||read(receiptKey+id))return;
    const cutoff=Date.now()-86400000;
    const recent=Object.fromEntries(Object.entries(seen).filter(([,at])=>at>=cutoff));
    recent[id]=Date.now();
    write(receiptKey,recent,'localStorage'); write(receiptKey+id,true);
    const data={form_type:'hp',inquiry_category:kind};
    emit('generate_lead',data);
    emit('hp_lead_'+kind,data);
    // Optional direct Ads actions must have dedicated labels, never the LP label.
    const label=script.dataset[kind];
    if(live&&label&&/^[a-zA-Z0-9_-]+$/.test(label))
      tag('event','conversion',{send_to:ads+'/'+label,transaction_id:id});
  }
  if(page==='hp-thanks'){
    const id=query.get('receipt');
    if(live && /^[a-f0-9]{32}$/.test(id)){
      fetch('/form-security.php?action=receipt&receipt='+id,{cache:'no-store',credentials:'same-origin'})
        .then(r=>r.ok?r.json():null).then(r=>{
          if(r?.ok&&r.receipt===id&&r.path===location.pathname&&r.meta?.type==='hp'&&r.meta.variant==='hp')
            {
              const status=document.getElementById('receipt-status');
              if(status)status.textContent='お問い合わせを受け付けました。';
              complete(id,r.meta.inquiry_category);
            }
        }).catch(()=>{});
    }
    return;
  }
  const section=el=>el.closest('section[id]')?.id || '';
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a)return;
    const url=new URL(a.href);
    const placement=a.closest('.floating-contact')?'floating':a.closest('header.header,.header')?'header':a.closest('footer')?'footer':'body';
    const data={placement,section_id:section(a)};
    if(inspect && url.hostname==='lin.ee')e.preventDefault();
    if(url.hostname==='lin.ee')return emit('hp_line_click',data);
    const dest=url.origin==='https://flagk-co.jp'&&/^\/ubereats-(support|store-opening|partner)\//.exec(url.pathname);
    if(inspect && dest)e.preventDefault();
    if(dest)return emit('hp_lp_click',{...data,destination:dest[1]});
    if(url.origin!==location.origin)return;
    const to=url.pathname.split('/').pop().replace(/\.html$/,'');
    if(!['index','company','business','partner','recruit','contact'].includes(to))return;
    data.destination=to;
    if(/^#[a-z0-9-]+$/.test(url.hash))data.anchor=url.hash.slice(1);
    if(to==='contact'){
      const kind=url.searchParams.get('category');
      if(categories.includes(kind))data.inquiry_category=kind;
      emit('hp_contact_click',data);
    }else emit('hp_navigation',data);
  },true);
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const item of entries)if(item.isIntersecting){
        emit('hp_section_view',{section_id:item.target.id});
        observer.unobserve(item.target);
      }
    },{rootMargin:'0px 0px -15% 0px'});
    document.querySelectorAll('main section[id],main #major-clients').forEach(el=>observer.observe(el));
  }
  if(page==='index'){
    let pending=false,level=0;
    const scroll=()=>{
      if(pending)return;
      pending=true;
      requestAnimationFrame(()=>{
        pending=false;
        const depth=100*(scrollY+innerHeight+1)/document.documentElement.scrollHeight;
        while(level<100&&depth>=level+25){level+=25;emit('hp_scroll',{percent_scrolled:level})}
        if(level===100)removeEventListener('scroll',scroll);
      });
    };
    addEventListener('scroll',scroll,{passive:true});
  }
  if(form){
    const data=()=>({inquiry_category:category()||'unset'});
    form.addEventListener('input',()=>emit('hp_form_start',data()),{once:true});
    form.addEventListener('invalid',e=>emit('hp_form_error',{...data(),field_id:e.target.id}),true);
    document.querySelector('#category').addEventListener('change',()=>emit('hp_category_select',data()));
    form.addEventListener('hp-review',()=>emit('hp_form_review',data()));
    if(inspect){
      const test=document.createElement('button');
      test.type='button';test.className='button';test.textContent='受付完了をテスト（送信なし）';
      let receipt;
      form.addEventListener('hp-review',()=>{receipt=crypto.randomUUID().replaceAll('-','')});
      test.onclick=()=>{complete(receipt,category());test.textContent='テスト済み（送信なし）'};
      document.querySelector('#review-dialog').append(test);
    }
  }
  if(inspect){
    const panel=document.createElement('details');
    panel.style.cssText='padding:16px;background:white;color:#162c45;overflow-wrap:anywhere';
    panel.innerHTML='<summary>計測テスト履歴（外部送信なし）</summary><pre style="white-space:pre-wrap"></pre>';
    panel.ontoggle=()=>{if(panel.open)panel.lastChild.textContent=records.slice().reverse().map(x=>JSON.stringify(x)).join('\n')};
    document.body.append(panel);
  }

  if (!document.querySelector('.tech-hero')) return;
  const destinations = new Map([
    ['#about','#purpose'], ['#service','#business'],
    ['#company','company.html#profile'], ['#major-clients','company.html#major-clients'],
    ['#contact-form','contact.html#contact-form'], ['#line-modal','contact.html#line-contact']
  ]);
  for (const n of ['01','02']) {
    for (const type of ['trigger','panel']) destinations.set('#service-'+type+'-'+n,'business.html#service-panel-'+n);
  }
  function followLegacyLink() {
    const target = destinations.get(location.hash);
    if (!target) return;
    if (target.startsWith('#')) document.querySelector(target)?.scrollIntoView({behavior:'instant'});
    else location.replace(target);
  }
  window.addEventListener('hashchange',followLegacyLink);
  followLegacyLink();
})();
