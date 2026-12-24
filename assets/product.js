(function(){
const fmt=n=>Math.round(n).toLocaleString('uk-UA').replace(/\u00a0/g,' ');
const conf=document.querySelector('form.conf'); if(!conf) return;
const P=JSON.parse(conf.dataset.pricing), cur=conf.dataset.cur, lang=document.documentElement.lang;
const T=lang==='uk'?{single:'Одинарні',l15:'Півторачка',double:'Подвійні',L:'ліві',R:'праві',yes:'так',no:'ні',white:'біла',ss:'нержавійка'}:{single:'Single',l15:'One-and-a-half',double:'Double',L:'left',R:'right',yes:'yes',no:'no',white:'white',ss:'stainless'};
const fmt2=n=>cur==='eur'?(Math.round(n*100)/100).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2}):fmt(n);
function val(n){const el=conf.elements[n]; if(!el) return ''; if(el instanceof RadioNodeList) return el.value; if(el.type==='checkbox') return el.checked; return el.value;}
function txt(n){const el=conf.elements[n]; return el&&el.selectedOptions?el.selectedOptions[0].text:'';}
let last='', row={};
fetch(new URL('rate.json',document.querySelector('link[href*="assets/style.css"]').href),{cache:'no-store'}).then(r=>r.json()).then(j=>{const rr=j&&(j.eur_rate||j.eur_sale);if(rr>20){P.rate=rr;P.rate_date=j.date||'';calc();}}).catch(()=>{});
function calc(){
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