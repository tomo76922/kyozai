// うごく おえかき
// ・えを いれる（とる／えらぶ）→ つかう ところを かこむ → きりぬく（kiri.js）→ はいけい（haikei.js）の なかで うごく（ugoki.js）
// ・「ぬりえ」の「うごかす」からは、しゃしん なしで えを うけとる
// ・えは 10まいまで。はいけいと うごきを えらべる。さわると はねたり まわったり して 音が 出る
// ・しゃしんと きりぬいた えは、この ページの メモリの 中だけに ある。iPad に 保存しない。外にも 送らない。
//   「おわる」・ページを とじる・ほかの ページへ いく と きえる
// ・保存する のは はいけい・うごき・はやさ・おとの せってい だけ（ユーザーごと。shared/user.js）
(function () {
  'use strict';

  var K = window.UgokuKiri;
  var $ = function (id) { return document.getElementById(id); };
  var STORE_KEY = 'ugoku-v1';
  var MAX_IN = 1600;       // とりこむ ときの 長い ほうの 辺（px）
  var MAX_CUT = 900;       // きりぬく ときの 長い ほうの 辺
  var BRUSH = { s: 0.022, l: 0.06 };    // ふでの 半径（長い ほうの 辺に たいして）
  var UNDO_MAX = 8;

  // ---------- せってい（しゃしんや えは 入れない） ----------
  var rec = { back: 'umi', move: 'oyogu', speed: 'slow', sound: true };
  function has(list, id) { return list.some(function (x) { return x.id === id; }); }
  try {
    var saved = JSON.parse(window.KUser.store.getItem(STORE_KEY) || 'null') || {};
    if (has(window.UgokuHaikei.list, saved.back)) rec.back = saved.back;
    if (has(window.UgokuUgoki.list, saved.move)) rec.move = saved.move;
    if (saved.speed === 'normal') rec.speed = 'normal';
    if (saved.sound === false) rec.sound = false;
  } catch (e) {}
  function save() {
    try { window.KUser.store.setItem(STORE_KEY, JSON.stringify(rec)); } catch (e) {}
  }

  // ---------- しゃしんと え（メモリの 中だけ） ----------
  var photo = null;        // とりこんだ しゃしん（ちいさく した canvas）
  var rect = null;         // わく（しゃしんの px）
  var cutState = null;     // { flat, keep, edit, out, undo, rect }
  var live = null;         // いま きりぬいて いる えが、もう うごいて いる ときは その え（きりぬきを なおせる）
  var getting = false;     // 「ぬりえ」から うけとって いる とちゅう
  var ticket = 0;          // よみこみの とちゅうで「おわる」を おしたら、その けっかを すてる
  var sea = window.UgokuUgoki.create($('seaBack'), $('seaFront'));
  sea.setSpeed(rec.speed); sea.setBack(rec.back); sea.setMove(rec.move);

  function kill(c) { if (c) { c.width = 0; c.height = 0; } }
  function dropCut() {
    cutState = null;
    kill($('cutCv')); kill($('ghostCv'));
  }
  function dropPhoto() {
    dropCut();
    kill(photo); photo = null; rect = null; live = null;
    kill($('cropCv'));
  }
  function wipe() {
    ticket++;
    getting = false;
    stroke = null; grab = null;
    sea.stop();
    sea.clear();
    dropPhoto();
    setEdit(false); setView(false);
    closePhoto();
    $('takeFile').value = ''; $('pickFile').value = '';
    $('waitEl').hidden = true;
    ['askEl', 'setEl', 'backsEl', 'movesEl'].forEach(function (id) { closeOverlay($(id)); });
    show('start');
  }
  // えが ある あいだは、新しい 版へ きりかわっても よみなおさない
  window.kyozaiBusy = function () { return hasPic(); };
  function hasPic() { return !!photo || getting || sea.count() > 0; }
  // ほかの ページへ いく・とじる ときは かならず けす（「もどる」で もどって きても のこって いない）
  window.addEventListener('pagehide', wipe);

  // ---------- がめんの きりかえ ----------
  var mode = 'start';
  var screens = { start: $('startEl'), crop: $('cropEl'), cut: $('cutEl'), sea: $('seaEl') };
  var viewing = false, editing = false;
  var titles = { start: 'うごく おえかき', crop: 'わくで かこむ', cut: 'きりぬき', sea: 'うごく おえかき' };
  function show(m) {
    mode = m;
    Object.keys(screens).forEach(function (k) { screens[k].hidden = k !== m; });
    $('title').textContent = titles[m];
    $('endBtn').hidden = !hasPic();
    $('backBtn').hidden = !(sea.count() && (m === 'start' || m === 'crop'));
    $('recropBtn').hidden = m !== 'cut';
    $('nextBtn').hidden = m !== 'crop' && m !== 'cut';
    $('nextText').textContent = m === 'crop' ? 'きりぬく' : 'うごかす';
    document.body.classList.toggle('has-pic', hasPic());
    $('gearHint').hidden = true;
    if (m === 'sea') renderBar();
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
          live = null;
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

  // ---------- 4. うごかす ----------
  function toSea() {
    if (recutRaf) { cancelAnimationFrame(recutRaf); recutRaf = 0; recut(); }
    var b = K.bounds(cutState.out);
    if (!b || b.w < 8 || b.h < 8) { toast('えが なくなって いるよ。「けす つよさ」を よわく してみてね'); return; }
    var c = document.createElement('canvas');
    c.width = b.w; c.height = b.h;
    c.getContext('2d').drawImage($('cutCv'), b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
    var isNew = !live;
    if (live) sea.swap(live, c);
    show('sea');                       // さきに 画面の 大きさを きめてから 入れる
    if (isNew) { live = sea.add(c); renderBar(); }
  }

  $('nextBtn').addEventListener('click', function () { if (mode === 'crop') beginCut(); else if (mode === 'cut') toSea(); });
  $('recropBtn').addEventListener('click', function () { show('crop'); });
  // えを ふやすのを やめて もどる
  $('backBtn').addEventListener('click', function () {
    ticket++;
    $('waitEl').hidden = true;
    if (mode === 'crop' && !live) dropPhoto();
    show('sea');
  });

  function renderBar() {
    var full = sea.count() >= sea.MAX;
    $('addBtn').querySelector('span').textContent = full ? '10まい' : 'えを ふやす';
    $('addBtn').disabled = full;
    $('editBtn').disabled = !sea.count();
    $('playBar').hidden = editing;
    $('editBar').hidden = !editing;
    var p = editing ? sea.selected() : null;
    $('editHint').hidden = !editing || !!p;
    document.querySelectorAll('[data-edit]').forEach(function (b) {
      var k = b.dataset.edit;
      // きりぬきを なおせるのは、しゃしんが まだ ある えだけ（さいごに 入れた え）
      b.disabled = !p || (k === 'recut' && p !== live) || (k === 'small' && p.scale <= 0.41) || (k === 'big' && p.scale >= 2.19);
    });
  }
  $('addBtn').addEventListener('click', function () { show('start'); });

  // えを なおす（1まいずつ 大きさ・むき）。あいだは みんな とまって まつ
  function setEdit(on) { editing = on; sea.setEdit(on); renderBar(); }
  $('editBtn').addEventListener('click', function () { setEdit(true); if (sea.count() === 1 && live) sea.select(live); renderBar(); });
  $('editDone').addEventListener('click', function () { setEdit(false); });
  document.querySelectorAll('[data-edit]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = sea.selected(), k = b.dataset.edit;
      if (!p) return;
      if (k === 'small') sea.resizePic(p, p.scale / 1.2);
      if (k === 'big') sea.resizePic(p, p.scale * 1.2);
      if (k === 'turn') sea.turnPic(p);
      if (k === 'recut') { setEdit(false); show('cut'); return; }
      if (k === 'del') {
        ask('この えを けしますか？', 'ほかの えは のこります。', 'けす', function () {
          sea.remove(p);
          if (p === live) dropPhoto();
          setEdit(sea.count() > 0);
          if (!sea.count()) show('start');
        });
      }
      renderBar();
    });
  });

  // さわると はねたり まわったり
  $('seaFront').addEventListener('pointerdown', function (e) {
    e.preventDefault();
    var r = $('seaFront').getBoundingClientRect(), p = sea.hit(e.clientX - r.left, e.clientY - r.top);
    if (editing) { sea.select(p); renderBar(); return; }
    if (p) { wakeAudio(); play(sea.react(p), p.slot); }
    else if (viewing) showViewBack();
  });

  // みるだけ：ボタンを かくす。なにも ない ところを さわると、「もどる」が しばらく 出る
  var viewTimer = 0, lock = null;
  function showViewBack() {
    $('viewBack').hidden = false;
    clearTimeout(viewTimer);
    viewTimer = setTimeout(function () { $('viewBack').hidden = true; }, 4000);
  }
  function setView(on) {
    viewing = on;
    $('toast').hidden = true;
    document.body.classList.toggle('is-view', on);
    clearTimeout(viewTimer);
    $('viewBack').hidden = true;
    if (on) { toast('えの ない ところを さわると「もどる」が でるよ'); keepAwake(); }
    else if (lock) { try { lock.release(); } catch (e) {} lock = null; }
    layout();
  }
  // 見て いる あいだ、画面が くらく ならない ように する（つかえない iPad では なにも しない）
  function keepAwake() {
    if (!navigator.wakeLock) return;
    navigator.wakeLock.request('screen').then(function (l) { if (viewing) lock = l; else l.release(); }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (viewing && document.visibilityState === 'visible') keepAwake(); });
  $('viewBtn').addEventListener('click', function () { setView(true); });
  $('viewBack').addEventListener('click', function () { setView(false); });

  // ---------- はいけい・うごきを えらぶ ----------
  function mark(sel, key, id) {
    document.querySelectorAll(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset[key] === id)); });
  }
  function pickMove(id) { rec.move = id; sea.setMove(id); save(); mark('[data-move]', 'move', id); }
  function pickBack(id) {
    rec.back = id;
    sea.setBack(id);
    mark('[data-back]', 'back', id);
    pickMove(window.UgokuHaikei.get(id).move);      // はいけいに あう うごきに する
  }
  function moveName(id) { return window.UgokuUgoki.list.filter(function (m) { return m.id === id; })[0].name; }
  var drawnBacks = false;
  $('backsBtn').addEventListener('click', function () {
    if (!drawnBacks) {
      drawnBacks = true;
      window.UgokuHaikei.list.forEach(function (h) {
        var b = document.createElement('button'), c = document.createElement('canvas');
        b.type = 'button'; b.className = 'card'; b.dataset.back = h.id;
        c.width = 400; c.height = 260;
        var g = c.getContext('2d');
        h.back(g, 400, 260);
        if (h.behind) h.behind(g, h.setup(400, 260, 2.6), 400, 260, 0);
        b.appendChild(c);
        b.appendChild(document.createTextNode(h.name));
        b.addEventListener('click', function () {
          pickBack(h.id);
          closeOverlay($('backsEl'));
          toast('うごきは「' + moveName(rec.move) + '」に なったよ');
        });
        $('backs').appendChild(b);
      });
    }
    mark('[data-back]', 'back', rec.back);
    openOverlay($('backsEl'));
  });
  window.UgokuUgoki.list.forEach(function (m) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'card'; b.dataset.move = m.id;
    b.textContent = m.name;
    b.addEventListener('click', function () { pickMove(m.id); closeOverlay($('movesEl')); });
    $('moves').appendChild(b);
  });
  $('movesBtn').addEventListener('click', function () { mark('[data-move]', 'move', rec.move); openOverlay($('movesEl')); });
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { closeOverlay($(b.dataset.close)); }); });

  // ---------- おと（ページの 中で つくる） ----------
  var AC = window.AudioContext || window.webkitAudioContext, ctx = null;
  var NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 392, 440, 1174.66, 329.63];    // えごとに ちがう たかさ
  function wakeAudio() {
    if (!AC || !rec.sound) return;
    try { if (!ctx) ctx = new AC(); if (ctx.state !== 'running') ctx.resume(); } catch (e) {}
  }
  function tone(at, f0, f1, len, vol) {
    var o = ctx.createOscillator(), v = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f1, at + len * 0.6);
    v.gain.setValueAtTime(0.0001, at);
    v.gain.linearRampToValueAtTime(vol, at + 0.015);
    v.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(v); v.connect(ctx.destination);
    o.start(at); o.stop(at + len + 0.05);
  }
  function play(kind, slot) {
    if (!rec.sound || !ctx) return;
    try {
      var t = ctx.currentTime + 0.01, f = NOTES[slot];
      if (kind === 'hop') { tone(t, f * 0.7, f * 1.25, 0.26, 0.2); tone(t + 0.5, f * 0.8, f * 1.35, 0.22, 0.12); }
      else [1, 1.25, 1.5, 2].forEach(function (k, i) { tone(t + i * 0.13, f * k, f * k, 0.3, 0.13); });
    } catch (e) {}
  }

  // ---------- おわる ----------
  var askFn = null;
  function ask(title, sub, yes, fn) {
    $('askTitle').textContent = title;
    $('askSub').textContent = sub;
    $('askYes').textContent = yes;
    askFn = fn;
    openOverlay($('askEl'));
    $('askNo').focus({ preventScroll: true });
  }
  function askEnd(sub, fn) { ask('えは きえます', sub, 'おわる', fn); }
  $('askNo').addEventListener('click', function () { closeOverlay($('askEl')); });
  $('askYes').addEventListener('click', function () { closeOverlay($('askEl')); if (askFn) askFn(); });
  $('endBtn').addEventListener('click', function () { askEnd('おわっても いいですか？', wipe); });
  $('homeBtn').addEventListener('click', function (e) {
    if (!hasPic()) return;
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
    mark('[data-speed]', 'speed', rec.speed);
    mark('[data-sound]', 'sound', rec.sound ? '1' : '0');
    $('photoBtn').disabled = mode !== 'sea';
    $('photoNote').textContent = mode === 'sea'
      ? 'いまの がめんを、写真アプリに ほぞん できます。ほぞん した がぞうは「おわる」を おしても のこります。'
      : 'えが うごいて いる ときに つかえます。';
  }
  function openSettings() { renderSettings(); openOverlay($('setEl')); }
  document.querySelectorAll('[data-speed]').forEach(function (b) {
    b.addEventListener('click', function () {
      rec.speed = b.dataset.speed;
      sea.setSpeed(rec.speed);
      save();
      renderSettings();
    });
  });
  document.querySelectorAll('[data-sound]').forEach(function (b) {
    b.addEventListener('click', function () {
      rec.sound = b.dataset.sound === '1';
      save();
      renderSettings();
      if (rec.sound) { wakeAudio(); play('hop', 0); }
    });
  });
  $('setClose').addEventListener('click', function () { closeOverlay($('setEl')); });

  // ---------- 「ぬりえ」から うけとる ----------
  // 「どの えを なにいろで ぬったか」を うけとり（すぐ けす）、ここで 余白の すきとおった えに する
  var NURIE_KEY = 'ugoku-nurie';
  var LOOK_R = ['piyo', 'niwatori', 'katatsumuri'];           // みぎむきに かかれて いる え
  function takeNurie() {
    var d = null;
    try { d = JSON.parse(sessionStorage.getItem(NURIE_KEY) || 'null'); sessionStorage.removeItem(NURIE_KEY); } catch (e) {}
    if (!d || typeof d.pic !== 'string' || !Array.isArray(d.fills)) return false;
    var my = ++ticket, files = ['art.js', 'art-tsuki.js', 'art-more.js'], left = files.length;
    getting = true;
    $('waitEl').hidden = false;
    function fail() {
      if (my !== ticket) return;
      wipe();
      toast('ぬりえの えを うけとれなかったよ。もういちど やってみてね');
    }
    // ぬりえの 線画は、うけとる ときだけ よみこむ
    files.forEach(function (f) {
      var s = document.createElement('script');
      s.src = '../nurie/' + f;
      s.async = false;
      s.onload = function () {
        if (--left || my !== ticket) return;
        try { putNurie(d); } catch (e) { fail(); }
      };
      s.onerror = fail;
      document.body.appendChild(s);
    });
    return true;
  }
  function putNurie(d) {
    var A = window.NurieArt, art = A.get(d.pic), size = 900;
    var fills = d.fills.map(function (c) { return /^#[0-9a-f]{6}$/i.test(c) ? c : null; });
    var c = document.createElement('canvas');
    c.width = c.height = size;
    var g = c.getContext('2d', { willReadFrequently: true });
    g.scale(size / 400, size / 400);
    A.paint(g, art, fills, true);
    var b = K.bounds(g.getImageData(0, 0, size, size));
    var out = document.createElement('canvas');
    out.width = b.w; out.height = b.h;
    out.getContext('2d').drawImage(c, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
    kill(c);
    show('sea');
    var p = sea.add(out);
    if (LOOK_R.indexOf(d.pic) >= 0) sea.turnPic(p);
    getting = false;
    $('waitEl').hidden = true;
    renderBar();
  }

  show('start');
  takeNurie();
})();
