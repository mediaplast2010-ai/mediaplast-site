(function(){
const fmt=n=>Math.round(n).toLocaleString('uk-UA').replace(/\u00a0/g,' ');
const conf=document.querySelector('form.conf[data-pricing]'); if(!conf) return;
const P=JSON.parse(conf.dataset.pricing), cur=conf.dataset.cur, lang=document.documentElement.lang;
const T=lang==='uk'?{single:'Одинарні',l15:'Півторачка',double:'Подвійні',L:'ліві',R:'праві',yes:'так',no:'ні',white:'біла',ss:'нержавійка'}:{single:'Single',l15:'One-and-a-half',double:'Double',L:'left',R:'right',yes:'yes',no:'no',white:'white',ss:'stainless'};
const fmt2=n=>cur==='eur'?(Math.round(n*100)/100).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}):fmt(n);
function val(n){const el=conf.elements[n]; if(!el) return ''; if(el instanceof RadioNodeList) return el.value; if(el.type==='checkbox') return el.checked; return el.value;}
function txt(n){const el=conf.elements[n]; return el&&el.selectedOptions?el.selectedOptions[0].text:'';}
let last='', row={};
fetch(new URL('rate.json',document.querySelector('link[href*="assets/style.css"]').href),{cache:'no-store'}).then(r=>r.json()).then(j=>{const rr=j&&(j.eur_rate||j.eur_sale);if(rr>20){P.rate=rr;P.rate_date=j.date||'';calc();}}).catch(()=>{});
function flipMain(){const im=document.querySelector('.prod-img>img');if(im)im.classList.toggle('flip',val('open')==='L');}
conf.addEventListener('change',flipMain);conf.addEventListener('input',flipMain);
function calc(){
  flipMain();
  let w=+val('w')||0,h=+val('h')||0,q=Math.max(1,Math.round(+val('qty')||1));
  let base=P.base_eur;
  if(P.variants){const v=P.variants[val('variant')];let gv=val('glass');
    conf.querySelectorAll('input[name="glass"]').forEach(r=>{if(r.value!=='none')r.disabled=!v[1];});
    if(gv!=='none'&&!v[1]){const n=conf.querySelector('input[name="glass"][value="none"]');if(n)n.checked=true;gv='none';}
    base=(gv!=='none'?v[1]:v[0])+(P.color_eur?.[val('color')]||0);}
  const ww=Math.min(Math.max(w,P.wmin),P.wmax), hh=Math.min(Math.max(h,P.hmin),P.hmax);
  let leaves='single',k=1;
  if(ww>P.leaf15_max){leaves='double';k*=1+P.leaf2;}
  else if(ww>P.single_max){leaves='l15';k*=1+P.leaf15;}
  else{for(const [lim,pct] of P.width){if(ww<=lim){k*=1+pct;break;}}}
  if(hh>P.height_max)k*=1+P.height_extra;
  k*=1+(P.glass[val('glass')]||0);
  const conv=cur==='eur'?1:P.rate;
  const unit=Math.round(base*k*conv*100)/100, cas=Math.round((P.casing_eur[val('casing')]||0)*conv*100)/100;
  const lf={single:1,l15:1.5,double:2}[leaves];
  const ext=Math.round(Object.entries(P.extras_eur).reduce((s,[n,v])=>s+(val(n)?v:0),0)*lf*conv*100)/100;
  const totNet=(unit+cas+ext)*q, totGross=totNet*(1+P.vat);
  conf.elements.leaves.value=T[leaves];
  if(P.variants){const lr=conf.querySelector('input[name="leafp"][value="'+leaves+'"]');if(lr)lr.checked=true;}
  const o=s=>conf.querySelector('[data-o="'+s+'"]'), set=(s,v)=>{const x=o(s);if(x)x.textContent=v;};
  set('unit_net',fmt2(unit));set('unit_gross',fmt2(unit*(1+P.vat)));set('cas_net',fmt2(cas*q));set('ext_net',fmt2(ext*q));set('qty',q);set('tot_net',fmt2(totNet));set('tot_gross',fmt2(totGross));
  set('rate',P.rate.toFixed(2));set('rate_date',P.rate_date?('('+P.rate_date+')'):'');
  o('cas_row').style.display=cas?'':'none';o('ext_row').style.display=ext?'':'none';
  conf.elements.w.classList.toggle('bad',w<P.wmin||w>P.wmax);conf.elements.h.classList.toggle('bad',h<P.hmin||h>P.hmax);
  const opts=['o_vent','o_kick','o_closer'].filter(n=>val(n)).map(n=>conf.elements[n].parentNode.textContent.trim().replace(/\s*\(+[^)]*\)/,''));
  const extras=[val('casing')!=='0'?((lang==='uk'?'лиштва ':'architrave ')+txt('casing')):'',...opts].filter(Boolean).join(', ');
  row={model:conf.dataset.model+(P.variants?' '+val('variant'):'')+' ('+T[leaves]+')',glass:val('glass')==='none'?(lang==='uk'?'без скла':'solid'):((P.glass_names&&P.glass_names[val('glass')])||txt('glass').replace(/^(Зі склом |Glazed |Скло|Вузьке скло|Glass|Narrow glass) /,'')),
       w:w,h:h,open:T[val('open')],thr:T[val('thr')==='1'?'yes':'no'],color:(P.color_names&&P.color_names[val('color')])||(lang==='uk'?'білий':'white'),handle:lang==='uk'?'ручка':'handle',hcolor:T[val('handle')],
       lock:val('lock')==='wc'?'WC':'PZ',extras:extras,qty:q,unit:unit+cas+ext,sum:(unit+cas+ext)*q};
}
conf.addEventListener('input',calc);conf.addEventListener('change',calc);
conf.querySelectorAll('input[name="leafp"]').forEach(r=>r.addEventListener('change',()=>{conf.elements.w.value=Math.max(+r.dataset.w,P.wmin);calc();}));
conf.querySelector('[data-add]').addEventListener('click',ev=>{calc();if(window.mpAddToBlank)window.mpAddToBlank(Object.assign({},row));
  const b=ev.currentTarget,t0=b.textContent;b.textContent=lang==='uk'?'✓ Додано до бланку':'✓ Added to order form';setTimeout(()=>b.textContent=t0,1800);
  document.querySelectorAll('.tabs [data-tab]')[4].click();document.querySelector('.ptabs').scrollIntoView({behavior:'smooth'});});
