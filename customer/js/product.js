/* SHARK product page: shows one product (built-in or added by the owner) from the saved catalog data */
(function(){
const {T,SEL}=window.SHARK;const SH=window.SHARK;
const SV=window.SHARK_ART;
const g=function(i){return document.getElementById(i);};
let lang='ar';try{lang=localStorage.getItem('sharkLang')==='en'?'en':'ar';}catch(e){}
const tr=function(x){return lang==='en'&&T[x]?T[x]:x;};
const root=document.querySelector('body > div'),langBtn=g('langBtn');
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const SK='sharkCat';let S={i:{},a:{},t:{}};
try{const j=(window.SHARK_PUBLIC?((window.SHARK_DATA||{})[SK]||null):JSON.parse(localStorage.getItem(SK)||'null'));if(j&&j.i&&j.a&&j.t)S=j;}catch(e){}
const UI={ar:{back:'← رجوع',call:'اتصل للطلب',price:'السعر',specs:'المواصفات',more:'منتجات ثانية من نفس التصنيف',none:'المنتج غير موجود.',nodesc:'اتصل بنا لمعرفة التفاصيل والسعر.',newp:'منتج جديد'},
 en:{back:'← Back',call:'Call to order',price:'Price',specs:'Specifications',more:'More from this category',none:'Product not found.',nodesc:'Call us for details and price.',newp:'New product'}};
function find(){
  const m=(location.hash||'').slice(1).split('/');const CL=SH.effective(S);const cat=CL.filter(function(c){return c.k===m[0];})[0]||CL[0];const key=m[1]||'';
  const ov=S.i[cat.k]||{};
  const all=cat.items.map(function(it){const o=ov[it[1]]||{};return {key:'o'+it[1],ar:it[0],o:o,svg:SV[String(it[1])]||SV[SEL[String(it[1])]]||SV[cat.rep]||SH.GEN,added:false};})
    .concat((S.a[cat.k]||[]).map(function(a){return {key:'a'+a.n,o:a,svg:SV[cat.rep]||SH.GEN,added:true};}));
  return {cat:cat,all:all,item:all.filter(function(x){return x.key===key;})[0]};
}
function nameOf(it){const o=it.o;return (o.name&&o.name[lang])||(it.added?(o.name&&o.name.ar&&lang==='ar'?o.name.ar:UI[lang].newp):tr(it.ar));}
function el(tag,css,txt){const e=document.createElement(tag);if(css)e.style.cssText=css;if(txt!==undefined)e.textContent=txt;return e;}
function build(){
  const L=UI[lang],box=g('pMain');box.innerHTML='';
  const f=find(),it=f.item;
  const back=el('a','font-weight:600;color:#323290;align-self:flex-start',L.back);back.href='shark-category.html#'+f.cat.k;back.className='back';box.appendChild(back);
  if(!it||it.o.hidden){box.appendChild(el('p','font-size:20px',L.none));document.title='SHARK';return;}
  const o=it.o,name=nameOf(it);document.title='SHARK — '+name;
  const wrap=el('div','display:flex;flex-wrap:wrap;gap:40px;align-items:flex-start');wrap.className=RM?'':'pgIn';
  // gallery
  const gal=el('div','flex:1 1 380px;min-width:0;display:flex;flex-direction:column;gap:12px');
  const main=el('div','border-radius:24px;overflow:hidden;background:#F2F0EA;height:min(440px,80vw);display:flex;align-items:center;justify-content:center');main.className='ph';
  const pics=[];if(o.img)pics.push(o.img);(o.imgs||[]).forEach(function(d){pics.push(d);});
  function show(i){main.innerHTML='';if(pics.length){const im=document.createElement('img');im.src=pics[i];im.setAttribute('role','presentation');im.style.cssText='width:100%;height:100%;object-fit:contain';main.appendChild(im);}else{main.innerHTML=it.svg;}}
  show(0);gal.appendChild(main);
  if(pics.length>1){const th=el('div','display:flex;flex-wrap:wrap;gap:8px');pics.forEach(function(d,i){const b=el('button','border:1px solid #D6D3CB;border-radius:12px;padding:0;background:#F2F0EA;cursor:pointer;overflow:hidden;width:72px;height:72px');b.type='button';const im=document.createElement('img');im.src=d;im.setAttribute('role','presentation');im.style.cssText='width:100%;height:100%;object-fit:cover';b.appendChild(im);b.onclick=function(){show(i);};th.appendChild(b);});gal.appendChild(th);}
  // info
  const info=el('div','flex:1 1 380px;min-width:0;display:flex;flex-direction:column;gap:18px');
  info.appendChild(el('span','align-self:flex-start;background:#F2F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:600',SH.catName(f.cat,lang)));
  info.appendChild(el('h1',"margin:0;font-family:'Readex Pro',sans-serif;font-size:clamp(32px,6vw,56px);line-height:1.15;font-weight:700",name));
  if(o.price)info.appendChild(el('div','font-size:26px;font-weight:700;color:#DC5A34',o.price));
  const desc=(o.desc&&o.desc[lang])||'';info.appendChild(el('p','margin:0;font-size:18px;line-height:1.9;white-space:pre-line',desc||L.nodesc));
  const sp=(o.specs&&o.specs[lang])||'';
  if(sp){info.appendChild(el('h2','margin:6px 0 0;font-size:20px',L.specs));const tb=el('table','width:100%;border-collapse:collapse;font-size:16px');
    sp.split('\n').filter(function(x){return x.trim();}).forEach(function(line){const i=line.search(/[:：]/);const tr_=document.createElement('tr');
      const a=el('td','padding:10px 6px;border-bottom:1px solid #D6D3CB;font-weight:600;width:40%',i>0?line.slice(0,i).trim():line.trim());
      const b=el('td','padding:10px 6px;border-bottom:1px solid #D6D3CB',i>0?line.slice(i+1).trim():'');tr_.append(a,b);tb.appendChild(tr_);});info.appendChild(tb);}
  const cta=el('div','display:flex;flex-wrap:wrap;gap:12px;margin-top:8px');
  const c1=el('a',"background:#14163A;color:#FFFEFC;font-weight:600;padding:16px 28px;border-radius:999px",L.call);c1.href='tel:07837030000';cta.appendChild(c1);
  info.appendChild(cta);
  wrap.append(gal,info);box.appendChild(wrap);
  // related
  const rel=f.all.filter(function(x){return x!==it&&!x.o.hidden;}).slice(0,3);
  if(rel.length){box.appendChild(el('h2','margin:24px 0 0;font-size:24px',L.more));const grid=el('div','display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:20px');
    rel.forEach(function(r){const a=el('a','display:flex;flex-direction:column;gap:10px;color:inherit');a.className='card';a.href='#'+f.cat.k+'/'+r.key;
      const ph=el('div','border-radius:20px;overflow:hidden;background:#F2F0EA;height:220px;display:flex;align-items:center;justify-content:center');ph.className='ph';
      if(r.o.img){const im=document.createElement('img');im.src=r.o.img;im.setAttribute('role','presentation');im.style.cssText='width:100%;height:100%;object-fit:contain';ph.appendChild(im);}else ph.innerHTML=r.svg;
      a.append(ph,el('strong','font-size:17px',nameOf(r)));grid.appendChild(a);});box.appendChild(grid);}
}
function applyLang(){
  const en=lang==='en';
  document.documentElement.lang=en?'en':'ar';document.documentElement.dir=en?'ltr':'rtl';root.dir=en?'ltr':'rtl';
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){
    if(langBtn.contains(n)||n.parentNode.closest('#pMain'))continue;
    const raw=n.__ar!==undefined?n.__ar:n.nodeValue;const k=raw.trim();
    if(!T[k])continue;n.__ar=raw;n.nodeValue=en?raw.replace(k,T[k]):raw;
  }
  document.querySelectorAll('[aria-label]').forEach(function(e){const raw=e.__arL!==undefined?e.__arL:e.getAttribute('aria-label');if(T[raw]){e.__arL=raw;e.setAttribute('aria-label',en?T[raw]:raw);}});
  langBtn.textContent=en?'عربي':'EN';langBtn.lang=en?'ar':'en';
  build();
}
langBtn.addEventListener('click',function(e){e.preventDefault();lang=lang==='en'?'ar':'en';try{localStorage.setItem('sharkLang',lang);}catch(x){}applyLang();});
window.addEventListener('hashchange',function(){window.scrollTo(0,0);build();});
const nb=g('nightBtn');
function setNight(on,save){document.documentElement.classList.toggle('night',on);nb.setAttribute('aria-pressed',on?'true':'false');if(save){try{localStorage.setItem('sharkNight',on?'1':'0');}catch(e){}}}
setNight(document.documentElement.classList.contains('night'),false);
nb.addEventListener('click',function(){setNight(!document.documentElement.classList.contains('night'),true);});
applyLang();
})();
