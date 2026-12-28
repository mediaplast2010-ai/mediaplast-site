document.querySelectorAll('[data-product]').forEach(a=>a.addEventListener('click',()=>{const t=document.querySelector('.req-form textarea');if(t){t.value=a.dataset.product+(t.value?'\n'+t.value:'');}}));
document.querySelectorAll('.req-form').forEach(f=>f.addEventListener('submit',async ev=>{ev.preventDefault();const ua=f.dataset.lang==='ua';const b=f.querySelector('button');const st=f.querySelector('.st');
const d=Object.fromEntries(new FormData(f));if(d._honey)return;
const qs=new URLSearchParams(location.search),src={utm_source:qs.get('utm_source')||'',utm_medium:qs.get('utm_medium')||'',utm_campaign:qs.get('utm_campaign')||'',utm_content:qs.get('utm_content')||'',utm_term:qs.get('utm_term')||'',gclid:qs.get('gclid')||qs.get('yclid')||qs.get('fbclid')||'',referrer:document.referrer||''};
const payload={"Ім'я / Name":d.name,"Телефон / Phone":d.phone,"E-mail":d.email||'',"Запит / Request":d.msg||'',"Сторінка / Page":location.href,"Джерело / Source":Object.entries(src).filter(([k,v])=>v).map(([k,v])=>k+'='+v).join(' | '),_subject:(ua?'Заявка з сайту: ':'Website request: ')+d.name,_template:'table',_captcha:'false'};
if(d.email)payload._replyto=d.email;b.disabled=true;st.textContent=ua?'Надсилаємо…':'Sending…';
try{const r=await fetch('https://formsubmit.co/ajax/'+f.dataset.email,{method:'POST',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)});const j=await r.json();
if(String(j.success)==='true'){f.reset();st.textContent=ua?'Дякуємо! Заявку отримано — зв\'яжемося з вами найближчим часом.':'Thank you! We have received your request and will contact you shortly.';(window.dataLayer=window.dataLayer||[]).push({event:'lead_form_submit'});if(window.gtag)gtag('event','generate_lead',{method:'form'});}
else throw 0;}catch(e){const body=Object.entries(payload).filter(([k])=>!k.startsWith('_')).map(([k,v])=>k+': '+v).join('\n');location.href='mailto:'+f.dataset.email+'?subject='+encodeURIComponent(payload._subject)+'&body='+encodeURIComponent(body);st.innerHTML=(ua?'Не вдалося надіслати. Напишіть нам у Viber або на ':'Could not send. Please message us on Viber or email ')+'<a href="mailto:'+f.dataset.email+'">'+f.dataset.email+'</a>';}b.disabled=false;}));
document.querySelectorAll('a[href^="tel:"],a[href^="viber:"],a[href^="mailto:"]').forEach(a=>a.addEventListener('click',()=>{const m=a.href.split(':')[0];if(window.gtag)gtag('event','contact_click',{method:m});(window.dataLayer=window.dataLayer||[]).push({event:m==='tel'?'call_click':(m==='viber'?'messenger_click':'email_click'),method:m});}));