// tabs
const tabs=[...document.querySelectorAll('.tabs [data-tab]')],panes=[...document.querySelectorAll('.pane')];
function openTab(i){tabs.forEach((b,k)=>b.classList.toggle('on',k==i));panes.forEach((p,k)=>p.classList.toggle('on',k==i));}
tabs.forEach(b=>b.addEventListener('click',()=>openTab(b.dataset.tab)));
document.querySelectorAll('a[data-tab]').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();openTab(a.dataset.tab);document.querySelector('.ptabs').scrollIntoView({behavior:'smooth'});}));
calc();
})();

document.querySelectorAll('a.lb').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();
 const all=[...a.parentNode.querySelectorAll('a.lb')];let i=all.indexOf(a);
 const o=document.createElement('div');o.className='lbx';o.innerHTML='<button class="x" aria-label="close">✕</button><button class="p">‹</button><img><button class="n">›</button>';
 const im=o.querySelector('img'),show=()=>im.src=all[i].href;show();document.body.appendChild(o);
 const close=()=>{o.remove();document.removeEventListener('keydown',kd)};
 const kd=e=>{if(e.key==='Escape')close();if(e.key==='ArrowRight'){i=(i+1)%all.length;show();}if(e.key==='ArrowLeft'){i=(i-1+all.length)%all.length;show();}};
 document.addEventListener('keydown',kd);
 o.onclick=e=>{if(e.target===o||e.target.classList.contains('x'))close();};
 o.querySelector('.n').onclick=e=>{e.stopPropagation();i=(i+1)%all.length;show();};
 o.querySelector('.p').onclick=e=>{e.stopPropagation();i=(i-1+all.length)%all.length;show();};
}));

