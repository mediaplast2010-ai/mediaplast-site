document.querySelectorAll('[data-product]').forEach(a=>a.addEventListener('click',()=>{const t=document.querySelector('.req-form textarea');if(t){t.value=a.dataset.product+(t.value?'\n'+t.value:'');}}));
document.querySelectorAll('.req-form').forEach(f=>f.addEventListener('submit',async ev=>{ev.preventDefault();const ua=f.dataset.lang==='ua';const b=f.querySelector('button');const st=f.querySelector('.st');
const d=Object.fromEntries(new FormData(f));if(d._honey)return;
const payload={"Ім'я / Name":d.name,"Телефон / Phone":d.phone,"E-mail":d.email||'',"Запит / Request":d.msg||'',"Сторінка / Page":location.href,_subject:(ua?'Заявка з сайту: ':'Website request: ')+d.name,_template:'table',_captcha:'false'};
if(d.email)payload._replyto=d.email;b.disabled=true;st.textContent=ua?'Надсилаємо…':'Sending…';
try{const r=await fetch('https://formsubmit.co/ajax/'+f.dataset.email,{method:'POST',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)});const j=await r.json();
if(String(j.success)==='true'){f.reset();st.textContent=ua?'Дякуємо! Заявку отримано — зв\'яжемося з вами найближчим часом.':'Thank you! We have received your request and will contact you shortly.';if(window.gtag)gtag('event','generate_lead');}
else throw 0;}catch(e){const body=Object.entries(payload).filter(([k])=>!k.startsWith('_')).map(([k,v])=>k+': '+v).join('\n');location.href='mailto:'+f.dataset.email+'?subject='+encodeURIComponent(payload._subject)+'&body='+encodeURIComponent(body);st.innerHTML=(ua?'Не вдалося надіслати. Напишіть нам у Viber або на ':'Could not send. Please message us on Viber or email ')+'<a href="mailto:'+f.dataset.email+'">'+f.dataset.email+'</a>';}b.disabled=false;}));
document.querySelectorAll('a[href^="tel:"],a[href^="viber:"],a[href^="mailto:"]').forEach(a=>a.addEventListener('click',()=>{if(window.gtag)gtag('event','contact_click',{method:a.href.split(':')[0]});}));

(function(){
  document.querySelectorAll('[data-usec]').forEach(function(root){
    var tr=root.querySelector('.usec-track'), prev=root.querySelector('.usec-prev'), next=root.querySelector('.usec-next'),
        cards=[].slice.call(tr.children), per=3, pages=Math.max(1,Math.ceil(cards.length/per)), i=0,
        auto=parseInt(root.getAttribute('autoplay')||0,10), prog=root.querySelector('progress'), timer=null, t0=0;
    if(!cards.length) return;
    function step(){ var cs=getComputedStyle(tr), gap=parseFloat(cs.columnGap||cs.gap||16)||16; return (cards[0].getBoundingClientRect().width+gap)*per; }
    function go(k){ i=(k+pages)%pages; tr.scrollTo({left:Math.round(i*step()),behavior:'smooth'}); t0=performance.now(); }
    prev.addEventListener('click',function(){ go(i-1); });
    next.addEventListener('click',function(){ go(i+1); });
    tr.addEventListener('scroll',function(){ var k=Math.round(tr.scrollLeft/step()); if(k!==i&&k>=0&&k<pages){ i=k; t0=performance.now(); } });
    function tick(){ if(document.hidden) return; var el=performance.now()-t0; if(prog) prog.value=Math.min(100, el/auto*100); if(el>=auto) go(i+1); }
    if(auto){ t0=performance.now(); timer=setInterval(tick,120);
      root.addEventListener('mouseenter',function(){ if(timer){clearInterval(timer);timer=null;} });
      root.addEventListener('mouseleave',function(){ t0=performance.now(); if(!timer) timer=setInterval(tick,120); });
    }
  });
})();