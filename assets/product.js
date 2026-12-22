(function(){
const fmt=n=>Math.round(n).toLocaleString('uk-UA').replace(/\u00a0/g,' ');
const conf=document.querySelector('form.conf'); if(!conf) return;
const P=JSON.parse(conf.dataset.pricing), show=conf.dataset.showprice==='1', lang=document.documentElement.lang;
const T=lang==='uk'?{single:'Одинарні',l15:'Півторачка',double:'Подвійні',L:'ліві',R:'праві',yes:'так',no:'ні'}:{single:'Single',l15:'One-and-a-half',double:'Double',L:'left',R:'right',yes:'yes',no:'no'};
function val(n){const el=conf.elements[n]; if(!el) return ''; if(el instanceof RadioNodeList) return el.value; if(el.type==='checkbox') return el.checked; return el.value;}
function txt(n){const el=conf.elements[n]; return el&&el.selectedOptions?el.selectedOptions[0].text:'';}
let last={};
function calc(){
  let w=+val('w')||0,h=+val('h')||0,q=Math.max(1,+val('qty')||1);
  const ww=Math.min(Math.max(w,P.wmin),P.wmax), hh=Math.min(Math.max(h,P.hmin),P.hmax);
  let leaves='single',k=1;
  if(ww>P.leaf15_max){leaves='double';k*=1+P.leaf2;}
  else if(ww>P.single_max){leaves='l15';k*=1+P.leaf15;}
  else{for(const [lim,pct] of P.width){if(ww<=lim){k*=1+pct;break;}}}
  if(hh>P.height_max)k*=1+P.height_extra;
  k*=1+(P.glass[val('glass')]||0);
  const unit=P.base*k, cas=(P.casing[val('casing')]||0);
  const totNet=(unit+cas)*q, totGross=totNet*(1+P.vat);
  conf.elements.leaves.value=T[leaves];
  const o=s=>conf.querySelector('[data-o="'+s+'"]');
  if(show){o('unit_net').textContent=fmt(unit);o('unit_gross').textContent=fmt(unit*(1+P.vat));o('cas_net').textContent=fmt(cas*q);
    o('cas_row').style.display=cas?'':'none';o('qty').textContent=q;o('tot_net').textContent=fmt(totNet);o('tot_gross').textContent=fmt(totGross);}
  conf.elements.w.classList.toggle('bad',w<P.wmin||w>P.wmax);conf.elements.h.classList.toggle('bad',h<P.hmin||h>P.hmax);
  const opts=['o_vent','o_kick','o_closer'].filter(n=>val(n)).map(n=>conf.elements[n].parentNode.textContent.trim());
  const L=lang==='uk';
  last=[ (L?'Модель: ':'Model: ')+document.querySelector('h1').textContent,
   (L?'Розмір (Ш×В): ':'Size (W×H): ')+w+' × '+h+(L?' мм':' mm'),
   (L?'Тип: ':'Type: ')+T[leaves]+', '+(L?'відкривання ':'opening ')+T[val('open')],
   (L?'Скло: ':'Glazing: ')+txt('glass'), (L?'Лиштва: ':'Architrave: ')+txt('casing'),
   (L?'Фурнітура: замок — ':'Hardware: lock — ')+txt('lock')+(L?'; ручка — ':'; handle — ')+txt('handle')+(L?'; поріг — ':'; threshold — ')+T[val('thr')==='1'?'yes':'no'],
   opts.length?((L?'Додатково: ':'Extras: ')+opts.join(', ')):'',
   (L?'Кількість: ':'Quantity: ')+q+(L?' шт.':' pcs'),
   show?('Орієнтовна вартість: '+fmt(totNet)+' грн без ПДВ / '+fmt(totGross)+' грн з ПДВ'):'' ].filter(Boolean).join('\n');
  renderPreview();
}
conf.addEventListener('input',calc);conf.addEventListener('change',calc);
// tabs
const tabs=[...document.querySelectorAll('.tabs [data-tab]')],panes=[...document.querySelectorAll('.pane')];
function openTab(i){tabs.forEach((b,k)=>b.classList.toggle('on',k==i));panes.forEach((p,k)=>p.classList.toggle('on',k==i));}
tabs.forEach(b=>b.addEventListener('click',()=>openTab(b.dataset.tab)));
document.querySelectorAll('a[data-tab]').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();openTab(a.dataset.tab);document.querySelector('.ptabs').scrollIntoView({behavior:'smooth'});}));
// order
const of=document.querySelector('form.order');
function msg(){const d=Object.fromEntries(new FormData(of));const L=lang==='uk';
  const c=[(L?"Ім'я: ":'Name: ')+(d.name||''),(L?'Телефон: ':'Phone: ')+(d.phone||''),d.email?'E-mail: '+d.email:null,d.city?((L?'Місто: ':'Delivery: ')+d.city):null,d.msg?((L?'Коментар: ':'Comments: ')+d.msg):null].filter(Boolean);
  return [of.dataset.subj,'',last,'',...c,'',location.href].join('\n');}
function renderPreview(){if(of)of.querySelector('.preview').textContent=msg();}
of.addEventListener('input',renderPreview);
of.querySelectorAll('[data-via]').forEach(b=>b.addEventListener('click',async()=>{
  const d=Object.fromEntries(new FormData(of));const via=b.dataset.via;
  if(via!=='copy'&&(!d.name||!d.phone)){alert(of.dataset.need);return;}
  const m=msg(),enc=encodeURIComponent(m),ph=of.dataset.phone;
  try{await navigator.clipboard.writeText(m);}catch(e){}
  if(window.gtag)gtag('event','generate_lead',{method:via});
  if(via==='copy'){b.textContent=of.dataset.copied;return;}
  const u={viber:'viber://chat?number=%2B'+ph+'&draft='+enc, telegram:'https://t.me/share/url?url='+encodeURIComponent(location.href)+'&text='+enc,
    whatsapp:'https://wa.me/'+ph+'?text='+enc, email:'mailto:'+of.dataset.email+'?subject='+encodeURIComponent(of.dataset.subj)+'&body='+enc}[via];
  if(via==='email'||via==='viber')location.href=u;else window.open(u,'_blank','noopener');
}));
calc();
})();