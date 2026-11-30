// ワンタッチ えんそう（がっき）
// 目が 見えない・見えにくい 子も 楽しめるように、画面の どこを さわっても 曲の つぎの 音が 鳴る。
// ・何本の 指で さわっても 1かいの「さわる」。さわらない 間は 曲は まって いる
// ・ピアノ・もっきんは 指を ふれている 間 音が のび、はなすと しぜんに 消える
// ・「1かいで 1おと」「1かいで 1フレーズ（歌の 1行＝8はく）」を 先生が えらぶ
// ・外付けの スイッチ（スペースキー・エンターキー）でも 鳴る
// ・声で 知らせる（はじめ・さいご・「さわってね」）。読み上げは iPad の 中の 声を つかう
// ・もどるときは 画面の 右上の すみを 3びょう ながおし（えんそうの 画面には ボタンを おかない）
// ・せっていは この iPad の 中（localStorage）にだけ ほぞんする
(function (global) {
  'use strict';

  var STORE_KEY = 'gakki-onetouch-v1';
  var PHRASE_BEATS = 8;          // 1フレーズ＝歌の 1行
  var HOLD_MS = 3000;            // 右上の すみを この 時間 おしつづけると もどる
  var CORNER = 130;              // 右上の すみの 大きさ（px）
  var DEG = [0, 2, 4, 5, 7, 9, 11, 12];

  var cfg = { inst: 'piano', song: 'kirakira', unit: 'note', bpm: 80, accomp: false, remind: 0 };
  (function load() {
    try {
      var d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (!d) return;
      if (typeof d.inst === 'string') cfg.inst = d.inst;
      if (typeof d.song === 'string') cfg.song = d.song;
      if (d.unit === 'note' || d.unit === 'phrase') cfg.unit = d.unit;
      if ([60, 80, 100].indexOf(d.bpm) >= 0) cfg.bpm = d.bpm;
      cfg.accomp = !!d.accomp;
      if ([0, 10, 20, 30].indexOf(d.remind) >= 0) cfg.remind = d.remind;
    } catch (e) {}
  })();
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(cfg)); } catch (e) {} }

  function $(id) { return document.getElementById(id); }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  var api = null;   // gakki.js から：{ INSTS, ART, KEY_COLORS, NOTE_NAMES, inst(id), onBack() }

  // ---------- よみあげ（iPad の 中の 日本語の 声） ----------
  function speak(text) {
    if (!global.speechSynthesis || !global.SpeechSynthesisUtterance) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      u.rate = 0.9;
      u.volume = 1;
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function hush() { try { if (global.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }

  // ---------- じゅんび（先生が えらぶ） ----------
  function songOf(id) {
    for (var i = 0; i < Oto.SONGS.length; i++) if (Oto.SONGS[i].id === id) return Oto.SONGS[i];
    return Oto.SONGS[0];
  }
  function init(a) {
    api = a;
    if (!api.inst(cfg.inst)) cfg.inst = api.INSTS[0].id;
    cfg.song = songOf(cfg.song).id;
    var ib = $('otInsts');
    api.INSTS.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn opt-btn ot-inst';
      b.setAttribute('data-ot-inst', it.id);
      b.style.setProperty('--accent', it.color);
      b.innerHTML = api.ART[it.id] + '<span>' + it.name + '</span>';
      b.addEventListener('click', function () { cfg.inst = it.id; save(); render(); Oto.unlock(); Oto.play(it.id, 0, null, 0.6); });
      ib.appendChild(b);
    });
    var sb = $('otSongs');
    Oto.SONGS.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn opt-btn';
      b.setAttribute('data-ot-song', s.id);
      b.textContent = s.name;
      b.addEventListener('click', function () { cfg.song = s.id; save(); render(); });
      sb.appendChild(b);
    });
    each('[data-ot-unit]', function (b) { b.addEventListener('click', function () { cfg.unit = b.getAttribute('data-ot-unit'); save(); render(); }); });
    each('[data-ot-bpm]', function (b) { b.addEventListener('click', function () { cfg.bpm = Number(b.getAttribute('data-ot-bpm')); save(); render(); }); });
    each('[data-ot-accomp]', function (b) { b.addEventListener('click', function () { cfg.accomp = b.getAttribute('data-ot-accomp') === '1'; save(); render(); }); });
    each('[data-ot-remind]', function (b) { b.addEventListener('click', function () { cfg.remind = Number(b.getAttribute('data-ot-remind')); save(); render(); }); });
    $('otGo').addEventListener('click', start);
    bindPlay();
  }
  function render() {
    each('[data-ot-inst]', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ot-inst') === cfg.inst)); });
    each('[data-ot-song]', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ot-song') === cfg.song)); });
    each('[data-ot-unit]', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ot-unit') === cfg.unit)); });
    each('[data-ot-bpm]', function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-ot-bpm')) === cfg.bpm)); });
    each('[data-ot-accomp]', function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-ot-accomp') === '1') === cfg.accomp)); });
    each('[data-ot-remind]', function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-ot-remind')) === cfg.remind)); });
    $('otBpmSec').hidden = cfg.unit !== 'phrase';
  }

  // ---------- えんそう ----------
  var P = { on: false, song: null, it: null, idx: 0, phrase: 0, phrases: 0, ended: false, busy: false, held: null,
            lastNote: false, pointers: {}, nPointers: 0, keyDown: false, active: false, lastAct: 0, timers: [], remindIv: 0,
            corner: null, finTimer: 0 };

  function later(fn, ms) { var id = setTimeout(fn, ms); P.timers.push(id); return id; }
  function clearTimers() { P.timers.forEach(clearTimeout); P.timers = []; clearTimeout(P.finTimer); }

  function rootAt(beat) {
    var b = P.song.bassNotes[Math.floor(beat / 2)];
    return b ? b.root : 'ド';
  }
  // i 番目の 音を ms に 鳴らす（のばす 音は release で 消す）
  function sound(i, ms) {
    var n = P.song.notes[i], it = P.it, parts = [];
    if (it.keys) {
      var base = it.id === 'piano' ? 261.63 : 523.25;
      var f = base * Math.pow(2, DEG[n.deg] / 12);
      parts.push(Oto.hold(it.id === 'piano' ? 'piano' : 'mokkin', f, ms, it.id === 'piano' ? 0.42 : 0.45));
    } else {
      // 音の 高さが ない がっき：その がっきの 音と、メロディを やさしく 小さく
      var s = it.id === 'taiko' ? ((n.beat % 1 === 0 && Math.floor(n.beat) % 2 === 0) ? 0 : 1) : 0;
      Oto.play(it.id, s, ms);
      parts.push(Oto.hold('soft', n.freq, ms, 0.12));
    }
    if (cfg.accomp) parts.push(Oto.holdChord(rootAt(n.beat), ms));
    var nameShow = function () { show(api.NOTE_NAMES[n.deg] || '♪', api.KEY_COLORS[n.deg] || '#fff'); };
    if (ms == null || ms - performance.now() < 20) nameShow(); else later(nameShow, ms - performance.now());
    return { release: function (rms) { parts.forEach(function (p) { p.release(rms); }); } };
  }

  // 画面いっぱいの 大きな 字
  function show(text, color, cls) {
    var el = $('otName');
    el.textContent = text;
    el.style.color = color;
    if (!cls && text.length >= 2) cls = 'is-two';   // ファ など 2もじは すこし 小さく（はみ出さないように）
    el.className = 'ot-name' + (cls ? ' ' + cls : '');
    void el.offsetWidth;
    el.classList.add('pop');
  }
  function renderDots() {
    var total = cfg.unit === 'phrase' ? P.phrases : P.song.notes.length;
    var done = cfg.unit === 'phrase' ? P.phrase : P.idx;
    $('otProg').style.width = (total ? done / total * 100 : 0).toFixed(1) + '%';
  }

  function start() {
    var it = api.inst(cfg.inst);
    if (!it) return;
    Oto.unlock();
    P.it = it;
    P.song = songOf(cfg.song);
    P.phrases = Math.ceil(P.song.beats / PHRASE_BEATS);
    reset();
    P.on = true;
    try { if (document.activeElement) document.activeElement.blur(); } catch (e) {}
    $('otPlay').hidden = false;
    document.body.classList.add('is-onetouch');
    show('♪', '#ffd43b', 'is-wait');
    $('otSub').textContent = it.name + '・' + P.song.name;
    keepAwake(true);
    speak(P.song.name + 'を ひくよ。どこでも さわってね');
    P.lastAct = performance.now() + 3000;   // はじめの 声の あいだは「さわってね」を いわない
    clearInterval(P.remindIv);
    P.remindIv = setInterval(remindCheck, 500);
  }
  function reset() {
    clearTimers();
    if (P.held) { P.held.release(); P.held = null; }
    P.idx = 0; P.phrase = 0; P.ended = false; P.busy = false; P.lastNote = false;
    renderDots();
  }
  function stop() {
    reset();
    P.on = false;
    P.pointers = {}; P.nPointers = 0; P.keyDown = false; P.active = false;
    clearInterval(P.remindIv);
    cornerCancel();
    hush();
    keepAwake(false);
    $('otPlay').hidden = true;
    document.body.classList.remove('is-onetouch');
  }

  // さわった（指 または スイッチ）
  function press() {
    P.lastAct = performance.now();
    hush();
    if (P.busy) return;   // 1フレーズを 流している あいだは まつ
    if (P.ended) reset(); // おわったあとに さわると、さいしょから もういちど
    clearTimeout(P.finTimer);
    if (cfg.unit === 'phrase') { playPhrase(); return; }
    if (P.idx >= P.song.notes.length) return;
    if (P.held) P.held.release();
    P.held = sound(P.idx, null);
    P.idx++;
    renderDots();
    if (P.idx >= P.song.notes.length) {
      P.lastNote = true;
      // はなさない ままでも、すこし したら おわりに する
      P.finTimer = later(finish, 3000);
    }
  }
  // はなした
  function lift() {
    P.lastAct = performance.now();
    if (P.held) { P.held.release(); P.held = null; }
    if (P.lastNote && !P.ended) {
      clearTimeout(P.finTimer);
      P.finTimer = later(finish, 700);
    }
  }

  // 1フレーズ（歌の 1行）を 正しい リズムで 流す
  function playPhrase() {
    var from = P.phrase * PHRASE_BEATS, to = from + PHRASE_BEATS;
    var spb = 60000 / cfg.bpm, t0 = performance.now() + 40, end = t0;
    var any = false;
    P.song.notes.forEach(function (n, i) {
      if (n.beat < from || n.beat >= to) return;
      any = true;
      var t = t0 + (n.beat - from) * spb;
      var h = sound(i, t);
      var off = t + n.len * spb * 0.92;
      h.release(off);
      end = Math.max(end, t + n.len * spb);
    });
    P.phrase++;
    renderDots();
    if (!any) { if (P.phrase >= P.phrases) finish(); return; }
    P.busy = true;
    later(function () {
      P.busy = false;
      P.lastAct = performance.now();
      if (P.phrase >= P.phrases) finish();
    }, end - performance.now() + 150);
  }

  function finish() {
    if (P.ended) return;
    P.ended = true;
    P.lastNote = false;
    P.lastAct = performance.now() + 4000;
    Oto.applause();
    show('できた！', '#ffd43b', 'is-done');
    later(function () { speak('さいごまで ひけたね'); }, 900);
  }

  // しばらく さわらないときに「さわってね」
  function remindCheck() {
    if (!P.on || !cfg.remind || P.busy || P.active) return;
    var now = performance.now();
    if (now - P.lastAct >= cfg.remind * 1000) {
      P.lastAct = now;
      speak('さわってね');
    }
  }

  // 指・スイッチを まとめて「さわっている／いない」に する
  function setActive(on) {
    if (on === P.active) return;
    P.active = on;
    if (on) press(); else lift();
  }

  // ---------- 右上の すみを 3びょう ながおしで もどる ----------
  function cornerStart(id) {
    cornerCancel();
    var t0 = performance.now(), ring = $('otRing'), box = $('otCorner');
    P.corner = { id: id, raf: 0 };
    (function step() {
      var a = Math.min(1, (performance.now() - t0) / HOLD_MS);
      box.classList.toggle('is-on', a > 0.1);   // ちょっと ふれた だけでは 見せない
      ring.style.strokeDashoffset = String(1 - a);
      if (a >= 1) {
        cornerCancel();
        stop();
        if (api.onBack) api.onBack();
        return;
      }
      if (P.corner) P.corner.raf = requestAnimationFrame(step);
    })();
  }
  function cornerCancel() {
    if (P.corner) cancelAnimationFrame(P.corner.raf);
    P.corner = null;
    var box = $('otCorner');
    if (box) box.classList.remove('is-on');
    var ring = $('otRing');
    if (ring) ring.style.strokeDashoffset = '1';
  }

  function bindPlay() {
    var el = $('otPlay');
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (!P.on) return;
      if (!P.pointers[e.pointerId]) { P.pointers[e.pointerId] = true; P.nPointers++; }
      if (e.clientX >= window.innerWidth - CORNER && e.clientY <= CORNER) cornerStart(e.pointerId);
      setActive(true);
    });
    function up(e) {
      if (!P.pointers[e.pointerId]) return;
      delete P.pointers[e.pointerId];
      P.nPointers = Math.max(0, P.nPointers - 1);
      if (P.corner && P.corner.id === e.pointerId) cornerCancel();
      if (P.nPointers === 0 && !P.keyDown) setActive(false);
    }
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    // スイッチ（スペースキー・エンターキー）
    function isSwitch(e) { return e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter' || e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter'; }
    window.addEventListener('keydown', function (e) {
      if (!P.on || !isSwitch(e)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat || P.keyDown) return;
      P.keyDown = true;
      setActive(true);
    }, true);
    window.addEventListener('keyup', function (e) {
      if (!P.on || !isSwitch(e)) return;
      e.preventDefault();
      e.stopPropagation();
      P.keyDown = false;
      if (P.nPointers === 0) setActive(false);
    }, true);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible' && P.on) {
        // ほかの アプリに うつったら、のびている 音を 止める
        P.pointers = {}; P.nPointers = 0; P.keyDown = false; setActive(false);
      } else if (P.on && wantWake) keepAwake(true);
    });
  }

  // 画面が 暗く ならないように（対応している iPad だけ）
  var wake = null, wantWake = false;
  function keepAwake(on) {
    wantWake = on;
    try {
      if (on && !wake && navigator.wakeLock) {
        navigator.wakeLock.request('screen').then(function (w) {
          if (!wantWake) { w.release(); return; }
          wake = w;
          w.addEventListener('release', function () { wake = null; });
        }).catch(function () {});
      } else if (!on && wake) { wake.release(); wake = null; }
    } catch (e) {}
  }

  global.OneTouch = {
    init: init,
    render: render,
    isPlaying: function () { return P.on; },
    stop: stop
  };
})(window);
