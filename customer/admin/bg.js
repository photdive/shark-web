/* White background + same framing for every product photo.
   SharkBG.clean(image, onStatus) -> Promise<dataURL>: a SIZE x SIZE white square with the product centred. */
(function () {
  var SIZE = 1000, MARGIN = 70, N = 1024, MAXSRC = 2000;
  var worker = null, seq = 0, wait = {}, status = function () {};

  function available() { return !!window.Worker && location.protocol !== 'file:' && !!(window.crypto && crypto.subtle); }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function encode(c) {
    var u = c.toDataURL('image/webp', .86);
    return u.indexOf('data:image/webp') === 0 ? u : c.toDataURL('image/jpeg', .86);   // Safari cannot write WebP
  }
  function start() {
    worker = new Worker('bg-worker.js?v=1');
    worker.onmessage = function (ev) {
      var d = ev.data;
      if (d.progress != null) status('جاري تحميل أداة إزالة الخلفية (مرة وحدة) ' + d.progress + '%');
      else if (d.working) status('جاري إزالة الخلفية…');
      else if (wait[d.id]) { var w = wait[d.id]; delete wait[d.id]; if (d.error) w.no(new Error(d.error)); else w.yes(d.mask); }
    };
    worker.onerror = function () {
      Object.keys(wait).forEach(function (k) { wait[k].no(new Error('worker')); });
      wait = {}; worker.terminate(); worker = null;
    };
  }
  function ask(rgba) {
    if (!worker) start();
    return new Promise(function (yes, no) { var id = ++seq; wait[id] = { yes: yes, no: no }; worker.postMessage({ id: id, rgba: rgba }, [rgba.buffer]); });
  }

  /* Keeps the product and drops loose specks of background: only solid blobs at least 8% the size of the
     biggest one survive (so a remote lying next to a TV stays), plus a thin soft rim around them. */
  function mainShapes(mask) {
    var n = N * N, label = new Int32Array(n), stack = new Int32Array(n), sizes = [0], i, j, top, id = 0, big = 0;
    function push(k) { if (!label[k] && mask[k] > 140) { label[k] = id; stack[top++] = k; } }
    for (i = 0; i < n; i++) {
      if (label[i] || mask[i] <= 140) continue;
      id++; top = 0; push(i); var count = 0;
      while (top) {
        j = stack[--top]; count++;
        if (j % N > 0) push(j - 1);
        if (j % N < N - 1) push(j + 1);
        if (j >= N) push(j - N);
        if (j < n - N) push(j + N);
      }
      sizes[id] = count; if (count > big) big = count;
    }
    var keep = new Uint8Array(n);
    for (i = 0; i < n; i++) if (label[i] && sizes[label[i]] >= big * .08) keep[i] = 1;
    for (var pass = 0; pass < 4; pass++) {          // grow by a few pixels to keep the anti-aliased edge
      var next = keep.slice();
      for (i = 0; i < n; i++) {
        if (keep[i]) continue;
        if ((i % N > 0 && keep[i - 1]) || (i % N < N - 1 && keep[i + 1]) || (i >= N && keep[i - N]) || (i < n - N && keep[i + N])) next[i] = 1;
      }
      keep = next;
    }
    for (i = 0; i < n; i++) if (!keep[i]) mask[i] = 0;
    return mask;
  }

  /* src = canvas with the photo on white, mask = N x N bytes */
  function compose(src, mask) {
    var m = canvas(N, N), mg = m.getContext('2d'), md = mg.createImageData(N, N), i;
    for (i = 0; i < mask.length; i++) {
      /* firm up the edge: faint haze becomes nothing, near-solid becomes solid */
      md.data[i * 4 + 3] = Math.max(0, Math.min(255, (mask[i] - 50) * 255 / 170));
    }
    mg.putImageData(md, 0, 0);
    var w = src.width, h = src.height, cut = canvas(w, h), g = cut.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(m, 0, 0, w, h);
    var a = g.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1, x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (a[(y * w + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    var bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    if (x1 < 0 || bw * bh < w * h * .01) throw new Error('no product found');
    var s = Math.min((SIZE - 2 * MARGIN) / bw, (SIZE - 2 * MARGIN) / bh), dw = bw * s, dh = bh * s;
    var out = canvas(SIZE, SIZE), o = out.getContext('2d');
    o.fillStyle = '#fff'; o.fillRect(0, 0, SIZE, SIZE);
    o.imageSmoothingQuality = 'high';
    o.drawImage(cut, x0, y0, bw, bh, (SIZE - dw) / 2, (SIZE - dh) / 2, dw, dh);
    return encode(out);
  }

  function clean(im, onStatus) {
    status = onStatus || function () {};
    var k = Math.min(1, MAXSRC / Math.max(im.width, im.height));
    var src = canvas(Math.max(1, Math.round(im.width * k)), Math.max(1, Math.round(im.height * k))), g = src.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, src.width, src.height);
    g.drawImage(im, 0, 0, src.width, src.height);
    var small = canvas(N, N), sg = small.getContext('2d');
    sg.drawImage(src, 0, 0, N, N);
    return ask(sg.getImageData(0, 0, N, N).data).then(function (mask) { return compose(src, mainShapes(mask)); });
  }

  window.SharkBG = { available: available, clean: clean, size: SIZE };
})();
