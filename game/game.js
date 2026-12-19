// ぴよぴよ ラン
// ひよこが 右へ はしる。タップで ジャンプして、しょうがいぶつを とびこえ、おうちを めざす。
// 絵も 音も ぜんぶ このファイルの中で 作る（画像・音の ファイルは つかわない）。
(function () {
  'use strict';

  // ---------- 大きさ・はやさ（画面の 高さを 600 として かく） ----------
  var VH = 600;
  var GROUND = 470;          // じめんの 高さ
  var RUN = 300;             // はしる はやさ（1びょうに すすむ はば。ステージ1・ふつう）
  var GRAV = 2200;
  var JUMP_V = 865;          // ジャンプの いきおい（足の たかさ 約170）
  var AIR_JUMP_V = 780;      // はねの 2かいめ ジャンプ
  var AIR_TIME = 2 * JUMP_V / GRAV;   // ジャンプして ついちするまでの 時間（約0.79びょう）
  var STAGE_TIME = 55;       // 1ステージの 時間（ふつうで 約55びょう）
  var FEATHER_TIME = 10;
  var STAR_TIME = 8;
  var STAGE_MAX = 10;         // 1〜5：ワールド1（1-1〜1-5）・6〜10：ワールド2（2-1〜2-5）
  var WORLD_SIZE = 5;
  var LIFE_MAX = 3;          // むずかしい の ハート
  var STEP = 1 / 120;        // うごきの 計算は 1/120びょう ずつ

  // ひくい 石・池（はばは ステージで かわる）・たかい 切り株
  var KINDS = {
    stone:  { w: 48, h: 30, inset: 7 },
    stump:  { w: 54, h: 56, inset: 6 },
    puddle: { w: 64, h: 4, inset: 14 },
    cow:    { w: 92, h: 58, inset: 12 },   // うし（ワールド2。ゆっくり 行ったり 来たり する）
    rrock:  { w: 56, h: 34, inset: 8 }     // 川の 岩（2-4。いかだで くだる ところ）
  };

  // ステージが すすむほど：はやさ 約10％アップ・しょうがいぶつが ふえて 間かくが せまく・
  // 種類が ふえる（1 石だけ → 2 池 → 3 切り株 → 4 2つ つづけて → 5 ぜんぶ）・池が ひろく・はね と ほしが へる
  var STAGES = [
    { name: 'もりの なか',  count: 12, kinds: { stone: 1 },                        pairs: 0,    puddleW: 0,  feather: 2, star: 2 },
    { name: 'くさはら',     count: 16, kinds: { stone: 1, puddle: 1 },             pairs: 0,    puddleW: 64, feather: 2, star: 1 },
    { name: 'かわべ',       count: 20, kinds: { stone: 1, puddle: 1, stump: 1.2 }, pairs: 0,    puddleW: 74, feather: 1, star: 1 },
    { name: 'ゆうがた',     count: 25, kinds: { stone: 1, puddle: 1, stump: 1 },   pairs: 0.25, puddleW: 84, feather: 1, star: 1 },
    { name: 'ゴールの まえ', count: 30, kinds: { stone: 1, puddle: 1, stump: 1.2 }, pairs: 0.4,  puddleW: 94, feather: 1, star: 0 },
    // ワールド2：おなじ むずかしさの ワールド1 より すこし むずかしい（speed：はしる はやさ。1-1 を 1）
    //   fruit：どんぐりの かわりに とる もの（2-1 は いちご）
    { name: 'いちごばたけ',     count: 24, kinds: { stone: 1, puddle: 0.8, stump: 1 },         pairs: 0.25, puddleW: 84, feather: 1, star: 1, speed: 1.38, fruit: 'ichigo' },
    { name: 'うしの ぼくじょう', count: 22, kinds: { stone: 0.7, puddle: 0.8, stump: 0.5, cow: 1.5 }, pairs: 0.2, puddleW: 86, feather: 1, star: 1, speed: 1.42 },
    { name: 'すぎなみき',       count: 28, kinds: { stone: 1, puddle: 1, stump: 1.2 },         pairs: 0.3,  puddleW: 90, feather: 1, star: 1, speed: 1.46 },
    //   river：とちゅうから いかだで 川を くだる（ながれが だんだん はやく なる）。early：しかけ（ばね・くも・かぜ）は 前の ほうだけ
    //   tunnel：とちゅうから くらい トンネル（ほたるが みちと しょうがいぶつを てらす）。night：ゆうがた → よる。fireworks：ゴールで はなび
    { name: 'いかだくだり',     count: 24, kinds: { stone: 1, puddle: 0.6, stump: 0.8 },       pairs: 0.2,  puddleW: 86, feather: 1, star: 1, speed: 1.42, river: true, early: 0.38 },
    { name: 'ほたるの トンネル', count: 30, kinds: { stone: 1, puddle: 1, stump: 1.2 },         pairs: 0.3,  puddleW: 92, feather: 1, star: 1, speed: 1.48, tunnel: true, night: true, fireworks: true, early: 0.5 }
  ];
  function stageLabel(n) { return Math.ceil(n / WORLD_SIZE) + '-' + ((n - 1) % WORLD_SIZE + 1); }   // 7 → 「2-2」
  function isReady(n) { return !!STAGES[n - 1] && !STAGES[n - 1].soon; }

  // ---------- ギミック（ワールド1 は「ふつう」「むずかしい」の ときだけ。やさしい は いままでの まま） ----------
  //   spring：ばねの はっぱ（のると たかく はねる）／lily：はすの はっぱ が うかぶ いけ（はっぱを わたる）
  //   big：おおきな どんぐり（どんぐり 5こぶん）／maigo：まいごの ひよこ（さわると うしろに ついてくる）
  //   cloud：うごく くも（のれる。ゆっくり 上下する）／wind：おいかぜ・むかいかぜ の ところ
  //   ワールド2 は やさしい でも すこし でる
  var GIMMICKS = {
    normal: [
      { spring: 0, lily: 0, big: 1, maigo: 2 },
      { spring: 2, lily: 1, big: 1, maigo: 2 },
      { spring: 2, lily: 2, big: 1, maigo: 3 },
      { spring: 3, lily: 2, big: 2, maigo: 3 },
      { spring: 3, lily: 3, big: 2, maigo: 4 },
      { spring: 5, lily: 1, big: 2, maigo: 3 },             // 2-1 いちごばたけ：ばねが たくさん
      { spring: 2, lily: 1, big: 2, maigo: 3, cloud: 4 },   // 2-2 うしの ぼくじょう：うごく くも
      { spring: 2, lily: 2, big: 2, maigo: 4, wind: 4 },    // 2-3 すぎなみき：かぜ
      { spring: 2, lily: 0, big: 3, maigo: 3 },             // 2-4 いかだくだり：川の 岩
      { spring: 2, lily: 1, big: 3, maigo: 4, cloud: 2, wind: 2 }   // 2-5 ほたるの トンネル：ぜんぶ
    ],
    easy: [
      null, null, null, null, null,
      { spring: 3, lily: 0, big: 1, maigo: 2 },
      { spring: 1, lily: 0, big: 1, maigo: 2, cloud: 3 },
      { spring: 1, lily: 0, big: 1, maigo: 2, wind: 3 },
      { spring: 1, lily: 0, big: 1, maigo: 2 },
      { spring: 1, lily: 0, big: 2, maigo: 2, cloud: 1, wind: 1 }
    ]
  };
  var CLOUD_W = 180;                      // うごく くもの はば
  var CLOUD_Y = GROUND - 128;             // うごく くもの 上の 高さ（ふつうの ジャンプで のれる）
  var WIND_OI = 1.35, WIND_MUKAI = 0.72;  // おいかぜ で はやく・むかいかぜ で おそく
  var RIVER_FAST = 1.28;                  // 川の ながれ：さいごは これだけ はやく なる
  var RAFT_W = 130;                       // いかだの はば
  var SPRING_V = 1200;                    // ばねで はねる いきおい（ふつうの ジャンプは 865。たかさ 約330）
  var SPRING_AIR = 2 * SPRING_V / GRAV;   // ばねで はねてから ついちするまで（約1.1びょう）
  var SPRING_W = 66;
  var BIG_VALUE = 5;                      // おおきな どんぐりは どんぐり 5こぶん
  var MAIGO_GAP = 40;                     // ついてくる ひよこの あいだ

  // むずかしさ（どれでも ステージが すすむほど むずかしく なる しくみは 同じ）
  //   ts：時間の すすみかた（やさしい は ぜんぶ ゆっくり）・speed：はしる はやさ・count：しょうがいぶつの かず
  //   help：同じ しょうがいぶつに 3かい つづけて ぶつかったら「いま！」と おしえる
  var DIFFS = {
    easy:   { label: 'やさしい',   ts: 0.75, speed: 1,   count: 0.75, life: false, help: true },
    normal: { label: 'ふつう',     ts: 1,    speed: 1,   count: 1,    life: false, help: true },
    hard:   { label: 'むずかしい', ts: 1,    speed: 1.1, count: 1.2,  life: true,  help: false }
  };

  // こえで あそぶ：ジャンプしたあと、つぎの 声に 反応しない 時間（ミリびょう。せっていで かえられる）
  var KOE_COOLS = [300, 400, 600, 800, 1000];

  // ステージごとの 色（目に やさしい おちついた色）。けしきは 1 もり・2 くさはら・3 かわべ・4 ゆうがた・5 ゴールの まえ
  // （へいめん（2D）の とき。たいけい（3D）の けしきは run3d.js）
  var THEMES = [
    { sky: ['#d9e8e0', '#f1efe1'], sun: '#f4e6b0', far: '#bcd3bd', near: '#9fc0a0', grass: '#93b985', grassDark: '#7aa16d', dirt: '#e0cfae', dirtDot: '#cfba93', deco: 'tree' },
    { sky: ['#e3ebf0', '#f7efe4'], sun: '#f8e3a3', far: '#d6e2c8', near: '#bdd5ad', grass: '#a6c690', grassDark: '#8db37a', dirt: '#e8d8ba', dirtDot: '#dac6a2', deco: 'flower' },
    { sky: ['#d7e7f1', '#eef1ea'], sun: '#f8e3a3', far: '#c8dccb', near: '#b2cfb0', grass: '#9cc08d', grassDark: '#84a977', dirt: '#e4d5b7', dirtDot: '#d5c19c', deco: 'river' },
    { sky: ['#f0d9c6', '#f6ebd8'], sun: '#f2c48d', far: '#d9cdb5', near: '#c3c39c', grass: '#a9bd86', grassDark: '#90a571', dirt: '#e6d2b2', dirtDot: '#d6be98', deco: 'tree', eve: true },
    { sky: ['#d3e8f3', '#f8f0dc'], sun: '#f8e3a3', far: '#cfe0c4', near: '#b9d4a8', grass: '#a3c98c', grassDark: '#89b277', dirt: '#ead9b9', dirtDot: '#dbc7a1', deco: 'flag' },
    // ワールド2：2-1 いちごばたけ（ビニールハウスと いちごの うね）・2-2 うしの ぼくじょう（なすの 高原）・2-3 すぎなみき（にっこう）
    { sky: ['#f1ddd6', '#f9f1e6'], sun: '#f8e3a3', far: '#d3dfc5', near: '#bdd3a9', grass: '#a3c48c', grassDark: '#89ad76', dirt: '#dcbc9a', dirtDot: '#caa886', deco: 'ichigo' },
    { sky: ['#bcdcf0', '#f1f3e3'], sun: '#f8e8b0', far: '#c6dabd', near: '#b3d39b', grass: '#a6cc88', grassDark: '#8cb672', dirt: '#e6d6b4', dirtDot: '#d6c29c', deco: 'bokujo' },
    { sky: ['#cddbd0', '#ecefe2'], sun: '#f1e6bd', far: '#adc3b0', near: '#93b298', grass: '#8fb184', grassDark: '#769b6c', dirt: '#d8cbb0', dirtDot: '#c6b693', deco: 'sugi' },
    // 2-4 いかだくだり（きぬがわの ような けいこく）・2-5 ほたるの トンネル（ゆうがた → よる）
    { sky: ['#c9e0ec', '#eef2ea'], sun: '#f8e8b0', far: '#b5c8bc', near: '#a0bda3', grass: '#97bc87', grassDark: '#7fa572', dirt: '#d9cdb3', dirtDot: '#c7b996', deco: 'gorge' },
    { sky: ['#e3b4a3', '#f4d8bd'], night: ['#1d2444', '#3a3d60'], sun: '#f2c48d', far: '#9fa596', near: '#869a82', grass: '#87a37a', grassDark: '#6f8b65', dirt: '#cdbb9c', dirtDot: '#b9a684', deco: 'hotaru', eve: true }
  ];

  var INK = '#3d3a35';
  var FONT = '"Hiragino Maru Gothic ProN", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", system-ui, sans-serif';

  // ---------- きろく（この iPad の中だけに ほぞん） ----------
  var STORE_KEY = 'piyorun-v1';
  var canSave = true;
  // sound：おと ぜんぶ／bgm：ゆびで あそぶ ときの おんがく／bgmVol・seVol：おんがく と こうかおんの 大きさ（1〜5）
  // view：がめんの みえかた（3d たいけい／2d へいめん）／q：3D の ひょうじ（kirei きれい／futsu ふつう／karui かるい）
  var rec = { cleared: {}, best: {}, openAll: false, diff: 'normal', sound: true, input: 'yubi', koeCool: 400, bgm: true, bgmVol: 3, seVol: 4, view: '3d', q: 'futsu' };
  function vol5(v, def) { v = Number(v); return v >= 1 && v <= 5 ? Math.round(v) : def; }

  (function load() {
    var raw = null;
    try { raw = kyozaiStore.getItem(STORE_KEY); } catch (e) { canSave = false; }
    if (!raw) return;
    try {
      var d = JSON.parse(raw);
      for (var i = 1; i <= STAGE_MAX; i++) {
        if (d.cleared && d.cleared[i]) rec.cleared[i] = true;
        var b = d.best && Number(d.best[i]);
        if (b >= 0 && b < 10000) rec.best[i] = Math.floor(b);
      }
      rec.openAll = !!d.openAll;
      // まえの 版の「ゆっくり」は「やさしい」に する
      rec.diff = DIFFS[d.diff] ? d.diff : (d.speed === 'slow' ? 'easy' : 'normal');
      rec.sound = d.sound !== false;
      rec.input = d.input === 'koe' ? 'koe' : 'yubi';
      rec.koeCool = KOE_COOLS.indexOf(Number(d.koeCool)) >= 0 ? Number(d.koeCool) : 400;
      rec.bgm = d.bgm !== false;
      rec.bgmVol = vol5(d.bgmVol, 3);
      rec.seVol = vol5(d.seVol, 4);
      rec.view = d.view === '2d' ? '2d' : '3d';
      rec.q = ['kirei', 'futsu', 'karui'].indexOf(d.q) >= 0 ? d.q : 'futsu';
    } catch (e) {}
  })();

  function save() {
    if (!canSave) return;
    try { kyozaiStore.setItem(STORE_KEY, JSON.stringify(rec)); } catch (e) { canSave = false; }
  }

  // ワールド2 は 1-5 を（どの むずかしさでも）クリアすると ひらく
  function isOpen(n) { return n === 1 || rec.openAll || !!rec.cleared[n - 1]; }

  // ---------- 音（音の ファイルは つかわず、その場で 作る。音量は ひかえめ） ----------
  var AC = window.AudioContext || window.webkitAudioContext;
  var actx = null;
  var master = null;
  var seOut = null;     // こうかおん
  var bgmOut = null;    // おんがく（BGM）
  var bgm = null;       // bgm.js の 演奏
  // 大きさ 1〜5 の 音量
  var SE_GAINS = [0.3, 0.5, 0.75, 1, 1.3];
  var BGM_GAINS = [0.08, 0.14, 0.22, 0.32, 0.45];   // こうかおんより ひかえめ

  function audio() {
    if (!AC) return null;
    try {
      if (!actx) {
        actx = new AC();
        master = actx.createGain();
        master.gain.value = 0.55;
        master.connect(actx.destination);
        seOut = actx.createGain();
        seOut.connect(master);
        bgmOut = actx.createGain();
        bgmOut.connect(master);
        applyVolumes();
        if (window.PiyoBgm) {
          bgm = PiyoBgm.create({
            ctx: actx,
            dest: bgmOut,
            extra: function () { return !!(S && S.star > 0 && !S.hit && !S.goal); }
          });
        }
      }
      if (actx.state !== 'running' && actx.resume) actx.resume();
    } catch (e) { return null; }
    return actx;
  }

  function applyVolumes() {
    if (!actx) return;
    seOut.gain.value = SE_GAINS[rec.seVol - 1];
    bgmOut.gain.value = BGM_GAINS[rec.bgmVol - 1];
  }

  // iPad では、タップした ときに 音の じゅんびを しておかないと、あとで 鳴らせない
  function unlockAudio() {
    unlockSpeech();
    var c = audio();
    if (!c) return;
    try {
      var src = c.createBufferSource();
      src.buffer = c.createBuffer(1, 1, 22050);
      src.connect(c.destination);
      src.start(0);
    } catch (e) {}
  }

  // 音を 1つ（f0 から f1 へ なめらかに 高さを かえる）
  function tone(at, type, f0, f1, dur, vol) {
    var c = actx;
    var t = c.currentTime + 0.01 + at;
    var osc = c.createOscillator();
    var g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(seOut);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  // ignoreMs：こえで あそぶ ときに、この 音を マイクが ひろって ジャンプ しないように する 時間
  function sound(fn, ignoreMs) {
    if (!rec.sound || !audio()) return;
    if (ignoreMs && koe && koe.isRunning()) koe.ignoreFor(ignoreMs);
    try { fn(); } catch (e) {}
  }

  function sJump() { sound(function () { tone(0, 'sine', 520, 880, 0.16, 0.09); }, 200); }
  function sAirJump() { sound(function () { tone(0, 'sine', 700, 1180, 0.16, 0.08); }, 200); }
  var lastAcornSnd = 0;
  function sAcorn() {
    var now = performance.now();
    if (now - lastAcornSnd < 45) return;
    lastAcornSnd = now;
    // こえで あそぶ ときは、マイクが ひろわないように もっと 小さく
    var v = rec.input === 'koe' ? 0.6 : 1;
    sound(function () {
      tone(0, 'sine', 1568, 1568, 0.16, 0.055 * v);
      tone(0.05, 'sine', 2093, 2093, 0.18, 0.04 * v);
    });
  }
  function sPower() {
    sound(function () {
      [784, 988, 1175, 1568].forEach(function (f, i) { tone(i * 0.07, 'triangle', f, f, 0.22, 0.06); });
    }, 450);
  }
  // ばねの はっぱ：「びよーん」と のびる 音
  function sSpring() {
    sound(function () {
      tone(0, 'sine', 260, 820, 0.28, 0.08);
      tone(0.06, 'triangle', 390, 1180, 0.22, 0.035);
      tone(0.24, 'sine', 820, 700, 0.12, 0.03);
    }, 400);
  }
  // おおきな どんぐり：キラキラと のぼる 音
  function sBig() {
    sound(function () {
      [1047, 1319, 1568, 2093, 2637].forEach(function (f, i) { tone(i * 0.06, 'sine', f, f, 0.25, 0.05); });
    }, 500);
  }
  // まいごの ひよこ：「ぴよぴよ」
  function sMaigo() {
    sound(function () {
      tone(0, 'sine', 1500, 1900, 0.09, 0.05);
      tone(0.13, 'sine', 1550, 2000, 0.09, 0.05);
    }, 350);
  }
  // うごく くもに のった：「ふわっ」
  function sCloud() {
    sound(function () {
      tone(0, 'sine', 440, 660, 0.2, 0.05);
      tone(0.05, 'sine', 880, 990, 0.25, 0.025);
    }, 300);
  }
  // かぜ：「ひゅーっ」（ノイズ）。おいかぜ は 高く のぼる・むかいかぜ は さがる
  var windBuf = null;
  function sWind(oi) {
    sound(function () {
      var c = actx;
      if (!windBuf) {
        windBuf = c.createBuffer(1, Math.round(c.sampleRate * 1.2), c.sampleRate);
        var d = windBuf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      var t = c.currentTime + 0.01;
      var src = c.createBufferSource();
      src.buffer = windBuf;
      var bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2.5;
      bp.frequency.setValueAtTime(oi ? 500 : 1400, t);
      bp.frequency.exponentialRampToValueAtTime(oi ? 1600 : 450, t + 1.0);
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      src.connect(bp); bp.connect(g); g.connect(seOut);
      src.start(t);
      src.stop(t + 1.2);
    }, 1100);
  }
  // 川：「ざぶん」（ノイズを ひくい 音に して さげる）
  function sSplash(v) {
    sound(function () {
      var c = actx;
      if (!windBuf) {
        windBuf = c.createBuffer(1, Math.round(c.sampleRate * 1.2), c.sampleRate);
        var d = windBuf.getChannelData(0);
        for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      var t = c.currentTime + 0.01;
      var src = c.createBufferSource();
      src.buffer = windBuf;
      var lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1800, t);
      lp.frequency.exponentialRampToValueAtTime(300, t + 0.5);
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14 * v, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      src.connect(lp); lp.connect(g); g.connect(seOut);
      src.start(t);
      src.stop(t + 0.6);
      tone(0.02, 'sine', 300, 140, 0.18, 0.04 * v);
    }, 500);
  }
  // ほたる：ちいさな キラキラ
  function sHotaru(v) {
    v = v || 1;
    sound(function () {
      [2093, 2637, 3136].forEach(function (f, i) { tone(i * 0.09, 'sine', f, f, 0.3, 0.025 * v); });
    }, 400);
  }
  // はなび：「ぽん」と ひらく やさしい 音（大きな 音に しない）
  function sFirework() {
    sound(function () {
      tone(0, 'sine', 180, 90, 0.25, 0.07);
      [1568, 1976, 2349].forEach(function (f, i) { tone(0.12 + i * 0.05, 'triangle', f, f * 0.98, 0.25, 0.018); });
    }, 600);
  }
  // いちご：あまい 2つの 音
  function sBerry() {
    var now = performance.now();
    if (now - lastAcornSnd < 45) return;
    lastAcornSnd = now;
    var v = rec.input === 'koe' ? 0.6 : 1;
    sound(function () {
      tone(0, 'triangle', 1319, 1319, 0.14, 0.05 * v);
      tone(0.06, 'sine', 1760, 1760, 0.18, 0.04 * v);
    });
  }
  // ぶつかった とき：こわくない「ぽよん」
  function sBump() {
    sound(function () {
      tone(0, 'sine', 330, 250, 0.18, 0.08);
      tone(0.14, 'sine', 300, 380, 0.18, 0.06);
    }, 400);
  }
  function sGoal() {
    sound(function () {
      [[0, 523], [0.18, 659], [0.36, 784], [0.6, 1047]].forEach(function (n) {
        tone(n[0], 'sine', n[1], n[1], 1.1, 0.1);
        tone(n[0], 'sine', n[1] * 2, n[1] * 2, 0.5, 0.015);
      });
    }, 1500);
  }
  // おしまい：ゆっくり さがる やさしい 音
  function sOver() {
    sound(function () {
      [[0, 659], [0.25, 587], [0.5, 523]].forEach(function (n) { tone(n[0], 'sine', n[1], n[1], 0.7, 0.08); });
    }, 1200);
  }

  // ---------- 読み上げ（「いま！」。iPad の中の 声を つかう） ----------
  var synth = window.speechSynthesis || null;
  var jaVoice = null;
  var speechReady = false;
  function pickVoice() {
    if (!synth) return;
    var ja = (synth.getVoices() || []).filter(function (v) { return /^ja(-|_|$)/i.test(v.lang); });
    // 端末内の 音声（オフラインで つかえる）を 優先
    jaVoice = ja.filter(function (v) { return v.localService; })[0] || ja[0] || null;
  }
  if (synth) {
    pickVoice();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', pickVoice);
    else synth.onvoiceschanged = pickVoice;
  }
  function makeUtter(text, volume) {
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    if (jaVoice) u.voice = jaVoice;
    u.rate = 1.15;
    u.volume = volume;
    return u;
  }
  // iPad では、さいしょの 読み上げを タップの 中で しておく
  function unlockSpeech() {
    if (speechReady || !synth || !window.SpeechSynthesisUtterance) return;
    speechReady = true;
    try { synth.speak(makeUtter(' ', 0)); } catch (e) {}
  }
  function say(text) {
    if (!rec.sound || !synth || !window.SpeechSynthesisUtterance) return;
    try {
      synth.cancel();
      synth.speak(makeUtter(text, Math.min(1, SE_GAINS[rec.seVol - 1])));
    } catch (e) {}
  }

  // ---------- おんがく（BGM。曲は bgm.js） ----------
  // こえで あそぶ ときは、おんがくを マイクが ひろって ジャンプ しないように、ページを ひらくたびに オフから はじめる
  // （おんがくボタンで オンに できる。オンに しても ページを とじると また オフに もどる）
  var koeBgm = false;
  function bgmOn() { return rec.input === 'koe' ? koeBgm : rec.bgm; }
  function bgmWanted() {
    return rec.sound && bgmOn() && mode === 'play' && !!S && !paused && !S.goal && !S.over &&
      document.visibilityState !== 'hidden';
  }
  // いまの ようすに あわせて 鳴らす・止める
  function syncBgm() {
    if (bgmWanted()) {
      if (audio() && bgm) bgm.play(S.n - 1);
    } else if (bgm) {
      bgm.stop();
    }
  }

  // ---------- べんりな もの ----------
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- ステージを つくる（いつも 同じ ならび） ----------
  function pick(r, kinds) {
    var total = 0, k;
    for (k in kinds) total += kinds[k];
    var x = r() * total;
    for (k in kinds) { x -= kinds[k]; if (x < 0) return k; }
    return 'stone';
  }

  function buildStage(n, diffKey) {
    var def = STAGES[n - 1];
    var diff = DIFFS[diffKey] || DIFFS.normal;
    var gm = (diffKey === 'easy' ? GIMMICKS.easy : GIMMICKS.normal)[n - 1] || null;   // ワールド1 の やさしい は ギミックなし（いままでと 同じ コース）
    var r = rng(n * 1013 + 7);
    var r2 = rng(n * 7919 + 3);   // ギミック用（やさしい の コースが かわらない ように べつの ならび）
    var v = RUN * (def.speed || Math.pow(1.1, n - 1)) * diff.speed;    // ステージごとに 約10％ はやく
    var len = Math.round(200 + v * STAGE_TIME);
    var count = Math.max(6, Math.round(def.count * diff.count));
    var obs = [];
    var items = [];
    var springs = [];
    var ponds = [];
    var clouds = [];
    var winds = [];
    var i, j;

    function makeOb(kind) {
      var k = KINDS[kind];
      var o = { kind: kind, x: 0, w: kind === 'puddle' ? def.puddleW : k.w, h: k.h, help: false, auto: false, said: false, sparkled: false };
      if (kind === 'cow') { o.amp = 30; o.ph = r() * 6.28; o.face = 1; }
      return o;
    }

    // しょうがいぶつの まとまり（1つ、または ステージ4から 2つ つづけて）
    var groups = [];
    var left = count;
    var prevKind = '';
    while (left > 0) {
      var size = left >= 2 && r() < def.pairs ? 2 : 1;
      var g = [];
      for (j = 0; j < size; j++) {
        var kind = pick(r, def.kinds);
        if (kind === prevKind && r() < 0.5) kind = pick(r, def.kinds);
        prevKind = kind;
        var ob = makeOb(kind);
        if (j === 1) ob.pair2 = true;
        g.push(ob);
      }
      groups.push(g);
      left -= size;
    }
    // 2つ目は、1つ目を とんで ついちしてから すこし 走った ところ
    var PAIR_GAP = v * (AIR_TIME + 0.45);
    // はすの はっぱの いけ：みず（しょうがいぶつ）と はっぱ（のれる）が こうごに ならぶ。
    // 池の ある ステージで、池 1つを「はすの いけ」に かえる（池の かずは かわらない）
    var PAD_L = Math.round(v * 0.8);
    if (gm && gm.lily) {
      var cand = [];
      groups.forEach(function (g2, gi) { if (g2.length === 1 && g2[0].kind === 'puddle' && gi > 0) cand.push(gi); });
      var nLily = Math.min(gm.lily, cand.length);
      for (i = 0; i < nLily; i++) {
        var gi2 = cand[Math.floor((i + 0.5) * cand.length / nLily)];
        var gg = groups[gi2];
        if (!gg || gg.lily) continue;
        var nw = 2 + (n >= 4 && r2() < 0.5 ? 1 : 0);
        var lg = [];
        for (j = 0; j < nw; j++) { var w = makeOb('puddle'); w.w = Math.max(96, def.puddleW + 24); w.pond = true; lg.push(w); }
        lg.lily = true;
        groups[gi2] = lg;
      }
    }
    function groupW(g) {
      if (g.lily) return g.length * g[0].w + (g.length - 1) * PAD_L;
      return g.length === 1 ? g[0].w : g[0].w / 2 + PAIR_GAP + g[1].w / 2;
    }
    var first = 200 + v * 3;
    var last = len - v * 2.5;
    var used = 0;
    groups.forEach(function (g) { used += groupW(g); });
    // ばねの はっぱの ばしょを さきに きめて、そこだけ すきまを ひろく とる
    // （はねて ついちしてから、つぎの しょうがいぶつまで 助走できる ように）
    // （うごく くもも おなじ。くもに のって、おりて から つぎの しょうがいぶつまで 助走できる ように）
    var springNeed = SPRING_W + v * (SPRING_AIR + 0.8) + 80;
    var cloudNeed = v * 0.5 + CLOUD_W + v * 1.3 + 120;
    var slotExtra = { spring: springNeed + 60, cloud: cloudNeed + 60 };
    var slotGap = {};
    var slotKinds = [];
    if (gm) {
      var ns = gm.spring || 0, nc = gm.cloud || 0;
      // ばね と くもを まぜて ならべる
      for (i = 0; i < ns + nc; i++) {
        var isC = Math.round((i + 1) * nc / (ns + nc)) - Math.round(i * nc / (ns + nc));
        slotKinds.push(isC ? 'cloud' : 'spring');
      }
      var sc = [];
      var lastG = def.early ? Math.floor(groups.length * def.early) : groups.length - 1;
      for (i = 1; i < Math.min(lastG, groups.length - 1); i++) if (!groups[i].lily && !groups[i + 1].lily) sc.push(i);
      var total = slotKinds.length;
      for (i = 0; i < total && sc.length; i++) {
        var si = Math.min(sc.length - 1, Math.floor((i + 0.5) / total * sc.length));
        groups[sc[si]].slot = slotKinds[i];
        sc.splice(si, 1);
        used += slotExtra[slotKinds[i]];
      }
    }
    var gap = (last - first - used) / Math.max(1, groups.length - 1);
    var x = first;
    groups.forEach(function (g) {
      var gx = x + (r() - 0.5) * gap * 0.3;
      g[0].x = gx;
      obs.push(g[0]);
      if (g.lily) {
        var pond = { x0: gx - 10, x1: 0, pads: [] };
        for (j = 1; j < g.length; j++) {
          var pa = g[j - 1].x + g[j - 1].w;
          g[j].x = pa + PAD_L;
          pond.pads.push({ x: pa, w: PAD_L, dip: 0 });
          obs.push(g[j]);
        }
        pond.x1 = g[g.length - 1].x + g[g.length - 1].w + 10;
        ponds.push(pond);
      } else if (g.length === 2) {
        g[1].x = gx + g[0].w / 2 + PAIR_GAP - g[1].w / 2;
        obs.push(g[1]);
      }
      x += groupW(g) + gap;
      if (g.slot) { x += slotExtra[g.slot]; slotGap[obs.length] = g.slot; }
    });

    // おいかぜ・むかいかぜ（2-3）：3つ つづく しょうがいぶつの ところ。
    // おいかぜ（はやく なる）の ところには、2つ つづけて くる しょうがいぶつ・はすの いけ を いれない
    if (gm && gm.wind) {
      var gStart = [], oc = 0;
      groups.forEach(function (g) { gStart.push(oc); oc += g.length; });
      var usedG = {};
      for (i = 0; i < gm.wind; i++) {
        var oi2 = i % 2 === 0;
        var want = Math.floor((i + 0.6) / gm.wind * ((def.early ? Math.floor(groups.length * def.early) : groups.length) - 4)) + 1;
        for (var tries = 0; tries < groups.length; tries++) {
          var gs = want + (tries % 2 ? -1 : 1) * Math.ceil(tries / 2);
          if (gs < 1 || gs + 3 >= groups.length) continue;
          var okW = true;
          for (j = gs - 1; j <= gs + 3; j++) if (usedG[j]) okW = false;
          for (j = gs; j < gs + 3; j++) if (groups[j].lily || groups[j].slot || (oi2 && groups[j].length > 1)) okW = false;
          if (!okW) continue;
          var pg = groups[gs - 1], lg2 = groups[gs + 2], ng = groups[gs + 3];
          var pEnd = pg[pg.length - 1].x + pg[pg.length - 1].w;
          var lEnd = lg2[lg2.length - 1].x + lg2[lg2.length - 1].w;
          winds.push({ x0: Math.round(pEnd + (groups[gs][0].x - pEnd) * 0.3), x1: Math.round(lEnd + (ng[0].x - lEnd) * 0.45), f: oi2 ? WIND_OI : WIND_MUKAI, oi: oi2 });
          for (j = gs; j < gs + 3; j++) usedG[j] = true;
          break;
        }
      }
      winds.sort(function (p, q) { return p.x0 - q.x0; });
    }

    // いかだくだり（2-4）：とちゅうの すきまの まんなかで いかだに のり、ゴールの まえで おりる。
    // その あいだの しょうがいぶつは 川の 岩。ながれが はやく なるので 2つ つづけては こない
    var river = null, tunnel = null;
    function gapMid(target) {
      var best = null;
      for (var q = 1; q < obs.length; q++) {
        var a0 = obs[q - 1].x + obs[q - 1].w, b0 = obs[q].x;
        if (obs[q - 1].pond || obs[q].pond || b0 - a0 < v * 1.1) continue;
        var m = (a0 + b0) / 2;
        if (!best || Math.abs(m - target) < Math.abs(best - target)) best = m;
      }
      return Math.round(best == null ? target : best);
    }
    if (def.river) {
      river = { x0: gapMid(len * 0.42), x1: gapMid(len - v * 4.5) };
      obs = obs.filter(function (o) { return !(o.pair2 && o.x > river.x0 && o.x < river.x1); });
      obs.forEach(function (o) {
        if (o.x > river.x0 && o.x < river.x1) {
          var c = o.x + o.w / 2;
          o.kind = 'rrock'; o.w = KINDS.rrock.w; o.h = KINDS.rrock.h; o.x = c - o.w / 2;
        }
      });
    }
    // ほたるの トンネル（2-5）：とちゅうから ゴールの すこし まえまで
    if (def.tunnel) {
      tunnel = { x0: gapMid(len * 0.55), x1: gapMid(len - v * 3) };
      obs.forEach(function (o) { if (o.x + o.w > tunnel.x0 - v) o.glow = true; });   // くらい ところの しょうがいぶつは ふちが ひかる
    }

    function add(kind, x, y) { items.push({ kind: kind, x: x, y: y, got: false, ph: r() * 6.28 }); }
    function add2(kind, x, y) { var it = { kind: kind, x: x, y: y, got: false, ph: r2() * 6.28 }; items.push(it); return it; }

    // はね・ほしを おく すきま（ステージが すすむほど すくない）
    var gapCount = obs.length + 1;
    var powerAt = {};
    var types = [];
    for (i = 0; i < Math.max(def.feather, def.star); i++) {
      if (i < def.feather) types.push('feather');
      if (i < def.star) types.push('star');
    }
    types.forEach(function (t, k) {
      var gi = Math.max(1, Math.round((k + 0.5) / types.length * (gapCount - 2)));
      while (powerAt[gi] || slotGap[gi]) gi++;
      powerAt[gi] = t;
    });

    // しょうがいぶつの あいだに どんぐり・はね・ほし
    var gaps = [];
    for (i = 0; i <= obs.length; i++) {
      var a = i === 0 ? 320 : obs[i - 1].x + obs[i - 1].w + 50;
      var b = i < obs.length ? obs[i].x - 70 : len - 260;
      var inPond = i > 0 && i < obs.length && obs[i - 1].pond && obs[i].pond;
      gaps.push({ a: a, b: b, i: i, power: powerAt[i] || '', pond: inPond, slot: slotGap[i] || '' });
      if (inPond) continue;
      var L = b - a;
      if (L < 140) continue;
      var power = powerAt[i] || '';
      if (power) add(power, a + L * 0.25, GROUND - 42);
      var m = power ? 3 : 3 + Math.floor(r() * 3);
      var sx = a + L * (power ? 0.55 : 0.3 + r() * 0.15);
      for (j = 0; j < m && sx + j * 44 < b; j++) add('acorn', sx + j * 44, GROUND - 24);
    }

    // しょうがいぶつの 上に、ジャンプの 形に どんぐり（とびこえると とれる）
    var dxArc = 62 * v / RUN;
    obs.forEach(function (o) {
      if (r() < 0.45 || o.pond) return;
      var c = o.x + o.w / 2;
      add('acorn', c - dxArc, GROUND - 150);
      add('acorn', c, GROUND - 182);
      add('acorn', c + dxArc, GROUND - 150);
    });

    // はねが つづいている 間だけ、2だん ジャンプで とどく たかい どんぐり
    // （ふつうの ジャンプで とどくのは 地面から 約230 まで。これは 290〜305 なので はねが ないと とどかない）
    items.filter(function (it) { return it.kind === 'feather'; }).forEach(function (f) {
      var from = f.x + v * 1.2;
      var to = f.x + v * (FEATHER_TIME - 1.5);
      var placed = 0;
      gaps.forEach(function (gp) {
        var mid = (gp.a + gp.b) / 2;
        if (placed >= 4 || gp.pond || gp.slot || mid < from || mid > to || gp.b - gp.a < 200) return;
        var d = 50 * v / RUN;
        add('acorn', mid - d, GROUND - 290);
        add('acorn', mid, GROUND - 305);
        add('acorn', mid + d, GROUND - 290);
        gp.feather = true;
        placed++;
      });
    });

    // ---------- ギミック ----------
    var bigLeft = gm ? gm.big : 0;
    if (gm) {
      // つかえる すきま（はね・ほしの ある ところ・いけの 中・はじめと おわりは さける）
      var free = gaps.filter(function (gp) { return !gp.pond && !gp.power && !gp.feather && gp.i > 0 && gp.i < obs.length; });
      function takeSpread(list, k, test) {
        var out = [];
        if (!k) return out;
        var ok = list.filter(test);
        for (var q = 0; q < k && ok.length; q++) {
          var idx = Math.min(ok.length - 1, Math.floor((q + 0.5) / k * ok.length));
          out.push(ok[idx]);
          ok.splice(idx, 1);
        }
        return out;
      }
      // ばねの はっぱ：はねて ついちしたあと、つぎの しょうがいぶつまで 助走できる ながい すきまに おく
      takeSpread(free, gm.spring, function (gp) { return gp.slot === 'spring' && gp.b - gp.a >= springNeed; }).forEach(function (gp) {
        var sx = gp.a + 30;
        var spr = { x: sx, w: SPRING_W, t: 9, used: false };
        springs.push(spr);
        gp.spring = true;
        // そらの ふちに そって どんぐり（はねると とれる）
        var x0 = sx + SPRING_W / 2;
        [0.28, 0.4, 0.5, 0.6, 0.72].forEach(function (u) {
          var t = u * SPRING_AIR;
          add2('acorn', x0 + v * t, GROUND - (SPRING_V * t - GRAV * t * t / 2) - 22);
        });
        // おおきな どんぐりは いちばん たかい ところの すこし うえ
        if (bigLeft > 0) {
          var tt = SPRING_AIR * 0.5 + 0.08;
          add2('big', x0 + v * tt, GROUND - (SPRING_V * tt - GRAV * tt * tt / 2) - 40);
          bigLeft--;
        }
      });
      // うごく くも：のると どんぐりが とれる。くもから ジャンプすると とどく ところに おおきな どんぐり
      takeSpread(free, gm.cloud || 0, function (gp) { return gp.slot === 'cloud' && gp.b - gp.a >= cloudNeed; }).forEach(function (gp, k) {
        var c = { x: Math.round(gp.a + v * 0.5), w: CLOUD_W, y0: CLOUD_Y, amp: 12, ph: k * 1.7, squish: 0 };
        clouds.push(c);
        gp.cloud = true;
        [0.2, 0.5, 0.8].forEach(function (u) { add2('acorn', c.x + c.w * u, CLOUD_Y - 44); });
        if (bigLeft > 0) {
          add2('big', c.x + c.w + v * 0.25, CLOUD_Y - 150);
          bigLeft--;
        }
      });
      // のこりの おおきな どんぐり：はすの はっぱの うえ、または ひろい すきまの たかい ところ（ジャンプしないと とれない）
      ponds.forEach(function (pd) {
        if (bigLeft <= 0) return;
        var pad = pd.pads[pd.pads.length - 1];
        add2('big', pad.x + pad.w * 0.55, GROUND - 205);
        bigLeft--;
      });
      takeSpread(free, bigLeft, function (gp) { return !gp.spring && !gp.cloud && gp.b - gp.a >= 260; }).forEach(function (gp) {
        add2('big', gp.a + (gp.b - gp.a) * 0.62, GROUND - 212);
        gp.bigHere = true;
      });
      // まいごの ひよこ：じめんに 立って まっている（すきまの まんなか。ばね は さける）
      takeSpread(free, gm.maigo, function (gp) { return !gp.spring && !gp.cloud && gp.b - gp.a >= 200 && !(river && gp.b > river.x0 - 100 && gp.a < river.x1 + 100); }).forEach(function (gp) {
        add2('maigo', gp.a + (gp.b - gp.a) * 0.45, GROUND);
      });
    }

    // たかい ところに どんぐりが ある ときは、その 下の 地面には おかない（とぶか まよわないように）
    var high = items.filter(function (it) { return (it.kind === 'acorn' || it.kind === 'big') && it.y < GROUND - 100; });
    items = items.filter(function (it) {
      if (it.kind !== 'acorn' || it.y < GROUND - 100) return true;
      for (var q = 0; q < high.length; q++) if (Math.abs(high[q].x - it.x) < 56) return false;
      for (q = 0; q < springs.length; q++) if (it.x > springs[q].x - 40 && it.x < springs[q].x + SPRING_W + 40) return false;
      return true;
    });
    // まいごの ひよこの まわりの じめんの どんぐりも どける（かさならない ように）
    items = items.filter(function (it) {
      if (it.kind !== 'acorn' || it.y < GROUND - 100) return true;
      return !items.some(function (m) { return m.kind === 'maigo' && Math.abs(m.x - it.x) < 40; });
    });

    items.sort(function (p, q) { return p.x - q.x; });
    var maigoAll = items.filter(function (it) { return it.kind === 'maigo'; }).length;
    return { n: n, def: def, theme: THEMES[n - 1], obs: obs, items: items, springs: springs, ponds: ponds, clouds: clouds, winds: winds,
      fruit: def.fruit || '', maigoAll: maigoAll, river: river, tunnel: tunnel, night: !!def.night, fireworks: !!def.fireworks,
      flies: tunnel ? makeFlies(r2, obs, tunnel, len, v) : [],
      len: len, v: v, ts: diff.ts, life: diff.life, help: diff.help };
  }

  // ほたる：トンネルの 中の みちに そって ふわふわ。しょうがいぶつの 上にも あつまって てらす
  function makeFlies(r, obs, tn, len, v) {
    var out = [], x;
    for (x = tn.x0 - v * 1.5; x < Math.min(len, tn.x1 + v * 2); x += 70 + r() * 70) {
      out.push({ x: x, y: GROUND - 60 - r() * 260, ph: r() * 6.28, sp: 0.6 + r() * 0.8 });
    }
    obs.forEach(function (o) {
      if (!o.glow) return;
      for (var k = 0; k < 3; k++) out.push({ x: o.x + o.w * (0.2 + k * 0.3), y: GROUND - o.h - 26 - r() * 30, ph: r() * 6.28, sp: 1 + r(), near: o });
    });
    out.sort(function (p, q) { return p.x - q.x; });
    return out;
  }

  // ---------- がめん ----------
  var cv = document.getElementById('cv');
  var ctx = cv.getContext('2d');
  var cssW = 0, cssH = 0, dpr = 1, scale = 1, viewW = 1000;
  var skyGrad = null, skyTheme = -1;

  function resize() {
    cssW = Math.max(1, window.innerWidth);
    cssH = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
    scale = cssH / VH;
    viewW = cssW / scale;
    skyTheme = -1;
    trackW = progTrack.offsetWidth || trackW;
    if (R3) R3.resize(cssW, cssH);
    if (!running) draw(0);
  }

  // ---------- ゲームの ようす ----------
  var S = null;        // あそんでいる ステージ
  var mode = 'select'; // select / play / goal
  var paused = false;
  var demo = { x: 0, px: 0, phase: 0, theme: 0 };
  var parts = [];      // こまかい つぶ（すな・キラキラ など）

  function newRun(n) {
    var st = buildStage(n, rec.diff);
    S = {
      st: st, n: n,
      x: 200, px: 200, y: GROUND, py: GROUND, vy: 0,
      onGround: true, coyote: 0, buf: 0, airJumps: 0,
      feather: 0, star: 0, blink: 0,
      acorns: 0, oi: 0, ii: 0,
      phase: 0, squash: 0,
      hit: null, goal: null, over: false,
      wait: 0,                    // もどった あと、はしりだす まで 止まっている 時間
      lastHit: -1, streak: 0,     // おなじ しょうがいぶつに つづけて ぶつかった 回数
      cue: null,                  // 「いま！」の 表示
      life: st.life ? LIFE_MAX : 0,
      t: 0, jumped: false,
      wind: 1, inWind: null,      // かぜで かわる はやさ（1 が ふつう）・いま いる かぜの ところ
      onCloud: null,              // のっている うごく くも
      followers: [],              // ついてくる まいごの ひよこ
      trail: []                   // ひよこが とおった ところ（ついてくる ひよこが おなじ ところを とおる）
    };
    parts = [];
  }


  function doJump(air) {
    S.vy = -(air ? AIR_JUMP_V : JUMP_V);
    S.onGround = false;
    S.coyote = 0;
    S.buf = 0;
    S.squash = 0.12;
    if (air) {
      S.airJumps--;
      sAirJump();
      for (var i = 0; i < 6; i++) addPart('feather', S.x - 4, S.y - 14, (Math.random() - 0.5) * 120, 40 + Math.random() * 60, 0.6);
    } else {
      sJump();
      for (var k = 0; k < 4; k++) addPart(S.onCloud ? 'spark' : 'dust', S.x - 8, S.y - 2, -40 - Math.random() * 80, -30 - Math.random() * 40, 0.4, '#ffffff');
    }
    if (!S.jumped) { S.jumped = true; hideTapHint(); }
  }

  function tap() {
    if (mode !== 'play' || paused || !S || S.hit || S.goal || S.wait > 0) return;
    if (S.onGround || S.coyote > 0) doJump(false);
    else if (S.feather > 0 && S.airJumps > 0) doJump(true);
    else S.buf = 0.14;   // すこし はやく おしても、ついたら すぐ とぶ
  }

  function addPart(type, x, y, vx, vy, life, color) {
    if (parts.length > 160) parts.shift();
    parts.push({ type: type, x: x, y: y, vx: vx, vy: vy, life: life, max: life, color: color || '', rot: Math.random() * 6.28 });
  }

  // ---------- うごきの 計算 ----------
  function stepDemo(dt) {
    demo.px = demo.x;
    demo.x += RUN * 0.55 * dt;
    demo.phase += dt * 9;
  }

  function stepPlay(dt, realDt) {
    var st = S.st;
    S.px = S.x;
    S.py = S.y;
    updateParts(dt);

    if (S.goal) { stepGoal(realDt); return; }
    if (S.hit) { stepHit(realDt); return; }

    // 点滅（ぶつかっても へいき）は ほんとうの 時間で 数える
    if (S.blink > 0) S.blink -= realDt;
    if (S.cue) { S.cue.t += realDt; if (S.cue.t > 0.9) S.cue = null; }
    // もどった あとは すこし 止まってから はしりだす（こころの じゅんび）
    if (S.wait > 0) {
      S.wait -= realDt;
      S.buf = 0;
      return;
    }

    S.t += dt;
    if (S.feather > 0) S.feather = Math.max(0, S.feather - dt);
    if (S.star > 0) S.star = Math.max(0, S.star - dt);
    if (S.buf > 0) S.buf -= dt;
    if (S.squash > 0) S.squash -= dt;
    if (S.coyote > 0) S.coyote -= dt;

    // おいかぜ・むかいかぜ：はやさが なめらかに かわる
    var wz = windAt(st, S.x);
    if (wz !== S.inWind) {
      S.inWind = wz;
      if (wz) sWind(wz.oi);
    }
    S.wind += ((wz ? wz.f : 1) * riverFlow(st, S.x) - S.wind) * Math.min(1, dt * 2.5);
    // いかだに のった・おりた
    if (st.river) {
      var onR = S.x >= st.river.x0 && S.x < st.river.x1;
      if (onR !== !!S.onRaft) {
        S.onRaft = onR;
        sSplash(onR ? 1 : 0.6);
        for (var dp = 0; dp < 8; dp++) addPart('spark', S.x + (Math.random() - 0.5) * 60, GROUND + 6, (Math.random() - 0.5) * 160, -80 - Math.random() * 120, 0.5, '#a9d3ef');
      }
    }
    // トンネル：はいった ときと、ほたるの あつまる しょうがいぶつに ちかづいた ときに キラキラ
    if (st.tunnel) {
      var inT = S.x >= st.tunnel.x0 && S.x < st.tunnel.x1;
      if (inT && !S.inTunnel) sHotaru();
      S.inTunnel = inT;
      var no = st.obs[S.oi];
      if (no && no.glow && !no.twinkled && no.x - S.x < st.v * 0.9) { no.twinkled = true; sHotaru(0.5); }
    }
    S.x += st.v * S.wind * dt;
    S.phase += dt * 16 * (0.6 + 0.4 * S.wind);

    // おなじ しょうがいぶつに 3かい つづけて ぶつかったら、その てまえで「いま！」と おしえる（やさしい・ふつう）
    helpStep(st);

    if (S.buf > 0 && (S.onGround || S.coyote > 0)) doJump(false);

    var wasGround = S.onGround;
    var prevY = S.y;
    S.vy += GRAV * dt;
    S.y += S.vy * dt;
    var spr = S.y >= GROUND ? springAt(st, S.x) : null;
    var cl = !spr && S.vy >= 0 ? cloudUnder(st, S.x, prevY, S.y) : null;
    if (spr) {
      // ばねの はっぱ：のると たかく はねる（はしって のっても、上から おりても）
      S.y = GROUND;
      S.vy = -SPRING_V;
      S.onGround = false;
      S.coyote = 0;
      S.buf = 0;
      S.airJumps = 1;
      S.squash = 0.12;
      spr.t = 0;
      spr.used = true;
      sSpring();
      for (var sp = 0; sp < 6; sp++) addPart('spark', spr.x + spr.w / 2, GROUND - 8, (Math.random() - 0.5) * 200, -80 - Math.random() * 120, 0.5, '#bfe08a');
      if (!S.jumped) { S.jumped = true; hideTapHint(); }
    } else if (cl) {
      // うごく くもに のる（下からは とおりぬけ。上から おりた ときだけ のる）
      S.y = cl.top;
      S.vy = 0;
      S.onGround = true;
      S.airJumps = 1;
      if (S.onCloud !== cl) {
        S.onCloud = cl;
        S.squash = 0.1;
        cl.squish = 1;
        sCloud();
        for (var cp = 0; cp < 4; cp++) addPart('spark', S.x + (Math.random() - 0.5) * 30, cl.top + 4, (Math.random() - 0.5) * 120, -30 - Math.random() * 50, 0.4, '#ffffff');
      }
    } else if (S.y >= GROUND) {
      S.onCloud = null;
      S.y = GROUND;
      S.vy = 0;
      S.onGround = true;
      S.airJumps = 1;
      if (!wasGround && S.onRaft) {
        S.squash = 0.1;
        sSplash(0.35);
        for (var k2 = 0; k2 < 4; k2++) addPart('spark', S.x + (Math.random() - 0.5) * 60, GROUND + 8, (Math.random() - 0.5) * 120, -60 - Math.random() * 80, 0.4, '#a9d3ef');
      } else if (!wasGround) {
        S.squash = 0.1;
        for (var k = 0; k < 3; k++) addPart('dust', S.x + (Math.random() - 0.5) * 20, GROUND - 2, (Math.random() - 0.5) * 90, -20 - Math.random() * 30, 0.35);
      }
    } else {
      if (wasGround) S.coyote = 0.09;   // ふちから おちても すこしの あいだは とべる
      S.onGround = false;
      S.onCloud = null;
    }

    // ひよこの あたり はんい（すこし 小さめで やさしく）
    var L = S.x - 14, R = S.x + 14, T = S.y - 38, B = S.y - 3;

    // しょうがいぶつ
    while (S.oi < st.obs.length && st.obs[S.oi].x + st.obs[S.oi].w < L - 10) S.oi++;
    for (var i = S.oi; i < st.obs.length; i++) {
      var o = st.obs[i];
      if (o.x > R + 10) break;
      var kd = KINDS[o.kind];
      if (R > o.x + kd.inset && L < o.x + o.w - kd.inset && B > GROUND - o.h + (o.kind === 'puddle' ? 0 : kd.inset)) {
        if (S.star > 0 || S.blink > 0) {
          if (S.star > 0 && !o.sparkled) {
            o.sparkled = true;
            for (var q = 0; q < 8; q++) addPart('spark', o.x + o.w / 2, GROUND - o.h / 2 - 6, (Math.random() - 0.5) * 260, -60 - Math.random() * 160, 0.6, '#f3cf63');
          }
        } else {
          startHit(i);
          return;
        }
      }
    }

    // アイテム
    var cx = S.x, cy = S.y - 22;
    while (S.ii < st.items.length && st.items[S.ii].x < S.x - 80) S.ii++;
    for (var j = S.ii; j < st.items.length; j++) {
      var it = st.items[j];
      if (it.x > S.x + 80) break;
      if (it.got) continue;
      var dx = it.x - cx, dy = it.y - cy;
      if (it.kind === 'maigo') { dy = it.y - 16 - cy; }
      var rr = it.kind === 'acorn' ? 38 : it.kind === 'big' ? 50 : 44;
      if (dx * dx + dy * dy < rr * rr) collect(it);
    }

    stepGimmicks(st, dt);

    if (S.x >= st.len) startGoal();
  }

  function collect(it) {
    it.got = true;
    if (it.kind === 'maigo') {
      // まいごの ひよこ：うしろに ついてくる
      S.followers.push({ it: it, x: it.x, y: GROUND, px: it.x, py: GROUND, phase: Math.random() * 6, air: false, hop: 0.25 });
      sMaigo();
      for (var h = 0; h < 4; h++) addPart('heart', it.x, GROUND - 44, (Math.random() - 0.5) * 120, -60 - Math.random() * 50, 0.8, '#f2b8c6');
      return;
    }
    if (it.kind === 'big') {
      S.acorns += BIG_VALUE;
      acornNum.textContent = S.acorns;
      acornBox.classList.remove('is-pop');
      void acornBox.offsetWidth;
      acornBox.classList.add('is-pop');
      sBig();
      for (var b = 0; b < 14; b++) {
        var ba = b / 14 * Math.PI * 2;
        addPart('spark', it.x, it.y, Math.cos(ba) * 220, Math.sin(ba) * 220, 0.7, b % 2 ? '#e8c070' : '#f3cf63');
      }
      addPart('word', it.x, it.y - 40, 0, -50, 1.0, '+' + BIG_VALUE);
      return;
    }
    if (it.kind === 'acorn') {
      S.acorns++;
      acornNum.textContent = S.acorns;
      acornBox.classList.remove('is-pop');
      void acornBox.offsetWidth;
      acornBox.classList.add('is-pop');
      if (S.st.fruit) sBerry(); else sAcorn();
      for (var i = 0; i < 5; i++) addPart('spark', it.x, it.y, (Math.random() - 0.5) * 160, -40 - Math.random() * 120, 0.45, S.st.fruit ? '#f08a8a' : '#e8c070');
    } else {
      if (it.kind === 'feather') S.feather = FEATHER_TIME;
      else S.star = STAR_TIME;
      sPower();
      for (var k = 0; k < 12; k++) {
        var a = k / 12 * Math.PI * 2;
        addPart('spark', it.x, it.y, Math.cos(a) * 180, Math.sin(a) * 180, 0.6, it.kind === 'star' ? '#f3cf63' : '#a9c7e0');
      }
    }
  }

  // 川の ながれ：のった ところで 1、おりる ところで RIVER_FAST
  function riverFlow(st, x) {
    var rv = st.river;
    if (!rv || x < rv.x0 || x >= rv.x1) return 1;
    return 1 + (RIVER_FAST - 1) * (x - rv.x0) / (rv.x1 - rv.x0);
  }
  // いかだの ばしょ（のる まえは のりばで まち、おりる ところで とまる）
  function raftX(st, x) {
    var rv = st.river;
    return clamp(x, rv.x0 + RAFT_W / 2 - 10, rv.x1 - RAFT_W / 2 + 10);
  }
  // よるの くらさ（2-5：0 ゆうがた → 1 よる）と、トンネルの 中の くらさ（0〜1）
  function nightOf(st, x) { return st.night ? clamp((x - st.len * 0.1) / (st.len * 0.5), 0, 1) : 0; }
  function tunnelDark(st, x) {
    var tn = st.tunnel;
    if (!tn) return 0;
    var e = 260;
    return clamp(Math.min((x - tn.x0 + e * 0.4) / e, (tn.x1 + e * 0.4 - x) / e), 0, 1);
  }

  // かぜの ところ
  function windAt(st, x) {
    for (var i = 0; i < st.winds.length; i++) {
      var w = st.winds[i];
      if (x >= w.x0 && x < w.x1) return w;
    }
    return null;
  }
  // うごく くもの 上の 高さ（ゆっくり 上下する）
  function cloudTop(c, t) { return c.y0 + Math.sin(t * 1.2 + c.ph) * c.amp; }
  // おりてきて くもの 上に ついたか
  function cloudUnder(st, x, y0, y1) {
    for (var i = 0; i < st.clouds.length; i++) {
      var c = st.clouds[i];
      if (x < c.x + 8 || x > c.x + c.w - 8) continue;
      var top = cloudTop(c, S.t);
      if (y1 >= top && y0 <= top + 10) { c.top = top; return c; }
    }
    return null;
  }

  // ばねの はっぱの 上か（じめんに ついた ときに しらべる）
  function springAt(st, x) {
    var list = st.springs;
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (x > p.x + 8 && x < p.x + p.w - 8) return p;
    }
    return null;
  }

  // ギミックの うごき：ばねの ゆれ・はすの はっぱの しずみ・ついてくる ひよこ
  function stepGimmicks(st, dt) {
    var i;
    for (i = 0; i < st.springs.length; i++) st.springs[i].t += dt;
    for (i = 0; i < st.clouds.length; i++) st.clouds[i].squish = Math.max(0, st.clouds[i].squish - dt * 3);
    moveCows(st);
    for (i = 0; i < st.ponds.length; i++) {
      st.ponds[i].pads.forEach(function (pd) {
        var on = S.onGround && S.x > pd.x && S.x < pd.x + pd.w;
        pd.dip += ((on ? 1 : 0) - pd.dip) * Math.min(1, dt * 10);
      });
    }
    // とおった ところを おぼえる（ついてくる ひよこは、すこし うしろを おなじように とおる）
    var tr = S.trail;
    if (!tr.length || S.x - tr[tr.length - 1].x >= 4) tr.push({ x: S.x, y: S.y });
    if (tr.length > 400) tr.splice(0, tr.length - 400);
    moveFollowers(dt, S.x, false);
  }

  // うし：ゆっくり 行ったり 来たり（ゲームの 時間で うごく。止まっている ときは うごかない）
  function moveCows(st) {
    for (var i = 0; i < st.obs.length; i++) {
      var o = st.obs[i];
      if (o.kind !== 'cow') continue;
      if (o.x0 == null) o.x0 = o.x;
      var a = S.t * 0.55 + o.ph;
      o.x = o.x0 + Math.sin(a) * o.amp;
      o.face = Math.cos(a) >= 0 ? 1 : -1;
      o.step = a;
    }
  }

  // ついてくる ひよこ：ひよこの うしろ MAIGO_GAP ずつ。とおった ところの 高さを まねして はねる
  function moveFollowers(dt, headX, walkIn) {
    var tr = S.trail;
    S.followers.forEach(function (f, k) {
      f.px = f.x; f.py = f.y;
      var tx = headX - MAIGO_GAP * (k + 1) - 10;
      var ty = GROUND;
      if (!walkIn) {
        for (var q = tr.length - 1; q >= 0; q--) {
          if (tr[q].x <= tx) { ty = tr[q].y; break; }
        }
      }
      // さっき いた ところから なめらかに おいつく
      f.x += (tx - f.x) * Math.min(1, dt * 12);
      f.y += (ty - f.y) * Math.min(1, dt * 18);
      f.air = f.y < GROUND - 2;
      f.phase += dt * 18;
    });
  }

  // 「いま！」の てつだい
  var CUE_LEAD = 0.25;   // 子どもが 見て・聞いて から とぶまでの 時間を みこして、すこし はやめに 出す（びょう）
  function jumpPoint(st, o) { return o.x + o.w / 2 - st.v * (S ? S.wind : 1) * AIR_TIME / 2; }   // ここで とぶと ちょうど こえられる
  function helpStep(st) {
    if (!st.help) return;
    var k = S.oi;
    while (k < st.obs.length && st.obs[k].x + st.obs[k].w / 2 < S.x) k++;
    var o = st.obs[k];
    if (!o || !o.help) return;
    var jx = jumpPoint(st, o);
    if (!o.said && S.x >= jx - st.v * S.wind * st.ts * CUE_LEAD) {
      o.said = true;
      S.cue = { t: 0 };
      say('いま');
    }
    // それでも 6かい つづけて ぶつかった ときは、ひよこが じぶんで とぶ（さきへ すすめるように）
    if (o.auto && S.onGround && S.x >= jx) doJump(false);
  }

  // ぶつかったあとに もどる ところ：ぶつかった しょうがいぶつの 1つ まえの しょうがいぶつより、さらに てまえ。
  // 助走できる きょりを とった 安全な ばしょ（すぐ うしろに べつの しょうがいぶつが あって せまいときは、もう1つ まえへ）
  function backPoint(i) {
    var obs = S.st.obs;
    var v = S.st.v;
    var run = Math.max(260, v * 1.3);       // 助走の きょり
    var minRun = Math.max(200, v * 0.9);    // これより みじかいと 助走が たりない
    var j = Math.max(0, i - 1);
    for (;;) {
      var t = obs[j];
      var b = j > 0 ? obs[j - 1] : null;
      var floor = b ? b.x + b.w + 30 : 200;  // その まえの しょうがいぶつには かさならない
      if (!b || t.x - floor >= minRun) return Math.max(floor, Math.min(t.x - run, t.x - minRun));
      j--;
    }
  }

  var BUMP_WORDS = ['おっとっと', 'よいしょ', 'だいじょうぶ'];

  function startHit(i) {
    var st = S.st;
    var o = st.obs[i];
    if (S.lastHit === i) S.streak++;
    else { S.lastHit = i; S.streak = 1; }
    if (st.help && S.streak >= 3) o.help = true;
    if (st.help && S.streak >= 6) o.auto = true;
    S.cue = null;
    S.hit = { t: 0, i: i, moved: false, word: BUMP_WORDS[(S.streak - 1) % BUMP_WORDS.length] };
    // むずかしい：ハートが 1つ へる。3かい ぶつかると おしまい
    if (S.st.life) {
      S.life = Math.max(0, S.life - 1);
      renderHearts(true);
      if (S.life === 0) {
        S.over = true;
        S.hit.word = 'あいたた';
        S.feather = S.star = 0;
        syncBgm();
      }
    }
    S.vy = 0;
    sBump();
    for (var k = 0; k < 5; k++) addPart('heart', S.x, S.y - 50, (Math.random() - 0.5) * 140, -60 - Math.random() * 60, 0.8, '#f2b8c6');
  }

  // ぶつかったら：すこし まって、ふわっと 安全な ところまで もどり、0.5びょう 止まってから はしりだす。
  // もどった あとの 2びょうは 点滅して、ぶつかっても へいき
  function stepHit(dt) {
    var h = S.hit;
    h.t += dt;
    if (S.y < GROUND) S.y = Math.min(GROUND, S.y + 260 * dt);
    if (S.over) {
      if (h.t >= 1.1 && !h.moved) { h.moved = true; showOver(); }
      return;
    }
    if (h.t >= 0.75 && !h.moved) {
      var back = backPoint(h.i);
      S.x = S.px = back;
      S.y = S.py = GROUND;
      S.vy = 0;
      S.onGround = true;
      S.onCloud = null;
      S.inWind = windAt(S.st, back);
      S.wind = (S.inWind ? S.inWind.f : 1) * riverFlow(S.st, back);
      S.buf = 0;
      S.oi = 0;
      S.ii = 0;
      S.st.obs.forEach(function (ob) { ob.said = false; });   // 「いま！」を また 出せるように
      // ついてくる ひよこは いなく ならない。もどった ところの うしろに ならぶ
      S.trail = [];
      S.followers.forEach(function (f, k) { f.x = f.px = back - MAIGO_GAP * (k + 1) - 10; f.y = f.py = GROUND; });
      parts = parts.filter(function (p) { return p.type === 'heart'; });
      h.moved = true;
    }
    if (h.t >= 1.0) {
      S.hit = null;
      S.wait = 0.5;
      S.blink = 0.5 + 2;
    }
  }

  function startGoal() {
    S.goal = { t: 0, shown: false };
    S.x = S.st.len;
    S.y = GROUND;
    S.vy = 0;
    S.feather = S.star = 0;
    // おんがくが オンの ときは 短い ファンファーレ、オフの ときは いままでの ゴールの 音
    if (bgm) bgm.stop();
    if (rec.sound && bgmOn() && audio() && bgm) {
      if (koe && koe.isRunning()) koe.ignoreFor(2200);
      try { bgm.fanfare(S.n - 1); } catch (e) {}
    } else {
      sGoal();
    }
    if (!rec.cleared[S.n]) rec.cleared[S.n] = true;
    if (!(rec.best[S.n] >= S.acorns)) rec.best[S.n] = S.acorns;
    save();
    // ランキング用の きろく（「きろくを おくる」で QRコードに する）
    S.kiroku = window.Kiroku ? Kiroku.makeRecord({ g: 'piyo', d: rec.diff, st: S.n, s: S.acorns }) : null;
  }

  function stepGoal(dt) {
    var g = S.goal;
    g.t += dt;
    // ついてきた ひよこも じゅんばんに おうちへ はいる
    if (S.followers.length) {
      g.walk = (g.walk || 0) + dt * S.st.v * 0.8;
      moveFollowers(dt, S.st.len + g.walk, true);
    }
    // はなび（2-5）
    if (S.st.fireworks && g.t > 0.3) {
      g.fw = (g.fw || 0) - dt;
      if (g.fw <= 0) {
        g.fw = 0.55 + Math.random() * 0.35;
        var fx = S.st.len + (Math.random() - 0.5) * viewW * 0.8, fy = 90 + Math.random() * 140;
        var fc = [['#f3cf63', '#fff3c4'], ['#f2a0b6', '#ffd6e2'], ['#9fd0f0', '#e3f4ff'], ['#b6e39a', '#effbe4']][Math.floor(Math.random() * 4)];
        for (var fk = 0; fk < 26; fk++) {
          var fa = fk / 26 * 6.2832, fs = 150 + Math.random() * 40;
          addPart('fw', fx, fy, Math.cos(fa) * fs, Math.sin(fa) * fs, 1.3, fc[fk % 2]);
        }
        sFirework();
      }
    }
    if (Math.random() < dt * 14) {
      var colors = ['#f2b8c6', '#f3cf63', '#a8bfa6', '#9fc0d8'];
      addPart('petal', S.st.len - 260 + Math.random() * 520, -10, (Math.random() - 0.5) * 40, 60 + Math.random() * 40, 4, colors[Math.floor(Math.random() * 4)]);
    }
    if (g.t > 1.3 && !g.shown) {
      g.shown = true;
      showGoal();
    }
  }

  function updateParts(dt) {
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += dt * 3;
      if (p.type === 'spark' || p.type === 'dust') p.vy += 500 * dt;
      if (p.type === 'heart') p.vy += 60 * dt;
      if (p.type === 'fw') { p.vx *= 1 - dt * 1.6; p.vy = p.vy * (1 - dt * 1.6) + 40 * dt; }
      if (p.type === 'petal') p.vx = Math.sin(p.rot) * 40;
    }
  }

  // ---------- かく ----------
  function setSky(theme, ti) {
    if (skyTheme === ti && skyGrad) return;
    skyGrad = ctx.createLinearGradient(0, 0, 0, VH);
    skyGrad.addColorStop(0, theme.sky[0]);
    skyGrad.addColorStop(0.75, theme.sky[1]);
    skyTheme = ti;
  }

  function draw(alpha) {
    var playing = mode !== 'select' && S;
    var ti = playing ? S.n - 1 : demo.theme;
    var th = THEMES[ti];
    var meX, meY, camX, st = playing ? S.st : null;

    if (playing) {
      meX = S.px + (S.x - S.px) * alpha;
      meY = S.py + (S.y - S.py) * alpha;
      camX = Math.min(meX - viewW * 0.24, st.len - viewW * 0.6);
    } else {
      meX = demo.px + (demo.x - demo.px) * alpha;
      meY = GROUND;
      camX = meX - viewW * 0.16;
    }

    var k = dpr * scale;
    var vis = 1, blinkOff = false;
    if (playing) {
      if (S.goal) vis = clamp(1 - (S.goal.t - 0.15) / 0.4, 0, 1);
      blinkOff = S.blink > 0 && Math.floor(S.blink * 10) % 2 === 1;
    }

    // たいけい（3D）：けしき・ひよこ・しょうがいぶつ などは run3d.js が かく
    if (R3) {
      try {
        R3.render({
          ti: ti, st: st, camX: camX, viewW: viewW, t: playing ? S.t : demo.phase / 9, goal: playing ? S.goal : null,
          chick: playing ? {
            x: meX, y: meY, phase: S.phase, air: !S.onGround, vy: S.vy, squash: S.squash,
            star: S.star, feather: S.feather, hit: S.hit, alpha: vis, visible: !blinkOff, t: S.t
          } : { x: meX, y: meY, phase: demo.phase, air: false, vy: 0, squash: 0, star: 0, feather: 0, hit: null, alpha: 1, visible: true, t: demo.phase },
          minis: playing ? miniList(st, camX, alpha) : null,
          raft: playing && st.river ? raftX(st, meX) : null,
          night: playing ? nightOf(st, meX) : 0
        });
      } catch (e) {
        // 3D が うまく かけない ときは、いまの へいめんの 表示に する
        fail3d(e);
      }
    }
    if (R3) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      drawOverlay(playing, st, camX, meX, meY, blinkOff);
      return;
    }

    ctx.setTransform(k, 0, 0, k, 0, 0);
    drawBackdrop(th, ti, camX, playing ? st.tunnel : null, playing ? nightOf(st, meX) : 0);

    if (playing) {
      drawHouse(st.len - camX, S.goal);
      if (st.river) { drawRiverBed(st, camX); drawRaft(st, camX, meX); }
      drawPonds(st, camX);
      drawSprings(st, camX);
      drawCloudSteps(st, camX);
      drawWind(st, camX);
      if (st.help) drawJumpMarks(st, camX);
      drawObstacles(st, camX);
      drawItems(st, camX);
      drawFollowers(camX, alpha);
    }

    drawParts(camX, false);

    // ひよこ
    var cX = meX - camX;
    if (playing) {
      if (vis > 0 && !blinkOff) {
        drawChick(cX, meY, {
          phase: S.phase, air: !S.onGround, vy: S.vy, squash: S.squash,
          star: S.star, feather: S.feather, hit: S.hit, alpha: vis, t: S.t
        });
      }
      drawNight(st, camX, meX, meY);
      if (S.hit) drawBubble(cX, meY - 78, S.hit.word, clamp(S.hit.t / 0.12, 0, 1));
      if (S.cue) drawCue(cX, meY - 92, S.cue.t);
    } else {
      drawChick(cX, meY, { phase: demo.phase, air: false, vy: 0, squash: 0, star: 0, feather: 0, hit: null, alpha: 1, t: demo.phase });
    }

    drawParts(camX, true);
    drawFade(playing);
  }

  // まいごの ひよこ（まっている ひよこと、ついてくる ひよこ）の ようす。3D に わたす
  function miniList(st, camX, alpha) {
    var out = [], t = S.t, x0 = camX - 80, x1 = camX + viewW + 80;
    for (var i = 0; i < st.items.length; i++) {
      var it = st.items[i];
      if (it.kind !== 'maigo' || it.got || it.x < x0 || it.x > x1) continue;
      var hop = Math.max(0, Math.sin(t * 5 + it.ph)) * 6;
      out.push({ x: it.x, y: GROUND - hop, phase: 0, air: hop > 1, vy: 0, squash: 0, star: 0, feather: 0, hit: null, alpha: 1, visible: true, t: t, s: 0.58, flip: true });
    }
    var len = st.len;
    S.followers.forEach(function (f) {
      var fx = f.px + (f.x - f.px) * alpha, fy = f.py + (f.y - f.py) * alpha;
      var a = S.goal ? clamp((len + 4 - fx) / 30, 0, 1) : 1;
      out.push({ x: fx, y: fy, phase: f.phase, air: f.air, vy: 0, squash: 0, star: 0, feather: 0, hit: null, alpha: a, visible: a > 0, t: t, s: 0.58, z: 0.6 });
    });
    return out;
  }

  // けしき（空・山・木・じめん）
  function drawBackdrop(th, ti, camX, tun, nk) {
    nk = nk || 0;
    if (th.night) {
      // ゆうがた → よる：空の 色を まぜる（キャッシュしない）
      var g0 = ctx.createLinearGradient(0, 0, 0, VH);
      g0.addColorStop(0, mixColor(th.sky[0], th.night[0], nk));
      g0.addColorStop(0.75, mixColor(th.sky[1], th.night[1], nk));
      ctx.fillStyle = g0;
      skyTheme = -1;
    } else {
      setSky(th, ti);
      ctx.fillStyle = skyGrad;
    }
    ctx.fillRect(0, 0, viewW + 2, VH);
    if (th.night) drawNightSky(nk);
    if (nk < 0.95) { ctx.globalAlpha = 1 - nk; drawSun(th); ctx.globalAlpha = 1; }
    if (nk < 0.8) { ctx.globalAlpha = 1 - nk; drawClouds(camX); ctx.globalAlpha = 1; }
    if (th.deco === 'gorge') drawGorge(camX * 0.12, '#c5c4b8', '#9fb79a', 300, 0.8);
    if (th.deco === 'bokujo') drawNasu(camX * 0.05);
    drawHills(camX * 0.18, th.far, 345, 34, 0.0042, 18, 0.011);
    if (th.deco === 'tree') drawTrees(camX * 0.4, th);
    if (th.deco === 'sugi') { drawCedars(camX * 0.22, 0.62, '#8ea893', '#a69a88', 230); drawSunbeams(camX * 0.1); }
    if (th.deco === 'ichigo') drawGreenhouses(camX * 0.32);
    if (th.deco === 'bokujo') drawBarns(camX * 0.3);
    drawHills(camX * 0.4, th.near, 405, 20, 0.006, 12, 0.017);
    if (th.deco === 'sugi') drawCedars(camX * 0.55, 1, '#6f9174', '#8c6b52', 300);
    if (th.deco === 'ichigo') drawBerryRows(camX * 0.62);
    if (th.deco === 'bokujo') drawRanchFence(camX * 0.62);
    if (th.deco === 'gorge') { drawGorge(camX * 0.3, '#ab9f90', '#86ad78', 380, 1); drawRiver(camX * 0.65); }
    if (th.deco === 'hotaru') drawTrees(camX * 0.6, { eve: true });
    if (tun) drawTunnelWall(tun, camX);
    if (th.deco === 'flower') drawBushes(camX * 0.6);
    if (th.deco === 'flag') drawFlags(camX * 0.6);
    if (th.deco === 'river') drawRiver(camX * 0.65);
    drawGround(camX, th);
  }

  // もどる ときは ふわっと うすく
  function drawFade(playing) {
    if (playing && S.hit && !S.over) {
      var f = S.hit.t < 0.75 ? clamp((S.hit.t - 0.5) / 0.25, 0, 1) : clamp(1 - (S.hit.t - 0.75) / 0.25, 0, 1);
      if (f > 0) {
        ctx.fillStyle = 'rgba(243,239,230,' + (f * 0.85).toFixed(3) + ')';
        ctx.fillRect(0, 0, viewW + 2, VH);
      }
    }
  }

  // たいけい（3D）の とき、3D の 上に かさねて かく もの（つぶ・ふきだし・「いま！」・とぶ ところの しるし）
  function drawOverlay(playing, st, camX, meX, meY, blinkOff) {
    if (playing) drawWind(st, camX);
    if (playing && st.help) drawJumpMarks(st, camX);
    if (playing) {
      // まいごの ひよこの「？」
      for (var mi = 0; mi < st.items.length; mi++) {
        var it = st.items[mi];
        if (it.kind !== 'maigo' || it.got || it.x < camX - 60 || it.x > camX + viewW + 60) continue;
        drawSmallBubble(it.x - camX, GROUND - 52 - Math.max(0, Math.sin(S.t * 5 + it.ph)) * 6, '？');
      }
    }
    drawParts(camX, false);
    if (playing) {
      var cX = meX - camX;
      if (S.star > 0 && !blinkOff && !S.goal) {
        for (var s = 0; s < 4; s++) {
          var a = S.t * 2.2 + s * Math.PI / 2;
          sparkle(cX + Math.cos(a) * 46, meY - 30 + Math.sin(a) * 42, 6 + 2 * Math.sin(S.t * 8 + s), '#f0c75a');
        }
      }
      drawNight(st, camX, meX, meY);
      if (S.hit) drawBubble(cX, meY - 78, S.hit.word, clamp(S.hit.t / 0.12, 0, 1));
      if (S.cue) drawCue(cX, meY - 92, S.cue.t);
    }
    drawParts(camX, true);
    drawFade(playing);
  }

  function drawSun(th) {
    var x = viewW * (th.eve ? 0.72 : 0.8);
    var y = th.eve ? 250 : 105;
    var r = th.eve ? 62 : 44;
    ctx.fillStyle = th.sun;
    ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.arc(x, y, r * 1.45, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }

  function drawClouds(camX) {
    var off = camX * 0.08;
    var span = 460;
    var i0 = Math.floor(off / span) - 1;
    var i1 = Math.floor((off + viewW) / span) + 1;
    ctx.fillStyle = 'rgba(255,253,247,0.9)';
    for (var i = i0; i <= i1; i++) {
      var x = i * span + hash(i) * 200 - off;
      var y = 70 + hash(i + 50) * 150;
      var s = 0.7 + hash(i + 90) * 0.6;
      ctx.beginPath();
      ctx.ellipse(x, y, 52 * s, 20 * s, 0, 0, 6.2832);
      ctx.ellipse(x - 26 * s, y + 4 * s, 30 * s, 16 * s, 0, 0, 6.2832);
      ctx.ellipse(x + 10 * s, y - 14 * s, 30 * s, 22 * s, 0, 0, 6.2832);
      ctx.fill();
    }
  }

  function drawHills(off, color, base, a1, f1, a2, f2) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, VH);
    for (var sx = 0; sx <= viewW + 24; sx += 24) {
      var wx = sx + off;
      ctx.lineTo(sx, base - a1 * Math.sin(wx * f1) - a2 * Math.sin(wx * f2 + 1.3));
    }
    ctx.lineTo(viewW + 24, VH);
    ctx.closePath();
    ctx.fill();
  }

  function drawTrees(off, th) {
    var span = 190;
    var i0 = Math.floor((off - 100) / span);
    var i1 = Math.floor((off + viewW + 100) / span);
    for (var i = i0; i <= i1; i++) {
      if (hash(i + 7) < 0.25) continue;
      var x = i * span + hash(i) * 90 - off;
      var s = 0.75 + hash(i + 3) * 0.5;
      var baseY = 412;
      ctx.fillStyle = th.eve ? '#a89a7c' : '#a3876a';
      ctx.fillRect(x - 6 * s, baseY - 70 * s, 12 * s, 72 * s);
      ctx.fillStyle = th.eve ? '#b5b58e' : (hash(i + 11) < 0.5 ? '#8fb38c' : '#9cbd94');
      ctx.beginPath(); ctx.arc(x, baseY - 100 * s, 40 * s, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.arc(x - 28 * s, baseY - 74 * s, 28 * s, 0, 6.2832); ctx.fill();
      ctx.beginPath(); ctx.arc(x + 28 * s, baseY - 76 * s, 30 * s, 0, 6.2832); ctx.fill();
    }
  }

  function drawBushes(off) {
    var span = 260;
    var i0 = Math.floor((off - 80) / span);
    var i1 = Math.floor((off + viewW + 80) / span);
    ctx.fillStyle = '#a5c79a';
    for (var i = i0; i <= i1; i++) {
      if (hash(i + 21) < 0.35) continue;
      var x = i * span + hash(i + 2) * 120 - off;
      var s = 0.7 + hash(i + 5) * 0.5;
      ctx.beginPath();
      ctx.arc(x, 470 - 12 * s, 26 * s, Math.PI, 0);
      ctx.arc(x + 30 * s, 470 - 8 * s, 20 * s, Math.PI, 0);
      ctx.arc(x - 28 * s, 470 - 6 * s, 18 * s, Math.PI, 0);
      ctx.fill();
    }
  }

  // ゴールの まえ：いろとりどりの はた
  function drawFlags(off) {
    var span = 240, top = 340;
    var cols = ['#e9a6a0', '#f3cf63', '#a9c7e0', '#b9d6a0', '#d9b8e0'];
    var i0 = Math.floor((off - 40) / span) - 1;
    var i1 = Math.floor((off + viewW + 40) / span);
    for (var i = i0; i <= i1; i++) {
      var x = i * span - off;
      ctx.fillStyle = '#c9ab86';
      ctx.fillRect(x - 3, top, 6, 432 - top);
      ctx.fillStyle = '#f3cf63';
      ctx.beginPath(); ctx.arc(x, top, 6, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#9b8a73';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, top + 10); ctx.quadraticCurveTo(x + span / 2, top + 40, x + span, top + 10); ctx.stroke();
      for (var f = 1; f < 8; f++) {
        var u = f / 8, fx = x + u * span, fy = top + 10 + 2 * u * (1 - u) * 30;
        ctx.fillStyle = cols[((i * 7 + f) % 5 + 5) % 5];
        ctx.beginPath(); ctx.moveTo(fx - 9, fy); ctx.lineTo(fx + 9, fy); ctx.lineTo(fx, fy + 17); ctx.closePath(); ctx.fill();
      }
    }
  }

  function mixColor(a, b, k) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    var r = Math.round(((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k);
    var g = Math.round(((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k);
    var bl = Math.round((pa & 255) * (1 - k) + (pb & 255) * k);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }
  // よるの 空：ほしと 月
  function drawNightSky(nk) {
    if (nk < 0.3) return;
    var a = (nk - 0.3) / 0.7;
    ctx.fillStyle = 'rgba(255,250,225,' + (0.8 * a).toFixed(3) + ')';
    for (var i = 0; i < 40; i++) {
      var x = hash(i + 300) * viewW, y = hash(i + 400) * 300;
      ctx.beginPath(); ctx.arc(x, y, 1.2 + hash(i + 500) * 1.6, 0, 6.2832); ctx.fill();
    }
    ctx.fillStyle = 'rgba(250,240,200,' + a.toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(viewW * 0.82, 90, 30, 0, 6.2832); ctx.fill();
    ctx.fillStyle = mixColor('#3a3d60', '#1d2444', 0.5);
    ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(viewW * 0.82 + 13, 82, 27, 0, 6.2832); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // けいこく：きりたった 岩の がけ。上に みどり
  function drawGorge(off, rock, green, hMax, sc) {
    var span = 260 * sc;
    var i0 = Math.floor((off - 200) / span) - 1, i1 = Math.floor((off + viewW + 200) / span) + 1;
    var base = sc < 1 ? 360 : 440;
    for (var i = i0; i <= i1; i++) {
      var x = i * span - off + hash(i + (sc < 1 ? 90 : 95)) * 60;
      var h = hMax * (0.6 + hash(i + 7) * 0.4), w = span * 1.1;
      ctx.fillStyle = rock;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.1, base);
      ctx.lineTo(x, base - h * 0.8); ctx.lineTo(x + w * 0.15, base - h); ctx.lineTo(x + w * 0.55, base - h * 0.95);
      ctx.lineTo(x + w * 0.75, base - h * 0.7); ctx.lineTo(x + w, base - h * 0.75); ctx.lineTo(x + w * 1.05, base);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(80,70,60,0.18)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + w * 0.3, base - h * 0.85); ctx.lineTo(x + w * 0.28, base - h * 0.3); ctx.moveTo(x + w * 0.62, base - h * 0.8); ctx.lineTo(x + w * 0.66, base - h * 0.25); ctx.stroke();
      ctx.fillStyle = green;
      ctx.beginPath(); ctx.ellipse(x + w * 0.3, base - h * 0.97, w * 0.3, 22 * sc, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + w * 0.85, base - h * 0.74, w * 0.2, 18 * sc, 0, Math.PI, 0); ctx.fill();
    }
  }
  // トンネルの 中の かべ（石づくり）と 入口・出口の アーチ
  function drawTunnelWall(tun, camX) {
    var a = tun.x0 - camX, b = tun.x1 - camX;
    if (b < -200 || a > viewW + 200) return;
    var l = Math.max(a, -10), r = Math.min(b, viewW + 10);
    if (r > l) {
      ctx.fillStyle = '#4b4a52';
      ctx.fillRect(l, 0, r - l, GROUND);
      ctx.strokeStyle = 'rgba(30,30,40,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var y = 40; y < GROUND; y += 46) {
        ctx.moveTo(l, y); ctx.lineTo(r, y);
        var o = (y / 46) % 2 ? 0 : 45;
        for (var x = Math.floor((l + camX) / 90) * 90 - camX + o; x < r; x += 90) { ctx.moveTo(x, y); ctx.lineTo(x, y + 46); }
      }
      ctx.stroke();
    }
    [a, b].forEach(function (ex) {
      if (ex < -200 || ex > viewW + 200) return;
      ctx.fillStyle = '#8d8a84';
      ctx.beginPath();
      ctx.moveTo(ex - 120, GROUND); ctx.lineTo(ex - 120, 250); ctx.arc(ex, 250, 120, Math.PI, 0); ctx.lineTo(ex + 120, GROUND);
      ctx.lineTo(ex + 90, GROUND); ctx.lineTo(ex + 90, 250); ctx.arc(ex, 250, 90, 0, Math.PI, true); ctx.lineTo(ex - 90, GROUND);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(50,48,45,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var k = 0; k <= 8; k++) { var an = Math.PI + k * Math.PI / 8; ctx.moveTo(ex + Math.cos(an) * 90, 250 + Math.sin(an) * 90); ctx.lineTo(ex + Math.cos(an) * 120, 250 + Math.sin(an) * 120); }
      ctx.stroke();
    });
  }
  // 川（2-4）：のりばから おりばまで 地面が 水に なる。波は ながれに そって 左へ
  function drawRiverBed(st, camX) {
    var rv = st.river;
    var a = rv.x0 - camX, b = rv.x1 - camX;
    if (b < -120 || a > viewW + 120) return;
    var l = Math.max(a, -10), r = Math.min(b, viewW + 10);
    if (r > l) {
      ctx.fillStyle = '#6aa7cf';
      ctx.fillRect(l, GROUND + 2, r - l, VH - GROUND);
      ctx.fillStyle = '#5b97c0';
      ctx.fillRect(l, GROUND + 40, r - l, VH - GROUND);
      ctx.strokeStyle = 'rgba(240,248,255,0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      var span = 80, flow = S.t * 140;
      var i0 = Math.floor((camX + flow + l) / span) - 1, i1 = Math.floor((camX + flow + r) / span) + 1;
      ctx.beginPath();
      for (var i = i0; i <= i1; i++) {
        var x = i * span - flow - camX + hash(i) * 30;
        if (x < l || x > r - 20) continue;
        var y = GROUND + 14 + hash(i + 3) * 90;
        ctx.moveTo(x, y); ctx.lineTo(x + 18 + hash(i + 5) * 16, y);
      }
      ctx.stroke();
    }
    // のりば・おりば（木の さんばし）
    [[a - 100, a + 14], [b - 14, b + 100]].forEach(function (d) {
      if (d[1] < -20 || d[0] > viewW + 20) return;
      ctx.fillStyle = '#8f6b4c';
      ctx.fillRect(d[0] + 10, GROUND, 10, 60); ctx.fillRect(d[1] - 20, GROUND, 10, 60);
      ctx.fillStyle = '#c29a70';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.fillRect(d[0], GROUND - 2, d[1] - d[0], 12); ctx.strokeRect(d[0], GROUND - 2, d[1] - d[0], 12);
    });
  }
  // いかだ（のって いい もの）：まるたを ならべて なわで しばった もの
  function drawRaft(st, camX, meX) {
    var x = raftX(st, meX) - camX;
    if (x < -RAFT_W || x > viewW + RAFT_W) return;
    var y = GROUND + 1 + Math.sin(S.t * 3) * 2;
    var l = x - RAFT_W / 2;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.fillStyle = '#b8875a';
    roundRect(l, y, RAFT_W, 13, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a07048';
    roundRect(l + 6, y + 11, RAFT_W - 12, 11, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e6cfa6';
    ctx.beginPath(); ctx.ellipse(l + 6, y + 6.5, 4, 6, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e8d6a8';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(l + 30, y); ctx.lineTo(l + 30, y + 22); ctx.moveTo(l + RAFT_W - 30, y); ctx.lineTo(l + RAFT_W - 30, y + 22); ctx.stroke();
    // まわりの しぶき
    ctx.fillStyle = 'rgba(240,248,255,0.8)';
    ctx.beginPath(); ctx.ellipse(l + RAFT_W + 4, y + 18, 12, 4, 0, 0, 6.2832); ctx.ellipse(l - 4, y + 18, 9, 3, 0, 0, 6.2832); ctx.fill();
  }
  // 川の 岩（よける もの）：こい はいいろ。水の ところに 白い あわ
  function drawRiverRock(x, w, h) {
    drawStone(x, w, h);
    ctx.fillStyle = 'rgba(240,248,255,0.9)';
    ctx.beginPath(); ctx.ellipse(x + w / 2, GROUND + 3, w / 2 + 10, 6, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
  }

  // よると トンネル（2-5）：くらく する。ひよこ・ほたる・アイテムの まわりは あかるい。
  // くらい ところの しょうがいぶつは ふちが ひかる
  var darkCv = null, darkCtx = null;
  function drawNight(st, camX, meX, meY) {
    if (!st || (!st.night && !st.tunnel)) return;
    var nk = nightOf(st, meX), tk = tunnelDark(st, meX);
    if (S.goal) tk = 0;
    var a = Math.max(nk * 0.3, tk * 0.62);
    if (a < 0.01) return;
    var sc = 0.25, W = Math.ceil((viewW + 2) * sc), H = Math.ceil(VH * sc);
    if (!darkCv) { darkCv = document.createElement('canvas'); darkCtx = darkCv.getContext('2d'); }
    if (!darkCtx) return;
    if (darkCv.width !== W || darkCv.height !== H) { darkCv.width = W; darkCv.height = H; }
    var d = darkCtx;
    d.setTransform(1, 0, 0, 1, 0, 0);
    d.globalCompositeOperation = 'source-over';
    d.clearRect(0, 0, W, H);
    d.fillStyle = 'rgba(16,20,44,' + a.toFixed(3) + ')';
    d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'destination-out';
    d.setTransform(sc, 0, 0, sc, 0, 0);
    function hole(x, y, r, k) {
      if (x < -r || x > viewW + r) return;
      var g = d.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,' + k + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g;
      d.fillRect(x - r, y - r, r * 2, r * 2);
    }
    hole(meX - camX, meY - 30, 170, 0.85);
    var fl = flyPos(st, camX);
    fl.forEach(function (f) { hole(f.x, f.y, 70, 0.6); });
    st.items.forEach(function (it) { if (!it.got && it.x > camX - 40 && it.x < camX + viewW + 40) hole(it.x - camX, it.y - (it.kind === 'maigo' ? 20 : 0), 46, 0.7); });
    st.obs.forEach(function (o) { if (o.glow) hole(o.x + o.w / 2 - camX, GROUND - o.h / 2, 80, 0.45); });
    hole(st.len - camX, GROUND - 70, 220, 0.85);
    d.globalCompositeOperation = 'source-over';
    ctx.drawImage(darkCv, 0, 0, W, H, 0, 0, W / sc, H / sc);

    // ほたる と ひかる ふち
    var vis = clamp(Math.max(nk * 1.3 - 0.3, tk * 1.5), 0, 1);
    if (vis <= 0) return;
    ctx.globalAlpha = vis;
    ctx.lineJoin = 'round';
    st.obs.forEach(function (o) {
      if (!o.glow || o.x > camX + viewW + 40 || o.x + o.w < camX - 40) return;
      ctx.strokeStyle = 'rgba(246,232,140,0.35)';
      ctx.lineWidth = 9;
      rimPath(o, o.x - camX); ctx.stroke();
      ctx.strokeStyle = '#f6e88c';
      ctx.lineWidth = 3;
      rimPath(o, o.x - camX); ctx.stroke();
    });
    fl.forEach(function (f) {
      ctx.fillStyle = 'rgba(246,236,140,0.3)';
      ctx.beginPath(); ctx.arc(f.x, f.y, 11 + f.p * 4, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#fbf3b0';
      ctx.beginPath(); ctx.arc(f.x, f.y, 3.5 + f.p, 0, 6.2832); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  function flyPos(st, camX) {
    var out = [], t = S.t;
    for (var i = 0; i < st.flies.length; i++) {
      var f = st.flies[i];
      if (f.x < camX - 60 || f.x > camX + viewW + 60) continue;
      out.push({ x: f.x - camX + Math.sin(t * f.sp + f.ph) * 18, y: f.y + Math.cos(t * f.sp * 1.3 + f.ph) * 12, p: 0.5 + 0.5 * Math.sin(t * 3 * f.sp + f.ph) });
    }
    return out;
  }
  // しょうがいぶつの ふちの 形（ひかる 線を かく ため）
  function rimPath(o, x) {
    var w = o.w, h = o.h;
    ctx.beginPath();
    if (o.kind === 'stone') {
      ctx.moveTo(x + 2, GROUND);
      ctx.bezierCurveTo(x - 2, GROUND - h * 0.7, x + w * 0.2, GROUND - h, x + w * 0.52, GROUND - h);
      ctx.bezierCurveTo(x + w * 0.86, GROUND - h, x + w + 2, GROUND - h * 0.55, x + w - 1, GROUND);
    } else if (o.kind === 'stump') {
      ctx.moveTo(x - 5, GROUND); ctx.quadraticCurveTo(x + 2, GROUND - 6, x + 2, GROUND - h);
      ctx.lineTo(x + w - 2, GROUND - h); ctx.quadraticCurveTo(x + w - 2, GROUND - 6, x + w + 5, GROUND);
    } else {
      ctx.ellipse(x + w / 2, GROUND + 4, w / 2, 10, 0, 0, 6.2832);
    }
  }

  // ---------- ワールド2 の けしき（へいめん） ----------
  // なすの 山（なだらかで、てっぺんが すこし けずれた 形）
  function drawNasu(off) {
    var x = viewW * 0.55 - (off % (viewW * 2.2));
    if (x < -viewW * 0.6) x += viewW * 2.2;
    ctx.fillStyle = '#b7c8d3';
    ctx.beginPath();
    ctx.moveTo(x - 420, 350);
    ctx.quadraticCurveTo(x - 220, 300, x - 90, 175);
    ctx.lineTo(x - 30, 150); ctx.lineTo(x + 40, 160);
    ctx.quadraticCurveTo(x + 230, 280, x + 480, 350);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9d6de';
    ctx.beginPath();
    ctx.moveTo(x + 120, 350);
    ctx.quadraticCurveTo(x + 260, 250, x + 330, 235);
    ctx.quadraticCurveTo(x + 420, 270, x + 620, 350);
    ctx.closePath();
    ctx.fill();
  }
  // ビニールハウス（いちごばたけ）
  function drawGreenhouses(off) {
    var span = 330;
    var i0 = Math.floor((off - 200) / span), i1 = Math.floor((off + viewW + 200) / span);
    for (var i = i0; i <= i1; i++) {
      if (hash(i + 13) < 0.2) continue;
      var x = i * span + hash(i) * 60 - off, w = 220, base = 415, h = 92;
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.strokeStyle = '#b6c4c4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, base); ctx.lineTo(x, base - h * 0.45);
      ctx.quadraticCurveTo(x + w / 2, base - h * 1.25, x + w, base - h * 0.45);
      ctx.lineTo(x + w, base);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(182,196,196,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (var k = 1; k < 5; k++) { var fx = x + w * k / 5; ctx.moveTo(fx, base); ctx.lineTo(fx, base - h * 0.45 - Math.sin(k / 5 * Math.PI) * h * 0.36); }
      ctx.stroke();
      // 中に みどり
      ctx.fillStyle = 'rgba(143,184,128,0.55)';
      ctx.fillRect(x + 8, base - 16, w - 16, 14);
    }
  }
  // いちごの うね（つちの もりあがりに みどりの はっぱと あかい いちご）
  function drawBerryRows(off) {
    ctx.fillStyle = '#cfa985';
    ctx.fillRect(0, 446, viewW + 2, 26);
    var span = 46;
    var i0 = Math.floor((off - 40) / span), i1 = Math.floor((off + viewW + 40) / span);
    for (var i = i0; i <= i1; i++) {
      var x = i * span + hash(i + 3) * 14 - off;
      ctx.fillStyle = hash(i + 9) < 0.5 ? '#86b077' : '#79a56c';
      ctx.beginPath(); ctx.arc(x, 446, 17, Math.PI, 0); ctx.fill();
      if (hash(i + 5) < 0.6) {
        ctx.fillStyle = '#e0605a';
        ctx.beginPath(); ctx.ellipse(x + 8, 452, 5, 6.5, 0, 0, 6.2832); ctx.fill();
      }
    }
  }
  // あかい やねの 牛舎と サイロ
  function drawBarns(off) {
    var span = 900;
    var i0 = Math.floor((off - 300) / span), i1 = Math.floor((off + viewW + 300) / span);
    for (var i = i0; i <= i1; i++) {
      var x = i * span + hash(i + 2) * 300 - off, base = 410;
      ctx.fillStyle = '#e9ddc8';
      ctx.fillRect(x, base - 60, 110, 60);
      ctx.fillStyle = '#b8695c';
      ctx.beginPath(); ctx.moveTo(x - 10, base - 58); ctx.lineTo(x + 55, base - 98); ctx.lineTo(x + 120, base - 58); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a5584c';
      ctx.fillRect(x + 42, base - 38, 26, 38);
      ctx.fillStyle = '#d9d4c8';
      ctx.fillRect(x + 126, base - 92, 34, 92);
      ctx.fillStyle = '#9fb2be';
      ctx.beginPath(); ctx.arc(x + 143, base - 92, 17, Math.PI, 0); ctx.fill();
      // とおくの うし（白黒の 小さな かたち）
      for (var k = 0; k < 3; k++) {
        var cx = x + 220 + k * 120 + hash(i * 3 + k) * 60, cy = base - 6;
        ctx.fillStyle = '#fbf8f0';
        ctx.beginPath(); ctx.ellipse(cx, cy, 15, 8, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#4a4744';
        ctx.beginPath(); ctx.ellipse(cx - 4, cy - 2, 5, 4, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#fbf8f0';
        ctx.beginPath(); ctx.ellipse(cx + 15, cy - 4, 6, 5, 0, 0, 6.2832); ctx.fill();
      }
    }
  }
  // ぼくじょうの さく と まるい ほしくさ
  function drawRanchFence(off) {
    var span = 120, top = 420;
    var i0 = Math.floor((off - 40) / span) - 1, i1 = Math.floor((off + viewW + 40) / span) + 1;
    ctx.fillStyle = '#f3ece0';
    for (var i = i0; i <= i1; i++) {
      var x = i * span - off;
      ctx.fillRect(x - 4, top, 8, 472 - top);
    }
    ctx.fillRect(0, top + 8, viewW + 2, 6);
    ctx.fillRect(0, top + 26, viewW + 2, 6);
    span = 520;
    i0 = Math.floor((off - 60) / span); i1 = Math.floor((off + viewW + 60) / span);
    for (var j = i0; j <= i1; j++) {
      if (hash(j + 41) < 0.4) continue;
      var bx = j * span + hash(j + 42) * 200 - off;
      ctx.fillStyle = '#e8cf8a';
      ctx.beginPath(); ctx.ellipse(bx, 450, 24, 21, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#cdb06a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(bx, 450, 13, 11, 0, 0, 6.2832); ctx.stroke();
    }
  }
  // すぎの 木（まっすぐ 高い みき。上の ほうに とがった はっぱ）
  function drawCedars(off, sc, leaf, trunk, span) {
    var i0 = Math.floor((off - 120) / span) - 1, i1 = Math.floor((off + viewW + 120) / span) + 1;
    var base = sc < 1 ? 410 : 440;
    for (var i = i0; i <= i1; i++) {
      var x = i * span + hash(i + (sc < 1 ? 70 : 80)) * span * 0.35 - off;
      var tw = 18 * sc, h = (sc < 1 ? 300 : 460) * (0.9 + hash(i + 5) * 0.2);
      ctx.fillStyle = trunk;
      ctx.beginPath();
      ctx.moveTo(x - tw, base); ctx.lineTo(x - tw * 0.6, base - h); ctx.lineTo(x + tw * 0.6, base - h); ctx.lineTo(x + tw, base);
      ctx.closePath(); ctx.fill();
      if (sc >= 1) {
        ctx.strokeStyle = 'rgba(80,60,45,0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - 5, base - 10); ctx.lineTo(x - 3, base - h * 0.5); ctx.moveTo(x + 7, base - 20); ctx.lineTo(x + 5, base - h * 0.45); ctx.stroke();
      }
      ctx.fillStyle = leaf;
      for (var k = 0; k < 3; k++) {
        var cy = base - h + 30 * sc + k * 55 * sc, cw = (34 + k * 16) * sc;
        ctx.beginPath(); ctx.moveTo(x, cy - 70 * sc); ctx.lineTo(x + cw, cy + 20 * sc); ctx.lineTo(x - cw, cy + 20 * sc); ctx.closePath(); ctx.fill();
      }
    }
  }
  // こもれび（ななめの やさしい 光）
  function drawSunbeams(off) {
    var span = 380;
    var i0 = Math.floor((off - 200) / span), i1 = Math.floor((off + viewW + 200) / span);
    ctx.fillStyle = 'rgba(255,250,225,0.22)';
    for (var i = i0; i <= i1; i++) {
      var x = i * span + hash(i + 33) * 120 - off;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 50, 0); ctx.lineTo(x + 170, 470); ctx.lineTo(x + 90, 470); ctx.closePath(); ctx.fill();
    }
  }

  function drawRiver(off) {
    ctx.fillStyle = '#b9d6e6';
    ctx.fillRect(0, 432, viewW + 2, 40);
    ctx.strokeStyle = 'rgba(255,253,247,0.8)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    var span = 90;
    var i0 = Math.floor(off / span) - 1;
    var i1 = Math.floor((off + viewW) / span) + 1;
    ctx.beginPath();
    for (var i = i0; i <= i1; i++) {
      var x = i * span + hash(i) * 50 - off;
      var y = 442 + hash(i + 4) * 22;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 16 + hash(i + 8) * 14, y);
    }
    ctx.stroke();
    // あし（くさ）
    ctx.strokeStyle = '#8fb07e';
    ctx.lineWidth = 3;
    span = 150;
    i0 = Math.floor(off / span) - 1;
    i1 = Math.floor((off + viewW) / span) + 1;
    ctx.beginPath();
    for (var j = i0; j <= i1; j++) {
      if (hash(j + 30) < 0.4) continue;
      var rx = j * span + hash(j + 31) * 80 - off;
      for (var q = 0; q < 3; q++) {
        ctx.moveTo(rx + q * 7, 470);
        ctx.quadraticCurveTo(rx + q * 7 - 4, 450, rx + q * 7 + (q - 1) * 6, 428 - hash(j + q) * 12);
      }
    }
    ctx.stroke();
  }

  function drawGround(camX, th) {
    ctx.fillStyle = th.dirt;
    ctx.fillRect(0, GROUND, viewW + 2, VH - GROUND);
    // つちの もよう
    ctx.fillStyle = th.dirtDot;
    var span = 70;
    var i0 = Math.floor(camX / span) - 1;
    var i1 = Math.floor((camX + viewW) / span) + 1;
    var i;
    for (i = i0; i <= i1; i++) {
      var x = i * span + hash(i) * 40 - camX;
      var y = GROUND + 34 + hash(i + 9) * 80;
      ctx.beginPath();
      ctx.ellipse(x, y, 8 + hash(i + 3) * 8, 3.5, 0, 0, 6.2832);
      ctx.fill();
    }
    // くさの ふち
    ctx.fillStyle = th.grass;
    ctx.fillRect(0, GROUND - 2, viewW + 2, 14);
    span = 34;
    i0 = Math.floor(camX / span) - 1;
    i1 = Math.floor((camX + viewW) / span) + 1;
    ctx.beginPath();
    for (i = i0; i <= i1; i++) {
      var gx = i * span - camX;
      ctx.moveTo(gx + span, GROUND + 12);
      ctx.arc(gx + span / 2, GROUND + 12, span / 2, 0, Math.PI);
    }
    ctx.fill();
    // くさ
    ctx.strokeStyle = th.grassDark;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    span = 110;
    i0 = Math.floor(camX / span) - 1;
    i1 = Math.floor((camX + viewW) / span) + 1;
    ctx.beginPath();
    for (i = i0; i <= i1; i++) {
      if (hash(i + 40) < 0.3) continue;
      var tx = i * span + hash(i + 41) * 60 - camX;
      ctx.moveTo(tx - 6, GROUND - 1); ctx.lineTo(tx - 9, GROUND - 13);
      ctx.moveTo(tx, GROUND - 1); ctx.lineTo(tx, GROUND - 17);
      ctx.moveTo(tx + 6, GROUND - 1); ctx.lineTo(tx + 9, GROUND - 12);
    }
    ctx.stroke();
    // おはな
    if (th.deco === 'flower' || th.deco === 'flag') {
      span = th.deco === 'flower' ? 80 : 130;
      i0 = Math.floor(camX / span) - 1;
      i1 = Math.floor((camX + viewW) / span) + 1;
      var cols = ['#f2b8c6', '#f3cf63', '#fffdf7', '#d9b8e0'];
      for (i = i0; i <= i1; i++) {
        if (hash(i + 60) < 0.3) continue;
        var fx = i * span + hash(i + 61) * 50 - camX;
        var fy = GROUND - 12 - hash(i + 62) * 8;
        ctx.strokeStyle = th.grassDark;
        ctx.beginPath(); ctx.moveTo(fx, GROUND); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = cols[Math.floor(hash(i + 63) * 4)];
        for (var p = 0; p < 5; p++) {
          var a = p / 5 * 6.2832;
          ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4, 0, 6.2832); ctx.fill();
        }
        ctx.fillStyle = '#e0a24f';
        ctx.beginPath(); ctx.arc(fx, fy, 3, 0, 6.2832); ctx.fill();
      }
    }
  }

  function drawHouse(dx, goal) {
    if (dx < -200 || dx > viewW + 200) return;
    var x = dx - 80, w = 160, top = GROUND - 120;
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    // えんとつ
    ctx.fillStyle = '#c8a98a';
    ctx.fillRect(x + w - 46, top - 58, 22, 46);
    ctx.strokeRect(x + w - 46, top - 58, 22, 46);
    // かべ
    ctx.fillStyle = '#fff4dc';
    ctx.fillRect(x + 8, top, w - 16, 120);
    ctx.strokeRect(x + 8, top, w - 16, 120);
    // やね
    ctx.fillStyle = '#c8665a';
    ctx.beginPath();
    ctx.moveTo(x - 14, top + 6);
    ctx.lineTo(x + w / 2, top - 70);
    ctx.lineTo(x + w + 14, top + 6);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // まどの あかり
    var lit = goal ? clamp((goal.t - 0.4) / 0.4, 0, 1) : 0;
    ctx.fillStyle = lit > 0 ? 'rgb(' + Math.round(246 + 9 * lit) + ',' + Math.round(231 + 4 * lit) + ',' + Math.round(200 - 60 * lit) + ')' : '#f6e7c8';
    ctx.beginPath(); ctx.arc(x + w - 36, top + 42, 17, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w - 53, top + 42); ctx.lineTo(x + w - 19, top + 42);
    ctx.moveTo(x + w - 36, top + 25); ctx.lineTo(x + w - 36, top + 59);
    ctx.stroke();
    // まるい まど（やね）
    ctx.fillStyle = '#f6e7c8';
    ctx.beginPath(); ctx.arc(x + w / 2, top - 22, 11, 0, 6.2832); ctx.fill(); ctx.stroke();
    // ドア（ここが ゴール）
    ctx.fillStyle = '#b88a5e';
    ctx.beginPath();
    ctx.moveTo(dx - 24, GROUND);
    ctx.lineTo(dx - 24, GROUND - 52);
    ctx.arc(dx, GROUND - 52, 24, Math.PI, 0);
    ctx.lineTo(dx + 24, GROUND);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(dx + 13, GROUND - 38, 3.2, 0, 6.2832); ctx.fill();
    // はなの うえきばち
    ctx.fillStyle = '#d99a6c';
    ctx.beginPath();
    ctx.moveTo(x + 18, GROUND - 24); ctx.lineTo(x + 46, GROUND - 24); ctx.lineTo(x + 42, GROUND); ctx.lineTo(x + 22, GROUND);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2b8c6';
    ctx.beginPath(); ctx.arc(x + 26, GROUND - 32, 7, 0, 6.2832); ctx.arc(x + 38, GROUND - 34, 7, 0, 6.2832); ctx.fill();
    // ゴールの はた
    ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.moveTo(x - 30, GROUND); ctx.lineTo(x - 30, GROUND - 100); ctx.stroke();
    ctx.fillStyle = '#f3cf63';
    ctx.beginPath(); ctx.moveTo(x - 30, GROUND - 100); ctx.lineTo(x + 6, GROUND - 88); ctx.lineTo(x - 30, GROUND - 76); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  function drawObstacles(st, camX) {
    var x0 = camX - 120, x1 = camX + viewW + 40;
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    for (var i = 0; i < st.obs.length; i++) {
      var o = st.obs[i];
      if (o.x > x1) break;
      if (o.x + o.w < x0) continue;
      var x = o.x - camX;
      if (o.pond) continue;
      if (o.kind === 'stone') drawStone(x, o.w, o.h);
      else if (o.kind === 'stump') drawStump(x, o.w, o.h);
      else if (o.kind === 'cow') drawCow(x, o.w, o.h, o.face, o.step || 0);
      else if (o.kind === 'rrock') drawRiverRock(x, o.w, o.h);
      else drawPuddle(x, o.w);
    }
  }

  function drawStone(x, w, h) {
    ctx.fillStyle = '#bdb8ae';
    ctx.beginPath();
    ctx.moveTo(x + 2, GROUND);
    ctx.bezierCurveTo(x - 2, GROUND - h * 0.7, x + w * 0.2, GROUND - h, x + w * 0.52, GROUND - h);
    ctx.bezierCurveTo(x + w * 0.86, GROUND - h, x + w + 2, GROUND - h * 0.55, x + w - 1, GROUND);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dcd8cf';
    ctx.beginPath(); ctx.ellipse(x + w * 0.36, GROUND - h * 0.68, 7, 4, -0.4, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#a7c39a';
    ctx.beginPath(); ctx.ellipse(x + w * 0.7, GROUND - 3, 8, 4, 0, Math.PI, 0); ctx.fill();
  }

  function drawStump(x, w, h) {
    var top = GROUND - h;
    ctx.fillStyle = '#c09366';
    ctx.beginPath();
    ctx.moveTo(x - 5, GROUND);
    ctx.quadraticCurveTo(x + 2, GROUND - 6, x + 2, top);
    ctx.lineTo(x + w - 2, top);
    ctx.quadraticCurveTo(x + w - 2, GROUND - 6, x + w + 5, GROUND);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#a17650';
    ctx.beginPath();
    ctx.moveTo(x + 14, top + 12); ctx.lineTo(x + 14, GROUND - 6);
    ctx.moveTo(x + w - 16, top + 16); ctx.lineTo(x + w - 16, GROUND - 4);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#e8cf9e';
    ctx.beginPath(); ctx.ellipse(x + w / 2, top, w / 2 - 2, 8, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c09366';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x + w / 2, top, w / 4, 4, 0, 0, 6.2832); ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    // はっぱ
    ctx.fillStyle = '#9fc28f';
    ctx.beginPath(); ctx.ellipse(x + w - 4, top - 8, 9, 5, -0.6, 0, 6.2832); ctx.fill(); ctx.stroke();
  }

  // うし（よける もの）：白に くろい もよう。こい 線で ふちどり。ゆっくり あるく
  function drawCow(x, w, h, face, step) {
    ctx.save();
    ctx.translate(x + w / 2, GROUND);
    ctx.scale(face, 1);
    var leg = Math.sin(step * 6);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    // あし
    ctx.fillStyle = '#f4efe4';
    [[-30, leg], [-16, -leg], [16, leg], [30, -leg]].forEach(function (l) {
      ctx.save(); ctx.translate(l[0], -16); ctx.rotate(l[1] * 0.18);
      ctx.fillRect(-4.5, 0, 9, 16); ctx.strokeRect(-4.5, 0, 9, 16);
      ctx.fillStyle = INK; ctx.fillRect(-4.5, 12, 9, 4); ctx.fillStyle = '#f4efe4';
      ctx.restore();
    });
    // からだ
    ctx.fillStyle = '#fbf8f0';
    ctx.beginPath(); ctx.ellipse(-2, -32, 42, 19, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a4744';
    ctx.beginPath(); ctx.ellipse(-18, -36, 12, 9, 0.4, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -26, 9, 7, -0.3, 0, 6.2832); ctx.fill();
    // しっぽ
    ctx.beginPath(); ctx.moveTo(-43, -38); ctx.quadraticCurveTo(-52, -30, -48, -20); ctx.stroke();
    // あたま
    ctx.fillStyle = '#fbf8f0';
    ctx.beginPath(); ctx.ellipse(40, -42, 15, 13, 0.2, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2c0b8';
    ctx.beginPath(); ctx.ellipse(48, -36, 9, 7, 0.2, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(38, -46, 2.4, 0, 6.2832); ctx.fill();
    // つの・みみ
    ctx.fillStyle = '#efe3c4';
    ctx.beginPath(); ctx.moveTo(33, -53); ctx.lineTo(30, -62); ctx.lineTo(38, -55); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbf8f0';
    ctx.beginPath(); ctx.ellipse(26, -48, 7, 4, -0.5, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // うごく くも（のれる もの）：白くて まるい。下に うすい かげ。のると すこし しずむ
  function drawCloudSteps(st, camX) {
    for (var i = 0; i < st.clouds.length; i++) {
      var c = st.clouds[i];
      var x = c.x - camX;
      if (x > viewW + 40 || x + c.w < -40) continue;
      var top = cloudTop(c, S.t) + c.squish * 6;
      var cx = x + c.w / 2, cy = top + 14;
      ctx.fillStyle = 'rgba(61,58,53,0.10)';
      ctx.beginPath(); ctx.ellipse(cx, GROUND + 3, c.w * 0.4, 6, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#dde8f1';
      ctx.beginPath(); ctx.ellipse(cx, cy + 8, c.w / 2, 14, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = '#a9bfd1';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, c.w / 2, 15, 0, 0, 6.2832);
      ctx.moveTo(cx - 30 + 26, cy - 8); ctx.arc(cx - 30, cy - 8, 26, 0, 6.2832);
      ctx.moveTo(cx + 34 + 22, cy - 6); ctx.arc(cx + 34, cy - 6, 22, 0, 6.2832);
      ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx, cy, c.w / 2, 15, 0, 0.15, Math.PI - 0.15); ctx.stroke();
      // にこにこ
      ctx.strokeStyle = '#8aa3b8';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx - 10, cy + 2, 3, 0, Math.PI); ctx.moveTo(cx + 16, cy + 2); ctx.arc(cx + 13, cy + 2, 3, 0, Math.PI); ctx.stroke();
    }
  }

  // かぜ：はっぱが かぜの むきに ながれる。入口に 矢じるしの かんばん
  //   おいかぜ（はやく なる）は 水色の かんばんで みぎ むき、むかいかぜ（おそく なる）は オレンジで ひだり むき
  function drawWind(st, camX) {
    for (var i = 0; i < st.winds.length; i++) {
      var w = st.winds[i];
      if (w.x1 - camX < -40 || w.x0 - camX > viewW + 80) continue;
      var L = w.x1 - w.x0;
      var sp = w.oi ? 560 : -300;
      var n = Math.round(L / 45);
      for (var k = 0; k < n; k++) {
        var lx = w.x0 + (((hash(k + i * 31) * L + sp * S.t * (0.8 + hash(k + 5) * 0.4)) % L) + L) % L;
        var sx = lx - camX;
        if (sx < -20 || sx > viewW + 20) continue;
        var u = (lx - w.x0) / L;
        var a = Math.min(1, u * 6, (1 - u) * 6);
        var ly = GROUND - 40 - hash(k + 17) * 250 + Math.sin(S.t * 3 + k) * 10;
        ctx.globalAlpha = 0.85 * a;
        ctx.strokeStyle = 'rgba(255,253,247,0.9)';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        var dir = w.oi ? -1 : 1;
        ctx.beginPath(); ctx.moveTo(sx + dir * 14, ly); ctx.lineTo(sx + dir * 48, ly + 2); ctx.stroke();
        ctx.save();
        ctx.translate(sx, ly);
        ctx.rotate(Math.sin(S.t * 6 + k) * 0.6 + (w.oi ? 0.3 : -0.3));
        ctx.fillStyle = k % 3 ? '#8fbf6a' : '#e0b660';
        ctx.beginPath(); ctx.ellipse(0, 0, 11, 5.5, 0, 0, 6.2832); ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      // かんばん
      var bx = w.x0 - camX;
      if (bx > -40 && bx < viewW + 40) drawWindSign(bx, w.oi);
    }
  }
  function drawWindSign(x, oi) {
    ctx.fillStyle = '#b08a64';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.fillRect(x - 4, GROUND - 70, 8, 70); ctx.strokeRect(x - 4, GROUND - 70, 8, 70);
    ctx.fillStyle = oi ? '#8cc3e6' : '#f0b27a';
    roundRect(x - 34, GROUND - 106, 68, 40, 12);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fffdf7';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    var d = oi ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(x - 14 * d, GROUND - 96); ctx.lineTo(x - 2 * d, GROUND - 86); ctx.lineTo(x - 14 * d, GROUND - 76);
    ctx.moveTo(x + 2 * d, GROUND - 96); ctx.lineTo(x + 14 * d, GROUND - 86); ctx.lineTo(x + 2 * d, GROUND - 76);
    ctx.stroke();
  }

  // いちご（2-1 で どんぐりの かわり）
  function drawBerry(x, y, rot, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#e0605a';
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.bezierCurveTo(-12, 9, -13, -2, -11, -6);
    ctx.bezierCurveTo(-8, -11, 8, -11, 11, -6);
    ctx.bezierCurveTo(13, -2, 12, 9, 0, 15);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8e3a0';
    [[-5, -2], [4, -3], [0, 4], [-4, 8], [5, 6]].forEach(function (d) { ctx.beginPath(); ctx.ellipse(d[0], d[1], 1.2, 1.8, 0, 0, 6.2832); ctx.fill(); });
    ctx.fillStyle = '#7fae6a';
    ctx.beginPath();
    ctx.moveTo(-9, -8); ctx.lineTo(-4, -10); ctx.lineTo(0, -15); ctx.lineTo(4, -10); ctx.lineTo(9, -8); ctx.lineTo(3, -6); ctx.lineTo(0, -7); ctx.lineTo(-3, -6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function drawBigBerry(x, y, t, ph) {
    var pulse = 0.5 + 0.5 * Math.sin(t * 4 + ph);
    ctx.fillStyle = 'rgba(253,220,210,' + (0.5 + pulse * 0.3).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(x, y, 34 + pulse * 3, 0, 6.2832); ctx.fill();
    drawBerry(x, y, Math.sin(t * 2 + ph) * 0.12, 1.7);
    sparkle(x + 24, y - 22, 5 + 2 * pulse, '#f3cf63');
    sparkle(x - 22, y + 18, 4 + 2 * (1 - pulse), '#f3cf63');
  }

  // 池：こい 青。ふちに あかるい 線を 入れて 形を わかりやすく
  function drawPuddle(x, w) {
    var cx = x + w / 2;
    ctx.fillStyle = '#2f5f8f';
    ctx.beginPath(); ctx.ellipse(cx, GROUND + 4, w / 2, 10, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = '#a9d0ee';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, GROUND + 4, w / 2 - 1.5, 8.5, 0, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = 'rgba(214,234,248,0.9)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.22, GROUND + 2); ctx.lineTo(x + w * 0.4, GROUND + 2);
    ctx.moveTo(x + w * 0.56, GROUND + 7); ctx.lineTo(x + w * 0.7, GROUND + 7);
    ctx.stroke();
    ctx.strokeStyle = INK;
  }

  function drawItems(st, camX) {
    var x0 = camX - 40, x1 = camX + viewW + 40;
    var t = S.t;
    for (var i = 0; i < st.items.length; i++) {
      var it = st.items[i];
      if (it.x > x1) break;
      if (it.got || it.x < x0) continue;
      var x = it.x - camX;
      var bob = Math.sin(t * 3 + it.ph) * 4;
      if (it.kind === 'acorn' && st.fruit) drawBerry(x, it.y + bob * 0.5, Math.sin(t * 2.4 + it.ph) * 0.15, 1.05);
      else if (it.kind === 'big' && st.fruit) drawBigBerry(x, it.y + bob * 0.6, t, it.ph);
      else if (it.kind === 'acorn') drawAcorn(x, it.y + bob * 0.5, Math.sin(t * 2.4 + it.ph) * 0.15);
      else if (it.kind === 'feather') drawFeatherItem(x, it.y + bob, t);
      else if (it.kind === 'big') drawBigAcorn(x, it.y + bob * 0.6, t, it.ph);
      else if (it.kind === 'maigo') drawMaigo(x, t, it.ph);
      else drawStarItem(x, it.y + bob, t);
    }
  }

  // おおきな どんぐり：ふつうの 1.7ばい。まわりが 金色に ひかる
  function drawBigAcorn(x, y, t, ph) {
    var pulse = 0.5 + 0.5 * Math.sin(t * 4 + ph);
    ctx.fillStyle = 'rgba(253,236,170,' + (0.5 + pulse * 0.3).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(x, y, 34 + pulse * 3, 0, 6.2832); ctx.fill();
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.7, 1.7);
    drawAcorn(0, 0, Math.sin(t * 2 + ph) * 0.12);
    ctx.restore();
    sparkle(x + 26, y - 24, 6 + pulse * 3, '#f0c75a');
    sparkle(x - 28, y + 14, 4 + (1 - pulse) * 3, '#f0c75a');
  }

  // まいごの ひよこ（まっている）：ちいさく、こちらを むいて ぴょこぴょこ。うえに「？」
  function drawMaigo(x, t, ph) {
    var hop = Math.max(0, Math.sin(t * 5 + ph)) * 6;
    drawChick(x, GROUND - hop, { phase: 0, air: hop > 1, vy: 0, squash: 0, star: 0, feather: 0, hit: null, alpha: 1, t: t, s: 0.58, flip: true });
    drawSmallBubble(x, GROUND - 52 - hop, '？');
  }
  function drawSmallBubble(x, y, text) {
    ctx.save();
    ctx.font = '700 22px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    roundRect(x - 18, y - 32, 36, 30, 12);
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.fillText(text, x, y - 16);
    ctx.restore();
  }

  // ついてくる ひよこ（ゴールで おうちに はいると きえる）
  function drawFollowers(camX, alpha) {
    var len = S.st.len;
    for (var k = S.followers.length - 1; k >= 0; k--) {
      var f = S.followers[k];
      var fx = f.px + (f.x - f.px) * alpha, fy = f.py + (f.y - f.py) * alpha;
      var a = S.goal ? clamp((len + 4 - fx) / 30, 0, 1) : 1;
      if (a <= 0) continue;
      drawChick(fx - camX, fy, { phase: f.phase, air: f.air, vy: 0, squash: 0, star: 0, feather: 0, hit: null, alpha: a, t: S.t, s: 0.58 });
    }
  }

  // ばねの はっぱ：あかるい 黄緑の まるい はっぱ（のって いい もの）と、下に ばね。上むきの やじるし
  function drawSprings(st, camX) {
    for (var i = 0; i < st.springs.length; i++) {
      var p = st.springs[i];
      var x = p.x - camX;
      if (x < -100 || x > viewW + 100) continue;
      var cx = x + p.w / 2;
      // はねた すぐあとは ぴょんと のびて、ゆれて もどる
      var ext = p.t < 0.6 ? Math.sin(p.t * 22) * Math.exp(-p.t * 6) * 12 : 0;
      var top = GROUND - 20 - ext;
      ctx.fillStyle = 'rgba(255,253,235,0.7)';
      ctx.beginPath(); ctx.ellipse(cx, GROUND + 2, p.w / 2 + 10, 9, 0, 0, 6.2832); ctx.fill();
      // ばね
      ctx.strokeStyle = '#8fae5e';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      var n = 4, hgt = GROUND - top;
      for (var q = 0; q <= n * 2; q++) {
        var yy = GROUND - q / (n * 2) * hgt;
        var xx = cx + (q % 2 ? 10 : -10);
        if (q) ctx.lineTo(xx, yy); else ctx.moveTo(cx, yy);
      }
      ctx.stroke();
      // はっぱ
      ctx.fillStyle = '#b7dc6e';
      ctx.strokeStyle = '#5f8a3a';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(cx, top, p.w / 2 + 4, 9, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e9f6c8';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - p.w / 2 + 6, top); ctx.lineTo(cx + p.w / 2 - 6, top); ctx.stroke();
      // 上むきの やじるし（ここで はねるよ）
      var bob = Math.sin(S.t * 5 + i) * 3;
      ctx.fillStyle = 'rgba(255,253,247,0.95)';
      ctx.strokeStyle = '#5f8a3a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, top - 34 + bob); ctx.lineTo(cx + 11, top - 20 + bob); ctx.lineTo(cx + 4, top - 20 + bob);
      ctx.lineTo(cx + 4, top - 12 + bob); ctx.lineTo(cx - 4, top - 12 + bob); ctx.lineTo(cx - 4, top - 20 + bob);
      ctx.lineTo(cx - 11, top - 20 + bob); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }

  // はすの はっぱの いけ：こい 青の いけ（よける ところ）に、みどりの はっぱ（のれる ところ）が うかぶ
  function drawPonds(st, camX) {
    for (var i = 0; i < st.ponds.length; i++) {
      var pd = st.ponds[i];
      if (pd.x1 - camX < -60 || pd.x0 - camX > viewW + 60) continue;
      var x0 = pd.x0 - camX, x1 = pd.x1 - camX, cx = (x0 + x1) / 2, rx = (x1 - x0) / 2;
      ctx.fillStyle = '#2f5f8f';
      ctx.beginPath(); ctx.ellipse(cx, GROUND + 6, rx, 17, 0, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = '#a9d0ee';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, GROUND + 6, rx - 1.5, 15.5, 0, 0, 6.2832); ctx.stroke();
      pd.pads.forEach(function (p, k) {
        var px = p.x - camX + p.w / 2;
        var dip = p.dip * 3 + Math.sin(S.t * 2 + k) * 1;
        var w = p.w / 2 - 4;
        // はっぱ（すこし きれこみ）
        ctx.fillStyle = '#7fbf6a';
        ctx.strokeStyle = '#3f7a3a';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(px, GROUND + 1 + dip, w, 11, 0, 0.25, 6.2832 - 0.25);
        ctx.lineTo(px, GROUND + 1 + dip);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(233,246,200,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(px, GROUND + 1 + dip, w - 6, 5, 0, Math.PI + 0.3, 6.2832 - 0.3); ctx.stroke();
        // ちいさな ピンクの はな
        if (k === 0) {
          ctx.fillStyle = '#f2b8c6';
          ctx.beginPath(); ctx.arc(px - w * 0.55, GROUND - 4 + dip, 5, 0, 6.2832); ctx.fill();
        }
      });
    }
  }

  function drawAcorn(x, y, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#c98d4e';
    ctx.beginPath(); ctx.ellipse(0, 3, 9.5, 11.5, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,253,247,0.55)';
    ctx.beginPath(); ctx.ellipse(-3.5, 4, 2.4, 4, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#8a6a45';
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.quadraticCurveTo(-12, -12, 0, -12);
    ctx.quadraticCurveTo(12, -12, 12, -2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(1, -17); ctx.stroke();
    ctx.restore();
  }

  function drawFeatherItem(x, y, t) {
    ctx.fillStyle = 'rgba(225,237,246,0.85)';
    ctx.beginPath(); ctx.arc(x, y, 26 + Math.sin(t * 4) * 2, 0, 6.2832); ctx.fill();
    drawFeather(x, y, 1, -0.5);
  }

  function drawFeather(x, y, s, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#6f97b8';
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.bezierCurveTo(12, -12, 12, 8, 0, 18);
    ctx.bezierCurveTo(-12, 8, -12, -12, 0, -20);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 24); ctx.stroke();
    ctx.restore();
  }

  function starPath(x, y, r1, r2, rot) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? r2 : r1;
      var a = rot - Math.PI / 2 + i * Math.PI / 5;
      if (i) ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      else ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
  }

  function drawStarItem(x, y, t) {
    ctx.fillStyle = 'rgba(253,240,196,0.9)';
    ctx.beginPath(); ctx.arc(x, y, 26 + Math.sin(t * 4) * 2, 0, 6.2832); ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.fillStyle = '#f3cf63';
    ctx.lineJoin = 'round';
    starPath(x, y, 19, 8.5, Math.sin(t * 2) * 0.2);
    ctx.fill(); ctx.stroke();
  }

  function sparkle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
  }

  // ひよこ（まるい からだ・みじかい あし・あたまに 3本の け）
  function drawChick(x, fy, o) {
    var air = o.air;
    var lift = GROUND - fy;
    // かげ
    var sh = clamp(1 - lift / 300, 0.3, 1);
    var csc = o.s || 1;   // 大きさ（まいごの ひよこは 小さい）
    ctx.fillStyle = 'rgba(61,58,53,0.14)';
    ctx.beginPath(); ctx.ellipse(x, GROUND + 3, 22 * sh * csc, 5 * sh * csc, 0, 0, 6.2832); ctx.fill();

    ctx.save();
    ctx.globalAlpha = o.alpha;
    ctx.translate(x, fy);
    if (csc !== 1 || o.flip) ctx.scale(o.flip ? -csc : csc, csc);

    // ほし：やさしく ひかる
    if (o.star > 0) {
      var pulse = 0.5 + 0.5 * Math.sin(o.t * 6);
      ctx.fillStyle = 'rgba(253,236,170,' + (0.45 + pulse * 0.25).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(0, -28, 42 + pulse * 4, 0, 6.2832); ctx.fill();
      for (var s = 0; s < 4; s++) {
        var a = o.t * 2.2 + s * Math.PI / 2;
        sparkle(Math.cos(a) * 40, -28 + Math.sin(a) * 36, 6 + 2 * Math.sin(o.t * 8 + s), '#f0c75a');
      }
    }

    var bob = air ? 0 : Math.abs(Math.sin(o.phase)) * 3;
    var sq = o.squash > 0 ? 1 + o.squash * 1.2 : 1;
    var stretch = air ? clamp(1 + (-o.vy) / 6000, 0.92, 1.1) : 1;
    var wob = o.hit ? Math.sin(o.hit.t * 18) * 0.12 * Math.max(0, 1 - o.hit.t * 1.6) : 0;

    // あし
    ctx.strokeStyle = '#d99a4c';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (air || o.hit) {
      ctx.moveTo(-6, -8); ctx.lineTo(-9, -1);
      ctx.moveTo(6, -8); ctx.lineTo(4, -1);
    } else {
      var l1 = Math.sin(o.phase) * 8, l2 = -l1;
      ctx.moveTo(-5, -9); ctx.lineTo(-5 + l1, -1 + Math.max(0, -l1) * -0.4);
      ctx.moveTo(6, -9); ctx.lineTo(6 + l2, -1 + Math.max(0, -l2) * -0.4);
    }
    ctx.stroke();

    ctx.translate(0, -bob);
    ctx.rotate(wob);
    ctx.scale(sq * (1 / stretch), (1 / sq) * stretch);

    ctx.lineWidth = 2.6;
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';

    // しっぽ
    ctx.fillStyle = '#f2cd5a';
    ctx.beginPath();
    ctx.moveTo(-20, -36); ctx.lineTo(-33, -40); ctx.lineTo(-24, -27); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // からだ
    ctx.fillStyle = '#f7d667';
    ctx.beginPath(); ctx.ellipse(0, -30, 25, 23, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbe7a1';
    ctx.beginPath(); ctx.ellipse(6, -22, 14, 11, 0, 0, 6.2832); ctx.fill();

    // あたまの け
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -52); ctx.quadraticCurveTo(-6, -62, -1, -64);
    ctx.moveTo(2, -52); ctx.quadraticCurveTo(4, -62, 9, -61);
    ctx.stroke();

    // はね（パワーアップ中は しろい はねが ひらく）
    var flap = air ? Math.sin(o.t * (o.feather > 0 ? 30 : 18)) * 0.5 : Math.sin(o.phase) * 0.18;
    ctx.save();
    ctx.translate(-6, -28);
    ctx.rotate(-0.3 + flap);
    ctx.fillStyle = o.feather > 0 ? '#fffdf7' : '#efc552';
    ctx.strokeStyle = o.feather > 0 ? '#6f97b8' : INK;
    ctx.beginPath(); ctx.ellipse(-6, 0, o.feather > 0 ? 17 : 12, o.feather > 0 ? 9 : 7.5, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.restore();
    if (o.feather > 0) drawFeather(-14, -62, 0.55, -0.9);

    // め
    ctx.fillStyle = INK;
    if (o.hit && o.hit.t < 0.6) {
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(6, -36); ctx.quadraticCurveTo(10, -40, 14, -36); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(10, -36, 3.6, 4.2, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath(); ctx.arc(11.2, -37.6, 1.3, 0, 6.2832); ctx.fill();
    }
    // ほっぺ
    ctx.fillStyle = 'rgba(239,156,150,0.7)';
    ctx.beginPath(); ctx.ellipse(13, -25, 5, 3, 0, 0, 6.2832); ctx.fill();
    // くちばし
    ctx.fillStyle = '#e8a24a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(21, -35); ctx.lineTo(31, -31); ctx.lineTo(21, -27);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBubble(x, y, text, a) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = '700 24px ' + FONT;
    var w = ctx.measureText(text).width + 32;
    var bx = clamp(x - w / 2, 8, viewW - w - 8);
    roundRect(bx, y - 44, w, 44, 20);
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#e2dccf';
    ctx.lineWidth = 3;
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 2); ctx.lineTo(x, y + 10); ctx.lineTo(x + 8, y - 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + w / 2, y - 21);
    ctx.restore();
  }

  // 「いま！」を おしえる しょうがいぶつの てまえに、とぶ ところの しるし（きいろい まる）
  function drawJumpMarks(st, camX) {
    for (var i = 0; i < st.obs.length; i++) {
      var o = st.obs[i];
      if (!o.help) continue;
      var x = jumpPoint(st, o) - camX;
      if (x < -60 || x > viewW + 60) continue;
      ctx.save();
      ctx.fillStyle = 'rgba(243,207,99,0.55)';
      ctx.beginPath(); ctx.ellipse(x, GROUND + 4, 30, 9, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#e0a24f';
      ctx.beginPath();
      ctx.moveTo(x - 10, GROUND - 26); ctx.lineTo(x + 10, GROUND - 26); ctx.lineTo(x, GROUND - 12);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  // 「いま！」（ぽんと 大きく 出て、すこしずつ きえる）
  function drawCue(x, y, t) {
    var a = t < 0.6 ? 1 : clamp(1 - (t - 0.6) / 0.3, 0, 1);
    var sc = t < 0.12 ? 0.6 + t / 0.12 * 0.5 : Math.max(1, 1.1 - (t - 0.12) * 0.5);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(clamp(x, 90, viewW - 90), y);
    ctx.scale(sc, sc);
    ctx.font = '700 46px ' + FONT;
    var w = ctx.measureText('いま！').width + 44;
    roundRect(-w / 2, -70, w, 70, 30);
    ctx.fillStyle = '#f3cf63';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('いま！', 0, -34);
    ctx.restore();
  }

  function drawParts(camX, front) {
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var isFront = p.type !== 'dust';
      if (isFront !== front) continue;
      var x = p.x - camX, y = p.y;
      var a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a;
      if (p.type === 'dust') {
        ctx.fillStyle = '#d8c49f';
        ctx.beginPath(); ctx.arc(x, y, 4 + (1 - a) * 4, 0, 6.2832); ctx.fill();
      } else if (p.type === 'spark') {
        sparkle(x, y, 7, p.color);
      } else if (p.type === 'feather') {
        ctx.fillStyle = '#fffdf7';
        ctx.beginPath(); ctx.ellipse(x, y, 6, 3, p.rot, 0, 6.2832); ctx.fill();
      } else if (p.type === 'heart') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(x, y + 6);
        ctx.bezierCurveTo(x - 10, y - 2, x - 6, y - 10, x, y - 5);
        ctx.bezierCurveTo(x + 6, y - 10, x + 10, y - 2, x, y + 6);
        ctx.fill();
      } else if (p.type === 'petal') {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.ellipse(x, y, 7, 4, p.rot, 0, 6.2832); ctx.fill();
      } else if (p.type === 'fw') {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(x, y, 3.5 + a * 2.5, 0, 6.2832); ctx.fill();
        ctx.globalAlpha = a * 0.35;
        ctx.beginPath(); ctx.arc(x - p.vx * 0.05, y - p.vy * 0.05, 2.5, 0, 6.2832); ctx.fill();
      } else if (p.type === 'word') {
        ctx.font = '700 34px ' + FONT;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#fffdf7';
        ctx.strokeText(p.color, x, y);
        ctx.fillStyle = '#b5762f';
        ctx.fillText(p.color, x, y);
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---------- たいけい（3D）と へいめん（2D）の きりかえ（run3d.js を つかう） ----------
  // 3D が つかえない iPad や、とちゅうで 3D が かけなく なった ときは、じどうで へいめんの 表示に する
  var P3 = window.PiyoRun3D || null;
  var has3d = !!(P3 && P3.supported());
  var R3 = null;          // 3D の 表示（つかって いない ときは null）
  var r3Failed = false;   // 3D が かけなかった（この ページを ひらいて いる あいだは へいめんに する）
  function want3d() { return rec.view === '3d' && has3d && !r3Failed; }
  function drop3d() {
    if (R3) { try { R3.destroy(); } catch (e) {} }
    R3 = null;
    cv.classList.remove('is-3d');
  }
  function fail3d(e) {
    if (e && window.console) console.error(e);
    r3Failed = true;
    drop3d();
    if (!settings.hidden) renderSettings();
    if (!running) draw(0);
  }
  function setup3d() {
    if (!want3d()) { drop3d(); if (!running) draw(0); return; }
    if (R3 && R3.q === rec.q) return;
    drop3d();
    P3.load().then(function (ok) {
      if (!want3d() || (R3 && R3.q === rec.q)) return;
      drop3d();
      var v = null;
      if (ok) {
        try { v = P3.create(cv, { quality: rec.q, onLost: function () { fail3d(null); } }); } catch (e) { v = null; }
      }
      if (!v) { fail3d(null); return; }
      R3 = v;
      R3.q = rec.q;
      cv.classList.add('is-3d');
      R3.resize(cssW, cssH);
      draw(running ? 0 : 1);
    });
  }

  // ---------- まわす（なめらかに うごかす） ----------
  var running = false;
  var rafId = 0;
  var lastTs = 0;
  var acc = 0;

  function frame(ts) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    var dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0;
    lastTs = ts;
    if (!paused) {
      acc += dt;
      while (acc >= STEP) {
        if (mode === 'select') stepDemo(STEP);
        else if (S) stepPlay(STEP * (S.goal || S.hit ? 1 : S.st.ts), STEP);
        acc -= STEP;
      }
    }
    draw(paused ? 1 : acc / STEP);
    if (mode !== 'select' && S) updateHud();
  }

  function startLoop() {
    if (running) return;
    running = true;
    lastTs = 0;
    acc = 0;
    rafId = requestAnimationFrame(frame);
  }
  function stopLoop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  // ---------- 表示（HUD） ----------
  var selectEl = document.getElementById('select');
  var hud = document.getElementById('hud');
  var progTrack = document.getElementById('progTrack');
  var progFill = document.getElementById('progFill');
  var progMe = document.getElementById('progMe');
  var acornNum = document.getElementById('acornNum');
  var acornBox = acornNum.parentNode;
  var pwFeather = document.getElementById('pwFeather');
  var pwStar = document.getElementById('pwStar');
  var pwFeatherFill = document.getElementById('pwFeatherFill');
  var pwStarFill = document.getElementById('pwStarFill');
  var tapHint = document.getElementById('tapHint');
  var heartsEl = document.getElementById('hearts');
  var bannerEl = document.getElementById('banner');
  var koeHud = document.getElementById('koeHud');
  var trackW = 300;
  var lastProg = -1;

  function setPower(el, fill, t, T) {
    var on = t > 0;
    if (el.hidden === on) el.hidden = !on;
    if (!on) return;
    fill.style.transform = 'scaleX(' + (t / T).toFixed(4) + ')';
    el.classList.toggle('is-low', t < 2.5);
  }

  function updateHud() {
    var p = clamp((S.x - 200) / (S.st.len - 200), 0, 1);
    if (Math.abs(p - lastProg) > 0.0005) {
      lastProg = p;
      progFill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      progMe.style.transform = 'translateX(' + (p * trackW).toFixed(1) + 'px)';
    }
    setPower(pwFeather, pwFeatherFill, S.feather, FEATHER_TIME);
    setPower(pwStar, pwStarFill, S.star, STAR_TIME);
  }

  var hintTimer = 0;
  function hideTapHint() {
    clearTimeout(hintTimer);
    tapHint.hidden = true;
  }

  // むずかしい：ハートの 体力ゲージ
  var HEART_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 34C9 26 4 20 4 13.5 4 8.5 8 5 12.5 5c3.3 0 5.9 1.8 7.5 4.6C21.6 6.8 24.2 5 27.5 5 32 5 36 8.5 36 13.5 36 20 31 26 20 34z" stroke="#3d3a35" stroke-width="3" stroke-linejoin="round"/></svg>';
  function renderHearts(anim) {
    if (!S || !S.st.life) { heartsEl.hidden = true; return; }
    heartsEl.hidden = false;
    var html = '';
    for (var i = 0; i < LIFE_MAX; i++) {
      var lost = i >= S.life;
      html += '<span class="heart' + (lost ? ' is-lost' : '') + (anim && i === S.life ? ' is-pop' : '') + '">' + HEART_SVG + '</span>';
    }
    heartsEl.innerHTML = html;
    heartsEl.setAttribute('aria-label', 'たいりょく ' + S.life + ' / ' + LIFE_MAX);
  }

  // ステージの はじめに「ステージ3」と 大きく 出す
  var bannerTimer = 0;
  function showBanner(n) {
    document.getElementById('bannerNum').textContent = 'ステージ ' + stageLabel(n);
    document.getElementById('bannerName').textContent = STAGES[n - 1].name;
    bannerEl.hidden = false;
    bannerEl.classList.remove('is-show');
    void bannerEl.offsetWidth;
    bannerEl.classList.add('is-show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { bannerEl.hidden = true; }, 2200);
  }

  // ---------- がめんの きりかえ ----------
  var pauseEl = document.getElementById('pause');
  var pauseTitle = document.getElementById('pauseTitle');
  var goalEl = document.getElementById('goal');
  var overEl = document.getElementById('over');

  // こえで あそぶ ときは、マイクを じゅんび してから はじめる
  function begin(n) {
    if (rec.input === 'koe') useKoe(function () { startStage(n); });
    else startStage(n);
  }

  // とる ものの しるし（どんぐり／いちご）を 画面の 右上・ゴール・おしまい で かえる
  var ICON_SVG = {
    '': null,
    ichigo: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 35C11 31 7 23 8 17c1-5 6-6 12-6s11 1 12 6c1 6-3 14-12 18z" fill="#e0605a" stroke="#3d3a35" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<g fill="#f8e3a0"><ellipse cx="15" cy="19" rx="1.3" ry="1.9"/><ellipse cx="24" cy="18" rx="1.3" ry="1.9"/><ellipse cx="20" cy="24" rx="1.3" ry="1.9"/><ellipse cx="15" cy="27" rx="1.3" ry="1.9"/><ellipse cx="25" cy="26" rx="1.3" ry="1.9"/></g>' +
      '<path d="M10 12l5-2 5-6 5 6 5 2-7 2-3-1-3 1z" fill="#7fae6a" stroke="#3d3a35" stroke-width="2.2" stroke-linejoin="round"/></svg>'
  };
  var acornIconHtml = null;
  function setFruit(fruit) {
    var icons = document.querySelectorAll('.acorn-count svg, .goal-acorn svg');
    if (acornIconHtml === null && icons[0]) acornIconHtml = icons[0].outerHTML;
    var html = ICON_SVG[fruit] || acornIconHtml;
    Array.prototype.forEach.call(icons, function (el) { if (html) el.outerHTML = html; });
    Array.prototype.forEach.call(document.querySelectorAll('.fruit-name'), function (el) { el.textContent = fruit === 'ichigo' ? 'いちご' : 'どんぐり'; });
  }

  function startStage(n) {
    selWorld = Math.ceil(n / WORLD_SIZE);
    setFruit(STAGES[n - 1].fruit || '');
    newRun(n);
    mode = 'play';
    paused = false;
    selectEl.hidden = true;
    hud.hidden = false;
    pauseEl.hidden = true;
    goalEl.hidden = true;
    overEl.hidden = true;
    acornNum.textContent = '0';
    lastProg = -1;
    pwFeather.hidden = pwStar.hidden = true;
    renderHearts(false);
    var useVoice = rec.input === 'koe' && koe && koe.isRunning();
    koeHud.hidden = !useVoice;
    if (koe) koe.enabled = true;
    trackW = progTrack.offsetWidth || trackW;
    showBanner(n);
    // はじめの 2ステージは「タップで ジャンプ」を しばらく 出す（こえの ときは いつも）
    tapHint.textContent = useVoice ? 'こえを だすと ジャンプ！' : 'がめんを タップすると ジャンプ！';
    // 「ステージ○」が きえてから 出す
    tapHint.hidden = true;
    clearTimeout(hintTimer);
    if (useVoice || n <= 2) {
      hintTimer = setTimeout(function () {
        if (S && !S.jumped) tapHint.hidden = false;
        hintTimer = setTimeout(hideTapHint, 5000);
      }, 2100);
    }
    startLoop();
    updateHud();
    if (bgm) bgm.reset();   // あたらしい ステージは 曲の 頭から
    syncBgm();
    if (isPortrait()) pause('つづける？');
  }

  function showSelect() {
    mode = 'select';
    paused = false;
    S = null;
    parts = [];
    hideTapHint();
    hud.hidden = true;
    pauseEl.hidden = true;
    goalEl.hidden = true;
    overEl.hidden = true;
    bannerEl.hidden = true;
    selectEl.hidden = false;
    syncBgm();
    stopKoe();
    selectMsg.textContent = '';
    renderStages();
    startLoop();
  }

  function pause(title) {
    if (mode !== 'play' || paused || (S && (S.goal || S.over))) return;
    paused = true;
    if (koe) koe.enabled = false;
    syncBgm();   // いちじ ていしの あいだは おんがくを 止める
    pauseTitle.textContent = title || 'やめる？';
    pauseEl.hidden = false;
    document.getElementById('resumeBtn').focus({ preventScroll: true });
  }

  function resume() {
    if (!paused) return;
    paused = false;
    pauseEl.hidden = true;
    if (koe) koe.enabled = true;
    lastTs = 0;
    acc = 0;
    syncBgm();
  }

  function showGoal() {
    document.getElementById('goalNum').textContent = S.acorns;
    // まいごの ひよこ：「〇わ つれてきたよ」
    var gm = document.getElementById('goalMaigo');
    gm.hidden = !S.st.maigoAll;
    gm.textContent = 'まいごの ひよこを ' + S.followers.length + 'わ つれてきたよ' + (S.followers.length && S.followers.length === S.st.maigoAll ? '（ぜんぶ！）' : '');
    var maru = document.getElementById('goalMaru');
    maru.innerHTML = hanamaruSvg();
    var nextBtn = document.getElementById('nextStageBtn');
    nextBtn.hidden = S.n >= STAGE_MAX || !isReady(S.n + 1);
    document.getElementById('sendBtn').hidden = !S.kiroku;
    if (window.Kiroku) Kiroku.showPlace(document.getElementById('sendBtn'), S.kiroku);
    goalEl.hidden = false;
    (nextBtn.hidden ? document.getElementById('againBtn') : nextBtn).focus({ preventScroll: true });
  }

  // むずかしい で 3かい ぶつかった とき
  function showOver() {
    sOver();
    if (koe) koe.enabled = false;
    document.getElementById('overNum').textContent = S.acorns;
    overEl.hidden = false;
    document.getElementById('overAgainBtn').focus({ preventScroll: true });
  }

  // はなまる（ぐるぐる と はなびら）
  function hanamaruSvg() {
    var d = '';
    var n = 9, R = 40, i;
    for (i = 0; i <= n; i++) {
      var a = i / n * Math.PI * 2 - Math.PI / 2;
      var px = 50 + Math.cos(a) * R, py = 50 + Math.sin(a) * R;
      d += (i === 0 ? 'M' : 'A11 11 0 0 1 ') + px.toFixed(1) + ' ' + py.toFixed(1) + ' ';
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

  var LOCK_SVG = '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  var ACORN_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="24" rx="10" ry="12" fill="#c98d4e" stroke="#3d3a35" stroke-width="2.5"/><path d="M8 18c0-7 5-10 12-10s12 3 12 10z" fill="#8a6a45" stroke="#3d3a35" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 8V4" stroke="#3d3a35" stroke-width="3" stroke-linecap="round"/></svg>';

  var stagesEl = document.getElementById('stages');
  var selectMsg = document.getElementById('selectMsg');

  // ワールドの タブ（ワールド1：1-1〜1-5・ワールド2：2-1〜2-5）
  var worldTabs = Array.prototype.slice.call(document.querySelectorAll('.world-tab'));
  var selWorld = 1;
  worldTabs.forEach(function (b) {
    b.addEventListener('click', function () {
      selWorld = Number(b.dataset.world);
      selectMsg.textContent = selWorld === 2 && !isOpen(WORLD_SIZE + 1) ? '1-5 を クリアすると ひらくよ' : '';
      renderStages();
    });
  });

  function renderStages() {
    var w2open = isOpen(WORLD_SIZE + 1);
    worldTabs.forEach(function (b) {
      var w = Number(b.dataset.world);
      b.setAttribute('aria-selected', String(w === selWorld));
      b.classList.toggle('is-locked', w === 2 && !w2open);
    });
    var html = '';
    var from = (selWorld - 1) * WORLD_SIZE + 1;
    for (var i = from; i < from + WORLD_SIZE; i++) {
      var open = isOpen(i);
      var ready = isReady(i);
      var done = !!rec.cleared[i];
      var lab = stageLabel(i);
      var label = 'ステージ ' + lab + ' ' + STAGES[i - 1].name +
        (!ready ? '（じゅんびちゅう）' : open ? (done ? '（クリア）' : '') : '（まだ ひらいていない）');
      var can = open && ready;
      html += '<button type="button" class="stage-btn' + (can ? '' : ' is-locked') + '" data-n="' + i + '" aria-label="' + label + '"' + (can ? '' : ' aria-disabled="true"') + '>' +
        '<span class="stage-pic"><canvas width="320" height="180" data-pic="' + i + '" aria-hidden="true"></canvas>' +
          (!ready ? '<span class="stage-soon">もうすぐ<br>あそべるよ</span>' : !open ? '<span class="stage-lock">' + LOCK_SVG + '</span>' : '') +
          (done ? '<span class="hanamaru">' + hanamaruSvg() + '</span>' : '') +
        '</span>' +
        '<span class="stage-num">' + lab + '</span>' +
        '<span class="stage-name">' + STAGES[i - 1].name + '</span>' +
        (done && rec.best[i] != null ? '<span class="stage-best">' + ACORN_SVG + rec.best[i] + 'こ</span>' : '') +
        '</button>';
    }
    stagesEl.innerHTML = html;
    Array.prototype.forEach.call(stagesEl.querySelectorAll('canvas[data-pic]'), function (c) { paintThumb(c, Number(c.dataset.pic)); });
  }

  // ステージの 小さな 絵（けしきが わかる ように）
  function paintThumb(c, n) {
    var g = c.getContext('2d');
    if (!g) return;
    var keepCtx = ctx, keepW = viewW, keepGrad = skyGrad, keepSky = skyTheme;
    var sc = c.height / VH;
    ctx = g;
    viewW = c.width / sc;
    skyTheme = -1;
    try {
      g.setTransform(sc, 0, 0, sc, 0, 0);
      if (n === 10) drawBackdrop(THEMES[9], 9, n * 530, { x0: n * 530 + viewW * 0.62, x1: n * 530 + viewW * 4 }, 0.55);
      else drawBackdrop(THEMES[n - 1], n - 1, n * 530);
      if (n === 9) {   // 川と いかだ
        ctx.fillStyle = '#6aa7cf'; ctx.fillRect(0, GROUND + 2, viewW + 2, VH);
        ctx.fillStyle = '#b8875a'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        roundRect(viewW * 0.3 - 80, GROUND + 1, 160, 18, 8); ctx.fill(); ctx.stroke();
      }
      drawChick(viewW * 0.3, GROUND, { phase: 1.2, air: false, vy: 0, squash: 0, star: 0, feather: 0, hit: null, alpha: 1, t: 0, s: 1.3 });
    } catch (e) {}
    ctx = keepCtx; viewW = keepW; skyGrad = keepGrad; skyTheme = keepSky;
  }

  stagesEl.addEventListener('click', function (e) {
    var b = e.target.closest('.stage-btn');
    if (!b) return;
    unlockAudio();
    var n = Number(b.dataset.n);
    if (!isReady(n)) {
      selectMsg.textContent = 'ワールド2 は もうすぐ あそべるよ';
      return;
    }
    if (!isOpen(n)) {
      selectMsg.textContent = n === WORLD_SIZE + 1 ? '1-5 を クリアすると ひらくよ' : 'まえの ステージを クリアすると ひらくよ';
      return;
    }
    // ランキング用の なまえが なければ、さきに きく
    if (window.Kiroku) Kiroku.ensureName(function () { begin(n); });
    else begin(n);
  });

  // ---------- むずかしさ・あそびかた・音 ----------
  var diffBtns = Array.prototype.slice.call(document.querySelectorAll('.diff-btn'));
  var diffNote = document.getElementById('diffNote');
  var DIFF_NOTES = {
    easy: 'ゆっくり はしるよ。ぶつかっても すこし まえから やりなおし。おなじ ところで 3かい ぶつかると「いま！」と おしえるよ',
    normal: 'ぶつかっても すこし まえから やりなおし。おなじ ところで 3かい ぶつかると「いま！」と おしえるよ',
    hard: 'はやくて しょうがいぶつも おおいよ。3かい ぶつかると おしまい'
  };
  function renderDiff() {
    diffBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.diff === rec.diff)); });
    diffNote.textContent = DIFF_NOTES[rec.diff];
  }
  diffBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      unlockAudio();
      rec.diff = DIFFS[b.dataset.diff] ? b.dataset.diff : 'normal';
      save();
      renderDiff();
    });
  });

  var inputBtns = Array.prototype.slice.call(document.querySelectorAll('.input-btn'));
  var koeRow = document.getElementById('koeRow');
  function renderInput() {
    inputBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.input === rec.input)); });
    koeRow.hidden = rec.input !== 'koe';
  }
  inputBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      unlockAudio();
      rec.input = b.dataset.input === 'koe' ? 'koe' : 'yubi';
      save();
      renderInput();
      renderMusic();
    });
  });

  var SPK_ON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  var SPK_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  var soundBtns = Array.prototype.slice.call(document.querySelectorAll('.sound-btn'));
  function renderSound() {
    soundBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(rec.sound));
      b.setAttribute('aria-label', rec.sound ? 'おと あり（おすと けす）' : 'おと なし（おすと だす）');
      b.innerHTML = (rec.sound ? SPK_ON : SPK_OFF) + '<span>' + (rec.sound ? 'おと' : 'おと なし') + '</span>';
    });
  }
  soundBtns.forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    b.addEventListener('click', function () {
      rec.sound = !rec.sound;
      save();
      renderSound();
      if (rec.sound) { unlockAudio(); sAcorn(); }
      renderMusic();
      syncBgm();
    });
  });

  // おんがく（BGM）の オン・オフ
  var NOTE_ON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="16.5" cy="16" r="2.5" fill="currentColor"/></svg>';
  var NOTE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="16.5" cy="16" r="2.5" fill="currentColor"/><path d="M3 3l18 18"/></svg>';
  var musicBtns = Array.prototype.slice.call(document.querySelectorAll('.music-btn'));
  function renderMusic() {
    var on = rec.sound && bgmOn();
    musicBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'おんがく あり（おすと けす）' : 'おんがく なし（おすと ながす）');
      b.innerHTML = (on ? NOTE_ON : NOTE_OFF) + '<span>' + (on ? 'おんがく' : 'おんがく なし') + '</span>';
    });
  }
  musicBtns.forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    b.addEventListener('click', function () {
      unlockAudio();
      var on = !(rec.sound && bgmOn());
      if (on && !rec.sound) { rec.sound = true; renderSound(); }
      if (rec.input === 'koe') koeBgm = on;   // こえで あそぶ ときは ほぞん しない
      else rec.bgm = on;
      save();
      renderMusic();
      syncBgm();
    });
  });

  // ---------- タップで ジャンプ ----------
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    unlockAudio();
    tap();
  });
  // HUD の ボタン いがいの ところ（もじ など）を おしても ジャンプ
  tapHint.addEventListener('pointerdown', function (e) { e.preventDefault(); unlockAudio(); tap(); });
  document.addEventListener('keydown', function (e) {
    if ((e.key === ' ' || e.key === 'ArrowUp') && mode === 'play' && !paused) {
      e.preventDefault();
      tap();
    } else if (e.key === 'Escape') {
      if (!settings.hidden) closeSettings();
      else if (!testEl.hidden) closeTest();
      else if (mode === 'play' && !paused) pause('やめる？');
    }
  });

  // あそんでいる ときの「もくじ」は、いちじていして「やめる？」
  document.getElementById('playHome').addEventListener('click', function (e) {
    if (mode === 'play' && S && !S.goal) {
      e.preventDefault();
      pause('やめる？');
    }
  });
  document.getElementById('resumeBtn').addEventListener('click', function () { unlockAudio(); resume(); });
  document.getElementById('toSelectBtn').addEventListener('click', showSelect);
  document.getElementById('nextStageBtn').addEventListener('click', function () {
    unlockAudio();
    if (S && S.n < STAGE_MAX && isReady(S.n + 1)) begin(S.n + 1);
  });
  document.getElementById('againBtn').addEventListener('click', function () {
    unlockAudio();
    if (S) begin(S.n);
  });
  document.getElementById('overAgainBtn').addEventListener('click', function () {
    unlockAudio();
    if (S) begin(S.n);
  });
  document.getElementById('goalSelectBtn').addEventListener('click', showSelect);
  document.getElementById('sendBtn').addEventListener('click', function () {
    if (S && S.kiroku && window.Kiroku) Kiroku.showSend(S.kiroku);
  });
  if (window.Kiroku) Kiroku.mountChip(document.getElementById('nameChip'));

  // ほかの アプリに したとき・たて向きに したときは いちじていし
  function isPortrait() { return window.innerHeight > window.innerWidth; }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      pause('つづける？');
      syncBgm();
      stopLoop();
    } else {
      startLoop();
    }
  });
  window.addEventListener('resize', function () {
    resize();
    if (isPortrait()) pause('つづける？');
  });

  // ---------- こえで あそぶ（../shared/koe-switch.js を つかう） ----------
  // 声の 大きさだけを みる（音声認識は しない・録音しない・オフラインで うごく）。
  // しきい値は たべもの キャッチなどと 共通の せってい。ジャンプの 待ち時間は この ゲームだけの せってい。
  var KS = window.KoeSwitch || null;
  var koeConf = KS ? KS.loadSettings() : { threshold: 0.5 };
  var koe = null;
  var micExplained = false;
  var micNext = null;

  var micAskEl = document.getElementById('micAsk');
  var micErr = document.getElementById('micErr');
  var micOkBtn = document.getElementById('micOkBtn');
  var testEl = document.getElementById('koeTest');
  var testErr = document.getElementById('testErr');
  var testLamp = document.getElementById('testLamp');
  var testLampText = document.getElementById('testLampText');
  var thValue = document.getElementById('thValue');
  var meters = [
    { fill: document.getElementById('hudMeterFill'), line: document.getElementById('hudMeterLine') },
    { fill: document.getElementById('testMeterFill'), line: document.getElementById('testMeterLine') }
  ];
  meters.forEach(function (m) { m.box = m.fill.parentNode; m.last = -1; m.over = null; });

  if (KS) {
    koe = KS.create({
      threshold: koeConf.threshold,
      cooldown: rec.koeCool,          // 1かい ジャンプしたら、この 間は つぎの 声に 反応しない
      onTrigger: onVoice,
      onLevel: showLevel,
      onStop: function () { showLevel(0, koe.getThreshold()); }
    });
  }

  function onVoice() {
    if (!testEl.hidden) { flashLamp(); return; }
    if (mode !== 'play' || paused || !S || rec.input !== 'koe') return;
    tap();   // ゆびの タップと 同じ（はねが あれば 空中で もう1かい）
  }

  function showLevel(level, th) {
    meters.forEach(function (m) {
      if (m.box.offsetParent === null) return;
      var v = Math.round(level * 200) / 200;
      if (v !== m.last) { m.last = v; m.fill.style.transform = 'scaleX(' + v + ')'; }
      var over = level >= th;
      if (over !== m.over) { m.over = over; m.box.classList.toggle('is-over', over); }
    });
  }
  function placeLines() {
    var th = koe ? koe.getThreshold() : koeConf.threshold;
    meters.forEach(function (m) { m.line.style.left = (th * 100).toFixed(1) + '%'; });
    thValue.textContent = Math.round(th * 100);
  }

  // マイクを つかう：はじめての ときは、なぜ つかうかを やさしく せつめいしてから
  function useKoe(next) {
    if (koe && koe.isRunning()) { next(); return; }
    micNext = next;
    if (!micExplained || !koe) {
      micErr.hidden = true;
      micOkBtn.hidden = false;
      micAskEl.hidden = false;
      micOkBtn.focus({ preventScroll: true });
      return;
    }
    startMic();
  }
  function startMic() {
    if (!koe) { showMicError(KS ? null : { name: 'NotSupportedError' }); return; }
    koe.start().then(function () {
      micAskEl.hidden = true;
      var fn = micNext;
      micNext = null;
      placeLines();
      if (fn) fn();
    }, function (err) {
      showMicError(err);
    });
  }
  function showMicError(err) {
    micErr.textContent = KS ? KS.errorMessage(err) : 'この ページでは マイクが つかえません。';
    micErr.hidden = false;
    micOkBtn.textContent = 'もういちど ためす';
    micAskEl.hidden = false;
  }
  function closeMicAsk() {
    micAskEl.hidden = true;
    micNext = null;
    micOkBtn.textContent = 'マイクを つかう';
  }
  micOkBtn.addEventListener('click', function () {
    unlockAudio();
    micExplained = true;
    micErr.hidden = true;
    startMic();
  });
  document.getElementById('micNoBtn').addEventListener('click', closeMicAsk);

  function stopKoe() {
    if (koe && koe.isRunning()) koe.stop();
  }

  // ---------- こえテスト ----------
  var lampTimer = 0;
  var lampCount = 0;
  function flashLamp() {
    lampCount++;
    testLamp.classList.add('is-on');
    testLampText.textContent = 'はんのう！（' + lampCount + '）';
    clearTimeout(lampTimer);
    lampTimer = setTimeout(function () { testLamp.classList.remove('is-on'); }, 500);
  }
  function openTest() {
    useKoe(function () {
      lampCount = 0;
      testLamp.classList.remove('is-on');
      testLampText.textContent = 'まってるよ';
      testErr.hidden = true;
      koe.enabled = true;
      testEl.hidden = false;
      placeLines();
      meters.forEach(function (m) { m.last = -1; m.over = null; });
      document.getElementById('testCloseBtn').focus({ preventScroll: true });
    });
  }
  function closeTest() {
    if (testEl.hidden) return;
    testEl.hidden = true;
    clearTimeout(lampTimer);
    if (mode === 'select') stopKoe();
  }
  function stepThreshold(d) {
    if (!koe) return;
    var th = clamp(Math.round((koe.getThreshold() + d) * 100) / 100, 0.1, 0.9);
    koe.setThreshold(th);
    koeConf.threshold = th;
    // たべもの キャッチ などと 同じ ところに ほぞん
    if (KS && !KS.saveSettings({ threshold: th })) {
      testErr.textContent = 'この iPad では せっていを ほぞん できません。ページを とじると もとに もどります。';
      testErr.hidden = false;
    }
    placeLines();
  }
  document.getElementById('koeTestBtn').addEventListener('click', function () { unlockAudio(); openTest(); });
  document.getElementById('testCloseBtn').addEventListener('click', closeTest);
  document.getElementById('thUpBtn').addEventListener('click', function () { stepThreshold(0.05); });
  document.getElementById('thDownBtn').addEventListener('click', function () { stepThreshold(-0.05); });

  // ---------- せってい（ながおしで ひらく） ----------
  var gearBtn = document.getElementById('gearBtn');
  var gearHint = document.getElementById('gearHint');
  var settings = document.getElementById('settings');
  var closeBtn = document.getElementById('closeBtn');
  var openAllBtn = document.getElementById('openAllBtn');
  var recNote = document.getElementById('recNote');
  var resetBtn = document.getElementById('resetBtn');
  var resetStatus = document.getElementById('resetStatus');
  var saveWarn = document.getElementById('saveWarn');
  var HOLD_MS = 1000;
  var holdTimer = 0;
  var gearHintTimer = 0;
  var opened = false;

  gearBtn.style.setProperty('--hold', HOLD_MS + 'ms');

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
      clearTimeout(gearHintTimer);
      gearHintTimer = setTimeout(function () { gearHint.hidden = true; }, 1800);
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
  gearBtn.addEventListener('keyup', function (e) {
    if (e.key === 'Enter' || e.key === ' ') endHold();
  });

  function renderSettings() {
    openAllBtn.setAttribute('aria-pressed', String(rec.openAll));
    openAllBtn.textContent = rec.openAll ? 'ぜんぶ ひらいています（おすと もどす）' : 'ぜんぶの ステージを ひらく';
    var done = [];
    for (var i = 1; i <= STAGE_MAX; i++) if (rec.cleared[i]) done.push(stageLabel(i));
    recNote.textContent = 'クリアした ステージ：' + (done.length ? done.join('・') : 'まだ ありません') +
      '。けすと、クリアの きろくと どんぐりの かずが ぜんぶ きえます（むずかしさ と 音の せっていは のこります）。';
    saveWarn.hidden = canSave;
    coolBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.cool) === rec.koeCool)); });
    bgmVolBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.bgmvol) === rec.bgmVol)); });
    seVolBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.sevol) === rec.seVol)); });
    viewBtns.forEach(function (b) {
      var v = b.dataset.view;
      b.setAttribute('aria-pressed', String(v === (want3d() ? '3d' : '2d')));
      b.disabled = v === '3d' && (!has3d || r3Failed);
    });
    qBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.q === rec.q));
      b.disabled = !want3d();
    });
    viewWarn.hidden = !(rec.view === '3d' && !want3d());
    viewWarn.textContent = !has3d ? 'この iPad では 3D が つかえないので、へいめん（2D）で ひょうじして います。'
      : '3D が ひょうじ できなかったので、へいめん（2D）で ひょうじして います（ページを ひらきなおすと、もういちど 3D を ためします）。';
    var th = koe ? koe.getThreshold() : koeConf.threshold;
    thNote.textContent = 'はんのう する 声の 大きさ：' + Math.round(th * 100) +
      '（こえテストで、メーターを 見ながら かえられます）。この 大きさは、たべもの キャッチ など こえで あそぶ ほかの 教材とも 共通です。';
  }

  // がめんの みえかた（たいけい／へいめん）と 3D の ひょうじ（きれい／ふつう／かるい）。この iPad に ほぞん
  var viewBtns = Array.prototype.slice.call(document.querySelectorAll('[data-view]'));
  var qBtns = Array.prototype.slice.call(document.querySelectorAll('[data-q]'));
  var viewWarn = document.getElementById('viewWarn');
  viewBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      rec.view = b.dataset.view === '2d' ? '2d' : '3d';
      save();
      setup3d();
      renderSettings();
    });
  });
  qBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      rec.q = b.dataset.q;
      save();
      setup3d();
      renderSettings();
    });
  });

  // おんがく と こうかおんの 大きさ（べつべつ）
  var bgmVolBtns = Array.prototype.slice.call(document.querySelectorAll('[data-bgmvol]'));
  var seVolBtns = Array.prototype.slice.call(document.querySelectorAll('[data-sevol]'));
  bgmVolBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      rec.bgmVol = vol5(b.dataset.bgmvol, 3);
      save();
      unlockAudio();
      applyVolumes();
      if (rec.sound && bgm) bgm.preview();
      renderSettings();
    });
  });
  seVolBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      rec.seVol = vol5(b.dataset.sevol, 4);
      save();
      unlockAudio();
      applyVolumes();
      sPower();
      renderSettings();
    });
  });

  var coolBtns = Array.prototype.slice.call(document.querySelectorAll('[data-cool]'));
  var thNote = document.getElementById('thNote');
  coolBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      rec.koeCool = Number(b.dataset.cool);
      if (koe) koe.setCooldown(rec.koeCool);
      save();
      renderSettings();
    });
  });
  document.getElementById('setTestBtn').addEventListener('click', function () {
    unlockAudio();
    closeSettings();
    openTest();
  });

  var armTimer = 0;
  function disarmReset() {
    clearTimeout(armTimer);
    resetBtn.classList.remove('is-armed');
    resetBtn.textContent = 'きろくを けす';
  }

  function openSettings() {
    disarmReset();
    resetStatus.textContent = '';
    renderSettings();
    settings.hidden = false;
    settings.scrollTop = 0;
    stopLoop();
    closeBtn.focus({ preventScroll: true });
  }

  function closeSettings() {
    if (settings.hidden) return;
    disarmReset();
    settings.hidden = true;
    renderStages();
    startLoop();
    gearBtn.focus({ preventScroll: true });
  }

  closeBtn.addEventListener('click', closeSettings);

  openAllBtn.addEventListener('click', function () {
    rec.openAll = !rec.openAll;
    save();
    renderSettings();
    resetStatus.textContent = '';
  });

  // まちがえて けさないように、2回 おしたときだけ けす
  resetBtn.addEventListener('click', function () {
    if (!resetBtn.classList.contains('is-armed')) {
      resetBtn.classList.add('is-armed');
      resetBtn.textContent = 'もういちど おすと けします';
      clearTimeout(armTimer);
      armTimer = setTimeout(disarmReset, 4000);
      return;
    }
    disarmReset();
    rec.cleared = {};
    rec.best = {};
    rec.openAll = false;
    save();
    renderSettings();
    resetStatus.textContent = 'きろくを けしました';
  });

  // とちゅうで 新しい版への 自動の 再読み込みを しない
  window.kyozaiBusy = function () { return mode === 'play' || !settings.hidden || !testEl.hidden; };

  // ---------- はじめ ----------
  renderSound();
  renderMusic();
  renderDiff();
  renderInput();
  renderStages();
  resize();
  startLoop();
  setup3d();
})();
