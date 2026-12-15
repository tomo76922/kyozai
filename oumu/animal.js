// おうむがえし：いぬご・ねこご
// 録音した こえから「音の くぎり（音節）」「こえの 高さの 上がり下がり」「こえの 大きさの 変化」だけを よみとり、
// くぎりごとに 犬（わん・わおーん）や 猫（にゃ・にゃーお）の なきごえを プログラムで つくる。
// ・音の ファイルは つかわない（オフラインで うごく）
// ・よみとった ものは なきごえを つくる あいだだけ つかい、どこにも 保存・送信 しない
(function (global) {
  'use strict';

  var HOP = 0.01;          // 10ミリびょう ごとに しらべる
  var WIN = 0.04;          // 40ミリびょう の まどで しらべる
  var LONG_SEC = 0.36;     // これより ながい くぎりは のばす（わおーん・にゃーお）

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- こえを しらべる ----------
  function analyze(x, sr) {
    var hop = Math.round(HOP * sr), win = Math.round(WIN * sr);
    var n = Math.max(0, Math.floor((x.length - win) / hop) + 1);
    var db = new Float32Array(n), f0 = new Float32Array(n);
    // 高さを しらべる ために 1/4 に まびく（かるく するため）
    var ds = 4, dsr = sr / ds;
    var y = new Float32Array(Math.floor(x.length / ds));
    for (var i = 0; i < y.length; i++) {
      var s = 0;
      for (var k = 0; k < ds; k++) s += x[i * ds + k];
      y[i] = s / ds;
    }
    var minLag = Math.floor(dsr / 900), maxLag = Math.ceil(dsr / 75);
    var dwin = Math.round(win / ds);
    for (var f = 0; f < n; f++) {
      var st = f * hop, e = 0;
      for (var j = 0; j < win; j++) e += x[st + j] * x[st + j];
      db[f] = 10 * Math.log(e / win + 1e-10) / Math.LN10;
      // 自己相関で こえの 高さを さがす
      var ds0 = Math.floor(st / ds);
      if (ds0 + dwin + maxLag >= y.length) continue;
      var e0 = 0;
      for (j = 0; j < dwin; j++) e0 += y[ds0 + j] * y[ds0 + j];
      if (e0 < 1e-7) continue;
      var best = 0, bestLag = 0, rs = new Float32Array(maxLag + 2);
      for (var lag = minLag; lag <= maxLag + 1; lag++) {
        var c = 0, e1 = 0;
        for (j = 0; j < dwin; j++) { c += y[ds0 + j] * y[ds0 + j + lag]; e1 += y[ds0 + j + lag] * y[ds0 + j + lag]; }
        var r = c / Math.sqrt(e0 * e1 + 1e-12);
        rs[lag] = r;
        if (lag <= maxLag && r > best) { best = r; bestLag = lag; }
      }
      if (best < 0.5 || !bestLag) continue;
      // 1オクターブ 下を まちがえて えらばないように、みじかい ほうで 十分 にている ものを えらぶ
      for (lag = minLag; lag < bestLag; lag++) {
        if (rs[lag] > best * 0.9 && rs[lag] >= rs[lag - 1] && rs[lag] >= rs[lag + 1]) { bestLag = lag; break; }
      }
      var a = rs[bestLag - 1] || 0, b = rs[bestLag], cc = rs[bestLag + 1] || 0;
      var den = a - 2 * b + cc;
      var sh = den ? clamp(0.5 * (a - cc) / den, -0.5, 0.5) : 0;
      f0[f] = dsr / (bestLag + sh);
    }
    // 大きさを なめらかに
    var env = new Float32Array(n);
    for (f = 0; f < n; f++) {
      var sum = 0, cnt = 0;
      for (k = -2; k <= 2; k++) if (f + k >= 0 && f + k < n) { sum += db[f + k]; cnt++; }
      env[f] = sum / cnt;
    }
    // 高さの とびを ならす（まんなかの 値）
    var f0s = new Float32Array(n);
    for (f = 0; f < n; f++) {
      if (!f0[f]) continue;
      var arr = [];
      for (k = -2; k <= 2; k++) if (f + k >= 0 && f + k < n && f0[f + k]) arr.push(f0[f + k]);
      arr.sort(function (p, q) { return p - q; });
      f0s[f] = arr[arr.length >> 1];
    }
    return { n: n, hop: hop, env: env, f0: f0s };
  }

  // ---------- 音の くぎり（音節）を さがす ----------
  function segment(an) {
    var env = an.env, n = an.n, f, i;
    if (!n) return [];
    var max = -200;
    for (f = 0; f < n; f++) if (env[f] > max) max = env[f];
    var floorDb = Math.max(max - 32, -62);
    // こえが ある ところの まとまり
    var runs = [], st = -1;
    for (f = 0; f <= n; f++) {
      var on = f < n && env[f] > floorDb;
      if (on && st < 0) st = f;
      if (!on && st >= 0) { runs.push([st, f]); st = -1; }
    }
    // ちかすぎる まとまりは つなぐ（40ミリびょう 未満の すきま）
    var merged = [];
    runs.forEach(function (r) {
      var last = merged[merged.length - 1];
      if (last && r[0] - last[1] < 4) last[1] = r[1]; else merged.push(r.slice());
    });
    // まとまりの 中を、大きさの へこみで さらに わける
    var segs = [];
    merged.forEach(function (r) {
      var cuts = [r[0]];
      var peak = -200, peakAt = r[0], valley = 200, valleyAt = -1;
      for (var g = r[0]; g < r[1]; g++) {
        var v = env[g];
        if (v > peak) { peak = v; peakAt = g; valley = 200; valleyAt = -1; }
        else if (v < valley) { valley = v; valleyAt = g; }
        // へこみの あと 4dB 以上 上がり、へこみが まえの 山より 5dB 以上 ひくい → そこで くぎる
        if (valleyAt > 0 && v - valley >= 4 && peak - valley >= 5 &&
            valleyAt - cuts[cuts.length - 1] >= 8 && g - valleyAt >= 2) {
          cuts.push(valleyAt);
          peak = v; peakAt = g; valley = 200; valleyAt = -1;
        }
      }
      cuts.push(r[1]);
      for (i = 0; i + 1 < cuts.length; i++) segs.push([cuts[i], cuts[i + 1]]);
    });
    // みじかすぎる くぎりは すてる（40ミリびょう 未満）
    return segs.filter(function (s) { return s[1] - s[0] >= 4; });
  }

  // ---------- なきごえの もと ----------
  // 声の ひびき（フォルマント）。[F1, F2, F3, 大きさ]
  var V = {
    w: [330, 750, 2300, 0.5], a: [820, 1300, 2600, 1], o: [520, 880, 2500, 0.95], u: [360, 900, 2400, 0.7],
    n: [260, 1500, 2600, 0.35], i: [320, 2250, 3000, 0.75], ny: [300, 1900, 2800, 0.45]
  };
  // くぎりの 中の じかん（0〜1）ごとの ひびき
  var SHAPES = {
    dogShort: [[0, 'w'], [0.16, 'a'], [0.68, 'a'], [0.86, 'n'], [1, 'n']],
    dogLong: [[0, 'w'], [0.08, 'a'], [0.3, 'a'], [0.45, 'o'], [0.8, 'u'], [0.92, 'n'], [1, 'n']],
    catShort: [[0, 'n'], [0.1, 'ny'], [0.25, 'i'], [0.42, 'a'], [1, 'a']],
    catLong: [[0, 'n'], [0.06, 'ny'], [0.15, 'i'], [0.28, 'a'], [0.55, 'a'], [0.8, 'o'], [1, 'u']]
  };
  // 高さの かたち（くぎりの 中）
  function pitchShape(kind, long, u) {
    if (kind === 'dog') return long ? 1 + 0.28 * Math.sin(Math.PI * Math.pow(u, 0.6)) - 0.1 * u : 1 + 0.18 * Math.sin(Math.PI * Math.min(1, u * 1.4));
    return long ? 0.9 + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.25)) : 0.92 + 0.22 * Math.sin(Math.PI * u);
  }
  var VOICES = {
    puppy: { kind: 'dog', f0: 720, fs: 1.3, noise: 0.12, bw: 1.2 },
    bigdog: { kind: 'dog', f0: 210, fs: 0.78, noise: 0.32, bw: 1 },
    kitten: { kind: 'cat', f0: 880, fs: 1.3, noise: 0.06, bw: 1.1 },
    adultcat: { kind: 'cat', f0: 480, fs: 1.05, noise: 0.08, bw: 1 }
  };

  function vowelAt(shape, u) {
    for (var i = 1; i < shape.length; i++) {
      if (u <= shape[i][0]) {
        var a = V[shape[i - 1][1]], b = V[shape[i][1]];
        var t = (u - shape[i - 1][0]) / Math.max(1e-6, shape[i][0] - shape[i - 1][0]);
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
      }
    }
    return V[shape[shape.length - 1][1]];
  }

  // 2次の フィルタ（ひびきを つける）
  function Reso() { this.x1 = this.x2 = this.y1 = this.y2 = 0; this.b0 = this.b2 = this.a1 = this.a2 = 0; }
  Reso.prototype.set = function (f, bw, sr) {
    f = clamp(f, 50, sr * 0.45);
    var w = 2 * Math.PI * f / sr, al = Math.sin(w) * Math.sinh(Math.LN2 / 2 * (bw / f) * w / Math.sin(w));
    var a0 = 1 + al;
    this.b0 = al / a0; this.b2 = -al / a0; this.a1 = -2 * Math.cos(w) / a0; this.a2 = (1 - al) / a0;
  };
  Reso.prototype.run = function (x) {
    var y = this.b0 * x + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  };

  // ---------- なきごえを つくる ----------
  // voiceId：puppy（こいぬ）/ bigdog（おおきい いぬ）/ kitten（こねこ）/ adultcat（おとな ねこ）
  function synth(x, sr, voiceId) {
    var vc = VOICES[voiceId] || VOICES.puppy;
    var an = analyze(x, sr);
    var segs = segment(an);
    var hop = an.hop, n = an.n;
    if (!segs.length) segs = n ? [[0, n]] : [];

    // 話した 人の ふつうの 高さ（まんなか）と、いちばん 大きい ところ
    var all = [];
    for (var f = 0; f < n; f++) if (an.f0[f]) all.push(an.f0[f]);
    all.sort(function (p, q) { return p - q; });
    var med = all.length ? all[all.length >> 1] : 0;
    var maxDb = -200;
    for (f = 0; f < n; f++) if (an.env[f] > maxDb) maxDb = an.env[f];

    // 高さの ない ところは まわりから おぎなう（半音で）
    var semi = new Float32Array(n), last = 0, has = false;
    for (f = 0; f < n; f++) {
      if (an.f0[f] && med) { last = 12 * Math.log(an.f0[f] / med) / Math.LN2; has = true; }
      semi[f] = clamp(last, -9, 9);
    }
    if (!has) for (f = 0; f < n; f++) semi[f] = 0;

    var out = new Float32Array(x.length + Math.round(0.6 * sr));
    var sh = (vc.kind === 'dog');
    var rs = [new Reso(), new Reso(), new Reso()];
    var nz = new Reso();
    var seed = 12345;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff * 2 - 1; }

    segs.forEach(function (sg) {
      var t0 = sg[0] * hop, t1 = sg[1] * hop + Math.round(WIN * sr * 0.5);
      var dur = (t1 - t0) / sr;
      var long = dur >= LONG_SEC;
      // わん は みじかく、のばす ときは もとの ながさ（すこし ながめ）
      var len = long ? Math.min(dur * 1.1, 2.4) : clamp(dur, sh ? 0.14 : 0.18, sh ? 0.3 : 0.4);
      var L = Math.round(len * sr);
      var shape = SHAPES[(sh ? 'dog' : 'cat') + (long ? 'Long' : 'Short')];
      var fs = vc.fs, bwk = vc.bw;
      var phase = 0, vib = 0, jit = 0;
      var segFrames = sg[1] - sg[0];
      var formant = null;
      for (var i = 0; i < L; i++) {
        var u = i / L;
        // もとの こえの 同じ ところ（ながさが ちがっても わりあいで あわせる）
        var fr = Math.min(n - 1, sg[0] + Math.floor(u * segFrames));
        if (i % 64 === 0) {
          formant = vowelAt(shape, u);
          for (var q = 0; q < 3; q++) rs[q].set(formant[q] * fs, (q === 0 ? 90 : q === 1 ? 120 : 180) * fs * bwk, sr);
          nz.set(formant[1] * fs, 600, sr);
        }
        // 高さ：なきごえの かたち × 話した ときの 上がり下がり
        jit += (rnd() * 0.002 - jit * 0.02);
        vib += 2 * Math.PI * 5.5 / sr;
        var f0 = vc.f0 * pitchShape(vc.kind, long, u) * Math.pow(2, semi[fr] * 0.85 / 12) *
                 (1 + jit + (long ? 0.015 * Math.sin(vib) : 0));
        phase += f0 / sr;
        if (phase >= 1) phase -= 1;
        // のこぎり波（なめらかに）を こえの もとに する
        var dt = f0 / sr, p = phase, src = 2 * p - 1;
        if (p < dt) { var t = p / dt; src -= t + t - t * t - 1; }
        else if (p > 1 - dt) { t = (p - 1) / dt; src -= t * t + t + t + 1; }
        var noise = rnd();
        var s = (rs[0].run(src) + 0.55 * rs[1].run(src) + 0.25 * rs[2].run(src)) * formant[3] +
                vc.noise * nz.run(noise) * (sh ? 1 : 0.6);
        // 大きさ：話した ときの 強弱 × はじまり・おわりの なめらかさ
        var g = Math.pow(10, clamp(an.env[fr] - maxDb, -30, 0) / 20);
        g = 0.25 + 0.75 * g;
        var att = sh ? 0.012 : 0.03, rel = sh ? (long ? 0.12 : 0.06) : 0.1;
        var tt = i / sr, env = Math.min(1, tt / att, (len - tt) / rel);
        if (sh && !long) env *= 1 - 0.5 * u;          // わん は すっと きえる
        out[t0 + i] += s * g * Math.max(0, env);
      }
    });

    // ちょうど よい 大きさに
    var peak = 0;
    for (var k = 0; k < out.length; k++) { var a = Math.abs(out[k]); if (a > peak) peak = a; }
    if (peak > 0) for (k = 0; k < out.length; k++) out[k] *= 0.85 / peak;
    var end = out.length;
    while (end > 1 && Math.abs(out[end - 1]) < 1e-4) end--;
    return { data: out.subarray(0, end), count: segs.length };
  }

  global.OumuAnimal = { synth: synth, analyze: analyze, segment: segment };
})(window);
