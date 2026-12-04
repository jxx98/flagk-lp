'use strict';
// Independent preview only: no delivery or external analytics.
(() => {
 const form=document.getElementById('partner-form');
 const phone=form.elements.namedItem('phone');
 const result=document.getElementById('preview-confirmation');
 const normalizePhone=()=>{phone.value=phone.value.normalize('NFKC').replace(/[\s()\-\u2010-\u2015\u2212\u30fc\ufe58\ufe63]/g,'');};
 phone.addEventListener('blur',normalizePhone);
 form.addEventListener('submit',event=>{event.preventDefault();normalizePhone();if(!form.reportValidity())return;result.textContent='テスト送信を確認しました。入力内容は送信されていません。';result.hidden=false;result.focus();});
 form.addEventListener('input',()=>{result.hidden=true;});
 const header=document.querySelector('.site-header');
 const setHeader=()=>document.documentElement.style.setProperty('--header-height',Math.ceil(header.getBoundingClientRect().height)+'px');
 setHeader();if('ResizeObserver'in window)new ResizeObserver(setHeader).observe(header);
 const sticky=document.querySelector('.mobile-cta');
 const contact=document.getElementById('contact');
 const footer=document.getElementById('company-info');
 const inline=[...document.querySelectorAll('main a.button[href="#contact"]')];
 let frame=0;
 const refresh=()=>{frame=0;const top=header.getBoundingClientRect().bottom;const bottom=window.visualViewport?window.visualViewport.offsetTop+window.visualViewport.height:innerHeight;const visible=el=>{const r=el.getBoundingClientRect();return r.bottom>top&&r.top<bottom;};const suppress=innerWidth>700||inline.some(visible)||visible(contact)||visible(footer)||form.contains(document.activeElement);sticky.classList.toggle('suppressed',suppress);sticky.setAttribute('aria-hidden',String(suppress));};
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(refresh);};
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('pageshow',schedule);addEventListener('focusin',schedule);addEventListener('focusout',schedule);window.visualViewport?.addEventListener('resize',schedule);refresh();
})();

// The amounts are always visible; only the decorative line animates once.
(() => {
 const figure=document.querySelector('.sales-growth');
 if(!figure || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){figure.classList.add('growth-visible');observer.disconnect();}},{threshold:.3});observer.observe(figure);}
})();
