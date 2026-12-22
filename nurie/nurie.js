// ぬりえ
// ・テーマ → むずかしさ（かんたん・ふつう・こまかい）→ 絵を えらぶ → ゆびで ぬる／めで ぬる（カメラ。../shared/shisen.js）→ できた！
// ・めで ぬる は「かんたん」の 絵だけ。こまかい 絵は ゆび 2本で 大きく できる
// ・できた 絵は この iPad の中（ブラウザの 保存領域）の「さくひん」に 保存する。外部には 送らない
// ・「しゃしんに ほぞん」は、iPad の「共有」から 写真に 保存する（使えない ときは 画像を 長おしで 保存）
(function () {
  'use strict';

  var ART = window.NurieArt;
  var INK = ART.INK;
  var STORE_KEY = 'nurie-v1';
  var MAX_WORKS = 120;
  var LIT = '#ffe86a';         // めで ぬる：光る いろ
  var LIT_LINE = '#e8862a';
  var CHOSEN_LINE = '#e3b43f';
  var BLINK_MS = 2400;         // ゆっくり 点めつ（1かいに 2.4びょう。はやい 点めつは しない）
  var DECIDE_MS = 1000;        // きまってから つぎへ すすむまで

  var COLORS = ART.COLORS14;     // かんたん・ふつう（めで ぬる も この 14しょくから えらぶ）
  var COLORS24 = ART.COLORS24;   // こまかい（うすい いろ・こい いろも）
  function colorOf(hex) { return COLORS.filter(function (c) { return c.c === hex; })[0] || null; }
  function isLight(hex) {
    var v = parseInt(hex.slice(1), 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) > 170;
  }

  // ---------- ほぞん（この iPad の中だけ） ----------
  var EYE_COLORS = ['#e8524a', '#4a7fd0', '#f7d64a', '#4fa35a', '#f6a5bd', '#a8703e'];   // あか・あお・きいろ・みどり・ピンク・ちゃいろ
  var rec = {
    works: [], how: 'finger', sound: true,
    level: 'kantan',       // さいごに えらんだ むずかしさ
    // めで ぬる（せんせいが えらぶ）
    pickHow: 'dwell',      // 'dwell'：みつめて えらぶ／'long'：ながく みたほう
    dwellSec: 2,           // みつめて えらぶ：おなじ ほうを みつづける じかん
    longSec: 8,            // ながく みたほう：はかる じかん
    autoNext: 10,          // なにいろ？：どちらも えらばない ときに つぎの 2しょくへ（0 は かえない）
    eyeColors: EYE_COLORS.slice()
  };
  var canSave = true;
  (function load() {
    try {
      var d = JSON.parse(kyozaiStore.getItem(STORE_KEY) || 'null');
      if (d) {
        if (Array.isArray(d.works)) rec.works = d.works.filter(function (w) { return w && ART.get(w.pic) && Array.isArray(w.fills); });
        if (d.how === 'eye') rec.how = 'eye';
        if (['kantan', 'futsuu', 'komakai'].indexOf(d.level) >= 0) rec.level = d.level;
        if (d.pickHow === 'long') rec.pickHow = 'long';
        if ([1, 1.5, 2, 3, 4].indexOf(d.dwellSec) >= 0) rec.dwellSec = d.dwellSec;
        if ([5, 8, 10, 12, 15].indexOf(d.longSec) >= 0) rec.longSec = d.longSec;
        if ([0, 6, 10, 15, 20].indexOf(d.autoNext) >= 0) rec.autoNext = d.autoNext;
        if (Array.isArray(d.eyeColors)) {
          var ec = d.eyeColors.filter(function (c, i, a) { return colorOf(c) && a.indexOf(c) === i; }).slice(0, 6);
          if (ec.length >= 2) rec.eyeColors = ec;
        }
        if (d.sound === false) rec.sound = false;
      }
      kyozaiStore.setItem(STORE_KEY + '-t', '1');
      kyozaiStore.removeItem(STORE_KEY + '-t');
    } catch (e) { canSave = false; }
  })();
  function save() {
    try { kyozaiStore.setItem(STORE_KEY, JSON.stringify(rec)); return true; } catch (e) { return false; }
  }

  // ---------- 音（その場で 作る） ----------
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  function unlockAudio() {
    if (!AC) return;
    try {
      if (!ctx) ctx = new AC();
      if (ctx.state !== 'running' && ctx.resume) ctx.resume();
      var src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(1, 1, 22050);
      src.connect(ctx.destination);
      src.start(0);
    } catch (e) {}
  }
  function tone(t, freq, vol, len, type) {
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + len + 0.05);
  }
  function bell(t, freq, vol) {
    tone(t, freq, vol, 1.1);
    tone(t, freq * 2, vol * 0.15, 0.6);
  }
  function play(fn) {
    if (!rec.sound || !AC) return;
    try {
      if (!ctx) ctx = new AC();
      var go = function () { fn(ctx.currentTime + 0.02); };
      if (ctx.state !== 'running' && ctx.resume) ctx.resume().then(go, go);
      else go();
    } catch (e) {}
  }
  function sPaint() { play(function (t) { tone(t, 520, 0.08, 0.12, 'triangle'); tone(t + 0.06, 780, 0.06, 0.16, 'triangle'); }); }
  function sPick() { play(function (t) { tone(t, 880, 0.05, 0.1, 'sine'); }); }
  // きまった：やさしい「ポーン」
  function sChoose() { play(function (t) { bell(t, 659, 0.1); bell(t + 0.14, 988, 0.07); }); }
  function sDone() { play(function (t) { [523, 659, 784, 1047].forEach(function (f, i) { bell(t + i * 0.17, f, 0.12); }); }); }
  // よみあげ（onEnd：よみおわったら。よめない ときも かならず よぶ）
  var sayToken = 0;
  function say(text, onEnd) {
    var my = ++sayToken;
    var called = false;
    function end() { if (called || my !== sayToken) return; called = true; if (onEnd) onEnd(); }
    if (!rec.sound || !window.speechSynthesis || !window.SpeechSynthesisUtterance) { setTimeout(end, 300); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      u.rate = 0.9;
      u.onend = end;
      u.onerror = end;
      speechSynthesis.speak(u);
    } catch (e) { setTimeout(end, 300); return; }
    // よみあげが おわった しらせが こない ときの ために
    setTimeout(end, 1200 + text.length * 220);
  }
  function hush() { sayToken++; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }

  // ---------- べんりな もの ----------
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function emptyFills(pic) { return pic.regions.map(function () { return null; }); }
  function painted(fills) { return fills.some(function (c) { return !!c; }); }
  var toastTimer = 0;
  function toast(text) {
    var t = $('toast');
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function dateText(ms) {
    var d = new Date(ms);
    return (d.getMonth() + 1) + 'がつ ' + d.getDate() + 'にち';
  }

  // 絵を SVG に する（画面・さくひん の 小さな 絵 で つかう）
  function picSvg(pic, fills, live) {
    var s = '<svg viewBox="0 0 400 400" aria-hidden="true" focusable="false">';
    s += '<g class="rg">';
    pic.regions.forEach(function (d, i) {
      s += '<path d="' + d + '" fill="' + ((fills && fills[i]) || '#ffffff') + '" stroke="' + INK + '" stroke-width="' + (pic.lw || 5) + '" stroke-linejoin="round"' +
        (live ? ' data-i="' + i + '"' : '') + '/>';
    });
    s += '</g><g class="dc">';
    pic.deco.forEach(function (x) {
      var w = x.w == null ? 4 : x.w;
      s += '<path d="' + x.d + '" fill="' + (x.f || 'none') + '"' +
        (w ? ' stroke="' + INK + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' : '') + '/>';
    });
    return s + '</g></svg>';
  }

  // 絵を 画像（PNG）に する（写真に 保存 する とき）
  function picPng(pic, fills, size) {
    var cv = document.createElement('canvas');
    cv.width = cv.height = size;
    var g = cv.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, size, size);
    g.scale(size / 400, size / 400);
    ART.paint(g, pic, fills);
    return cv.toDataURL('image/png');
  }

  // ---------- しゃしんに ほぞん ----------
  function savePhoto(pic, fills) {
    var url;
    try { url = picPng(pic, fills, 1200); } catch (e) { toast('がぞうを つくれなかったよ'); return; }
    var file = null;
    try {
      var bin = atob(url.split(',')[1]);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      file = new File([arr], 'nurie-' + pic.id + '.png', { type: 'image/png' });
    } catch (e) { file = null; }
    // iPad：「共有」が ひらくので「画像を保存」を えらぶと 写真に 入る
    if (file && navigator.canShare && navigator.share) {
      var ok = false;
      try { ok = navigator.canShare({ files: [file] }); } catch (e) { ok = false; }
      if (ok) {
        navigator.share({ files: [file] }).catch(function (err) {
          if (!err || err.name !== 'AbortError') showPhotoFallback(url, pic);
        });
        return;
      }
    }
    showPhotoFallback(url, pic);
  }
  function showPhotoFallback(url, pic) {
    $('photoImg').src = url;
    $('photoDl').href = url;
    $('photoDl').setAttribute('download', 'nurie-' + pic.id + '.png');
    openOverlay($('photoEl'));
  }
  $('photoClose').addEventListener('click', function () { closeOverlay($('photoEl')); $('photoImg').removeAttribute('src'); });

  // ---------- うごかす（「うごく おえかき」へ わたす） ----------
  // わたすのは「どの えを なにいろで ぬったか」だけ（画像は つくらない）。うけとった ほうで すぐ けす
  function goMove(pic, fills) {
    try { sessionStorage.setItem('ugoku-nurie', JSON.stringify({ pic: pic.id, fills: fills })); }
    catch (e) { toast('いまは うごかせないよ'); return; }
    hush();
    stopEye();
    KUser.passTo('ugoku');       // おなじ 人の まま ひらく（「だれが やる？」を もういちど きかない）
    location.href = '../ugoku/';
  }

  // ---------- ダイアログ ----------
  var overlays = [];
  function openOverlay(el) {
    el.hidden = false;
    if (overlays.indexOf(el) < 0) overlays.push(el);
    var b = el.querySelector('.btn-main, button');
    if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeOverlay(el) {
    el.hidden = true;
    overlays = overlays.filter(function (x) { return x !== el; });
  }
  function anyOverlay() { return overlays.length > 0 || !!document.querySelector('.ss-wrap, .ss-cal'); }

  // かくにん：ask({ title, sub, yes, no, onYes })
  var askYesFn = null;
  function ask(o) {
    $('askTitle').textContent = o.title;
    $('askSub').textContent = o.sub || '';
    $('askSub').hidden = !o.sub;
    $('askYes').textContent = o.yes;
    $('askNo').textContent = o.no;
    askYesFn = o.onYes;
    openOverlay($('askEl'));
    try { $('askNo').focus({ preventScroll: true }); } catch (e) {}
  }
  $('askNo').addEventListener('click', function () { closeOverlay($('askEl')); askYesFn = null; });
  $('askYes').addEventListener('click', function () {
    closeOverlay($('askEl'));
    var f = askYesFn; askYesFn = null;
    if (f) f();
  });

  // ---------- がめんの きりかえ ----------
  var mode = 'start';
  var curTheme = null;
  var backTo = 'pick';
  var screens = { start: $('startEl'), pick: $('pickEl'), paint: $('paintEl'), works: $('worksEl') };
  function show(m) {
    mode = m;
    Object.keys(screens).forEach(function (k) { screens[k].hidden = k !== m; });
    $('backBtn').hidden = m === 'start';
    $('tools').hidden = m !== 'paint';
    document.body.classList.toggle('is-painting', m === 'paint');
    $('gearHint').hidden = true;
    if (m !== 'paint') stopEye();
  }

  // ---------- はじめの がめん ----------
  function renderThemes() {
    var box = $('themes');
    box.innerHTML = '';
    ART.themes().forEach(function (t) {
      var samples = [];
      groupsOf(t).forEach(function (g) { samples = samples.concat(g.items.filter(function (p) { return p.level === 'kantan'; })); });
      samples = samples.slice(0, 4);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice theme';
      b.innerHTML = '<span class="theme-pics">' + samples.map(function (p) { return picSvg(p, null); }).join('') + '</span>' +
        '<span>' + esc(t.name) + '</span>';
      b.addEventListener('click', function () { unlockAudio(); openPick(t); });
      box.appendChild(b);
    });
  }
  function renderHow() {
    Array.prototype.forEach.call(document.querySelectorAll('.how'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.how === rec.how));
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.how'), function (b) {
    b.addEventListener('click', function () { rec.how = b.dataset.how; save(); renderHow(); });
  });
  function renderWorksCount() {
    $('worksCount').textContent = rec.works.length ? rec.works.length + 'まい' : '';
  }
  function showStart() {
    show('start');
    $('title').textContent = 'ぬりえ';
    renderHow();
    renderWorksCount();
  }

  // ---------- えを えらぶ ----------
  // きせつ は いまの 月から じゅんに ならべる
  function groupsOf(t) {
    if (!t.months) return t.groups;
    var m = new Date().getMonth();
    return t.groups.slice(m).concat(t.groups.slice(0, m));
  }
  function curLevel() { return rec.how === 'eye' ? 'kantan' : rec.level; }
  (function buildLevels() {
    var box = $('levels');
    ART.LEVELS.forEach(function (lv) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn level';
      b.setAttribute('role', 'tab');
      b.setAttribute('data-level', lv.id);
      b.innerHTML = '<span class="level-dots" aria-hidden="true">' + ['', '●', '●●', '●●●'][ART.LEVELS.indexOf(lv) + 1] + '</span>' + lv.name;
      b.addEventListener('click', function () {
        if (rec.level === lv.id) return;
        unlockAudio();
        rec.level = lv.id;
        save();
        openPick(curTheme);
      });
      box.appendChild(b);
    });
  })();
  function openPick(t) {
    curTheme = t || curTheme;
    show('pick');
    $('title').textContent = curTheme.name;
    var lv = curLevel(), eyeOnly = rec.how === 'eye';
    $('levels').hidden = eyeOnly;
    $('eyeOnlyNote').hidden = !eyeOnly;
    Array.prototype.forEach.call(document.querySelectorAll('.level'), function (b) {
      b.setAttribute('aria-selected', String(b.getAttribute('data-level') === lv));
    });
    var list = $('pickList');
    list.innerHTML = '';
    var nowM = new Date().getMonth() + 1;
    groupsOf(curTheme).forEach(function (g) {
      var items = g.items.filter(function (p) { return p.level === lv; });
      if (!items.length) return;
      if (g.name) {
        var h = document.createElement('h2');
        h.className = 'grp-h';
        h.innerHTML = esc(g.name) + (g.sub ? ' <small>' + esc(g.sub) + '</small>' : '') + (g.month === nowM ? ' <b class="now">いまの つき</b>' : '');
        list.appendChild(h);
      }
      var grid = document.createElement('div');
      grid.className = 'grid';
      items.forEach(function (p) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'thumb';
        b.innerHTML = picSvg(p, null) + '<span>' + esc(p.name) + '</span>';
        b.addEventListener('click', function () { unlockAudio(); backTo = 'pick'; openPaint(p, null, null); });
        grid.appendChild(b);
      });
      list.appendChild(grid);
    });
    list.scrollTop = 0;
    screens.pick.scrollTop = 0;
  }

  // ---------- ぬる ----------
  var P = null;          // { pic, fills, hist, workId, dirty }
  var paths = [];
  var curColor = COLORS[0].c;
  var picSvgEl = $('picSvg');

  function openPaint(pic, fills, workId) {
    P = { pic: pic, fills: fills ? fills.slice() : emptyFills(pic), hist: [], workId: workId, dirty: false };
    show('paint');
    $('title').textContent = pic.name;
    var tmp = document.createElement('div');
    tmp.innerHTML = picSvg(pic, P.fills, true);
    picSvgEl.innerHTML = tmp.firstChild.innerHTML;
    picSvgEl.setAttribute('aria-label', pic.name + 'の ぬりえ');
    paths = Array.prototype.slice.call(picSvgEl.querySelectorAll('.rg path'));
    renderTools();
    buildPalette(pic.level === 'komakai' ? COLORS24 : COLORS);
    setEyeUi(false);
    setOtehon(false);
    setZoomable(pic.level === 'komakai');
    if (rec.how === 'eye') {
      if (pic.level === 'kantan') startEye();
      else toast('この えは ゆびで ぬってね（めで ぬる は「かんたん」の えだけ）');
    } else if (pic.level === 'komakai') {
      toast('ゆび 2ほんで ひろげると おおきく なるよ');
    }
  }

  function applyFill(i) {
    var p = paths[i];
    if (!p) return;
    p.setAttribute('fill', P.fills[i] || '#ffffff');
  }
  function paint(i, color) {
    if (!P || i < 0 || i >= P.fills.length) return false;
    var c = color === '#ffffff' ? null : color;
    if (P.fills[i] === c) { sPaint(); return true; }
    P.hist.push({ i: i, prev: P.fills[i] });
    P.fills[i] = c;
    P.dirty = true;
    applyFill(i);
    sPaint();
    renderTools();
    return true;
  }
  function undo() {
    if (!P || !P.hist.length) return;
    var h = P.hist.pop();
    if (h.all) {
      P.fills = h.all.slice();
      P.fills.forEach(function (c, i) { applyFill(i); });
    } else {
      P.fills[h.i] = h.prev;
      applyFill(h.i);
    }
    P.dirty = true;
    renderTools();
  }
  function clearAll() {
    if (!P || !painted(P.fills)) return;
    P.hist.push({ all: P.fills.slice() });
    P.fills = emptyFills(P.pic);
    P.fills.forEach(function (c, i) { applyFill(i); });
    P.dirty = true;
    renderTools();
  }
  function renderTools() {
    $('undoBtn').disabled = !P || !P.hist.length;
    $('clearBtn').disabled = !P || !painted(P.fills);
  }

  picSvgEl.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('path[data-i]') : null;
    if (!t || !P) return;
    if (zoomBusy()) return;   // ゆび 2ほんで うごかした あとは ぬらない
    unlockAudio();
    var i = Number(t.getAttribute('data-i'));
    if (E.on) { eyeTapRegion(i); return; }   // めで ぬる：せんせいが ばしょを えらぶ
    paint(i, curColor);
  });

  $('undoBtn').addEventListener('click', function () { undo(); if (E.on) enterStep(1, { reorder: true }); });
  $('clearBtn').addEventListener('click', function () {
    ask({ title: 'ぜんぶ けす？', sub: 'ぬった いろが ぜんぶ きえるよ。', yes: 'ぜんぶ けす', no: 'けさない',
      onYes: function () { clearAll(); if (E.on) enterStep(1, { reorder: true }); } });
  });

  // パレット（こまかい 絵は 24しょく）
  var palBtns = [];
  function buildPalette(list) {
    var box = $('palette');
    box.innerHTML = '';
    palBtns = [];
    box.classList.toggle('is-many', list.length > 14);
    if (!list.some(function (c) { return c.c === curColor; })) curColor = list[0].c;
    list.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pal';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', c.name);
      b.setAttribute('data-c', c.c);
      b.style.background = c.c;
      b.style.setProperty('--chk', isLight(c.c) ? INK : '#ffffff');
      b.addEventListener('click', function () { unlockAudio(); curColor = c.c; renderColor(); sPick(); });
      box.appendChild(b);
      palBtns.push(b);
    });
    renderColor();
  }
  function renderColor() {
    palBtns.forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-c') === curColor)); });
  }

  // おてほん（いろを ぬった 見本を 小さく 出す。見本どおりで なくて よい）
  function setOtehon(on) {
    var el = $('otehonEl');
    if (on && P) el.innerHTML = picSvg(P.pic, P.pic.sample);
    else el.innerHTML = '';
    el.hidden = !on;
    $('otehonBtn').setAttribute('aria-pressed', String(!!on));
  }
  $('otehonBtn').addEventListener('click', function () { unlockAudio(); setOtehon($('otehonEl').hidden); });
  $('otehonEl').addEventListener('click', function () { setOtehon(false); });

  // ---------- こまかい 絵：ゆび 2本で 大きく・小さく（1本は ぬる） ----------
  var Z = { on: false, s: 1, x: 0, y: 0, ptrs: {}, pinch: null, until: 0 };
  var MAX_ZOOM = 6;
  function setView() {
    var w = 400 / Z.s;
    Z.x = Math.max(0, Math.min(400 - w, Z.x));
    Z.y = Math.max(0, Math.min(400 - w, Z.y));
    picSvgEl.setAttribute('viewBox', (Math.round(Z.x * 100) / 100) + ' ' + (Math.round(Z.y * 100) / 100) + ' ' + (Math.round(w * 100) / 100) + ' ' + (Math.round(w * 100) / 100));
    $('zenBtn').disabled = Z.s <= 1.01;
  }
  function resetZoom() { Z.s = 1; Z.x = 0; Z.y = 0; Z.ptrs = {}; Z.pinch = null; setView(); }
  function setZoomable(on) {
    Z.on = on;
    $('canvasBox').classList.toggle('is-zoom', on);
    $('zenBtn').hidden = !on;
    resetZoom();
  }
  // がめんの 点 → 絵の 中の 点
  function picBox() {
    var r = picSvgEl.getBoundingClientRect(), side = Math.min(r.width, r.height);
    return { ox: r.left + (r.width - side) / 2, oy: r.top + (r.height - side) / 2, side: side };
  }
  function zoomAt(sx, sy, newS, keep) {
    var bx = picBox();
    newS = Math.max(1, Math.min(MAX_ZOOM, newS));
    var k = (400 / newS) / bx.side;
    Z.s = newS;
    Z.x = keep[0] - (sx - bx.ox) * k;
    Z.y = keep[1] - (sy - bx.oy) * k;
    setView();
  }
  function svgPt(sx, sy) {
    var bx = picBox(), k = (400 / Z.s) / bx.side;
    return [Z.x + (sx - bx.ox) * k, Z.y + (sy - bx.oy) * k];
  }
  function zoomBusy() { return Z.on && (Object.keys(Z.ptrs).length > 1 || performance.now() < Z.until); }
  function pinchInfo() {
    var ks = Object.keys(Z.ptrs), a = Z.ptrs[ks[0]], b = Z.ptrs[ks[1]];
    return { d: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
  }
  var cbox = $('canvasBox');
  cbox.addEventListener('pointerdown', function (e) {
    if (!Z.on || e.pointerType === 'mouse') return;
    Z.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(Z.ptrs).length === 2) {
      var pi = pinchInfo();
      Z.pinch = { d: pi.d, s: Z.s, keep: svgPt(pi.mx, pi.my) };
    }
  });
  cbox.addEventListener('pointermove', function (e) {
    if (!Z.on || !Z.ptrs[e.pointerId]) return;
    Z.ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Z.pinch && Object.keys(Z.ptrs).length >= 2) {
      e.preventDefault();
      var pi = pinchInfo();
      zoomAt(pi.mx, pi.my, Z.pinch.s * pi.d / Z.pinch.d, Z.pinch.keep);
    }
  });
  function ptrUp(e) {
    if (!Z.ptrs[e.pointerId]) return;
    var wasPinch = Object.keys(Z.ptrs).length > 1 || !!Z.pinch;
    delete Z.ptrs[e.pointerId];
    if (wasPinch) Z.until = performance.now() + 450;
    if (Object.keys(Z.ptrs).length < 2) Z.pinch = null;
  }
  cbox.addEventListener('pointerup', ptrUp);
  cbox.addEventListener('pointercancel', ptrUp);
  // iPad の ページ ぜんたいの 拡大を とめる
  cbox.addEventListener('gesturestart', function (e) { if (Z.on) e.preventDefault(); });
  // マウスの ホイールでも 大きく できる（パソコンで ためす とき）
  cbox.addEventListener('wheel', function (e) {
    if (!Z.on) return;
    e.preventDefault();
    zoomAt(e.clientX, e.clientY, Z.s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), svgPt(e.clientX, e.clientY));
  }, { passive: false });
  $('zenBtn').addEventListener('click', function () { unlockAudio(); resetZoom(); });

  // できた！
  $('doneBtn').addEventListener('click', function () {
    if (!P) return;
    unlockAudio();
    if (!painted(P.fills)) { toast('いろを ぬってから おしてね'); return; }
    var ok = saveWork();
    $('maru').innerHTML = hanamaruSvg();
    $('doneThumb').innerHTML = picSvg(P.pic, P.fills);
    $('doneSub').textContent = ok ? '「さくひん」に ほぞん したよ。'
      : (canSave ? 'さくひんが いっぱいで ほぞん できなかったよ。いらない さくひんを けしてね。' : 'この iPad では さくひんを ほぞん できません。');
    if (E.on) { hush(); unlight(); }
    openOverlay($('doneEl'));
    sDone();
    say('できたね');
  });
  function saveWork() {
    if (!canSave) return false;
    var now = Date.now();
    var w = P.workId ? rec.works.filter(function (x) { return x.id === P.workId; })[0] : null;
    if (w) {
      w.fills = P.fills.slice();
      w.t = now;
      rec.works = [w].concat(rec.works.filter(function (x) { return x !== w; }));
    } else {
      if (rec.works.length >= MAX_WORKS) return false;
      w = { id: 'w' + now.toString(36) + Math.floor(Math.random() * 1000).toString(36), pic: P.pic.id, fills: P.fills.slice(), t: now };
      rec.works.unshift(w);
    }
    if (!save()) {
      rec.works = rec.works.filter(function (x) { return x !== w; });
      return false;
    }
    P.workId = w.id;
    P.dirty = false;
    return true;
  }
  $('donePhotoBtn').addEventListener('click', function () { if (P) savePhoto(P.pic, P.fills); });
  $('doneMoveBtn').addEventListener('click', function () { if (P) goMove(P.pic, P.fills); });
  $('doneMoreBtn').addEventListener('click', function () {
    closeOverlay($('doneEl'));
    if (E.on) enterStep(1, { reorder: true });
  });
  $('doneNextBtn').addEventListener('click', function () {
    closeOverlay($('doneEl'));
    if (curTheme) openPick(curTheme); else showStart();
  });

  // はなまる（ぐるぐる と はなびら）
  function hanamaruSvg() {
    var d = '', k = 9, R = 40, i;
    for (i = 0; i <= k; i++) {
      var a = i / k * Math.PI * 2 - Math.PI / 2;
      d += (i === 0 ? 'M' : 'A11 11 0 0 1 ') + (50 + Math.cos(a) * R).toFixed(1) + ' ' + (50 + Math.sin(a) * R).toFixed(1) + ' ';
    }
    var sp = '';
    for (i = 0; i <= 80; i++) {
      var t = i / 80;
      var ang = t * Math.PI * 2 * 2.4 - Math.PI / 2;
      var rr = 4 + t * 26;
      sp += (i === 0 ? 'M' : 'L') + (50 + Math.cos(ang) * rr).toFixed(1) + ' ' + (50 + Math.sin(ang) * rr).toFixed(1) + ' ';
    }
    return '<svg viewBox="-4 -4 108 108">' +
      '<path class="hm-line" pathLength="1" d="' + sp + '" fill="none" stroke="#e0524a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="hm-line" pathLength="1" d="' + d + '" fill="none" stroke="#e0524a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  // ---------- めで ぬる（../shared/shisen.js） ----------
  // 1 どこを ぬる？ → 2 なにいろ？ → 3 これで いい？ の じゅんに、1つずつ 左右の 2たくで きめる
  //   みつめて えらぶ：おなじ ほうを rec.dwellSec びょう みつづけたら きまる（きまったら まんなかを みるまで つぎは きまらない）
  //   ながく みたほう：rec.longSec びょうの あいだに ながく みていた ほう（どっちかな と おなじ きまり）
  var eye = window.Shisen ? Shisen.create({}) : null;
  var E = {
    on: false, step: 1, order: [], pos: 0, region: -1, pair: 0, color: null,
    listen: false, pending: null, paused: false,
    held: null, heldT: 0, needCenter: false, idle: 0,
    M: { el: 0, L: 0, R: 0 },
    last: 0, raf: 0, msg: '', state: '', calibrated: false
  };

  var ICON = {
    next: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 24h28M26 12l12 12-12 12" fill="none" stroke="#3d3a35" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    brush: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 6l12 12-16 16-12-12z" fill="#fffdf7" stroke="#3d3a35" stroke-width="3" stroke-linejoin="round"/><path d="M14 22l12 12-4 4c-4 4-10 4-14 6 2-4 2-10 6-14z" fill="#e8862a" stroke="#3d3a35" stroke-width="3" stroke-linejoin="round"/></svg>',
    redo: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 28 8 18l10-10" fill="none" stroke="#3d3a35" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 18h20a12 12 0 0 1 0 24h-6" fill="none" stroke="#3d3a35" stroke-width="5" stroke-linecap="round"/></svg>',
    ok: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 25l10 10 20-22" fill="none" stroke="#3d3a35" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function setEyeUi(on) {
    $('sideL').hidden = !on;
    $('sideR').hidden = !on;
    $('steps').hidden = !on;
    $('eyeBar').hidden = !on;
    $('palette').hidden = on;
    var prev = !!(on && eye && Shisen.loadSettings().preview);
    $('camPrev').hidden = !prev;
    if (eye) eye.showPreview(prev ? $('camPrev') : null);
    if (!on) {
      $('camMsg').hidden = true; E.msg = '';
      $('restEl').hidden = true;
      $('maruPop').hidden = true;
    }
  }

  // カメラを つかう：なぜ つかうかを せつめい → きょか → めの じゅんび（calib が true なら かならず あわせる）
  function useCam(next, onCancel, calib) {
    if (!eye) { toast('この ブラウザでは めで ぬる は つかえません'); if (onCancel) onCancel(); return; }
    eye.setSource(Shisen.loadSettings().source);
    Shisen.explain({
      eye: eye,
      purpose: 'えを ぬる',
      onOk: function () {
        if (!calib && eye.canJudge() && E.calibrated) { next(); return; }
        Shisen.calibrate(eye, {
          speak: rec.sound,
          onDone: function () { E.calibrated = true; next(); },
          onCancel: function () { if (onCancel) onCancel(); }
        });
      },
      onCancel: function () { if (onCancel) onCancel(); }
    });
  }

  function startEye() {
    useCam(function () {
      if (mode !== 'paint') { stopEye(); return; }
      E.on = true;
      E.paused = false;
      E.region = -1;
      E.pair = 0;
      E.last = performance.now();
      setEyeUi(true);
      cancelAnimationFrame(E.raf);
      E.raf = requestAnimationFrame(eyeTick);
      enterStep(1, { reorder: true });
    }, function () {
      // やめた ときは ゆびで ぬれる まま
      stopEye();
      if (mode === 'paint') toast('ゆびで ぬる ことも できるよ');
    }, false);
  }
  function stopEye() {
    cancelAnimationFrame(E.raf);
    if (E.on) { hush(); unlight(); }
    E.on = false;
    E.pending = null;
    setEyeUi(false);
    if (eye && eye.isRunning()) eye.stop();
  }

  // ---- いろ ----
  function eyeColors() { return rec.eyeColors.map(colorOf).filter(Boolean); }
  function pairCount() { return Math.max(1, Math.ceil(eyeColors().length / 2)); }
  function pairColors() {
    var cs = eyeColors(), n = cs.length, k = (E.pair % pairCount()) * 2;
    return [cs[k % n], cs[(k + 1) % n]];
  }

  // ---- ひかる 場所 ----
  function unlight() {
    paths.forEach(function (p, i) {
      if (p.getAttribute('stroke') !== INK) { p.setAttribute('stroke', INK); p.setAttribute('stroke-width', '5'); applyFill(i); }
    });
  }
  function light(i, line) {
    unlight();
    var p = paths[i];
    if (p) { p.setAttribute('stroke', line); p.setAttribute('stroke-width', '10'); }
  }
  function mix(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    var r = Math.round(((x >> 16) & 255) * (1 - t) + ((y >> 16) & 255) * t);
    var g = Math.round(((x >> 8) & 255) * (1 - t) + ((y >> 8) & 255) * t);
    var bl = Math.round((x & 255) * (1 - t) + (y & 255) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  function setRing(id, a) { $(id).style.strokeDashoffset = String(1 - Math.max(0, Math.min(1, a))); }
  function regionName(i) { return P.pic.names[i] || ''; }

  // ---- だんかい ----
  function renderSteps() {
    Array.prototype.forEach.call(document.querySelectorAll('.step'), function (li) {
      var k = Number(li.getAttribute('data-step'));
      li.classList.toggle('is-now', k === E.step);
      li.classList.toggle('is-past', k < E.step);
      if (k === E.step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    $('stepBackBtn').disabled = E.step === 1;
    $('otherBtn').hidden = E.step !== 2;
  }
  function setFace(side, html, bg, label) {
    var f = $(side === 'L' ? 'faceL' : 'faceR');
    f.innerHTML = html;
    f.style.background = bg || '';
    $(side === 'L' ? 'labelL' : 'labelR').textContent = label;
    $(side === 'L' ? 'chooseL' : 'chooseR').setAttribute('aria-label', (side === 'L' ? 'ひだり：' : 'みぎ：') + label);
  }
  function renderChoices() {
    if (E.step === 1) {
      setFace('L', ICON.next, '', 'つぎの ところ');
      setFace('R', ICON.brush, '', 'ここを ぬる');
    } else if (E.step === 2) {
      var pc = pairColors();
      setFace('L', '', pc[0].c, pc[0].name);
      setFace('R', '', pc[1].c, pc[1].name);
    } else {
      setFace('L', ICON.redo, '', 'やりなおす');
      setFace('R', ICON.ok, '', 'いいよ');
    }
  }
  function setState(t) {
    if (t === E.state) return;
    E.state = t;
    $('eyeState').textContent = t;
  }
  function stateText() {
    var name = E.region >= 0 ? regionName(E.region) : '';
    if (E.step === 1) return 'いま ひかっている ところ：' + name;
    if (E.step === 2) return name + ' を なにいろに する？';
    return name + ' を ' + (E.color ? E.color.iro : '') + 'に するよ';
  }

  // えらぶ ための じゅんびを もどす（あたらしく えらびはじめる）
  function resetInput() {
    E.held = null; E.heldT = 0; E.idle = 0;
    E.M.el = 0; E.M.L = 0; E.M.R = 0;
    setRing('ringL', 0); setRing('ringR', 0);
    $('sideL').classList.remove('is-look', 'is-chosen');
    $('sideR').classList.remove('is-look', 'is-chosen');
    $('timerEl').hidden = true;
  }
  // よみあげて から えらびはじめる
  function speakThenListen(text) {
    E.listen = false;
    resetInput();
    setState(stateText());
    say(text, function () {
      if (!E.on) return;
      resetInput();
      E.listen = true;
    });
  }

  // opts.reorder：まだ ぬっていない 場所から じゅんばんを つくりなおす
  function enterStep(step, opts) {
    opts = opts || {};
    E.pending = null;
    E.step = step;
    renderSteps();
    if (step === 1) {
      if (opts.reorder || !E.order.length) {
        var base = [];
        for (var i = 1; i < P.pic.regions.length; i++) base.push(i);
        base.push(0);   // うしろの 背景は さいごに
        E.order = base.filter(function (k) { return !P.fills[k]; }).concat(base.filter(function (k) { return !!P.fills[k]; }));
        E.pos = 0;
      }
      E.region = E.order[E.pos];
      light(E.region, LIT_LINE);
      renderChoices();
      speakThenListen('どこを ぬる？ ' + regionName(E.region));
    } else if (step === 2) {
      light(E.region, LIT_LINE);
      renderChoices();
      var pc = pairColors();
      speakThenListen('なにいろ？ ' + pc[0].name + '？ ' + pc[1].name + '？');
    } else {
      light(E.region, CHOSEN_LINE);
      renderChoices();
      speakThenListen(regionName(E.region) + 'を ' + E.color.iro + 'に するよ。いい？');
    }
  }
  function nextRegion() {
    E.pos = (E.pos + 1) % E.order.length;
    E.region = E.order[E.pos];
    light(E.region, LIT_LINE);
    speakThenListen(regionName(E.region));
  }
  function nextPair() {
    E.pair = (E.pair + 1) % pairCount();
    renderChoices();
    var pc = pairColors();
    speakThenListen(pc[0].name + '？ ' + pc[1].name + '？');
  }

  // きまった：やさしい 音 → 1びょう おいて すすむ
  function decide(side) {
    if (!E.on || E.pending || E.paused) return;
    E.listen = false;
    hush();
    sChoose();
    $(side === 'L' ? 'sideL' : 'sideR').classList.add('is-chosen');
    $(side === 'L' ? 'sideL' : 'sideR').classList.remove('is-look');
    setRing(side === 'L' ? 'ringL' : 'ringR', 1);
    setRing(side === 'L' ? 'ringR' : 'ringL', 0);
    $('timerEl').hidden = true;
    E.needCenter = true;
    E.pending = { t: DECIDE_MS, fn: function () { act(side); } };
  }
  function act(side) {
    if (E.step === 1) {
      if (side === 'L') nextRegion();
      else { E.pair = 0; enterStep(2); }
    } else if (E.step === 2) {
      E.color = pairColors()[side === 'L' ? 0 : 1];
      enterStep(3);
    } else if (side === 'L') {
      enterStep(2);
    } else {
      // いいよ：ぬって、はなまると キラキラ → 1 に もどる
      var i = E.region;
      unlight();
      paint(i, E.color.c);
      celebrate(i);
      E.listen = false;
      setState('');
      say('できたね');
      E.pending = { t: 2600, fn: function () { $('maruPop').hidden = true; enterStep(1, { reorder: true }); } };
    }
  }

  // せんせいが 絵の 場所を タップ（1 どこを ぬる？ の とき）
  function eyeTapRegion(i) {
    if (E.step !== 1 || E.pending || E.paused) return;
    var k = E.order.indexOf(i);
    if (k < 0) return;
    E.pos = k;
    E.region = i;
    light(i, LIT_LINE);
    decide('R');
  }

  // はなまると キラキラ
  function celebrate(i) {
    var pop = $('maruPop');
    pop.innerHTML = hanamaruSvg();
    pop.hidden = false;
    var box = $('canvasBox').getBoundingClientRect();
    var r = paths[i] ? paths[i].getBoundingClientRect() : box;
    var cx = r.left + r.width / 2 - box.left, cy = r.top + r.height / 2 - box.top;
    var fx = $('fx');
    for (var k = 0; k < 10; k++) {
      var a = k / 10 * Math.PI * 2, dist = 60 + Math.random() * 50;
      var sp = document.createElement('span');
      sp.className = 'spark';
      sp.style.left = cx + 'px';
      sp.style.top = cy + 'px';
      sp.style.setProperty('--dx', Math.round(Math.cos(a) * dist) + 'px');
      sp.style.setProperty('--dy', Math.round(Math.sin(a) * dist) + 'px');
      sp.innerHTML = '<svg viewBox="0 0 20 20"><path d="M10 0 L12.5 7.5 L20 10 L12.5 12.5 L10 20 L7.5 12.5 L0 10 L7.5 7.5Z" fill="' + (k % 2 ? '#f0c75a' : '#f6a5bd') + '"/></svg>';
      fx.appendChild(sp);
      setTimeout(function (x) { return function () { if (x.parentNode) x.parentNode.removeChild(x); }; }(sp), 1200);
    }
    sDone();
  }

  // せんせい：ひとつ まえ・ほかの いろ・いちじ ていし・ひだり／みぎを タップ
  $('stepBackBtn').addEventListener('click', function () {
    if (!E.on || E.paused || E.step === 1) return;
    hush();
    $('maruPop').hidden = true;
    enterStep(E.step - 1);
  });
  $('otherBtn').addEventListener('click', function () {
    if (!E.on || E.paused || E.step !== 2 || E.pending) return;
    unlockAudio();
    nextPair();
  });
  function setPaused(on) {
    if (!E.on) return;
    E.paused = on;
    $('restEl').hidden = !on;
    $('pauseBtn').setAttribute('aria-pressed', String(on));
    if (on) {
      hush();
      E.listen = false;
      resetInput();
      setState('ひと やすみ ちゅう');
    } else {
      // つづける：いまの だんかいを もういちど よみあげて から
      E.state = '';
      if (E.pending) return;   // すすむ とちゅう だった ときは そのまま すすむ
      if (E.step === 1) speakThenListen('どこを ぬる？ ' + regionName(E.region));
      else enterStep(E.step);
    }
  }
  $('pauseBtn').addEventListener('click', function () { setPaused(!E.paused); });
  $('resumeBtn').addEventListener('click', function () { unlockAudio(); setPaused(false); });
  $('chooseL').addEventListener('click', function () { unlockAudio(); decide('L'); });
  $('chooseR').addEventListener('click', function () { unlockAudio(); decide('R'); });

  function eyeTick(now) {
    E.raf = requestAnimationFrame(eyeTick);
    var dt = Math.min(0.1, Math.max(0, (now - E.last) / 1000));
    E.last = now;
    if (!E.on || !P) return;
    var blocked = anyOverlay() || E.paused;
    var st = eye.isRunning() ? eye.getStatus() : 'loading';
    var msg = blocked || st === 'ok' ? '' : st === 'dark' ? 'へやを あかるくしてね' : st === 'noface' ? 'かおが みえないよ' : 'じゅんびしています…';
    if (msg !== E.msg) { E.msg = msg; $('camMsg').textContent = msg; $('camMsg').hidden = !msg; }

    // ひかっている 場所を ゆっくり 点めつ（3 では えらんだ いろで）
    if (E.region >= 0 && paths[E.region] && !(E.pending && E.step === 3 && $('maruPop').hidden === false)) {
      var a = 0.5 - 0.5 * Math.cos((now % BLINK_MS) / BLINK_MS * Math.PI * 2);
      var p = paths[E.region];
      if (E.step === 3 && E.color) p.setAttribute('fill', mix(E.color.c, '#ffffff', 0.55 * a));
      else p.setAttribute('fill', mix(P.fills[E.region] || '#ffffff', LIT, 0.2 + 0.6 * a));
    }

    if (blocked) return;
    // きまってから すすむまで（とめている あいだは まつ）
    if (E.pending) {
      E.pending.t -= dt * 1000;
      if (E.pending.t <= 0) { var f = E.pending.fn; E.pending = null; f(); }
      return;
    }
    if (!E.listen || st === 'loading') return;

    var d = st === 'ok' ? eye.getDir() : null;
    if (rec.pickHow === 'long') {
      // ながく みたほう：かおが みえない 時間・まんなかの 時間は かぞえない
      var T = rec.longSec;
      E.M.el += dt;
      if (d === 'left') E.M.L += dt;
      else if (d === 'right') E.M.R += dt;
      setRing('ringL', E.M.L / T);
      setRing('ringR', E.M.R / T);
      $('sideL').classList.toggle('is-look', d === 'left');
      $('sideR').classList.toggle('is-look', d === 'right');
      $('timerEl').hidden = false;
      $('timerFg').style.strokeDashoffset = String(Math.min(1, E.M.el / T));
      var left = String(Math.max(0, Math.ceil(T - E.M.el)));
      if ($('timerText').textContent !== left) $('timerText').textContent = left;
      if (E.M.el >= T) {
        var l = E.M.L, r = E.M.R;
        if ((l < 2 && r < 2) || Math.abs(l - r) < 1) {
          // きまらない：なにいろ？ で 2しょくを かえる せってい なら つぎの 2しょく、それ いがいは もういちど はかる
          if (E.step === 2 && rec.autoNext > 0) nextPair();
          else speakThenListen('もういちど みてね');
        } else {
          decide(l > r ? 'L' : 'R');
        }
      }
      return;
    }

    // みつめて えらぶ
    if (d === 'center') E.needCenter = false;
    var side = d === 'left' ? 'L' : d === 'right' ? 'R' : null;
    if (side && !E.needCenter) {
      if (side !== E.held) { E.held = side; E.heldT = 0; }
      E.heldT += dt;
      if (E.heldT >= rec.dwellSec) { decide(side); return; }
    } else {
      E.held = null; E.heldT = 0;
    }
    setRing('ringL', E.held === 'L' ? E.heldT / rec.dwellSec : 0);
    setRing('ringR', E.held === 'R' ? E.heldT / rec.dwellSec : 0);
    $('sideL').classList.toggle('is-look', E.held === 'L');
    $('sideR').classList.toggle('is-look', E.held === 'R');
    setState(side && E.needCenter ? 'まんなかを みてから えらんでね' : stateText());
    // なにいろ？：どちらも えらばない まま じかんが たったら つぎの 2しょく
    if (E.step === 2 && rec.autoNext > 0 && st === 'ok') {
      if (!E.held) E.idle += dt;
      if (E.idle >= rec.autoNext) nextPair();
    }
  }

  // ---------- さくひん ----------
  var viewing = null;
  function showWorks() {
    show('works');
    $('title').textContent = 'さくひん';
    var list = $('worksList');
    list.innerHTML = '';
    $('worksEmpty').hidden = rec.works.length > 0;
    var grid = document.createElement('div');
    grid.className = 'grid';
    rec.works.forEach(function (w) {
      var pic = ART.get(w.pic);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'thumb';
      b.innerHTML = picSvg(pic, w.fills) + '<span>' + esc(pic.name) + '<br><small>' + dateText(w.t) + '</small></span>';
      b.addEventListener('click', function () { openView(w); });
      grid.appendChild(b);
    });
    list.appendChild(grid);
  }
  function openView(w) {
    viewing = w;
    var pic = ART.get(w.pic);
    $('viewTitle').textContent = pic.name;
    $('viewPic').innerHTML = picSvg(pic, w.fills);
    openOverlay($('viewEl'));
  }
  $('viewCloseBtn').addEventListener('click', function () { closeOverlay($('viewEl')); viewing = null; });
  $('viewPhotoBtn').addEventListener('click', function () { if (viewing) savePhoto(ART.get(viewing.pic), viewing.fills); });
  $('viewMoveBtn').addEventListener('click', function () { if (viewing) goMove(ART.get(viewing.pic), viewing.fills); });
  $('viewEditBtn').addEventListener('click', function () {
    if (!viewing) return;
    var w = viewing;
    closeOverlay($('viewEl'));
    viewing = null;
    unlockAudio();
    var pic = ART.get(w.pic);
    curTheme = ART.themes().filter(function (t) { return t.id === pic.theme; })[0] || curTheme;
    backTo = 'works';
    openPaint(pic, w.fills, w.id);
  });
  $('viewDelBtn').addEventListener('click', function () {
    if (!viewing) return;
    var w = viewing;
    ask({
      title: 'この さくひんを けす？', sub: 'けすと もとに もどせないよ。', yes: 'けす', no: 'けさない',
      onYes: function () {
        rec.works = rec.works.filter(function (x) { return x !== w; });
        save();
        closeOverlay($('viewEl'));
        viewing = null;
        showWorks();
      }
    });
  });
  $('worksBtn').addEventListener('click', function () { unlockAudio(); showWorks(); });

  // ---------- もどる・もくじ ----------
  function leavePaint(go) {
    if (P && P.dirty && painted(P.fills)) {
      ask({ title: 'やめる？', sub: '「できた！」を おしていない いろは きえるよ。', yes: 'やめる', no: 'つづける', onYes: go });
    } else go();
  }
  $('backBtn').addEventListener('click', function () {
    if (mode === 'paint') {
      leavePaint(function () { if (backTo === 'works') showWorks(); else openPick(curTheme); });
    } else showStart();
  });
  $('homeBtn').addEventListener('click', function (e) {
    if (mode === 'paint' && P && P.dirty && painted(P.fills)) {
      e.preventDefault();
      leavePaint(function () { stopEye(); P = null; location.href = $('homeBtn').href; });
    }
  });

  // ---------- せってい（ながおしで ひらく） ----------
  var gearBtn = $('gearBtn');
  var gearHint = $('gearHint');
  var HOLD_MS = 1000;
  var holdTimer = 0, hintTimer = 0, opened = false;
  function startHold() {
    clearTimeout(holdTimer);
    opened = false;
    gearHint.hidden = true;
    gearBtn.classList.add('is-pressing');
    holdTimer = setTimeout(function () {
      opened = true;
      gearBtn.classList.remove('is-pressing');
      openSettings();
    }, HOLD_MS);
  }
  function endHold() {
    if (!holdTimer) return;
    clearTimeout(holdTimer);
    holdTimer = 0;
    gearBtn.classList.remove('is-pressing');
    if (!opened) {
      gearHint.hidden = false;
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () { gearHint.hidden = true; }, 1800);
    }
  }
  gearBtn.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    try { gearBtn.setPointerCapture(e.pointerId); } catch (err) {}
    startHold();
  });
  gearBtn.addEventListener('pointerup', endHold);
  gearBtn.addEventListener('pointercancel', endHold);
  gearBtn.addEventListener('lostpointercapture', endHold);
  gearBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  gearBtn.addEventListener('click', function (e) { e.preventDefault(); });
  gearBtn.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); startHold(); }
  });
  gearBtn.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') endHold(); });

  function openSettings() { renderSettings(); openOverlay($('setEl')); }
  function pressAll(sel, attr, val) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(val))); });
  }
  function renderSettings() {
    var c = window.Shisen ? Shisen.loadSettings() : { source: 'both' };
    pressAll('[data-pickhow]', 'data-pickhow', rec.pickHow);
    pressAll('[data-dwellsec]', 'data-dwellsec', rec.dwellSec);
    pressAll('[data-longsec]', 'data-longsec', rec.longSec);
    pressAll('[data-autonext]', 'data-autonext', rec.autoNext);
    pressAll('[data-cam-src]', 'data-cam-src', c.source);
    pressAll('[data-sound]', 'data-sound', rec.sound ? '1' : '0');
    $('pickHowNote').textContent = rec.pickHow === 'long'
      ? 'ながく みたほう：はかる じかんの あいだに、ひだりと みぎを みていた じかんを くらべて、ながい ほうに きめます（どちらも 2びょう みまん、または さが 1びょう みまん の ときは きめずに もういちど はかります）。'
      : 'みつめて えらぶ：おなじ ほうを きまった じかん みつづけたら きまります。きまった あとは、まんなかを みてから つぎを えらびます。';
    Array.prototype.forEach.call(document.querySelectorAll('[data-eyecolor]'), function (b) {
      b.setAttribute('aria-pressed', String(rec.eyeColors.indexOf(b.getAttribute('data-eyecolor')) >= 0));
    });
    $('eyeColorCount').textContent = rec.eyeColors.length + ' / 6';
    if (window.Shisen && Shisen.renderCalButtons) Shisen.renderCalButtons();
  }
  function bindOpt(sel, attr, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (b) {
      b.addEventListener('click', function () { fn(b.getAttribute(attr)); save(); renderSettings(); });
    });
  }
  bindOpt('[data-pickhow]', 'data-pickhow', function (v) { rec.pickHow = v; if (E.on && !E.pending && !E.paused) enterStep(E.step); });
  bindOpt('[data-dwellsec]', 'data-dwellsec', function (v) { rec.dwellSec = Number(v); });
  bindOpt('[data-longsec]', 'data-longsec', function (v) { rec.longSec = Number(v); });
  bindOpt('[data-autonext]', 'data-autonext', function (v) { rec.autoNext = Number(v); });
  bindOpt('[data-sound]', 'data-sound', function (v) { rec.sound = v === '1'; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-cam-src]'), function (b) {
    b.addEventListener('click', function () {
      if (!window.Shisen) return;
      Shisen.saveSettings({ source: b.dataset.camSrc });
      if (eye) eye.setSource(b.dataset.camSrc);
      renderSettings();
    });
  });
  // めで ぬる で つかう いろ（2〜6いろ。えらんだ じゅんに 2つずつ だす）
  (function buildEyeColors() {
    var box = $('eyeColorOpts');
    COLORS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn opt-btn';
      b.setAttribute('data-eyecolor', c.c);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<i style="background:' + c.c + '"></i>' + c.name;
      b.addEventListener('click', function () {
        var k = rec.eyeColors.indexOf(c.c);
        if (k >= 0) {
          if (rec.eyeColors.length <= 2) { toast('2いろ いじょう えらんでね'); return; }
          rec.eyeColors.splice(k, 1);
        } else {
          if (rec.eyeColors.length >= 6) { toast('6いろまで です。ほかの いろを はずしてから えらんでね'); return; }
          rec.eyeColors.push(c.c);
        }
        E.pair = 0;
        save();
        renderSettings();
        if (E.on && E.step === 2 && !E.pending && !E.paused) enterStep(2);
      });
      box.appendChild(b);
    });
  })();
  $('setClose').addEventListener('click', function () { closeOverlay($('setEl')); });
  $('setTestBtn').addEventListener('click', function () {
    closeOverlay($('setEl'));
    unlockAudio();
    useCam(function () {
      Shisen.openTest(eye, { speak: rec.sound, onClose: function () { if (mode !== 'paint') stopEye(); } });
    }, function () { if (mode !== 'paint') stopEye(); }, !Shisen.loadCalib());
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlays.length) {
      var top = overlays[overlays.length - 1];
      if (top === $('askEl')) $('askNo').click();
      else if (top === $('setEl')) $('setClose').click();
      else if (top === $('viewEl')) $('viewCloseBtn').click();
      else if (top === $('photoEl')) $('photoClose').click();
    }
  });

  // ぬっている とちゅうで ページを 読みなおさない
  window.kyozaiBusy = function () { return mode === 'paint' && !!P && (P.dirty || E.on); };

  // ---------- はじめ ----------
  $('saveWarn').hidden = canSave;
  renderThemes();
  showStart();
})();