document.querySelectorAll('.carousel').forEach(c=>{
 const track=c.querySelector('.c-track'), slides=[...c.querySelectorAll('.c-slide')];
 if(!track||slides.length<2) return;
 const dots=c.querySelector('.c-dots'), prev=c.querySelector('.c-prev'), next=c.querySelector('.c-next');
 const autoplay=parseInt(c.dataset.autoplay||'0',10), perSlide=parseInt(c.dataset.perSlide||'4',10);
 let idx=0, timer=null, paused=false;
 slides.forEach((_,i)=>{const d=document.createElement('button');d.className='c-dot'+(i===0?' active':'');d.dataset.slide=i;dots.appendChild(d);});
 const dotBtns=[...dots.querySelectorAll('.c-dot')];
 function go(i){idx=(i+slides.length)%slides.length;track.style.transform=`translateX(-${idx*100}%)`;dotBtns.forEach((d,k)=>d.classList.toggle('active',k===idx));}
 function nextSlide(){go(idx+1);}
 function start(){if(autoplay>0){timer=setInterval(nextSlide,autoplay);}}
 function stop(){if(timer){clearInterval(timer);timer=null;}}
 c.addEventListener('mouseenter',()=>{paused=true;stop();});
 c.addEventListener('mouseleave',()=>{paused=false;start();});
 c.addEventListener('touchstart',()=>{paused=true;stop();},{passive:true});
 c.addEventListener('touchend',()=>{paused=false;start();});
 prev.addEventListener('click',()=>{go(idx-1);stop();start();});
 next.addEventListener('click',()=>{go(idx+1);stop();start();});
 dots.addEventListener('click',e=>{const d=e.target.closest('.c-dot');if(d){go(+d.dataset.slide);stop();start();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(!paused)start();});
 start();
});
function ytReset(y){y.classList.remove('on');y.innerHTML=y.dataset.html;}
function ytPlay(y){if(y.classList.contains('on'))return;y.dataset.html=y.innerHTML;y.classList.add('on');
 y.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+y.dataset.yt+'?autoplay=1&rel=0" title="video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
 if(window.gtag)gtag('event','video_play');}
document.querySelectorAll('.yt').forEach(y=>{y.addEventListener('click',()=>ytPlay(y));y.addEventListener('keydown',e=>{if(e.key==='Enter')ytPlay(y);});});
document.querySelectorAll('[data-dlg]').forEach(b=>b.addEventListener('click',()=>{const d=document.getElementById('dlg-'+b.dataset.dlg);if(d&&d.showModal){d.showModal();if(window.gtag)gtag('event','howto_'+b.dataset.dlg);}}));
document.querySelectorAll('dialog.hdlg').forEach(d=>{d.querySelector('.hx').onclick=()=>d.close();d.addEventListener('click',ev=>{if(ev.target===d)d.close();});
  d.addEventListener('close',()=>d.querySelectorAll('.yt.on').forEach(ytReset));});
document.querySelectorAll('.lr-svg').forEach(s=>{
 const f=s.closest('.howto')?document.querySelector('form.conf'):null;
 const show=k=>{s.classList.toggle('zoom',k!==null);s.querySelectorAll('.z').forEach(z=>z.classList.toggle('on',z.dataset.k===k));};
 if(f){const upd=()=>{s.dataset.sel=f.elements.open.value;};f.addEventListener('change',upd);upd();}
 const pick=q=>{show(q.dataset.k);if(!f)return;[...f.elements.open].forEach(r=>r.checked=r.value===q.dataset.side);f.dispatchEvent(new Event('change',{bubbles:true}));};
 s.querySelectorAll('.q').forEach(q=>{
  q.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse')show(q.dataset.k);});
  q.addEventListener('focus',()=>{if(q.matches(':focus-visible'))show(q.dataset.k);});
  q.addEventListener('blur',()=>show(null));
  q.addEventListener('click',()=>pick(q));
  q.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();pick(q);}});});
 s.addEventListener('pointerleave',ev=>{if(ev.pointerType==='mouse')show(null);});
 document.addEventListener('click',ev=>{if(!s.contains(ev.target))show(null);});
});
(function(){
const F=document.querySelector('form.pconf'); if(!F) return;
const D=JSON.parse(F.dataset.panel), cur=F.dataset.cur, lang=F.dataset.lang; if(!D||!D.models||!cur) return;
const fmt=n=>Math.round(n).toLocaleString('uk-UA').replace(/\u00a0/g,' ');
function val(n){const el=F.elements[n]; if(!el) return ''; if(el instanceof RadioNodeList) return el.value; if(el.type==='checkbox') return el.checked; return el.value;}
function setText(s,v){const x=F.querySelector('[data-o="'+s+'"]'); if(x)x.textContent=v;}
let rate=0, row={};
fetch(new URL('rate.json',document.querySelector('link[href*="assets/style.css"]').href),{cache:'no-store'}).then(r=>r.json()).then(j=>{rate=j.eur_rate||j.eur_sale||48;setText('prate',Number(rate).toFixed(2));calc();}).catch(()=>{rate=48;calc();});
function calc(){
  const code=val('pmodel'), cat=val('pthick'); let p=D.models[code]||{}, base=p.std;
  const thick=val('pthick'); const th=thick==='other'?+val('pthick_other')||0:+thick;
  let k=1; if(th>=36) k=1.10;
  if(base==null){setText('pu_net','—');setText('pu_gross','—');setText('ptot','—');return;}
  let price=base*k;
  const colour=val('pcolor'), variant=val('pvar');
  if(colour!=='white'){
    if(D.colors && D.colors.length){
      const solid=(colour==='white');
      // colour surcharge: with glass (vitrage) +110/+160; solid flat 200/250 (see table below)
    }
    // colour pricing per price list: glazed: +110 (1 side) / +160 (2 sides)
    price += (variant==='one'?110:160)*k;
  } else if(variant==='one'){ price -= 50*k; }
  if(val('parm')) price+=100*k;
  if(D.gold && val('pgold')) price+=60*k;
  const qty=Math.max(1,Math.round(+val('pqty')||1));
  const conv=cur==='eur'?1:rate;
  const unit=Math.round(price*conv*100)/100, tot=unit*qty;
  setText('pu_net',cur==='eur'?unit.toFixed(2):fmt(unit));
  const x=F.querySelector('[data-o="pu_gross"]'); if(x) x.textContent=cur==='eur'?(unit*1.2).toFixed(2):fmt(unit*1.2);
  setText('ptot',cur==='eur'?tot.toFixed(2):fmt(tot));
  const g=val('pglass'); const gl=(g==='ton')?'тоноване':({'laguna':'лагуна','kora':'кора дуба','delta':'дельта','granit':'граніт','dali':'далі'}[g]||g);
  row={model:code, glass:gl, w:val('pw'), l:val('pl'), color:{white:'білий',oak:'золотий дуб',mahagon:'махагон',gorih:'горіх',vyshnia:'темна вишня'}[colour]||colour,
       thick:(thick==='other'?(val('pthick_other')||'інша'):thick), price:unit, qty:qty, sum:tot,
       variant:(variant==='one'?'1 стор.':'2 стор.')};
}
F.addEventListener('change',calc); F.addEventListener('input',calc);
F.addEventListener('change',setColorPhoto);
F.querySelectorAll('input[name="pthick"]').forEach(r=>r.addEventListener('change',()=>{F.elements.pthick_other.style.display=r.value==='other'?'':'none';calc();}));
F.querySelectorAll('input[name="pleaf"]').forEach(r=>r.addEventListener('change',()=>{
  const pick=r.value==='half'?(D.half[0]||''):Object.keys(D.models).find(c=>!D.half.includes(c));
  if(pick){const box=F.querySelector('input[name="pmodel"][value="'+pick+'"]'); if(box) box.checked=true;} calc();
}));
function setMain(code){
  const f=(D.cp||{})[code]; const a=document.querySelector('.prod .prod-img a.pmain'); if(!f||!a) return;
  const u=(D.pre||'')+f+'.webp'; a.setAttribute('href',u); const im=a.querySelector('img'); if(im){im.src=u;}
}
function setColorPhoto(){
  const a=document.querySelector('.prod .prod-img a.pmain'); if(!a||!D.ib) return;
  const im=a.querySelector('img'); if(!im) return;
  const base=(D.pre||'')+D.ib+'.webp', c=val('pcolor')||'white';
  const u=(c==='white')?base:(D.pre||'')+D.ib+'-'+c+'.webp';
  im.onerror=()=>{im.onerror=null;im.src=base;a.setAttribute('href',base);};
  im.src=u; a.setAttribute('href',u);
}
function applyLimits(){
  const code=val('pmodel'); const mm=(D.mins&&D.mins[code])||D.min||[0,0]; const mx=(D.maxs&&D.maxs[code])||D.max||[880,2050];
  const w=F.elements.pw, l=F.elements.pl; if(!w||!l) return;
  w.min=mm[0]; l.min=mm[1]; w.max=mx[0]; l.max=mx[1];
  if(+w.value<mm[0]) w.value=mm[0]; if(+w.value>mx[0]) w.value=mx[0];
  if(+l.value<mm[1]) l.value=mm[1]; if(+l.value>mx[1]) l.value=mx[1];
}
F.querySelectorAll('input[name="pmodel"]').forEach(r=>r.addEventListener('change',()=>{
  const lf=D.half.includes(r.value)?'half':'single'; const lb=F.querySelector('input[name="pleaf"][value="'+lf+'"]'); if(lb) lb.checked=true; setMain(r.value); applyLimits(); calc();
}));
F.querySelectorAll('input[name="pleaf"]').forEach(r=>r.addEventListener('change',applyLimits));
F.querySelector('[data-padd]').addEventListener('click',ev=>{calc();
  if(window.mpAddPanel){window.mpAddPanel(Object.assign({},row));}
  const b=ev.currentTarget, t0=b.textContent; b.textContent=F.dataset.lang==='ua'?'✓ Додано в бланк':'✓ Added';
  setTimeout(()=>b.textContent=t0,1600);
  document.querySelector('.ptabs').scrollIntoView({behavior:'smooth'});
  document.querySelectorAll('.ptabs .tabs [data-ptab]')[5].click();});
// tabs
const tabs=[...document.querySelectorAll('.ptabs .tabs [data-ptab]')], panes=[...document.querySelectorAll('.ptabs .pane')];
function openTab(i){tabs.forEach((b,k)=>b.classList.toggle('on',k==i));panes.forEach((p,k)=>p.classList.toggle('on',k==i));}
tabs.forEach(b=>b.addEventListener('click',()=>openTab(+b.dataset.ptab)));
document.querySelectorAll('a[data-ptab]').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();openTab(+a.dataset.ptab);document.querySelector('.ptabs').scrollIntoView({behavior:'smooth'});}));
document.querySelectorAll('a[data-smooth]').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();const el=document.querySelector(a.dataset.smooth);if(el)el.scrollIntoView({behavior:'smooth'});}));
setMain(val('pmodel'));
setColorPhoto();
applyLimits();
calc();
})();

