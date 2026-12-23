/* SHARK /admin on GitHub Pages: sends every change straight to the repository
   (customer/data/site-data.js). GitHub then redeploys the site, usually within 1-2 minutes.
   The access token is typed by the owner and stays in this browser only. */
(function () {
  var TOKEN = 'sharkGhToken', SHA = 'sharkGhSha', DIRTY = 'sharkGhDirty';
  var KEYS = ['sharkEdits', 'sharkMedia', 'sharkCat'];
  var PATH = 'customer/data/site-data.js';

  function repo() {
    if (window.SHARK_GH_REPO) return window.SHARK_GH_REPO;           // for testing
    var h = location.hostname;
    if (!/\.github\.io$/.test(h)) return null;
    var name = location.pathname.split('/')[1];
    return name ? { owner: h.split('.')[0], name: name } : null;
  }
  function token() { return localStorage.getItem(TOKEN) || ''; }

  function request(method, accept, body, tk, path) {
    var r = repo();
    var url = 'https://api.github.com/repos/' + r.owner + '/' + r.name + '/contents/' + (path || PATH) + (method === 'GET' ? '?ref=main' : '');
    var headers = { Authorization: 'Bearer ' + (tk || token()), Accept: accept || 'application/vnd.github+json' };
    if (body) headers['Content-Type'] = 'application/json';
    return fetch(url, { method: method, headers: headers, cache: 'no-store', body: body ? JSON.stringify(body) : undefined })
      .then(function (res) { if (!res.ok) { var e = new Error('github ' + res.status); e.status = res.status; throw e; } return res; });
  }
  function parse(text) {
    var m = /window\.SHARK_DATA\s*=\s*([\s\S]*?);?\s*$/.exec(text);
    var j = m ? JSON.parse(m[1]) : {};
    var out = {}; KEYS.forEach(function (k) { if (j[k]) out[k] = j[k]; });
    return out;
  }
  function base64(s) {                                                // UTF-8 safe, works for large files
    var b = new TextEncoder().encode(s), bin = '';
    for (var i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function local() {
    var d = {}; KEYS.forEach(function (k) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); if (v) d[k] = v; } catch (e) {} });
    return d;
  }
  function setLocal(d) {
    KEYS.forEach(function (k) { if (d[k]) localStorage.setItem(k, JSON.stringify(d[k])); else localStorage.removeItem(k); });
  }
  /* The published data and its version id. */
  function remote(tk) {
    return request('GET', null, null, tk).then(function (res) { return res.json(); }).then(function (meta) {
      return request('GET', 'application/vnd.github.raw+json', null, tk).then(function (res) { return res.text(); })
        .then(function (t) { return { sha: meta.sha, data: parse(t) }; });
    });
  }

  /* Stores one picture as customer/data/img/<hash>.<ext> and resolves to the path the pages use. */
  function upload(dataUrl) {
    var m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(dataUrl);
    if (!m) return Promise.reject(new Error('not a picture'));
    var bytes = Uint8Array.from(atob(m[2]), function (c) { return c.charCodeAt(0); });
    return crypto.subtle.digest('SHA-256', bytes).then(function (h) {
      var hex = Array.prototype.map.call(new Uint8Array(h).subarray(0, 12), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
      var path = 'data/img/' + hex + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]);
      return request('PUT', null, { message: 'Add picture (admin)', branch: 'main', content: m[2] }, null, 'customer/' + path)
        .then(function () { return path; }, function (e) { if (e.status === 422) return path; throw e; });   // 422: already there
    });
  }
  /* Moves any picture still embedded in the saved data into its own file, one at a time. */
  function externalise() {
    var d = local(), found = [];
    (function walk(o) {
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if (typeof v === 'string' && v.indexOf('data:image/') === 0) found.push({ o: o, k: k });
        else if (v && typeof v === 'object') walk(v);
      });
    })(d);
    if (!found.length) return Promise.resolve();
    var map = {};
    return found.reduce(function (p, f) {
      return p.then(function () { var old = f.o[f.k]; return upload(old).then(function (path) { map[old] = path; }); });
    }, Promise.resolve()).then(function () {
      var now = local();                                   // re-read: the owner may have edited meanwhile
      KEYS.forEach(function (k) {
        if (!now[k]) return;
        var s = JSON.stringify(now[k]);
        Object.keys(map).forEach(function (old) { s = s.split(JSON.stringify(old)).join(JSON.stringify(map[old])); });
        localStorage.setItem(k, s);
      });
    });
  }

  var sending = false, again = false, notify = function () {};
  function send() {
    localStorage.setItem(DIRTY, '1');
    if (sending) { again = true; return; }
    sending = true; again = false;
    notify('sending');
    externalise().then(function () {
      return request('PUT', null, { message: 'Update products (admin)', branch: 'main', sha: localStorage.getItem(SHA) || undefined,
        content: base64('window.SHARK_DATA=' + JSON.stringify(local()) + ';\n') });
    })
      .then(function (res) { return res.json(); })
      .then(function (j) {
        sending = false; localStorage.setItem(SHA, j.content.sha);
        if (again) { send(); return; }
        localStorage.removeItem(DIRTY); notify('sent');
      })
      .catch(function (e) {
        sending = false;
        notify(e.status === 409 || e.status === 422 ? 'conflict' : (e.status === 401 || e.status === 403 || e.status === 404 ? 'token' : 'offline'));
      });
  }

  window.SharkGH = {
    available: function () { return !!repo(); },
    connected: function () { return !!(repo() && token()); },
    onStatus: function (fn) { notify = fn; },
    upload: upload,
    /* Where the admin can show a stored picture right away, before the site has redeployed. */
    imageUrl: function (path) { var r = repo(); return r ? 'https://raw.githubusercontent.com/' + r.owner + '/' + r.name + '/main/customer/' + path : null; },
    publish: function () { if (this.connected()) send(); },
    disconnect: function () { [TOKEN, SHA, DIRTY].forEach(function (k) { localStorage.removeItem(k); }); },
    /* First connection. choose() is asked only when both this browser and the site already have data:
       true = take the published data, false = publish this browser's data. */
    connect: function (tk, choose) {
      return remote(tk).then(function (r) {
        var mine = local(), hasMine = Object.keys(mine).length > 0, hasTheirs = Object.keys(r.data).length > 0;
        var takeTheirs = hasTheirs && (!hasMine || choose());
        localStorage.setItem(TOKEN, tk); localStorage.setItem(SHA, r.sha);
        if (takeTheirs) { setLocal(r.data); localStorage.removeItem(DIRTY); }
        else if (hasMine) send();
      });
    },
    /* On opening the panel: load what is published, so another device's changes are not lost. */
    pull: function () {
      if (localStorage.getItem(DIRTY)) { send(); return Promise.resolve(); }
      return remote().then(function (r) { setLocal(r.data); localStorage.setItem(SHA, r.sha); });
    },
    /* After a conflict: drop this browser's unsent change and take the published data. */
    reload: function () { localStorage.removeItem(DIRTY); return this.pull(); }
  };
})();