(function(){
  document.querySelectorAll('[data-usec]').forEach(function(root){
    var tr=root.querySelector('.usec-track'), prev=root.querySelector('.usec-prev'), next=root.querySelector('.usec-next'),
        dots=root.querySelector('.usec-dots'), cards=[].slice.call(tr.children), per=3,
        pages=Math.max(1,Math.ceil(cards.length/per)), i=0,
        auto=parseInt(root.getAttribute('autoplay')||0,10), timer=null, t0=0, inView=false;
    if(!cards.length) return;
    function step(){ var cs=getComputedStyle(tr), gap=parseFloat(cs.columnGap||cs.gap||16)||16; return (cards[0].getBoundingClientRect().width+gap)*per; }
    function renderDots(){ if(!dots) return; dots.innerHTML=''; pages=Math.max(1,Math.ceil(cards.length/per));
      for(var k=0;k<pages;k++){ (function(k){ var b=document.createElement('button'); if(k===i)b.className='on';
        b.setAttribute('type','button'); b.setAttribute('aria-label','Слайд '+(k+1)); b.addEventListener('click',function(){ go(k); }); dots.appendChild(b); })(k); } }
    function go(k){ i=(k+pages)%pages; tr.scrollTo({left:Math.round(i*step()),behavior:'smooth'}); renderDots(); t0=performance.now(); }
    prev.addEventListener('click',function(){ go(i-1); });
    next.addEventListener('click',function(){ go(i+1); });
    tr.addEventListener('scroll',function(){ var k=Math.round(tr.scrollLeft/step()); if(k!==i&&k>=0&&k<pages){ i=k; renderDots(); } });
    window.addEventListener('resize',renderDots);
    renderDots();
    if(auto){
      function tick(){ if(!inView||document.hidden) return; var el=performance.now()-t0; if(el>=auto) go(i+1); }
      if('IntersectionObserver' in window){
        new IntersectionObserver(function(en){ inView=en[0].isIntersecting;
          if(inView){ t0=performance.now(); if(!timer) timer=setInterval(tick,150); }
          else if(timer){ clearInterval(timer); timer=null; } },{threshold:.25}).observe(root);
      } else { inView=true; t0=performance.now(); timer=setInterval(tick,150); }
      root.addEventListener('mouseenter',function(){ if(timer){clearInterval(timer);timer=null;} });
      root.addEventListener('mouseleave',function(){ if(inView&&!timer){ t0=performance.now(); timer=setInterval(tick,150); } });
    }
  });
})();
(function(){
  var HOW_UA = [{"title": "Заявка і консультація", "img": "how-ill-1.webp", "text": "Телефонуєте або пишете у Viber, Telegram чи WhatsApp. Разом вибираємо модель, колір, скло й комплектацію — одразу розраховуємо ціну та терміни.", "bullets": ["Консультація телефоном або в месенджерах", "Підбір моделі, кольору, скла, фурнітури", "Розрахунок ціни і термінів"]}, {"title": "Оформлення замовлення", "img": "how-ill-2.webp", "text": "Ви заповнюєте бланк замовлення або надсилаєте заявку з сайту. Ми уточнюємо деталі, виставляємо рахунок — після передплати від 50 % стартує виробництво.", "bullets": ["Бланк: розміри, кількість, ліве/праве відкривання, фурнітура, поріг, лиштва", "Рахунок і підтвердження замовлення", "Передплата від 50 % — старт виробництва"]}, {"title": "Виробництво за регламентом", "img": "how-ill-3.webp", "text": "Якісні матеріали, європейська фурнітура й комплектуючі, сучасне обладнання та досвідчені працівники. Багаторівневий контроль якості на кожному етапі.", "bullets": ["Виготовлення 5 робочих днів", "Багаторівневий контроль якості", "Сертифікати на продукцію"]}, {"title": "Гарантія і документи", "img": "how-ill-4.webp", "text": "Передаємо готовий дверний блок, сертифікати та повний комплект документів. Гарантія 5 років — при правильній експлуатації двері служать понад 10 років.", "bullets": ["Гарантія 5 років", "Сертифікати якості й відповідності", "Повний комплект документів"]}, {"title": "Доставка і супровід", "img": "how-ill-5.webp", "text": "Пакуємо й відправляємо перевізником «Делівері» по всій Україні. Сендвіч-панелі — безкоштовно, дверні блоки від 50 шт. — теж. Після монтажу залишаємось на зв’язку.", "bullets": ["«Делівері» по всій Україні", "Панелі — доставка безкоштовна", "Двері від 50 блоків — безкоштовно"]}], HOW_EN = [{"title": "Enquiry and consultation", "img": "how-ill-1.webp", "text": "Call or write in Viber, Telegram or WhatsApp. Together we choose the model, colour, glass and equipment — and calculate the price and lead time right away.", "bullets": ["Phone or messenger consultation", "Model, colour, glass and hardware selection", "Price and lead time calculation"]}, {"title": "Order placement", "img": "how-ill-2.webp", "text": "You fill in the order form or send a request from the website. We confirm the details and issue an invoice — production starts after a 50 % prepayment.", "bullets": ["Form: sizes, quantity, left/right opening, hardware, threshold, architrave", "Invoice and order confirmation", "50 % prepayment — production starts"]}, {"title": "Production to standard", "img": "how-ill-3.webp", "text": "Quality materials, European hardware and components, modern equipment and experienced staff. Multi-level quality control at every stage.", "bullets": ["Production in 5 working days", "Multi-level quality control", "Certified products"]}, {"title": "Warranty and documents", "img": "how-ill-4.webp", "text": "We hand over the ready door unit, certificates and a full set of documents. 5-year warranty — properly used, doors serve for over 10 years.", "bullets": ["5-year warranty", "Quality and conformity certificates", "Full document set"]}, {"title": "Delivery and support", "img": "how-ill-5.webp", "text": "We pack and ship by the “Delivery” carrier across Ukraine. Sandwich panels — free delivery, door units from 50 pcs — free too. We stay in touch after installation.", "bullets": ["“Delivery” carrier across Ukraine", "Panels — free delivery", "Doors from 50 units — free"]}];
  var D = (document.documentElement.lang||'uk').slice(0,2)==='en' ? HOW_EN : HOW_UA;
  var base = (window.HOW_BASE||'assets/img/');
  document.querySelectorAll('[data-how]').forEach(function(root){
    var auto=parseInt(root.getAttribute('autoplay')||0,10), cur=0, t0=performance.now(), hover=false, inView=false, timer=null;
    var img=root.querySelector('[data-img]'), num=root.querySelector('[data-num]'),
        ti=root.querySelector('[data-title]'), tx=root.querySelector('[data-text]'), ls=root.querySelector('[data-list]');
    var prefix = img ? img.getAttribute('src').replace(/[^/]+$/, '') : base;
    function show(i){
      cur=(i+D.length)%D.length; var s=D[cur];
      root.querySelectorAll('.how-step').forEach(function(el,k){ el.classList.toggle('on', k===cur); });
      if(img){ img.src=prefix+s.img; img.alt=s.title; }
      if(num) num.textContent=('0'+(cur+1));
      if(ti) ti.textContent=s.title; if(tx) tx.textContent=s.text;
      if(ls) ls.innerHTML='<ul class="how-list">'+s.bullets.map(function(b){return '<li>'+b+'</li>';}).join('')+'</ul>';
    }
    root.querySelectorAll('[data-i]').forEach(function(el){
      el.addEventListener('click', function(){ show(parseInt(el.dataset.i,10)); t0=performance.now(); });
    });
    show(0);
    if(auto){
      function tick(){
        if(document.hidden) return;
        var r=root.getBoundingClientRect();
        if(r.bottom<60||r.top>innerHeight-60){ t0=performance.now(); return; }
        if(performance.now()-t0>=auto){ show(cur+1); t0=performance.now(); }
      }
      setInterval(tick,150);
    }
  });
})();

