// まいつきの あそび：画面の すすめかた・せってい（共通の しくみ）
// ・だれが やる？（shared/user.js）→ 月を えらぶ → あそびを えらぶ → あそぶ → できあがり
// ・あそびの 中みは mXX.js。window.Tsuki.add(月, { あそびのid: { start: function (g) {…} } }) で 足す
// ・あそびが つかえる もの（g）は 下の「あそびに わたす 道具」を 見る
// ・保存は ユーザーごと（kyozaiStore）。カメラの えいぞう・マイクの 音は 保存も 送信も しない
(function () {
  'use strict';
  var IC = window.TsukiIchiran, OTO = window.TsukiOto, KS = window.KoeSwitch || null, K = window.KE;
  var store = window.kyozaiStore || localStorage;
  function $(id) { return document.getElementById(id); }
  function all(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- せってい・スタンプ（ユーザーごと） ----------
  var PREF_KEY = 'tsuki-pref-v1', STAMP_KEY = 'tsuki-stamp-v1', GAME_KEY = 'tsuki-game-v1';
  var CHOICES = { tasuke: [0, 10, 20, 40], wait: [0.5, 1, 2, 3], hikari: [1.5, 2, 3, 4, 5] };
  var pref = { how: 'yubi', oto: true, slow: false, tasuke: 0, wait: 1, hikari: 3, hide: [] };
  function readObj(key) {
    try { var d = JSON.parse(store.getItem(key) || 'null'); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; }
  }
  function writeObj(key, v) { try { store.setItem(key, JSON.stringify(v)); } catch (e) { toast('ほぞん できませんでした'); } }
  (function () {
    var d = readObj(PREF_KEY);
    if (['yubi', 'koe', 'me'].indexOf(d.how) >= 0) pref.how = d.how;
    pref.oto = d.oto !== false;
    pref.slow = !!d.slow;
    Object.keys(CHOICES).forEach(function (k) { if (CHOICES[k].indexOf(d[k]) >= 0) pref[k] = d[k]; });
    if (Array.isArray(d.hide)) pref.hide = d.hide.filter(function (x) { return typeof x === 'string'; });
  })();
  function savePref() { writeObj(PREF_KEY, pref); }
  function stamps(m) { var a = readObj(STAMP_KEY)[m]; return Array.isArray(a) ? a : []; }
  function addStamp(m, id) {
    var d = readObj(STAMP_KEY);
    if (!Array.isArray(d[m])) d[m] = [];
    d[m].push(id);
    if (d[m].length > 31 * 20) d[m].splice(0, 31);
    writeObj(STAMP_KEY, d);
  }

  // ---------- おしらせ ----------
  var toastTimer = 0;
  function toast(t) {
    $('toast').textContent = t;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { $('toast').hidden = true; }, 3600);
  }
  function overlayOpen() {
    return !$('setEl').hidden || !$('micAsk').hidden || !$('photoEl').hidden || !!document.querySelector('.ss-wrap, .ku-wrap');
  }

  // ---------- 画面 ----------
  var screen = 'home', month = null, game = null;
  var runHow = pref.how;       // いま つかう あそび方（カメラや マイクが つかえない ときだけ「ゆび」に かわる）
  function visible(mo) { return mo.games.filter(function (g) { return pref.hide.indexOf(g.id) < 0; }); }
  function show(name) {
    endGame();
    OTO.quiet();
    OTO.tomeru();
    screen = name;
    ['home', 'list', 'play'].forEach(function (s) { $('scr-' + s).hidden = s !== name; });
    $('backBtn').hidden = name === 'home';
    $('title').textContent = name === 'home' || !month ? 'まいつきの あそび' : name === 'list' ? month.m + 'がつの あそび' : game.name;
    $('title').classList.toggle('is-long', $('title').textContent.length > 11);      // ながい 名前は すこし 小さく
    document.body.classList.toggle('is-play', name === 'play');
    window.scrollTo(0, 0);
  }

  var HOW_NOTE = {
    yubi: 'がめんを おして あそびます。',
    koe: 'こえを だして あそびます（こえの 大きさだけを みます。ことばで なくても だいじょうぶ）。',
    me: 'ひだり・まんなか・みぎを みて あそびます（iPad の まえの カメラを つかいます）。'
  };
  function goHome() {
    show('home');
    stopInputs();
    month = game = null;
    all('[data-how]', function (b) { b.setAttribute('aria-pressed', String(b.dataset.how === pref.how)); });
    $('howNote').textContent = HOW_NOTE[pref.how] + ' どれを えらんでも、がめんの タップは つかえます。';
    var list = IC.LIST.filter(function (mo) { return visible(mo).length; });
    var now = new Date().getMonth() + 1;
    // 今月を いちばん 大きく。今月が まだ ない ときは、つぎに くる 月を 大きく する
    list.sort(function (a, b) { return (a.m - now + 12) % 12 - (b.m - now + 12) % 12; });
    var html = list.map(function (mo, i) {
      return '<button type="button" class="month' + (i ? '' : ' is-big') + '" data-m="' + mo.m + '" style="background:' + mo.bg + '">' +
        (mo.m === now ? '<span class="month-tag">こんげつ</span>' : '') +
        '<span class="month-name">' + mo.m + 'がつ</span><span class="month-pics">' +
        visible(mo).map(function (g) { return IC.icon(g); }).join('') + '</span></button>';
    }).join('');
    $('months').innerHTML = html || '<p class="none">だす あそびが ありません。「せってい」（ながおし）で えらんで ください。</p>';
  }
  all('[data-how]', function (b) {
    b.addEventListener('click', function () { pref.how = b.dataset.how; savePref(); goHome(); });
  });
  $('months').addEventListener('click', function (e) {
    var b = e.target.closest('[data-m]');
    if (!b) return;
    var mo = IC.month(Number(b.dataset.m));
    OTO.unlock();
    ensureInput(function () { loadMonth(mo, function () { month = mo; goList(); }); });
  });

  // ---------- 月ごとの プログラム（ひらいた 月の 分だけ 読みこむ） ----------
  var packs = {};
  window.Tsuki = { add: function (m, defs) { packs[m] = defs; } };
  function loadMonth(mo, ok) {
    if (packs[mo.m]) { ok(); return; }
    var s = document.createElement('script');
    s.src = mo.file;
    s.onload = function () { if (packs[mo.m]) ok(); else s.onerror(); };
    s.onerror = function () { s.remove(); stopInputs(); toast('よみこめませんでした。もういちど おしてね'); };
    document.body.appendChild(s);
  }

  // ---------- あそびを えらぶ ----------
  function goList(newStamp) {
    show('list');
    game = null;
    var gs = visible(month);
    if (!gs.length) { goHome(); return; }
    $('games').innerHTML = gs.map(function (g) {
      return '<button type="button" class="game" data-g="' + g.id + '">' + IC.icon(g) +
        '<span class="game-name">' + g.name + '</span><span class="game-desc">' + g.desc + '</span></button>';
    }).join('');
    renderCal(newStamp);
    var els = Array.prototype.slice.call($('games').children);
    OTO.say('どれで あそぶ？');
    $('listState').textContent = '';
    // こえ・めの ときも、じぶんで えらべる
    if (runHow !== 'yubi' || pref.tasuke) input.erabu({ slow: true, items: els.map(function (el) { return { el: el }; }), onPick: function (i) { play(els[i].dataset.g); } });
  }
  $('games').addEventListener('click', function (e) {
    var b = e.target.closest('[data-g]');
    if (b && screen === 'list') play(b.dataset.g);
  });
  // カレンダー：さいごまで あそぶと、1日めから じゅんに スタンプが 1つずつ つく（いっぱいに なったら つぎの 1まい）
  function renderCal(isNew) {
    var a = stamps(month.m), days = new Date(2027, month.m, 0).getDate();
    var page = a.length ? Math.floor((a.length - 1) / days) : 0;
    var h = '<p class="cal-h">' + month.m + 'がつの カレンダー' + (page ? '<small>' + (page + 1) + 'まいめ</small>' : '') + '</p><div class="cal-grid">';
    for (var i = 0; i < days; i++) {
      var id = a[page * days + i];
      var g = id && month.games.filter(function (x) { return x.id === id; })[0];
      h += '<span class="cal-day' + (isNew && page * days + i === a.length - 1 ? ' is-new' : '') + '"><b>' + (g ? '' : i + 1) + '</b>' + (g ? IC.icon(g) : '') + '</span>';
    }
    $('cal').innerHTML = h + '</div>';
  }
  $('backBtn').addEventListener('click', function () { if (screen === 'play') goList(ended); else goHome(); });

  // ---------- あそぶ ----------
  var svg = $('svg'), NS = 'http://www.w3.org/2000/svg';
  var LY = { bg: $('lyBg'), glow: $('lyGlow'), main: $('lyMain'), ring: $('lyRing'), top: $('lyTop') };
  var run = null;          // いまの あそび { tweens, tick }
  var ended = false;
  var lastSay = '';

  function endGame() {
    input.cancel();
    if (run) run.dead = true;
    run = null;
    LY.bg.innerHTML = LY.main.innerHTML = LY.top.innerHTML = '';
    $('endBtns').hidden = true;
    $('imgBtn').hidden = true;
    $('playFoot').hidden = false;
  }
  function play(id) {
    var def = packs[month.m] && packs[month.m][id];
    var info = month.games.filter(function (g) { return g.id === id; })[0];
    if (!def || !info) { toast('この あそびは ひらけませんでした'); return; }
    input.cancel();
    OTO.unlock();
    game = info;
    show('play');
    ended = false;
    run = { tweens: [], ticks: [], dead: false };
    var g = tools(run);
    g.view();
    $('question').textContent = '';
    $('koeMeter').hidden = runHow !== 'koe';
    placeLines();
    var prev = runHow === 'me' && Shisen.loadSettings().preview;
    $('camPrev').hidden = !prev;
    if (eye) eye.showPreview(prev ? $('camPrev') : null);
    def.start(g);
  }

  // ---------- あそびに わたす 道具（g） ----------
  // 絵の 大きさは よこ 1000・たて 700。はいけいは ひろめに かく（たて画面では 上下も 見える）
  function tools(r) {
    function live(fn) { return function () { if (!r.dead) return fn.apply(null, arguments); }; }
    var g = {
      K: K,
      how: runHow,                 // 'yubi' / 'koe' / 'me'
      byHow: function (o) { return o[runHow] || o.yubi; },
      // 見せる はんい（たて画面で 大きく 見せたい とき）
      view: function (x, y, w, h) { svg.setAttribute('viewBox', w ? [x, y, w, h].join(' ') : '0 0 1000 700'); },
      // いま 見えて いる よこはばの はんぶん（絵の 大きさで）
      half: function () { var m = svg.getScreenCTM(); return m && m.a ? svg.getBoundingClientRect().width / 2 / m.a : 500; },
      bg: function (s) { LY.bg.innerHTML = s; },
      // 絵を 足して、その まとまり（<g>）を かえす。ly：'main'（ふつう）・'top'（いちばん 手前）
      add: function (s, ly, parent) {
        var e = document.createElementNS(NS, 'g');
        e.innerHTML = s;
        (parent || LY[ly || 'main']).appendChild(e);
        return e;
      },
      clear: function () { LY.main.innerHTML = ''; LY.top.innerHTML = ''; },
      put: function (e, x, y, rot, sx, sy) {
        e.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' + (rot ? ' rotate(' + rot.toFixed(2) + ')' : '') +
          (sx == null ? '' : ' scale(' + sx.toFixed(3) + ' ' + (sy == null ? sx : sy).toFixed(3) + ')'));
      },
      // うごき：dur びょう かけて fn(0〜1)。「ゆっくり」の ときは のびる
      tween: function (dur, fn, done) { r.tweens.push({ t: 0, d: dur, fn: fn, done: done }); },
      after: function (sec, fn) { r.tweens.push({ t: 0, d: sec, fn: null, done: fn }); },
      // まいこま fn(dt, t)
      each: function (fn) { r.ticks.push(fn); },
      oto: OTO.play,
      fushi: OTO.fushi,
      // 画面の 上の 文と よみあげ（say：よみあげる 文。null なら よまない）
      text: live(function (t, say) {
        $('question').textContent = t;
        lastSay = say === undefined || say === null ? t : say;
        if (say !== null) OTO.say(lastSay);
      }),
      aizu: live(function (x) { x.onFire = live(x.onFire); input.aizu(x); }),
      nobasu: live(function (x) { x.onDone = live(x.onDone); input.nobasu(x); }),
      erabu: live(function (x) { x.onPick = live(x.onPick); input.erabu(x); }),
      // カードを 2つか 3つ 大きく ならべて えらぶ（まえの 絵は しばらく かくす。光と 輪は カードに かさなって 見える）
      // x：{ y, cards: [{ name, pic, s }], onPick(i) }（pic は 200×200 くらいの 絵。まんなかが 0,0）
      choose: live(function (x) {
        var xs = x.cards.length === 2 ? [250, 750] : [185, 500, 815];
        var hid = Array.prototype.slice.call(LY.main.children);
        hid.forEach(function (e) { e.setAttribute('visibility', 'hidden'); });
        var els = [g.add('<rect x="-1500" y="-1500" width="4000" height="4000" fill="#fbf3e4" opacity="0.9"/>', null, LY.bg)];
        els.push(g.add(x.cards.map(function (c, i) {
          return K.C(xs[i], x.y, 135, '#fffdf7', 5) + '<g transform="translate(' + xs[i] + ' ' + x.y + ') scale(' + (c.s || 1) + ')">' + c.pic + '</g>' +
            '<text x="' + xs[i] + '" y="' + (x.y + 196) + '" font-size="' + Math.min(44, 272 / c.name.replace(/ /g, '').length).toFixed(1) + '" text-anchor="middle" fill="' + K.INK + '">' + c.name + '</text>';
        }).join('')));
        g.erabu({ items: x.cards.map(function (c, i) { return { x: xs[i], y: x.y, r: 135 }; }), onPick: function (i) {
          els.forEach(function (e) { e.remove(); });
          hid.forEach(function (e) { e.removeAttribute('visibility'); });
          OTO.play('kimaru');
          x.onPick(i);
        } });
      }),
      // あそびごとの 小さな おぼえ（なんかい あそんだか など）
      memo: function (v) {
        var d = readObj(GAME_KEY);
        if (v === undefined) return d[game.id] || {};
        d[game.id] = v; writeObj(GAME_KEY, d);
      },
      kamifubuki: function () { kamifubuki(g); },
      // できあがり。x：{ text, image: function () { return SVGの 文字; } }
      finish: live(function (x) { finish(g, x); })
    };
    return g;
  }
  // ひらひら（ゆっくり おちる。点滅は しない）
  function kamifubuki(g) {
    var cols = ['#f5c3cf', '#f8dc7a', '#bfe2f3', '#c8e6a8'], ps = [];
    for (var i = 0; i < 16; i++) {
      ps.push({ e: g.add('<ellipse rx="11" ry="7" fill="' + cols[i % 4] + '"/>', 'top'), x: 40 + i * 62, y: -60 - Math.random() * 700, v: 55 + Math.random() * 35, k: Math.random() * 6 });
    }
    g.each(function (dt, t) {
      ps.forEach(function (p) {
        p.y += p.v * dt;
        if (p.y > 760) p.y = -80;
        g.put(p.e, p.x + Math.sin(t * 0.9 + p.k) * 30, p.y, Math.sin(t * 1.1 + p.k) * 60);
      });
    });
  }

  var photo = null;
  function finish(g, x) {
    if (ended) return;
    ended = true;
    addStamp(month.m, game.id);
    OTO.play('dekita');
    g.kamifubuki();
    photo = null;
    if (x.image) prepPhoto(x.image());
    g.after(1.6, function () { g.text(x.text); });
    // できた ものを すこし 見てから、つぎを えらぶ
    g.after(4.5, function () {
      $('playFoot').hidden = true;
      $('endBtns').hidden = false;
      $('imgBtn').hidden = !x.image;
      var bs = [$('againBtn'), $('otherBtn'), $('quitBtn')];
      input.erabu({ slow: true, items: bs.map(function (el) { return { el: el }; }), onPick: function (i) { [again, other, goHome][i](); } });
      if (runHow === 'yubi' && !pref.tasuke) input.cancel();
    });
  }
  function again() { play(game.id); }
  function other() { goList(true); }
  $('againBtn').addEventListener('click', again);
  $('otherBtn').addEventListener('click', other);
  $('quitBtn').addEventListener('click', goHome);
  $('listenBtn').addEventListener('click', function () { if (lastSay) OTO.say(lastSay); });

  // ---------- がぞうに する（iPad の「共有」は おした すぐ あとで ないと ひらけないので、さきに 作る） ----------
  function prepPhoto(svgText) {
    var p = photo = { url: '', file: null };
    var img = new Image();
    img.onload = function () {
      try {
        var cv = document.createElement('canvas');
        cv.width = cv.height = 1200;
        cv.getContext('2d').drawImage(img, 0, 0, 1200, 1200);
        p.url = cv.toDataURL('image/png');
        var bin = atob(p.url.split(',')[1]), arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        p.file = new File([arr], game.id + '.png', { type: 'image/png' });
      } catch (e) {}
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgText);
  }
  function photoDialog() {
    $('photoImg').src = photo.url;
    $('photoDl').href = photo.url;
    $('photoEl').hidden = false;
  }
  $('imgBtn').addEventListener('click', function () {
    if (!photo || !photo.url) { toast('がぞうを つくれなかったよ。もういちど おしてね'); return; }
    var ok = false;
    try { ok = !!(photo.file && navigator.share && navigator.canShare && navigator.canShare({ files: [photo.file] })); } catch (e) {}
    if (!ok) { photoDialog(); return; }
    navigator.share({ files: [photo.file] }).catch(function (err) { if (!err || err.name !== 'AbortError') photoDialog(); });
  });
  $('photoClose').addEventListener('click', function () { $('photoEl').hidden = true; });

  // ---------- こえ・め の じゅんび ----------
  var koe = null, testOn = false;
  if (KS) {
    koe = KS.create({
      threshold: KS.loadSettings().threshold,
      cooldown: 200,              // きまった あとの まちじかんは nyuryoku.js で かぞえる
      onTrigger: function () { if (testOn) flashLamp(); else if (!overlayOpen()) input.onKoe(); },
      onLevel: showLevel
    });
  }
  var eye = window.Shisen ? Shisen.create({}) : null;
  var calibrated = false;
  var dwell = 0.5;
  function readDwell() { dwell = window.Shisen ? Shisen.loadSettings().dwell : 0.5; }
  readDwell();

  var input = window.TsukiNyuryoku.create({
    area: $('scr-play'), svg: svg, glow: LY.glow, ring: LY.ring,
    how: function () { return runHow; },
    koe: function () { return koe; },
    eye: function () { return eye; },
    dwell: function () { return dwell; },
    wait: function () { return pref.wait; },
    hikari: function () { return pref.hikari; },
    tasuke: function () { return pref.tasuke; },
    busy: OTO.busy,
    speaking: OTO.speaking,
    onMsg: function (t) {
      var el = $(screen === 'list' ? 'listState' : 'stateMsg');
      if (el.textContent !== t) el.textContent = t;
    }
  });

  function stopInputs() {
    if (koe && koe.isRunning() && !testOn) koe.stop();
    if (eye) { eye.showPreview(null); if (eye.isRunning()) eye.stop(); }
    $('camPrev').hidden = true;
  }
  var asked = false, askNext = null, askRetry = null;
  // o：{ title, text, err, ok, next, retry }
  function askDlg(o) {
    $('micTitle').textContent = o.title;
    $('micText').textContent = o.text;
    $('micErr').textContent = o.err || '';
    $('micErr').hidden = !o.err;
    $('micOkBtn').textContent = o.ok;
    askNext = o.next; askRetry = o.retry;
    $('micAsk').hidden = false;
  }
  $('micOkBtn').addEventListener('click', function () { OTO.unlock(); $('micAsk').hidden = true; askRetry(); });
  $('micNoBtn').addEventListener('click', function () { $('micAsk').hidden = true; stopInputs(); });
  // カメラや マイクが つかえない とき：この 回だけ「ゆび」で あそぶ（おぼえた あそび方は かえない）
  $('micYubiBtn').addEventListener('click', function () { $('micAsk').hidden = true; stopInputs(); runHow = 'yubi'; askNext(); });

  function ensureInput(fn) {
    runHow = pref.how;
    if (runHow === 'koe') useMic(fn);
    else if (runHow === 'me') {
      useCam(fn, function () {
        askDlg({ title: 'カメラを つかわずに あそぶ？', text: 'カメラを つかわない ときや つかえない ときは、ゆびで おなじ あそびが できます。', ok: 'もういちど ためす', next: fn, retry: function () { ensureInput(fn); } });
      });
    } else fn();
  }
  function useMic(fn) {
    function start() {
      if (!koe) { fail({ name: 'NotSupportedError' }); return; }
      koe.start().then(function () { asked = true; fn(); }, fail);
    }
    function fail(err) {
      askDlg({ title: 'マイクが つかえません', text: 'ゆびで おなじ あそびが できます。', err: KS ? KS.errorMessage(err) : '', ok: 'もういちど ためす', next: fn, retry: start });
    }
    if (asked) { start(); return; }
    askDlg({ title: 'マイクを つかいます', text: 'こえで あそぶ ために、iPad の マイクを つかいます。こえの 大きさだけを みて、ろくおんも ほぞんも せず、どこにも おくりません。',
      ok: 'マイクを つかう', next: fn, retry: start });
  }
  function useCam(fn, onCancel, redo) {
    if (!eye) { onCancel(); return; }
    eye.setSource(Shisen.loadSettings().source);
    Shisen.explain({
      eye: eye, purpose: 'あそぶ',
      onOk: function () {
        if (!redo && calibrated && eye.canJudge()) { fn(); return; }
        Shisen.calibrate(eye, { speak: pref.oto, askSame: !redo, onDone: function () { calibrated = true; fn(); }, onCancel: onCancel });
      },
      onCancel: onCancel
    });
  }

  // ---------- こえの 大きさ ----------
  var lastV = -1;
  function showLevel(level, th) {
    var v = Math.round(level * 50) / 50;
    if (v === lastV) return;
    lastV = v;
    [['meterFill', 'koeMeter'], ['testFill', 'testMeter']].forEach(function (p) {
      $(p[0]).style.transform = 'scaleX(' + v + ')';
      $(p[1]).classList.toggle('is-over', level >= th);
    });
  }
  function placeLines() {
    var th = koe ? koe.getThreshold() : 0.5;
    $('meterLine').style.left = $('testLine').style.left = (th * 100).toFixed(1) + '%';
    $('thValue').textContent = Math.round(th * 100);
  }
  var lampTimer = 0;
  function flashLamp() {
    var l = $('testLamp');
    l.classList.add('is-on');
    l.textContent = 'はんのう！';
    clearTimeout(lampTimer);
    lampTimer = setTimeout(function () { l.classList.remove('is-on'); l.textContent = 'まってるよ'; }, 700);
  }
  $('koeTestBtn').addEventListener('click', function () {
    if (testOn) { endTest(); return; }
    if (!koe) { toast('この ブラウザでは マイクが つかえません'); return; }
    koe.start().then(function () {
      if ($('setEl').hidden) { if (runHow !== 'koe' || screen === 'home') koe.stop(); return; }
      testOn = true;
      $('koeTestBtn').textContent = 'テストを おわる';
      $('koeTestBtn').setAttribute('aria-pressed', 'true');
    }, function (err) { toast(KS.errorMessage(err)); });
  });
  function endTest() {
    if (!testOn) return;
    testOn = false;
    $('koeTestBtn').textContent = 'こえテスト';
    $('koeTestBtn').setAttribute('aria-pressed', 'false');
    if (!(screen !== 'home' && runHow === 'koe')) koe.stop();
  }
  function stepTh(d) {
    if (!koe) return;
    koe.setThreshold(clamp(Math.round((koe.getThreshold() + d) * 100) / 100, 0.1, 0.9));
    KS.saveSettings({ threshold: koe.getThreshold() });
    placeLines();
  }
  $('thUpBtn').addEventListener('click', function () { stepTh(0.05); });
  $('thDownBtn').addEventListener('click', function () { stepTh(-0.05); });

  // ---------- おと ----------
  function applyPref() {
    OTO.setOn(pref.oto);
    OTO.setSlow(pref.slow);
    $('otoBtn').setAttribute('aria-pressed', String(pref.oto));
    $('otoBtn').setAttribute('aria-label', pref.oto ? 'おと あり' : 'おと なし');
    $('otoText').textContent = pref.oto ? 'おと あり' : 'おと なし';
  }
  $('otoBtn').addEventListener('click', function () { pref.oto = !pref.oto; savePref(); applyPref(); OTO.unlock(); });

  // ---------- せってい（2びょう ながおし） ----------
  var HOLD_MS = 2000;
  var gear = $('gearBtn'), holdTimer = 0, hintTimer = 0;
  gear.style.setProperty('--hold', HOLD_MS + 'ms');
  function startHold() {
    clearTimeout(holdTimer);
    $('gearHint').hidden = true;
    gear.classList.add('is-pressing');
    holdTimer = setTimeout(function () { holdTimer = 0; gear.classList.remove('is-pressing'); openSet(); }, HOLD_MS);
  }
  function endHold() {
    if (!holdTimer) return;
    clearTimeout(holdTimer);
    holdTimer = 0;
    gear.classList.remove('is-pressing');
    $('gearHint').hidden = false;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(function () { $('gearHint').hidden = true; }, 1800);
  }
  gear.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    e.preventDefault();
    try { gear.setPointerCapture(e.pointerId); } catch (err) {}
    startHold();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { gear.addEventListener(t, endHold); });
  gear.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  gear.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); startHold(); } });
  gear.addEventListener('keyup', endHold);

  function openSet() {
    OTO.quiet();
    OTO.tomeru();
    renderSet();
    $('setEl').hidden = false;
    $('setEl').querySelector('.dlg').scrollTop = 0;
    $('setClose').focus({ preventScroll: true });
  }
  function closeSet() {
    endTest();
    $('setEl').hidden = true;
    readDwell();
    if (screen === 'home') goHome();
    else if (screen === 'list') goList();
  }
  $('setClose').addEventListener('click', closeSet);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('photoEl').hidden) $('photoClose').click();
    else if (!$('micAsk').hidden) $('micNoBtn').click();
    else if (!$('setEl').hidden) closeSet();
  });
  function setValue(k) {
    if (k === 'dwell' || k === 'src') return window.Shisen ? Shisen.loadSettings()[k === 'src' ? 'source' : 'dwell'] : '';
    return k === 'slow' ? (pref.slow ? 1 : 0) : pref[k];
  }
  function renderSet() {
    all('[data-set]', function (b) { b.setAttribute('aria-pressed', String(String(setValue(b.dataset.set)) === b.dataset.v)); });
    placeLines();
    $('dasuBox').innerHTML = IC.LIST.map(function (mo) {
      return '<p class="dasu-m">' + mo.m + 'がつ</p><div class="opts">' + mo.games.map(function (g) {
        var on = pref.hide.indexOf(g.id) < 0;
        return '<button type="button" class="btn opt-btn" data-dasu="' + g.id + '" aria-pressed="' + on + '">' + g.name +
          (g.food ? '<small>たべもの</small>' : '') + '<small>' + (on ? 'だす' : 'ださない') + '</small></button>';
      }).join('') + '</div>';
    }).join('');
  }
  all('[data-set]', function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.set, v = b.dataset.v;
      if (k === 'dwell') { Shisen.saveSettings({ dwell: Number(v) }); readDwell(); }
      else if (k === 'src') { Shisen.saveSettings({ source: v }); if (eye) eye.setSource(v); }
      else { pref[k] = k === 'slow' ? v === '1' : Number(v); savePref(); applyPref(); }
      renderSet();
    });
  });
  $('dasuBox').addEventListener('click', function (e) {
    var b = e.target.closest('[data-dasu]');
    if (!b) return;
    var i = pref.hide.indexOf(b.dataset.dasu);
    if (i < 0) pref.hide.push(b.dataset.dasu); else pref.hide.splice(i, 1);
    savePref();
    renderSet();
  });
  function eyeTool(redo, fn) {
    $('setEl').hidden = true;
    endTest();
    function back() {
      if (!(screen !== 'home' && runHow === 'me') && eye && eye.isRunning()) eye.stop();
      $('setEl').hidden = false;
    }
    useCam(function () { fn(back); }, back, redo);
  }
  $('eyeCalBtn').addEventListener('click', function () { eyeTool(true, function (back) { back(); toast('あわせました'); }); });
  $('eyeTestBtn').addEventListener('click', function () { eyeTool(false, function (back) { Shisen.openTest(eye, { speak: pref.oto, onClose: back }); }); });

  // ---------- まいこま ----------
  var last = 0, gameT = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    if (screen === 'home' || dt <= 0 || overlayOpen()) return;
    var r = run;
    if (r) {
      var d = pref.slow ? dt * 0.5 : dt;
      gameT += d;
      r.ticks.forEach(function (f) { f(d, gameT); });
      var list = r.tweens;
      r.tweens = [];
      list.forEach(function (w) {
        if (r.dead) return;
        w.t += d;
        var p = Math.min(1, w.t / w.d);
        if (w.fn) w.fn(p);
        if (p < 1) r.tweens.push(w);
        else if (w.done) w.done();
      });
    }
    input.tick(dt);
  }
  requestAnimationFrame(frame);

  document.addEventListener('visibilitychange', function () { if (document.hidden) { OTO.quiet(); OTO.tomeru(); } });
  // とちゅうで ページを 読みなおさない
  window.kyozaiBusy = function () { return screen !== 'home' || !$('setEl').hidden; };

  applyPref();
  goHome();
})();
