/* Display-only adaptation. Existing validation, security, POST and analytics stay unchanged. */
(() => {
  'use strict';
  const mobile=document.getElementById('mobile-cf-form');
  const mobileSubmit=document.getElementById('mobile-submit-btn');
  const hero=document.getElementById('hero-cf-form');
  const title=document.getElementById('pc-form-title');
  const initialTitle=title ? [...title.childNodes].map(node=>node.cloneNode(true)) : [];
  const caption=hero?.closest('.hv2-form-panel')?.querySelector('.old-hero-form-caption');
  const syncMobile=()=>{if(mobileSubmit?.hidden)mobileSubmit.hidden=false;};
  if(mobile&&mobileSubmit){
    syncMobile();
    new MutationObserver(syncMobile).observe(mobileSubmit,{attributes:true,attributeFilter:['hidden']});
  }
  const syncHero=()=>{
    if(!hero||!title)return;
    const value=hero.querySelector('input[name="h_new_store"]:checked')?.value;
    if(value==='name_change')title.textContent='屋号・店舗名変更のご相談';
    else if(value==='no')title.textContent='ご利用中・手続き中のご相談';
    else title.replaceChildren(...initialTitle.map(node=>node.cloneNode(true)));
    if(caption)caption.textContent='送信後、担当者よりご連絡します。';
  };
  hero?.addEventListener('change',syncHero);syncHero();
})();
