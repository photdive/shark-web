/* SHARK /admin: sign-in + product manager (add / edit / remove).
   Data lives in this browser (localStorage "sharkCat"); "Publish" downloads site-data.js for the public site. */
(function () {
  var CATS = window.SHARK.CATS, T = window.SHARK.T, SEL = window.SHARK.SEL, ART = window.SHARK_ART || {};
  var KEYS = ['sharkEdits', 'sharkMedia', 'sharkCat'];
  var USER_KEY = 'sharkAdminUser', SESSION_KEY = 'sharkAdminIn';
  var app = document.getElementById('app');
  var SH = window.SHARK;
  var cur = CATS[0].k;
  var API = '../api.php';
  var mode = 'local';          // 'server' when api.php answers (HostGator), otherwise this browser only
  var pulled = false;
  var DB = {}, serverUser = '', serverAuthed = false, serverSetup = false;

  /* ---------- helpers ---------- */
  function h(tag, attrs) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null) continue;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return e;
  }
  function toast(msg) {
    var old = document.querySelector('.toast'); if (old) old.remove();
    var t = h('div', { class: 'toast', text: msg });
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }

  /* ---------- server API (api.php) ---------- */
  function api(action, payload) {
    var opt = { credentials: 'same-origin' };
    if (payload) { opt.method = 'POST'; opt.headers = { 'Content-Type': 'application/json', 'X-Requested-With': 'shark' }; opt.body = JSON.stringify(payload); }
    return fetch(API + '?action=' + action, opt).then(function (r) {
      return r.json().then(function (j) { j.status = r.status; return j; }, function () { return { ok: false, status: r.status, error: 'bad response' }; });
    });
  }
  var pushing = false, again = false;
  function push() {
    if (pushing) { again = true; return; }
    pushing = true; again = false;
    api('save', { action: 'save', data: DB }).then(function (r) {
      pushing = false;
      if (r.status === 401) { serverAuthed = false; alert('انتهت الجلسة. سجّل دخول من جديد.'); render(); return; }
      if (!r.ok) { alert('ما انحفظ على السيرفر: ' + (r.error || r.status)); return; }
      toast('تم الحفظ — الموقع تحدّث');
      if (again) push();
    }, function () { pushing = false; alert('ما كدرت أوصل للسيرفر. تأكد من الإنترنت وحاول مرة ثانية.'); });
  }
  var store = {
    get: function (k) { return mode === 'server' ? (DB[k] || null) : lsGet(k); },
    set: function (k, v) { if (mode === 'server') { DB[k] = v; push(); } else { localStorage.setItem(k, JSON.stringify(v)); SharkGH.publish(); } },
    replaceAll: function (obj) {
      if (mode === 'server') { DB = {}; KEYS.forEach(function (k) { if (obj[k]) DB[k] = obj[k]; }); push(); }
      else { KEYS.forEach(function (k) { if (obj[k]) localStorage.setItem(k, JSON.stringify(obj[k])); else localStorage.removeItem(k); }); SharkGH.publish(); }
    }
  };

  /* ---------- sign-in ---------- */
  function hash(user, pass, salt) {
    var s = salt + '|' + user.toLowerCase() + '|' + pass;
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      });
    }
    var a = 5381, b = 52711;
    for (var i = 0; i < s.length; i++) { a = ((a * 33) ^ s.charCodeAt(i)) >>> 0; b = ((b * 31) + s.charCodeAt(i)) >>> 0; }
    return Promise.resolve('f' + a.toString(16) + b.toString(16));
  }
  function authScreen() {
    var srv = mode === 'server';
    var acct = srv ? null : lsGet(USER_KEY), setup = srv ? serverSetup : !acct;
    var code = (srv && setup) ? h('input', { placeholder: 'كود الإعداد (من ملف config.php)', dir: 'ltr', autocomplete: 'off' }) : null;
    var u = h('input', { autocomplete: 'username', placeholder: 'اسم المستخدم', dir: 'ltr' });
    var p = h('input', { type: 'password', autocomplete: setup ? 'new-password' : 'current-password', placeholder: 'كلمة السر', dir: 'ltr' });
    var p2 = setup ? h('input', { type: 'password', autocomplete: 'new-password', placeholder: 'أعد كتابة كلمة السر', dir: 'ltr' }) : null;
    var err = h('div', { class: 'err' });
    function go(ev) {
      ev.preventDefault();
      var user = u.value.trim(), pass = p.value;
      if (!user || !pass) { err.textContent = 'اكتب اسم المستخدم وكلمة السر.'; return; }
      if (srv) {
        if (setup && pass.length < 6) { err.textContent = 'كلمة السر لازم 6 أحرف على الأقل.'; return; }
        if (setup && pass !== p2.value) { err.textContent = 'كلمتا السر مو متطابقتين.'; return; }
        var pl = setup ? { action: 'setup', code: code.value.trim(), user: user, pass: pass } : { action: 'login', user: user, pass: pass };
        err.textContent = '';
        api(setup ? 'setup' : 'login', pl).then(function (r) {
          if (!r.ok) { err.textContent = r.error === 'Wrong setup code' ? 'كود الإعداد غلط.' : (r.status === 401 ? 'اسم المستخدم أو كلمة السر غلط.' : (r.status === 429 ? 'محاولات كثيرة. انتظر 15 دقيقة.' : (r.error || 'صار خطأ'))); return; }
          serverUser = r.user; serverAuthed = true; serverSetup = false; enterServer();
        }, function () { err.textContent = 'ما كدرت أوصل للسيرفر.'; });
        return;
      }
      if (setup) {
        if (pass.length < 6) { err.textContent = 'كلمة السر لازم 6 أحرف على الأقل.'; return; }
        if (pass !== p2.value) { err.textContent = 'كلمتا السر مو متطابقتين.'; return; }
        var salt = String(Math.random()).slice(2) + Date.now();
        hash(user, pass, salt).then(function (hh) {
          try { localStorage.setItem(USER_KEY, JSON.stringify({ u: user, s: salt, h: hh })); } catch (e) { err.textContent = 'المتصفح ما يسمح بالحفظ.'; return; }
          sessionStorage.setItem(SESSION_KEY, '1'); render();
        });
      } else {
        hash(user, pass, acct.s).then(function (hh) {
          if (user.toLowerCase() === acct.u.toLowerCase() && hh === acct.h) { sessionStorage.setItem(SESSION_KEY, '1'); render(); }
          else err.textContent = 'اسم المستخدم أو كلمة السر غلط.';
        });
      }
    }
    var form = h('form', { class: 'box', onsubmit: go },
      h('img', { class: 'logo', src: 'logo.png', alt: 'SHARK' }),
      h('h1', { text: setup ? 'إنشاء حساب الأدمن' : 'دخول الأدمن' }),
      h('p', { text: setup ? (srv ? 'أول مرة: اكتب كود الإعداد الموجود بملف config.php، واختر اسم مستخدم وكلمة سر.' : 'أول مرة بهذا المتصفح: اختر اسم مستخدم وكلمة سر. راح تحتاجهم كل مرة تدخل.') : 'ادخل لإدارة المنتجات.' }),
      u, p, p2, code, err,
      h('button', { type: 'submit', text: setup ? 'إنشاء الحساب' : 'دخول' }));
    app.innerHTML = '';
    app.appendChild(h('div', { class: 'center' }, form));
    u.focus();
  }

  /* ---------- data ---------- */
  function load() {
    var j = store.get('sharkCat');
    return (j && j.i && j.a && j.t) ? j : { i: {}, a: {}, t: {} };
  }
  function save(S) {
    try { store.set('sharkCat', S); return true; }
    catch (e) { alert('مساحة المتصفح ما تكفي. جرّب صور أصغر أو أقل.'); return false; }
  }
  function catOf(k) { var L = SH.effective(load()); return L.filter(function (c) { return c.k === k; })[0] || L[0]; }
  function itemsOf(S, cat) {
    var ov = S.i[cat.k] || {};
    var base = cat.items.map(function (it) {
      return { key: 'o' + it[1], added: false, id: it[1], ar: it[0], o: ov[it[1]] || {}, art: ART[String(it[1])] || ART[SEL[String(it[1])]] || ART[cat.rep] || SH.GEN };
    });
    var add = (S.a[cat.k] || []).map(function (a) { return { key: 'a' + a.n, added: true, o: a, art: ART[cat.rep] || SH.GEN }; });
    return base.concat(add);
  }
  function nameOf(it, lg) {
    var n = it.o.name && it.o.name[lg];
    if (n) return n;
    if (it.added) return (it.o.name && (it.o.name.ar || it.o.name.en)) || 'منتج جديد';
    return lg === 'en' ? (T[it.ar] || it.ar) : it.ar;
  }

  /* ---------- images ---------- */
  /* With a server or GitHub connected, each picture is saved as its own file and only its path is kept. */
  function storeImages(list, cb) {
    var put = mode === 'server'
      ? function (d) { return api('upload', { action: 'upload', image: d }).then(function (r) { if (!r.ok) throw new Error(r.error); return r.path; }); }
      : (SharkGH.connected() ? SharkGH.upload : null);
    if (!put) { cb(list); return; }
    toast('جاري رفع الصور…');
    var done = [];
    list.reduce(function (p, d) { return p.then(function () { return put(d).then(function (path) { done.push(path); }); }); }, Promise.resolve())
      .then(function () { toast('تم رفع الصور'); cb(done); },
        function () { alert('ما انرفعت كل الصور. تأكد من الإنترنت والرمز وحاول مرة ثانية.'); if (done.length) cb(done); });
  }
  function imgSrc(v) {
    if (v.indexOf('data/img/') !== 0) return v;
    return (mode !== 'server' && SharkGH.imageUrl(v)) || '../' + v;
  }
  /* "remove background" is on unless the owner switched it off on this device */
  function bgOn() { try { return localStorage.getItem('sharkBg') !== '0'; } catch (e) { return true; } }
  function bgCheck() {
    if (!(window.SharkBG && SharkBG.available())) return null;
    var c = h('input', { type: 'checkbox' });
    c.checked = bgOn();
    c.addEventListener('change', function () { try { localStorage.setItem('sharkBg', c.checked ? '1' : '0'); } catch (e) {} });
    return h('label', { class: 'check' }, c, 'شيل خلفية الصور وخليها بيضا بنفس القياس');
  }
  function plain(im, max) {
    var m = Math.min(1, (max || 800) / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.round(im.width * m); c.height = Math.round(im.height * m);
    var g = c.getContext('2d');
    g.drawImage(im, 0, 0, c.width, c.height);
    var url = c.toDataURL('image/webp', .82);
    if (url.indexOf('data:image/webp') !== 0) {          // Safari cannot write WebP: use JPEG on white
      g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      url = c.toDataURL('image/jpeg', .82);
    }
    return url;
  }
  function decode(file) {
    return new Promise(function (yes, no) {
      var fr = new FileReader();
      fr.onerror = no;
      fr.onload = function () { var im = new Image(); im.onload = function () { yes(im); }; im.onerror = no; im.src = fr.result; };
      fr.readAsDataURL(file);
    });
  }
  /* shows what came out next to what went in, so a bad cut never reaches the site unseen */
  function reviewBg(items, done) {
    var rows = items.map(function (x) {
      function option(src, text, cleaned) {
        var b = h('button', { type: 'button', class: 'opt' }, h('img', { src: src, alt: '' }), h('span', { text: text }));
        b.addEventListener('click', function () { x.useClean = cleaned; mark(); });
        return b;
      }
      var a = option(x.clean, 'خلفية بيضا', true), b = option(x.orig, 'الأصلية', false);
      function mark() { a.classList.toggle('on', x.useClean); b.classList.toggle('on', !x.useClean); }
      mark();
      return h('div', { class: 'cmp' }, a, b);
    });
    function finish(keep) { ov.remove(); done(keep ? items.map(function (x) { return x.useClean ? x.clean : x.orig; }) : []); }
    var modal = h('div', { class: 'modal' }, h('h2', { text: 'شوف النتيجة واختار' }));
    rows.forEach(function (r) { modal.appendChild(r); });
    modal.appendChild(h('div', { class: 'mrow' },
      h('button', { type: 'button', class: 'ghost', text: 'إلغاء', onclick: function () { finish(false); } }),
      h('button', { type: 'button', text: 'استعمل المختار', onclick: function () { finish(true); } })));
    var ov = h('div', { class: 'ov' }, modal);
    document.body.appendChild(ov);
  }
  function prepare(files, cb, banner) {
    var remove = !banner && bgOn() && window.SharkBG && SharkBG.available();
    var busy = null, items = [], failed = 0;
    if (remove) {
      busy = h('div', { class: 'ov busy' }, h('div', { class: 'modal' }, h('h2', { text: 'جاري تجهيز الصور' }), h('p', { text: 'لحظات…' })));
      document.body.appendChild(busy);
    }
    function say(i) { return function (msg) { busy.querySelector('p').textContent = msg + (files.length > 1 ? ' (' + (i + 1) + '/' + files.length + ')' : ''); }; }
    files.reduce(function (p, file, i) {
      return p.then(function () { return decode(file); }).then(function (im) {
        var item = { orig: plain(im, banner ? 1600 : 800), useClean: true };
        items.push(item);
        if (!remove) return;
        return SharkBG.clean(im, say(i)).then(function (u) { item.clean = u; }, function () { failed++; });
      });
    }, Promise.resolve()).then(function () {
      if (busy) busy.remove();
      if (failed) alert('ما كدرت أشيل الخلفية من ' + failed + ' صورة، فراح تنحفظ مثل ما هي. تأكد من الإنترنت وجرّب مرة ثانية.');
      var ready = items.filter(function (x) { return x.clean; });
      if (!ready.length) { cb(items.map(function (x) { return x.orig; })); return; }
      var rest = items.filter(function (x) { return !x.clean; }).map(function (x) { return x.orig; });
      reviewBg(ready, function (chosen) { if (chosen.length) cb(chosen.concat(rest)); });
    }, function () { if (busy) busy.remove(); alert('ما كدرت أقرا الصورة. جرّب صورة JPG أو PNG.'); });
  }
  function readImages(multi, cb, banner) {
    var f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.multiple = !!multi;
    f.onchange = function () {
      var files = [].slice.call(f.files || []); if (!files.length) return;
      prepare(files, function (list) { storeImages(list, cb); }, banner);
    };
    f.click();
  }

  /* ---------- editor ---------- */
  function openEditor(cat, it) {
    var S = load(), isNew = !it;
    var o = isNew ? {} : it.o;
    var main = o.img || '', extra = (o.imgs || []).slice();
    function val(obj, lg) { return (obj && obj[lg]) || ''; }
    var nAr = h('input', { value: isNew ? '' : nameOf(it, 'ar') }), nEn = h('input', { dir: 'ltr', value: isNew ? '' : nameOf(it, 'en') });
    var price = h('input', { value: o.price || '', placeholder: 'مثال: 1,250,000 د.ع' });
    var dAr = h('textarea', { rows: 3 }), dEn = h('textarea', { rows: 3, dir: 'ltr' });
    dAr.value = val(o.desc, 'ar'); dEn.value = val(o.desc, 'en');
    var sAr = h('textarea', { rows: 5, placeholder: 'سطر لكل مواصفة\nالقدرة: 1200 واط' }), sEn = h('textarea', { rows: 5, dir: 'ltr', placeholder: 'One per line\nPower: 1200 W' });
    sAr.value = val(o.specs, 'ar'); sEn.value = val(o.specs, 'en');
    var link = h('input', { dir: 'ltr', value: o.href || '', placeholder: 'https://…' });
    var pick = h('input', { type: 'checkbox' });
    pick.checked = !isNew && SH.isPicked(it, cat.k);
    var err = h('div', { class: 'err' });
    var mainBox = h('div', { class: 'pics' }), extraBox = h('div', { class: 'pics' });
    function pic(src, onDel) {
      return h('div', { class: 'pic' }, h('img', { src: imgSrc(src), alt: '' }), h('button', { type: 'button', text: '×', onclick: onDel }));
    }
    function draw() {
      mainBox.innerHTML = ''; extraBox.innerHTML = '';
      if (main) mainBox.appendChild(pic(main, function () { main = ''; draw(); }));
      mainBox.appendChild(h('button', { type: 'button', class: 'ghost sm', text: main ? 'غيّر الصورة' : '+ اختر صورة', onclick: function () { readImages(false, function (a) { main = a[0]; draw(); }); } }));
      extra.forEach(function (d, i) { extraBox.appendChild(pic(d, function () { extra.splice(i, 1); draw(); })); });
      extraBox.appendChild(h('button', { type: 'button', class: 'ghost sm', text: '+ أضف صور', onclick: function () { readImages(true, function (a) { a.forEach(function (d) { extra.push(d); }); draw(); }); } }));
    }
    draw();
    function close() { ov.remove(); }
    function onSave() {
      if (!nAr.value.trim() && !nEn.value.trim()) { err.textContent = 'اكتب اسم المنتج.'; return; }
      var r;
      if (isNew) { r = { n: Date.now() }; (S.a[cat.k] = S.a[cat.k] || []).push(r); }
      else if (it.added) r = (S.a[cat.k] || []).filter(function (x) { return 'a' + x.n === it.key; })[0];
      else { var m = S.i[cat.k] = S.i[cat.k] || {}; r = m[it.id] = m[it.id] || {}; }
      r.name = { ar: nAr.value.trim() || nEn.value.trim(), en: nEn.value.trim() || nAr.value.trim() };
      r.price = price.value.trim();
      r.sel = pick.checked;
      r.desc = { ar: dAr.value.trim(), en: dEn.value.trim() };
      r.specs = { ar: sAr.value.trim(), en: sEn.value.trim() };
      if (main) r.img = main; else delete r.img;
      r.imgs = extra;
      var lv = link.value.trim(); if (lv) r.href = lv; else delete r.href;
      if (save(S)) { close(); toast(isNew ? 'تمت إضافة المنتج' : 'تم حفظ التعديل'); render(); }
    }
    var modal = h('div', { class: 'modal' },
      h('h2', { text: (isNew ? 'منتج جديد' : 'تعديل المنتج') + ' — ' + catOf(cat.k).ar }),
      h('div', { class: 'two' }, h('label', {}, 'الاسم (عربي)', nAr), h('label', {}, 'الاسم (English)', nEn)),
      h('label', {}, 'السعر', price),
      h('label', { class: 'check' }, pick, 'أعرضه بقسم «مختارة. بعناية.» بالصفحة الرئيسية'),
      h('div', { class: 'two' }, h('label', {}, 'الوصف (عربي)', dAr), h('label', {}, 'Description (English)', dEn)),
      h('div', { class: 'two' }, h('label', {}, 'المواصفات (عربي)', sAr), h('label', {}, 'Specifications (English)', sEn)),
      bgCheck(),
      h('label', {}, 'الصورة الرئيسية', mainBox),
      h('label', {}, 'صور إضافية', extraBox),
      h('label', {}, 'رابط خارجي (اختياري — يفتحه الزبون بدل صفحة المنتج)', link),
      err,
      h('div', { class: 'mrow' }, h('button', { type: 'button', class: 'ghost', text: 'إلغاء', onclick: close }), h('button', { type: 'button', text: 'حفظ', onclick: onSave })));
    var ov = h('div', { class: 'ov' }, modal);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    document.body.appendChild(ov);
    nAr.focus();
  }

  /* ---------- actions ---------- */
  function removeItem(cat, it) {
    var S = load();
    if (it.added) {
      if (!confirm('حذف «' + nameOf(it, 'ar') + '» نهائياً؟')) return;
      S.a[cat.k] = (S.a[cat.k] || []).filter(function (x) { return 'a' + x.n !== it.key; });
    } else {
      if (!confirm('إزالة «' + nameOf(it, 'ar') + '» من الموقع؟ (تقدر ترجعه بعدين)')) return;
      var m = S.i[cat.k] = S.i[cat.k] || {}; (m[it.id] = m[it.id] || {}).hidden = true;
    }
    if (save(S)) { toast('تمت الإزالة'); render(); }
  }
  function restoreItem(cat, it) {
    var S = load(), m = S.i[cat.k] = S.i[cat.k] || {}; (m[it.id] = m[it.id] || {}).hidden = false;
    if (save(S)) { toast('تم الاسترجاع'); render(); }
  }
  function togglePick(cat, it) {
    var S = load(), on = !SH.isPicked(it, cat.k), r;
    if (it.added) r = (S.a[cat.k] || []).filter(function (x) { return 'a' + x.n === it.key; })[0];
    else { var m = S.i[cat.k] = S.i[cat.k] || {}; r = m[it.id] = m[it.id] || {}; }
    if (!r) return;
    r.sel = on;
    if (save(S)) { toast(on ? 'انضاف للمختارة' : 'انشال من المختارة'); render(); }
  }
  /* ---------- summer / winter look of the public site ---------- */
  function setTheme(name) {
    var S = load();
    if ((S.theme || 'winter') === name) return;
    if (!confirm(name === 'summer' ? 'تحويل الموقع إلى ثيم الصيف؟' : 'تحويل الموقع إلى ثيم الشتاء؟')) return;
    S.theme = name;
    if (save(S)) { toast(name === 'summer' ? 'صار الموقع صيفي' : 'صار الموقع شتوي'); render(); }
  }
  function themeBox(S) {
    var cur = S.theme === 'summer' ? 'summer' : 'winter';
    function opt(name, text) { return h('button', { type: 'button', class: cur === name ? 'sm' : 'ghost sm', 'aria-pressed': cur === name ? 'true' : 'false', text: text, onclick: function () { setTheme(name); } }); }
    return h('div', { class: 'theme' }, h('b', { text: 'ثيم الموقع' }), opt('winter', '❄ شتاء'), opt('summer', '☀ صيف'));
  }
  /* ---------- winter section cards ---------- */
  function winterBox(S) {
    var hot = S.theme === 'summer', key = hot ? 'summer' : 'winter', defaults = hot ? SH.SUMMER : SH.WINTER;
    var chosen = S[key] || [];
    function select(i) {
      var ref = typeof chosen[i] === 'string' ? chosen[i] : defaults[i], found = ref === '';
      var sel = h('select', {}, h('option', { value: '', text: '— بدون بطاقة —' }));
      SH.effective(S).forEach(function (c) {
        var list = itemsOf(S, c).filter(function (it) { return !it.o.hidden && (c.k !== 'home' || it.added); });
        if (!list.length) return;
        var group = h('optgroup', { label: c.ar });
        list.forEach(function (it) {
          var v = c.k + '/' + it.key, o = h('option', { value: v, text: nameOf(it, 'ar') });
          if (v === ref) { o.selected = true; found = true; }
          group.appendChild(o);
        });
        sel.appendChild(group);
      });
      if (!found) sel.value = '';
      sel.addEventListener('change', function () {
        var now = load(), w = now[key] = now[key] || [];
        for (var k = 0; k < defaults.length; k++) if (typeof w[k] !== 'string') w[k] = defaults[k];
        w[i] = sel.value;
        if (save(now)) { toast('تم تغيير البطاقة'); render(); }
      });
      return h('label', {}, i === 0 ? 'البطاقة الأولى (اليمين)' : 'البطاقة الثانية', sel,
        found ? null : h('small', { class: 'err', text: 'المنتج القديم محذوف، فالبطاقة ما تطلع. اختار غيره.' }));
    }
    return h('div', { class: 'slides' }, h('div', { class: 'slhead' }, h('h2', { text: hot ? 'بطاقات قسم الصيف' : 'بطاقات قسم الشتاء' })),
      h('p', { class: 'hint', text: 'المنتجين اللي يطلعون تحت «' + (hot ? 'صيف' : 'شتاء') + ' بغداد. احنا جاهزين.» بالصفحة الرئيسية.' }),
      h('div', { class: 'two' }, select(0), select(1)));
  }
  /* ---------- home page slider ---------- */
  function addSlides() {
    readImages(true, function (paths) {
      var S = load(), list = S.slides = S.slides || [], now = Date.now();
      paths.forEach(function (p, i) { list.push({ n: now + i, img: p }); });
      if (save(S)) { toast('انضافت للسلايدر'); render(); }
    }, true);
  }
  function editSlide(i) {
    var s = load().slides[i], t = s.title || {};
    var ar = h('input', { value: t.ar || '' }), en = h('input', { dir: 'ltr', value: t.en || '' });
    var link = h('input', { dir: 'ltr', value: s.href || '', placeholder: 'https://…' });
    function close() { ov.remove(); }
    function onSave() {
      var S = load(), r = S.slides.filter(function (x) { return x.n === s.n; })[0];
      if (r) {
        r.title = { ar: ar.value.trim(), en: en.value.trim() };
        var l = link.value.trim(); if (l) r.href = l; else delete r.href;
        if (!save(S)) return;
      }
      close(); toast('تم الحفظ'); render();
    }
    var ov = h('div', { class: 'ov' }, h('div', { class: 'modal' },
      h('h2', { text: 'صورة السلايدر' }),
      h('div', { class: 'two' }, h('label', {}, 'العنوان (عربي، اختياري)', ar), h('label', {}, 'Title (English)', en)),
      h('label', {}, 'رابط (اختياري — ينفتح لمن الزبون يضغط الصورة)', link),
      h('div', { class: 'mrow' }, h('button', { type: 'button', class: 'ghost', text: 'إلغاء', onclick: close }), h('button', { type: 'button', text: 'حفظ', onclick: onSave }))));
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    document.body.appendChild(ov);
  }
  function moveSlide(i, dir) {
    var S = load(), L = S.slides, j = i + dir;
    if (j < 0 || j >= L.length) return;
    var x = L[i]; L[i] = L[j]; L[j] = x;
    if (save(S)) render();
  }
  function removeSlide(i) {
    if (!confirm('حذف هذي الصورة من السلايدر؟')) return;
    var S = load(); S.slides.splice(i, 1);
    if (save(S)) { toast('تمت الإزالة'); render(); }
  }
  function sliderBox(S) {
    var list = S.slides || [];
    var box = h('div', { class: 'slides' },
      h('div', { class: 'slhead' }, h('h2', { text: 'سلايدر الواجهة' }), h('button', { class: 'sm', text: '+ أضف صور', onclick: addSlides })));
    box.appendChild(h('p', { class: 'hint', text: 'السلايدر بيه 5 سلايدات: صورك أول، والباقي يتكمل من منتجات «مختارة» اللي بيها صور. إذا ضفت 5 صور أو أكثر تطلع صورك فقط. أفضل صورة تكون عريضة، مثلاً 1600×400.' }));
    list.forEach(function (s, i) {
      box.appendChild(h('div', { class: 'item' }, h('img', { class: 'slthumb', src: imgSrc(s.img), alt: '' }),
        h('div', { class: 'info' }, h('b', { text: (s.title && (s.title.ar || s.title.en)) || 'بدون عنوان' }), h('small', { text: s.href || '' })),
        h('div', { class: 'acts' },
          h('button', { class: 'sm', text: 'تعديل', onclick: function () { editSlide(i); } }),
          h('button', { class: 'ghost sm', text: 'قدّم', onclick: function () { moveSlide(i, -1); } }),
          h('button', { class: 'ghost sm', text: 'أخّر', onclick: function () { moveSlide(i, 1); } }),
          h('button', { class: 'ghost sm', text: 'حذف', onclick: function () { removeSlide(i); } }))));
    });
    return box;
  }
  /* ---------- categories ---------- */
  function catState(S) { var c = S.cat = S.cat || {}; c.a = c.a || []; c.h = c.h || []; c.n = c.n || {}; return c; }
  function openCatEditor(cat) {
    var isNew = !cat;
    var nAr = h('input', { value: isNew ? '' : cat.ar }), nEn = h('input', { dir: 'ltr', value: isNew ? '' : (cat.en || '') });
    var err = h('div', { class: 'err' });
    function close() { ov.remove(); }
    function onSave() {
      var ar = nAr.value.trim(), en = nEn.value.trim();
      if (!ar && !en) { err.textContent = 'اكتب اسم التصنيف.'; return; }
      ar = ar || en; en = en || ar;
      var S = load(), c = catState(S);
      if (isNew) { var k = 'c' + Date.now(); c.a.push({ k: k, ar: ar, en: en }); cur = k; }
      else if (cat.added) { c.a.forEach(function (x) { if (x.k === cat.k) { x.ar = ar; x.en = en; } }); }
      else { c.n[cat.k] = { ar: ar, en: en }; }
      if (save(S)) { close(); toast(isNew ? 'تمت إضافة التصنيف' : 'تم حفظ الاسم'); render(); }
    }
    var ov = h('div', { class: 'ov' }, h('div', { class: 'modal' },
      h('h2', { text: isNew ? 'تصنيف جديد' : 'تعديل التصنيف' }),
      h('div', { class: 'two' }, h('label', {}, 'الاسم (عربي)', nAr), h('label', {}, 'Name (English)', nEn)),
      err,
      h('div', { class: 'mrow' }, h('button', { type: 'button', class: 'ghost', text: 'إلغاء', onclick: close }), h('button', { type: 'button', text: 'حفظ', onclick: onSave }))));
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    document.body.appendChild(ov); nAr.focus();
  }
  function moveCat(cat, dir) {
    var S = load(), keys = SH.effective(S).map(function (c) { return c.k; });
    var i = keys.indexOf(cat.k), j = i + dir;
    if (i < 0 || j < 0 || j >= keys.length) { toast(dir < 0 ? 'هذا أول تصنيف' : 'هذا آخر تصنيف'); return; }
    keys.splice(i, 1); keys.splice(j, 0, cat.k);
    catState(S).o = keys;
    if (save(S)) { toast('تم نقل التصنيف'); render(); }
  }
  function removeCat(cat) {
    var S = load();
    if (SH.effective(S).length <= 1) { alert('ما تقدر تحذف آخر تصنيف.'); return; }
    var c = catState(S);
    if (cat.added) {
      if (!confirm('حذف التصنيف «' + cat.ar + '» وكل منتجاته نهائياً؟')) return;
      c.a = c.a.filter(function (x) { return x.k !== cat.k; });
      delete S.a[cat.k]; delete S.i[cat.k];
    } else {
      if (!confirm('إزالة التصنيف «' + cat.ar + '» من الموقع؟ (تقدر ترجعه بعدين)')) return;
      if (c.h.indexOf(cat.k) < 0) c.h.push(cat.k);
    }
    if (save(S)) { toast('تم حذف التصنيف'); render(); }
  }
  function restoreCat(k) {
    var S = load(), c = catState(S); c.h = c.h.filter(function (x) { return x !== k; });
    if (save(S)) { cur = k; toast('تم استرجاع التصنيف'); render(); }
  }
  function publish() {
    var data = {}; KEYS.forEach(function (k) { var v = store.get(k); if (v) data[k] = v; });
    var b = new Blob(['window.SHARK_DATA=' + JSON.stringify(data) + ';\n'], { type: 'text/javascript' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'site-data.js'; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast('نزل ملف site-data.js — ارفعه لمجلد data بالموقع');
  }
  function backup() {
    var out = { shark: 1, when: new Date().toISOString() }; KEYS.forEach(function (k) { out[k] = store.get(k); });
    var b = new Blob([JSON.stringify(out)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'shark-backup-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function importBackup() {
    var f = document.createElement('input'); f.type = 'file'; f.accept = 'application/json,.json';
    f.onchange = function () {
      var file = f.files && f.files[0]; if (!file) return;
      var r = new FileReader();
      r.onload = function () {
        try {
          var j = JSON.parse(r.result); if (!j || j.shark !== 1) throw 0;
          if (j.sharkEdits && !(j.sharkEdits.ar && j.sharkEdits.en)) throw 0;
          if (j.sharkMedia && !(j.sharkMedia.c && j.sharkMedia.l)) throw 0;
          if (j.sharkCat && !(j.sharkCat.i && j.sharkCat.a && j.sharkCat.t)) throw 0;
          store.replaceAll(j);
          toast('تم استرجاع النسخة'); render();
        } catch (x) { alert('هذا الملف مو نسخة احتياطية صحيحة.'); }
      };
      r.readAsText(file);
    };
    f.click();
  }
  function resetAll() {
    if (!confirm('مسح كل تعديلاتك والمنتجات المضافة؟ ما يمكن التراجع.')) return;
    store.replaceAll({}); toast('تم المسح'); render();
  }
  function changePass() {
    if (mode === 'server') {
      var o = prompt('كلمة السر الحالية:'); if (o == null) return;
      var n = prompt('كلمة السر الجديدة (6 أحرف على الأقل):'); if (!n) return;
      api('password', { action: 'password', old: o, pass: n }).then(function (r) { if (r.ok) toast('تم تغيير كلمة السر'); else alert(r.status === 403 ? 'كلمة السر الحالية غلط.' : (r.error || 'صار خطأ')); });
      return;
    }
    var acct = lsGet(USER_KEY);
    var oldp = prompt('كلمة السر الحالية:'); if (oldp == null) return;
    hash(acct.u, oldp, acct.s).then(function (hh) {
      if (hh !== acct.h) { alert('كلمة السر الحالية غلط.'); return; }
      var np = prompt('كلمة السر الجديدة (6 أحرف على الأقل):'); if (!np) return;
      if (np.length < 6) { alert('قصيرة. لازم 6 أحرف على الأقل.'); return; }
      var salt = String(Math.random()).slice(2) + Date.now();
      hash(acct.u, np, salt).then(function (nh) { localStorage.setItem(USER_KEY, JSON.stringify({ u: acct.u, s: salt, h: nh })); toast('تم تغيير كلمة السر'); });
    });
  }

  /* ---------- panel ---------- */
  function panel() {
    var S = load(), cat = catOf(cur), list = itemsOf(S, cat); cur = cat.k;
    var acct = mode === 'server' ? { u: serverUser } : (lsGet(USER_KEY) || {});
    var vis = list.filter(function (x) { return !x.o.hidden; }).length;
    var tabs = h('div', { class: 'tabs' });
    SH.effective(S).forEach(function (c) {
      tabs.appendChild(h('button', { class: 'tab' + (c.k === cur ? ' on' : ''), text: c.ar, onclick: function () { cur = c.k; render(); } }));
    });
    var gone = ((S.cat && S.cat.h) || []).map(function (k) { return CATS.filter(function (c) { return c.k === k; })[0]; }).filter(Boolean);
    var catBar = h('div', { class: 'mrow', style: 'justify-content:flex-start' },
      h('button', { class: 'ghost sm', text: '+ تصنيف جديد', onclick: function () { openCatEditor(null); } }),
      h('button', { class: 'ghost sm', text: 'تعديل اسم التصنيف', onclick: function () { openCatEditor(cat); } }),
      h('button', { class: 'ghost sm', text: 'قدّم التصنيف', onclick: function () { moveCat(cat, -1); } }),
      h('button', { class: 'ghost sm', text: 'أخّر التصنيف', onclick: function () { moveCat(cat, 1); } }),
      h('button', { class: 'ghost sm', text: 'حذف التصنيف', onclick: function () { removeCat(cat); } }));
    gone.forEach(function (c) { catBar.appendChild(h('button', { class: 'ghost sm', text: 'استرجاع «' + c.ar + '»', onclick: function () { restoreCat(c.k); } })); });
    var rows = h('div', { class: 'list' });
    list.forEach(function (it) {
      var o = it.o, off = !!o.hidden;
      var th = h('div', { class: 'thumb' });
      if (o.img) th.appendChild(h('img', { src: imgSrc(o.img), alt: '' })); else th.innerHTML = it.art || '';
      var tags = h('span', {}, it.added ? h('span', { class: 'tag', text: 'مضاف' }) : null, off ? h('span', { class: 'tag', text: 'مخفي' }) : null, !off && SH.isPicked(it, cat.k) ? h('span', { class: 'tag pick', text: '★ مختارة' }) : null);
      var acts = h('div', { class: 'acts' },
        h('button', { class: 'sm', text: 'تعديل', onclick: function () { openEditor(cat, it); } }),
        off ? null : h('button', { class: 'ghost sm', text: SH.isPicked(it, cat.k) ? '★ شيله من المختارة' : '☆ ضيفه للمختارة', onclick: function () { togglePick(cat, it); } }),
        off ? h('button', { class: 'ghost sm', text: 'استرجاع', onclick: function () { restoreItem(cat, it); } })
            : h('button', { class: 'ghost sm', text: 'حذف', onclick: function () { removeItem(cat, it); } }));
      rows.appendChild(h('div', { class: 'item' + (off ? ' off' : '') }, th,
        h('div', { class: 'info' }, h('b', { text: nameOf(it, 'ar') }), h('small', {}, tags, o.price || 'بدون سعر')), acts));
    });
    if (!list.length) rows.appendChild(h('div', { class: 'empty', text: 'ما بهذا التصنيف منتجات. اضغط «+ منتج جديد».' }));
    var top = h('div', { class: 'top' },
      h('h1', { text: 'SHARK — لوحة الإدارة' }),
      h('div', { class: 'row' },
        h('span', { text: acct.u || '' }),
        h('a', { class: 'btn', href: '../shark-website-winter.html', text: 'عرض الموقع' }),
        h('button', { text: 'كلمة السر', onclick: changePass }),
        h('button', { text: 'خروج', onclick: function () { if (mode === 'server') { api('logout', { action: 'logout' }).then(function () { serverAuthed = false; DB = {}; render(); }); } else { sessionStorage.removeItem(SESSION_KEY); render(); } } })));
    var main = h('main', {},
      themeBox(S), tabs, catBar,
      h('div', { class: 'bar' },
        h('h2', { text: cat.ar + ' — ' + vis + ' منتج' }),
        h('button', { text: '+ منتج جديد', onclick: function () { openEditor(cat, null); } })),
      rows,
      sliderBox(S),
      winterBox(S),
      h('div', { class: 'note' }, mode === 'server' ? 'كل تعديل ينحفظ مباشرة على السيرفر ويظهر للزبائن فوراً. ما تحتاج ترفع أي ملف.' : SharkGH.connected() ? 'النشر المباشر شغّال: كل تعديل يترفع تلقائياً ويظهر للزبائن خلال دقيقة أو دقيقتين.' : 'التعديلات تنحفظ بهذا المتصفح. حتى يشوفها الزبائن اضغط «نشر للزبائن»، يتنزل ملف site-data.js، وتحطه مكان القديم داخل مجلد data بالموقع وترفعه.'),
      h('div', { class: 'mrow', style: 'justify-content:flex-start' },
        mode === 'server' || SharkGH.connected() ? null : h('button', { class: 'warn', text: 'نشر للزبائن', onclick: publish }),
        mode !== 'server' && SharkGH.available() ? (SharkGH.connected()
          ? h('button', { class: 'ghost', text: 'إلغاء النشر المباشر', onclick: function () { if (confirm('إلغاء ربط GitHub من هذا المتصفح؟')) { SharkGH.disconnect(); render(); } } })
          : h('button', { class: 'warn', text: 'تفعيل النشر المباشر', onclick: openConnect })) : null,
        h('button', { class: 'ghost', text: 'نسخة احتياطية', onclick: backup }),
        h('button', { class: 'ghost', text: 'استرجاع نسخة', onclick: importBackup }),
        h('button', { class: 'ghost', text: 'مسح الكل', onclick: resetAll })));
    app.innerHTML = '';
    app.appendChild(top); app.appendChild(main);
  }

  /* ---------- live publishing on GitHub Pages ---------- */
  function openConnect() {
    var t = h('input', { type: 'password', dir: 'ltr', autocomplete: 'off', placeholder: 'github_pat_…' });
    var err = h('div', { class: 'err' });
    function close() { ov.remove(); }
    var go = h('button', { type: 'button', text: 'ربط', onclick: function () {
      var tk = t.value.trim(); if (!tk) { err.textContent = 'الصق الرمز أولاً.'; return; }
      go.disabled = true; err.textContent = '';
      SharkGH.connect(tk, function () { return confirm('الموقع بيه بيانات منشورة، وهذا المتصفح بيه بيانات ثانية.\n\nموافق: أخذ المنشورة من الموقع.\nإلغاء: انشر بيانات هذا المتصفح.'); })
        .then(function () { close(); toast('تم تفعيل النشر المباشر'); render(); }, function (e) {
          go.disabled = false;
          err.textContent = e.status === 401 || e.status === 403 || e.status === 404 ? 'الرمز غلط أو ما عنده صلاحية على المستودع.' : 'ما كدرت أوصل لـ GitHub.';
        });
    } });
    var ov = h('div', { class: 'ov' }, h('div', { class: 'modal' },
      h('h2', { text: 'تفعيل النشر المباشر' }),
      h('div', { class: 'note' }, 'تحتاج رمز GitHub لمرة واحدة بهذا الجهاز: Fine-grained token، للمستودع shark-web فقط، وصلاحية Contents: Read and write.'),
      h('a', { href: 'https://github.com/settings/personal-access-tokens/new', target: '_blank', rel: 'noopener', text: 'إنشاء الرمز على GitHub' }),
      h('label', {}, 'الرمز', t), err,
      h('div', { class: 'mrow' }, h('button', { type: 'button', class: 'ghost', text: 'إلغاء', onclick: close }), go)));
    document.body.appendChild(ov); t.focus();
  }
  SharkGH.onStatus(function (s) {
    if (s === 'sending') toast('جاري النشر…');
    else if (s === 'sent') toast('تم النشر — يظهر للزبائن خلال دقيقة أو دقيقتين');
    else if (s === 'conflict') { alert('الموقع تغيّر من جهاز ثاني. راح أحمّل النسخة المنشورة، وعيد تعديلك الأخير.'); SharkGH.reload().then(render, function () { alert('ما كدرت أحمّل من GitHub.'); }); }
    else if (s === 'token') alert('ما انتشر: الرمز منتهي أو ما عنده صلاحية. ألغِ النشر المباشر وفعّله برمز جديد. تعديلك محفوظ بهذا المتصفح.');
    else alert('ما انتشر: ماكو اتصال. تعديلك محفوظ، وينرفع ويه أول تعديل جاي.');
  });

  function render() {
    var ok = mode === 'server' ? serverAuthed : (sessionStorage.getItem(SESSION_KEY) === '1' && lsGet(USER_KEY));
    if (!ok) { authScreen(); return; }
    panel();
    if (mode !== 'server' && SharkGH.connected() && !pulled) {
      pulled = true;
      SharkGH.pull().then(panel, function () { toast('ما كدرت أحمّل آخر نسخة من الموقع'); });
    }
  }
  function enterServer() {
    api('load', { action: 'load' }).then(function (r) {
      DB = (r.ok && r.data) || {};
      var empty = !KEYS.some(function (k) { return DB[k]; });
      var mine = {}, has = false; KEYS.forEach(function (k) { var v = lsGet(k); if (v) { mine[k] = v; has = true; } });
      if (empty && has && confirm('لقيت منتجات محفوظة بهذا المتصفح. ترفعها للسيرفر؟')) { DB = mine; push(); }
      render();
    }, function () { alert('ما كدرت أحمّل البيانات من السيرفر.'); render(); });
  }
  app.appendChild(h('div', { class: 'center' }, h('p', { text: '…' })));
  if (location.protocol === 'file:') { render(); return; }   // opened from disk: no server, and Safari would ask for file access
  api('status').then(function (r) {
    if (r && r.ok === true && typeof r.setup === 'boolean') {
      mode = 'server'; serverSetup = r.setup; serverAuthed = r.authed; serverUser = r.user || '';
      if (serverAuthed) enterServer(); else render();
    } else render();
  }, render);
})();
