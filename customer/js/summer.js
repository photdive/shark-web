/* SHARK summer page: fan scene, language toggle, categories list */
(function(){
  const g=(id)=>document.getElementById(id);
  const R={box:g('rBox'),fin:g('rFin'),wave:g('rWave'),blades:g('rBlades'),summer:g('summer'),scene:g('rScene'),stage:g('rStage'),svg:g('rSvg'),copy:g('rCopy'),end:g('rEnd'),ov:g('rOv'),ovB:g('rOvB')};
  let lang='ar';try{lang=localStorage.getItem('sharkLang')==='en'?'en':'ar';}catch(e){}
  const T={"التصنيفات": "Categories", "المنتجات": "Products", "الصيف": "Summer", "تواصل": "Contact", "اطلب اتصال": "Request a call", "أجهزة منزلية وإلكترونيات — بغداد": "Home appliances & electronics — Baghdad", "شارك.": "Shark.", "قوة تدوم.": "Power that lasts.", "من الثلاجة للمكيف للشاشة. أجهزة تعيش وياك سنين.": "From the fridge to the AC to the TV. Appliances that stay with you for years.", "تصفح المنتجات": "Browse products", "←": "→", "شاشات": "TVs", "أجهزة منزلية": "Home appliances", "ثلاجات": "Fridges", "طباخات": "Cookers", "مجمدات": "Freezers", "مراوح": "Fans", "مكيفات": "Air conditioners", "مكاوي": "Irons", "غسالات": "Washing machines", "موسم الصيف": "Summer season", "صيف بغداد.": "Baghdad summer.", "احنا جاهزين.": "We're ready.", "مكيفات، مبردات ومراوح تتحمل حر العراق.": "ACs, coolers and fans built for Iraq’s heat.", "سبلت عمودي 3 طن": "3-ton floor-standing split AC", "مبردات": "Air coolers", "مبردة هواء موديل 23000": "Air cooler model 23000", "هوا بارد.": "Cool air.", "صيف أهدأ.": "A calmer summer.", "مبردات ومراوح شارك": "Shark coolers and fans", "مختارة.": "Selected.", "بعناية.": "With care.", "كل المنتجات": "All products", "ثلاجة تصميم فرنسي": "French-door fridge", "شاشة 55 إنج webOS 2.0": "55\" webOS 2.0 TV", "غسالة تحميل علوي": "Top-load washer", "طباخ غاز 60×90": "60×90 gas cooker", "مكواة بخار": "Steam iron", "ثلاجة موديل 1500 فريزر علوي": "Model 1500 top-freezer fridge", "مروحة عمودية بريموت": "Standing fan with remote", "كل شي للبيت.": "Everything for the home.", "بمكان واحد.": "In one place.", "تحتاج جهاز؟": "Need an appliance?", "اتصل.": "Call.", "بغداد - الكرادة خارج - شارع المسبح": "Baghdad – Karrada Kharij – Al-Masbah St.", "شركة رؤى البيت الحديث للتجارة والمقاولات العامة والنقل العام المحدودة": "Roaa Al Bait Al Hadith Co. For Trading, General Contracting & Public Transport Ltd.", "عرض الموقع على الخريطة": "View on map", "سياسة الخصوصية": "Privacy policy", "الشروط والأحكام": "Terms & conditions", "القائمة الرئيسية": "Main menu", "مروحة تدور": "Spinning fan", "ثلاجة بابين": "Two-door fridge", "موديل 1500 فريزر علوي": "Model 1500 top freezer", "تصميم فرنسي": "French-door design", "موديل 600 باب واحد": "Model 600 single door", "مجمدة": "Freezer", "مروحة سقفية": "Ceiling fan", "مبردة 18000": "Cooler 18000", "مبردة 23000": "Cooler 23000", "وحدة داخلية": "Indoor unit", "مكيف": "Air conditioner", "غسالة حوضين": "Twin-tub washer", "تحميل علوي": "Top-load", "تصفح كل الأجهزة": "Browse all appliances"};
  const tr=(x)=>lang==='en'&&T[x]?T[x]:x;
  const st={theta:0,lastT:0,raf:0};
  const U='https://sharkintl.com/Home/',ID={'شاشة 55 إنج webOS 2.0':70,'موديل 1500 فريزر علوي':63,'ثلاجة بابين':65,'تصميم فرنسي':265,'موديل 600 باب واحد':269,'طباخ غاز 60×90':107,'مجمدة':76,'مروحة سقفية':257,'مروحة عمودية بريموت':278,'مبردة 18000':263,'مبردة 23000':261,'مكيف':72,'سبلت عمودي 3 طن':111,'وحدة داخلية':74,'مكواة بخار':109,'غسالة حوضين':244,'تحميل علوي':255};
  const raw=[['شاشات',['شاشة 55 إنج webOS 2.0']],['أجهزة منزلية',['تصفح كل الأجهزة']],['ثلاجات',['موديل 1500 فريزر علوي','ثلاجة بابين','تصميم فرنسي','موديل 600 باب واحد']],['طباخات',['طباخ غاز 60×90']],['مجمدات',['مجمدة']],['مراوح',['مروحة سقفية','مروحة عمودية بريموت','مبردة 18000','مبردة 23000']],['مكيفات',['مكيف','سبلت عمودي 3 طن','وحدة داخلية']],['مكاوي',['مكواة بخار']],['غسالات',['غسالة حوضين','تحميل علوي']]];
  let open=2;
  const list=g('catList');
  function renderCats(){
    list.innerHTML='';
    raw.forEach(function(r,i){
      const wrap=document.createElement('div');wrap.style.borderBottom='1px solid #D6D3CB';
      const b=document.createElement('button');b.type='button';b.className='row';b.setAttribute('aria-expanded',open===i);
      b.style.cssText='width:100%;background:none;border:0;cursor:pointer;padding:26px 8px;display:flex;align-items:center;gap:clamp(12px,3vw,28px);font-family:inherit;color:#14163A;text-align:start';
      const n=document.createElement('span');n.dir='ltr';n.style.cssText="font-family:'Readex Pro',sans-serif;font-size:16px;color:#6B7280;width:32px";n.textContent=String(i+1).padStart(2,'0');
      const t=document.createElement('span');t.style.cssText="flex-grow:1;font-family:'Readex Pro',sans-serif;font-size:clamp(22px,4vw,36px);font-weight:600";t.textContent=tr(r[0]);
      const p=document.createElement('span');p.setAttribute('aria-hidden','true');p.textContent='+';
      p.style.cssText='width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;transition:transform .35s,background .35s;'+(open===i?'transform:rotate(45deg);background:#323290;color:#FFFFFF':'background:#F2F0EA;color:#14163A');
      b.append(n,t,p);b.onclick=function(){open=open===i?-1:i;renderCats();};
      wrap.appendChild(b);
      if(open===i){const box=document.createElement('div');box.className='in';box.style.cssText='padding:'+(lang==='en'?'0 8px 30px min(68px,8vw)':'0 min(68px,8vw) 30px 8px')+';display:flex;flex-wrap:wrap;gap:10px';
        r[1].forEach(function(x){const a=document.createElement('a');a.href=ID[x]?U+'ViewItem/'+ID[x]:U+'ViewItemsInCategory/30/-1/1';a.textContent=tr(x);a.style.cssText='border:1px solid #D6D3CB;border-radius:999px;padding:10px 18px;font-size:15px;font-weight:500';box.appendChild(a);});
        wrap.appendChild(box);}
      list.appendChild(wrap);
    });
  }
  renderCats();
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
      if (bl && sec && scene && stage && svg && !reduce) {
        const cl = (v) => Math.max(0, Math.min(1, v));
        const r = sec.getBoundingClientRect();
        const u = cl(-r.top / Math.max(1, r.height - scene.offsetHeight));
        const a1 = cl(u / 0.3), z = cl((u - 0.3) / 0.6);
        const sm = (t) => t * t * (3 - 2 * t);
        const dt = st.lastT ? Math.min(0.05, (now - st.lastT) / 1000) : 0;
        st.lastT = now;
        const omega = (2 * Math.PI / 1.1) * (0.5 + a1 * 2.5) * (1 - 0.93 * sm(z));
        st.theta = (st.theta + omega * dt) % (2 * Math.PI);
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
          const fx0 = 109, fy0 = 64;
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
  }
  langBtn.addEventListener('click',function(e){e.preventDefault();lang=lang==='en'?'ar':'en';try{localStorage.setItem('sharkLang',lang);}catch(x){}
    if(reduce){applyLang();return;}
    root.style.transition='opacity .22s ease,filter .22s ease';root.style.opacity='0';root.style.filter='blur(4px)';
    setTimeout(function(){applyLang();window.scrollTo(window.scrollX,window.scrollY);requestAnimationFrame(function(){root.style.opacity='1';root.style.filter='none';});},230);
    setTimeout(function(){root.style.transition='';root.style.filter='';},520);
  });
  if(lang==='en')applyLang();
})();
