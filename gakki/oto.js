// がっきの 音と 曲（音の ファイルは つかわず、Web Audio で その場で 作る。オフラインで 鳴る）
//
//   Oto.unlock()                 … ボタンを おした ときに よぶ（iPad は さいしょに これが いる）
//   Oto.setVolume(0〜1)          … ぜんたいの 音量
//   Oto.play(がっき, 音, ms, 倍率, 高さ) … 音を 鳴らす（ms：performance.now() の 時こく。なければ すぐ。高さ：すず・トライアングルの 音の 高さの 倍率）
//   Oto.beep(高い?, ms)          … カウントダウンの「ピッ」
//   Oto.Song(曲, 1ぷんの はく, 回数, はじまる ms) … 曲を 流す（.update() を ときどき よぶ／.stop()）
//   Oto.SONGS                    … 曲の 一覧
(function (global) {
  'use strict';

  var AC = global.AudioContext || global.webkitAudioContext;
  var ctx = null, master = null, noiseBuf = null, pianoWave = null;
  var volume = 0.5;

  function ensure() {
    if (!AC) return null;
    if (!ctx) {
      try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AC(); } catch (e2) { return null; } }
      // 大きな 音が かさなっても われないように
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 12;
      comp.ratio.value = 6;
      comp.attack.value = 0.003;
      comp.release.value = 0.2;
      comp.connect(ctx.destination);
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(comp);
      // ざあっと いう 音（たいこ・すず・カスタネットに つかう）
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1), ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // ピアノの 音の いろ（倍音の まぜかた）
      var amp = [0, 1, 0.5, 0.32, 0.2, 0.13, 0.08, 0.05, 0.03, 0.02];
      var real = new Float32Array(amp.length), imag = new Float32Array(amp.length);
      for (var k = 0; k < amp.length; k++) imag[k] = amp[k];
      pianoWave = ctx.createPeriodicWave(real, imag);
    }
    if (ctx.state !== 'running' && ctx.resume) { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }

  // iPad では、ボタンを おした ときに 音の じゅんびを しておかないと、あとで 鳴らせない
  function unlock() {
    // 消音モード（サイレント）でも がっきの 音が 鳴るように（対応している iPad だけ）
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!ensure()) return;
    try {
      var buf = ctx.createBuffer(1, 1, 22050);
      var src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && ctx && ctx.state !== 'running') { try { ctx.resume(); } catch (e) {} }
  });

  function setVolume(v) {
    volume = v;
    if (master && ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(v, ctx.currentTime, 0.03);
    }
  }

  // performance.now() の 時こく → 音の 時こく
  function at(ms) {
    var t = ctx.currentTime;
    if (ms == null) return t + 0.005;
    return t + Math.max(0.005, (ms - performance.now()) / 1000);
  }

  // ---------- 音の 部品 ----------
  function env(t, peak, attack, decay, dest) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    g.connect(dest || master);
    return g;
  }
  function tone(type, freq, t, peak, attack, decay, dest) {
    var o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    var g = env(t, peak, attack, decay, dest);
    o.connect(g);
    o.start(t);
    o.stop(t + attack + decay + 0.05);
    return o;
  }
  function noise(t, peak, decay, ftype, freq, q, dest) {
    var s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    var f = ctx.createBiquadFilter();
    f.type = ftype;
    f.frequency.value = freq;
    if (q) f.Q.value = q;
    var g = env(t, peak, 0.002, decay, dest);
    s.connect(f);
    f.connect(g);
    var off = Math.random() * 0.5;
    s.start(t, off, decay + 0.05);
  }

  // ---------- がっき ----------
  // ピアノ：ポーンと 鳴って、だんだん やわらかく 小さく なる
  function piano(freq, t, v) {
    var dur = 2.6 - Math.min(1.4, (freq - 260) / 400);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(v * 0.35, t + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(master);
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 0.5;
    f.frequency.setValueAtTime(Math.min(freq * 9, 9000), t);
    f.frequency.exponentialRampToValueAtTime(Math.max(freq * 2.2, 500), t + 1.0);
    f.connect(g);
    [[0, 0.7], [2.5, 0.3]].forEach(function (p) {   // すこし ずらした 2つの 音で ゆたかに
      var o = ctx.createOscillator();
      o.setPeriodicWave(pianoWave);
      o.frequency.setValueAtTime(freq, t);
      o.detune.setValueAtTime(p[0], t);
      var og = ctx.createGain();
      og.gain.value = p[1];
      o.connect(og);
      og.connect(f);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
    noise(t, v * 0.08, 0.025, 'highpass', 2500, 0);   // ハンマーの 音
  }

  // もっきん：木の 板を たたいた、コロンと みじかい 音
  function mokkin(freq, t, v) {
    tone('sine', freq, t, v, 0.002, 0.55);
    tone('sine', freq * 3.0, t, v * 0.22, 0.001, 0.12);
    tone('sine', freq * 6.2, t, v * 0.06, 0.001, 0.05);
    noise(t, v * 0.35, 0.025, 'bandpass', Math.min(freq * 2, 3000), 1.5);   // ばちが あたる 音
  }

  // たいこ：ドン（ひくく ひびく）
  function don(t, v) {
    var o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(58, t + 0.35);
    var g = env(t, v, 0.004, 0.9);
    o.connect(g);
    o.start(t);
    o.stop(t + 1);
    var o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(95, t);
    o2.frequency.exponentialRampToValueAtTime(50, t + 0.4);
    var g2 = env(t, v * 0.45, 0.004, 0.6);
    o2.connect(g2);
    o2.start(t);
    o2.stop(t + 0.7);
    noise(t, v * 0.5, 0.12, 'lowpass', 700, 0.7);   // かわを たたく 音
  }
  // たいこ：カッ（ふちを たたく）
  function ka(t, v) {
    noise(t, v * 0.9, 0.05, 'bandpass', 1900, 4);
    tone('triangle', 820, t, v * 0.35, 0.001, 0.07);
    tone('sine', 1350, t, v * 0.2, 0.001, 0.04);
  }

  // すず：シャン
  function suzuHit(t, v, rate) {
    rate = rate || 1;
    noise(t, v * 0.35, 0.16, 'highpass', 6000 * rate, 0);
    for (var i = 0; i < 7; i++) {
      var dt = Math.random() * 0.05;
      var f = (3400 + Math.random() * 3800) * rate;
      tone('sine', f, t + dt, v * 0.11, 0.001, 0.12 + Math.random() * 0.18);
      tone('sine', f * 1.47, t + dt, v * 0.04, 0.001, 0.08);
    }
  }
  function suzuRoll(t, v, rate) {   // シャラシャラ
    for (var k = 0; k < 8; k++) suzuHit(t + k * 0.085, v * (k % 2 ? 0.55 : 0.8) * (1 - k * 0.06), rate);
  }

  // カスタネット：タン
  function castanet(t, v) {
    noise(t, v * 0.9, 0.035, 'bandpass', 2600, 5);
    noise(t, v * 0.4, 0.03, 'bandpass', 950, 3);
    tone('sine', 1750, t, v * 0.25, 0.001, 0.025);
  }

  // トライアングル：チーン（金ぞくの 長く のこる 音）
  var TRI = [[1, 1, 1], [2.02, 0.6, 0.85], [2.94, 0.45, 0.7], [4.07, 0.32, 0.55], [5.21, 0.22, 0.45], [6.58, 0.15, 0.35]];
  function triangle(t, v, ring, rate) {
    var base = 1180 * (rate || 1);
    TRI.forEach(function (p) {
      tone('sine', base * p[0], t, v * 0.16 * p[1], 0.002, ring * p[2]);
    });
    noise(t, v * 0.12, 0.012, 'highpass', 5000, 0);
  }
  function triRoll(t, v, rate) {   // チリリリ
    for (var k = 0; k < 12; k++) triangle(t + k * 0.065, v * (k % 2 ? 0.5 : 0.65), 0.5, rate);
    triangle(t + 12 * 0.065, v * 0.7, 2.6, rate);
  }

  // ---------- がっきと 音の 名前 ----------
  var DEG = [0, 2, 4, 5, 7, 9, 11, 12];   // ド レ ミ ファ ソ ラ シ ド
  var NOTE_NAMES = ['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ', 'ド'];
  // step：ドからの 白い けんばんの 位置（ド=0、レ=1 … 上のド=7、ひくい ソ=-3 など）→ 半音の 数
  function stepSemi(step) {
    var o = Math.floor(step / 7), k = step - o * 7;
    return o * 12 + DEG[k];
  }
  function stepName(step) { return NOTE_NAMES[((step % 7) + 7) % 7]; }
  function freqOf(base, step) { return base * Math.pow(2, stepSemi(step) / 12); }

  // sound：けんばんの がっきは 0〜7（ド〜ド）、ほかは 0（1つめの 音）・1（2つめの 音）
  // scale：音の 大きさの 倍率（ためしに ならす ときは 小さめに）
  // rate：すず・トライアングルの 音の 高さの 倍率（じゆう モードで 少しずつ 変える）
  function play(inst, sound, ms, scale, rate) {
    if (!ensure()) return;
    var t = at(ms);
    var v = 0.55 * (scale == null ? 1 : scale);
    switch (inst) {
      case 'piano': piano(freqOf(261.63, sound), t, v * 0.8); break;
      case 'mokkin': mokkin(freqOf(523.25, sound), t, v * 0.85); break;
      case 'taiko': if (sound === 1) ka(t, v * 0.8); else don(t, v * 1.1); break;
      case 'suzu': if (sound === 1) suzuRoll(t, v * 0.8, rate); else suzuHit(t, v, rate); break;
      case 'castanet': castanet(t, v * 0.9); if (sound === 1) castanet(t + 0.14, v); break;
      case 'triangle': if (sound === 1) triRoll(t, v * 0.8, rate); else triangle(t, v, 3.2, rate); break;
      case 'wadaiko': wadaiko(sound, t, v); break;
      case 'tambourine': tambourine(sound, t, v * 0.9); break;
      case 'maracas': maracas(sound, t, v * 0.8); break;
      case 'cymbal': cymbal(sound, t, v * 0.8, rate); break;
      default:
        // 音の 高さが ある がっき：sound は けんばんの 位置（step）
        if (isVoice(inst)) {
          var vc = voice(inst, noteFreq(inst, sound), t, (VOL[inst] || 0.4) * v / 0.55);
          if (vc) vc.release(t + PLAY_LEN[inst]);
        }
    }
  }

  // ---------- ふえた がっき（音の 高さが ある もの）----------
  // voice(id, freq, t, v)：鳴らしはじめて、{ release(rt) }（rt：音の 時こく）を かえす。play は しぜんな 長さで release する
  var BASE = { piano: 261.63, organ: 261.63, mokkin: 523.25, tekkin: 523.25, marimba: 261.63, recorder: 523.25,
               harmonica: 523.25, flute: 523.25, guitar: 261.63, harp: 261.63, violin: 261.63, koto: 261.63, handbell: 523.25 };
  var PLAY_LEN = { organ: 0.7, tekkin: 1.6, marimba: 0.6, recorder: 0.55, harmonica: 0.55, flute: 0.6, guitar: 2.2,
                   harp: 2.6, violin: 0.7, koto: 1.8, handbell: 2.4 };
  var VOL = { organ: 0.32, tekkin: 0.42, marimba: 0.6, recorder: 0.34, harmonica: 0.26, flute: 0.34, guitar: 0.62,
              harp: 0.55, violin: 0.28, koto: 0.6, handbell: 0.36 };
  function relApi(g, srcs, rel) {
    var done = false;
    return {
      release: function (rt) {
        if (done) return;
        done = true;
        if (rt == null) rt = ctx.currentTime;
        g.gain.cancelScheduledValues(rt);
        g.gain.setTargetAtTime(0.0001, rt, rel);
        srcs.forEach(function (o) { try { o.stop(rt + rel * 8 + 0.1); } catch (e) {} });
      }
    };
  }
  function osc(type, freq, t, dest, gain, detune) {
    var o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (detune) o.detune.setValueAtTime(detune, t);
    var og = ctx.createGain();
    og.gain.value = gain;
    o.connect(og);
    og.connect(dest);
    o.start(t);
    return o;
  }
  // ゆらぎ（ビブラート）：delay びょう あとから だんだん
  function vibrato(oscs, t, rate, cents, delay) {
    var l = ctx.createOscillator();
    l.frequency.value = rate;
    var lg = ctx.createGain();
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(cents, t + delay + 0.3);
    l.connect(lg);
    oscs.forEach(function (o) { lg.connect(o.detune); });
    l.start(t);
    return l;
  }
  // いきの 音（ふく がっき）
  function breath(t, dest, freq, v, q) {
    var s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    s.loop = true;
    var f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q || 1.5;
    var g = ctx.createGain();
    g.gain.value = v;
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t, Math.random() * 0.5);
    return s;
  }
  // はじく 弦（ギター・ハープ・こと）：Karplus-Strong で 弦の ふるえを 作る（いちど 作った 音は とっておく）
  var ksCache = {};
  function ksBuffer(freq, damp, bright, secs) {
    var sr = ctx.sampleRate, N = Math.max(2, Math.round(sr / freq));
    var key = N + ':' + damp + ':' + bright + ':' + secs;
    if (ksCache[key]) return ksCache[key];
    var n = Math.floor(sr * secs), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
    var line = new Float32Array(N), prev = 0, i, idx = 0;
    for (i = 0; i < N; i++) { prev += bright * ((Math.random() * 2 - 1) - prev); line[i] = prev; }
    for (i = 0; i < n; i++) {
      var cur = line[idx], nxt = line[(idx + 1) % N];
      line[idx] = damp * 0.5 * (cur + nxt);
      d[i] = cur;
      idx = (idx + 1) % N;
    }
    ksCache[key] = { buf: buf, N: N };
    return ksCache[key];
  }
  function pluck(freq, t, dest, damp, bright, secs, bend) {
    var k = ksBuffer(freq, damp, bright, secs);
    var s = ctx.createBufferSource();
    s.buffer = k.buf;
    var rate = freq * (k.N + 0.5) / ctx.sampleRate;   // ずれた 高さを なおす
    if (bend) { s.playbackRate.setValueAtTime(rate * bend, t); s.playbackRate.exponentialRampToValueAtTime(rate, t + 0.09); }
    else s.playbackRate.setValueAtTime(rate, t);
    s.connect(dest);
    s.start(t);
    return s;
  }
  function voice(id, freq, t, v) {
    var g, srcs = [], rel = 0.1, f;
    switch (id) {
      case 'organ':   // オルガン：いくつもの 笛を かさねた、のびる 音
        g = holdEnv(t, v, 0.9, 0.15, 40, master);
        f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 4200; f.connect(g);
        [[1, 1], [2, 0.55], [3, 0.3], [4, 0.22], [6, 0.1]].forEach(function (p) { srcs.push(osc('sine', freq * p[0], t, f, p[1] * 0.45)); });
        srcs.push(vibrato(srcs.slice(), t, 5.6, 5, 0));
        rel = 0.06; break;
      case 'tekkin':  // てっきん：金ぞくの 板。キーンと 長く のこる
        g = holdEnv(t, v, 0.45, 0.5, 2.8, master);
        srcs.push(osc('sine', freq, t, g, 1));
        tone('sine', freq * 2.76, t, v * 0.3, 0.001, 0.6);
        tone('sine', freq * 5.4, t, v * 0.12, 0.001, 0.25);
        noise(t, v * 0.12, 0.015, 'highpass', 4000, 0);
        rel = 0.3; break;
      case 'marimba': // マリンバ：木の 板と 下の くだで、やわらかく ふくらむ 音
        g = holdEnv(t, v, 0.3, 0.25, 1.1, master);
        srcs.push(osc('sine', freq, t, g, 1));
        tone('sine', freq * 4, t, v * 0.22, 0.002, 0.12);
        tone('sine', freq * 10, t, v * 0.05, 0.001, 0.04);
        noise(t, v * 0.25, 0.02, 'lowpass', 1200, 0.7);
        rel = 0.15; break;
      case 'recorder': // リコーダー：やわらかい 木の 笛
        g = holdEnv(t, v, 0.9, 0.12, 30, master);
        f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3000; f.connect(g);
        srcs.push(osc('triangle', freq, t, f, 0.8));
        srcs.push(osc('sine', freq * 2, t, f, 0.12));
        srcs.push(breath(t, g, freq * 2, 0.05, 2));
        rel = 0.05; break;
      case 'harmonica': // ハーモニカ：リードが ふるえる、すこし ビリッと した 音
        g = holdEnv(t, v, 0.85, 0.12, 30, master);
        var trem = ctx.createGain(); trem.gain.value = 0.85; trem.connect(g);
        var tl = ctx.createOscillator(); tl.frequency.value = 6.2;
        var tlg = ctx.createGain(); tlg.gain.value = 0.12; tl.connect(tlg); tlg.connect(trem.gain); tl.start(t); srcs.push(tl);
        f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = Math.min(4000, freq * 2.5); f.Q.value = 0.7; f.connect(trem);
        srcs.push(osc('sawtooth', freq, t, f, 0.7));
        srcs.push(osc('square', freq, t, f, 0.25, 6));
        rel = 0.07; break;
      case 'flute':  // フルート：いきの まじった すんだ 音。のばすと ゆらぐ
        g = holdEnv(t, v, 0.92, 0.15, 30, master);
        var fo = [osc('sine', freq, t, g, 0.85), osc('triangle', freq, t, g, 0.2), osc('sine', freq * 2, t, g, 0.08)];
        srcs = srcs.concat(fo);
        srcs.push(vibrato(fo, t, 5, 7, 0.25));
        srcs.push(breath(t, g, freq * 1.5, 0.07, 1.2));
        rel = 0.09; break;
      case 'violin': // バイオリン：弓で こする 音。のばすと ゆらぐ
        g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.setTargetAtTime(v, t, 0.05);
        g.gain.setTargetAtTime(v * 0.85, t + 0.2, 0.3);
        g.connect(master);
        f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3600; f.Q.value = 0.8;
        var pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 2600; pk.gain.value = 6; pk.Q.value = 1.2;
        f.connect(pk); pk.connect(g);
        var vo = [osc('sawtooth', freq, t, f, 0.6), osc('sawtooth', freq, t, f, 0.35, 7)];
        srcs = srcs.concat(vo);
        srcs.push(vibrato(vo, t, 5.5, 9, 0.2));
        srcs.push(breath(t, g, 3200, 0.02, 0.8));
        rel = 0.12; break;
      case 'guitar': // ギター：はじいた 弦
        g = holdEnv(t, v, 1, 0.01, 100, master);
        f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3500; f.connect(g);
        srcs.push(pluck(freq, t, f, 0.996, 0.5, 2.6));
        rel = 0.12; break;
      case 'harp': // ハープ：やわらかく 長く ひびく 弦
        g = holdEnv(t, v, 1, 0.01, 100, master);
        f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; f.connect(g);
        srcs.push(pluck(freq, t, f, 0.9985, 0.25, 3.2));
        rel = 0.35; break;
      case 'koto':  // こと：つよく はじいた、すこし 高さが ゆれる 弦
        g = holdEnv(t, v, 1, 0.01, 100, master);
        f = ctx.createBiquadFilter(); f.type = 'peaking'; f.frequency.value = 2000; f.gain.value = 5; f.connect(g);
        srcs.push(pluck(freq, t, f, 0.994, 0.85, 2.4, 1.025));
        noise(t, v * 0.12, 0.02, 'highpass', 3000, 0);
        rel = 0.2; break;
      case 'handbell': // ハンドベル：まるく すんだ かねの 音
        g = holdEnv(t, v, 0.7, 0.6, 3.2, master);
        srcs.push(osc('sine', freq, t, g, 1));
        [[2.0, 0.45, 1.8], [3.01, 0.22, 1.2], [4.17, 0.12, 0.8], [5.43, 0.07, 0.5]].forEach(function (p) {
          tone('sine', freq * p[0], t, v * p[1], 0.002, p[2]);
        });
        noise(t, v * 0.06, 0.01, 'highpass', 5000, 0);
        rel = 0.5; break;
      default:
        return null;
    }
    return relApi(g, srcs, rel);
  }
  function isVoice(id) { return !!PLAY_LEN[id]; }

  // ---------- ふえた がっき（音の 高さが ない もの）----------
  // わだいこ：おなかに ひびく ドーン（sound 1：ふちの カッ）
  function wadaiko(sound, t, v) {
    if (sound === 1) {
      noise(t, v * 0.8, 0.04, 'bandpass', 2300, 6);
      tone('sine', 1500, t, v * 0.25, 0.001, 0.03);
      tone('triangle', 700, t, v * 0.3, 0.001, 0.05);
      return;
    }
    var o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.55);
    var g = env(t, v * 1.1, 0.006, 1.6); o.connect(g); o.start(t); o.stop(t + 1.7);
    var o2 = ctx.createOscillator(); o2.type = 'triangle';
    o2.frequency.setValueAtTime(72, t); o2.frequency.exponentialRampToValueAtTime(38, t + 0.6);
    var g2 = env(t, v * 0.5, 0.006, 1.1); o2.connect(g2); o2.start(t); o2.stop(t + 1.2);
    noise(t, v * 0.6, 0.25, 'lowpass', 420, 0.7);
  }
  // タンバリン：パン（かわと すず）、シャラシャラ（ふる）
  function jingle(t, v, rate) {
    noise(t, v * 0.3, 0.22, 'highpass', 7000 * (rate || 1), 0);
    for (var i = 0; i < 5; i++) tone('sine', (5200 + Math.random() * 3800) * (rate || 1), t + Math.random() * 0.02, v * 0.06, 0.001, 0.12 + Math.random() * 0.12);
  }
  function tambourine(sound, t, v) {
    if (sound === 1) { for (var k = 0; k < 9; k++) jingle(t + k * 0.07, v * (k % 2 ? 0.45 : 0.7)); return; }
    var o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(230, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.1);
    var g = env(t, v * 0.6, 0.002, 0.14); o.connect(g); o.start(t); o.stop(t + 0.2);
    noise(t, v * 0.4, 0.05, 'bandpass', 1200, 1);
    jingle(t + 0.005, v);
  }
  // マラカス：シャッ（sound 1：シャカシャカ）
  function shake(t, v) {
    var s = ctx.createBufferSource(); s.buffer = noiseBuf;
    var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = 0.7;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random() * 0.5, 0.15);
  }
  function maracas(sound, t, v) {
    if (sound === 1) { [0, 0.12, 0.24, 0.36].forEach(function (d, i) { shake(t + d, v * (i % 2 ? 0.6 : 0.9)); }); return; }
    shake(t, v);
  }
  // シンバル：ジャーン（sound 1：チッ と みじかく）
  var CYM = [340, 590, 830, 1180, 1660, 2430, 3270, 4380];
  function cymbal(sound, t, v, rate) {
    var r = rate || 1, short = sound === 1;
    noise(t, v * (short ? 0.5 : 0.4), short ? 0.07 : 2.3, 'highpass', (short ? 6000 : 3000) * r, 0);
    CYM.forEach(function (fq, i) { tone('sine', fq * r, t, v * 0.05, 0.002, short ? 0.05 : 1.2 + (i % 3) * 0.5); });
  }

  // がっきの 音の 高さ（step：ドからの 白い けんばんの 位置）
  function noteFreq(id, step) { return (BASE[id] || 261.63) * Math.pow(2, stepSemi(step) / 12); }

  function beep(high, ms) {
    if (!ensure()) return;
    var t = at(ms);
    tone('sine', high ? 1318.5 : 880, t, high ? 0.3 : 0.22, 0.005, high ? 0.45 : 0.18);
  }

  // ---------- 曲 ----------
  // melody：「音の名前 + 長さ（はく。1 なら 書かない）」を スペースで 区切る。
  //   ド レ ミ ファ ソ ラ シ … 高い ド は「ド^」。やすみは「-」。例：「ソ2」＝ソを 2はく、「ド.5」＝ドを 半ぱく
  // bass：2はくごとの ひくい 音（ド・ファ・ソ）
  // 曲は songs.js（window.GAKKI_SONGS）に ある
  var SONGS = (global.GAKKI_SONGS || []).slice();
  var BASS = { 'ド': 130.81, 'ファ': 87.31 * 2, 'ソ': 98.0, 'ラ': 110.0, 'レ': 146.83 };
  var MEL_STEP = { 'ド': 0, 'レ': 1, 'ミ': 2, 'ファ': 3, 'ソ': 4, 'ラ': 5, 'シ': 6 };

  function parseSong(s) {
    var notes = [], beat = 0;
    s.melody.trim().split(/\s+/).forEach(function (tok) {
      var m = /^(ド|レ|ミ|ファ|ソ|ラ|シ|-)(\^+|_+)?([0-9.]*)$/.exec(tok);
      if (!m) throw new Error('きょくの かきかたが ちがいます：' + tok);
      var len = m[3] ? Number(m[3]) : 1;
      if (m[1] !== '-') {
        var oct = m[2] ? (m[2][0] === '^' ? m[2].length : -m[2].length) : 0;
        // step：けんばんの 位置（ド=0 … 上のド=7。ひくい 音は マイナス）。おとゲームの レーンにも つかう
        var step = MEL_STEP[m[1]] + oct * 7;
        notes.push({ beat: beat, len: len, freq: 523.25 * Math.pow(2, stepSemi(step) / 12), step: step });
      }
      beat += len;
    });
    var unit = s.unit || 2;
    var bass = s.bass.trim().split(/\s+/).map(function (n, i) {
      return { beat: i * unit, len: unit, freq: BASS[n] || BASS['ド'], root: BASS[n] ? n : 'ド' };
    });
    var lo = Infinity, hi = -Infinity;
    notes.forEach(function (n) { lo = Math.min(lo, n.step); hi = Math.max(hi, n.step); });
    return { notes: notes, bass: bass, beats: beat, lo: lo, hi: hi, unit: unit };
  }
  SONGS.forEach(function (s) {
    var p = parseSong(s);
    s.notes = p.notes; s.bassNotes = p.bass; s.beats = p.beats;
    s.lo = p.lo; s.hi = p.hi; s.unit = p.unit;   // lo・hi：いちばん ひくい／高い 音の 位置（けんばんの はば）
  });
  // beat はくめの 伴奏の 和音（ド・ファ・ソ・ラ・レ）
  function rootAt(song, beat) {
    var b = song.bassNotes[Math.max(0, Math.min(song.bassNotes.length - 1, Math.floor(beat / song.unit)))];
    return b ? b.root : 'ド';
  }

  function melodyNote(freq, t, dur, v, dest) {
    var o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    var o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, t);
    var g2 = ctx.createGain();
    g2.gain.value = 0.12;
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 2600;
    var g = ctx.createGain();
    var hold = Math.max(0.06, dur * 0.82);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.02);
    g.gain.setValueAtTime(v * 0.85, t + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + hold + 0.14);
    o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(dest);
    o.start(t); o2.start(t);
    o.stop(t + hold + 0.2); o2.stop(t + hold + 0.2);
  }
  function bassNote(freq, t, dur, v, dest) {
    var o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, t);
    var o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.setValueAtTime(freq, t);
    var g2 = ctx.createGain();
    g2.gain.value = 0.3;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.015);
    g.gain.exponentialRampToValueAtTime(v * 0.4, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest);
    o.start(t); o2.start(t);
    o.stop(t + dur); o2.stop(t + dur);
  }

  // おとゲームの 伴奏（小さく）：2はくの はじめに ひくい 音と 和音、あいだの はくに かるい 和音、はくごとに シャッと いう 音
  var CHORD = { 'ド': [261.63, 329.63, 392.0], 'ファ': [174.61, 220.0, 261.63], 'ソ': [196.0, 246.94, 293.66],
                'ラ': [220.0, 261.63, 329.63], 'レ': [146.83, 174.61, 220.0] };
  function backing(root, strong, ms, spb) {
    if (!ensure()) return;
    var t = at(ms), beat = spb / 1000;
    if (strong) bassNote(BASS[root], t, beat * 2, 0.16, master);
    (CHORD[root] || CHORD['ド']).forEach(function (f) {
      tone('triangle', f, t, strong ? 0.035 : 0.025, 0.01, Math.min(0.6, beat * 0.7));
    });
    noise(t, strong ? 0.05 : 0.035, 0.03, 'highpass', 7500, 0);
  }

  // 曲を 流す。startMs（performance.now() の 時こく）に 1はくめ。reps：回数（0 は ずっと）
  function Song(song, bpm, reps, startMs) {
    var spb = 60000 / bpm;            // 1はくの ms
    var events = [];
    song.notes.forEach(function (n) { events.push({ beat: n.beat, len: n.len, freq: n.freq, bass: false }); });
    song.bassNotes.forEach(function (n) { events.push({ beat: n.beat, len: n.len, freq: n.freq, bass: true }); });
    events.sort(function (a, b) { return a.beat - b.beat; });
    var idx = 0, rep = 0, stopped = false;
    var bus = null;
    if (ensure()) {
      bus = ctx.createGain();
      bus.gain.value = 1;
      bus.connect(master);
    }
    var self = {
      spb: spb,
      totalMs: reps > 0 ? reps * song.beats * spb : Infinity,
      // ちょっと 先の 音まで よやくする（50ms ごとに よぶ）
      update: function () {
        if (stopped || !bus) return;
        var horizon = performance.now() + 300;
        while (!stopped) {
          if (idx >= events.length) {
            rep++;
            if (reps > 0 && rep >= reps) { stopped = true; break; }
            idx = 0;
          }
          var e = events[idx];
          var ms = startMs + (rep * song.beats + e.beat) * spb;
          if (ms > horizon) break;
          idx++;
          if (ms < performance.now() - 50) continue;   // おくれた 音は とばす
          var t = at(ms), dur = e.len * spb / 1000;
          if (e.bass) bassNote(e.freq, t, dur, 0.22, bus);
          else melodyNote(e.freq, t, dur, 0.2, bus);
        }
      },
      stop: function () {
        stopped = true;
        if (bus && ctx) {
          var b = bus;
          b.gain.cancelScheduledValues(ctx.currentTime);
          b.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
          setTimeout(function () { try { b.disconnect(); } catch (e) {} }, 600);
          bus = null;
        }
      }
    };
    return self;
  }

  // ---------- ワンタッチ えんそう：指を ふれている 間 のびる 音 ----------
  // 音量の うごき：すっと 立ち上がり → すこし 小さく なり → ゆっくり 消えていく（はなすと すぐ しぜんに 消える）
  function holdEnv(t, v, d1, tc1, tail, dest) {
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.setTargetAtTime(v, t, 0.004);
    g.gain.setTargetAtTime(v * d1, t + 0.03, tc1);
    g.gain.setTargetAtTime(0.0001, t + 0.9, tail);
    g.connect(dest || master);
    return g;
  }
  function holdOsc(type, freq, t, g, gain, wave, detune) {
    var o = ctx.createOscillator();
    if (wave) o.setPeriodicWave(wave); else o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (detune) o.detune.setValueAtTime(detune, t);
    var og = ctx.createGain();
    og.gain.value = gain;
    o.connect(og);
    og.connect(g);
    o.start(t);
    return o;
  }
  // kind：'piano' / 'mokkin' / 'soft'（やさしい メロディ）/ 'pad'（伴奏の 和音） / 'bass'
  // もどりちの release(ms) で 消す（ms：performance.now() の 時こく。なければ すぐ）
  function hold(kind, freq, ms, vol) {
    if (!ensure()) return { release: function () {} };
    if (isVoice(kind)) {
      // ふえた がっき：voice を そのまま のばす（はなされなくても 15びょうで 止める）
      var vt = at(ms), vc = voice(kind, freq, vt, (VOL[kind] || 0.4) * (vol / 0.42));
      var vdone = false, vsafe = setTimeout(function () { vapi.release(); }, 15000);
      var vapi = { release: function (rms) { if (vdone) return; vdone = true; clearTimeout(vsafe); vc.release(rms == null ? ctx.currentTime : at(rms)); } };
      return vapi;
    }
    var t = at(ms), v = vol, g, oscs = [];
    if (kind === 'piano') {
      g = holdEnv(t, v, 0.4, 0.35, 5, master);
      var f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.Q.value = 0.5;
      f.frequency.setValueAtTime(Math.min(freq * 9, 9000), t);
      f.frequency.setTargetAtTime(Math.max(freq * 2.4, 600), t + 0.01, 0.5);
      f.connect(g);
      oscs.push(holdOsc(null, freq, t, f, 0.7, pianoWave, 0));
      oscs.push(holdOsc(null, freq, t, f, 0.3, pianoWave, 2.5));
      noise(t, v * 0.08, 0.025, 'highpass', 2500, 0);
    } else if (kind === 'mokkin') {
      g = holdEnv(t, v, 0.35, 0.25, 2.2, master);
      oscs.push(holdOsc('sine', freq, t, g, 1));
      tone('sine', freq * 3.0, t, v * 0.22, 0.001, 0.12);
      noise(t, v * 0.35, 0.025, 'bandpass', Math.min(freq * 2, 3000), 1.5);
    } else if (kind === 'bass') {
      g = holdEnv(t, v, 0.6, 0.5, 3, master);
      oscs.push(holdOsc('sine', freq, t, g, 1));
      oscs.push(holdOsc('triangle', freq, t, g, 0.3));
    } else {   // soft / pad
      g = holdEnv(t, v, kind === 'pad' ? 0.7 : 0.8, 0.5, 4, master);
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = kind === 'pad' ? 1800 : 2600;
      lp.connect(g);
      oscs.push(holdOsc('triangle', freq, t, lp, 1));
      if (kind === 'soft') oscs.push(holdOsc('sine', freq * 2, t, lp, 0.12));
    }
    var done = false;
    var safety = setTimeout(function () { api.release(); }, 15000);   // はなされなくても 15びょうで 止める
    var api = {
      release: function (rms) {
        if (done) return;
        done = true;
        clearTimeout(safety);
        var rt = rms == null ? ctx.currentTime : at(rms);
        g.gain.cancelScheduledValues(rt);
        g.gain.setTargetAtTime(0.0001, rt, kind === 'piano' ? 0.12 : 0.09);
        oscs.forEach(function (o) { try { o.stop(rt + 1.2); } catch (e) {} });
      }
    };
    return api;
  }
  // 和音（伴奏）を のばして 鳴らす。root：ド・ファ・ソ
  // scale：大きさの 倍率（はじめは 1＝小さい 伴奏。めで じゆうの「メロディと ばんそう」では 大きめ）
  function holdChord(root, ms, scale) {
    var k = scale || 1;
    var parts = (CHORD[root] || CHORD['ド']).map(function (f) { return hold('pad', f, ms, 0.03 * k); });
    parts.push(hold('bass', BASS[root] || BASS['ド'], ms, 0.12 * Math.min(k, 1.6)));
    return { release: function (rms) { parts.forEach(function (p) { p.release(rms); }); } };
  }

  // やさしい はくしゅ（さいごまで ひけたとき）
  function applause(ms) {
    if (!ensure()) return;
    var t0 = at(ms);
    for (var i = 0; i < 70; i++) {
      var dt = Math.pow(Math.random(), 1.6) * 2.4;
      var fade = 1 - dt / 2.6;
      noise(t0 + dt, (0.05 + Math.random() * 0.05) * fade, 0.035 + Math.random() * 0.03, 'bandpass', 900 + Math.random() * 1600, 0.9);
    }
  }

  global.Oto = {
    hold: hold,
    holdChord: holdChord,
    applause: applause,
    CHORD: CHORD,
    unlock: unlock,
    setVolume: setVolume,
    play: play,
    beep: beep,
    Song: Song,
    SONGS: SONGS,
    NOTE_NAMES: NOTE_NAMES,
    stepSemi: stepSemi,
    noteFreq: noteFreq,
    stepName: stepName,
    rootAt: rootAt,
    parseSong: parseSong,
    backing: backing,
    supported: !!AC
  };
})(window);
