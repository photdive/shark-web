/* Shared catalog data: translations, category list and the built-in products. */
(function(){
const T={"التصنيفات": "Categories", "المنتجات": "Products", "الصيف": "Summer", "تواصل": "Contact", "اطلب اتصال": "Request a call", "أجهزة منزلية وإلكترونيات — بغداد": "Home appliances & electronics — Baghdad", "شارك.": "Shark.", "قوة تدوم.": "Power that lasts.", "من الثلاجة للمكيف للشاشة. أجهزة تعيش وياك سنين.": "From the fridge to the AC to the TV. Appliances that stay with you for years.", "تصفح المنتجات": "Browse products", "←": "→", "شاشات": "TVs", "أجهزة منزلية": "Home appliances", "ثلاجات": "Fridges", "طباخات": "Cookers", "مجمدات": "Freezers", "مراوح": "Fans", "مكيفات": "Air conditioners", "مكاوي": "Irons", "غسالات": "Washing machines", "موسم الشتاء": "Winter season", "شتاء بغداد.": "Baghdad winter.", "احنا جاهزين.": "We're ready.", "طباخات وغسالات وثلاجات تخلي بيتك دافي وشتاءك أسهل.": "Cookers, washers and fridges that keep your home warm and your winter easier.", "سبلت عمودي 3 طن": "3-ton floor-standing split AC", "مبردات": "Air coolers", "مبردة هواء موديل 23000": "Air cooler model 23000", "بيت دافي.": "A warm home.", "شتاء أهدأ.": "A calmer winter.", "طباخات وغسالات شارك": "Shark cookers and washers", "مختارة.": "Selected.", "بعناية.": "With care.", "كل المنتجات": "All products", "ثلاجة تصميم فرنسي": "French-door fridge", "شاشة 55 إنج webOS 2.0": "55\" webOS 2.0 TV", "غسالة تحميل علوي": "Top-load washer", "طباخ غاز 60×90": "60×90 gas cooker", "مكواة بخار": "Steam iron", "ثلاجة موديل 1500 فريزر علوي": "Model 1500 top-freezer fridge", "مروحة عمودية بريموت": "Standing fan with remote", "كل شي للبيت.": "Everything for the home.", "بمكان واحد.": "In one place.", "تحتاج جهاز؟": "Need an appliance?", "اتصل.": "Call.", "بغداد - الكرادة خارج - شارع المسبح": "Baghdad – Karrada Kharij – Al-Masbah St.", "شركة رؤى البيت الحديث للتجارة والمقاولات العامة والنقل العام المحدودة": "Roaa Al Bait Al Hadith Co. For Trading, General Contracting & Public Transport Ltd.", "عرض الموقع على الخريطة": "View on map", "سياسة الخصوصية": "Privacy policy", "الشروط والأحكام": "Terms & conditions", "القائمة الرئيسية": "Main menu", "مروحة تدور": "Spinning fan", "ثلاجة بابين": "Two-door fridge", "موديل 1500 فريزر علوي": "Model 1500 top freezer", "تصميم فرنسي": "French-door design", "موديل 600 باب واحد": "Model 600 single door", "مجمدة": "Freezer", "مروحة سقفية": "Ceiling fan", "مبردة 18000": "Cooler 18000", "مبردة 23000": "Cooler 23000", "وحدة داخلية": "Indoor unit", "مكيف": "Air conditioner", "غسالة حوضين": "Twin-tub washer", "تحميل علوي": "Top-load", "تصفح كل الأجهزة": "Browse all appliances", "الشتاء": "Winter", "مدفأة حطب": "Fireplace", "الوضع الليلي": "Night mode"};
const U='https://sharkintl.com/Home/';
const CATS=[
 {k:'tvs',ar:'شاشات',rep:'70',cat:30,items:[['شاشة 55 إنج webOS 2.0',70]]},
 {k:'home',ar:'أجهزة منزلية',rep:'109',cat:30,all:true,items:[]},
 {k:'fridges',ar:'ثلاجات',rep:'63',cat:30,items:[['موديل 1500 فريزر علوي',63],['ثلاجة بابين',65],['تصميم فرنسي',265],['موديل 600 باب واحد',269]]},
 {k:'cookers',ar:'طباخات',rep:'107',cat:36,items:[['طباخ غاز 60×90',107]]},
 {k:'freezers',ar:'مجمدات',rep:'63',cat:30,items:[['مجمدة',76]]},
 {k:'fans',ar:'مراوح',rep:'278',cat:30,items:[['مروحة سقفية',257],['مروحة عمودية بريموت',278],['مبردة 18000',263],['مبردة 23000',261]]},
 {k:'acs',ar:'مكيفات',rep:'111',cat:45,items:[['مكيف',72],['سبلت عمودي 3 طن',111],['وحدة داخلية',74]]},
 {k:'irons',ar:'مكاوي',rep:'109',cat:30,items:[['مكواة بخار',109]]},
 {k:'washers',ar:'غسالات',rep:'255',cat:216,items:[['غسالة حوضين',244],['تحميل علوي',255]]}
];
const ALLN={'70':'شاشة 55 إنج webOS 2.0','255':'تحميل علوي','265':'تصميم فرنسي','63':'موديل 1500 فريزر علوي','107':'طباخ غاز 60×90','109':'مكواة بخار','111':'سبلت عمودي 3 طن','261':'مبردة 23000','278':'مروحة عمودية بريموت'};
CATS[1].items=Object.keys(ALLN).map(function(id){return [ALLN[id],+id];});
const SEL={'63':'63','65':'63','76':'63','269':'63','72':'111','74':'111','257':'278','263':'261','244':'255'};
/* The «مختارة. بعناية.» section on the home page. These built-ins are in it until the owner says otherwise (o.sel). */
const HOME=[107,255,265,63,70,109,111,261,278];
/* The two product cards in the winter section: S.winter = ['cat/key', 'cat/key'], '' = no card. */
const WINTER=['cookers/o107','washers/o244'];
const SUMMER=['acs/o111','fans/o261'];   /* same two cards while the summer theme is on (S.summer) */
function isPicked(it,catKey){return typeof it.o.sel==='boolean'?it.o.sel:(!it.added&&catKey!=='home'&&HOME.indexOf(it.id)>=0);}
/* Categories after the owner's changes. S.cat = {a:[{k,ar,en}] added, h:[keys] removed built-ins, n:{key:{ar,en}} renamed, o:[keys] order}. */
function effective(S){
  const c=(S&&S.cat)||{},hid=c.h||[],nm=c.n||{};
  const base=CATS.filter(function(x){return hid.indexOf(x.k)<0;}).map(function(x){const o=nm[x.k]||{};return Object.assign({},x,{ar:o.ar||x.ar,en:o.en||T[x.ar]||x.ar,orig:x.ar,added:false});});
  const add=(c.a||[]).map(function(x){return {k:x.k,ar:x.ar,en:x.en||x.ar,rep:null,items:[],added:true};});
  const all=base.concat(add),ord=c.o||[];
  const rank=function(x){const p=ord.indexOf(x.k);return p<0?1000+all.indexOf(x):p;};
  return all.slice().sort(function(a,b){return rank(a)-rank(b);});
}
function catName(c,lang){return lang==='en'?(c.en||c.ar):c.ar;}
/* Products of one category: built-in ones plus the ones the owner added (hidden ones included; check .o.hidden). */
function itemsOf(S,cat){
  const ov=(S.i&&S.i[cat.k])||{};
  const base=cat.items.map(function(it){return {key:'o'+it[1],id:it[1],ar:it[0],o:ov[it[1]]||{},added:false};});
  const add=((S.a&&S.a[cat.k])||[]).map(function(a){return {key:'a'+a.n,o:a,added:true};});
  return base.concat(add);
}
function itemLabel(it,lang){
  const n=it.o.name&&it.o.name[lang];if(n)return n;
  if(it.added)return (it.o.name&&(it.o.name.ar||it.o.name.en))||(lang==='en'?'New product':'منتج جديد');
  return lang==='en'?(T[it.ar]||it.ar):it.ar;
}
const GEN='<svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label=""><rect x="20" y="30" width="80" height="64" rx="10" fill="none" stroke="#9AA0B4" stroke-width="5"/><path d="M20 52h80" stroke="#9AA0B4" stroke-width="5"/><circle cx="60" cy="74" r="8" fill="#9AA0B4"/></svg>';
window.SHARK={T:T,U:U,CATS:CATS,SEL:SEL,effective:effective,catName:catName,itemsOf:itemsOf,itemLabel:itemLabel,isPicked:isPicked,WINTER:WINTER,SUMMER:SUMMER,GEN:GEN};
})();
