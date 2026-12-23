// ユーザーを うつす（せんせい よう）
// ・ユーザーの せっていと きろくを、べつの iPad に うつす。ネットは つかわない
//   おくる：QRコード（なんまいかに わけて じゅんばんに 見せる）か ファイル（AirDrop など）
//   うけとる：カメラで QRコードを よみとる か ファイルを よみこむ
// ・カメラの えいぞうは ほぞんも そうしんも しない（QRコードを よむ ためだけに 1まいずつ 見て すてる）
// ・なかみ：イニシャル・しるし（いろ・どうぶつ）・その ひとの 保存（せってい・きろく）。なまえ・しゃしんは はいらない
(function () {
  'use strict';
  var KU = window.KUser;
  if (!KU) return;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad2(n) { return ('0' + n).slice(-2); }

  var KIND = 'kyozai-user';
  var QR_HEAD = 'KYU1';
  var CHUNK = 400;          // QRコード 1まいに いれる もじの かず
  // 「せってい だけ」の ときに いれない もの（きろく）
  var RECORD_KEYS = [KU.rec.KEY, 'kyozai-scores-v1', 'nazori-done', 'nazori-eigo-done', 'kanji-done', 'keisan-progress', 'okane-progress', 'dotchi-log-v1', 'takara-cards', 'nazori-jozu'];

  // ---------- がめんの きりかえ ----------
  function setView(v) {
    Array.prototype.forEach.call(document.querySelectorAll('.seg-btn'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.view === v));
    });
    $('sendView').hidden = v !== 'send';
    $('recvView').hidden = v !== 'recv';
  }
  Array.prototype.forEach.call(document.querySelectorAll('.seg-btn'), function (b) {
    b.addEventListener('click', function () { setView(b.dataset.view); });
  });

  // ---------- おくる ----------
  var selUser = '';
  var what = 'all';
  function drawUsers() {
    var list = KU.list();
    if (!list.some(function (u) { return u.id === selUser; })) selUser = list.length ? list[0].id : '';
    $('users').innerHTML = list.length ? list.map(function (u) {
      return '<button type="button" class="pbtn" data-u="' + u.id + '" aria-pressed="' + (u.id === selUser) + '" aria-label="' + esc(KU.sayLabel(u)) + '">' +
        KU.markSvg(u, 'ku-mark') + '<span>' + esc(KU.label(u)) + '</span></button>';
    }).join('') : '<p class="note">まだ ユーザーが いません。</p>';
    $('qrBtn').disabled = $('fileBtn').disabled = !selUser;
    drawSize();
  }
  $('users').addEventListener('click', function (e) {
    var b = e.target.closest('[data-u]');
    if (b) { selUser = b.dataset.u; drawUsers(); }
  });
  $('what').addEventListener('click', function (e) {
    var b = e.target.closest('[data-what]');
    if (!b) return;
    what = b.dataset.what;
    Array.prototype.forEach.call($('what').children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    drawSize();
  });

  function pack() {
    var p = KU.exportUser(selUser);
    if (!p) return null;
    if (what === 'pref') RECORD_KEYS.forEach(function (k) { delete p.d[k]; });
    return { kind: KIND, v: 1, at: Date.now(), what: what, u: p.u, d: p.d };
  }

  // なぞりがきの「じょうずに かけた もじ」は 大きいので、QRコードでは おくらない（ファイルでは おくる）
  function forQr(p) {
    if (p) delete p.d['nazori-jozu'];
    return p;
  }

  var sizeId = 0;
  function drawSize() {
    var my = ++sizeId;
    var p = selUser ? forQr(pack()) : null;
    if (!p) { $('size').textContent = ''; return; }
    toQrText(p).then(function (t) {
      if (my !== sizeId) return;
      var n = Math.ceil(t.body.length / CHUNK);
      $('size').textContent = 'QRコードで おくると ' + n + 'まい に なります' + (n > 30 ? '（おおい ときは「せってい だけ」か ファイルが べんり です）' : '');
    });
  }

  // ---------- ちぢめる（ブラウザの きのう。なければ そのまま） ----------
  function b64(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function unb64(t) {
    var s = atob(t), a = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    return a;
  }
  function pipe(bytes, stream) {
    var w = stream.writable.getWriter();
    w.write(bytes);
    w.close();
    return new Response(stream.readable).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }
  function toQrText(p) {
    var bytes = new TextEncoder().encode(JSON.stringify(p));
    if (window.CompressionStream) {
      try {
        return pipe(bytes, new CompressionStream('deflate-raw')).then(function (z) { return { z: 1, body: b64(z) }; })
          .catch(function () { return { z: 0, body: b64(bytes) }; });
      } catch (e) {}
    }
    return Promise.resolve({ z: 0, body: b64(bytes) });
  }
  function fromQrText(z, body) {
    var bytes = unb64(body);
    var done = function (b) { return JSON.parse(new TextDecoder().decode(b)); };
    if (!z) return Promise.resolve(done(bytes));
    if (!window.DecompressionStream) return Promise.reject(new Error('nozip'));
    return pipe(bytes, new DecompressionStream('deflate-raw')).then(done);
  }

  // ---------- QRコードを 見せる ----------
  function qrSvg(text) {
    var qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    var n = qr.getModuleCount(), q = 4, d = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (qr.isDark(y, x)) d += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z';
    var w = n + q * 2;
    return '<svg viewBox="0 0 ' + w + ' ' + w + '" shape-rendering="crispEdges" role="img" aria-label="QRコード">' +
      '<rect width="' + w + '" height="' + w + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }
  var show = { parts: [], svgs: [], i: 0, play: true, slow: false, timer: 0 };
  function openQr(p) {
    toQrText(p).then(function (t) {
      var sid = '';
      for (var k = 0; k < 6; k++) sid += 'abcdefghijkmnpqrstuvwxyz23456789'.charAt(Math.floor(Math.random() * 32));
      var n = Math.max(1, Math.ceil(t.body.length / CHUNK));
      show.parts = [];
      for (var i = 0; i < n; i++) show.parts.push([QR_HEAD, sid, i + 1, n, t.z, t.body.slice(i * CHUNK, (i + 1) * CHUNK)].join('|'));
      show.svgs = [];
      show.i = 0;
      show.play = n > 1;
      var u = KU.get(selUser);
      $('qrWho').innerHTML = KU.markSvg(u, 'ku-mark') + esc(KU.label(u)) + '<small style="font-size:.6em;color:var(--muted)">' +
        (what === 'pref' ? '（せってい だけ）' : '（せっていと きろく）') + '</small>';
      $('qrShow').hidden = false;
      drawQr();
      $('qrEnd').focus({ preventScroll: true });
    });
  }
  function drawQr() {
    var i = show.i;
    if (!show.svgs[i]) { try { show.svgs[i] = qrSvg(show.parts[i]); } catch (e) { show.svgs[i] = '<p class="note">QRコードを つくれませんでした</p>'; } }
    $('qrBox').innerHTML = show.svgs[i];
    $('qrCount').textContent = (i + 1) + ' / ' + show.parts.length + ' まいめ';
    $('qrPlay').textContent = show.play ? 'とめる' : 'うごかす';
    $('qrSlow').textContent = show.slow ? 'はやく する' : 'ゆっくり にする';
    var multi = show.parts.length > 1;
    $('qrPrev').hidden = $('qrNext').hidden = $('qrPlay').hidden = $('qrSlow').hidden = !multi;
    clearTimeout(show.timer);
    if (show.play && multi) show.timer = setTimeout(function () { step(1); }, show.slow ? 2000 : 900);
  }
  function step(d) { show.i = (show.i + d + show.parts.length) % show.parts.length; drawQr(); }
  $('qrPrev').addEventListener('click', function () { show.play = false; step(-1); });
  $('qrNext').addEventListener('click', function () { show.play = false; step(1); });
  $('qrPlay').addEventListener('click', function () { show.play = !show.play; drawQr(); });
  $('qrSlow').addEventListener('click', function () { show.slow = !show.slow; drawQr(); });
  $('qrEnd').addEventListener('click', function () { clearTimeout(show.timer); $('qrShow').hidden = true; $('qrBtn').focus({ preventScroll: true }); });
  $('qrBtn').addEventListener('click', function () { var p = forQr(pack()); if (p) openQr(p); });

  // ---------- ファイルで おくる ----------
  $('fileBtn').addEventListener('click', function () {
    var p = pack();
    if (!p) return;
    var t = new Date();
    var name = 'kyozai-user-' + p.u.i + '-' + t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()) + '.json';
    var blob = new Blob([JSON.stringify(p)], { type: 'application/json' });
    var file = null;
    try { file = new File([blob], name, { type: 'application/json' }); } catch (e) {}
    // iPad：きょうゆう の がめんから AirDrop・「"ファイル" に ほぞん」
    if (file && navigator.canShare && navigator.share && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) {
      try {
        if (navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: name }).then(function () { toast('おくりました'); }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            download(blob, name);
          });
          return;
        }
      } catch (e) {}
    }
    download(blob, name);
  });
  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    toast(name + ' に かきだしました');
  }

  // ---------- うけとって 入れる ----------
  function check(p) {
    return p && p.kind === KIND && KU.validPack(p);
  }
  function receive(p) {
    if (!check(p)) { logDone(null, 'この データは ユーザーでは ありません', true); return; }
    var who = KU.markSvg({ id: 'x', i: p.u.i, c: p.u.c, a: p.u.a, guest: false, sensei: false }, 'ku-mark');
    var lab = KU.initials(p.u.i) + '（' + KU.COLORS[p.u.c].adj + ' ' + KU.ANIMALS[p.u.a].name + '）';
    var kindText = p.what === 'pref' ? 'せってい' : 'せっていと きろく';
    var same = KU.findSame(p.u);
    if (same) {
      KU.confirm({
        title: lab + ' は この iPad に もう います',
        text: 'この iPad の ' + KU.initials(p.u.i) + ' の せっていと きろくを、うけとった ' + kindText + ' に おきかえますか？',
        mark: who, yes: 'おきかえる', danger: true,
        onYes: function () {
          KU.confirm({
            title: 'ほんとうに おきかえますか？',
            text: 'いま この iPad に ある ' + KU.initials(p.u.i) + ' の せっていと きろくは きえます。もとに もどせません。',
            yes: 'おきかえる', danger: true,
            onYes: function () { put(p, { into: same }, lab); }
          });
        }
      });
      return;
    }
    if (KU.list().length >= KU.MAX) { logDone(who, 'ユーザーが ' + KU.MAX + 'にん いるので ふやせません。「ユーザーの かんり」で へらして から もういちど', true); return; }
    if (KU.markTaken(p.u.c, p.u.a)) {
      KU.confirm({
        title: lab + ' の しるしは、この iPad で ほかの ひとが つかって います',
        text: 'つぎの がめんで ちがう しるしを えらんで ください。',
        mark: who, yes: 'しるしを えらぶ',
        onYes: function () {
          KU.edit({
            presetI: p.u.i, presetC: p.u.c, title: 'うけとる ユーザーの しるし',
            note: 'イニシャルは かえなくて だいじょうぶ です',
            onDone: function (u) { put(p, { into: u.id }, KU.label(u) + '（' + KU.markLabel(u) + '）'); }
          });
        }
      });
      return;
    }
    KU.confirm({
      title: lab + ' を この iPad に ふやしますか？',
      text: kindText + ' を うけとります。',
      mark: who, yes: 'ふやす',
      onYes: function () { put(p, {}, lab); }
    });
  }
  function put(p, opt, lab) {
    var r = KU.importUser(p, opt);
    if (!r.ok) {
      logDone(null, r.why === 'full' ? 'ユーザーが いっぱいで ふやせません' : r.why === 'mark' ? 'その しるしは つかわれて います' : 'うけとれませんでした', true);
      return;
    }
    var u = KU.get(r.id);
    logDone(KU.markSvg(u, 'ku-mark'), KU.label(u) + ' を うけとりました' + (r.full ? '（この iPad の 保存が いっぱいで、いれられない ものが ありました）' : ''), !!r.full);
    toast(KU.label(u) + ' を うけとりました');
  }
  function logDone(markHtml, text, ng) {
    var el = document.createElement('p');
    el.className = 'done' + (ng ? ' ng' : '');
    el.innerHTML = (markHtml || '') + '<span>' + esc(text) + '</span>';
    $('recvLog').insertBefore(el, $('recvLog').firstChild);
  }

  // ---------- ファイルを よみこむ ----------
  $('openBtn').addEventListener('click', function () { $('fileIn').value = ''; $('fileIn').click(); });
  $('fileIn').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    var fr = new FileReader();
    fr.onload = function () {
      var p = null;
      try { p = JSON.parse(String(fr.result || '').replace(/^﻿/, '')); } catch (e) {}
      receive(p);
    };
    fr.onerror = function () { logDone(null, 'この ファイルは よみこめませんでした', true); };
    fr.readAsText(f, 'utf-8');
  });

  // ---------- QRコードを よみとる ----------
  var scanEl = $('scan'), video = $('video'), frameEl = $('scanFrame'), waitEl = $('scanWait'), msgEl = $('scanMsg');
  var stream = null, scanning = false, loopTimer = 0, facing = 'user';
  var cv = document.createElement('canvas');
  var cx = cv.getContext('2d', { willReadFrequently: true });
  var got = null;   // { sid, n, z, parts:[] }
  try { if (localStorage.getItem('kyozai-ranking-cam') === 'environment') facing = 'environment'; } catch (e) {}

  function renderFlip() {
    $('flipBtn').textContent = facing === 'user' ? 'そとの カメラに する' : 'インカメラに する';
    video.classList.toggle('is-mirror', facing === 'user');
  }
  function drawCells() {
    if (!got) { $('cells').innerHTML = ''; return; }
    var h = '';
    for (var i = 0; i < got.n; i++) h += '<i class="' + (got.parts[i] != null ? 'on' : '') + '"></i>';
    $('cells').innerHTML = h;
  }
  function openScan() {
    got = null;
    drawCells();
    scanEl.hidden = false;
    scanning = true;
    setMsg('おくる iPad の QRコードを カメラに うつしてね', '');
    renderFlip();
    startCam();
    $('scanEndBtn').focus({ preventScroll: true });
  }
  function closeScan() {
    scanning = false;
    stopCam();
    scanEl.hidden = true;
  }
  function startCam() {
    stopCam();
    waitEl.hidden = false;
    waitEl.textContent = 'カメラを じゅんび しています…';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { waitEl.textContent = 'この ブラウザでは カメラが つかえません'; return; }
    var want = facing;
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: want }, width: { ideal: 1280 }, height: { ideal: 720 } } }).then(function (s) {
      if (!scanning || want !== facing) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s;
      video.srcObject = s;
      var pr = video.play();
      if (pr && pr.catch) pr.catch(function () {});
      waitEl.hidden = true;
      tick();
    }).catch(function (err) {
      var n = err && err.name;
      waitEl.textContent = n === 'NotAllowedError' || n === 'SecurityError'
        ? 'カメラを つかう きょかが ありません。iPad の「設定」で、この サイト（または Safari）の カメラを「許可」に してください'
        : 'カメラを ひらけませんでした';
    });
  }
  function stopCam() {
    clearTimeout(loopTimer);
    loopTimer = 0;
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null;
    try { video.pause(); } catch (e) {}
    video.srcObject = null;
  }
  // 0.12びょう ごとに 1まい 見る（見た えは すぐ すてる）
  function tick() {
    if (!scanning || !stream) return;
    loopTimer = setTimeout(tick, 120);
    var w = video.videoWidth, h = video.videoHeight;
    if (!w || !h || video.readyState < 2) return;
    var sc = Math.min(1, 960 / Math.max(w, h));
    var cw = Math.round(w * sc), ch = Math.round(h * sc);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    cx.drawImage(video, 0, 0, cw, ch);
    var img;
    try { img = cx.getImageData(0, 0, cw, ch); } catch (e) { return; }
    var code = window.jsQR ? window.jsQR(img.data, cw, ch, { inversionAttempts: 'dontInvert' }) : null;
    if (code && code.data) onPart(code.data);
  }
  var lastNg = 0;
  function onPart(text) {
    var p = String(text).split('|');
    if (p.length !== 6 || p[0] !== QR_HEAD) {
      var now = Date.now();
      if (now - lastNg > 2500) { lastNg = now; setMsg('この QRコードは ユーザーを うつす ものでは ないよ', 'is-ng'); flash('is-ng'); }
      return;
    }
    var k = parseInt(p[2], 10), n = parseInt(p[3], 10);
    if (!(n >= 1 && n <= 2000 && k >= 1 && k <= n)) return;
    if (!got || got.sid !== p[1]) got = { sid: p[1], n: n, z: p[4] === '1' ? 1 : 0, parts: new Array(n) };
    if (got.parts[k - 1] != null) return;
    got.parts[k - 1] = p[5];
    flash('is-ok');
    var have = got.parts.filter(function (x) { return x != null; }).length;
    drawCells();
    if (have < n) { setMsg(have + ' / ' + n + ' まい よみとったよ', 'is-ok'); return; }
    setMsg('ぜんぶ よみとったよ', 'is-ok');
    var body = got.parts.join(''), z = got.z;
    closeScan();
    fromQrText(z, body).then(receive).catch(function (e) {
      logDone(null, e && e.message === 'nozip' ? 'この ブラウザでは うけとれません（iPad を あたらしく して ください）' : 'うまく よみとれませんでした。もういちど ためして ください', true);
    });
  }
  function setMsg(t, cls) { msgEl.textContent = t; msgEl.className = 'scan-msg' + (cls ? ' ' + cls : ''); }
  var flashTimer = 0;
  function flash(cls) {
    frameEl.className = 'scan-frame ' + cls;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { frameEl.className = 'scan-frame'; }, 500);
  }
  $('scanBtn').addEventListener('click', openScan);
  $('scanEndBtn').addEventListener('click', closeScan);
  $('flipBtn').addEventListener('click', function () {
    facing = facing === 'user' ? 'environment' : 'user';
    try { localStorage.setItem('kyozai-ranking-cam', facing); } catch (e) {}
    renderFlip();
    startCam();
  });
  document.addEventListener('visibilitychange', function () {
    if (!scanning) return;
    if (document.visibilityState === 'hidden') stopCam(); else startCam();
  });
  window.addEventListener('pagehide', function () { stopCam(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || KU.isOpen()) return;
    if (scanning) closeScan();
    else if (!$('qrShow').hidden) $('qrEnd').click();
  });
  // よみとって いる とちゅうは、新しい版への 切りかえで 再読み込み しない
  window.kyozaiBusy = function () { return scanning || !$('qrShow').hidden; };

  var toastTimer = 0;
  function toast(t) {
    var el = $('toast');
    el.textContent = t;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  // ためし（テスト）で、よみとった もじを カメラ なしで わたす ため
  window.__utsusuPart = onPart;

  KU.onChange(drawUsers);
  drawUsers();
  setView(/[?&]v=recv/.test(location.search) ? 'recv' : 'send');
})();
