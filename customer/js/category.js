/* SHARK category pages: product cards, owner editing tools, page transitions */
(function(){
const {T,SEL}=window.SHARK;const SH=window.SHARK;
const SV=window.SHARK_ART;
const g=function(i){return document.getElementById(i);};
let lang='ar';try{lang=localStorage.getItem('sharkLang')==='en'?'en':'ar';}catch(e){}
const tr=function(x){return lang==='en'&&T[x]?T[x]:x;};
function catsList(){return SH.effective(S);}
function getCur(){const q=(location.hash||'').slice(1)||new URLSearchParams(location.search).get('c');const L=catsList();return L.filter(function(c){return c.k===q;})[0]||L[0];}
let cur;let animate=true;const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
window.addEventListener('hashchange',function(){cur=getCur();animate=true;window.scrollTo(0,0);build();});
const root=document.querySelector('body > div'),langBtn=g('langBtn');
const SK='sharkCat';let S={i:{},a:{},t:{}};
try{const j=(window.SHARK_PUBLIC?((window.SHARK_DATA||{})[SK]||null):JSON.parse(localStorage.getItem(SK)||'null'));if(j&&j.i&&j.a&&j.t)S=j;}catch(e){}
cur=getCur();
function save(){try{localStorage.setItem(SK,JSON.stringify(S));return true;}catch(x){alert(lang==='en'?'Not enough browser storage for this picture. Try a smaller one.':'مساحة المتصفح ما تكفي لهذي الصورة. جرّب صورة أصغر.');return false;}}
const UI={ar:{pic:'🖼 غيّر الصورة',orig:'↺ الأصلية',link:'🔗 الرابط',hide:'👁 إخفاء',show:'👁 إظهار',del:'🗑 حذف',lp:'الصق رابط المنتج',edit:'تعديل',done:'تم',add:'+ أضف منتج',reset:'إعادة ضبط',hint:'اضغط على أي عنوان لتعديله',newp:'منتج جديد',conf:'حذف كل تعديلاتك وإضافاتك؟',back:'← كل التصنيفات',all:'شوف كل شي على موقع شارك'},
 en:{pic:'🖼 Change picture',orig:'↺ Original',link:'🔗 Link',hide:'👁 Hide',show:'👁 Show',del:'🗑 Delete',lp:'Paste the product link',edit:'Edit',done:'Done',add:'+ Add product',reset:'Reset edits',hint:'Click any title to edit it',newp:'New product',conf:'Remove all your edits and added products?',back:'← All categories',all:'See everything on sharkintl.com'}};
let editing=false;
function items(){
  const ov=S.i[cur.k]||{};
  const base=cur.items.map(function(it){const o=ov[it[1]]||{};return {key:'o'+it[1],ar:it[0],id:it[1],o:o,href:'shark-product.html#'+cur.k+'/o'+it[1],svg:SV[String(it[1])]||SV[SEL[String(it[1])]]||SV[cur.rep]||SH.GEN,added:false};});
  const add=(S.a[cur.k]||[]).map(function(a){return {key:'a'+a.n,added:true,o:a,href:'shark-product.html#'+cur.k+'/a'+a.n,svg:SV[cur.rep]||SH.GEN};});
  return base.concat(add);
}
function rec(it){if(it.added)return it.o;const m=S.i[cur.k]=S.i[cur.k]||{};return m[it.id]=m[it.id]||{};}
function pickImage(cb){const f=document.createElement('input');f.type='file';f.accept='image/*';
  f.onchange=function(){const file=f.files&&f.files[0];if(!file)return;const fr=new FileReader();fr.onload=function(){const im=new Image();im.onload=function(){
    const m=Math.min(1,800/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/webp',.85));};im.src=fr.result;};fr.readAsDataURL(file);};f.click();}
function mb(t,label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();fn();});t.appendChild(b);}
function editable(el,onsave){el.addEventListener('click',function(e){if(!editing)return;e.preventDefault();if(el.isContentEditable)return;try{el.contentEditable='plaintext-only';}catch(x){}if(!el.isContentEditable)el.contentEditable='true';el.focus();});
  el.addEventListener('focusout',function(){if(!el.isContentEditable)return;const t=el.innerText.replace(/\u00a0/g,' ').trim();el.contentEditable='false';if(t){onsave(t);save();}build();});
  el.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();el.blur();}});}

const DT={ar:{btn:'📝 التفاصيل',title:'تفاصيل المنتج',name:'الاسم',price:'السعر (مثال: 1,250,000 د.ع)',desc:'الوصف',specs:'المواصفات (سطر لكل مواصفة، مثال: القدرة: 1200 واط)',imgs:'صور إضافية',addimg:'+ أضف صور',link:'رابط خارجي (اختياري، يستبدل صفحة المنتج)',save:'حفظ',cancel:'إلغاء'},
 en:{btn:'📝 Details',title:'Product details',name:'Name',price:'Price (e.g. 1,250,000 IQD)',desc:'Description',specs:'Specifications (one per line, e.g. Power: 1200 W)',imgs:'Extra pictures',addimg:'+ Add pictures',link:'External link (optional, replaces the product page)',save:'Save',cancel:'Cancel'}};
function pickImages(cb){const f=document.createElement('input');f.type='file';f.accept='image/*';f.multiple=true;
  f.onchange=function(){const files=[].slice.call(f.files||[]);if(!files.length)return;const out=[];let left=files.length;
    files.forEach(function(file,i){const fr=new FileReader();fr.onload=function(){const im=new Image();im.onload=function(){
      const m=Math.min(1,800/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);out[i]=c.toDataURL('image/webp',.85);if(--left===0)cb(out);};im.src=fr.result;};fr.readAsDataURL(file);});};f.click();}
function openDetails(it){
  const o=it.o,D=DT[lang],name0=(o.name&&o.name[lang])||(it.added?UI[lang].newp:tr(it.ar));
  const imgs=(o.imgs||[]).slice();
  const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:10001;background:rgba(11,13,38,.62);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px';
  const box=document.createElement('div');box.dir=lang==='en'?'ltr':'rtl';box.style.cssText='background:#FFFEFC;color:#14163A;border-radius:24px;padding:24px;width:min(560px,100%);display:flex;flex-direction:column;gap:12px;font-family:"IBM Plex Sans Arabic",sans-serif';
  const fs='width:100%;padding:11px 14px;border:1px solid #D6D3CB;border-radius:12px;font:inherit;background:#fff;color:#14163A';
  function field(label,el){const l=document.createElement('label');l.style.cssText='display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14px';l.append(label,el);box.appendChild(l);return el;}
  const h=document.createElement('h2');h.textContent=D.title;h.style.cssText='margin:0;font-size:22px';box.appendChild(h);
  const fn=document.createElement('input');fn.style.cssText=fs;fn.value=name0;field(D.name,fn);
  const fp=document.createElement('input');fp.style.cssText=fs;fp.value=o.price||'';field(D.price,fp);
  const fd=document.createElement('textarea');fd.rows=3;fd.style.cssText=fs;fd.value=(o.desc&&o.desc[lang])||'';field(D.desc,fd);
  const fsx=document.createElement('textarea');fsx.rows=5;fsx.style.cssText=fs;fsx.value=(o.specs&&o.specs[lang])||'';field(D.specs,fsx);
  const th=document.createElement('div');th.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
  function drawThumbs(){th.innerHTML='';imgs.forEach(function(d,i){const w=document.createElement('div');w.style.cssText='position:relative';const im=document.createElement('img');im.src=d;im.setAttribute('role','presentation');im.style.cssText='width:72px;height:72px;object-fit:cover;border-radius:10px;border:1px solid #D6D3CB';const x=document.createElement('button');x.type='button';x.textContent='×';x.style.cssText='position:absolute;top:-6px;inset-inline-end:-6px;border:0;border-radius:50%;width:22px;height:22px;background:#DC5A34;color:#fff;cursor:pointer';x.onclick=function(){imgs.splice(i,1);drawThumbs();};w.append(im,x);th.appendChild(w);});}
  drawThumbs();
  const ib=document.createElement('button');ib.type='button';ib.textContent=D.addimg;ib.style.cssText='align-self:flex-start;border:1px solid #D6D3CB;background:#F2F0EA;color:#14163A;border-radius:999px;padding:8px 16px;font:600 14px inherit;font-family:inherit;cursor:pointer';
  ib.onclick=function(){pickImages(function(arr){arr.forEach(function(d){imgs.push(d);});drawThumbs();});};
  const iw=document.createElement('div');iw.style.cssText='display:flex;flex-direction:column;gap:8px;font-weight:600;font-size:14px';iw.append(D.imgs,th,ib);box.appendChild(iw);
  const fl=document.createElement('input');fl.style.cssText=fs;fl.dir='ltr';fl.value=o.href||'';field(D.link,fl);
  const row=document.createElement('div');row.style.cssText='display:flex;gap:10px;justify-content:flex-end';
  const bsv=document.createElement('button');bsv.type='button';bsv.textContent=D.save;bsv.style.cssText='border:0;border-radius:999px;padding:11px 24px;background:#14163A;color:#fff;font:600 15px inherit;font-family:inherit;cursor:pointer';
  const bc=document.createElement('button');bc.type='button';bc.textContent=D.cancel;bc.style.cssText='border:1px solid #D6D3CB;border-radius:999px;padding:11px 24px;background:transparent;color:inherit;font:600 15px inherit;font-family:inherit;cursor:pointer';
  row.append(bc,bsv);box.appendChild(row);ov.appendChild(box);document.body.appendChild(ov);
  bc.onclick=function(){ov.remove();};
  bsv.onclick=function(){
    const r=rec(it);const nm=fn.value.trim();if(nm){r.name=r.name||{};r.name[lang]=nm;}
    r.price=fp.value.trim();r.desc=r.desc||{};r.desc[lang]=fd.value.trim();r.specs=r.specs||{};r.specs[lang]=fsx.value.trim();
    r.imgs=imgs;const lv=fl.value.trim();if(lv)r.href=lv;else delete r.href;
    if(save()){ov.remove();build();}};
  ov.addEventListener('mousedown',function(e){if(e.target===ov)ov.remove();});
}
function build(){
  const en=lang==='en',L=UI[lang];
  const t=S.t[cur.k]&&S.t[cur.k][lang];
  const h=g('cTitle');h.textContent=t||SH.catName(cur,lang);
  const list=items();const vis=list.filter(function(it){return !it.o.hidden;}).length;
  g('cCount').textContent=en?(vis+(vis===1?' product':' products')):(vis+' '+(vis===1?'منتج':'منتجات'));
  g('cBack').textContent=L.back;
  document.title='SHARK — '+(t||SH.catName(cur,lang));
  const grid=g('cGrid');grid.innerHTML='';
  list.forEach(function(it,i){
    const o=it.o;
    const a=document.createElement('a');a.className='card'+(o.hidden?' is-hidden':'');a.href=o.href||it.href;if(o.href&&/^https?:/.test(o.href)){a.target='_blank';a.rel='noopener';}
    a.style.cssText='display:flex;flex-direction:column;gap:16px;color:#14163A';
    const body=o.img?'<img class="cust" role="presentation" src="'+o.img+'">':it.svg;
    a.innerHTML='<div style="border-radius:24px;overflow:hidden;background:#F2F0EA;height:340px;position:relative"><div class="ph" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center">'+body+'</div><span dir="ltr" style="position:absolute;top:18px;left:18px;font-family:\'Readex Pro\',sans-serif;font-size:15px;font-weight:600;color:#6B7280">'+String(i+1).padStart(2,'0')+'</span><div class="etools"></div></div><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:0 4px"><h3 style="margin:0;font-size:20px;font-weight:600;line-height:1.5"></h3><span aria-hidden="true" style="flex-shrink:0;width:44px;height:44px;border-radius:50%;border:1px solid #D6D3CB;display:flex;align-items:center;justify-content:center;font-size:18px">'+(en?'→':'←')+'</span></div>';
    const h3=a.querySelector('h3');h3.dataset.t='1';
    h3.textContent=(o.name&&o.name[lang])||(it.added?(o.name&&o.name.ar?(en?L.newp:o.name.ar):L.newp):tr(it.ar));
    editable(h3,function(v){const r=rec(it);r.name=r.name||{};r.name[lang]=v;});
    const tools=a.querySelector('.etools');
    mb(tools,L.pic,function(){pickImage(function(d){rec(it).img=d;if(save())build();});});
    if(o.img)mb(tools,L.orig,function(){delete rec(it).img;save();build();});
    mb(tools,DT[lang].btn,function(){openDetails(it);});
    mb(tools,L.link,function(){const v=prompt(L.lp,o.href||it.href);if(v&&v.trim()){rec(it).href=v.trim();save();build();}});
    mb(tools,o.hidden?L.show:L.hide,function(){const r=rec(it);r.hidden=!r.hidden;save();build();});
    if(it.added)mb(tools,L.del,function(){S.a[cur.k]=(S.a[cur.k]||[]).filter(function(x){return 'a'+x.n!==it.key;});save();build();});
    a.addEventListener('click',function(e){if(editing)e.preventDefault();});
    if(animate&&!RM){a.style.animation='catCard .5s cubic-bezier(.2,.7,.2,1) both';a.style.animationDelay=(80+i*70)+'ms';}
    grid.appendChild(a);
  });
  if(animate&&!RM){const t=g('cTitle');t.style.animation='none';void t.offsetWidth;t.style.animation='pgIn .5s cubic-bezier(.2,.7,.2,1) both';}
  animate=false;
  const nav=g('cNav');nav.innerHTML='';
  catsList().forEach(function(c){const a=document.createElement('a');a.href='#'+c.k;a.textContent=SH.catName(c,lang);a.className='chip';
    a.style.cssText='border:1px solid #D6D3CB;border-radius:999px;padding:10px 18px;font-size:15px;font-weight:500'+(c===cur?';background:#DC5A34;border-color:#DC5A34;color:#fff':'');nav.appendChild(a);});
  eb.textContent=editing?L.done:'✎ '+L.edit;ab.textContent=L.add;rb.textContent=L.reset;hint.textContent=L.hint;
  ab.style.display=rb.style.display=hint.style.display=editing?'inline-block':'none';
  
}
const panel=document.createElement('div');panel.style.cssText='position:fixed;bottom:16px;inset-inline-start:16px;z-index:10000;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font:600 14px "IBM Plex Sans Arabic",sans-serif';
const bs='border:0;border-radius:999px;padding:10px 16px;font:inherit;cursor:pointer;box-shadow:0 6px 20px rgba(20,22,58,.28)';
function pb(st){const b=document.createElement('button');b.type='button';b.style.cssText=bs+';'+st;panel.appendChild(b);return b;}
const eb=pb('background:#14163A;color:#FFFEFC'),ab=pb('background:#DC5A34;color:#fff;display:none'),rb=pb('background:#FFFEFC;color:#14163A;display:none');
const adm=document.createElement('a');adm.href='admin/index.html';adm.textContent='⚙';adm.title='Admin';adm.style.cssText=bs+';background:#FFFEFC;color:#14163A;text-decoration:none';panel.appendChild(adm);
const hint=document.createElement('span');hint.style.cssText='display:none;background:#FFFEFC;color:#14163A;border-radius:999px;padding:10px 14px;box-shadow:0 6px 20px rgba(20,22,58,.28);font-weight:500';panel.appendChild(hint);document.body.appendChild(panel);panel.style.display='none';
function gateOff(){if(editing){editing=false;document.documentElement.classList.remove('editing');build();}}

  /* ---- owner-only gate: editing tools exist only on the owner's computer, never in the customer pages ---- */
  function adminOK(){if(window.SHARK_PUBLIC)return false;const h=location.hostname,pr=location.protocol;return pr==='file:'||pr==='claude-preview-page:'||h==='localhost'||h==='127.0.0.1'||h==='[::1]';}
  function gateShow(){const ok=adminOK();panel.style.display=ok?'flex':'none';if(!ok)gateOff();}
eb.addEventListener('click',function(){editing=!editing;document.documentElement.classList.toggle('editing',editing);build();});
ab.addEventListener('click',function(){const L=UI;const arr=S.a[cur.k]=S.a[cur.k]||[];const n=Date.now();arr.push({n:n,name:{ar:L.ar.newp,en:L.en.newp}});if(save())build();});
rb.addEventListener('click',function(){if(!confirm(UI[lang].conf))return;S={i:{},a:{},t:{}};try{localStorage.removeItem(SK);}catch(e){}build();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&editing){editing=false;document.documentElement.classList.remove('editing');build();}});
editable(g('cTitle'),function(v){S.t[cur.k]=S.t[cur.k]||{};S.t[cur.k][lang]=v;});
function applyLang(){
  const en=lang==='en';
  document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl';root.dir=en?'ltr':'rtl';
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){
    if(langBtn.contains(n)||n.parentNode.closest('#cMain'))continue;
    const raw=n.__ar!==undefined?n.__ar:n.nodeValue;const k=raw.trim();
    if(!T[k])continue;n.__ar=raw;n.nodeValue=en?raw.replace(k,T[k]):raw;
  }
  document.querySelectorAll('[aria-label]').forEach(function(e){const raw=e.__arL!==undefined?e.__arL:e.getAttribute('aria-label');if(T[raw]){e.__arL=raw;e.setAttribute('aria-label',en?T[raw]:raw);}});
  langBtn.textContent=en?'عربي':'EN';langBtn.lang=en?'ar':'en';
  build();
}
langBtn.addEventListener('click',function(e){e.preventDefault();lang=lang==='en'?'ar':'en';try{localStorage.setItem('sharkLang',lang);}catch(x){}applyLang();});
const nb=g('nightBtn');
function setNight(on,save){document.documentElement.classList.toggle('night',on);nb.setAttribute('aria-pressed',on?'true':'false');if(save){try{localStorage.setItem('sharkNight',on?'1':'0');}catch(e){}}}
setNight(document.documentElement.classList.contains('night'),false);
nb.addEventListener('click',function(){setNight(!document.documentElement.classList.contains('night'),true);});
applyLang();gateShow();
try{if(sessionStorage.getItem('sharkNav')&&!RM){root.classList.add('pgIn');}sessionStorage.removeItem('sharkNav');}catch(e){}
window.addEventListener('pageshow',function(){root.classList.remove('pgOut');});
document.addEventListener('click',function(e){const a=e.target.closest&&e.target.closest('a[href^="shark-website-winter.html"]');if(!a||editing||RM||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();try{sessionStorage.setItem('sharkNav','1');}catch(x){}root.classList.add('pgOut');setTimeout(function(){location.href=a.getAttribute('href');},230);});
})();
