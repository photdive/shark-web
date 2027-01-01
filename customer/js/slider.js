/* Home page slider, in the empty space under the headline. The photos added in /admin (S.slides)
   come first, then «مختارة» products that have a photo fill it up to TOTAL slides. */
(function () {
  var TOTAL = 5;
  var host = document.querySelector('#top > div:not([aria-hidden])');
  var SH = window.SHARK;
  if (!host || !SH) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var box = null, track, dots, at = 0, timer = 0, paused = false;

  function data() {
    try {
      var j = window.SHARK_PUBLIC ? (window.SHARK_DATA || {}).sharkCat : JSON.parse(localStorage.getItem('sharkCat') || 'null');
      if (j && j.i && j.a && j.t) return j;
    } catch (e) {}
    return { i: {}, a: {}, t: {} };
  }
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'ar'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function safe(url) { return url && !/^\s*(javascript|data|vbscript):/i.test(url) ? url : ''; }

  function slides() {
    var S = data(), L = lang(), out = [];
    (S.slides || []).forEach(function (s) {
      var t = s.title || {};
      if (s.img) out.push({ img: s.img, title: (L === 'en' ? t.en || t.ar : t.ar || t.en) || '', href: safe(s.href) });
    });
    var picked = [];
    SH.effective(S).forEach(function (c) {
      SH.itemsOf(S, c).forEach(function (it) {
        if (it.o.hidden || !it.o.img || !SH.isPicked(it, c.k)) return;
        picked.push({ img: it.o.img, title: SH.itemLabel(it, L), tag: SH.catName(c, L), product: true, n: it.o.n || 0,
          href: safe(it.o.href) || 'shark-product.html#' + c.k + '/' + it.key });
      });
    });
    picked.sort(function (a, b) { return b.n - a.n; });   /* newest products first */
    return out.concat(picked.slice(0, Math.max(0, TOTAL - out.length)));
  }

  function slide(s) {
    var L = lang(), a = el(s.href ? 'a' : 'div', 'sl' + (s.title ? '' : ' full') + (s.product ? ' prod' : ''));
    if (s.href) a.href = s.href;
    if (s.title) {
      var text = el('div', 'sl-text');
      if (s.tag) text.appendChild(el('span', 'sl-tag', s.tag));
      text.appendChild(el('strong', '', s.title));
      if (s.href) text.appendChild(el('span', 'sl-btn', L === 'en' ? 'View →' : 'شوف التفاصيل ←'));
      a.appendChild(text);
    }
    var pic = el('div', 'sl-pic'), im = el('img');
    im.src = s.img; im.setAttribute('role', 'presentation');
    /* a photo that fills the card: a blurred copy fills whatever its shape leaves empty */
    if (!s.title) { var back = el('img', 'sl-back'); back.src = s.img; back.alt = ''; pic.appendChild(back); }
    pic.appendChild(im); a.appendChild(pic);
    return a;
  }

  /* works in both text directions: move by the distance between the slide and the track */
  function go(i) {
    var n = track.children.length;
    at = (i + n) % n;
    var t = track.children[at].getBoundingClientRect(), r = track.getBoundingClientRect();
    track.scrollBy({ left: t.left - r.left, behavior: reduce ? 'auto' : 'smooth' });
    mark();
  }
  function mark() { [].forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === at); }); }
  function play() {
    clearInterval(timer);
    if (reduce || !box || track.children.length < 2) return;
    timer = setInterval(function () { if (!paused && !document.hidden) go(at + 1); }, 5000);
  }

  function build() {
    if (box) box.remove();
    clearInterval(timer);
    box = null; at = 0; paused = false;
    var list = slides(), L = lang();
    if (!list.length) return;
    box = el('div', 'slider');
    box.setAttribute('aria-roledescription', 'carousel');
    box.setAttribute('aria-label', L === 'en' ? 'Highlights' : 'عروض');
    track = el('div', 'sl-track');
    list.forEach(function (s) { track.appendChild(slide(s)); });
    dots = el('div', 'sl-dots');
    box.appendChild(track);
    if (list.length > 1) {
      var nav = el('div', 'sl-nav'), prev = el('button', '', L === 'en' ? '←' : '→'), next = el('button', '', L === 'en' ? '→' : '←');
      prev.type = next.type = 'button';
      prev.setAttribute('aria-label', L === 'en' ? 'Previous' : 'السابق');
      next.setAttribute('aria-label', L === 'en' ? 'Next' : 'التالي');
      prev.addEventListener('click', function () { go(at - 1); play(); });
      next.addEventListener('click', function () { go(at + 1); play(); });
      list.forEach(function (s, i) {
        var d = el('button'); d.type = 'button'; d.setAttribute('aria-label', String(i + 1));
        d.addEventListener('click', function () { go(i); play(); });
        dots.appendChild(d);
      });
      nav.appendChild(prev); nav.appendChild(dots); nav.appendChild(next);
      box.appendChild(nav);
    }
    box.addEventListener('mouseenter', function () { paused = true; });
    box.addEventListener('mouseleave', function () { paused = false; });
    box.addEventListener('focusin', function () { paused = true; });
    box.addEventListener('focusout', function () { paused = false; });
    /* keep the dots right after a finger swipe */
    var wait = 0;
    track.addEventListener('scroll', function () {
      clearTimeout(wait);
      wait = setTimeout(function () {
        var w = track.clientWidth; if (!w) return;
        at = Math.min(track.children.length - 1, Math.round(Math.abs(track.scrollLeft) / w));
        mark();
      }, 120);
    }, { passive: true });
    host.appendChild(box);
    mark(); play();
  }

  build();
  new MutationObserver(build).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
