// とちぎ たびすごろく：効果音と BGM
// ・音の ファイルは 使わず、Web Audio で その場で 作る（オフラインで 鳴る）
// ・BGM は この ファイルの 中で 作曲した オリジナルの 曲（でんしゃに ゆられる ような のんびりした 曲）
//
// つかいかた：SugoSound.unlock()（タップの 中で よぶ）／SugoSound.fx('dice') など／
//   SugoSound.bgm(true/false)／SugoSound.song('normal'|'shin')（いつもの 曲／しんかんせんの 曲。少しずつ かえる）／SugoSound.setSound(true/false)／SugoSound.duck(true/false)（よみあげ中は BGM を 小さく）
(function (global) {
  'use strict';

  var AC = global.AudioContext || global.webkitAudioContext;
  var ctx = null, master = null, bgmGain = null;
  var soundOn = true, bgmOn = false, ducked = false;

  function ensure() {
    if (!AC) return false;
    try {
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 1;
        master.connect(ctx.destination);
        bgmGain = ctx.createGain();
        bgmGain.gain.value = 0;
        bgmGain.connect(ctx.destination);
        // iPad の Safari では、読み上げの あとなどに "interrupted"・"suspended" に なって、そのまま とまる ことが ある
        ctx.onstatechange = function () { if (bgmOn && ctx.state !== 'running') setTimeout(wake, 300); };
      }
      wake(true);
      return true;
    } catch (e) { return false; }
  }
  // とまって いたら うごかす（タップの 中でも、タップの そとでも よぶ。そとでは うまく いかない ことも あるので 何回も ためす）
  var wakeAt = 0;
  function wake(force) {
    if (!ctx || ctx.state === 'running' || ctx.state === 'closed' || !ctx.resume) return;
    var now = Date.now();
    if (!force && now - wakeAt < 500) return;
    wakeAt = now;
    try { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
  }
  // iPad では、さいしょの 音を タップの 中で 鳴らしておく
  function unlock() {
    if (!ensure()) return;
    try {
      var buf = ctx.createBuffer(1, 1, 22050);
      var src = ctx.createBufferSource();
      src.buffer = buf; src.connect(ctx.destination); src.start(0);
    } catch (e) {}
  }

  function tone(t, freq, vol, len, type, dest, glideTo) {
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(g);
    g.connect(dest || master);
    osc.start(t);
    osc.stop(t + len + 0.05);
  }
  function bell(t, f, v) { tone(t, f, v, 1.0); tone(t, f * 2, v * 0.18, 0.5); tone(t, f * 3, v * 0.05, 0.3); }
  function click(t, vol) {
    var len = 0.04;
    var buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    var src = ctx.createBufferSource();
    var g = ctx.createGain();
    var f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 1.2;
    g.gain.value = vol;
    src.buffer = buf; src.connect(f); f.connect(g); g.connect(master);
    src.start(t);
  }

  // かぜの 音（ノイズを フィルターで しぼって、高さを うごかす）
  function whoosh(t, len, f0, f1, vol) {
    var buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.Q.value = 1.6;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.buffer = buf; src.connect(f); f.connect(g); g.connect(master);
    src.start(t);
  }

  var FX = {
    // しんかんせんに なる：キラキラと 上がる 音と、ヒューンと 走りぬける 音
    shinUp: function (t) {
      [523, 659, 784, 1047, 1319].forEach(function (f, i) { bell(t + i * 0.08, f, 0.09); });
      whoosh(t + 0.35, 0.9, 400, 2600, 0.22);
    },
    // しんかんせんが 走る：ヒューン（1マスごとは 小さく）
    shin: function (t) { whoosh(t, 0.7, 700, 2200, 0.16); tone(t, 880, 0.04, 0.5, 'sine', null, 1320); },
    shinStep: function (t) { whoosh(t, 0.35, 900, 1800, 0.07); },
    // レア！の ファンファーレ（パパパ パーン）
    fanfare: function (t) {
      var n = [[0, 523, 0.12], [0.14, 523, 0.12], [0.28, 523, 0.12], [0.42, 784, 0.55], [1.0, 659, 0.18], [1.2, 784, 0.18], [1.4, 1047, 0.9]];
      n.forEach(function (x) {
        tone(t + x[0], x[1], 0.07, x[2] + 0.1, 'square');
        tone(t + x[0], x[1] * 2, 0.03, x[2] + 0.1, 'triangle');
        tone(t + x[0], x[1] / 2, 0.05, x[2] + 0.1, 'triangle');
      });
      [1047, 1319, 1568, 2093].forEach(function (f, i) { bell(t + 1.45 + i * 0.07, f, 0.06); });
    },
    // もとの でんしゃに もどる
    shinDown: function (t) { tone(t, 784, 0.07, 0.25, 'triangle'); tone(t + 0.15, 587, 0.07, 0.35, 'triangle'); },
    // サイコロを ころがす：コロコロ
    dice: function (t) { for (var i = 0; i < 9; i++) click(t + i * 0.08 + Math.random() * 0.02, 0.25 - i * 0.02); },
    // まわる サイコロ：小さな カラカラ
    karakara: function (t) { for (var i = 0; i < 3; i++) click(t + i * 0.07 + Math.random() * 0.02, 0.09); },
    // ころがって はずむ：コトン（だんだん 小さく）
    bounce: function (t, n) { var v = 0.16 / (n || 1); tone(t, 180, v, 0.12, 'sine', null, 110); click(t, v); },
    // ボタンを おした：ポン
    press: function (t) { tone(t, 660, 0.1, 0.14, 'triangle'); },
    // でんしゃが 1マス 走る：ガタン ゴトン（小さく）
    gatan: function (t) {
      [0, 0.13, 0.42, 0.55].forEach(function (d, i) { tone(t + d, i % 2 ? 150 : 190, 0.07, 0.1, 'triangle', null, 90); click(t + d, 0.06); });
    },
    // SL の きてき：ポッポー（2つの 音を かさねて すこし ゆらす）
    poppo: function (t) {
      [[0, 0.16], [0.24, 0.7]].forEach(function (w) {
        tone(t + w[0], 466, 0.09, w[1], 'sawtooth', null, 440);
        tone(t + w[0], 587, 0.07, w[1], 'sawtooth', null, 560);
        tone(t + w[0], 698, 0.05, w[1], 'triangle', null, 670);
      });
    },
    // 路面電車の ベル：チンチン
    chin: function (t) { bell(t, 1568, 0.12); bell(t + 0.22, 1568, 0.12); },
    // 出た目：ポン
    roll: function (t) { bell(t, 880, 0.12); },
    // 1ます すすむ：コトン（すこしずつ 高く）
    step: function (t, n) { tone(t, 440 * Math.pow(2, ((n || 0) % 8) / 12), 0.09, 0.16, 'triangle'); },
    // すすむ マス：上がる 音
    up: function (t) { [523, 659, 784].forEach(function (f, i) { bell(t + i * 0.1, f, 0.1); }); },
    // もどる マス：やさしく 下がる 音
    down: function (t) { tone(t, 600, 0.08, 0.45, 'sine', null, 360); },
    // もういっかい：キラキラ
    again: function (t) { [784, 988, 1175, 1568].forEach(function (f, i) { bell(t + i * 0.07, f, 0.08); }); },
    // やすみ：ひくい ポーン
    rest: function (t) { bell(t, 392, 0.1); bell(t + 0.35, 330, 0.09); },
    // 駅：ピン・ポン
    station: function (t) { bell(t, 784, 0.12); bell(t + 0.18, 1047, 0.1); },
    // スタンプ：ポン（ひくめ）
    stamp: function (t) { tone(t, 220, 0.2, 0.18, 'sine', null, 140); click(t, 0.3); },
    // 分かれ道
    choose: function (t) { tone(t, 660, 0.08, 0.15, 'triangle'); tone(t + 0.12, 880, 0.08, 0.2, 'triangle'); },
    // ゴール：ド・ミ・ソ・ド
    goal: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { bell(t + i * 0.17, f, 0.12); }); bell(t + 0.8, 1319, 0.1); },
    // あなたの ばん
    turn: function (t) { tone(t, 988, 0.06, 0.18, 'sine'); }
  };
  function fx(name, arg) {
    if (!soundOn || !ensure()) return;
    var go = function () { try { FX[name](ctx.currentTime + 0.02, arg); } catch (e) {} };
    if (ctx.state !== 'running' && ctx.resume) ctx.resume().then(go, go); else go();
  }

  // ---------- BGM ----------
  var PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function hzOf(name) {
    var m = /^([A-G])(#?)(\d)$/.exec(name);
    var midi = PC[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) + 1) * 12;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  // 1小節は 8分音符 8こ。「音:長さ」（長さは 8分音符の 数）、r は 休み
  var BPM = 96;
  var CHORDS = ['C', 'G', 'Am', 'F', 'C', 'F', 'G', 'C', 'F', 'C', 'Dm', 'G', 'C', 'Am', 'Dm G', 'C'];
  var ROOT = { C: ['C3', 'G3'], G: ['G2', 'D3'], Am: ['A2', 'E3'], F: ['F2', 'C3'], Dm: ['D3', 'A3'] };
  var MEL = [
    'E5:2 D5:1 C5:1 D5:2 E5:2', 'D5:2 B4:1 G4:1 B4:2 D5:2', 'C5:2 A4:1 C5:1 E5:3 D5:1', 'C5:2 A4:2 F4:4',
    'E5:1 F5:1 G5:2 E5:2 C5:2', 'A4:2 C5:2 F5:3 E5:1', 'D5:2 G5:2 F5:2 D5:2', 'C5:6 r:2',
    'A4:2 C5:2 F5:2 A5:2', 'G5:3 E5:1 C5:4', 'D5:2 F5:2 A5:2 F5:2', 'G5:4 D5:2 B4:2',
    'C5:2 E5:2 G5:2 C6:2', 'A5:2 G5:1 E5:1 C5:4', 'D5:2 F5:2 B4:2 D5:2', 'C5:6 r:2'
  ];
  // しんかんせんの 曲：テンポが はやく、わくわく する 曲（この ファイルの 中で 作曲した オリジナル）
  var SHIN_CHORDS = ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm G', 'C'];
  var SHIN_MEL = [
    'G5:1 E5:1 G5:1 C6:2 B5:1 A5:1 G5:1', 'A5:1 G5:1 E5:1 C5:1 E5:2 G5:2', 'F5:1 A5:1 C6:1 A5:1 G5:1 F5:1 E5:1 D5:1', 'D5:2 G5:2 B5:3 r:1',
    'G5:1 E5:1 G5:1 C6:2 D6:1 E6:2', 'C6:1 B5:1 A5:1 E5:1 A5:2 C6:2', 'D6:1 C6:1 A5:1 F5:1 G5:1 A5:1 B5:2', 'C6:3 G5:1 C6:2 r:2'
  ];
  function melody(line, t0, e, vol) {
    var pos = 0;
    line.split(' ').forEach(function (tok) {
      var p = tok.split(':'), len = Number(p[1]);
      if (p[0] !== 'r') {
        var t = t0 + pos * e;
        tone(t, hzOf(p[0]), vol, len * e * 0.95 + 0.2, 'triangle', songGain);
        tone(t, hzOf(p[0]) * 2, vol * 0.13, len * e * 0.6, 'sine', songGain);
      }
      pos += len;
    });
  }
  function chordAt(chords, i, k, n) { var chs = chords[i].split(' '); return ROOT[chs[chs.length === 2 ? (k < n / 2 ? 0 : 1) : 0]]; }
  var SONGS = {
    // いつもの 曲：でんしゃに ゆられる ような のんびりした 曲
    normal: {
      bpm: BPM, bars: MEL.length,
      play: function (t0, i, e) {
        melody(MEL[i], t0, e, 0.09);
        // ベース（ガタン・ゴトン と ゆれる ように 根音と 5度）
        for (var k = 0; k < 4; k++) {
          var r = chordAt(CHORDS, i, k, 4);
          tone(t0 + k * 2 * e, hzOf(r[k % 2]), 0.11, e * 1.6, 'sine', songGain);
          // レールの 音（小さく）
          if (k % 2 === 1) tone(t0 + (k * 2 + 1) * e, 1800, 0.008, 0.03, 'square', songGain);
        }
      }
    },
    // しんかんせんの 曲：はやい テンポで、ベースが はずみ、かるい リズムが きざむ
    shin: {
      bpm: 152, bars: SHIN_MEL.length,
      play: function (t0, i, e) {
        melody(SHIN_MEL[i], t0, e, 0.075);
        for (var k = 0; k < 8; k++) {
          var r = chordAt(SHIN_CHORDS, i, k, 8);
          var f = hzOf(r[0]) * (k % 2 ? 2 : 1);   // 根音と オクターブで はずむ
          tone(t0 + k * e, f, 0.085, e * 0.8, 'sine', songGain);
          if (k % 4 === 0) tone(t0 + k * e, 140, 0.12, 0.14, 'sine', songGain, 50);   // ドン
          if (k % 2 === 1) tone(t0 + k * e, 5200, 0.006, 0.025, 'square', songGain);   // チッ
        }
      }
    }
  };
  var bgmTimer = 0, nextBarAt = 0, bar = 0;
  var song = 'normal', songGain = null;
  function newSongGain(at, fade) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(fade ? 0 : 1, ctx.currentTime);
    if (fade) g.gain.setTargetAtTime(1, at, 0.25);
    g.connect(bgmGain);
    return g;
  }
  var AHEAD = 1.5;   // 何秒 さきまで 予約するか（3D で 画面の しごとが おもい ときも とぎれない ように 長め）
  function bgmTick() {
    if (!ctx) return;
    if (ctx.state !== 'running') { wake(); return; }
    // おくれて しまった ときは、すぎた ぶんを とばして 今から ならす（音が 一度に かさならない ように）
    if (nextBarAt < ctx.currentTime + 0.05) nextBarAt = ctx.currentTime + 0.1;
    var S = SONGS[song];
    while (nextBarAt < ctx.currentTime + AHEAD) {
      S.play(nextBarAt, bar % S.bars, 60 / S.bpm / 2);
      nextBarAt += 60 / S.bpm * 4;
      bar = (bar + 1) % S.bars;
    }
  }
  // 曲を かえる：いまの 曲を 少しずつ 小さく してから、つぎの 曲を 少しずつ 大きく する
  function setSong(name) {
    if (!SONGS[name] || name === song) return;
    song = name;
    if (!ctx || !bgmTimer || !songGain) return;   // 鳴って いない ときは、つぎに 鳴らす ときから
    var old = songGain, now = ctx.currentTime, start = now + 0.9;
    old.gain.cancelScheduledValues(now);
    old.gain.setValueAtTime(old.gain.value, now);
    old.gain.linearRampToValueAtTime(0, now + 0.8);
    setTimeout(function () { try { old.disconnect(); } catch (e) {} }, 2600);   // 予約ずみの 音も もう 聞こえない
    songGain = newSongGain(start, true);
    bar = 0;
    nextBarAt = start;
    bgmTick();
  }
  function applyBgmGain() {
    if (!ctx) return;
    var v = bgmOn ? (ducked ? 0.18 : 0.45) : 0;
    bgmGain.gain.cancelScheduledValues(ctx.currentTime);
    bgmGain.gain.setTargetAtTime(v, ctx.currentTime, 0.15);
  }
  function bgm(on) {
    bgmOn = !!on;
    if (!bgmOn) {
      clearInterval(bgmTimer); bgmTimer = 0;
      applyBgmGain();
      if (songGain) { var old = songGain; songGain = null; setTimeout(function () { try { old.disconnect(); } catch (e) {} }, 600); }
      return;
    }
    if (!ensure()) return;
    applyBgmGain();
    if (!bgmTimer) {
      bar = 0;
      songGain = newSongGain(0, false);
      nextBarAt = ctx.currentTime + 0.1;
      bgmTick();
      bgmTimer = setInterval(bgmTick, 200);
    }
  }

  global.SugoSound = {
    unlock: unlock,
    fx: fx,
    bgm: bgm,
    song: setSong,
    wake: function () { wake(true); },
    duck: function (on) { ducked = !!on; applyBgmGain(); },
    setSound: function (on) { soundOn = !!on; },
    // しらべる ため（いまの 音の ようす）
    info: function () { return { state: ctx ? ctx.state : 'none', bgmOn: bgmOn, playing: !!bgmTimer, song: song, ducked: ducked, gain: bgmGain ? bgmGain.gain.value : 0, ahead: ctx ? nextBarAt - ctx.currentTime : 0 }; }
  };
})(window);
