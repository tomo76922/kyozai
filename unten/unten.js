// うんてんし：でんしゃを うんてんして、駅の きまった ところに とめる ゲーム
// ・えらぶ：のりもの（でんしゃ／バス）→ でんしゃ・バス → コースと むずかしさ
// ・バスは とちゅうに しんごうが ある。あかなら おうだん ほどうの まえで とまり、あおに なったら すすむ
// ・やさしい：じどうで 走る。「とまる」を おすと、そこから ゆっくり とまる
// ・ふつう：じどうで 走る。「ブレーキ」を おしている あいだだけ おそく なる。はなすと また 少し すすむ
// ・むずかしい：「すすむ」と「ブレーキ」を じぶんで。スピード せいげんを こえると「スピードを おとしてね」
// ・とまったら「ぴったり！／いいね！／おしい！」（しっぱい という ことばは つかわない）
// ・こえで あそぶ（やさしい・ふつう）：こえの おおきさで「とまる」／「ブレーキ」（../shared/koe-switch.js）。はんていは ひろめ
// ・おんがく（BGM）：なし・ちいさい・ふつう・おおきい。こえで あそぶ ときは べつに おぼえて、はじめは なし
// ・おわったら きろくを のこす（../shared/kiroku.js。コース・むずかしさ・あそびかた ごとの ランキング）
// ・設定は ユーザーごとに 保存（KUser.store。保存名 unten-v1）
(function () {
  'use strict';

  var KU = window.KUser, TR = window.SugoTrains, VB = window.UntenBuses, RT = window.UntenRoutes, SND = window.UntenSound;
  var store = (KU && KU.store) || window.kyozaiStore || window.localStorage;
  var SAVE = 'unten-v1';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // ---------- せってい（ユーザーごと） ----------
  var conf = { kind: 'train', train: 'tohoku', bus: 'machibus', course: {}, diff: 'easy', sound: true, mode: 'yubi', bgm: 2, bgmKoe: 0, bgmLast: 2 };
  try {
    var saved = JSON.parse(store.getItem(SAVE) || 'null');
    if (saved && typeof saved === 'object') Object.keys(conf).forEach(function (k) { if (saved[k] != null) conf[k] = saved[k]; });
  } catch (e) {}
  if (!TR || !TR.get(conf.train) || (TR.get(conf.train).id !== conf.train)) conf.train = 'tohoku';
  if (['easy', 'normal', 'hard'].indexOf(conf.diff) < 0) conf.diff = 'easy';
  if (!VB.has(conf.bus)) conf.bus = 'machibus';
  if (conf.kind !== 'bus') conf.kind = 'train';
  if (!conf.course || typeof conf.course !== 'object') conf.course = {};
  if (conf.mode !== 'koe') conf.mode = 'yubi';
  ['bgm', 'bgmKoe', 'bgmLast'].forEach(function (k) { conf[k] = clamp(conf[k] | 0, 0, 3); });
  if (!conf.bgmLast) conf.bgmLast = 2;
  function saveConf() { try { store.setItem(SAVE, JSON.stringify(conf)); } catch (e) {} }

  // ---------- 運転士（いまの ユーザーの どうぶつ） ----------
  function driverArt() {
    var u = KU && KU.current();
    if (u && !u.guest && !u.sensei && KU.ANIMALS[u.a]) return KU.ANIMALS[u.a].draw(KU.COLORS[u.c].fill);
    if (KU && u) return KU.markSvg(u).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    return '';
  }
  function ringColor() {
    var u = KU && KU.current();
    return u && KU.COLORS[u.c] && !u.guest && !u.sensei ? KU.COLORS[u.c].fill : '#3d3a35';
  }
  function trainSvg(id, cls) { return TR.side(id, driverArt(), ringColor(), cls); }
  function busSvg(id, cls) { return VB.side(id, driverArt(), ringColor(), cls); }
  // いま えらんで いる のりもの・路線
  function isBus() { return conf.kind === 'bus'; }
  function veh() { return isBus() ? VB.get(conf.bus) : TR.get(conf.train); }
  function vehSvg() { return isBus() ? busSvg(conf.bus) : trainSvg(conf.train); }
  function curLineId() { return isBus() ? 'bus-' + conf.bus : RT.lineIdOf(conf.train); }
  function curLine() { return isBus() ? RT.busLineOf(conf.bus) : RT.lineOf(conf.train); }

  // ---------- のりものの はやさ（m/びょう）と 長さ ----------
  // cruise：じどうで 走る はやさ／app：駅の ちかくの はやさ（やさしい）／max：いちばん はやい／mul：メーターの 数字の かけざん
  function paramsOf(t) {
    var k = t.kind, P;
    if (VB.has(t.id)) {
      // バス（こうそく バスは こうそくどうろで はやく 走れる）
      var small = k === 'mini' || k === 'retro';
      P = { bus: true, cruise: small ? 10 : 11, app: 4.5, max: k === 'highway' ? 27 : small ? 13 : 14, creep: 3, mul: 1, acc: 1.1, brake: 2.6,
        hcruise: 22, len: function (km) { return clamp(km * 1000, 300, 1000); } };
      P.easyDist = 10; P.okNear = 20; P.over = 8;
      P.zoneOf = function (cr) { return (cr * cr - P.app * P.app) / (2 * 1.1) + P.easyDist + 25; };
      P.zone = P.zoneOf(P.cruise);
      P.easyA = P.app * P.app / (2 * P.easyDist);
      return P;
    }
    if (k === 'shin') P = { cruise: 30, app: 11, max: 36, creep: 6, mul: 2.5, acc: 1.3, brake: 2.8, len: function (km) { return clamp(700 + km * 10, 900, 1250); } };
    else if (k === 'tram') P = { cruise: 11, app: 5, max: 14, creep: 3, mul: 1, acc: 1.0, brake: 2.0, len: function (km) { return clamp(260 + km * 240, 320, 680); } };
    else if (k === 'sl') P = { cruise: 13, app: 6, max: 16, creep: 3.5, mul: 1, acc: 0.8, brake: 2.0, len: function (km) { return clamp(330 + km * 45, 380, 720); } };
    else if (k === 'trolley') P = { cruise: 12, app: 6, max: 15, creep: 3.5, mul: 1, acc: 0.8, brake: 2.0, len: function (km) { return clamp(330 + km * 45, 380, 720); } };
    else if (k === 'express') P = { cruise: 22, app: 8, max: 27, creep: 4.5, mul: 1, acc: 1.0, brake: 2.4, len: function (km) { return clamp(400 + km * 25, 500, 900); } };
    else P = { cruise: 19, app: 7, max: 23, creep: 4, mul: 1, acc: 1.0, brake: 2.2, len: function (km) { return clamp(330 + km * 45, 380, 760); } };
    P.easyDist = k === 'tram' ? 10 : 18;      // やさしい：とまるを おしてから とまるまでの きょり
    P.easyA = P.app * P.app / (2 * P.easyDist);
    P.zoneOf = function (cr) { return (cr * cr - P.app * P.app) / (2 * 1.1) + P.easyDist + (k === 'tram' ? 25 : 50); };
    P.zone = P.zoneOf(P.cruise);   // 駅に ちかい ところ
    P.okNear = k === 'tram' ? 18 : 40;        // とまった ことに する はんい（とまる せんの てまえ）
    P.over = k === 'tram' ? 8 : 18;           // いきすぎ（これより さきは じどうで とまる）
    return P;
  }
  function kmh(v, P) { return Math.round(v * 3.6 * P.mul); }
  function round5(x) { return Math.round(x / 5) * 5; }

  // むずかしさ：ぴったり・いいね の はば（m）
  var JUDGE = { easy: [4, 10], normal: [2.5, 7], hard: [2, 6] };
  var KOE_WIDE = 1.6;   // こえで あそぶ ときは ひろく（こえを だしてから きくまでの おくれ ぶん）
  var POINT = { pitta: 100, iine: 70, oshii: 40 };
  var SIG_POINT = { pitta: 50, iine: 35, oshii: 20 };   // しんごうで とまった とき
  var WORD = { pitta: 'ぴったり！', iine: 'いいね！', oshii: 'おしい！' };
  var DIFF_HELP = {
    easy: 'じどうで はしるよ。とまる ところが ちかく なったら「とまる」を おしてね',
    normal: 'じどうで はしるよ。「ブレーキ」を おして いる あいだ、おそく なるよ',
    hard: '「すすむ」と「ブレーキ」を じぶんで おそう。スピード せいげんに きを つけてね'
  };
  var DIFF_HELP_KOE = {
    easy: 'じどうで はしるよ。とまる ところが ちかく なったら、こえを だすと とまるよ',
    normal: 'じどうで はしるよ。こえを だして いる あいだ、ブレーキが かかるよ'
  };

  // ---------- こうかおん（こえで あそぶ ときは、ならした あと すこし マイクを きかない） ----------
  var FX_MS = { bell: 2800, doorOpen: 1500, doorClose: 1600, busDoor: 1500, winker: 1500, chime: 1400, goal: 2200, sigGreen: 900,
    poppo: 1400, horn: 1400, busHorn: 1200, air: 900, pitta: 1200, iine: 1000, oshii: 1000 };
  function fx(name, arg) { SND.fx(name, arg); if (FX_MS[name]) koeIgnore(FX_MS[name]); }

  // ---------- よみあげ ----------
  var synth = window.speechSynthesis || null;
  var jaVoice = null;
  function pickVoice() {
    if (!synth) return;
    var ja = (synth.getVoices() || []).filter(function (v) { return /^ja(-|_|$)/i.test(v.lang); });
    jaVoice = ja.filter(function (v) { return v.localService; })[0] || ja[0] || null;
  }
  if (synth) {
    pickVoice();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', pickVoice);
    else synth.onvoiceschanged = pickVoice;
  }
  function utter(text, vol) {
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    if (jaVoice) u.voice = jaVoice;
    u.rate = 0.95; u.pitch = 1.05; u.volume = vol;
    return u;
  }
  var speechReady = false;
  function unlockSpeech() {
    if (speechReady || !synth || !window.SpeechSynthesisUtterance) return;
    speechReady = true;
    try { synth.speak(utter(' ', 0)); } catch (e) {}
  }
  var sayId = 0;
  function say(text) {
    var my = ++sayId;
    return new Promise(function (res) {
      var done = false;
      function fin() { if (done) return; done = true; if (my === sayId) { SND.duck(false); koeIgnore(350, true); } SND.wake(); res(); }
      var guess = 900 + text.replace(/\s/g, '').length * 200;
      koeIgnore(guess + 600);
      if (!conf.sound || !synth || !window.SpeechSynthesisUtterance) { setTimeout(fin, Math.min(guess, 2500)); return; }
      try {
        synth.cancel();
        var u = utter(text, 1);
        u.onend = fin; u.onerror = fin;
        SND.duck(true);
        synth.speak(u);
      } catch (e) { fin(); }
      setTimeout(fin, guess + 2500);
    });
  }
  function hush() { sayId++; SND.duck(false); try { if (synth) synth.cancel(); } catch (e) {} }

  // ---------- 音の ボタン ----------
  var soundBtn = $('soundBtn');
  function paintSound() {
    soundBtn.setAttribute('aria-pressed', conf.sound ? 'true' : 'false');
    soundBtn.innerHTML = (conf.sound
      ? '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg><span>おと あり</span>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg><span>おと なし</span>');
    SND.setSound(conf.sound);
  }
  soundBtn.addEventListener('click', function () {
    conf.sound = !conf.sound; saveConf(); paintSound();
    if (conf.sound) { SND.unlock(); fx('press'); } else hush();
  });
  paintSound();

  // ---------- おんがく（BGM） ----------
  var bgmBtn = $('bgmBtn');
  function bgmKey() { return conf.mode === 'koe' ? 'bgmKoe' : 'bgm'; }
  function bgmLevel() { return conf[bgmKey()]; }
  function applyBgm() { SND.bgm(G && !document.hidden ? bgmLevel() : 0); }
  function paintBgm() {
    var lv = bgmLevel();
    bgmBtn.setAttribute('aria-pressed', lv ? 'true' : 'false');
    bgmBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>' +
      (lv ? '' : '<path d="M3 3l18 18"/>') + '</svg><span>' + (lv ? 'おんがく あり' : 'おんがく なし') + '</span>';
    document.querySelectorAll('[data-bgm]').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-bgm')) === lv)); });
    $('bgmHelp').hidden = !(conf.mode === 'koe' && !lv);
  }
  function setBgm(lv) {
    conf[bgmKey()] = lv;
    if (lv) conf.bgmLast = lv;
    saveConf(); paintBgm(); applyBgm();
  }
  bgmBtn.addEventListener('click', function () {
    SND.unlock();
    setBgm(bgmLevel() ? 0 : (conf.bgmLast || 2));
    fx('press');
  });
  document.querySelectorAll('[data-bgm]').forEach(function (b) {
    b.addEventListener('click', function () {
      SND.unlock(); fx('press');
      setBgm(Number(b.getAttribute('data-bgm')));
      // ためしに すこし ならす
      var lv = bgmLevel();
      SND.bgm(lv);
      clearTimeout(bgmTry);
      if (!G) bgmTry = setTimeout(function () { if (!G) SND.bgm(0); }, 2600);
    });
  });
  var bgmTry = 0;

  // ---------- えらぶ がめん ----------
  var steps = { kind: $('stepKind'), train: $('stepTrain'), bus: $('stepBus'), course: $('stepCourse') };
  function showStep(name) {
    Object.keys(steps).forEach(function (k) { steps[k].hidden = k !== name; });
    $('pick').scrollTop = 0;
    if (name === 'course') paintCourse();
  }
  $('kindTrainPic').innerHTML = trainSvg('tohoku');
  $('kindBusPic').innerHTML = busSvg('machibus');
  document.querySelectorAll('.kind-card').forEach(function (b) {
    b.addEventListener('click', function () {
      SND.unlock(); unlockSpeech();
      fx('press');
      conf.kind = b.getAttribute('data-kind') === 'bus' ? 'bus' : 'train'; saveConf();
      showStep(conf.kind);
    });
  });
  document.querySelectorAll('[data-back]').forEach(function (b) {
    b.addEventListener('click', function () { fx('press'); showStep(b.getAttribute('data-back')); });
  });

  function trainCard(t, extra) {
    return '<button type="button" class="card" data-train="' + t.id + '" aria-pressed="' + (t.id === conf.train) + '">' +
      trainSvg(t.id) + '<b>' + esc(t.name) + '</b>' + (extra || '') + '</button>';
  }
  $('trainCards').innerHTML = TR.LIST.map(function (t) { return trainCard(t); }).join('');
  $('shinCards').innerHTML = TR.SHIN.map(function (t) {
    return trainCard(t, t.rare ? '<small class="rare">めずらしい しんかんせん</small>' : '');
  }).join('');
  document.querySelectorAll('[data-train]').forEach(function (b) {
    b.addEventListener('click', function () {
      SND.unlock(); unlockSpeech();
      conf.train = b.getAttribute('data-train'); saveConf();
      var t = TR.get(conf.train);
      fx(t.kind === 'sl' ? 'poppo' : t.kind === 'tram' ? 'chin' : 'horn');
      say(t.kind === 'shin' ? t.yomi + '。' + t.say : t.say);
      document.querySelectorAll('[data-train]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      showStep('course');
    });
  });
  // バス
  $('busCards').innerHTML = VB.LIST.map(function (t) {
    return '<button type="button" class="card" data-bus="' + t.id + '" aria-pressed="' + (t.id === conf.bus) + '">' +
      busSvg(t.id) + '<b>' + esc(t.name) + '</b></button>';
  }).join('');
  document.querySelectorAll('[data-bus]').forEach(function (b) {
    b.addEventListener('click', function () {
      SND.unlock(); unlockSpeech();
      conf.bus = b.getAttribute('data-bus'); saveConf();
      fx('busHorn');
      say(VB.get(conf.bus).say);
      document.querySelectorAll('[data-bus]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      showStep('course');
    });
  });

  function courseIdx() {
    var lid = curLineId(), L = curLine();
    var i = conf.course[lid] | 0;
    return i >= 0 && i < L.courses.length ? i : 0;
  }
  function paintCourse() {
    var t = veh(), L = curLine(), lid = curLineId(), cur = courseIdx(), bus = isBus();
    $('chosenPic').innerHTML = vehSvg();
    $('lineName').textContent = (t.kind === 'shin' ? t.name + '・' : '') + L.name + (bus ? '（しんごうが あるよ）' : '');
    $('courseBack').setAttribute('data-back', bus ? 'bus' : 'train');
    $('courseList').innerHTML = L.courses.map(function (c, i) {
      return '<button type="button" class="course" data-course="' + i + '" aria-pressed="' + (i === cur) + '">' +
        '<span class="course-title">' + esc(RT.courseName(c)) + '<span class="n">（' + (bus ? 'バスてい ' + c.st.length + 'つ' : c.st.length + 'えき') + '）</span></span>' +
        '<span class="course-st">' + c.st.map(function (s, k) {
          return (k ? '<span class="ar" aria-hidden="true">→</span>' : '') + '<span class="st">' + esc(s.n) + '</span>';
        }).join('') + '</span></button>';
    }).join('');
    $('courseList').querySelectorAll('[data-course]').forEach(function (b) {
      b.addEventListener('click', function () {
        fx('press');
        conf.course[lid] = Number(b.getAttribute('data-course')); saveConf();
        $('courseList').querySelectorAll('[data-course]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
    paintDiff();
  }
  function isKoe() { return conf.mode === 'koe'; }
  function paintDiff() {
    // こえで あそぶ ときは「むずかしい」は なし（すすむ と ブレーキの 2つを こえでは できない）
    if (isKoe() && conf.diff === 'hard') conf.diff = 'normal';
    document.querySelectorAll('[data-diff]').forEach(function (b) {
      var d = b.getAttribute('data-diff');
      b.setAttribute('aria-pressed', String(d === conf.diff));
      b.disabled = isKoe() && d === 'hard';
    });
    document.querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === conf.mode)); });
    $('diffHelp').textContent = (isKoe() ? DIFF_HELP_KOE : DIFF_HELP)[conf.diff];
    paintBgm();
  }
  document.querySelectorAll('[data-diff]').forEach(function (b) {
    b.addEventListener('click', function () { fx('press'); conf.diff = b.getAttribute('data-diff'); saveConf(); paintDiff(); });
  });
  document.querySelectorAll('[data-mode]').forEach(function (b) {
    b.addEventListener('click', function () {
      fx('press');
      conf.mode = b.getAttribute('data-mode') === 'koe' ? 'koe' : 'yubi';
      saveConf(); paintDiff();
    });
  });
  $('goBtn').addEventListener('click', function () {
    SND.unlock(); unlockSpeech();
    play();
  });
  // こえで あそぶ ときは マイクを つけてから
  function play() {
    clearTimeout(bgmTry);
    if (isKoe()) useKoe(startGame); else startGame();
  }
  if (window.Kiroku) Kiroku.mountChip($('nameChip'));
  paintDiff();

  // ---------- こえで あそぶ（../shared/koe-switch.js。こえの おおきさ だけを みる。ろくおん しない） ----------
  var KS = window.KoeSwitch || null;
  var koe = null, koeTh = 0.5;
  var micExplained = false, micNext = null;
  var koeIgnoreUntil = 0, koeHoldUntil = 0, koeOverSince = 0;
  function now() { return window.performance && performance.now ? performance.now() : Date.now(); }
  // ならした 音や よみあげを マイクが ひろわない ように、しばらく きかない
  function koeIgnore(ms, reset) {
    var t = now() + ms;
    koeIgnoreUntil = reset ? t : Math.max(koeIgnoreUntil, t);
    if (koe && koe.isRunning()) koe.ignoreFor(ms);
    koeHoldUntil = 0; koeOverSince = 0;
  }
  if (KS) {
    var kc = KS.loadSettings();
    koeTh = kc.threshold;
    koe = KS.create({
      threshold: kc.threshold,
      cooldown: Math.min(kc.cooldown, 800),
      onTrigger: onKoe,
      onLevel: onKoeLevel,
      onStop: function () { onKoeLevel(0, koeTh); }
    });
  }
  // やさしい：こえで「とまる」
  function onKoe() {
    if (!G || !G.koe || G.diff !== 'easy') return;
    pressBrake(true);
  }
  // ふつう：こえが きこえて いる あいだ ブレーキ（とぎれても すこしの あいだは つづける）
  var koeFill = $('koeFill'), koeMeterEl = $('koeMeter'), lastKoeV = -1, lastKoeOver = null;
  function onKoeLevel(level, th) {
    var t = now();
    var raw = koe && koe.isRunning() ? koe.getRawLevel() : 0;
    if (t >= koeIgnoreUntil && raw >= th) {
      if (!koeOverSince) koeOverSince = t;
      if (t - koeOverSince >= 80) koeHoldUntil = t + 320;
    } else koeOverSince = 0;
    if (koeMeterEl.offsetParent !== null) {
      var v = Math.round(level * 100) / 100;
      if (v !== lastKoeV) { lastKoeV = v; koeFill.style.transform = 'scaleX(' + v + ')'; }
      var over = level >= th;
      if (over !== lastKoeOver) { lastKoeOver = over; koeMeterEl.classList.toggle('is-over', over); }
    }
  }
  function koeBraking() { return now() < koeHoldUntil; }

  var micAskEl = $('micAsk'), micErr = $('micErr'), micOkBtn = $('micOkBtn');
  function useKoe(next) {
    if (koe && koe.isRunning()) { next(); return; }
    micNext = next;
    if (!micExplained || !koe) {
      micErr.hidden = true;
      micAskEl.hidden = false;
      say('マイクを つかうね');
      return;
    }
    startMic();
  }
  function startMic() {
    if (!koe) { showMicError({ name: 'NotSupportedError' }); return; }
    koe.start().then(function () {
      micAskEl.hidden = true;
      micOkBtn.querySelector('span').textContent = 'マイクを つかう';
      $('koeLine').style.left = (koe.getThreshold() * 100).toFixed(1) + '%';
      var fn = micNext; micNext = null;
      if (fn) fn();
    }, function (err) { showMicError(err); });
  }
  function showMicError(err) {
    micErr.textContent = KS ? KS.errorMessage(err) : 'この ページでは マイクが つかえません。';
    micErr.hidden = false;
    micOkBtn.querySelector('span').textContent = 'もういちど ためす';
    micAskEl.hidden = false;
  }
  function stopMic() { if (koe && koe.isRunning()) koe.stop(); koeHoldUntil = 0; }
  micOkBtn.addEventListener('click', function () {
    SND.unlock(); unlockSpeech();
    hush();
    micExplained = true;
    micErr.hidden = true;
    startMic();
  });
  $('micNoBtn').addEventListener('click', function () {
    fx('press'); hush();
    micAskEl.hidden = true;
    var fn = micNext; micNext = null;
    // ゆびで あそぶ に かえて はじめる
    conf.mode = 'yubi'; saveConf(); paintDiff();
    if (fn) fn();
  });

  // ---------- うんてん ----------
  var cv = $('cv'), scene = null;
  var G = null;           // いまの ゲーム
  var trainImg = null;
  var raf = 0, lastT = 0;

  function makeImg(t) {
    var img = new Image();
    var body = VB.has(t.id) ? VB.sideBody(t.id, driverArt(), ringColor()) : TR.sideBody(t.id, driverArt(), ringColor());
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">' + body + '</svg>';
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return img;
  }

  function buildWorld(line, course, P) {
    var X = [0];
    for (var i = 0; i < course.km.length; i++) X.push(X[i] + Math.round(P.len(course.km[i])));
    var stations = course.st.map(function (s, k) { return { x: X[k], n: s.n, k: s.k }; });
    var platBack = line.bus ? 30 : line.tram ? 24 : line.shin ? 110 : 80;
    function inStation(x) {
      for (var k = 0; k < X.length; k++) if (x > X[k] - platBack && x < X[k] + 16) return true;
      return false;
    }
    function segAt(x) {
      for (var j = 0; j < X.length - 1; j++) if (x < X[j + 1]) return j;
      return X.length - 2;
    }
    function themeAt(x) {
      if (line.tram && (x < X[0] || x > X[X.length - 1])) return 'machi';
      for (var k = 0; k < X.length; k++) if (x > X[k] - platBack - 30 && x < X[k] + 30) return 'machi';
      if (x <= X[0]) return course.sc[0][0];
      if (x >= X[X.length - 1]) { var l = course.sc[course.sc.length - 1]; return l[l.length - 1]; }
      var j = segAt(x), arr = course.sc[j], f = (x - X[j]) / (X[j + 1] - X[j]);
      return arr[Math.min(arr.length - 1, Math.floor(f * arr.length))];
    }
    // こうそくどうろ（バス）：その あいだの 駅（バスてい）の ちかく いがい
    function hwAt(x) {
      if (!course.hw) return false;
      var j = segAt(x);
      return !!course.hw[j] && x > X[j] + 40 && x < X[j + 1] - 60;
    }
    // 川の ところ
    var kawa = [];
    course.sc.forEach(function (arr, j) {
      var len = X[j + 1] - X[j];
      arr.forEach(function (th, q) {
        if (th !== 'kawa') return;
        var a = X[j] + len * q / arr.length, b = X[j] + len * (q + 1) / arr.length, c = (a + b) / 2, w = Math.min(line.shin ? 120 : 75, (b - a) * 0.6);
        kawa.push({ x0: c - w / 2, x1: c + w / 2 });
      });
    });
    // しんごう（バス）：その あいだを 等分した ところ。川の 上には おかない
    var signals = [];
    (course.sig || []).forEach(function (arr, j) {
      arr.forEach(function (s, q) {
        var x = Math.round(X[j] + (X[j + 1] - X[j]) * (q + 1) / (arr.length + 1));
        kawa.forEach(function (r) { if (x > r.x0 - 12 && x < r.x1 + 12) x = Math.round(r.x0 - 14); });
        signals.push({ x: x, seg: j, red: s === 'r', state: s === 'r' ? 'red' : 'green', walk: null, walkKid: q % 2 === 0 });
      });
    });
    // とまる ところ（じゅんばん）：あかしんごうと 駅（バスてい）
    var targets = [];
    for (var s2 = 1; s2 < X.length; s2++) {
      signals.forEach(function (g) { if (g.seg === s2 - 1 && g.red) targets.push({ x: g.x, sig: g }); });
      targets.push({ x: X[s2], st: s2 });
    }
    return { X: X, stations: stations, themeAt: themeAt, inStation: inStation, kawa: kawa, hwAt: hwAt, segAt: segAt, signals: signals, targets: targets };
  }

  function startGame() {
    var t = veh(), L = curLine(), course = L.courses[courseIdx()];
    var bus = isBus();
    var P = paramsOf(t);
    var line = { bus: bus, tram: !!L.tram, shin: t.kind === 'shin', mtn: L.mtn || 'far', electric: false };
    line.electric = !bus && !(t.kind === 'sl' || t.kind === 'dc' || t.kind === 'trolley' || t.battery);
    var W = buildWorld(line, course, P);
    G = {
      id: Date.now(),
      t: t, L: L, course: course, P: P, W: W, diff: conf.diff, bus: bus,
      koe: conf.mode === 'koe' && conf.diff !== 'hard' && !!(koe && koe.isRunning()), koeBrake: false,
      lineNo: course.no,
      line: line,
      p: W.X[0], v: 0, seg: 0,       // seg：さいごに 出た 駅（つぎに とまる 駅は seg+1）
      ti: 0,                         // つぎの とまる ところ（W.targets）
      phase: 'dwell',                // run・stopping・dwell・end
      brake: false, go: false, easyBraking: false, forced: false,
      results: [], overSeg: false, overNow: false, stoppedFar: false,
      nextJoint: 0, time: 0, near: false
    };
    // スピード せいげん（むずかしい）：ぜんたいの せいげんと、駅の ちかくの せいげん（メーターの 数字）
    G.limGen = round5(kmh(P.cruise, P) * 1.12);
    G.limHw = P.hcruise ? round5(kmh(P.hcruise, P) * 1.12) : G.limGen;
    G.limSt = round5(kmh(P.app, P) * (bus ? 2.4 : 1.7));
    G.limits = [];
    if (G.diff === 'hard') {
      for (var i = 1; i < W.X.length; i++) {
        var hw = course.hw && course.hw[i - 1];
        G.limits.push({ x0: W.X[i] - P.zoneOf(hw ? P.hcruise : P.cruise) * 0.75, x1: W.X[i] + 20, v: G.limSt });
      }
    }
    trainImg = makeImg(t);
    koeMeterEl.hidden = !G.koe;
    if (!G.koe) stopMic();
    SND.runVol(G.koe ? 0.4 : 1);
    applyBgm();
    $('sendBtn').hidden = true;
    $('pick').hidden = true;
    $('play').hidden = false;
    $('result').hidden = true;
    $('quitBtn').hidden = false;
    $('title').textContent = t.name;
    document.body.classList.add('is-playing');
    if (!scene) scene = UntenScene.create(cv);
    scene.resize();
    paintRoute();
    setControls();
    hideJudge();
    lastT = 0;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
    depart(G, true);
  }

  function quitGame() {
    G = null;
    cancelAnimationFrame(raf);
    hush();
    SND.quiet();
    applyBgm();
    stopMic();
    $('play').hidden = true;
    $('result').hidden = true;
    $('pick').hidden = false;
    $('quitBtn').hidden = true;
    $('title').textContent = 'うんてんし';
    document.body.classList.remove('is-playing');
    showStep('course');
  }
  $('quitBtn').addEventListener('click', function () { fx('press'); quitGame(); });

  // ---------- 上の 駅の じゅんばん ----------
  function paintRoute() {
    var h = '';
    G.course.st.forEach(function (s, k) {
      if (k) h += '<li class="gap" aria-hidden="true"><i id="gap' + k + '"></i></li>';
      h += '<li><span class="rs" id="rs' + k + '"><span class="dot"></span><span class="nm">' + esc(s.n) + '</span></span></li>';
    });
    var route = $('route');
    route.innerHTML = h;
    // 名前が ながい ときは 小さく
    var chars = G.course.st.reduce(function (a, s) { return a + s.n.length; }, 0);
    route.style.setProperty('--rs-max', Math.max(4, Math.floor(46 / G.course.st.length)) + 'em');
    route.classList.toggle('is-long', chars > 34);
  }
  function updateRoute() {
    var X = G.W.X;
    for (var k = 0; k < X.length; k++) {
      var el = $('rs' + k);
      if (!el) continue;
      el.className = 'rs' + (k === G.seg + 1 && G.phase !== 'end' ? ' now' : k <= G.seg ? ' done' : '');
      if (k) {
        var f = k <= G.seg ? 1 : k === G.seg + 1 ? clamp((G.p - X[k - 1]) / (X[k] - X[k - 1]), 0, 1) : 0;
        $('gap' + k).style.width = (f * 100).toFixed(1) + '%';
      }
    }
  }

  // ---------- ボタン ----------
  var brakeCtl = $('brakeCtl'), goCtl = $('goCtl');
  function setControls() {
    goCtl.hidden = G.diff !== 'hard';
    $('brakeText').textContent = G.diff === 'easy' ? 'とまる' : 'ブレーキ';
    paintCtl();
  }
  function paintCtl() {
    if (!G) return;
    var running = G.phase === 'run';
    if (G.diff === 'easy') {
      var ready = running && G.near && !G.easyBraking && !G.forced && G.v <= G.P.app + 0.5;
      brakeCtl.disabled = !ready;
      brakeCtl.classList.toggle('is-ready', ready);
    } else {
      brakeCtl.disabled = !running;
      goCtl.disabled = !running;
      brakeCtl.classList.toggle('is-ready', false);
      goCtl.classList.toggle('is-ready', running && G.diff === 'hard' && G.v < 0.1 && !G.go && !G.brake);
    }
    brakeCtl.classList.toggle('is-down', !!(G.brake || G.koeBrake || G.easyBraking));
    goCtl.classList.toggle('is-down', G.go);
  }
  function hold(el, on) {
    function down(e) {
      e.preventDefault();
      if (el.disabled || !G) return;
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      on(true);
    }
    function up() { if (G) on(false); }
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  function pressBrake(on) {
    if (!G || G.phase !== 'run') { if (G) { G.brake = false; paintCtl(); } return; }
    if (G.diff === 'easy') {
      if (on && G.near && !G.easyBraking) { G.easyBraking = true; fx('press'); hideMsg(); }
    } else {
      G.brake = on;
      if (on) { G.go = false; if (G.stoppedFar) hideMsg(); }
    }
    paintCtl();
  }
  function pressGo(on) {
    if (!G || G.phase !== 'run' || G.diff !== 'hard') { if (G) { G.go = false; paintCtl(); } return; }
    G.go = on;
    if (on) { G.brake = false; if (G.stoppedFar || G.msgKind === 'start') hideMsg(); }
    paintCtl();
  }
  hold(brakeCtl, pressBrake);
  hold(goCtl, pressGo);
  // キーボード（スペース：ブレーキ／みぎ：すすむ）
  document.addEventListener('keydown', function (e) {
    if (!G || e.repeat) return;
    if (e.code === 'Space') { e.preventDefault(); if (!brakeCtl.disabled) pressBrake(true); }
    if (e.code === 'ArrowRight') { e.preventDefault(); pressGo(true); }
  });
  document.addEventListener('keyup', function (e) {
    if (!G) return;
    if (e.code === 'Space') pressBrake(false);
    if (e.code === 'ArrowRight') pressGo(false);
  });

  // ---------- おしらせ ----------
  var msgEl = $('msg'), msgTimer = 0;
  function showMsg(text, warn, ms, kind) {
    clearTimeout(msgTimer);
    msgEl.textContent = text;
    msgEl.classList.toggle('is-warn', !!warn);
    msgEl.hidden = false;
    if (G) G.msgKind = kind || '';
    if (ms) msgTimer = setTimeout(hideMsg, ms);
  }
  function hideMsg() { clearTimeout(msgTimer); msgEl.hidden = true; if (G) G.msgKind = ''; }
  function showJudge(g, sub) {
    var el = $('judge');
    el.className = 'judge g-' + g;
    $('judgeWord').textContent = WORD[g];
    $('judgeSub').textContent = sub;
    el.hidden = false;
    // アニメーションを もう いちど
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  }
  function hideJudge() { $('judge').hidden = true; }

  // ---------- 1こま ----------
  function loop(now) {
    if (!G) return;
    raf = requestAnimationFrame(loop);
    var dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 0;
    lastT = now;
    step(dt);
    render();
  }

  function tgt() { return G.W.targets[G.ti]; }
  function stopX() { var t = tgt(); return t ? t.x : null; }
  function hwNow() { return !!(G.course.hw && G.course.hw[G.W.segAt(G.p + 1)]); }
  function cruiseNow() { return hwNow() ? G.P.hcruise : G.P.cruise; }

  function step(dt) {
    var P = G.P;
    G.time += dt;
    // おうだん ほどうを わたる ひと
    G.W.signals.forEach(function (g) {
      if (g.walk != null) { g.walk += dt / 3; if (g.walk > 1) g.walk = null; }
    });
    G.koeBrake = !!(G.koe && G.diff === 'normal' && G.phase === 'run' && koeBraking());
    if (G.phase === 'run') {
      var T = tgt(), sx = T.x, dist = sx - G.p, sig = !!T.sig;
      var cr = cruiseNow(), zone = P.zoneOf(Math.max(cr, Math.min(P.max, G.v)));
      var wasNear = G.near;
      G.near = dist < zone;
      if (G.near && !wasNear) {
        fx('near');
        var what = sig ? 'しんごうが あかだよ' : G.bus ? 'バスていが ちかいよ' : 'えきが ちかいよ';
        if (G.diff === 'easy') showMsg(what + (G.koe ? '。あおい かんばんで こえを だしてね' : '。あおい かんばんで「とまる」を おしてね'), false, 3500);
        else if (G.diff === 'normal') showMsg(what + (G.koe ? '。こえで ブレーキを かけよう' : '。ブレーキで とめよう'), false, 3000);
        else showMsg(what, false, 2200);
      }
      var a = 0, over = sig ? 1.5 : P.over;
      if (G.forced) a = sig ? -5 : -2.6;
      else if (G.diff === 'easy') {
        if (G.easyBraking) a = -P.easyA;
        else {
          var target = G.near ? P.app : cr;
          a = G.v < target ? Math.min(P.acc * 0.9, (target - G.v) * 2) : -Math.min(1.1, (G.v - target) * 2);
        }
      } else if (G.diff === 'normal') {
        if (G.brake || G.koeBrake) a = -P.brake;
        else {
          var tg = dist < zone * 0.55 ? P.creep : cr;
          if (dist < -over) tg = 0;
          a = G.v < tg ? Math.min(0.7, (tg - G.v) * 2) : -Math.min(0.6, (G.v - tg) * 2);
        }
      } else {
        if (G.brake) a = -P.brake;
        else if (G.go) a = P.acc * (1 - Math.pow(G.v / P.max, 3));
        else a = -(0.08 + 0.0015 * G.v * G.v);
      }
      G.v = Math.max(0, Math.min(P.max, G.v + a * dt));
      G.p += G.v * dt;
      dist = sx - G.p;

      // いきすぎた ときは じどうで とまる（あかしんごうは おうだん ほどうに はいる まえに）
      if (!G.forced && dist < -over && G.v > 0) {
        G.forced = true; G.brake = false; G.go = false; G.easyBraking = false;
        showMsg(sig ? 'あかしんごう だよ。とまるよ' : 'いきすぎちゃった。とまるよ', false, 2500);
      }

      // スピード せいげん（むずかしい）
      if (G.diff === 'hard') {
        var lim = limitAt(G.p), isOver = kmh(G.v, P) > lim + 2;
        if (isOver && !G.overNow) { G.overNow = true; G.overSeg = true; fx('warn'); showMsg('スピードを おとしてね', true, 0, 'over'); }
        if (!isOver && G.overNow) { G.overNow = false; if (G.msgKind === 'over') hideMsg(); }
      }

      // とまった？
      if (G.v > 1) G.moved = true;
      if (G.v <= 0 && G.moved) {
        if (G.forced || G.easyBraking || dist < (sig ? P.okNear : P.okNear)) arrive(dist);
        else if (!G.stoppedFar) {
          G.stoppedFar = true;
          showMsg('もう すこし さきだよ。' + (G.diff === 'hard' ? '「すすむ」を おしてね' : G.koeBrake ? 'こえを とめてね' : 'ブレーキを はなしてね'), false, 0, 'far');
        }
      } else if (G.stoppedFar && G.v > 0.5) { G.stoppedFar = false; if (G.msgKind === 'far') hideMsg(); }

      // レールの つなぎめの 音（25m ごと。バスは なし）
      if (!G.bus && G.p >= G.nextJoint) {
        var spd = G.v / P.max;
        if (G.t.kind === 'sl') fx('chuff', 0.5 + spd);
        if (!G.line.tram || G.p % 50 < 25) fx('joint', 0.4 + spd * 0.8);
        G.nextJoint = G.p + (G.t.kind === 'sl' ? 12 : G.line.shin ? 60 : 25);
      }
      paintCtl();
    }
    var brk = (G.brake || G.koeBrake || G.easyBraking || G.forced) ? 1 : 0;
    SND.run(G.phase === 'run' ? G.v / G.P.max : 0, brk,
      G.bus ? 'bus' : G.t.kind === 'dc' ? 'dc' : G.t.kind === 'sl' ? 'sl' : G.line.shin ? 'shin' : 'emu');
  }
  function limitAt(x) {
    for (var i = 0; i < G.limits.length; i++) if (x >= G.limits[i].x0 && x <= G.limits[i].x1) return G.limits[i].v;
    return G.W.hwAt(x) ? G.limHw : G.limGen;
  }

  // ---------- 画面 ----------
  var meterNeedle = $('meterNeedle'), meterArc = $('meterArc'), meterNum = $('meterNum'), meterEl = $('meter'), meterLimit = $('meterLimit');
  var lastLim = null;
  function render() {
    var P = G.P, sx = G.phase === 'end' ? null : stopX();
    var showStop = sx != null && G.phase !== 'dwell';
    scene.draw({
      p: G.p, v: G.v, t: G.time,
      stations: G.W.stations, themeAt: G.W.themeAt, inStation: G.W.inStation, kawa: G.W.kawa,
      hwAt: G.W.hwAt, signals: G.W.signals,
      line: G.line, img: trainImg,
      stopX: showStop ? sx : null,
      mark: G.phase === 'run' && G.diff === 'easy' && !G.easyBraking && !G.forced ? sx - P.easyDist : null,
      limits: G.diff === 'hard' ? G.limits : null,
      showFront: showStop && sx - G.p < 120
    });
    // メーター
    var maxD = kmh(P.max, P), d = kmh(G.v, P), f = clamp(d / maxD, 0, 1);
    meterNeedle.style.transform = 'rotate(' + (-90 + f * 180).toFixed(1) + 'deg)';
    meterArc.setAttribute('stroke-dasharray', (f * 100).toFixed(1) + ' 100');
    meterNum.textContent = d;
    var lim = G.diff === 'hard' ? limitAt(G.p) : null;
    if (lim !== lastLim) {
      lastLim = lim;
      if (lim == null) meterLimit.setAttribute('d', 'M0 0');
      else {
        var ang = Math.PI * (1 - clamp(lim / maxD, 0, 1));
        var x1 = 100 + Math.cos(ang) * 64, y1 = 112 - Math.sin(ang) * 64, x2 = 100 + Math.cos(ang) * 92, y2 = 112 - Math.sin(ang) * 92;
        meterLimit.setAttribute('d', 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1));
      }
    }
    meterEl.classList.toggle('is-over', !!G.overNow);
    meterArc.setAttribute('stroke', G.overNow ? '#e0524a' : '#6fb27a');
    // つぎの 駅（あかしんごうの ときは しんごう）
    var nb = $('nextBox');
    if (sx != null) {
      var T = tgt(), dist = sx - G.p, X = G.W.X;
      $('nextName').textContent = T.sig ? 'あかしんごう' : G.course.st[G.seg + 1].n;
      nb.classList.toggle('is-sig', !!T.sig);
      var dd = Math.abs(dist);
      var txt = G.phase !== 'run' ? 'とまって いるよ'
        : dist >= 0 ? 'あと ' + (dd >= 100 ? Math.round(dd / 10) * 10 : Math.round(dd)) + ' メートル'
        : Math.round(dd) + ' メートル すぎたよ';
      $('nextDist').textContent = txt;
      var from = G.ti > 0 && G.W.targets[G.ti - 1].x > X[G.seg] ? G.W.targets[G.ti - 1].x : X[G.seg];
      $('nextBar').style.width = (clamp((G.p - from) / (sx - from), 0, 1) * 100).toFixed(1) + '%';
      nb.classList.toggle('is-near', G.near && G.phase === 'run');
      nb.hidden = false;
    } else nb.hidden = true;
    updateRoute();
  }

  // ---------- とまった ----------
  function arrive(dist) {
    var g0 = G, T = tgt();
    G.phase = 'stopping';
    G.v = 0; G.brake = false; G.go = false; G.easyBraking = false;
    var err = Math.abs(dist), J = JUDGE[G.diff].map(function (x) { return G.koe ? x * KOE_WIDE : x; });
    var grade = err <= J[0] ? 'pitta' : err <= J[1] ? 'iine' : 'oshii';
    var shown = Math.round(err * 10) / 10, num = shown < 10 ? shown : Math.round(err);
    var line = T.sig ? 'とまる せん' : 'とまる せん';
    var sub = grade === 'pitta' ? (T.sig ? 'おうだん ほどうの まえで ぴったり！' : 'とまる せんに ぴったり！')
      : dist > 0 ? line + 'の ' + num + ' メートル てまえ'
      : line + 'を ' + num + ' メートル すぎたよ';
    G.ti++;
    hideMsg();
    paintCtl();
    fx(grade);
    SND.quiet();
    G.forced = false; G.stoppedFar = false; G.moved = false; G.overNow = false; G.near = false;
    if (T.sig) {
      G.results.push({ n: 'しんごう', sig: true, grade: grade, pts: SIG_POINT[grade], bonus: 0, err: err });
      showJudge(grade, sub);
      sigWait(g0, T.sig);
      return;
    }
    var bonus = G.diff === 'hard' && !G.overSeg ? 20 : 0;
    G.overSeg = false;
    G.results.push({ n: G.course.st[G.seg + 1].n, grade: grade, pts: POINT[grade], bonus: bonus, err: err });
    showJudge(grade, sub + (bonus ? '（スピードを まもれた ＋20）' : ''));
    dwell(g0);
  }

  function alive(g) { return G === g; }

  // あかしんごう：ひとが わたって、あおに なったら しゅっぱつ
  function sigWait(g, s) {
    wait(1500).then(function () {
      if (!alive(g)) return;
      hideJudge();
      s.walk = 0;
      showMsg('ひとが わたって いるよ。まってね', false, 2600);
      return wait(3200);
    }).then(function () {
      if (!alive(g)) return;
      s.state = 'green';
      fx('sigGreen');
      showMsg(g.diff === 'hard' ? 'あおに なったよ。「すすむ」を おしてね' : 'あおに なったよ。しゅっぱつ！', false, g.diff === 'hard' ? 0 : 2200, g.diff === 'hard' ? 'start' : '');
      g.phase = 'run';
      paintCtl();
      return say('あおに なったよ');
    });
  }

  // 駅で：ドアが ひらく →「〇〇です」→ すこし まって しゅっぱつ（さいごの 駅なら おわり）
  function dwell(g) {
    var last = g.seg + 1 >= g.W.X.length - 1;
    var name = g.course.st[g.seg + 1].n;
    wait(1600).then(function () {
      if (!alive(g)) return;
      hideJudge();
      g.phase = 'dwell';
      fx('air');
      return wait(600);
    }).then(function () {
      if (!alive(g)) return;
      fx(g.bus ? 'busDoor' : 'doorOpen');
      showMsg('ドアが ひらきます', false, 1800);
      return wait(1700);
    }).then(function () {
      if (!alive(g)) return;
      return say(last ? 'しゅうてん、' + name + 'です。おつかれさまでした' : name + 'です');
    }).then(function () {
      if (!alive(g)) return;
      return wait(last ? 800 : 1500);
    }).then(function () {
      if (!alive(g)) return;
      g.seg++;
      if (last) { finish(g); return; }
      depart(g, false);
    });
  }

  // しゅっぱつ：（でんしゃ）発車ベル → ドアが しまる →「つぎは 〇〇」
  //             （バス）ドアが しまる → ウインカー →「つぎは 〇〇」→ ピンポン「つぎ とまります」
  function depart(g, first) {
    g.phase = 'dwell';
    paintCtl();
    var here = g.course.st[g.seg].n, next = g.course.st[g.seg + 1].n;
    var k = g.t.kind;
    var p = first
      ? (showMsg(here + ' から しゅっぱつ！', false, 2600), say(here + 'から しゅっぱつ します')).then(function () { return wait(300); })
      : Promise.resolve();
    if (g.bus) {
      p.then(function () {
        if (!alive(g)) return;
        fx('busDoor');
        showMsg('ドアが しまります', false, 1800);
        return wait(1900);
      }).then(function () {
        if (!alive(g)) return;
        fx('winker');
        showMsg('はっしゃ します', false, 1800);
        return wait(1700);
      }).then(function () {
        if (!alive(g)) return;
        startRun(g);
        return say('つぎは ' + next + 'です');
      }).then(function () {
        return wait(2500);
      }).then(function () {
        // おきゃくさんが ボタンを おした
        if (!alive(g) || g.seg + 1 >= g.W.X.length || g.course.st[g.seg + 1].n !== next || g.phase === 'dwell') return;
        fx('chime');
        if (!g.near && msgEl.hidden) showMsg('つぎ とまります', false, 2600);
        return wait(900).then(function () { if (alive(g)) return say('つぎ とまります'); });
      });
      return;
    }
    p.then(function () {
      if (!alive(g)) return;
      showMsg('しゅっぱつ します', false, 2600);
      if (k === 'tram') fx('chin'); else fx('bell');
      return wait(k === 'tram' ? 900 : 2700);
    }).then(function () {
      if (!alive(g)) return;
      fx('doorClose');
      showMsg('ドアが しまります', false, 1900);
      return wait(2100);
    }).then(function () {
      if (!alive(g)) return;
      if (k === 'sl') fx('poppo');
      else if (k === 'tram') fx('chin');
      startRun(g);
      return say('つぎは ' + next);
    });
  }
  function startRun(g) {
    g.phase = 'run';
    g.nextJoint = g.p + 6;
    if (g.diff === 'hard') showMsg('「すすむ」を おして しゅっぱつ！', false, 0, 'start');
    else hideMsg();
    paintCtl();
  }

  // ---------- おわり ----------
  function finish(g) {
    g.phase = 'end';
    hideMsg();
    paintCtl();
    fx('goal');
    var total = 0;
    $('resultList').innerHTML = g.results.map(function (r) {
      total += r.pts + r.bonus;
      return '<li' + (r.sig ? ' class="is-sig"' : '') + '><span class="rn">' + (r.sig ? '<span class="sig-ico" aria-hidden="true"></span>' : '') + esc(r.n) + '</span>' +
        '<span class="rg g-' + r.grade + '">' + WORD[r.grade] + '</span>' +
        '<span class="rp">' + r.pts + '<span class="bonus">' + (r.bonus ? ' ＋' + r.bonus : '') + '</span></span></li>';
    }).join('');
    var dl = { easy: 'やさしい', normal: 'ふつう', hard: 'むずかしい' }[g.diff] + (g.koe ? '・こえ' : '');
    $('resultCourse').textContent = g.t.name + '　' + RT.courseName(g.course) + '（' + dl + '）';
    stopMic();
    koeMeterEl.hidden = true;
    // きろく（コース・むずかしさ・あそびかた ごと。ゲスト・せんせいは のこらない）
    g.kiroku = null;
    if (window.Kiroku && g.course.no) {
      try { g.kiroku = Kiroku.makeRecord({ g: 'unten', d: g.diff + '-' + (g.koe ? 'koe' : 'yubi'), st: g.course.no, s: total }); } catch (e) { g.kiroku = null; }
    }
    var sendBtn = $('sendBtn');
    sendBtn.hidden = !g.kiroku;
    if (window.Kiroku) Kiroku.showPlace(sendBtn, g.kiroku);
    $('resultTotal').textContent = 'ごうけい ' + total + ' ポイント';
    $('result').hidden = false;
    var pitta = g.results.filter(function (r) { return r.grade === 'pitta'; }).length;
    say('ごうけい ' + total + 'ポイント。' + (pitta ? 'ぴったりが ' + pitta + 'かい あったよ' : 'よく うんてん できたね'));
  }
  $('againBtn').addEventListener('click', function () { fx('press'); hush(); play(); });
  $('sendBtn').addEventListener('click', function () {
    fx('press');
    if (G && G.kiroku && window.Kiroku) Kiroku.showSend(G.kiroku);
  });
  $('toPickBtn').addEventListener('click', function () { fx('press'); quitGame(); });

  window.addEventListener('resize', function () { if (scene && G) scene.resize(); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { SND.quiet(); if (G) { G.brake = false; G.go = false; paintCtl(); } }
    applyBgm();
  });

  // しらべる ため（いまの ゲームの ようす）
  window.__unten = function () { return G; };

  // はじめの がめん
  showStep('kind');
})();