(function(){
const W=document.querySelector('.pblank-wrap'); if(!W) return;
const L=W.dataset.lang==='ua';
const KEY='mp_panel_blank_v1', KC='mp_panel_cust_v1';
const load=k=>{try{return JSON.parse(localStorage.getItem(k))||null}catch(e){return null}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>(Math.round(n*100)/100).toLocaleString('uk-UA',{maximumFractionDigits:2}).replace(/\u00a0/g,' ');
let rows=load(KEY)||[], cust=load(KC)||{};
const T=L?{title:'ДОГОВІР-ЗАМОВЛЕННЯ №',on:'на виготовлення сендвіч-панелей дверних',annex:'Додаток 1',naryad:'Наряд №',decl:'Номер декларації',
 name:'Повна назва',addr:'Точна адреса:',city:'місто',obl:'обл.',vul:'вул.',tel:'Телефони: код',work:'роб.',fax:'факс',mob:'моб.',src:'Джерело інформації',
 cols:['№','МОДЕЛЬ','СКЛО / ВІТРАЖ (1 стор./2 стор.)','РОЗМІРИ ширина','довжина','КОЛІР (1 стор./2 стор.)','Товщина 24,32,42,44мм','ЦІНА'],
 sum:'Сума замовлення',pay:'Дата проплати',ready:'Дата здачі',date:'Дата',cust:'Замовник',mp:'М.П.',pib:'Прізвище, ім\'я та по батькові',
 saddr:'Та адреса особи, що одержуватиме багаж',smob:'Телефон мобільний',del:'✕',empty:'Бланк порожній — оберіть модель у конфігураторі та натисніть «Додати в бланк замовлення».'}
 :{title:'ORDER AGREEMENT №',on:'for manufacturing of door sandwich panels',annex:'Annex 1',naryad:'Work order №',decl:'Declaration number',
 name:'Full name',addr:'Exact address:',city:'city',obl:'region',vul:'street',tel:'Phones: code',work:'work',fax:'fax',mob:'mobile',src:'Source of information',
 cols:['№','MODEL','GLASS / VITRAGE (1 side/2 sides)','SIZES width','length','COLOUR (1 side/2 sides)','Thickness 24,32,42,44mm','PRICE'],
 sum:'Order total',pay:'Payment date',ready:'Ready date',date:'Date',cust:'Customer',mp:'Stamp',pib:'Full name',
 saddr:'Address of the receiver',smob:'Mobile phone',del:'✕',empty:'The form is empty — choose a model in the configurator and press “Add to order form”.'};
function field(k,lbl,w){return `<label class="pbf ${w}"><span>${esc(lbl)}:</span><input data-c="${k}" value="${esc(cust[k]||'')}"></label>`;}
function render(){
  let body='';
  rows.forEach((r,i)=>{
    body+=`<tr><td>${i+1}</td>
    <td><input data-i="${i}" data-f="model" value="${esc(r.model||'')}"></td>
    <td><input data-i="${i}" data-f="glass" value="${esc(r.glass||'')}"></td>
    <td><input data-i="${i}" data-f="w" value="${esc(r.w||'')}"></td>
    <td><input data-i="${i}" data-f="l" value="${esc(r.l||'')}"></td>
    <td><input data-i="${i}" data-f="color" value="${esc(r.color||'')}"></td>
    <td><input data-i="${i}" data-f="thick" value="${esc(r.thick||'')}"></td>
    <td><input data-i="${i}" data-f="price" value="${r.price!=null?fmt(r.price):''}"><button type="button" class="rm noprint" data-rm="${i}">${T.del}</button></td></tr>`;
  });
  for(let k=rows.length;k<10;k++) body+=`<tr class="er"><td>${k+1}</td>${'<td></td>'.repeat(7)}</tr>`;
  const tot=rows.reduce((s,r)=>s+(+r.price||0)*(+r.qty||1),0);
  W.querySelector('#pblank').innerHTML=`<img class="pbh" src="${'../'.repeat(L?2:3)}assets/img/blank-header.png" alt="">
  <div class="pbt">${esc(T.title)} <input style="width:80px"> <span style="float:right;font-size:12px">${esc(T.annex)}</span></div>
  <div style="text-align:center;margin:-4px 0 8px">${esc(T.on)}</div>
  <div class="pbr">${field('naryad',T.naryad,'')}${field('decl',T.decl,'')}</div>
  <div class="pbr">${field('name',T.name,'w60')}</div>
  <div class="pbr"><span class="pbf"><span>${esc(T.addr)}</span></span>${field('city',T.city,'')}${field('obl',T.obl,'')}${field('vul',T.vul,'w40')}</div>
  <div class="pbr">${field('tel',T.tel,'')}${field('work',T.work,'')}${field('fax',T.fax,'')}${field('mob',T.mob,'')}</div>
  <div class="pbr">${field('src',T.src,'w60')}</div>
  <table class="pbtab"><thead><tr>${T.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>
  ${rows.length?'':'<p class="empty noprint">'+esc(T.empty)+'</p>'}
  <div class="pbr"><span class="pbf w60"><span>${esc(T.sum)}:</span><b class="sumv">${tot?fmt(tot)+(L?' € (без ПДВ)':' € (excl. VAT)'):''}</b></span>${field('pay',T.pay,'')}${field('ready',T.ready,'')}</div>
  <ol class="terms">${(W.dataset.terms?JSON.parse(W.dataset.terms):[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
  <div class="pbr">${field('pib',T.pib,'w60')}</div>
  <div class="pbr">${field('saddr',T.saddr,'w60')}${field('smob',T.smob,'')}</div>
  <div class="pbr"><span class="pbf">${esc(T.date)}: <i style="border-bottom:1px solid #333;min-width:80px;display:inline-block">&nbsp;</i></span>
  <span class="pbf">${esc(T.cust)}: <i style="border-bottom:1px solid #333;min-width:120px;display:inline-block">&nbsp;</i></span><span>${esc(T.mp)}</span></div>`;
  W.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{rows.splice(+b.dataset.rm,1);save(KEY,rows);render();});
  W.querySelectorAll('[data-c]').forEach(x=>x.oninput=()=>{cust[x.dataset.c]=x.value;save(KC,cust);});
  W.querySelectorAll('[data-i]').forEach(x=>{x.onchange=()=>{const r=rows[+x.dataset.i];if(!r)return;const f=x.dataset.f;r[f]=f==='price'?parseFloat(String(x.value).replace(',','.'))||0:x.value;save(KEY,rows);if(f==='price')render();};});
}
render();
window.mpAddPanel=function(row){rows.push(row);save(KEY,rows);render();};
window.addEventListener('storage',ev=>{if(ev.key===KEY||ev.key===KC){rows=load(KEY)||[];cust=load(KC)||{};render();}});
function text(){const lines=rows.map((r,i)=>`${i+1}. ${r.model} — ${r.glass||''}, ${r.w}×${r.l} см, ${r.color}, ${r.thick} мм, ${r.variant||''}${r.price!=null?' — '+fmt(r.price)+(L?' €':' €'):''}`);
  return [(L?'БЛАНК ЗАМОВЛЕННЯ (сендвіч-панелі)':'ORDER FORM (sandwich panels)'),'',...lines,'',(L?'Сума: ':'Total: ')+fmt(rows.reduce((s,r)=>s+(+r.price||0)*(+r.qty||1),0))+' €',
   (L?'Замовник: ':'Customer: ')+(cust.name||''),(L?'Телефони: ':'Phones: ')+(cust.tel||'')+' '+(cust.mob||'')].join('\n');}
W.querySelectorAll('[data-pban]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.pban;
  if(a==='addrow'){rows.push({model:'',glass:'',w:'',l:'',color:'',thick:'',price:0,qty:1});save(KEY,rows);render();}
  if(a==='clear'&&confirm(L?'Очистити всі позиції бланку?':'Clear all items?')){rows=[];save(KEY,rows);render();}
  if(a==='print'){let pr=document.getElementById('print-root'); if(!pr){pr=document.createElement('div');pr.id='print-root';document.body.appendChild(pr);}
    pr.innerHTML=''; const c=W.querySelector('#pblank').cloneNode(true); c.removeAttribute('id');
    c.querySelectorAll('.noprint').forEach(x=>x.remove());
    c.querySelectorAll('input').forEach(x=>{const s=document.createElement('span');s.textContent=x.value||'\u00a0';x.replaceWith(s);});
    pr.appendChild(c); document.body.classList.add('print-blank');
    const done=()=>{document.body.classList.remove('print-blank');pr.innerHTML='';window.removeEventListener('afterprint',done);};
    window.addEventListener('afterprint',done); window.print(); setTimeout(()=>{if(!matchMedia('print').matches)done();},1500);}
}));
W.querySelectorAll('[data-pvia]').forEach(b=>b.addEventListener('click',async()=>{
  if(!cust.name||!cust.mob){alert(L?'Заповніть поле «Повна назва» і телефон':'Please fill in Full name and phone');return;}
  const m=text(), enc=encodeURIComponent(m), via=b.dataset.pvia;
  try{await navigator.clipboard.writeText(m);}catch(e){}
  const u={viber:'viber://chat?number=%2B'+W.dataset.phone+'&draft='+enc, telegram:'https://t.me/'+W.dataset.tg+'?text='+enc,
   whatsapp:'https://wa.me/'+W.dataset.phone+'?text='+enc, email:'mailto:'+W.dataset.email+'?subject='+encodeURIComponent(L?'Замовлення сендвіч-панелей':'Sandwich panel order')+'&body='+enc}[via];
  if(via==='email'||via==='viber') location.href=u; else window.open(u,'_blank','noopener');
}));
})();
(function(){
const F=document.querySelector('form.pconf'); if(!F) return;
const D=JSON.parse(F.dataset.panel), lang=F.dataset.lang; if(!D||!D.codes) return;
const fmt=n=>Math.round(n*100)/100===Math.round(n)?Math.round(n).toLocaleString('uk-UA').replace(/\u00a0/g,' '):(Math.round(n*100)/100).toLocaleString('uk-UA',{maximumFractionDigits:2}).replace(/\u00a0/g,' ');
function val(n){const el=F.elements[n]; if(!el) return ''; if(el instanceof RadioNodeList) return el.value; if(el.type==='checkbox') return el.checked; return el.value;}
function setText(s,v){const x=F.querySelector('[data-o="'+s+'"]'); if(x)x.textContent=v;}
const GNAME={glukha:'глуха',satin:'скло сатин',ton:'скло тоноване'};
const GSHORT={glukha:'глуха',satin:'скло сатин',ton:'скло тоноване'};
const CNAME={white:'білий',antracit:'антрацит',gorih:'горіх',oak:'золотий дуб',mahagon:'махагон',vyshnia:'темна вишня',tdub:'темний дуб'};
let row={};
function glassChips(){
  const code=val('pmodel'); const gs=((D.codes||{})[code]||{}).g||['глуха'];
  let firstAvail=null;
  F.querySelectorAll('input[name="pglass"]').forEach(r=>{
    const ok=gs.indexOf(GNAME[r.value])>=0; const lb=r.closest('label'); if(lb) lb.style.display=ok?'':'none'; r.disabled=!ok;
    if(ok&&!firstAvail) firstAvail=r;
  });
  const cur=F.querySelector('input[name="pglass"]:checked');
  if((!cur||cur.disabled)&&firstAvail) firstAvail.checked=true;
}
function setColorPhoto(){
  const a=document.querySelector('.prod .prod-img a.pmain'); if(!a||!D.ib) return;
  const im=a.querySelector('img'); if(!im) return;
  const base=(D.pre||'')+D.ib+'.webp', c=val('pcolor')||'white';
  const u=(c==='white')?base:(D.pre||'')+D.ib+'-'+c+'.webp';
  im.onerror=()=>{im.onerror=null;im.src=base;a.setAttribute('href',base);};
  im.src=u; a.setAttribute('href',u);
}
function applyLimits(){
  const w=F.elements.pw, l=F.elements.pl; if(!w||!l) return;
  const mn=D.min||[100,500], mx=(val('pcolor')==='antracit'?D.animax:D.max)||[950,2150];
  w.min=mn[0]; l.min=mn[1]; w.max=mx[0]; l.max=mx[1];
  if(+w.value<mn[0]) w.value=mn[0]; if(+w.value>mx[0]) w.value=mx[0];
  if(+l.value<mn[1]) l.value=mn[1]; if(+l.value>mx[1]) l.value=mx[1];
}
function calc(){
  const code=val('pmodel'); const cd=(D.codes||{})[code]||{};
  const color=val('pcolor')||'white';
  let base=color==='white'?cd.w:cd.c;
  const thick=val('pthick'); const th=thick==='other'?+val('pthick_other')||0:+thick;
  let k=1; if(th>=36) k=1.10;
  let price=base==null?null:base*k;
  const variant=val('pvar');
  if(variant==='one'&&price!=null) price=price*2/3;
  const qty=Math.max(1,Math.round(+val('pqty')||1));
  const unit=price==null?null:Math.round(price*100)/100, tot=unit==null?null:unit*qty;
  setText('pu_net',unit==null?'—':fmt(unit));
  setText('ptot',tot==null?'—':fmt(tot));
  const g=val('pglass');
  row={model:code, glass:GNAME[g]||g, w:val('pw'), l:val('pl'), color:CNAME[color]||color,
       thick:(thick==='other'?(val('pthick_other')||'інша'):thick), price:unit, qty:qty, sum:tot,
       variant:(variant==='one'?'1 стор.':'2 стор.')};
}
F.addEventListener('change',calc); F.addEventListener('input',calc);
F.querySelectorAll('input[name="pthick"]').forEach(r=>r.addEventListener('change',()=>{F.elements.pthick_other.style.display=r.value==='other'?'':'none';calc();}));
F.querySelectorAll('input[name="pmodel"]').forEach(r=>r.addEventListener('change',()=>{glassChips();applyLimits();calc();}));
F.querySelectorAll('input[name="pcolor"]').forEach(r=>r.addEventListener('change',()=>{setColorPhoto();applyLimits();calc();}));
F.querySelector('[data-padd]').addEventListener('click',ev=>{calc();
  if(window.mpAddPanel){window.mpAddPanel(Object.assign({},row));}
  const b=ev.currentTarget, t0=b.textContent; b.textContent=F.dataset.lang==='ua'?'✓ Додано в бланк':'✓ Added';
  setTimeout(()=>b.textContent=t0,1600);
  document.querySelector('.ptabs').scrollIntoView({behavior:'smooth'});
  document.querySelectorAll('.ptabs .tabs [data-ptab]')[5].click();});
const tabs=[...document.querySelectorAll('.ptabs .tabs [data-ptab]')], panes=[...document.querySelectorAll('.ptabs .pane')];
function openTab(i){tabs.forEach((b,k)=>b.classList.toggle('on',k==i));panes.forEach((p,k)=>p.classList.toggle('on',k==i));}
tabs.forEach(b=>b.addEventListener('click',()=>openTab(+b.dataset.ptab)));
document.querySelectorAll('a[data-ptab]').forEach(a=>a.addEventListener('click',ev=>{ev.preventDefault();openTab(+a.dataset.ptab);document.querySelector('.ptabs').scrollIntoView({behavior:'smooth'});}));
glassChips(); setColorPhoto(); applyLimits(); calc();
})();

