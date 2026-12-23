// Keep preview data separate from other sites sharing the GitHub Pages origin.
(() => {
  const key = location.hostname === 'flagk-co.jp' ? 'flagk_ad_attribution_v1' :
    'flagk_preview:' + new URL('.', location.href).pathname;
  const ids = ['gclid','gbraid','wbraid'];
  const tags = ['utm_source','utm_medium','utm_campaign'];
  const query = new URLSearchParams(location.search);
  const valid = value => typeof value === 'string' && /^[\w.~\-]{1,512}$/.test(value);
  const read = (storage, name) => {
    try { return JSON.parse(window[storage].getItem(name)); } catch { return null; }
  };
  const write = (storage, name, value) => {
    try { window[storage].setItem(name, JSON.stringify(value)); } catch {}
  };
  let ad = {};
  for (const storage of ['localStorage','sessionStorage']) {
    const saved = read(storage,key);
    const age = Date.now() - Date.parse(saved?.ad_landing_at);
    if (age >= -300000 && age <= 90*86400000 && ids.some(id => valid(saved[id])) &&
        (!ad.ad_landing_at || saved.ad_landing_at > ad.ad_landing_at)) ad = saved;
  }
  const incoming = ids.filter(id => valid(query.get(id)));
  const changed = incoming.length && ids.some(id => (query.get(id)||'') !== (ad[id]||''));
  if (changed) {
    ad = {ad_landing_at:new Date().toISOString(),ad_landing_page:location.pathname};
    for (const id of incoming) ad[id] = query.get(id);
    for (const storage of ['localStorage','sessionStorage']) write(storage,key,ad);
  }
  const campaign = key + ':utm';
  let utm = read('sessionStorage',campaign) || {};
  if (changed || tags.some(tag => query.has(tag))) {
    utm = Object.fromEntries(tags.map(tag => [tag,(query.get(tag)||'').slice(0,200)]));
    write('sessionStorage',campaign,utm);
  }
  const form = document.querySelector('form#contact-form[method="post"]');
  if (form && new URL(form.action).origin === location.origin) {
    for (const name of [...ids,'ad_landing_at','ad_landing_page',...tags]) {
      const field = document.createElement('input');
      field.type = 'hidden';
      field.name = name;
      field.value = (tags.includes(name) ? utm[name] : ad[name]) || '';
      form.append(field);
    }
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
