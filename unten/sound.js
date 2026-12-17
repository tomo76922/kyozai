// うんてんし：効果音（走る音・ブレーキ・ドア・発車ベル など）
// ・音の ファイルは 使わず、Web Audio で その場で 作る（オフラインで 鳴る）
//
// つかいかた：UntenSound.unlock()（タップの 中で よぶ）／UntenSound.fx('door') など／
//   UntenSound.run(はやさ 0〜1, ブレーキ 0〜1, しゅるい)（毎こま。走る音と ブレーキの 音の 大きさ）／
//   UntenSound.setSound(true/false)／UntenSound.duck(true/false)
(function (global) {
  'use strict';

  var AC = global.AudioContext || global.webkitAudioContext;
  var ctx = null, master = null;
  var soundOn = true;

  function ensure() {
    if (!AC) return false;
    try {
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = soundOn ? 1 : 0;
        master.connect(ctx.destination);
      }
      wake(true);
      return true;
    } catch (e) { return false; }
  }
  var wakeAt = 0;
  function wake(force) {
    if (!ctx || ctx.state === 'running' || ctx.state === 'closed' || !ctx.resume) return;
    var now = Date.now();
    if (!force && now - wakeAt < 500) return;
    wakeAt = now;
    try { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
  }
  function unlock() {
    if (!ensure()) return;
    try {
      var buf = ctx.createBuffer(1, 1, 22050);
      var src = ctx.createBufferSource();
      src.buffer = buf; src.connect(ctx.destination); src.start(0);
    } catch (e) {}
  }

  function tone(t, freq, vol, len, type, glideTo, dest) {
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
  function bell(t, f, v, len) { tone(t, f, v, len || 1.0); tone(t, f * 2, v * 0.18, 0.5); tone(t, f * 3, v * 0.05, 0.3); }
  var noiseBuf = null;
  function noise() {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    return s;
  }
  // ノイズの 音（type：フィルター／f0→f1：高さ／a：たちあがり）
  function hiss(t, len, type, f0, f1, vol, a) {
    var src = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = type; f.Q.value = 0.9;
    f.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + (a || 0.03));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t, Math.random()); src.stop(t + len + 0.05);
  }
  function thump(t, vol) { tone(t, 120, vol, 0.16, 'sine', 60); hiss(t, 0.06, 'lowpass', 900, 900, vol * 0.6, 0.005); }

  var FX = {
    // レールの つなぎめ：タタン（はやさで 大きさが かわる）
    joint: function (t, v) {
      v = v == null ? 1 : v;
      [0, 0.1].forEach(function (d) { thump(t + d, 0.09 * v); hiss(t + d, 0.05, 'bandpass', 2400, 2400, 0.03 * v, 0.004); });
    },
    // SL の シュッ
    chuff: function (t, v) { hiss(t, 0.22, 'bandpass', 900, 500, 0.12 * (v == null ? 1 : v), 0.01); },
    // ドアが ひらく：ピンポン ＋ プシュー
    doorOpen: function (t) {
      bell(t, 1175, 0.09, 0.5); bell(t + 0.32, 932, 0.09, 0.7);
      hiss(t + 0.7, 0.9, 'highpass', 2600, 1800, 0.12, 0.02);
      thump(t + 1.5, 0.12);
    },
    // ドアが しまる：ピンポン ＋ プシュー ＋ ドン
    doorClose: function (t) {
      bell(t, 1175, 0.08, 0.4); bell(t + 0.28, 932, 0.08, 0.5); bell(t + 0.56, 1175, 0.08, 0.4); bell(t + 0.84, 932, 0.08, 0.6);
      hiss(t + 1.2, 0.7, 'highpass', 2400, 1600, 0.1, 0.02);
      thump(t + 1.85, 0.16);
    },
    // 発車ベル：ジリリリ…（電気の ベル。2.5びょう）
    bell: function (t) {
      var len = 2.5;
      var osc = ctx.createOscillator(), am = ctx.createOscillator(), amG = ctx.createGain(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      osc.type = 'square'; osc.frequency.value = 1760;
      am.type = 'square'; am.frequency.value = 22;
      amG.gain.value = 0.5;
      f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 2;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05, t + 0.03);
      g.gain.setValueAtTime(0.05, t + len - 0.08);
      g.gain.linearRampToValueAtTime(0.0001, t + len);
      var mix = ctx.createGain(); mix.gain.value = 0.5;
      am.connect(amG); amG.connect(mix.gain);
      osc.connect(mix); mix.connect(f); f.connect(g); g.connect(master);
      osc.start(t); am.start(t); osc.stop(t + len + 0.05); am.stop(t + len + 0.05);
    },
    // バスの ドア：プシュー ＋ パタン
    busDoor: function (t) {
      hiss(t, 0.7, 'highpass', 2800, 1500, 0.13, 0.02);
      tone(t + 0.55, 180, 0.1, 0.12, 'sine', 90); hiss(t + 0.55, 0.05, 'lowpass', 1200, 1200, 0.08, 0.005);
    },
    // ウインカー：カッチ カッチ
    winker: function (t) {
      for (var i = 0; i < 6; i++) {
        var d = t + i * 0.36;
        hiss(d, 0.03, 'bandpass', i % 2 ? 1800 : 2600, null, 0.12, 0.002);
      }
    },
    // つぎ とまります：ピンポーン
    chime: function (t) { bell(t, 988, 0.12, 0.6); bell(t + 0.38, 784, 0.12, 1.2); },
    // しんごうが あおに なった：ピッ
    sigGreen: function (t) { tone(t, 1318, 0.06, 0.12, 'triangle'); tone(t + 0.16, 1568, 0.06, 0.2, 'triangle'); },
    // バスの クラクション：プップー（やさしく）
    busHorn: function (t) { tone(t, 392, 0.06, 0.16, 'square'); tone(t, 494, 0.05, 0.16, 'square'); tone(t + 0.24, 392, 0.06, 0.45, 'square'); tone(t + 0.24, 494, 0.05, 0.45, 'square'); },
    // 路面電車の ベル：チンチン
    chin: function (t) { bell(t, 1568, 0.12); bell(t + 0.22, 1568, 0.12); },
    // SL の きてき：ポッポー
    poppo: function (t) {
      [[0, 0.16], [0.24, 0.7]].forEach(function (w) {
        tone(t + w[0], 466, 0.09, w[1], 'sawtooth', 440);
        tone(t + w[0], 587, 0.07, w[1], 'sawtooth', 560);
        tone(t + w[0], 698, 0.05, w[1], 'triangle', 670);
      });
    },
    // 電車の けいてき：ファーン
    horn: function (t) { tone(t, 523, 0.06, 0.7, 'sawtooth', 515); tone(t, 659, 0.05, 0.7, 'sawtooth', 650); },
    // とまった あとの 空気の 音：プシュー
    air: function (t) { hiss(t, 0.8, 'highpass', 3000, 2000, 0.08, 0.02); },
    // ボタン：ポン
    press: function (t) { tone(t, 660, 0.1, 0.14, 'triangle'); },
    // ぴったり！：キラキラ ＋ ファンファーレ
    pitta: function (t) {
      [523, 659, 784, 1047].forEach(function (f, i) { bell(t + i * 0.1, f, 0.11); });
      [1319, 1568, 2093].forEach(function (f, i) { bell(t + 0.5 + i * 0.07, f, 0.06); });
    },
    // いいね！
    iine: function (t) { [659, 784, 1047].forEach(function (f, i) { bell(t + i * 0.12, f, 0.1); }); },
    // おしい！（やさしい 音）
    oshii: function (t) { bell(t, 784, 0.09); bell(t + 0.2, 659, 0.08); },
    // スピードの ちゅうい：ポン ポン
    warn: function (t) { tone(t, 880, 0.07, 0.15, 'triangle'); tone(t + 0.2, 880, 0.07, 0.15, 'triangle'); },
    // えきが ちかい：ピン ポン
    near: function (t) { bell(t, 784, 0.08); bell(t + 0.18, 1047, 0.07); },
    // おわり
    goal: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { bell(t + i * 0.17, f, 0.12); }); bell(t + 0.8, 1319, 0.1); }
  };
  function fx(name, arg) {
    if (!soundOn || !ensure()) return;
    var go = function () { try { FX[name](ctx.currentTime + 0.02, arg); } catch (e) {} };
    if (ctx.state !== 'running' && ctx.resume) ctx.resume().then(go, go); else go();
  }

  // ---------- 走る 音（ずっと 鳴らして、大きさを かえる） ----------
  var runN = null;
  function makeRun() {
    var roll = noise(); roll.loop = true;
    var rf = ctx.createBiquadFilter(); rf.type = 'lowpass'; rf.frequency.value = 400;
    var rg = ctx.createGain(); rg.gain.value = 0;
    roll.connect(rf); rf.connect(rg); rg.connect(master); roll.start();
    var mo = ctx.createOscillator(); mo.type = 'sawtooth'; mo.frequency.value = 80;
    var mf = ctx.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 900;
    var mg = ctx.createGain(); mg.gain.value = 0;
    mo.connect(mf); mf.connect(mg); mg.connect(master); mo.start();
    var br = noise(); br.loop = true;
    var bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 3200; bf.Q.value = 6;
    var bg = ctx.createGain(); bg.gain.value = 0;
    br.connect(bf); bf.connect(bg); bg.connect(master); br.start();
    runN = { rf: rf, rg: rg, mo: mo, mg: mg, bf: bf, bg: bg };
  }
  // sp：はやさ（0〜1）／brake：ブレーキ（0〜1）／kind：でんしゃの しゅるい（sl・dc・shin・bus など）
  function run(sp, brake, kind) {
    if (!ctx) return;
    if (!runN) { if (!soundOn) return; try { makeRun(); } catch (e) { return; } }
    var t = ctx.currentTime;
    sp = Math.max(0, Math.min(1, sp || 0));
    var motor = kind === 'sl' ? 0 : kind === 'dc' || kind === 'bus' ? 0.035 : 0.022;
    runN.rg.gain.setTargetAtTime(sp > 0.01 ? 0.05 + sp * 0.09 : 0, t, 0.1);
    runN.rf.frequency.setTargetAtTime(250 + sp * 900, t, 0.1);
    runN.mg.gain.setTargetAtTime(sp > 0.01 ? motor : 0, t, 0.1);
    var base = kind === 'dc' || kind === 'bus' ? 55 : kind === 'shin' ? 300 : 120;
    runN.mo.frequency.setTargetAtTime(base + sp * (kind === 'dc' || kind === 'bus' ? 70 : 520), t, 0.1);
    var b = brake > 0 && sp > 0.02 ? Math.min(1, brake) * (0.012 + (1 - sp) * 0.03) : 0;
    runN.bg.gain.setTargetAtTime(b, t, 0.08);
    runN.bf.frequency.setTargetAtTime(2600 + (1 - sp) * 1400, t, 0.1);
  }
  function quiet() { run(0, 0); }

  function setSound(on) {
    soundOn = !!on;
    if (master) master.gain.setTargetAtTime(soundOn ? 1 : 0, ctx.currentTime, 0.05);
  }
  var ducked = false;
  function duck(on) {
    ducked = !!on;
    if (master && soundOn) master.gain.setTargetAtTime(ducked ? 0.45 : 1, ctx.currentTime, 0.1);
  }

  global.UntenSound = {
    unlock: unlock, fx: fx, run: run, quiet: quiet, setSound: setSound, duck: duck,
    wake: function () { wake(true); },
    getContext: function () { return ctx; }
  };
})(window);
