// Shared navigation: preserve the hamburger bars on every page.
const menu=document.querySelector('.menu-hamburger');
const nav=document.querySelector('#site-nav');
function setMenu(open){if(!menu||!nav)return;menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');nav.classList.toggle('open',open);}
menu?.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav?.addEventListener('click',event=>{if(event.target.closest('a'))setMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){setMenu(false);menu?.focus();}});
window.matchMedia('(min-width: 851px)').addEventListener('change',e=>{if(e.matches)setMenu(false);});
const form=document.querySelector('#contact-form');
if(form){
 const categories={recruit:'採用について',partner:'パートナー・代理店のご相談',alliance:'事業提携・商材のご相談'};
 const category=categories[new URLSearchParams(location.search).get('category')];
 if(category)form.elements.category.value=category;
 const company = form.elements.company;
 const status = document.querySelector('#company-status');
 const companyHelp = document.querySelector('#company-help');
 const messageHelp = document.querySelector('#message-help');
 const hints = new Map([
  [categories.recruit, '興味のある仕事や、勤務条件・応募方法についてのご質問をご記入ください。'],
  [categories.partner, 'ご希望の協業方法や、取り扱いたい商材についてご記入ください。'],
  [categories.alliance, '商材の特徴や、開拓したい市場についてご記入ください。']
 ]);
 function updateFields() {
  const value = form.elements.category.value;
  form.elements.inquiry_type.value=value;
  const hiring = value === categories.recruit;
  company.required = !hiring;
  status.textContent = hiring ? '任意' : '必須';
  companyHelp.textContent = hiring ? '採用についてのご相談は、会社名を空欄にできます。' : '個人の方は「個人」とご入力ください。';
  messageHelp.textContent = hints.get(value) || 'ご相談の内容をご記入ください。';
 }
 form.elements.category.addEventListener('change', updateFields);
 window.addEventListener('pageshow', updateFields);
 updateFields();
 const dialog=document.querySelector('#review-dialog');
 const review=document.querySelector('#review-values');
 form.addEventListener('submit',e=>{
  e.preventDefault();
  if(!form.reportValidity())return;
  review.replaceChildren();
  for(const [name,label] of [['category','お問い合わせ種別'],['company','会社名'],['name','お名前'],['tel','電話番号'],['email','メールアドレス'],['message','お問い合わせ内容']]){
   if(name==='company' && !company.required && !company.value.trim()) continue;
   const dt=document.createElement('dt');dt.textContent=label;
   const dd=document.createElement('dd');dd.textContent=form.elements[name].value;
   review.append(dt,dd);
  }
  dialog.showModal();
  form.dispatchEvent(new Event('hp-review'));
 });
 document.querySelector('#close-review').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{review.replaceChildren();document.querySelector('#review-button').focus();});
}

