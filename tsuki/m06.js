// まいつきの あそび：6がつ（あじさい いろかえ・かえるの がっしょう・てるてるぼうず）
// 絵も 曲も すべて オリジナル（部品は ../kisetsu/e-kit.js の KE と buhin.js）
(function () {
  'use strict';
  var K = window.KE, B = window.TsukiBuhin;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK, at = B.at, pair = B.pair;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var AJISAI_SEC = 3.5;     // あじさい 1つの 色が かわるのに いる 長さ（びょう。ぜんぶ たして）
  var KERO_KAI = 10;        // みんなで うたう までに かえるが 鳴く 回数
  var KUMO_SEC = 3;         // くも 1つが どくのに いる 長さ（びょう。ぜんぶ たして）

  function ease(p) { return p * p * (3 - 2 * p); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // しとしと ふる 雨。かえす ものの .to（0〜1）で つよさが かわる
  function ame(g, n, col) {
    var o = { to: 1, k: 1 }, ds = [];
    for (var i = 0; i < n; i++) ds.push({ e: g.add(L('M0 -11 L-3 11', col || '#9cc5e2', 5)), x: -500 + (i * 2000 / n) + (i * 53) % 40, y: (i * 197) % 1100 - 300, v: 250 + (i * 31) % 90 });
    g.each(function (dt) {
      o.k += (o.to - o.k) * Math.min(1, dt * 1.5);
      ds.forEach(function (d, i) { d.y += d.v * dt; if (d.y > 860) d.y = -300; g.put(d.e, d.x - d.y * 0.12, d.y); d.e.setAttribute('opacity', Math.max(0, Math.min(1, o.k * 1.6 - (i % 5) * 0.12) * 0.8).toFixed(2)); });
    });
    return o;
  }
  function kumo(c) { return P('M-150 44 Q-196 40 -190 2 Q-184 -34 -142 -32 Q-134 -84 -78 -80 Q-40 -122 18 -98 Q70 -112 96 -66 Q150 -72 160 -26 Q198 -16 186 20 Q178 46 146 44Z', c, 5) + L('M-100 -34 Q-84 -54 -60 -48 M20 -62 Q46 -72 64 -50 M-40 14 Q-20 24 2 14', K.dk(c, 0.12), 6); }
  function happa(r, k) { return G('rotate(' + r + ')', P('M0 6 Q-50 -16 -44 -62 Q-30 -96 0 -116 Q30 -96 44 -62 Q50 -16 0 6Z', k ? '#7cbf63' : '#8fcb6a', 4.5) + L('M0 0 V-96 M0 -26 L-26 -46 M0 -26 L26 -46 M0 -56 L-22 -74 M0 -56 L22 -74', '#5f9a4c', 4)); }

  // =========================================================
  // 1. あじさい いろかえ（えらぶ・のばす）
  // =========================================================
  var IRO = [
    { n: 'あお', c: ['#7fb0e6', '#96c2ef', '#6a9fdb'], m: '#e8f2fb' },
    { n: 'むらさき', c: ['#ab92d9', '#c0abe5', '#9a7ecb'], m: '#f1eafa' },
    { n: 'ピンク', c: ['#f2a0ba', '#f7b9cc', '#ea8aa8'], m: '#fdeef2' }
  ];
  var SHIRO = { c: ['#eef3dc', '#f6f8ea', '#e6edcf'], m: '#d6e3a8' };
  function hana4(o, i) { return K.ring(0, 0, 4, function () { return P('M0 0 Q-15 -8 -11 -20 Q0 -27 11 -20 Q15 -8 0 0Z', o.c[i % 3], 2.2); }) + C(0, 0, 4, o.m, 1.8); }
  function tama(o, n, rx, ry, k) {      // カードに つかう 花の 玉
    var s = '';
    for (var i = n - 1; i >= 0; i--) { var a = i * 2.4, q = Math.sqrt((i + 0.3) / n); s += G('translate(' + (Math.cos(a) * q * rx).toFixed(1) + ' ' + (Math.sin(a) * q * ry).toFixed(1) + ') rotate(' + (i * 31 % 90) + ') scale(' + k + ')', hana4(o, i)); }
    return s;
  }
  function katatsumuri() {
    return P('M-58 0 Q-74 -4 -70 -26 Q-68 -44 -52 -42 Q-40 -38 -40 -20 Q-20 -14 40 -10 Q64 -6 74 0 Q0 8 -58 0Z', '#f4dcb0', 4.5) + L('M-62 -40 L-72 -64 M-50 -42 L-46 -66', INK, 4) + C(-72, -66, 5, INK, 0) + C(-46, -68, 5, INK, 0) + L('M-64 -22 Q-60 -17 -55 -21', INK, 3) + E(-50, -20, 5, 3.5, '#f29aa3', 0) +
      C(12, -42, 38, '#e0a86c', 5) + L('M12 -42 Q24 -50 24 -36 Q18 -20 2 -26 Q-14 -38 -4 -56 Q14 -72 32 -58', INK, 4.5);
  }
  function ajisai(g) {
    g.view(0, 10, 1000, 560);
    var s = R(-1500, -1500, 4000, 2600, 0, '#dbe7ee', 0) + P('M-1500 380 Q-600 320 200 374 T1500 360 T2500 380 V2000 H-1500Z', '#c3dcc0', 0) + P('M-1500 490 Q-500 470 300 490 T1700 486 T2500 490 V2000 H-1500Z', '#a5cf92', 0);
    for (var i = -10; i < 22; i++) s += at(i * 84 + 30, 530 + ((i * 37) % 60 + 60) % 60, K.leaf(-4, 0, 22, 6, -18, '#7cbf63') + K.leaf(4, 0, 22, 6, 18, '#8fcb6a'));
    g.bg(s);
    var shito = ame(g, 18);
    shito.to = 0.35;
    var KABU = [{ n: 'ひだりの あじさい', x: 180, dir: 'left' }, { n: 'まんなかの あじさい', x: 500, dir: 'center' }, { n: 'みぎの あじさい', x: 820, dir: 'right' }];
    KABU.forEach(function (k) {
      k.y = 312; k.on = false; k.done = false;
      k.e = g.add(L('M0 40 V214', INK, 17) + L('M0 40 V214', '#7cbf63', 11) + at(0, 176, happa(-68, 1) + happa(68, 0)) + at(0, 96, happa(-104, 0) + happa(104, 1)) + '<g></g>');
      k.f = [];
      var n = 27;
      for (var i = n - 1; i >= 0; i--) {
        var a = i * 2.4, q = Math.sqrt((i + 0.3) / n), f = { e: g.add(hana4(SHIRO, i), null, k.e.lastChild), x: Math.cos(a) * q * 112, y: Math.sin(a) * q * 92, r: i * 31 % 90, i: i, k: 1, ok: false };
        g.put(f.e, f.x, f.y, f.r, 1.35);
        k.f.push(f);
      }
      k.jun = shuffle(k.f);
      // この 花に あたる 雨つぶ
      k.ds = [0, 1, 2, 3, 4, 5, 6].map(function (j) { var e = g.add('<g transform="scale(2.1)">' + K.drop(0, 0, 1) + '</g>'); e.setAttribute('opacity', 0); return { e: e, y: -j * 58, x: (j * 67) % 190 - 95 }; });
      k.a = 0;
    });
    var kumoE = g.add(kumo('#c8d4de')), kx = 500, ky = -700;
    g.each(function (dt, t) {
      g.put(kumoE, kx + Math.sin(t) * 6, ky, 0, 0.72);
      KABU.forEach(function (k, i) {
        g.put(k.e, k.x, k.y, Math.sin(t * 1.2 + i * 2) * (k.on ? 2.2 : 1));
        k.f.forEach(function (f) { if (f.k < 1) { f.k = Math.min(1, f.k + dt * 2.6); g.put(f.e, f.x, f.y, f.r, 1.35 * (1 + Math.sin(f.k * Math.PI) * 0.35)); } });
        k.a += ((k.on ? 1 : 0) - k.a) * Math.min(1, dt * 4);
        k.ds.forEach(function (d) { d.y += dt * 330; if (d.y > 225) { d.y -= 240; d.x = Math.random() * 190 - 95; } d.e.setAttribute('opacity', d.y < 0 ? 0 : k.a.toFixed(2)); g.put(d.e, k.x + d.x, 118 + d.y); });
      });
    });
    var iro = 0;
    function round() {
      var n = KABU.filter(function (k) { return !k.done; });
      if (!n.length) { owari(); return; }
      if (n.length === 1) { erabuIro(n[0]); return; }
      g.text(n.length === 3 ? 'どの あじさいに する？' : 'つぎは どの あじさい？');
      g.erabu({ items: n.map(function (k) { return { x: k.x, y: k.y, r: 126 }; }), dirs: n.map(function (k) { return k.dir; }), onPick: function (i) { g.oto('kimaru'); erabuIro(n[i]); } });
    }
    function erabuIro(k) {
      g.text(k.n, null);
      var x0 = kx, y0 = ky;
      g.tween(1.1, function (p) { kx = lerp(x0, k.x, ease(p)); ky = lerp(y0, 106, ease(p)); }, function () {
        g.text('なにいろに する？');
        g.choose({ y: 250, cards: IRO.map(function (o) { return { name: o.n, pic: tama(o, 19, 78, 72, 1.15) }; }), onPick: function (j) { furu(k, IRO[j]); } });
      });
    }
    function furu(k, c) {
      g.text(c.n + 'に なあれ', iro++ ? undefined : g.byHow({ yubi: 'おして いると、あめが ふって いろが かわるよ', koe: 'こえを だすと、あめが ふって いろが かわるよ', me: 'あじさいを みて いると、あめが ふって いろが かわるよ' }));
      function kaeru(f) { if (f.ok) return; f.ok = true; f.k = 0; f.e.innerHTML = hana4(c, f.i); }
      g.nobasu({
        target: { x: k.x, y: k.y, r: 128, dir: k.dir }, need: AJISAI_SEC,
        onMove: function (p, a) { k.on = a; k.jun.forEach(function (f, i) { if (p * k.jun.length > i + 0.4) kaeru(f); }); },
        onDone: function () { k.on = false; k.done = true; k.jun.forEach(kaeru); g.oto('pyon'); g.text('きれいな ' + c.n, null); g.after(1.3, round); }
      });
    }
    function owari() {
      shito.to = 0;
      var y0 = ky;
      g.tween(1.4, function (p) { ky = lerp(y0, -700, ease(p)); });
      var ka = g.add(katatsumuri()), kae = g.add(utaKaeru(KAERU[1], false));
      g.each(function (dt, t) { g.put(ka, Math.max(660, 1180 - t * 46), 552, Math.sin(t * 2) * 1.5, 1.05); });
      g.tween(1.4, function (p) { g.put(kae, lerp(-160, 340, ease(p)), 556 - Math.abs(Math.sin(p * Math.PI * 3)) * 60, 0, 0.72); });
      g.after(1.5, function () { g.finish({ text: 'あじさいが きれいな いろに なったね' }); });
    }
    round();
  }

  // =========================================================
  // 2. かえるの がっしょう（えらぶ・あいず）
  // =========================================================
  // f：鳴く 高さ
  var KAERU = [
    { n: 'おおきい かえる', c: '#6fb572', b: '#e6f2c8', s: 1.36, f: 262, t: 'ゲロ ゲロ' },
    { n: 'まんなかの かえる', c: '#a3cf5c', b: '#f6f5cf', s: 1.12, f: 392, t: 'ケロ ケロ' },
    { n: 'ちいさい かえる', c: '#6cc3b4', b: '#e4f5ea', s: 0.9, f: 587, t: 'ピョコ ピョコ' }
  ];
  // あしもとが 0,0。open：口を あけて うたって いる
  function utaKaeru(o, open) {
    return (open ? pair(C(54, -66, 25, o.b, 4.5)) : '') + pair(P('M30 -34 Q80 -42 82 -8 Q78 4 46 0Z', o.c, 5) + E(54, 0, 26, 9, o.c, 4.5)) + E(0, -50, 58, 50, o.c, 5) + E(0, -32, 38, 28, o.b, 0) + pair(L('M34 -46 Q30 -22 20 -8', INK, 18) + L('M34 -46 Q30 -22 20 -8', o.c, 11) + C(32, -102, 22, o.c, 5)) + E(0, -84, 54, 26, o.c, 0) +
      (open ? pair(L('M20 -102 Q32 -116 44 -102', INK, 5) + E(46, -84, 8, 5, '#f29aa3', 0)) + E(0, -66, 25, 21, '#c9534c', 5) + E(0, -55, 14, 8, '#f29aa3', 0) :
        pair(C(32, -102, 13, '#ffffff', 3) + C(31, -101, 7.5, INK, 0) + C(28, -104, 2.5, '#ffffff', 0) + E(45, -78, 9, 6, '#f29aa3', 0)) + L('M-30 -74 Q0 -52 30 -74', INK, 5));
  }
  // みんなで うたう 曲（オリジナル）。[はく, 高さ, 長さ（はく）, だれ]
  var DO = 262, RE = 294, MI = 330, SO = 392, RA = 440, DO2 = 523, RE2 = 587, MI2 = 659, SO2 = 784;
  var HAKU = 0.36;
  var KYOKU = [
    [0, SO, 1, 1], [1, MI, 0.5, 1], [1.5, MI, 0.5, 1], [2, RA, 1, 1], [3, SO, 1, 1], [4, DO2, 1.5, 1], [6, RA, 1.5, 1],
    [8, SO, 1, 1], [9, RA, 0.5, 1], [9.5, SO, 0.5, 1], [10, MI, 1, 1], [11, RE, 1, 1], [12, MI, 2, 1], [14, MI2, 0.5, 2], [15, MI2, 0.5, 2],
    [16, DO2, 1, 1], [17, RA, 0.5, 1], [17.5, RA, 0.5, 1], [18, SO, 1, 1], [19, MI, 1, 1], [20, RA, 1.5, 1], [22, SO, 1.5, 1],
    [24, MI, 1, 1], [25, SO, 1, 1], [26, RE, 1, 1], [27, MI, 1, 1], [28, DO, 1.5, 1], [30, SO2, 0.5, 2], [31, DO2, 1, 0], [31, MI2, 1, 1], [31, SO2, 1, 2]
  ].concat([0, 2, 4, 6, 8, 10, 12, 16, 18, 20, 22, 24, 26, 28].map(function (h, i) { return [h, [DO, DO, RE, RE, DO, DO, DO, DO, DO, RE, RE, DO, RE, DO][i] * (i % 2 ? 0.75 : 1), 0.7, 0]; }),
    [5, 7, 21, 23].map(function (h, i) { return [h, [RE2, RE2, RE2, MI2][i], 0.5, 2]; })).sort(function (a, b) { return a[0] - b[0]; });
  function gassho(g) {
    var XS = [185, 500, 815], GY = 456;
    g.view(0, 14, 1000, 556);
    var s = R(-1500, -1500, 4000, 2600, 0, '#dceaf0', 0) + P('M-1500 300 Q-600 230 200 290 T1500 276 T2500 300 V2000 H-1500Z', '#c3dcc0', 0) + P('M-1500 372 Q-500 356 300 372 T1700 368 T2500 372 V2000 H-1500Z', '#a9d6e6', 0);
    [[-40, 340, 0.85, 0], [70, 352, 0.7, 1], [935, 350, 0.72, 2], [1045, 338, 0.85, 0]].forEach(function (p) { s += at(p[0], p[1], at(0, 60, happa(-60, 1) + happa(60, 0)) + tama(IRO[p[3]], 14, 66, 58, 1.1), p[2]); });
    [[120, 526], [420, 548], [690, 540], [930, 530], [300, 410], [660, 404]].forEach(function (p) { s += L('M' + (p[0] - 34) + ' ' + p[1] + ' q17 -9 34 0 t34 0', '#d5eef6', 5); });
    g.bg(s);
    var shito = ame(g, 14, '#b5d5e6');
    shito.to = 0.4;
    var wa = XS.map(function (x) { return g.add(E(0, 0, 118, 24, 'none', 0).replace('/>', ' stroke="#e2f4f9" stroke-width="5"/>')); });
    var ks = KAERU.map(function (o, i) {
      var h = g.add(P('M0 0 L128 -12 Q132 26 0 30 Q-132 26 -128 0 Q-120 -26 0 -26 Q90 -26 118 -20Z', '#7cbf63', 5) + L('M0 0 L-96 4 M0 0 L-46 -18 M0 0 L42 20 M0 0 L-40 22', '#5f9a4c', 4));
      return { o: o, i: i, h: h, e: g.add(utaKaeru(o, false)), x: XS[i], open: false, k: 0, kuchi: 0 };
    });
    // なん回 鳴いたかの おんぷ（うすい → 色つき）
    var ON = ['#7ab87c', '#b2d066', '#6cc3b4'], onpu = [];
    for (var i = 0; i < KERO_KAI; i++) { var e = g.add(K.note(0, 0, 2, '#ffffff')); g.put(e, 500 + (i - (KERO_KAI - 1) / 2) * 76, 90); e.setAttribute('opacity', 0.5); onpu.push(e); }
    var end = false;
    g.each(function (dt, t) {
      ks.forEach(function (k) {
        k.k = Math.max(0, k.k - dt * 2.2);
        k.kuchi = Math.max(0, k.kuchi - dt);
        var op = k.kuchi > 0;
        if (op !== k.open) { k.open = op; k.e.innerHTML = utaKaeru(k.o, op); }
        var hop = Math.sin(k.k * Math.PI) * 24, b = Math.sin(t * 1.9 + k.i) * 0.012 + Math.sin(k.k * Math.PI) * 0.07, y = Math.sin(t * 1.3 + k.i * 2) * 4;
        g.put(k.h, k.x, GY + 6 + y, 0, 0.82 + k.o.s * 0.22);
        g.put(k.e, k.x, GY + y - hop, Math.sin(t * (end ? 3.4 : 1.5) + k.i) * (end ? 6 : 1.5), k.o.s * (1 - b), k.o.s * (1 + b));
        var q = 1 - k.k;
        g.put(wa[k.i], k.x, GY + 18, 0, 0.9 + q * 0.6);
        wa[k.i].setAttribute('opacity', (k.k * 0.9).toFixed(2));
      });
    });
    function tobuOnpu(k, col) {
      var e = g.add(K.note(0, 0, 2.1, col), 'top'), y = GY - 150 * k.o.s, d = Math.random() * 60 - 30;
      g.tween(1.3, function (p) { g.put(e, k.x + 56 + d * p + Math.sin(p * 6) * 10, y - p * 90, Math.sin(p * 5) * 14); e.setAttribute('opacity', Math.min(1, (1 - p) * 2).toFixed(2)); }, function () { e.remove(); });
    }
    function naku(k) {
      k.k = 1; k.kuchi = 0.62;
      var f = k.o.f;
      g.fushi([[0, f, 0.2, 0.15, 'triangle', f * 1.16], [0.24, f, 0.32, 0.15, 'triangle', f * 1.22]]);
      tobuOnpu(k, ON[k.i]);
    }
    function round(n) {
      if (n >= KERO_KAI) { sene(); return; }
      if (!n) g.text('だれに ないて もらう？', 'かえるさんを えらぶと、ないて くれるよ。だれに ないて もらう？');
      g.erabu({ items: ks.map(function (k) { return { x: k.x, y: GY - 62 * k.o.s, r: 112 }; }), onPick: function (i) {
        naku(ks[i]);
        g.text(ks[i].o.t, null);
        var e = onpu[n];
        e.innerHTML = K.note(0, 0, 2, ON[i]);
        e.setAttribute('opacity', 1);
        g.after(0.9, function () { round(n + 1); });
      } });
    }
    function sene() {
      g.after(0.5, function () {
        g.text('みんなで うたおう', g.byHow({ yubi: 'おすと、みんなで うたうよ', koe: 'こえを だすと、みんなで うたうよ', me: 'まんなかの かえるさんを みつめると、みんなで うたうよ' }));
        g.aizu({ target: { x: 500, y: GY - 70, r: 118, dir: 'center' }, onFire: function () {
          g.text('せーの！', null);
          g.after(0.7, utau);
        } });
      });
    }
    function utau() {
      g.text('かえるの がっしょう', null);
      g.fushi(KYOKU.map(function (n) { return [n[0] * HAKU, n[1], Math.max(0.2, n[2] * HAKU * 0.95), n[3] === 1 ? 0.12 : 0.075, 'triangle']; }));
      // 口の うごきは、音と ずれない ように ほんとうの 時計で あわせる
      var t0 = performance.now(), i = 0;
      g.each(function () {
        var h = (performance.now() - t0) / 1000 / HAKU;
        while (i < KYOKU.length && KYOKU[i][0] <= h) {
          var n = KYOKU[i++], k = ks[n[3]];
          if (h - n[0] > 1.5) continue;
          k.k = 1; k.kuchi = Math.max(0.22, n[2] * HAKU * 0.8);
          if (i % 3 === 0) tobuOnpu(k, ON[k.i]);
        }
        if (h >= 33 && !end) { end = true; shito.to = 0; g.finish({ text: 'すてきな がっしょう だったね！' }); }
      });
    }
    round(0);
  }

  // =========================================================
  // 3. てるてるぼうず（あいず・のばす）
  // =========================================================
  // ひもの さきが 0,0
  function teru(o, niko) {
    return L('M0 0 V40', '#a8805c', 5) + P('M-14 104 Q-30 150 -58 176 Q-40 172 -30 186 Q-14 174 0 188 Q14 174 30 186 Q40 172 58 176 Q30 150 14 104Z', '#fffdf7', 5) + L('M-12 128 L-22 164 M12 128 L22 164', '#e3dccd', 4.5) + C(0, 72, 40, '#fffdf7', 5) + P('M-26 104 Q0 114 26 104 L24 116 Q0 126 -24 116Z', o, 4) + P('M0 112 L-26 100 L-26 128Z M0 112 L26 100 L26 128Z', o, 4) + C(0, 113, 6, o, 3.5) +
      (niko ? L('M-23 70 Q-15 58 -7 70 M7 70 Q15 58 23 70', INK, 4.5) + P('M-11 80 Q0 85 11 80 Q9 94 0 94 Q-9 94 -11 80Z', '#d9534c', 3) + E(-27, 82, 7, 5, '#f29aa3', 0) + E(27, 82, 7, 5, '#f29aa3', 0) : at(0, 72, K.face(0, 0, 2.1)));
  }
  function teruteru(g) {
    var bgE = document.getElementById('lyBg');
    g.view(0, 10, 1000, 560);
    var OKA = P('M-1500 420 Q-700 350 100 412 T1300 396 T2500 420 V2000 H-1500Z', '#b9d8ae', 0) + P('M-1500 492 Q-500 470 300 492 T1700 486 T2500 492 V2000 H-1500Z', '#9fcb8b', 0);
    g.bg(R(-1500, -1500, 4000, 2600, 0, '#c9d3db', 0));
    var hare = g.add(R(-1500, -1500, 4000, 2600, 0, '#c6e6f8', 0), null, bgE);
    hare.setAttribute('opacity', 0);
    var hi = g.add(K.sun(0, 0, 56), null, bgE);
    hi.setAttribute('opacity', 0);
    // にじ（あとで のびる）
    var NIJI = ['#f0908a', '#f6b87a', '#f8dc7a', '#a8d68c', '#8fc3ec', '#b7a2de'].map(function (c, i) {
      var r = 400 - i * 21, e = g.add('<path d="M' + (500 - r) + ' 500 A' + r + ' ' + r + ' 0 0 1 ' + (500 + r) + ' 500" fill="none" stroke="' + c + '" stroke-width="22" pathLength="100" stroke-dasharray="0 200"/>', null, bgE);
      e.setAttribute('opacity', 0);
      return e;
    });
    var oka = OKA;
    [[60, 500, 0.8, 0], [190, 516, 0.62, 2], [330, 508, 0.55, 1], [690, 510, 0.58, 2], [820, 516, 0.66, 0], [950, 502, 0.8, 1]].forEach(function (p) { oka += at(p[0], p[1], at(0, 70, happa(-60, 1) + happa(60, 0)) + tama(IRO[p[3]], 14, 66, 58, 1.1), p[2]); });
    var CL = [{ x: 190, y: 284, dir: 'left', to: [-420, 250] }, { x: 810, y: 284, dir: 'right', to: [1420, 250] }, { x: 500, y: 256, dir: 'center', to: [500, -330] }];
    var ushiro = g.add(kumo('#b4c0ca')), ub = 1;
    CL.forEach(function (c) { c.e = g.add(kumo(c.dir === 'center' ? '#a9b6c1' : '#bcc8d1')); c.cx = c.x; c.cy = c.y; c.p = 0; });
    g.add(oka);
    var a = ame(g, 34);
    // のき（てるてるぼうずを つるす ところ）
    g.add(R(-1500, -1500, 4000, 1538, 0, '#c79a6c', 0) + L('M-1500 38 H2500', INK, 5) + L('M-1500 16 H2500', '#a8805c', 6));
    var TX = [190, 500, 810], TD = ['left', 'center', 'right'], TC = ['#8fbde0', '#f2a0ba', '#f3c94f'], ts = [], end = false, akaru = 0, akTo = 0;
    var kugi = TX.map(function (x) { return g.add(C(x, 46, 8, '#8a8f96', 3.5) + E(x, 130, 52, 62, 'none', 0).replace('/>', ' stroke="#fffdf7" stroke-width="4" stroke-dasharray="10 12" opacity="0.8"/>')); });
    g.each(function (dt, t) {
      akaru += (akTo - akaru) * Math.min(1, dt * 1.6);
      hare.setAttribute('opacity', akaru.toFixed(3));
      hi.setAttribute('opacity', Math.max(0, akaru * 1.6 - 0.6).toFixed(3));
      g.put(hi, 500, 352, t * 5);
      ub += ((akTo > 0.6 ? 0 : 1) - ub) * Math.min(1, dt * 1.2);
      ushiro.setAttribute('opacity', (ub * 0.7).toFixed(2));
      g.put(ushiro, 640 + Math.sin(t * 0.4) * 14, 196, 0, 0.9);
      CL.forEach(function (c, i) { g.put(c.e, c.cx + Math.sin(t * 0.7 + i) * 9 + (c.on ? Math.sin(t * 8) * 3 : 0), c.cy, 0, 1.08); });
      ts.forEach(function (o, i) { g.put(o.e, o.x, 46 + o.dy, Math.sin(t * (end ? 2.6 : 1.5) + i) * (end ? 11 : 4)); });
    });
    function tsurusu(i) {
      if (i >= 3) { g.after(0.6, function () { kumoUgoku(0); }); return; }
      g.text(i ? 'もう ひとつ' : 'てるてるぼうずを つるそう', i ? null : g.byHow({ yubi: 'おすと、てるてるぼうずを つるすよ', koe: 'こえを だすと、てるてるぼうずを つるすよ', me: 'ひかって いる ところを みつめると、てるてるぼうずを つるすよ' }));
      g.aizu({ target: { x: TX[i], y: 134, r: 84, dir: TD[i] }, onFire: function () {
        kugi[i].lastChild.remove();
        var o = { x: TX[i], dy: 520, c: TC[i], e: g.add(teru(TC[i], false)) };
        ts.push(o);
        g.tween(1, function (p) { o.dy = 520 * (1 - ease(p)); }, function () { g.oto('pon'); g.after(0.5, function () { tsurusu(i + 1); }); });
      } });
    }
    function kumoUgoku(i) {
      if (i >= CL.length) { nijiDeru(); return; }
      var c = CL[i];
      g.text(['くもを どかそう', 'こっちの くもも', 'さいごの くも'][i], i ? undefined : g.byHow({ yubi: 'おして いると、くもが うごくよ', koe: 'こえを だすと、くもが うごくよ', me: 'くもを みて いると、うごくよ' }));
      g.nobasu({
        target: { get x() { return Math.max(150, Math.min(850, c.cx)); }, get y() { return Math.max(190, c.cy); }, r: 138, dir: c.dir }, need: KUMO_SEC,
        onMove: function (p, on) {
          c.on = on;
          var x = lerp(c.x, c.to[0], p * 0.32), y = lerp(c.y, c.to[1], p * (i === 2 ? 0.2 : 0.32));
          c.cx += (x - c.cx) * 0.12; c.cy += (y - c.cy) * 0.12;
          akTo = (i + p * 0.6) / 3 * 0.8; a.to = 1 - (i + p * 0.7) / 3;
        },
        onDone: function () {
          c.on = false;
          var x0 = c.cx, y0 = c.cy;
          g.oto('fuwa');
          akTo = (i + 1) / 3 * 0.85; a.to = 1 - (i + 1) / 3;
          g.tween(1.5, function (p) { c.cx = lerp(x0, c.to[0], p * p); c.cy = lerp(y0, c.to[1], p * p); }, function () { g.after(0.3, function () { kumoUgoku(i + 1); }); });
        }
      });
    }
    function nijiDeru() {
      akTo = 1; a.to = 0;
      g.text('あっ、あめが やんだよ');
      ts.forEach(function (o) { o.e.innerHTML = teru(o.c, true); });
      g.after(1.6, function () {
        NIJI.forEach(function (e) { e.setAttribute('opacity', 0.85); });
        g.tween(2.6, function (p) { NIJI.forEach(function (e, i) { e.firstChild.setAttribute('stroke-dasharray', (Math.max(0, Math.min(1, p * 1.25 - i * 0.05)) * 100).toFixed(1) + ' 200'); }); }, function () {
          end = true;
          g.finish({ text: 'おおきな にじが でたよ！' });
        });
      });
    }
    tsurusu(0);
  }

  window.Tsuki.add(6, {
    ajisai: { start: ajisai },
    gassho: { start: gassho },
    teruteru: { start: teruteru }
  });
})();
