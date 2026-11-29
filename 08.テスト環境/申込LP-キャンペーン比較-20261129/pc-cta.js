(() => {
  'use strict';
  const form=document.getElementById('hero-cf-form');
  const panel=form?.closest('.hv2-form-panel');
  const title=document.getElementById('pc-form-title');
  if(!form||!panel||!title)return;
  const benefit=panel.querySelector('.pc-form-benefit');
  const caption=panel.querySelector('.old-hero-form-caption');
  const standard=title.hasAttribute('data-standard-copy');
  const originalTitle=title.innerHTML;
  const syncCopy=()=>{
    const value=form.querySelector('input[name="h_new_store"]:checked')?.value;
    if(value==='name_change')title.textContent='屋号・店舗名変更のご相談';
    else if(value==='no')title.textContent='ご利用中・手続き中のご相談';
    else if(standard)title.innerHTML=originalTitle;
    else title.textContent='キャンペーンで出店を申し込む';
    if(benefit)benefit.hidden=value!=='yes';
    caption.textContent=value==='yes'&&!standard?'送信後、担当者が適用条件をご案内します。':'送信後、担当者よりご連絡します。';
  };
  form.addEventListener('change',syncCopy);syncCopy();
  let observer;
  const observe=()=>{
    observer?.disconnect();
    const top=document.querySelector('.hd')?.getBoundingClientRect().height||79;
    const cookie=document.querySelector('.cookie-banner.cookie-show');
    const bottom=cookie?.getBoundingClientRect().height||0;
    observer=new IntersectionObserver(entries=>{
      document.body.classList.toggle('pc-form-in-view',entries[0].isIntersecting);
    },{rootMargin:`-${top}px 0px -${bottom}px 0px`,threshold:0});
    observer.observe(panel);
  };
  observe();window.addEventListener('resize',observe);
  const cookie=document.querySelector('.cookie-banner');
  if(cookie)new MutationObserver(observe).observe(cookie,{attributes:true,attributeFilter:['class']});
})();
