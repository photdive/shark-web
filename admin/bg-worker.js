/* Background removal, off the main thread so the admin page never freezes.
   Runtime: ONNX Runtime Web (MIT). Model: IS-Net general-use, Apache-2.0, pinned to one revision and checksum. */
var ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
var MODEL = 'https://huggingface.co/SacredNoir/isnet-general-use-onnx/resolve/ff56cb825ee2637d4726f8a739fb7bf1bf4bea04/isnet-general-use-q8.onnx';
var SHA = 'feed6f32a5e707ca7e939576b2d891b23fb9eb4114749657a5efc64e8651e43a';
var SIZE = 44436071, N = 1024, session = null;

importScripts(ORT + 'ort.wasm.min.js');
ort.env.wasm.wasmPaths = ORT;
ort.env.wasm.numThreads = 1;

function hex(buf) { return [].map.call(new Uint8Array(buf), function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join(''); }
async function check(buf) { return hex(await crypto.subtle.digest('SHA-256', buf)) === SHA; }

async function modelBytes() {
  var cache = null;
  try { cache = await caches.open('shark-bg-model'); var hit = await cache.match(MODEL); if (hit) { var b = await hit.arrayBuffer(); if (await check(b)) return b; } } catch (e) {}
  var res = await fetch(MODEL);
  if (!res.ok) throw new Error('model ' + res.status);
  var reader = res.body.getReader(), out = new Uint8Array(SIZE), at = 0, last = -1;
  for (;;) {
    var part = await reader.read(); if (part.done) break;
    if (at + part.value.length > SIZE) throw new Error('model size');
    out.set(part.value, at); at += part.value.length;
    var pct = Math.floor(at / SIZE * 100); if (pct !== last) { last = pct; postMessage({ progress: pct }); }
  }
  if (at !== SIZE || !(await check(out.buffer))) throw new Error('model checksum');
  try { if (cache) await cache.put(MODEL, new Response(out.slice())); } catch (e) {}
  return out.buffer;
}

/* in: {id, rgba: 1024x1024 pixels}   out: {id, mask: 1024x1024 bytes, 255 = product} */
onmessage = async function (ev) {
  var id = ev.data.id;
  try {
    if (!session) session = await ort.InferenceSession.create(await modelBytes(), { executionProviders: ['wasm'] });
    postMessage({ working: true });
    var px = ev.data.rgba, n = N * N, x = new Float32Array(3 * n), i;
    for (i = 0; i < n; i++) {
      x[i] = (px[i * 4] - 128) / 256; x[n + i] = (px[i * 4 + 1] - 128) / 256; x[2 * n + i] = (px[i * 4 + 2] - 128) / 256;
    }
    var feeds = {}; feeds[session.inputNames[0]] = new ort.Tensor('float32', x, [1, 3, N, N]);
    var y = (await session.run(feeds))[session.outputNames[0]].data, lo = Infinity, hi = -Infinity;
    for (i = 0; i < n; i++) { if (y[i] < lo) lo = y[i]; if (y[i] > hi) hi = y[i]; }
    var mask = new Uint8Array(n), k = 255 / ((hi - lo) || 1);
    for (i = 0; i < n; i++) mask[i] = (y[i] - lo) * k;
    postMessage({ id: id, mask: mask }, [mask.buffer]);
  } catch (e) { postMessage({ id: id, error: String(e && e.message || e) }); }
};
