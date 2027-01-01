/* SHARK winter page: scroll scene, language, night mode, owner editing tools */
(function(){
  const g=(id)=>document.getElementById(id);
  const R={box:g('rBox'),fin:g('rFin'),wave:g('rWave'),blades:g('rBlades'),summer:g('winter'),scene:g('rScene'),stage:g('rStage'),svg:g('rSvg'),copy:g('rCopy'),end:g('rEnd'),ov:g('rOv'),ovB:g('rOvB')};
  let lang='ar';try{lang=localStorage.getItem('sharkLang')==='en'?'en':'ar';}catch(e){}
  const T={"موسم الصيف": "Summer season", "صيف بغداد.": "Baghdad summer.", "مكيفات، مبردات ومراوح تتحمل حر العراق.": "ACs, air coolers and fans built for Iraqi heat.", "هوا بارد.": "Cool air.", "صيف أهدأ.": "Calmer summer.", "مبردات ومراوح شارك": "SHARK coolers and fans", "التصنيفات": "Categories", "المنتجات": "Products", "الصيف": "Summer", "تواصل": "Contact", "اطلب اتصال": "Request a call", "أجهزة منزلية وإلكترونيات — بغداد": "Home appliances & electronics — Baghdad", "شارك.": "Shark.", "قوة تدوم.": "Power that lasts.", "من الثلاجة للمكيف للشاشة. أجهزة تعيش وياك سنين.": "From the fridge to the AC to the TV. Appliances that stay with you for years.", "تصفح المنتجات": "Browse products", "←": "→", "شاشات": "TVs", "أجهزة منزلية": "Home appliances", "ثلاجات": "Fridges", "طباخات": "Cookers", "مجمدات": "Freezers", "مراوح": "Fans", "مكيفات": "Air conditioners", "مكاوي": "Irons", "غسالات": "Washing machines", "موسم الشتاء": "Winter season", "شتاء بغداد.": "Baghdad winter.", "احنا جاهزين.": "We're ready.", "طباخات وغسالات وثلاجات تخلي بيتك دافي وشتاءك أسهل.": "Cookers, washers and fridges that keep your home warm and your winter easier.", "سبلت عمودي 3 طن": "3-ton floor-standing split AC", "مبردات": "Air coolers", "مبردة هواء موديل 23000": "Air cooler model 23000", "بيت دافي.": "A warm home.", "شتاء أهدأ.": "A calmer winter.", "طباخات وغسالات شارك": "Shark cookers and washers", "مختارة.": "Selected.", "بعناية.": "With care.", "كل المنتجات": "All products", "ثلاجة تصميم فرنسي": "French-door fridge", "شاشة 55 إنج webOS 2.0": "55\" webOS 2.0 TV", "غسالة تحميل علوي": "Top-load washer", "طباخ غاز 60×90": "60×90 gas cooker", "مكواة بخار": "Steam iron", "ثلاجة موديل 1500 فريزر علوي": "Model 1500 top-freezer fridge", "مروحة عمودية بريموت": "Standing fan with remote", "كل شي للبيت.": "Everything for the home.", "بمكان واحد.": "In one place.", "تحتاج جهاز؟": "Need an appliance?", "اتصل.": "Call.", "بغداد - الكرادة خارج - شارع المسبح": "Baghdad – Karrada Kharij – Al-Masbah St.", "شركة رؤى البيت الحديث للتجارة والمقاولات العامة والنقل العام المحدودة": "Roaa Al Bait Al Hadith Co. For Trading, General Contracting & Public Transport Ltd.", "عرض الموقع على الخريطة": "View on map", "سياسة الخصوصية": "Privacy policy", "الشروط والأحكام": "Terms & conditions", "القائمة الرئيسية": "Main menu", "مروحة تدور": "Spinning fan", "ثلاجة بابين": "Two-door fridge", "موديل 1500 فريزر علوي": "Model 1500 top freezer", "تصميم فرنسي": "French-door design", "موديل 600 باب واحد": "Model 600 single door", "مجمدة": "Freezer", "مروحة سقفية": "Ceiling fan", "مبردة 18000": "Cooler 18000", "مبردة 23000": "Cooler 23000", "وحدة داخلية": "Indoor unit", "مكيف": "Air conditioner", "غسالة حوضين": "Twin-tub washer", "تحميل علوي": "Top-load", "تصفح كل الأجهزة": "Browse all appliances", "الشتاء": "Winter", "مدفأة حطب": "Fireplace", "الوضع الليلي": "Night mode"};
  const tr=(x)=>lang==='en'&&T[x]?T[x]:x;
  const st={theta:0,lastT:0,raf:0};
  const SH=window.SHARK;
  function loadCat(){let S={i:{},a:{},t:{}};try{const j=(window.SHARK_PUBLIC?((window.SHARK_DATA||{}).sharkCat||null):JSON.parse(localStorage.getItem('sharkCat')||'null'));if(j&&j.i&&j.a&&j.t)S=j;}catch(e){}return S;}
  let open=-1;
  const list=g('catList');
  function renderCats(){
    list.innerHTML='';
    const S=loadCat(),cats=SH.effective(S);
    const mq=document.querySelector('.mq');
    if(mq){mq.innerHTML='';[0,1].forEach(function(){cats.forEach(function(c){const m=document.createElement('span');m.style.cssText="font-family:'Readex Pro',sans-serif;font-size:clamp(22px,3.2vw,34px);font-weight:600;padding:0 28px;white-space:nowrap";m.appendChild(document.createTextNode(SH.catName(c,lang)+' '));const d=document.createElement('span');d.style.color='#DC5A34';d.textContent='✦';m.appendChild(d);mq.appendChild(m);});});}
    cats.forEach(function(c,i){
      const wrap=document.createElement('div');wrap.style.borderBottom='1px solid #D6D3CB';wrap.className='cwrap';
      const b=document.createElement('button');b.type='button';b.className='row';b.setAttribute('aria-expanded',open===i);
      b.style.cssText='width:100%;background:none;border:0;cursor:pointer;padding:26px 8px;display:flex;align-items:center;gap:clamp(12px,3vw,28px);font-family:inherit;color:#14163A;text-align:start';
      const n=document.createElement('span');n.dir='ltr';n.style.cssText="font-family:'Readex Pro',sans-serif;font-size:16px;color:#6B7280;width:32px";n.textContent=String(i+1).padStart(2,'0');
      const t=document.createElement('span');t.style.cssText="flex-grow:1;font-family:'Readex Pro',sans-serif;font-size:clamp(22px,4vw,36px);font-weight:600";t.textContent=SH.catName(c,lang);
      const p=document.createElement('span');p.setAttribute('aria-hidden','true');p.textContent=tr('←');
      p.style.cssText='width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;transition:transform .35s,background .35s;'+(open===i?'transform:rotate(45deg);background:#323290;color:#FFFFFF':'background:#F2F0EA;color:#14163A');
      b.append(n,t,p);b.onclick=function(){const go=function(){location.href='shark-category.html#'+c.k;};try{sessionStorage.setItem('sharkNav','1');}catch(e){}if(reduce){go();return;}root.classList.add('pgOut');setTimeout(go,230);};
      wrap.appendChild(b);
      if(open===i){const box=document.createElement('div');box.className='in';box.style.cssText='padding:'+(lang==='en'?'0 8px 30px min(68px,8vw)':'0 min(68px,8vw) 30px 8px')+';display:flex;flex-wrap:wrap;gap:10px';
        const chips=c.k==='home'?[{href:'shark-category.html#home',text:tr('تصفح كل الأجهزة')}]:SH.itemsOf(S,c).filter(function(it){return !it.o.hidden;}).map(function(it){return {href:'shark-product.html#'+c.k+'/'+it.key,text:SH.itemLabel(it,lang)};});
        chips.forEach(function(x){const a=document.createElement('a');a.href=x.href;a.textContent=x.text;a.className='chip';a.style.cssText='border:1px solid #D6D3CB;border-radius:999px;padding:10px 18px;font-size:15px;font-weight:500';box.appendChild(a);});
        wrap.appendChild(box);}
      list.appendChild(wrap);
    });
  }
  renderCats();
  window.addEventListener('pageshow',function(){root.classList.remove('pgOut');});
  try{if(sessionStorage.getItem('sharkNav')){sessionStorage.removeItem('sharkNav');if(!reduce)root.classList.add('pgIn');}}catch(e){}
  const reduceInit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceInit) { const _w = g('winter'); if (_w) _w.style.setProperty('height','auto','important'); }
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const k = Math.PI / 240;
    const tick = (now) => {
      const box = R.box, fin = R.fin, wv = R.wave;
      if (box && fin && wv) {
        const W = box.clientWidth;
        const T = 15000;
        const p = reduce ? 0.5 : (now % T) / T;
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const x = -120 + e * (W + 240);
        let shift = 0;
        const an = wv.getAnimations ? wv.getAnimations()[0] : null;
        if (an && an.currentTime != null) shift = ((an.currentTime % 9000) / 9000) * 1440;
        const sx = x + 50 + shift;
        const y = 160 - 12.5 * Math.sin(k * sx);
        const ang = Math.atan(-12.5 * k * Math.cos(k * sx)) * 180 / Math.PI;
        fin.style.transform = 'translate(' + x + 'px,' + (y - 62) + 'px) rotate(' + ang + 'deg)';
        fin.style.opacity = reduce ? 1 : Math.max(0, Math.min(1, p / 0.08, (1 - p) / 0.08));
      }
      const bl = R.blades, sec = R.summer, scene = R.scene, stage = R.stage, svg = R.svg;
      if (false) {
        const cl = (v) => Math.max(0, Math.min(1, v));
        const r = sec.getBoundingClientRect();
        const u = cl(-r.top / Math.max(1, r.height - scene.offsetHeight));
        const a1 = cl(u / 0.3), z = cl((u - 0.3) / 0.6);
        const sm = (t) => t * t * (3 - 2 * t);
        const dt = st.lastT ? Math.min(0.05, (now - st.lastT) / 1000) : 0;
        st.lastT = now;
        const omega = (2 * Math.PI / 1.1) * (0.5 + a1 * 2.5) * (1 - 0.93 * sm(z));
        st.theta = 0;
        const th = st.theta, deg = th * 180 / Math.PI;
        const bs = 0.6 + a1 * 0.55;
        const bt = 'rotate(' + deg.toFixed(2) + ' 100 100) translate(100 100) scale(' + bs.toFixed(3) + ') translate(-100 -100)';
        bl.setAttribute('transform', bt);
        const ov = R.ov, ob = R.ovB;
        if (z > 0 && ov && ob) {
          ob.setAttribute('transform', bt);
          const scr = scene.getBoundingClientRect(), sr = svg.getBoundingClientRect();
          const W = scr.width, H = scr.height, k = sr.width / 200;
          const dcx = sr.left + sr.width / 2 - scr.left, dcy = sr.top + sr.height / 2 - scr.top;
          const fx0 = 80.5, fy0 = 124;
          const bx = 100 + (fx0 - 100) * bs, by = 100 + (fy0 - 100) * bs;
          const Fx = 100 + (bx - 100) * Math.cos(th) - (by - 100) * Math.sin(th);
          const Fy = 100 + (bx - 100) * Math.sin(th) + (by - 100) * Math.cos(th);
          const m = sm(cl(z * 1.4));
          const S = 1 + 55 * z * z * z, K = k * S;
          const sx = (dcx + (Fx - 100) * k) * (1 - m) + (W / 2) * m;
          const sy = (dcy + (Fy - 100) * k) * (1 - m) + (H / 2) * m;
          ov.setAttribute('viewBox', (Fx - sx / K).toFixed(3) + ' ' + (Fy - sy / K).toFixed(3) + ' ' + (W / K).toFixed(3) + ' ' + (H / K).toFixed(3));
          ov.style.display = 'block';
          stage.style.visibility = 'hidden';
        } else if (ov) {
          ov.style.display = 'none';
          stage.style.visibility = 'visible';
        }
        stage.style.transform = 'none';
        if (R.copy) R.copy.style.opacity = String(1 - cl(z * 3));
        if (R.end) R.end.style.opacity = String(cl((z - 0.8) / 0.15));
      }

      if (!reduce) {
        const sc = g('winter'), sn = g('rScene'), wp = g('wipe'), stg = g('rStage'), cp = g('rCopy'), en = g('rEnd');
        if (sc && sn && wp && stg) {
          const c01 = (v) => Math.max(0, Math.min(1, v));
          const r0 = sc.getBoundingClientRect();
          const u = c01(-r0.top / Math.max(1, r0.height - sn.offsetHeight));
          const ig = c01(u / 0.45);
          const e = ig * ig * (3 - 2 * ig);
          const w = c01((u - 0.45) / 0.4);
          const we = w * w * (3 - 2 * w);
          const sr = sn.getBoundingClientRect(), tr = stg.getBoundingClientRect();
          const cx = tr.left + tr.width / 2 - sr.left, cy = tr.top + tr.height / 2 - sr.top;
          const far = Math.hypot(Math.max(cx, sr.width - cx), Math.max(cy, sr.height - cy)) + 20;
          wp.style.transform = 'translateY(' + ((1 - we) * (sr.height + 95)).toFixed(1) + 'px)';
          stg.style.opacity = String(1 - c01((u - 0.72) / 0.14));
          stg.style.transform = 'scale(' + (0.82 + 0.28 * e).toFixed(3) + ')'; stg.style.zIndex = '3';
          stg.style.filter = 'drop-shadow(0 0 ' + (4 + 46 * e).toFixed(1) + 'px rgba(255,138,76,' + (0.15 + 0.65 * e).toFixed(2) + '))';
          if (cp) cp.style.opacity = String(1 - c01((u - 0.4) / 0.25));
          if (en) en.style.opacity = String(c01((u - 0.82) / 0.13));
        }
      }
      if (!reduce) st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);

  const root=document.querySelector('body > div');const langBtn=g('langBtn');
  function applyLang(){
    const en=lang==='en';
    document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl';root.dir=en?'ltr':'rtl';
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
    while((n=w.nextNode())){
      if(langBtn.contains(n)||n.parentNode.closest('#catList'))continue;
      const raw=n.__ar!==undefined?n.__ar:n.nodeValue;const k=raw.trim();
      if(!T[k])continue;
      n.__ar=raw;n.nodeValue=en?raw.replace(k,T[k]):raw;
    }
    root.querySelectorAll('[aria-label]').forEach(function(e){
      const raw=e.__arL!==undefined?e.__arL:e.getAttribute('aria-label');
      if(!T[raw])return;e.__arL=raw;e.setAttribute('aria-label',en?T[raw]:raw);
    });
    langBtn.textContent=en?'عربي':'EN';langBtn.lang=en?'ar':'en';
    renderCats();
    applyEdits();refreshPanel();
  }
  langBtn.addEventListener('click',function(e){e.preventDefault();lang=lang==='en'?'ar':'en';try{localStorage.setItem('sharkLang',lang);}catch(x){}
    if(reduce){applyLang();return;}
    root.style.transition='opacity .22s ease,filter .22s ease';root.style.opacity='0';root.style.filter='blur(4px)';
    setTimeout(function(){applyLang();window.scrollTo(window.scrollX,window.scrollY);requestAnimationFrame(function(){root.style.opacity='1';root.style.filter='none';});},230);
    setTimeout(function(){root.style.transition='';root.style.filter='';},520);
  });

  /* ---- in-page text editor ---- */
  const EK='sharkEdits';let edits={ar:{},en:{}};
  try{const j=(window.SHARK_PUBLIC?((window.SHARK_DATA||{})[EK]||null):JSON.parse(localStorage.getItem(EK)||'null'));if(j&&j.ar&&j.en)edits=j;}catch(e){}
  const cands=[];
  root.querySelectorAll('h1,h2,h3,p,span,a,li,div').forEach(function(el){
    if(el.closest('svg,#catList,button,#langBtn,.mq,a[href^="tel"]'))return;
    if([].some.call(el.children,function(c){return c.tagName!=='BR';}))return;
    if(!/[\p{L}\p{N}]/u.test(el.textContent))return;
    el.dataset.eid=String(cands.length);el.__orig=el.innerHTML;cands.push(el);
  });
  function setText(el,t){el.textContent='';t.split('\n').forEach(function(line,i){if(i)el.appendChild(document.createElement('br'));el.appendChild(document.createTextNode(line));});}
  function trHtml(h){return h.split(/<br\s*\/?>/i).map(function(x){const k=x.trim();return T[k]?x.replace(k,T[k]):x;}).join('<br>');}
  function applyEdits(){
    cands.forEach(function(el){
      const sv=edits[lang][el.dataset.eid];
      if(sv!==undefined){setText(el,sv);el.__touched=true;}
      else if(el.__touched){el.innerHTML=lang==='en'?trHtml(el.__orig):el.__orig;}
    });
  }
  const EL={ar:['تعديل النص','تم','إعادة ضبط التعديلات','اضغط على نص لتعديله · وأزرار البطاقات لتغيير الصور'],en:['Edit text','Done','Reset edits','Click text to edit · use the buttons on cards to change pictures']};
  const panel=document.createElement('div');
  panel.style.cssText='position:fixed;bottom:16px;inset-inline-start:16px;z-index:10000;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font:600 14px "IBM Plex Sans Arabic",sans-serif';
  const bs='border:0;border-radius:999px;padding:10px 16px;font:inherit;cursor:pointer;box-shadow:0 6px 20px rgba(20,22,58,.28)';
  const eb=document.createElement('button');eb.type='button';eb.style.cssText=bs+';background:#14163A;color:#FFFEFC';
  const rb=document.createElement('button');rb.type='button';rb.style.cssText=bs+';background:#FFFEFC;color:#14163A;display:none';
  const hint=document.createElement('span');hint.style.cssText='display:none;background:#FFFEFC;color:#14163A;border-radius:999px;padding:10px 14px;box-shadow:0 6px 20px rgba(20,22,58,.28);font-weight:500';
  const adm=document.createElement('a');adm.href='admin/index.html';adm.textContent='⚙';adm.title='Admin';adm.style.cssText=bs+';background:#FFFEFC;color:#14163A;text-decoration:none';panel.append(eb,rb,hint,adm);document.body.appendChild(panel);panel.style.display='none';
  let editing=false;
  function gateOff(){if(editing)setEditing(false);}
  function refreshPanel(){if(typeof applyMedia==='function')applyMedia();const L=EL[lang];eb.textContent=editing?L[1]:'✎ '+L[0];rb.textContent=L[2];hint.textContent=L[3];rb.style.display=hint.style.display=editing?'inline-block':'none';}
  function setEditing(on){editing=on;document.documentElement.classList.toggle('editing',on);if(!on&&document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.eid)document.activeElement.blur();refreshPanel();}

  /* ---- owner-only gate: editing tools exist only on the owner's computer, never in the customer pages ---- */
  function adminOK(){if(window.SHARK_PUBLIC)return false;const h=location.hostname,pr=location.protocol;return pr==='file:'||pr==='claude-preview-page:'||h==='localhost'||h==='127.0.0.1'||h==='[::1]';}
  function gateShow(){const ok=adminOK();panel.style.display=ok?'flex':'none';if(!ok)gateOff();}
  eb.addEventListener('click',function(){setEditing(!editing);});
  rb.addEventListener('click',function(){if(!confirm(lang==='en'?'Remove all your edits (text, pictures, cards)?':'حذف كل تعديلاتك (نصوص وصور وبطاقات)؟'))return;edits={ar:{},en:{}};media={c:{},l:{}};try{localStorage.removeItem(EK);localStorage.removeItem(MK);}catch(e){}applyEdits();applyMedia();});
  document.addEventListener('click',function(e){
    if(editing&&e.target.closest&&e.target.closest('a[href^="http"]'))e.preventDefault();
    if(!editing)return;const el=e.target.closest&&e.target.closest('[data-eid]');
    if(!el||!root.contains(el))return;e.preventDefault();
    if(el.isContentEditable)return;
    try{el.contentEditable='plaintext-only';}catch(x){}
    if(!el.isContentEditable)el.contentEditable='true';
    el.focus();
  },true);
  document.addEventListener('focusout',function(e){
    const el=e.target;if(!el||!el.dataset||el.dataset.eid===undefined||!el.isContentEditable)return;
    const t=el.innerText.replace(/\u00a0/g,' ').replace(/\n+$/,'').trim();
    el.contentEditable='false';
    if(t){edits[lang][el.dataset.eid]=t;el.__touched=true;setText(el,t);try{localStorage.setItem(EK,JSON.stringify(edits));}catch(x){}}
    else applyEdits();
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&editing){setEditing(false);}});

  /* ---- cards / pictures / icons editor ---- */
  const MK='sharkMedia';let media={c:{},l:{}};
  try{const j=(window.SHARK_PUBLIC?((window.SHARK_DATA||{})[MK]||null):JSON.parse(localStorage.getItem(MK)||'null'));if(j&&j.c&&j.l)media=j;}catch(e){}
  function saveMedia(){try{localStorage.setItem(MK,JSON.stringify(media));return true;}catch(x){alert(lang==='en'?'Not enough browser storage for this picture. Try a smaller one.':'مساحة المتصفح ما تكفي لهذي الصورة. جرّب صورة أصغر.');return false;}}
  const MT={ar:['🖼 غيّر الصورة','↺ الأصلية','🔗 الرابط','👁 إخفاء','👁 إظهار','الصق رابط البطاقة'],en:['🖼 Change picture','↺ Original','🔗 Link','👁 Hide','👁 Show','Paste the card link']};
  const cards=[].slice.call(root.querySelectorAll('#products a.card'));
  const logos=[].slice.call(root.querySelectorAll('img[alt]'));
  cards.forEach(function(a){a.__href=a.getAttribute('href');});
  function pickImage(cb){
    const f=document.createElement('input');f.type='file';f.accept='image/*';
    f.onchange=function(){const file=f.files&&f.files[0];if(!file)return;
      const fr=new FileReader();fr.onload=function(){const im=new Image();im.onload=function(){
        const m=Math.min(1,800/Math.max(im.width,im.height));const c=document.createElement('canvas');
        c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        cb(c.toDataURL('image/webp',.85));};im.src=fr.result;};fr.readAsDataURL(file);};
    f.click();
  }
  function mbtn(t,fn){const b=document.createElement('button');b.type='button';b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();fn();});t.appendChild(b);return b;}
  cards.forEach(function(a,i){
    const box=a.firstElementChild,ph=box.querySelector('.ph');
    const tools=document.createElement('div');tools.className='etools';box.appendChild(tools);
    const bPic=mbtn(tools,function(){pickImage(function(d){(media.c[i]=media.c[i]||{}).img=d;if(saveMedia())applyMedia();});});
    const bOrig=mbtn(tools,function(){if(media.c[i])delete media.c[i].img;saveMedia();applyMedia();});
    const bLink=mbtn(tools,function(){const v=prompt(MT[lang][5],a.getAttribute('href'));if(v&&v.trim()){(media.c[i]=media.c[i]||{}).href=v.trim();saveMedia();applyMedia();}});
    const bHide=mbtn(tools,function(){const m=media.c[i]=media.c[i]||{};m.hidden=!m.hidden;saveMedia();applyMedia();});
    a.__b=[bPic,bOrig,bLink,bHide];a.__ph=ph;
  });
  logos.forEach(function(im,i){im.__src=im.getAttribute('src');
    im.addEventListener('click',function(e){if(!editing)return;e.preventDefault();e.stopPropagation();
      pickImage(function(d){media.l[i]=d;if(saveMedia())applyMedia();});});});
  /* ---- «مختارة» section: follows the products the owner picked in /admin ---- */
  function picSrc(o){return o.img||'';}
  function setPic(ph,src){
    let im=ph.querySelector('img.cust');const svg=ph.querySelector('svg');
    if(!im){im=document.createElement('img');im.className='cust';im.setAttribute('role','presentation');ph.appendChild(im);}
    im.src=src;if(svg)svg.style.display='none';
  }
  function renderPicked(){
    if(!cards.length)return;
    const SH=window.SHARK,S=loadCat(),cats=SH.effective(S),grid=cards[0].parentNode,done={};
    [].slice.call(grid.querySelectorAll('a.pick')).forEach(function(a){a.remove();});
    cards.forEach(function(a,i){
      const p=(a.__href.split('#')[1]||'').split('/');
      const cat=cats.filter(function(c){return c.k===p[0];})[0];
      const it=cat&&SH.itemsOf(S,cat).filter(function(x){return x.key===p[1];})[0];
      const show=!!it&&!it.o.hidden&&SH.isPicked(it,cat.k);
      a.classList.toggle('unpicked',!show);   /* a class: touching a.style would break the night colour rules */
      if(!show)return;
      done[cat.k+'/'+it.key]=1;
      const m=media.c[i]||{},h3=a.querySelector('h3');
      if(a.__name===undefined)a.__name=h3.textContent;
      const own=it.o.name&&it.o.name[lang],plain=lang==='en'?(T[it.ar]||it.ar):it.ar;
      if(own&&own!==plain){h3.textContent=own;a.__renamed=true;}
      else if(a.__renamed){h3.textContent=lang==='en'?(T[a.__name]||a.__name):a.__name;}
      if(!m.img&&picSrc(it.o))setPic(a.__ph,picSrc(it.o));
      if(!m.href&&it.o.href)a.setAttribute('href',it.o.href);
    });
    const extra=[];
    cats.forEach(function(cat){
      SH.itemsOf(S,cat).forEach(function(it){
        if(!it.o.hidden&&SH.isPicked(it,cat.k)&&!done[cat.k+'/'+it.key])extra.push({cat:cat,it:it});
      });
    });
    extra.sort(function(a,b){return (b.it.o.n||0)-(a.it.o.n||0);});   /* newest products first */
    extra.forEach(function(x){
      const a=cards[0].cloneNode(true),box=a.firstElementChild,ph=box.querySelector('.ph'),art=window.SHARK_ART||{};
      [].slice.call(a.querySelectorAll('.etools,img.cust')).forEach(function(e){e.remove();});
      [a].concat([].slice.call(a.querySelectorAll('[data-eid]'))).forEach(function(e){e.removeAttribute('data-eid');});
      a.classList.remove('is-hidden','unpicked');a.classList.add('pick');
      a.setAttribute('href',x.it.o.href||('shark-product.html#'+x.cat.k+'/'+x.it.key));
      ph.innerHTML=art[String(x.it.id)]||art[SH.SEL[String(x.it.id)]]||art[x.cat.rep]||SH.GEN;
      if(picSrc(x.it.o))setPic(ph,picSrc(x.it.o));
      box.querySelector('span').textContent=SH.catName(x.cat,lang);
      a.querySelector('h3').textContent=SH.itemLabel(x.it,lang);
      grid.insertBefore(a,cards[0]);
    });
    let n=0;
    [].slice.call(grid.querySelectorAll('a.card')).forEach(function(a){
      if(a.classList.contains('unpicked'))return;
      const num=a.firstElementChild.querySelector('span[dir="ltr"]');n++;
      if(num)num.textContent=(n<10?'0':'')+n;
    });
  }
  /* ---- the two product cards in the winter section, chosen in /admin ---- */
  const winterCards=[].slice.call(document.querySelectorAll('#rCopy a'));
  function renderWinter(){
    const SH=window.SHARK,S=loadCat(),cats=SH.effective(S),hot=S.theme==='summer';
    const chosen=(hot?S.summer:S.winter)||[],defaults=hot?SH.SUMMER:SH.WINTER;
    winterCards.forEach(function(a,i){
      const own=typeof chosen[i]==='string',ref=own?chosen[i]:defaults[i],p=(ref||'').split('/');
      const cat=cats.filter(function(c){return c.k===p[0];})[0];
      const it=cat&&SH.itemsOf(S,cat).filter(function(x){return x.key===p[1];})[0];
      const show=!!it&&!it.o.hidden;
      a.classList.toggle('unpicked',!show);
      /* untouched cards keep their built-in wording */
      if(!show||(!own&&!(it.o.name&&it.o.name[lang])))return;
      const spans=a.querySelectorAll('span');
      spans[0].textContent=SH.catName(cat,lang);
      spans[1].textContent=SH.itemLabel(it,lang);
      a.setAttribute('href',it.o.href||('shark-product.html#'+cat.k+'/'+it.key));
    });
  }
  function applyMedia(){
    const L=MT[lang];
    cards.forEach(function(a,i){
      const m=media.c[i]||{};
      a.classList.toggle('is-hidden',!!m.hidden);
      a.setAttribute('href',m.href||a.__href);
      let im=a.__ph.querySelector('img.cust');
      if(m.img){if(!im){im=document.createElement('img');im.className='cust';im.setAttribute('role','presentation');a.__ph.appendChild(im);}im.src=m.img;a.__ph.querySelector('svg').style.display='none';}
      else{if(im)im.remove();a.__ph.querySelector('svg').style.display='';}
      a.__b[0].textContent=L[0];a.__b[1].textContent=L[1];a.__b[2].textContent=L[2];a.__b[3].textContent=m.hidden?L[4]:L[3];
      a.__b[1].style.display=m.img?'':'none';
    });
    renderPicked();
    renderWinter();
    logos.forEach(function(im,i){if(media.l[i]){im.src=media.l[i];im.dataset.custom='1';}else{im.src=im.__src;delete im.dataset.custom;}});
  }
  applyMedia();
  refreshPanel();gateShow();
  if(lang==='en')applyLang();else applyEdits();

  const nb=g('nightBtn');
  function setNight(on,save){document.documentElement.classList.toggle('night',on);nb.setAttribute('aria-pressed',on?'true':'false');if(save){try{localStorage.setItem('sharkNight',on?'1':'0');}catch(e){}}}
  setNight(document.documentElement.classList.contains('night'),false);

  nb.addEventListener('click',function(){setNight(!document.documentElement.classList.contains('night'),true);});
})();
