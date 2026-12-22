// うごく おえかき（1かいめ：えを いれて、うみで およぐ ところまで）
// ・えを いれる（とる／えらぶ）→ つかう ところを かこむ → きりぬく（kiri.js）→ うみで およぐ（umi.js）
// ・しゃしんと きりぬいた えは、この ページの メモリの 中だけに ある。iPad に 保存しない。外にも 送らない。
//   「おわる」・ページを とじる・ほかの ページへ いく と きえる
// ・保存する のは「うごきの はやさ」だけ（ユーザーごと。shared/user.js）
(function () {
  'use strict';

  var K = window.UgokuKiri;
  var $ = function (id) { return document.getElementById(id); };
  var STORE_KEY = 'ugoku-v1';
  var MAX_IN = 1600;       // とりこむ ときの 長い ほうの 辺（px）
  var MAX_CUT = 900;       // きりぬく ときの 長い ほうの 辺
  var BRUSH = { s: 0.022, l: 0.06 };    // ふでの 半径（長い ほうの 辺に たいして）
  var UNDO_MAX = 8;

  // ---------- せってい（はやさだけ 保存） ----------
  var speed = 'slow';
  try {
    var saved = JSON.parse(window.KUser.store.getItem(STORE_KEY) || 'null');
    if (saved && saved.speed === 'normal') speed = 'normal';
  } catch (e) {}
  function saveSpeed() {
    try { window.KUser.store.setItem(STORE_KEY, JSON.stringify({ speed: speed })); } catch (e) {}
  }

  // ---------- しゃしんと え（メモリの 中だけ） ----------
  var photo = null;        // とりこんだ しゃしん（ちいさく した canvas）
  var rect = null;         // わく（しゃしんの px）
  var cutState = null;     // { flat, keep, edit, out, undo, rect }
  var pic = null;          // きりぬいた え（canvas）
  var ticket = 0;          // よみこみの とちゅうで「おわる」を おしたら、その けっかを すてる
  var sea = window.UgokuUmi.create($('seaBack'), $('seaFront'));
  sea.setSpeed(speed);

  function kill(c) { if (c) { c.width = 0; c.height = 0; } }
  function dropCut() {
    cutState = null;
    kill($('cutCv')); kill($('ghostCv'));
  }
  function dropPic() { kill(pic); pic = null; sea.clear(); }
  function wipe() {
    ticket++;
    stroke = null; grab = null;
    sea.stop();
    dropPic();
    dropCut();
    kill(photo); photo = null; rect = null;
    kill($('cropCv'));
    closePhoto();
    $('takeFile').value = ''; $('pickFile').value = '';
    $('waitEl').hidden = true;
    closeOverlay($('askEl')); closeOverlay($('setEl'));
    show('start');
  }
  // えが ある あいだは、新しい 版へ きりかわっても よみなおさない
  window.kyozaiBusy = function () { return !!photo; };
  // ほかの ページへ いく・とじる ときは かならず けす（「もどる」で もどって きても のこって いない）
  window.addEventListener('pagehide', wipe);

  // ---------- がめんの きりかえ ----------
  var mode = 'start';
  var screens = { start: $('startEl'), crop: $('cropEl'), cut: $('cutEl'), sea: $('seaEl') };
  var titles = { start: 'うごく おえかき', crop: 'わくで かこむ', cut: 'きりぬき', sea: 'うごく おえかき' };
  function show(m) {
    mode = m;
    Object.keys(screens).forEach(function (k) { screens[k].hidden = k !== m; });
    $('title').textContent = titles[m];
    $('endBtn').hidden = m === 'start';
    $('recropBtn').hidden = m !== 'cut';
    $('recutBtn').hidden = m !== 'sea';
    $('nextBtn').hidden = m !== 'crop' && m !== 'cut';
    $('nextText').textContent = m === 'crop' ? 'きりぬく' : 'うごかす';
    document.body.classList.toggle('has-pic', m !== 'start');
    $('gearHint').hidden = true;
    layout();
    if (m === 'sea') sea.start(); else sea.stop();
  }
  function layout() {
    if (mode === 'crop') { fitBox($('cropBox'), $('cropStage'), photo); placeFrame(); }
    if (mode === 'cut') fitBox($('cutBox'), $('cutStage'), $('cutCv'));
    if (mode === 'sea') sea.resize();
  }
  function fitBox(box, stage, c) {
    if (!c || !c.width) return;
    var k = Math.min(stage.clientWidth / c.width, stage.clientHeight / c.height);
    box.style.width = Math.floor(c.width * k) + 'px';
    box.style.height = Math.floor(c.height * k) + 'px';
  }
  var sizeTimer = 0;
  window.addEventListener('resize', function () { clearTimeout(sizeTimer); sizeTimer = setTimeout(layout, 100); });

  // おもい 計算の まえに「じゅんび ちゅう」を かいて から はじめる
  function busy(fn) {
    var my = ticket;
    $('waitEl').hidden = false;
    setTimeout(function () {
      if (my !== ticket) return;
      try { fn(); } catch (e) { toast('うまく いかなかったよ。もういちど やってみてね'); }
      $('waitEl').hidden = true;
    }, 60);
  }

  // ---------- 1. えを いれる ----------
  $('takeBtn').addEventListener('click', function () { $('takeFile').click(); });
  $('pickBtn').addEventListener('click', function () { $('pickFile').click(); });
  [$('takeFile'), $('pickFile')].forEach(function (inp) {
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (f) readPhoto(f);
      inp.value = '';
    });
  });
  function readPhoto(file) {
    var my = ++ticket;
    var url = URL.createObjectURL(file);
    var img = new Image();
    $('waitEl').hidden = false;
    img.onload = function () {
      if (my === ticket) {
        try {
          var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, MAX_IN / Math.max(w, h));
          if (Math.min(w, h) < 40) throw new Error('small');
          var c = document.createElement('canvas');
          c.width = Math.round(w * k); c.height = Math.round(h * k);
          var g = c.getContext('2d');
          g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
          g.imageSmoothingQuality = 'high';
          g.drawImage(img, 0, 0, c.width, c.height);
          setPhoto(c);
          show('crop');
        } catch (e) { toast('この しゃしんは つかえなかったよ'); }
        $('waitEl').hidden = true;
      }
      URL.revokeObjectURL(url);
      img.removeAttribute('src');
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      if (my !== ticket) return;
      $('waitEl').hidden = true;
      toast('この しゃしんは よみこめなかったよ');
    };
    img.src = url;
  }
  function setPhoto(c) {
    if (photo && photo !== c) kill(photo);
    photo = c;
    rect = { x: c.width * 0.06, y: c.height * 0.06, w: c.width * 0.88, h: c.height * 0.88 };
    dropCut();
    var v = $('cropCv');
    v.width = c.width; v.height = c.height;
    v.getContext('2d').drawImage(c, 0, 0);
  }

  // ---------- 2. わく ----------
  function placeFrame() {
    var s = $('cropBox').clientWidth / photo.width, f = $('frame').style;
    f.left = rect.x * s + 'px'; f.top = rect.y * s + 'px';
    f.width = rect.w * s + 'px'; f.height = rect.h * s + 'px';
  }
  var grab = null;
  $('frame').addEventListener('pointerdown', function (e) {
    if (grab) return;
    e.preventDefault();
    var k = e.target.getAttribute('data-k') || 'move';
    grab = { id: e.pointerId, k: k, x: e.clientX, y: e.clientY, r: { x: rect.x, y: rect.y, w: rect.w, h: rect.h } };
    try { $('frame').setPointerCapture(e.pointerId); } catch (err) {}
  });
  $('frame').addEventListener('pointermove', function (e) {
    if (!grab || e.pointerId !== grab.id || !photo) return;
    var s = photo.width / $('cropBox').clientWidth;
    var dx = (e.clientX - grab.x) * s, dy = (e.clientY - grab.y) * s, r = grab.r, k = grab.k;
    // ちいさく しすぎない（つまみが かさならない 大きさ）
    var minW = Math.min(photo.width, 150 * s), minH = Math.min(photo.height, 150 * s);
    var x0 = r.x, y0 = r.y, x1 = r.x + r.w, y1 = r.y + r.h;
    if (k === 'move') {
      x0 = Math.max(0, Math.min(photo.width - r.w, r.x + dx)); x1 = x0 + r.w;
      y0 = Math.max(0, Math.min(photo.height - r.h, r.y + dy)); y1 = y0 + r.h;
    } else {
      if (k.indexOf('w') >= 0) x0 = Math.max(0, Math.min(x1 - minW, x0 + dx));
      if (k.indexOf('e') >= 0) x1 = Math.min(photo.width, Math.max(x0 + minW, x1 + dx));
      if (k.indexOf('n') >= 0) y0 = Math.max(0, Math.min(y1 - minH, y0 + dy));
      if (k.indexOf('s') >= 0) y1 = Math.min(photo.height, Math.max(y0 + minH, y1 + dy));
    }
    rect = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    placeFrame();
  });
  function drop(e) { if (grab && e.pointerId === grab.id) grab = null; }
  $('frame').addEventListener('pointerup', drop);
  $('frame').addEventListener('pointercancel', drop);
  $('rotBtn').addEventListener('click', function () {
    var c = document.createElement('canvas');
    c.width = photo.height; c.height = photo.width;
    var g = c.getContext('2d');
    g.translate(c.width, 0); g.rotate(Math.PI / 2);
    g.drawImage(photo, 0, 0);
    setPhoto(c);
    layout();
  });

  // ---------- 3. きりぬく ----------
  function sameRect(a, b) { return a && b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h; }
  function beginCut() {
    // わくを かえて いなければ、ゆびで なおした ところを そのまま のこす
    if (cutState && sameRect(cutState.rect, rect)) { show('cut'); return; }
    busy(function () {
      var k = Math.min(1, MAX_CUT / Math.max(rect.w, rect.h));
      var w = Math.max(16, Math.round(rect.w * k)), h = Math.max(16, Math.round(rect.h * k));
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var g = c.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high';
      g.drawImage(photo, rect.x, rect.y, rect.w, rect.h, 0, 0, w, h);
      var flat = K.flatten(g.getImageData(0, 0, w, h));
      kill(c);
      cutState = { flat: flat, keep: null, edit: new Uint8Array(w * h), out: new ImageData(w, h), undo: [], rect: rect };
      var v = $('cutCv'), gh = $('ghostCv');
      v.width = gh.width = w; v.height = gh.height = h;
      gh.getContext('2d').putImageData(new ImageData(flat.color, w, h), 0, 0);
      $('power').value = 50;
      setBrush('erase'); setSize('l');
      recut();
      show('cut');
    });
  }
  function recut() {
    if (!cutState) return;
    var r = K.cut(cutState.flat, Number($('power').value));
    cutState.keep = r.keep;
    repaint(0, 0, cutState.flat.w, cutState.flat.h);
    $('cutWarn').hidden = r.reached && !cutState.flat.desk;
    $('cutWarn').textContent = 'つくえなどが はいって いるかも。「わくを なおす」で、わくを かみの うちがわに してね。';
    $('undoBtn').disabled = !cutState.undo.length;
  }
  function repaint(x0, y0, x1, y1) {
    var f = cutState.flat;
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0);
    x1 = Math.min(f.w, Math.ceil(x1)); y1 = Math.min(f.h, Math.ceil(y1));
    if (x1 <= x0 || y1 <= y0) return;
    K.paint(f, cutState.keep, cutState.edit, cutState.out, x0, y0, x1, y1);
    $('cutCv').getContext('2d').putImageData(cutState.out, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }
  var recutRaf = 0;
  $('power').addEventListener('input', function () {
    if (!recutRaf) recutRaf = requestAnimationFrame(function () { recutRaf = 0; recut(); });
  });

  // ゆびで けす・もどす
  var brush = 'erase', size = 'l', stroke = null;
  function setBrush(b) {
    brush = b;
    $('cutBox').classList.toggle('is-back', b === 'back');
    document.querySelectorAll('[data-brush]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.brush === b)); });
  }
  function setSize(s) {
    size = s;
    document.querySelectorAll('[data-size]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.size === s)); });
  }
  document.querySelectorAll('[data-brush]').forEach(function (b) { b.addEventListener('click', function () { setBrush(b.dataset.brush); }); });
  document.querySelectorAll('[data-size]').forEach(function (b) { b.addEventListener('click', function () { setSize(b.dataset.size); }); });

  function brushAt(e) {
    var box = $('cutBox').getBoundingClientRect(), f = cutState.flat, k = f.w / box.width;
    var r = Math.max(f.w, f.h) * BRUSH[size];
    var ring = $('ring');
    ring.hidden = false;
    ring.style.width = ring.style.height = r * 2 / k + 'px';
    ring.style.left = e.clientX - box.left + 'px'; ring.style.top = e.clientY - box.top + 'px';
    return { x: (e.clientX - box.left) * k, y: (e.clientY - box.top) * k, r: r };
  }
  // まえの 点から いまの 点まで、まるい ふでで ぬる
  function rub(a, b) {
    var f = cutState.flat, ed = cutState.edit, v = brush === 'erase' ? 1 : 2, r = b.r;
    var x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - r)), x1 = Math.min(f.w - 1, Math.ceil(Math.max(a.x, b.x) + r));
    var y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - r)), y1 = Math.min(f.h - 1, Math.ceil(Math.max(a.y, b.y) + r));
    var dx = b.x - a.x, dy = b.y - a.y, len = dx * dx + dy * dy;
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var t = len ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len)) : 0;
      var ex = x - a.x - dx * t, ey = y - a.y - dy * t;
      if (ex * ex + ey * ey <= r * r) ed[y * f.w + x] = v;
    }
    repaint(x0 - 1, y0 - 1, x1 + 2, y1 + 2);
  }
  var box = $('cutBox');
  box.addEventListener('pointerdown', function (e) {
    if (stroke || !cutState) return;
    e.preventDefault();
    try { box.setPointerCapture(e.pointerId); } catch (err) {}
    cutState.undo.push(cutState.edit.slice());
    if (cutState.undo.length > UNDO_MAX) cutState.undo.shift();
    $('undoBtn').disabled = false;
    var p = brushAt(e);
    stroke = { id: e.pointerId, p: p };
    rub(p, p);
  });
  box.addEventListener('pointermove', function (e) {
    if (!stroke || e.pointerId !== stroke.id || !cutState) return;
    var p = brushAt(e);
    rub(stroke.p, p);
    stroke.p = p;
  });
  function lift(e) {
    if (!stroke || e.pointerId !== stroke.id) return;
    stroke = null;
    $('ring').hidden = true;
  }
  box.addEventListener('pointerup', lift);
  box.addEventListener('pointercancel', lift);
  $('undoBtn').addEventListener('click', function () {
    if (!cutState || !cutState.undo.length || stroke) return;
    cutState.edit = cutState.undo.pop();
    repaint(0, 0, cutState.flat.w, cutState.flat.h);
    $('undoBtn').disabled = !cutState.undo.length;
  });

  // ---------- 4. うみへ ----------
  function toSea() {
    if (recutRaf) { cancelAnimationFrame(recutRaf); recutRaf = 0; recut(); }
    var b = K.bounds(cutState.out);
    if (!b || b.w < 8 || b.h < 8) { toast('えが なくなって いるよ。「けす つよさ」を よわく してみてね'); return; }
    dropPic();
    pic = document.createElement('canvas');
    pic.width = b.w; pic.height = b.h;
    pic.getContext('2d').drawImage($('cutCv'), b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
    sea.setPic(pic);
    show('sea');
  }

  $('nextBtn').addEventListener('click', function () { if (mode === 'crop') beginCut(); else if (mode === 'cut') toSea(); });
  $('recropBtn').addEventListener('click', function () { show('crop'); });
  $('recutBtn').addEventListener('click', function () { show('cut'); });

  // ---------- おわる ----------
  var askFn = null;
  function askEnd(sub, fn) {
    $('askTitle').textContent = 'えは きえます';
    $('askSub').textContent = sub;
    askFn = fn;
    openOverlay($('askEl'));
    $('askNo').focus({ preventScroll: true });
  }
  $('askNo').addEventListener('click', function () { closeOverlay($('askEl')); });
  $('askYes').addEventListener('click', function () { closeOverlay($('askEl')); if (askFn) askFn(); });
  $('endBtn').addEventListener('click', function () { askEnd('おわっても いいですか？', wipe); });
  $('homeBtn').addEventListener('click', function (e) {
    if (!photo) return;
    e.preventDefault();
    askEnd('もくじに もどっても いいですか？', function () { var to = $('homeBtn').href; wipe(); location.href = to; });
  });

  // ---------- ダイアログ・おしらせ ----------
  function openOverlay(el) { el.hidden = false; }
  function closeOverlay(el) { el.hidden = true; }
  var toastTimer = 0;
  function toast(t) {
    $('toast').textContent = t;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $('toast').hidden = true; }, 3200);
  }

  // ---------- がぞうに する（先生が えらんだ ときだけ） ----------
  $('photoBtn').addEventListener('click', function () {
    var c = sea.snapshot(), url = '', file = null;
    try {
      url = c.toDataURL('image/png');
      var bin = atob(url.split(',')[1]), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      file = new File([arr], 'ugoku.png', { type: 'image/png' });
    } catch (e) {}
    kill(c);
    if (!url) { toast('がぞうを つくれなかったよ'); return; }
    closeOverlay($('setEl'));
    var can = false;
    try { can = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) {}
    if (!can) { openPhoto(url); return; }
    var my = ticket;
    navigator.share({ files: [file] }).catch(function (err) {
      if (my === ticket && (!err || err.name !== 'AbortError')) openPhoto(url);
    });
  });
  function openPhoto(url) {
    $('photoImg').src = url;
    $('photoDl').href = url;
    openOverlay($('photoEl'));
  }
  function closePhoto() {
    $('photoImg').removeAttribute('src');
    $('photoDl').removeAttribute('href');
    closeOverlay($('photoEl'));
  }
  $('photoClose').addEventListener('click', closePhoto);

  // ---------- せってい（ながおし） ----------
  var gearBtn = $('gearBtn'), gearHint = $('gearHint');
  var HOLD_MS = 1000, holdTimer = 0, hintTimer = 0;
  function startHold() {
    clearTimeout(holdTimer);
    gearHint.hidden = true;
    gearBtn.classList.add('is-pressing');
    holdTimer = setTimeout(function () {
      holdTimer = 0;
      gearBtn.classList.remove('is-pressing');
      openSettings();
    }, HOLD_MS);
  }
  function endHold() {
    if (!holdTimer) return;
    clearTimeout(holdTimer);
    holdTimer = 0;
    gearBtn.classList.remove('is-pressing');
    gearHint.hidden = false;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { gearHint.hidden = true; }, 1800);
  }
  gearBtn.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    e.preventDefault();
    try { gearBtn.setPointerCapture(e.pointerId); } catch (err) {}
    startHold();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { gearBtn.addEventListener(t, endHold); });
  gearBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  gearBtn.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); startHold(); }
  });
  gearBtn.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') endHold(); });

  function renderSettings() {
    document.querySelectorAll('[data-speed]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.speed === speed)); });
    $('photoBtn').disabled = mode !== 'sea';
    $('photoNote').textContent = mode === 'sea'
      ? 'いまの うみの がめんを、写真アプリに ほぞん できます。ほぞん した がぞうは「おわる」を おしても のこります。'
      : 'えが うみで およいで いる ときに つかえます。';
  }
  function openSettings() { renderSettings(); openOverlay($('setEl')); }
  document.querySelectorAll('[data-speed]').forEach(function (b) {
    b.addEventListener('click', function () {
      speed = b.dataset.speed;
      sea.setSpeed(speed);
      saveSpeed();
      renderSettings();
    });
  });
  $('setClose').addEventListener('click', function () { closeOverlay($('setEl')); });

  show('start');
})();