/* Випадаючі меню «Співпраця» / «Розпродаж»: працюють і по наведенню, і по кліку */
(function(){
  var grps = [].slice.call(document.querySelectorAll('.nav-grp'));
  if(!grps.length) return;
  function closeAll(except){
    grps.forEach(function(g){ if(g !== except) g.classList.remove('open'); });
  }
  grps.forEach(function(g){
    var btn = g.querySelector('.nav-b'), sub = g.querySelector('.nav-sub');
    if(!btn || !sub) return;
    btn.addEventListener('click', function(ev){
      ev.preventDefault(); ev.stopPropagation();
      var willOpen = !g.classList.contains('open');
      closeAll(g);
      g.classList.toggle('open', willOpen);
    });
    sub.addEventListener('click', function(ev){
      if(ev.target.closest('a')) g.classList.remove('open');
    });
    // мишка пішла з групи — знімаємо «залипле» open (лише для мишки, не для тачів)
    g.addEventListener('pointerleave', function(ev){
      if(ev.pointerType === 'mouse') g.classList.remove('open');
    });
  });
  document.addEventListener('click', function(ev){
    if(!ev.target.closest('.nav-grp')) closeAll(null);
  });
  document.addEventListener('keydown', function(ev){
    if(ev.key === 'Escape') closeAll(null);
  });
})();