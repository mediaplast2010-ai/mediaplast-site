document.querySelectorAll('[data-product]').forEach(a=>a.addEventListener('click',()=>{const t=document.querySelector('.req-form textarea');if(t){t.value=a.dataset.product+(t.value?'\n'+t.value:'');}}));
document.querySelectorAll('.req-form').forEach(f=>f.addEventListener('submit',ev=>{ev.preventDefault();const d=new FormData(f);const ua=f.dataset.lang==='ua';
const subj=(ua?'Запит ціни з сайту: ':'Quote request: ')+(d.get('name')||'');
const body=[(ua?"Ім'я: ":'Name: ')+d.get('name'),(ua?'Телефон: ':'Phone: ')+d.get('phone'),'E-mail: '+(d.get('email')||''),'',d.get('msg')||''].join('\n');
if(window.gtag)gtag('event','generate_lead');location.href='mailto:'+f.dataset.email+'?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(body);}));
document.querySelectorAll('a[href^="tel:"],a[href^="viber:"],a[href^="mailto:"]').forEach(a=>a.addEventListener('click',()=>{if(window.gtag)gtag('event','contact_click',{method:a.href.split(':')[0]});}));