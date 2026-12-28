(function(){
const W=document.querySelector('.blank-wrap'); if(!W) return;
const T=JSON.parse(W.dataset.txt), lang=W.dataset.lang, KEY='mp_order_v1', KC='mp_order_cust_v1';
const load=k=>{try{return JSON.parse(localStorage.getItem(k))||null}catch(e){return null}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const fmt=n=>(Math.round(n*100)/100).toLocaleString('uk-UA',{minimumFractionDigits:lang==='en'?2:0,maximumFractionDigits:2}).replace(/\u00a0/g,' ');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let rows=load(KEY)||[], cust=load(KC)||{};
let ordNo=+(localStorage.getItem('mp_order_no')||0), curNo=+(localStorage.getItem('mp_order_cur')||0);
const isConf=()=>!!curNo && localStorage.getItem('mp_confirm_no')===String(curNo);
function needConfirm(){ if(isConf()) return true; const st=W.querySelector('#stamp');
  if(st){ st.scrollIntoView({behavior:'smooth',block:'center'}); st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake'); }
  alert(T.stamp_need); return false; }
function orderNo(){ if(!curNo && rows.length){ curNo=ordNo+1; ordNo=curNo; localStorage.setItem('mp_order_no',ordNo); localStorage.setItem('mp_order_cur',curNo); } return curNo? (curNo+(lang==='ua'?'Д':'D')) : '______'; }
const F=[['customer',T.customer,'w60'],['phones',T.phones,'w40'],['email',T.email,'w30'],['city',T.city,'w25'],['region',T.region,'w20'],['street',T.street,'w25'],
 ['ready',T.date_ready,'w20'],['person',T.sign,'w40'],['date',T.date,'w20'],['docno',T.obj,'w40'],['consignee',T.consignee,'w30'],['caddr',T.addr,'w30'],['cmob',T.mob,'w100']];
const inp=(k)=>{const f=F.find(x=>x[0]===k);return `<label class="bf ${f[2]}"><span>${esc(f[1])}:</span><input data-c="${k}" value="${esc(cust[k]||'')}"></label>`;};
function total(){return rows.reduce((s,r)=>s+(r.sum||0),0);}
function render(){
  if(!rows.length && curNo){ curNo=0; localStorage.removeItem('mp_order_cur'); }
  const cols=T.cols; let body='';
  const PV=W.dataset.variant==='panels';
  if(PV){ rows.forEach((r,i)=>{body+=`<tr><td>${i+1}</td><td>${esc(r.model)}</td><td>${esc(r.glass)}</td><td>${esc(r.w)}</td><td>${esc(r.l)}</td><td>${esc(r.color)}</td><td>${esc(r.thick)}</td><td>${r.price!=null?fmt(r.price):''}${(r.qty||1)>1?` <b>×${r.qty} = ${fmt(r.sum)}</b>`:''}<button type="button" class="rm noprint" data-rm="${i}">✕</button></td></tr>`;}); } else rows.forEach((r,i)=>{body+=`<tr><td>${i+1}</td><td>${esc(r.model)}</td><td>${esc(r.glass)}</td><td>${r.w}</td><td>${r.h}</td><td>${esc(r.open)}</td><td>${esc(r.thr)}</td><td>${esc(r.color)}</td><td>${esc(r.handle)}</td><td>${esc(r.hcolor)}</td><td>${esc(r.lock)}</td><td>${esc(r.extras)}</td><td><input class="qin noprint" type="number" min="1" value="${r.qty}" data-q="${i}"><span class="qpr">${r.qty}</span></td><td>${r.unit!=null?fmt(r.unit):''}</td><td>${r.sum!=null?fmt(r.sum):''}<button type="button" class="rm cp noprint" data-dup="${i}" title="${esc(T.dup)}">⎘</button><button type="button" class="rm noprint" data-rm="${i}" title="${esc(T.del)}">✕</button></td></tr>`;});
  const blanks=Math.max(0,(PV?10:5)-rows.length); for(let k=0;k<blanks;k++) body+=`<tr class="er"><td>${rows.length+k+1}</td>${'<td></td>'.repeat(cols.length-1)}</tr>`;
  const tot=total(), vat=lang==='ua'?` &nbsp;(${fmt(tot*1.2)} грн ${T.vat})`:'';
  W.querySelector('#blank').innerHTML=`<img class="bh" src="${W.dataset.header}" alt="">
<div class="bt"><b>${esc(T.title).replace('__NO__', orderNo())}</b><span class="bt-a">${esc(T.annex).replace('__NO__', orderNo())}</span><span class="bt-n">${esc(T.naryad)}</span></div>
<div class="brow">${inp('customer')}${inp('phones')}</div>
<div class="brow">${inp('city')}${inp('region')}${inp('street')}${inp('email')}</div>
<table class="bt-tab"><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>
${rows.length?'':`<p class="empty noprint">${esc(T.empty)}</p>`}
<div class="brow"><span class="bf w60"><span>${esc(T.sum)}:</span><b class="sumv">${tot?fmt(tot)+(lang==='ua'?' грн без ПДВ':' € excl. VAT')+vat:''}</b></span>${inp('ready')}</div>
<ol class="terms">${T.terms.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
<div class="brow sign">${inp('person')}${inp('date')}<span class="bf w10">${esc(T.mp)}</span></div>
<div class="brow">${inp('docno')}${inp('consignee')}${inp('caddr')}</div>
<div class="brow">${inp('cmob')}</div>
<div class="stamp" id="stamp" style="margin:12px 0 0;display:flex;gap:16px;align-items:flex-start;border:2px solid #0b5fa5;border-radius:10px;padding:10px 14px;background:#f2f8ff">
 <div style="flex:0 0 auto;text-align:center">
  <div style="font:800 13pt Arial;letter-spacing:.1em;color:#0b5fa5">${esc(T.stamp_h)}</div>
  <label class="stamp-x" style="display:inline-block;margin-top:6px;cursor:pointer">
   <input type="checkbox" id="stampX" ${isConf()?'checked':''} style="position:absolute;opacity:0;width:0;height:0">
   <span class="xcell" style="display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border:2px solid #0b5fa5;border-radius:7px;background:#fff;font:800 24pt/1 Arial;color:#c81e3c;user-select:none">${isConf()?'Х':''}</span>
  </label>
 </div>
 <div style="font:9pt Arial;color:#0e2a44;line-height:1.35"><b>${esc(T.stamp_l)}</b><br>${esc(T.stamp_tx)}</div>
</div>`;
  const sx=W.querySelector('#stampX'); if(sx) sx.onchange=()=>{ const c=sx.checked; if(c){localStorage.setItem('mp_confirm_no',String(curNo));}else{localStorage.removeItem('mp_confirm_no');} const xc=W.querySelector('.xcell'); if(xc) xc.textContent=c?'Х':''; };
  W.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{rows.splice(+b.dataset.rm,1);save(KEY,rows);render();});
  W.querySelectorAll('[data-dup]').forEach(b=>b.onclick=()=>{rows.splice(+b.dataset.dup+1,0,Object.assign({},rows[+b.dataset.dup]));save(KEY,rows);render();});
  W.querySelectorAll('[data-q]').forEach(x=>x.onchange=()=>{const r=rows[+x.dataset.q],q=Math.max(1,Math.round(+x.value||1));r.qty=q;if(r.unit!=null)r.sum=r.unit*q;save(KEY,rows);render();});
  W.querySelector('.posn').textContent=rows.length+' / '+rows.reduce((s,r)=>s+(+r.qty||0),0)+(lang==='ua'?' шт.':' pcs');
  W.querySelectorAll('[data-c]').forEach(x=>x.oninput=()=>{cust[x.dataset.c]=x.value;save(KC,cust);});
}
render();
// add from configurator
window.mpAddToBlank=function(row){rows.push(row);save(KEY,rows);render();(window.dataLayer=window.dataLayer||[]).push({event:'order_blank_add'});};
window.addEventListener('storage',ev=>{if(ev.key===KEY||ev.key===KC){rows=load(KEY)||[];cust=load(KC)||{};render();}});
function text(){const L=lang==='ua';
  const PV=W.dataset.variant==='panels';
  const lines=rows.map((r,i)=>PV
    ? `${i+1}. ${r.model} — ${r.w}×${r.l} мм, ${L?'скло':'glass'}: ${r.glass}, ${L?'колір':'colour'}: ${r.color}, ${L?'товщина':'thickness'}: ${r.thick}${r.size?' мм':''}, ${r.variant||''} — ${r.qty||1} ${L?'шт.':'pcs'}${r.sum!=null?' = '+fmt(r.sum)+(L?' грн':' €'):''}`
    : `${i+1}. ${r.model} — ${r.w}×${r.h} мм, ${r.open}, ${L?'скло':'glass'}: ${r.glass}, ${L?'поріг':'threshold'}: ${r.thr}, ${r.handle} ${r.hcolor}, ${r.lock}${r.extras?', '+r.extras:''} — ${r.qty} ${L?'шт.':'pcs'}${r.sum!=null?' = '+fmt(r.sum)+(L?' грн':' €'):''}`);
  return [(L?'ЗАМОВЛЕННЯ (бланк з сайту)':'ORDER (website form)'),'',...lines,'',(L?'Сума: ':'Total: ')+fmt(total())+(L?' грн без ПДВ / '+fmt(total()*1.2)+' грн з ПДВ':' € excl. VAT'),'',
   T.customer+': '+(cust.customer||''),T.phones+': '+(cust.phones||''),cust.email?'E-mail: '+cust.email:'',[cust.city,cust.region,cust.street].filter(Boolean).join(', '),cust.consignee?T.consignee+': '+cust.consignee:''].filter((x,i,a)=>x!==''||a[i-1]!=='').join('\n');}
function docHTML(){const b=W.querySelector('#blank').cloneNode(true);
  b.querySelectorAll('.noprint').forEach(x=>x.remove());b.querySelectorAll('tr.er').forEach(x=>x.remove());b.querySelectorAll('.qpr').forEach(x=>x.style.display='');
  b.querySelectorAll('input[type=checkbox]').forEach(x=>{const xc=x.closest('label')?.querySelector('.xcell');if(xc)xc.remove();const s=document.createElement('u');s.textContent=x.checked?'Х':'____';x.replaceWith(s);});
  b.querySelectorAll('input').forEach(x=>{const s=document.createElement('u');s.textContent=x.value||'\u00a0'.repeat(20);x.replaceWith(s);});
  b.querySelector('.bh').src=new URL(W.dataset.header,location.href).href; b.querySelector('.bh').setAttribute('width','1000');
  return `<html><head><meta charset="utf-8"><style>@page{size:29.7cm 21cm;margin:8mm}html,body{margin:0;padding:0}body{font:8pt Arial}img.bh{max-height:52px;width:auto!important}table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:1.5px 3px;font-size:7.4pt;line-height:1.15;vertical-align:top}th{background:#eee}.bt{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 16px;margin:3px 0;text-align:left;font-size:9pt}.bt b{font-size:9.5pt}.bt span{display:inline;text-align:left;white-space:nowrap}.brow{margin:2.5px 0}.bf{margin-right:12px}.terms{font-size:7.2pt;margin:3px 0 3px 16px;padding:0}.terms li{margin:0 0 1px}.stamp{margin-top:4px!important;padding:5px 10px!important}.stamp div[style*="13pt"]{font-size:9pt!important}.sumv{font-size:8pt}</style></head><body>${b.innerHTML}</body></html>`;}
function fname(ext){return T.file+'_'+new Date().toISOString().slice(0,10)+ext;}
function docBlob(){return new Blob(['\ufeff',docHTML()],{type:'application/msword'});}
W.querySelectorAll('[data-act]').forEach(b=>b.addEventListener('click',async()=>{const a=b.dataset.act;
  if((a==='print'||a==='word'||a==='share') && !needConfirm()) return;
  if(a==='print'||a==='word'||a==='share'){(window.dataLayer=window.dataLayer||[]).push({event:'order_blank_'+a});}
  if(a==='print'){let pr=document.getElementById('print-root');if(!pr){pr=document.createElement('div');pr.id='print-root';document.body.appendChild(pr);}
    pr.innerHTML='';const c=W.querySelector('#blank').cloneNode(true);c.removeAttribute('id');c.querySelectorAll('.noprint').forEach(x=>x.remove());    c.querySelectorAll('input[type=checkbox]').forEach(x=>{const xc=x.closest('label')?.querySelector('.xcell');if(xc)xc.remove();const s=document.createElement('span');s.className='pv';s.style.cssText='display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border:2px solid #0b5fa5;border-radius:6px;font:800 22pt/1 Arial;color:#c81e3c';s.textContent=x.checked?'Х':' ';x.replaceWith(s);});
    c.querySelectorAll('input').forEach(x=>{const s=document.createElement('span');s.className='pv';s.textContent=x.value||'\u00a0';x.replaceWith(s);});pr.appendChild(c);
    document.body.classList.add('print-blank');const done=()=>{document.body.classList.remove('print-blank');pr.innerHTML='';window.removeEventListener('afterprint',done);};
    window.addEventListener('afterprint',done);window.print();setTimeout(()=>{if(!matchMedia('print').matches)done();},1500);}
  if(a==='word'){const u=URL.createObjectURL(docBlob());const l=document.createElement('a');l.href=u;l.download=fname('.doc');document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);}
  if(a==='share'){const f=new File([docBlob()],fname('.doc'),{type:'application/msword'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:T.file,text:text()});}catch(e){}}
    else{W.querySelector('[data-act=word]').click();}}
  if(a==='go'){const v=W.querySelector('.mpick').value;if(v)location.href=v;return;}
  if(a==='clear'&&confirm(T.confirm_clear)){rows=[];save(KEY,rows);curNo=0;localStorage.removeItem('mp_order_cur');localStorage.removeItem('mp_confirm_no');render();}
  if(window.gtag)gtag('event','order_blank_'+a);
}));
W.querySelectorAll('[data-via]').forEach(b=>b.addEventListener('click',async()=>{
  if(!needConfirm()) return;
  if(!cust.customer||!cust.phones){alert(T.need);return;}
  const m=text(),enc=encodeURIComponent(m),ph=W.dataset.phone,via=b.dataset.via;
  try{await navigator.clipboard.writeText(m);}catch(e){}
  if(window.gtag)gtag('event','generate_lead',{method:via});
  const u={viber:'viber://chat?number=%2B'+ph+'&draft='+enc,telegram:'https://t.me/'+W.dataset.tg+'?text='+enc,
   whatsapp:'https://wa.me/'+ph+'?text='+enc,email:'mailto:'+W.dataset.email+'?subject='+encodeURIComponent(T.file)+'&body='+enc}[via];
  (window.dataLayer=window.dataLayer||[]).push({event:'order_blank_sent',method:via});
  if(via==='telegram'||via==='viber')alert(T.pasted);
  if(via==='email'||via==='viber')location.href=u;else window.open(u,'_blank','noopener');}));
})();