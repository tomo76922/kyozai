// まいつきの あそび：11がつ（おちばの したに だれがいる？・やきいも ほかほか・もみじの やま）
// 絵は すべて オリジナル（部品は ../kisetsu/e-kit.js の KE と buhin.js）。でんしゃは 本物の 車両に にせない
(function () {
  'use strict';
  var K = window.KE, B = window.TsukiBuhin;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK, at = B.at, pair = B.pair;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var OCHIBA_SEC = 2.5;     // おちばの 山 1つを とばすのに いる 長さ（びょう。ぜんぶ たして）
  var HI_KAI = 3;           // たきびを そだてる 回数
  var HI_SEC = 2;           // たきびを 1かい そだてるのに いる 長さ（びょう）
  var IMO_KAZU = 3;         // わる おいもの 数（3まで）
  var YAMA_SEC = 3;         // 山 1つの 色が かわるのに いる 長さ（びょう）

  function ease(p) { return p * p * (3 - 2 * p); }
  function out(p) { return 1 - Math.pow(1 - p, 3); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sora(a, b) { var s = ''; for (var i = 0; i < 20; i++) s += R(-1500, i ? -300 + i * 42 : -1500, 4000, 2600, 0, K.mix(a, b, i / 19), 0); return s; }
  function kumo(x, y, k) { return G('translate(' + x + ' ' + y + ') scale(' + k + ')', E(-46, 6, 44, 26, '#fffdf7', 0) + E(0, -8, 54, 38, '#fffdf7', 0) + E(50, 6, 42, 24, '#fffdf7', 0) + R(-84, 6, 172, 26, 13, '#fffdf7', 0)); }
  var IRO = ['#e2705a', '#f0a04b', '#f2cc58', '#d98a4c', '#e98a5a', '#eebb50'];
  // おちば（まんなかが 0,0。はば 60 くらい）
  function ha(i) {
    var c = IRO[i % IRO.length], d = K.dk(c, 0.22);
    if (i % 3 === 0) return P('M0 26 L-4 14 L-26 20 L-19 8 L-34 -8 L-17 -7 L-19 -27 L-7 -17 L0 -36 L7 -17 L19 -27 L17 -7 L34 -8 L19 8 L26 20 L4 14Z', c, 4) + L('M0 32 V-22 M0 8 L-19 -4 M0 8 L19 -4', d, 3);
    if (i % 3 === 1) return P('M0 22 Q-30 4 -34 -14 Q-20 -28 -3 -20 L0 -12 L3 -20 Q20 -28 34 -14 Q30 4 0 22Z', c, 4) + L('M0 32 V16 L-18 -10 M0 16 L18 -10', d, 3);
    return P('M0 28 Q-28 6 0 -34 Q28 6 0 28Z', c, 4) + L('M0 34 V-20 M0 10 L-9 0 M0 10 L9 0', d, 3);
  }
  // 木（ねもとが 0,0）
  function ki(c, k) { return G('scale(' + k + ')', R(-11, -70, 22, 74, 4, '#a9805c', 5) + E(0, -128, 72, 76, c, 5) + L('M-34 -132 Q-26 -154 -6 -156 M14 -100 Q34 -104 40 -122', K.dk(c, 0.13), 6)); }
  // ひらひら おちる 葉（うしろの かざり）
  function hirahira(g, n) {
    for (var i = 0; i < n; i++) (function (i) {
      var e = g.add(ha(i), null, document.getElementById('lyBg')), x = (i * 397) % 1100 - 50, y = (i * 173) % 700 - 100, v = 26 + (i * 7) % 16;
      g.each(function (dt, t) { y += v * dt; if (y > 640) y = -140; g.put(e, x + Math.sin(t * 0.9 + i) * 34, y, Math.sin(t * 1.1 + i * 2) * 50, 0.5); });
    })(i);
  }

  // =========================================================
  // 1. おちばの したに だれがいる？（のばす・えらぶ）
  // =========================================================
  // あしもとが 0,0。高さ 130〜160 くらい
  var HARI = P('M-66 -6 L-84 -16 L-72 -30 L-92 -46 L-74 -56 L-86 -80 L-62 -82 L-66 -108 L-46 -104 L-38 -128 L-18 -112 L0 -132 L18 -112 L38 -128 L46 -104 L68 -106 L66 -72 L88 -62 L72 -42 L88 -24 L70 -16 L66 -4Z', '#a57d5e', 5) + E(0, -44, 56, 46, '#f3dcb8', 5) + pair(E(40, -84, 12, 11, '#f3dcb8', 4.5)) + pair(C(22, -54, 6, INK, 0) + E(36, -38, 9, 6, '#f29aa3', 0) + E(22, -3, 15, 8, '#e0bd92', 4.5)) + E(0, -42, 8, 6.5, INK, 0) + L('M-9 -30 Q0 -22 9 -30', INK, 4);
  function donguri(k, m) { return G('scale(' + k + ')', pair(L('M12 -4 V4', INK, 8)) + P('M-38 -62 Q-42 -14 0 0 Q42 -14 38 -62Z', '#d29a5c', 5) + P('M-46 -58 Q-46 -104 0 -106 Q46 -104 46 -58 Q0 -44 -46 -58Z', '#9b7550', 5) + L('M0 -106 V-120', INK, 13) + L('M0 -106 V-119', '#9b7550', 6) + L('M-28 -78 l8 6 M-8 -84 l8 6 M14 -80 l8 6 M-18 -64 l8 4 M6 -66 l8 4', '#7b5a3b', 4) + pair(C(14, -36, 4.6, INK, 0) + E(24, -27, 6, 4, '#f29aa3', 0)) + (m ? P('M-7 -28 Q0 -25 7 -28 Q6 -17 0 -17 Q-6 -17 -7 -28Z', '#d9534c', 2.5) : L('M-7 -26 Q0 -19 7 -26', INK, 3.5))); }
  function ochiba(g) {
    var XS = [180, 500, 820], DIR = ['left', 'center', 'right'], GY = 492, bgE = document.getElementById('lyBg');
    g.view(0, 14, 1000, 556);
    g.bg(sora('#bfe0ee', '#fdf0d6') + kumo(230, 92, 0.8) + kumo(760, 66, 0.62) + P('M-1500 330 Q-700 250 0 316 T1200 300 T2500 330 V2400 H-1500Z', '#eccf98', 0) +
      [[-300, 1.1], [-130, 1.25], [40, 1.1], [190, 0.95], [345, 1.1], [655, 1.1], [810, 0.95], [960, 1.12], [1130, 1.25], [1300, 1.1]].map(function (q, i) { return at(q[0], 404 + (i % 2) * 8, ki(IRO[(i * 2 + (i >> 1)) % 6], q[1])); }).join('') +
      P('M-1500 396 Q-500 380 300 398 T1700 392 T2500 396 V2400 H-1500Z', '#c9c078', 0) + P('M-1500 520 Q-500 506 300 522 T1700 516 T2500 520 V2400 H-1500Z', '#bcb46c', 0));
    var chi = ''; for (var i = 0; i < 34; i++) chi += G('translate(' + (-700 + (i * 613) % 2400) + ' ' + (430 + (i * 89) % 131) + ') rotate(' + (i * 47) % 360 + ') scale(0.42)', ha(i)); g.add(chi, null, bgE);
    hirahira(g, 7);
    var naka = XS.map(function () { return g.add(''); });
    // 山：おくの かたまり（だんだん 小さく）と、1まいずつ とぶ 葉
    var N = 28, yamas = XS.map(function (x, k) {
      var o = { x: x, p: 0, on: 0, v: 0, moto: g.add(P('M-108 8 Q-108 -62 -62 -100 Q-28 -132 6 -130 Q52 -126 76 -86 Q106 -54 108 8Z', '#dc9450', 0)), ha: [] };
      for (var i = 0; i < N; i++) {
        var r = i / N, w = 116 * Math.sqrt(1 - r * 0.93), y = -6 - r * 128, side = (i * 0.618 % 1) * 2 - 1;
        o.ha.push({ e: g.add(ha(i + k)), x: side * w, y: y, r: (i * 71 + k * 40) % 360, q: 0, d: k === 0 ? -1 : k === 2 ? 1 : i % 2 ? 1 : -1, s: 1 + (i % 3) * 0.1 });
      }
      return o;
    });
    var kaze = [0, 1, 2].map(function (i) { return g.add(L('M-80 0 Q-30 -16 20 0 T100 -4', '#ffffff', 7), 'top'); });
    var tomo = [], act = -1, fu = 0, end = false;
    g.each(function (dt, t) {
      fu += ((act >= 0 && yamas[act].on ? 1 : 0) - fu) * Math.min(1, dt * 4);
      yamas.forEach(function (o, k) {
        o.v += (o.p - o.v) * Math.min(1, dt * 5);
        var b = Math.sin(t * 1.7 + k) * 0.012, s = Math.max(0, 1 - o.v * 1.12);
        g.put(o.moto, o.x, GY + 6, 0, 0.4 + 0.6 * s, s * (1 + b)); o.moto.setAttribute('visibility', s < 0.03 ? 'hidden' : 'visible');
        o.ha.forEach(function (h, i) {
          var from = (N - 1 - i) / N * 0.86;      // 上の 葉から とぶ
          if (o.v > from && h.q < 1) h.q = Math.min(1, h.q + dt * 0.75);
          if (h.q >= 1) { h.e.setAttribute('visibility', 'hidden'); return; }
          var q = h.q, yure = (act === k ? fu : 0) * Math.sin(t * 6 + i) * 4;
          g.put(h.e, o.x + h.x + yure + h.d * q * q * 620, GY + h.y - Math.sin(q * 1.9) * 250 + q * q * 40, h.r + yure * 2 + q * 420 * h.d, h.s);
        });
      });
      kaze.forEach(function (e, i) { var u = (t * 0.7 + i / 3) % 1; e.setAttribute('opacity', (fu * Math.sin(u * Math.PI) * 0.85).toFixed(2)); if (act >= 0) g.put(e, yamas[act].x - 130 + u * 260, GY - 190 + i * 62, 0); });
      tomo.forEach(function (o, i) { g.put(o.e, 0, 0 - Math.max(0, Math.sin(t * (end ? 2.8 : 1.8) + i * 1.3)) * (end ? 26 : 7), Math.sin(t * 1.5 + i) * 3, o.k); });
    });
    var DARE = shuffle([{ n: 'りすさん', s: B.NAKAMA[3].svg, k: 1.16 }, { n: 'はりねずみさん', s: HARI, k: 1.12 }, { n: 'どんぐりさん', s: at(-58, 0, donguri(0.86)) + at(58, 0, donguri(0.86, 1)) + at(0, 6, donguri(1.06)), k: 1.08 }]);
    var nokori = [0, 1, 2];
    function round(n) {
      if (!nokori.length) { owari(); return; }
      g.text(n ? 'つぎは どの やま？' : 'おちばの したに だれがいる？', n ? undefined : 'おちばの したに、だれか いるよ。どの やまに する？');
      g.erabu({ items: nokori.map(function (k) { return { x: XS[k], y: GY - 84, r: 132 }; }), dirs: nokori.map(function (k) { return DIR[k]; }), onPick: function (i) { var k = nokori.splice(i, 1)[0]; g.oto('kimaru'); tobasu(n, k); } });
    }
    function tobasu(n, k) {
      var o = yamas[k], d = DARE[n];
      act = k;
      naka[k].innerHTML = d.s;
      g.put(naka[k], XS[k], GY, 0, d.k);
      g.text('はっぱを とばそう', n ? null : g.byHow({ yubi: 'おして いると、かぜが ふいて はっぱが とぶよ', koe: 'こえが かぜに なって、はっぱが とぶよ', me: 'おちばを みて いると、かぜが ふいて はっぱが とぶよ' }));
      g.nobasu({
        target: { x: XS[k], y: GY - 84, r: 132, dir: DIR[k] }, need: OCHIBA_SEC,
        onMove: function (p, a) { o.on = a; o.p = p * 0.8; },
        onDone: function () {
          o.on = 0; o.p = 1;
          g.oto('fuwa');
          g.after(1.5, function () {
            naka[k].innerHTML = '';
            tomo.push({ e: g.add(d.s, null, naka[k]), k: 1 });
            g.oto('pyon');
            g.text(d.n + '、みつけた！');
            g.after(2.5, function () { round(n + 1); });
          });
        }
      });
    }
    function owari() { end = true; g.finish({ text: 'みんな みつかったね！' }); }
    round(0);
  }

  // =========================================================
  // 2. やきいも ほかほか（のばす・あいず）
  // =========================================================
  function imoD(c) { return P('M-88 4 Q-78 -34 -20 -34 Q40 -40 74 -14 Q92 -2 88 8 Q70 34 14 32 Q-50 38 -88 4Z', c, 5) + L('M-52 -12 q10 -5 18 0 M4 -20 q10 -4 18 0 M36 6 q10 -4 18 0 M-24 14 q10 5 20 0', K.dk(c, 0.2), 4.5); }
  // わった おいも（かたほう。わった ところが 右）
  var IMO_HAN = P('M4 -36 Q-46 -36 -74 -14 Q-90 0 -76 12 Q-46 34 4 34Z', '#a4506e', 5) + L('M-52 -8 q10 -5 18 0 M-36 14 q10 5 18 0', '#7f3c55', 4.5) + P('M4 -36 Q16 -26 12 -14 Q24 -4 14 8 Q20 22 4 34 Q-12 20 -10 0 Q-10 -22 4 -36Z', '#fbdc6c', 5) + L('M2 -18 V16', '#fff1b0', 6);
  function yuge(g, x, y, n, sec) {
    for (var i = 0; i < n; i++) (function (i) {
      g.after(i * 0.35, function () {
        var e = g.add(L('M0 0 Q-16 -18 0 -36 T0 -72', '#ffffff', 12), 'top'), x0 = x + (i % 3 - 1) * 42;
        g.tween(sec || 2.4, function (p) { g.put(e, x0 + Math.sin(p * 5 + i) * 8, y - p * 90, 0, 0.8 + p * 0.4); e.setAttribute('opacity', (Math.sin(p * Math.PI) * 0.85).toFixed(2)); }, function () { e.remove(); });
      });
    })(i);
  }
  function yakiimo(g) {
    var bgE = document.getElementById('lyBg'), FX = 500, FY = 398;
    g.view(0, 14, 1000, 556);
    g.bg(sora('#e8b9a0', '#fdeccb') + kumo(770, 82, 0.7) + kumo(180, 70, 0.55) + P('M-1500 300 Q-700 226 0 286 T1200 270 T2500 300 V2400 H-1500Z', '#e5b98c', 0) +
      [[-280, 1], [-110, 1.15], [50, 0.95], [955, 0.95], [1110, 1.15], [1280, 1]].map(function (q, i) { return at(q[0], 350, ki(IRO[(i * 2 + 1) % 6], q[1])); }).join('') +
      P('M-1500 336 Q-500 322 300 338 T1700 332 T2500 336 V2400 H-1500Z', '#d8c08c', 0));
    var chi = ''; for (var i = 0; i < 26; i++) chi += G('translate(' + (-700 + (i * 613) % 2400) + ' ' + (440 + (i * 89) % 121) + ') rotate(' + (i * 47) % 360 + ') scale(0.4)', ha(i)); g.add(chi, null, bgE);
    hirahira(g, 5);
    // くまさん（おとな）と 水の バケツ
    var kuma = g.add(B.KUMA.oki);
    g.add(at(300, 424, P('M-30 -44 H30 L23 0 H-23Z', '#8fbdea', 5) + E(0, -44, 30, 8, '#cfeaf8', 5) + L('M-30 -44 Q0 -88 30 -44', INK, 4.5)));
    var ko = [[762, B.NAKAMA[2].svg, 1.12], [894, B.NAKAMA[3].svg, 1.08]].map(function (q, i) { return { x: q[0], k: q[2], i: i, e: g.add(q[1]) }; });
    // たきび：うしろの ほのお → はっぱの 山 → おいも
    var hono = g.add('<g></g><g></g><g></g>');
    hono.childNodes[0].innerHTML = P('M-104 0 Q-120 -74 -70 -118 Q-72 -84 -48 -82 Q-60 -160 6 -218 Q0 -164 34 -142 Q42 -160 38 -178 Q110 -110 104 0 Q0 26 -104 0Z', '#f28f4e', 0);
    hono.childNodes[1].innerHTML = P('M-70 2 Q-80 -56 -42 -86 Q-42 -60 -26 -58 Q-28 -112 14 -150 Q12 -108 38 -92 Q78 -54 68 2 Q0 20 -70 2Z', '#f9bf55', 0);
    hono.childNodes[2].innerHTML = P('M-38 4 Q-42 -36 -8 -78 Q-4 -50 18 -40 Q42 -20 36 4 Q0 14 -38 4Z', '#fdeb9e', 0);
    var yama = g.add('<g></g>'), sh = P('M-150 26 Q-140 -18 -84 -30 Q0 -58 84 -30 Q142 -16 150 26Z', '#c98548', 0);
    for (i = 0; i < 22; i++) { var u = (i * 0.618 % 1) * 2 - 1; sh += G('translate(' + (u * 134).toFixed(0) + ' ' + (18 - (i % 3) * 15 * (1 - Math.abs(u) * 0.7)).toFixed(0) + ') rotate(' + (i * 71) % 360 + ') scale(0.82)', ha(i)); }
    yama.firstChild.innerHTML = sh;
    var hai = g.add(P('M-150 26 Q-140 -8 -84 -14 Q0 -30 84 -14 Q142 -8 150 26Z', '#a49a92', 5) + L('M-90 6 q14 -8 28 0 M-20 -4 q14 -8 28 0 M50 8 q14 -8 28 0', '#857b74', 5)); hai.setAttribute('opacity', 0);
    g.put(yama, FX, FY); g.put(hai, FX, FY);
    var hk = 0, hkTo = 0.34, act = false, a = 0, end = false, imo = [], yake = 0;
    for (i = 0; i < IMO_KAZU; i++) {
      var ix = IMO_KAZU === 1 ? 0 : (i - (IMO_KAZU - 1) / 2) * (IMO_KAZU === 2 ? 130 : 104);
      var im = g.add('<g>' + imoD('#c0668a') + '</g><g opacity="0">' + imoD('#a4506e') + '</g>');
      imo.push({ e: im, x: FX + ix, y: FY + 6 - (i % 2) * 12, r: [-14, 6, 18][i], k: 0.6, warau: 0 });
    }
    g.each(function (dt, t) {
      hk += (hkTo - hk) * Math.min(1, dt * 1.6); a += ((act ? 1 : 0) - a) * Math.min(1, dt * 3);
      var k = Math.max(0.001, hk * (1 + a * 0.08));
      g.put(hono, FX, FY - 6, 0, 0.45 + 0.6 * k, k * 1.18);
      hono.setAttribute('visibility', hk < 0.02 ? 'hidden' : 'visible');
      [0, 1, 2].forEach(function (i) { g.put(hono.childNodes[i], 0, 0, Math.sin(t * (1.6 + i * 0.4) + i) * 3, 1 + Math.sin(t * 1.9 + i) * 0.03, 1 + Math.sin(t * 2.3 + i * 2) * 0.05); });
      imo.forEach(function (o) { if (o.e) { g.put(o.e, o.x, o.y, o.r, o.k); o.e.lastChild.setAttribute('opacity', yake.toFixed(2)); } });
      g.put(kuma, 176, 432 - (end ? Math.abs(Math.sin(t * 2.6)) * 15 : 0), Math.sin(t * 1.2) * 1.5, 1.42);
      ko.forEach(function (o) { g.put(o.e, o.x, 432 - Math.abs(Math.sin(t * (end ? 2.8 : 1.5) + o.i)) * (end ? 22 : 5), Math.sin(t * 1.6 + o.i) * 2, o.k); });
    });
    function sodateru(n) {
      if (n >= HI_KAI) { yaketa(); return; }
      g.text(n ? ['', 'もっと ほかほかに しよう', 'もうすこし'][Math.min(n, 2)] : 'たきびを おおきく しよう', n ? undefined : g.byHow({ yubi: 'おして いると、たきびが おおきく なるよ', koe: 'こえを だすと、たきびが おおきく なるよ', me: 'たきびを みて いると、おおきく なるよ' }));
      g.nobasu({
        target: { x: FX, y: FY - 70, r: 150, dir: 'center' }, need: HI_SEC,
        onMove: function (p, on) { act = on; hkTo = 0.34 + (n + p) / HI_KAI * 0.72; yake = Math.max(yake, (n + p) / HI_KAI); },
        onDone: function () {
          act = false; g.oto('fuwa');
          for (var i = 0; i < 5; i++) (function (i) {      // はっぱを たす
            var e = g.add(ha(i + n), 'top');
            g.put(e, FX, -90);
            g.tween(1.1, function (p) { g.put(e, FX + (i - 2) * 44 + Math.sin(p * 5 + i) * 14, lerp(150 - i * 12, FY - 4, p * p), p * 260 + i * 60, 0.8); e.setAttribute('opacity', Math.min(1, (1 - p) * 3, p * 5).toFixed(2)); }, function () { e.remove(); });
          })(i);
          g.after(1.8, function () { sodateru(n + 1); });
        }
      });
    }
    function yaketa() {
      g.text('いい においが して きたよ');
      g.after(2.4, function () {
        hkTo = 0;
        g.text('くまさんが ひを けしたよ');
        g.tween(1.8, function (p) { hai.setAttribute('opacity', p.toFixed(2)); yama.setAttribute('opacity', (1 - p).toFixed(2)); }, function () {
          imo.forEach(function (o, i) {
            var x0 = o.x, y0 = o.y, r0 = o.r, x1 = IMO_KAZU === 1 ? 500 : IMO_KAZU === 2 ? [300, 700][i] : [230, 500, 770][i];
            o.sara = g.add(E(0, 8, 124, 30, '#fffdf7', 5) + E(0, 4, 92, 18, '#efe6d6', 0)); o.sara.setAttribute('opacity', 0); g.put(o.sara, x1, 508);
            o.e.parentNode.appendChild(o.e);
            g.after(i * 0.3, function () { g.tween(1.2, function (p) { var q = ease(p); o.x = lerp(x0, x1, q); o.y = lerp(y0, 488, q) - Math.sin(p * Math.PI) * 70; o.r = lerp(r0, 0, q); o.k = lerp(0.6, 1.08, q); o.sara.setAttribute('opacity', Math.min(1, p * 2).toFixed(2)); }); });
          });
          g.after(2.2, function () { waru(0); });
        });
      });
    }
    function waru(n) {
      if (n >= IMO_KAZU) { owari(); return; }
      var o = imo[n];
      g.text(n ? 'つぎの おいもも わろう' : 'おいもを わって みよう', n ? undefined : g.byHow({ yubi: 'やけたよ！ おすと、おいもが ぱかっと われるよ', koe: 'やけたよ！ こえを だすと、おいもが ぱかっと われるよ', me: 'やけたよ！ おいもを みつめると、ぱかっと われるよ' }));
      g.aizu({ target: { x: o.x, y: o.y - 8, r: 118, dir: o.x < 400 ? 'left' : o.x > 600 ? 'right' : 'center' }, onFire: function () {
        var h = g.add('<g>' + IMO_HAN + '</g><g>' + IMO_HAN + '</g>');
        o.e.remove(); o.e = null;
        g.put(h, o.x, o.y, 0, 1.08);
        g.tween(0.6, function (p) { var q = out(p); g.put(h.firstChild, -4 - q * 26, -Math.sin(p * Math.PI) * 14, 8 * q, 0.96); g.put(h.lastChild, 4 + q * 26, -Math.sin(p * Math.PI) * 14, -8 * q, -0.96, 0.96); });
        g.oto('pon');
        yuge(g, o.x, o.y - 46, 6);
        g.text('ぱかっ！ ' + ['ほかほか', 'ほくほく', 'あつあつ'][n % 3]);
        g.after(2.9, function () { waru(n + 1); });
      } });
    }
    function owari() {
      end = true;
      g.each((function () { var s = 0; return function (dt) { s -= dt; if (s < 0) { s = 2.6; imo.forEach(function (o) { yuge(g, o.x, 442, 2, 2.6); }); } }; })());
      g.finish({ text: 'やきいも、いい におい！' });
    }
    // はじめに 火の やくそく
    g.text('ひは おとなと いっしょに');
    g.after(3.4, function () { sodateru(0); });
  }

  // =========================================================
  // 3. もみじの やま（えらぶ・のばす）
  // =========================================================
  // でんしゃ（まんなかの 下が 0,0）。むきは 右。どうぶつは まどの なか
  function sharyo(c, i, sentou) {
    var d = sentou ? 'M-126 -14 V-104 Q-126 -122 -108 -122 H62 Q122 -118 128 -50 V-14Z' : 'M-126 -14 V-104 Q-126 -122 -108 -122 H108 Q126 -122 126 -104 V-14Z';
    var w = sentou ? [[-104, 78], [-14, 92]] : [[-104, 94], [10, 94]];
    return P(d, c, 5) + w.map(function (q) { return R(q[0], -106, q[1], 58, 12, '#fdf3cf', 5); }).join('') + '<g></g>' + P('M-124 -44 H' + (sentou ? 126 : 124) + ' V-28 H-124Z', '#fffaf0', 0) + P(d, 'none', 5) + (sentou ? C(112, -34, 8, '#fdeb9e', 4) : '') + [-78, 0, 78].map(function (x) { return C(x, -10, 15, '#6b5d54', 4.5) + C(x, -10, 5, '#d9cdbd', 0); }).join('');
  }
  var AOI = ['#8fbf78', '#a5cc84', '#7fb270'], AKAKI = [['#e2705a', '#ee8a70', '#d45f50'], ['#f0a04b', '#f6b668', '#e68f3e'], ['#f2cc58', '#f8dc80', '#e8bb44']];
  var YAMA = [
    { x: 180, d: 'M-560 420 Q-250 372 -160 210 Q-60 60 0 60 Q66 60 150 220 Q240 380 520 420Z', y: 60 },
    { x: 500, d: 'M-420 420 Q-200 372 -130 160 Q-50 -6 0 -6 Q50 -6 130 160 Q200 372 420 420Z', y: -6 },
    { x: 820, d: 'M-520 420 Q-240 380 -150 220 Q-66 60 0 60 Q60 60 160 210 Q250 372 560 420Z', y: 60 }
  ];
  function momiji(g) {
    var bgE = document.getElementById('lyBg'), DIR = ['left', 'center', 'right'], RY = 500, TOP = 76;
    g.view(0, 14, 1000, 556);
    g.bg(sora('#a9d6ec', '#eef4e4') + kumo(330, 60, 0.6) + kumo(700, 72, 0.5) + kumo(130, -90, 0.7) + kumo(820, -180, 0.8));
    // 山：みどりの 絵の 上に、いろの ついた 絵を かさねて すこしずつ 出す
    var KIP = [[0, 58, 0.42], [-36, 110, 0.46], [38, 112, 0.46], [-72, 170, 0.5], [-2, 164, 0.52], [70, 172, 0.5], [-104, 236, 0.54], [-34, 226, 0.56], [38, 230, 0.56], [106, 238, 0.54], [-136, 306, 0.58], [-68, 296, 0.6], [2, 300, 0.6], [72, 298, 0.6], [138, 308, 0.58], [-34, 368, 0.62], [38, 370, 0.62], [-108, 374, 0.62], [110, 376, 0.62]];
    var ms = [];
    [1, 0, 2].forEach(function (k) {
      var y = YAMA[k], h = 420 - y.y, m = { k: k, p: 0, v: 0, x: y.x, ha: [] };
      g.add(at(y.x, TOP, P(y.d, '#a9cf8c', 5)), null, bgE);
      m.ji = g.add(at(y.x, TOP, P(y.d, K.mix(AKAKI[k][1], '#ffffff', 0.12), 5)), null, bgE);
      m.ki = KIP.map(function (q, i) {
        var yy = TOP + y.y + 18 + q[1] / 376 * (h - 28), px = y.x + q[0] * 1.02;
        g.add(at(px, yy, ki(AOI[i % 3], q[2])), null, bgE);
        var e = g.add(at(px, yy, ki(AKAKI[k][i % 3], q[2])), null, bgE); e.setAttribute('opacity', 0);
        return e;
      });
      m.ji.setAttribute('opacity', 0);
      ms[k] = m;
    });
    g.add(P('M-1500 470 Q-500 450 300 468 T1700 460 T2500 470 V2400 H-1500Z', '#b9cf86', 0), null, bgE);
    // せんろ
    var s = R(-1500, RY + 14, 4000, 26, 0, '#c9b592', 0); for (var i = -14; i < 26; i++) s += R(i * 84, RY + 6, 44, 12, 3, '#a8805c', 3.5);
    g.add(s + R(-1500, RY, 4000, 9, 0, '#8a8f96', 3.5), null, bgE);
    // でんしゃ
    var OK = shuffle(B.NAKAMA.slice(0, 4).concat([B.PANDA, B.HITSUJI]));
    var tr = g.add(at(-268, 0, L('M126 -22 H142', INK, 12) + sharyo('#7fb8a4', 0)) + at(0, 0, L('M126 -22 H142', INK, 12) + sharyo('#8cc4b0', 1)) + at(268, 0, sharyo('#7fb8a4', 2, true)));
    var kyaku = [];
    [].forEach.call(tr.childNodes, function (c, i) {
      var sl = c.querySelectorAll('g'); sl = [].filter.call(sl, function (q) { return !q.childNodes.length && q.parentNode === c; })[0];
      (i === 2 ? [-65, 32] : [-57, 57]).forEach(function (x, j) { kyaku.push({ x: x, e: g.add(OK[i * 2 + j].svg, null, sl) }); });
    });
    var tx = -900, end = false, run = 0, act = -1, on = false;
    g.each(function (dt, t) {
      ms.forEach(function (m) {
        if (m.v >= 1) return;
        m.v = Math.min(1, m.v + Math.max(0, m.p - m.v) * Math.min(1, dt * 4)); if (m.p >= 1 && m.v > 0.985) m.v = 1;
        m.ji.setAttribute('opacity', m.v.toFixed(3));
        m.ki.forEach(function (e, i) { e.setAttribute('opacity', Math.max(0, Math.min(1, m.v * 3.4 - i / m.ki.length * 2.4)).toFixed(3)); });      // てっぺんから
      });
      g.put(tr, tx, RY + 5 + Math.sin(t * 8) * 1.6 * run, 0, 1.12);
      tr.setAttribute('visibility', tx < -650 ? 'hidden' : 'visible');
      kyaku.forEach(function (o, i) { g.put(o.e, o.x, -47 - (end ? Math.max(0, Math.sin(t * 2.8 + i)) * 6 : 0), Math.sin(t * 1.6 + i) * 3, 0.36); });
    });
    function mau(k, n) {      // 葉が まいおちる
      for (var i = 0; i < n; i++) (function (i) {
        var e = g.add(ha([0, 1, 2][k] + (i % 2) * 6), 'top'), x = YAMA[k].x + (i * 0.618 % 1 - 0.5) * 300, d = i * 0.12;
        e.setAttribute('opacity', 0);
        g.after(d, function () { g.tween(2.4, function (p) { g.put(e, x + Math.sin(p * 6 + i) * 30, 170 + (i % 4) * 40 + p * 250, Math.sin(p * 7 + i) * 60, 0.6); e.setAttribute('opacity', Math.min(1, p * 6, (1 - p) * 4).toFixed(2)); }, function () { e.remove(); }); });
      })(i);
    }
    var nokori = [0, 1, 2];
    function my(k) { return TOP + YAMA[k].y + 170; }
    function round(n) {
      if (!nokori.length) { hashiru(); return; }
      g.text(n ? 'つぎは どの やま？' : 'どの やまに する？', n ? undefined : 'やまの いろが かわるよ。どの やまに する？');
      g.erabu({ items: nokori.map(function (k) { return { x: YAMA[k].x, y: my(k), r: 138 }; }), dirs: nokori.map(function (k) { return DIR[k]; }), onPick: function (i) { var k = nokori.splice(i, 1)[0]; g.oto('kimaru'); someru(n, k); } });
    }
    function someru(n, k) {
      var m = ms[k];
      g.text('やまを そめよう', n ? null : g.byHow({ yubi: 'おして いると、やまの いろが かわるよ', koe: 'こえを だすと、やまの いろが かわるよ', me: 'やまを みて いると、いろが かわるよ' }));
      g.nobasu({
        target: { x: YAMA[k].x, y: my(k), r: 138, dir: DIR[k] }, need: YAMA_SEC,
        onMove: function (p) { m.p = p * 0.96; },
        onDone: function () {
          m.p = 1;
          g.oto('chime');
          mau(k, 9);
          g.after(0.8, function () { g.text(['あかい やまに なったよ', 'だいだいの やまに なったよ', 'きいろい やまに なったよ'][k]); });
          g.after(3.2, function () { round(n + 1); });
        }
      });
    }
    function hashiru() {
      g.text('でんしゃが きたよ');
      run = 1;
      g.after(1.2, function () { g.fushi([[0, 392, 0.4, 0.08, 'triangle'], [0.5, 523, 0.4, 0.08, 'triangle'], [1, 659, 0.4, 0.08, 'triangle'], [1.5, 523, 0.4, 0.08, 'triangle'], [2, 587, 0.4, 0.08, 'triangle'], [2.5, 494, 0.4, 0.08, 'triangle'], [3, 523, 0.9, 0.08, 'triangle']]); });
      g.tween(6, function (p) { tx = lerp(-700, 500, 1 - Math.pow(1 - p, 1.8)); }, function () {
        run = 0; end = true;
        g.finish({ text: 'もみじの やま、きれいだね！' });
      });
    }
    round(0);
  }

  window.Tsuki.add(11, {
    ochiba: { start: ochiba },
    yakiimo: { start: yakiimo },
    momiji: { start: momiji }
  });
})();
