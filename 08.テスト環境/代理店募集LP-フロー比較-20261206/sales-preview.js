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
// Mobile page navigation: Escape, backdrop and section links all close the drawer.
(() => {
 const toggle=document.querySelector('.mobile-menu-toggle');
 const menu=document.getElementById('mobile-menu');
 if(!toggle||!menu)return;
 const main=document.querySelector('main');
 const footer=document.querySelector('footer');
 let lockedScrollY=0;
 const lockPage=()=>{
  lockedScrollY=window.scrollY;
  document.documentElement.classList.add('menu-scroll-locked');
  document.body.style.top=`-${lockedScrollY}px`;
  document.body.classList.add('menu-open');
 };
 const unlockPage=()=>{
  document.body.classList.remove('menu-open');
  document.body.style.removeProperty('top');
  const root=document.documentElement;
  const previousBehavior=root.style.scrollBehavior;
  root.style.scrollBehavior='auto';
  root.classList.remove('menu-scroll-locked');
  window.scrollTo(0,lockedScrollY);
  root.style.scrollBehavior=previousBehavior;
 };
 const close=(restore=true)=>{
  menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','メニューを開く');unlockPage();
  if(main)main.inert=false;if(footer)footer.inert=false;
  if(restore)toggle.focus({preventScroll:true});
 };
 toggle.addEventListener('click',()=>{
  if(!menu.hidden){close();return;}
  menu.hidden=false;toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','メニューを閉じる');lockPage();
  if(main)main.inert=true;if(footer)footer.inert=true;
  menu.querySelector('nav a')?.focus({preventScroll:true});
 });
 menu.querySelector('.menu-backdrop').addEventListener('click',()=>close());
 menu.querySelectorAll('nav a').forEach(link=>link.addEventListener('click',()=>close(false)));
 document.querySelector('.header-cta')?.addEventListener('click',()=>{if(!menu.hidden)close(false);});
 document.addEventListener('keydown',event=>{
  if(menu.hidden)return;
  if(event.key==='Escape'){event.preventDefault();close();return;}
  if(event.key==='Tab'){
   const focusable=[document.querySelector('.header-cta'),toggle,...menu.querySelectorAll('nav a')].filter(Boolean);
   const first=focusable[0],last=focusable[focusable.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
 });
 addEventListener('resize',()=>{if(innerWidth>=1200&&!menu.hidden)close(false);});
})();

// Carry the clicked CTA's topic into the message while keeping the visitor's own text.
(() => {
 const message=document.querySelector('#partner-form textarea[name="message"]');
 if(!message)return;
 let lastAutofill=null;
 document.addEventListener('click',event=>{
  const link=event.target instanceof Element?event.target.closest('a[data-consultation][href="#contact"]'):null;
  if(!link)return;
  if(message.value.trim()!==''&&message.value!==lastAutofill)return;
  message.value=link.dataset.consultation;
  lastAutofill=message.value;
  message.dispatchEvent(new Event('input',{bubbles:true}));
 });
})();

// Keep native details semantics while animating both opening and closing.
(() => {
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 document.querySelectorAll('.faq-list details,.office-details').forEach(details=>{
  const summary=details.querySelector(':scope > summary');
  if(!summary)return;
  let animation=null;
  let expanded=details.open;
  summary.addEventListener('click',event=>{
   event.preventDefault();
   const from=details.getBoundingClientRect().height;
   expanded=!expanded;
   if(animation){animation.onfinish=null;animation.cancel();animation=null;}
   if(reducedMotion.matches||!details.animate){details.open=expanded;details.style.removeProperty('overflow');return;}
   details.open=true;
   const border=parseFloat(getComputedStyle(details).borderTopWidth)+parseFloat(getComputedStyle(details).borderBottomWidth);
   const to=expanded?details.getBoundingClientRect().height:summary.getBoundingClientRect().height+border;
   details.style.overflow='hidden';
   animation=details.animate([{height:from+'px'},{height:to+'px'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'});
   animation.onfinish=()=>{
    details.open=expanded;
    details.style.removeProperty('overflow');
    animation=null;
   };
  });
 });
})();