(function(){
const W=document.querySelector('.pblank-wrap'); if(!W) return;
const L=W.dataset.lang==='ua';
const KEY='mp_hitec_blank_v1', KC='mp_hitec_cust_v1';
const load=k=>{try{return JSON.parse(localStorage.getItem(k))||null}catch(e){return null}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>(Math.round(n*100)/100).toLocaleString('uk-UA',{maximumFractionDigits:2}).replace(/\u00a0/g,' ');
let rows=load(KEY)||[], cust=load(KC)||{};
const T=L?{title:'ДОГОВІР-ЗАМОВЛЕННЯ №',on:'на виготовлення сендвіч-панелей дверних HiTEC',annex:'Додаток 1',naryad:'Наряд №',decl:'Номер декларації',
 name:'Повна назва',addr:'Точна адреса:',city:'місто',obl:'обл.',vul:'вул.',tel:'Телефони: код',work:'роб.',fax:'факс',mob:'моб.',src:'Джерело інформації',
 cols:['№','МОДЕЛЬ','СКЛО','РОЗМІРИ ширина','висота','КОЛІР','Товщина','ЦІНА'],
 sum:'Сума замовлення',pay:'Дата проплати',ready:'Дата здачі',date:'Дата',cust:'Замовник',mp:'М.П.',pib:'Прізвище, ім\'я та по батькові',
 saddr:'Та адреса особи, що одержуватиме багаж',smob:'Телефон мобільний',del:'✕',empty:'Бланк порожній — оберіть модель у конфігураторі та натисніть «Додати в бланк замовлення».'}
 :{title:'ORDER AGREEMENT №',on:'for manufacturing of HiTEC door sandwich panels',annex:'Annex 1',naryad:'Work order №',decl:'Declaration number',
 name:'Full name',addr:'Exact address:',city:'city',obl:'region',vul:'street',tel:'Phones: code',work:'work',fax:'fax',mob:'mobile',src:'Source of information',
 cols:['№','MODEL','GLASS','SIZES width','height','COLOUR','Thickness','PRICE'],
 sum:'Order total',pay:'Payment date',ready:'Ready date',date:'Date',cust:'Customer',mp:'Stamp',pib:'Full name',
 saddr:'Address of the receiver',smob:'Mobile phone',del:'✕',empty:'The form is empty — choose a model in the configurator and press “Add to order form”.'};
function field(k,lbl,w){return `<label class="pbf ${w}"><span>${esc(lbl)}:</span><input data-c="${k}" value="${esc(cust[k]||'')}"></label>`;}
function render(){
  let body='';
  rows.forEach((r,i)=>{
    body+=`<tr><td>${i+1}</td>
    <td><input data-i="${i}" data-f="model" value="${esc(r.model||'')}"></td>
    <td><input data-i="${i}" data-f="glass" value="${esc(r.glass||'')}"></td>
    <td><input data-i="${i}" data-f="w" value="${esc(r.w||'')}"></td>
    <td><input data-i="${i}" data-f="l" value="${esc(r.l||'')}"></td>
    <td><input data-i="${i}" data-f="color" value="${esc(r.color||'')}"></td>
    <td><input data-i="${i}" data-f="thick" value="${esc(r.thick||'')}"></td>
    <td><input data-i="${i}" data-f="price" value="${r.price!=null?fmt(r.price):''}"><button type="button" class="rm noprint" data-rm="${i}">${T.del}</button></td></tr>`;
  });
  for(let k=rows.length;k<10;k++) body+=`<tr class="er"><td>${k+1}</td>${'<td></td>'.repeat(7)}</tr>`;
  const tot=rows.reduce((s,r)=>s+(+r.price||0)*(+r.qty||1),0);
  W.querySelector('#pblank').innerHTML=`<img class="pbh" src="${'../'.repeat(L?2:3)}assets/img/blank-header.png" alt="">
  <div class="pbt">${esc(T.title)} <input style="width:80px"> <span style="float:right;font-size:12px">${esc(T.annex)}</span></div>
  <div style="text-align:center;margin:-4px 0 8px">${esc(T.on)}</div>
  <div class="pbr">${field('naryad',T.naryad,'')}${field('decl',T.decl,'')}</div>
  <div class="pbr">${field('name',T.name,'w60')}</div>
  <div class="pbr"><span class="pbf"><span>${esc(T.addr)}</span></span>${field('city',T.city,'')}${field('obl',T.obl,'')}${field('vul',T.vul,'w40')}</div>
  <div class="pbr">${field('tel',T.tel,'')}${field('work',T.work,'')}${field('fax',T.fax,'')}${field('mob',T.mob,'')}</div>
  <div class="pbr">${field('src',T.src,'w60')}</div>
  <table class="pbtab"><thead><tr>${T.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>
  ${rows.length?'':'<p class="empty noprint">'+esc(T.empty)+'</p>'}
  <div class="pbr"><span class="pbf w60"><span>${esc(T.sum)}:</span><b class="sumv">${tot?fmt(tot)+(L?' грн':' UAH'):''}</b></span>${field('pay',T.pay,'')}${field('ready',T.ready,'')}</div>
  <ol class="terms">${(W.dataset.terms?JSON.parse(W.dataset.terms):[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
  <div class="pbr">${field('pib',T.pib,'w60')}</div>
  <div class="pbr">${field('saddr',T.saddr,'w60')}${field('smob',T.smob,'')}</div>
  <div class="pbr"><span class="pbf">${esc(T.date)}: <i style="border-bottom:1px solid #333;min-width:80px;display:inline-block">&nbsp;</i></span>
  <span class="pbf">${esc(T.cust)}: <i style="border-bottom:1px solid #333;min-width:120px;display:inline-block">&nbsp;</i></span><span>${esc(T.mp)}</span></div>`;
  W.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{rows.splice(+b.dataset.rm,1);save(KEY,rows);render();});
  W.querySelectorAll('[data-c]').forEach(x=>x.oninput=()=>{cust[x.dataset.c]=x.value;save(KC,cust);});
  W.querySelectorAll('[data-i]').forEach(x=>{x.onchange=()=>{const r=rows[+x.dataset.i];if(!r)return;const f=x.dataset.f;r[f]=f==='price'?parseFloat(String(x.value).replace(',','.'))||0:x.value;save(KEY,rows);if(f==='price')render();};});
}
render();
window.mpAddPanel=function(row){rows.push(row);save(KEY,rows);render();};
window.addEventListener('storage',ev=>{if(ev.key===KEY||ev.key===KC){rows=load(KEY)||[];cust=load(KC)||{};render();}});
function text(){const lines=rows.map((r,i)=>`${i+1}. ${r.model} — ${r.glass||''}, ${r.w}×${r.l} мм, ${r.color}, ${r.thick} мм, ${r.variant||''}${r.price!=null?' — '+fmt(r.price)+' грн':''}`);
  return [(L?'БЛАНК ЗАМОВЛЕННЯ (панелі HiTEC)':'ORDER FORM (HiTEC panels)'),'',...lines,'',(L?'Сума: ':'Total: ')+fmt(rows.reduce((s,r)=>s+(+r.price||0)*(+r.qty||1),0))+' грн',
   (L?'Замовник: ':'Customer: ')+(cust.name||''),(L?'Телефони: ':'Phones: ')+(cust.tel||'')+' '+(cust.mob||'')].join('\n');}
W.querySelectorAll('[data-pban]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.pban;
  if(a==='addrow'){rows.push({model:'',glass:'',w:'',l:'',color:'',thick:'',price:0,qty:1});save(KEY,rows);render();}
  if(a==='clear'&&confirm(L?'Очистити всі позиції бланку?':'Clear all items?')){rows=[];save(KEY,rows);render();}
  if(a==='print'){let pr=document.getElementById('print-root'); if(!pr){pr=document.createElement('div');pr.id='print-root';document.body.appendChild(pr);}
    pr.innerHTML=''; const c=W.querySelector('#pblank').cloneNode(true); c.removeAttribute('id');
    c.querySelectorAll('.noprint').forEach(x=>x.remove());
    c.querySelectorAll('input').forEach(x=>{const s=document.createElement('span');s.textContent=x.value||'\u00a0';x.replaceWith(s);});
    pr.appendChild(c); document.body.classList.add('print-blank');
    const done=()=>{document.body.classList.remove('print-blank');pr.innerHTML='';window.removeEventListener('afterprint',done);};
    window.addEventListener('afterprint',done); window.print(); setTimeout(()=>{if(!matchMedia('print').matches)done();},1500);}
}));
W.querySelectorAll('[data-pvia]').forEach(b=>b.addEventListener('click',async()=>{
  if(!cust.name||!cust.mob){alert(L?'Заповніть поле «Повна назва» і телефон':'Please fill in Full name and phone');return;}
  const m=text(), enc=encodeURIComponent(m), via=b.dataset.pvia;
  try{await navigator.clipboard.writeText(m);}catch(e){}
  const u={viber:'viber://chat?number=%2B'+W.dataset.phone+'&draft='+enc, telegram:'https://t.me/'+W.dataset.tg+'?text='+enc,
   whatsapp:'https://wa.me/'+W.dataset.phone+'?text='+enc, email:'mailto:'+W.dataset.email+'?subject='+encodeURIComponent(L?'Замовлення панелей HiTEC':'HiTEC panel order')+'&body='+enc}[via];
  if(via==='email'||via==='viber') location.href=u; else window.open(u,'_blank','noopener');
}));
})();