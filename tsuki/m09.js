// まいつきの あそび：9がつ（おつきみ うさぎ・むしの オーケストラ・くもを はらおう）
// 絵も 曲も すべて オリジナル（部品は ../kisetsu/e-kit.js の KE と buhin.js）
(function () {
  'use strict';
  var K = window.KE, B = window.TsukiBuhin;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK, at = B.at, pair = B.pair;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var TSUKU_KAI = 3;        // だんご 1つに つく 回数
  var DANGO_KAZU = 5;       // つくる だんごの 数（5まで）
  var MUSHI_KAI = 8;        // ぜんいんの えんそうまでに 虫を えらぶ 回数
  var KUMO_SEC = 2.5;       // くも 1つが どくのに いる 長さ（びょう。ぜんぶ たして）

  function ease(p) { return p * p * (3 - 2 * p); }
  function out(p) { return 1 - Math.pow(1 - p, 3); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function yozora(a, b) { var s = ''; for (var i = 0; i < 16; i++) s += R(-1500, i ? -200 + i * 44 : -1500, 4000, 2600, 0, K.mix(a, b, i / 15), 0); return s; }
  function hoshi(n) { var s = ''; for (var i = 0; i < n; i++) s += C(-900 + (i * 397) % 2800, -700 + (i * 263) % 1040, 2 + i % 3, '#dfe6f5', 0); return s; }
  // すすき（ねもとが 0,0）。k：大きさ、m：むき
  function susuki(h, m, c) {
    var x = 46 * m, d = 'M0 0 Q' + 4 * m + ' ' + (-h * 0.6) + ' ' + x * 0.5 + ' ' + (-h), s = L(d, '#8fa860', 6), i, ho = '';
    for (i = 0; i < 7; i++) ho += L('M' + (x * 0.5 - m * (6 - i) * 0.6) + ' ' + (-h + (6 - i) * 11) + ' q' + 16 * m + ' ' + (i - 30) + ' ' + (34 + i * 2) * m + ' ' + (i * 5 - 18), c || '#f0e2b8', 7);
    return s + L('M0 0 Q' + -14 * m + ' ' + (-h * 0.3) + ' ' + -44 * m + ' ' + (-h * 0.42), '#8fa860', 6) + ho;
  }
  function tsukiE(r) { return C(0, 0, r, '#f9e08c', 5) + [[-0.42, -0.3, 0.16], [0.46, 0.1, 0.12], [0.2, -0.56, 0.1], [-0.5, 0.36, 0.1], [0.36, 0.56, 0.14]].map(function (q) { return E(q[0] * r, q[1] * r, q[2] * r, q[2] * r * 0.8, '#f1cf6c', 0); }).join(''); }

  // =========================================================
  // 1. おつきみ うさぎ（あいず）
  // =========================================================
  function otsukimi(g) {
    g.view(0, 12, 1000, 558);
    var bgE = document.getElementById('lyBg'), GY = 506, UX = 452, UY = 408;
    g.bg(yozora('#34456f', '#5a6da0') + hoshi(40));
    // 月と 月あかり（だんごが ふえると すこしずつ あかるく）
    var hikari = g.add([330, 300, 272, 246, 222, 200, 180, 162, 146, 132, 119].map(function (r) { return C(0, 0, r, '#fbeeb4', 0).replace('/>', ' opacity="0.06"/>'); }).join(''), null, bgE), tsuki = g.add(tsukiE(98), null, bgE), kage = g.add(C(0, 0, 98, '#7f8bb0', 0), null, bgE);
    g.put(hikari, 690, 132); g.put(tsuki, 690, 132); g.put(kage, 690, 132);
    g.add(P('M-1500 470 Q-600 420 200 462 T1500 452 T2500 470 V2400 H-1500Z', '#4c7566', 0) + P('M-1500 520 Q-500 500 300 516 T1700 512 T2500 520 V2400 H-1500Z', '#5d8a72', 0), null, bgE);
    var ss = [[36, 520, 210, 1], [92, 540, 160, 1], [-60, 520, 190, 1], [964, 520, 220, -1], [1050, 530, 180, -1], [908, 548, 150, -1]].map(function (q) { return { x: q[0], y: q[1], e: g.add(susuki(q[2], q[3]), null, bgE) }; });
    // さんぼう（だんごを のせる 台）
    var DX = 812, DY = 432;
    g.add(at(DX, DY, P('M-58 24 H58 L48 96 H-48Z', '#e3bd8a', 5) + C(0, 60, 14, '#b98a5e', 4) + P('M-92 0 H92 L80 26 H-80Z', '#f0d0a0', 5) + P('M-74 0 L-50 -8 H50 L74 0 L0 12Z', '#fffdf7', 4)));
    var dg = g.add('');
    var us = [{ x: 262, s: 1.62, e: g.add('<g>' + B.NAKAMA[0].svg + '</g>') }, { x: 628, s: 1.36, e: g.add('<g>' + B.NAKAMA[0].svg.replace(/#fffdf7/g, '#efe2d4') + '</g>') }];
    // うす と おもち
    var usu = g.add(P('M-88 0 Q-84 52 -54 66 Q-46 76 -66 98 H66 Q46 76 54 66 Q84 52 88 0Z', '#c79a6c', 5) + L('M-60 26 Q-52 48 -40 54 M46 98 Q40 84 44 74', '#a87c50', 5) + E(0, 0, 88, 22, '#e3bd8a', 5) + E(0, 2, 68, 14, '#b98a5e', 0));
    g.put(usu, UX, UY);
    var mochi = g.add(E(0, 0, 56, 26, '#fffdf7', 5) + K.hl(-22, -10, 12, 5, -18));
    // きね：もつ ところが 0,0
    var kine = g.add(L('M-34 0 H168', INK, 22) + L('M-34 0 H168', '#d8a868', 13) + R(146, -44, 44, 104, 9, '#c79a6c', 5) + L('M152 44 H184', '#a87c50', 5));
    var te = g.add(L('M0 0', INK, 32) + L('M0 0', '#fffdf7', 22));
    var n = 0, d = 0, rot = -62, fu = 0, hane = 0, akaru = 0, end = false, dan = [], mk = 1;
    g.each(function (dt, t) {
      hane = Math.max(0, hane - dt * 2); fu = Math.max(0, fu - dt * 2.6);
      ss.forEach(function (o, i) { g.put(o.e, o.x, o.y, Math.sin(t * 0.8 + i) * 2.5); });
      var ak = d / DANGO_KAZU;
      akaru += (ak - akaru) * Math.min(1, dt * 1.1);
      kage.setAttribute('opacity', (0.62 * (1 - akaru)).toFixed(3));
      hikari.setAttribute('opacity', (akaru * (end ? 1 : 0.75)).toFixed(3));
      var hop = end ? Math.abs(Math.sin(t * 2.8)) * 20 : 0, r = rot + (rot < -50 ? Math.sin(t * 1.8) * 3 : 0);
      us.forEach(function (o, i) { var h = end ? Math.abs(Math.sin(t * 2.8 + i)) * 20 : i ? Math.sin(hane * Math.PI) * 14 : 0; g.put(o.e, o.x, GY - h, Math.sin(t * 1.5 + i) * 1.5, o.s); });
      var px = 338, py = 356 - hop;
      g.put(kine, px, py, r);
      var p2 = 'M' + 300 + ' ' + (430 - hop) + ' Q' + 334 + ' ' + (412 - hop) + ' ' + px + ' ' + py + ' M250 ' + (424 - hop) + ' Q286 ' + (396 - hop) + ' ' + (px - 26 * Math.cos(r / 57.3)).toFixed(1) + ' ' + (py - 26 * Math.sin(r / 57.3)).toFixed(1);
      te.firstChild.setAttribute('d', p2); te.lastChild.setAttribute('d', p2);
      g.put(mochi, UX, UY - 14, 0, mk * (1 + Math.sin(fu * Math.PI) * 0.16), mk * (1 - Math.sin(fu * Math.PI) * 0.4));
      dan.forEach(function (o, i) { g.put(o.e, o.x, o.y, 0, o.k * (1 + (end ? Math.sin(t * 2.8 + i) * 0.03 : 0))); });
    });
    var BASHO = [[-46, -28], [46, -28], [0, -28], [-24, -72], [24, -72]];
    function matsu() {
      if (!n && !d) g.text('おもちを つこう', g.byHow({ yubi: 'おすと、うさぎさんが おもちを つくよ', koe: 'こえを だすと、うさぎさんが おもちを つくよ', me: 'おもちを みつめると、うさぎさんが つくよ' }));
      g.aizu({ target: { x: UX, y: UY - 26, r: 118, dir: 'center' }, onFire: tsuku });
    }
    function tsuku() {
      n++;
      g.tween(0.3, function (p) { rot = lerp(-62, 10, p * p); }, function () {
        fu = 1; hane = 1;
        g.oto('pon');
        g.text(n % 2 ? 'ぺったん' : 'ぺったんこ', null);
        g.tween(0.55, function (p) { rot = lerp(10, -62, ease(p)); }, function () { if (n >= TSUKU_KAI) dango(); else g.after(0.1, matsu); });
      });
    }
    function dango() {
      var b = BASHO[d], o = { x: UX, y: UY - 20, k: 0.3, e: g.add(C(0, 0, 25, '#fffdf7', 4.5) + K.hl(-8, -10, 7, 4, -35), null, dg) };
      n = 0; dan.push(o);
      g.tween(0.25, function (p) { mk = 1 - p * 0.9; });
      g.tween(0.95, function (p) { o.x = lerp(UX, DX + b[0], p); o.y = lerp(UY - 20, DY + b[1], p) - Math.sin(p * Math.PI) * 150; o.k = lerp(0.3, 1, Math.min(1, p * 2)); }, function () {
        d++;
        g.fushi([[0, [523, 587, 659, 784, 880][d - 1], 0.45, 0.11, 'triangle']]);
        if (d >= DANGO_KAZU) { owari(); return; }
        g.text(['', 'ひとつ', 'ふたつ', 'みっつ', 'よっつ'][d] + ' できた！');
        g.tween(0.6, function (p) { mk = lerp(0.1, 1, out(p)); });
        g.after(1.3, matsu);
      });
    }
    function owari() {
      g.text('だんごが つめたよ');
      g.after(2.2, function () { end = true; g.oto('pyon'); g.finish({ text: 'おつきさまが ぴかぴかだ！' }); });
    }
    matsu();
  }

  // =========================================================
  // 2. むしの オーケストラ（えらぶ）
  // =========================================================
  // あしもとが 0,0。h：ひいて いる とき true
  function mushi(o, h) {
    var c = o.c, w = o.w;
    return pair(L('M14 -168 Q40 -230 92 -218', INK, 5)) + pair(P(h ? 'M10 -92 Q92 -190 104 -120 Q100 -62 22 -48Z' : 'M10 -92 Q70 -110 68 -50 Q58 -8 22 -26Z', w, 4.5) + L(h ? 'M20 -84 Q64 -128 92 -128 M24 -70 Q64 -92 94 -96' : 'M22 -78 Q48 -78 58 -52 M22 -62 Q42 -58 48 -36', K.dk(w, 0.14), 4)) +
      pair(L('M24 -20 L44 0 M18 -14 L24 2', INK, 8)) + E(0, -56, 40, 50, c, 5) + E(0, -48, 24, 34, K.lt(c, 0.55), 0) + L('M-20 -62 Q0 -54 20 -62 M-22 -42 Q0 -34 22 -42', K.lt(c, 0.25), 4) + E(0, -134, 50, 42, c, 5) +
      (h ? pair(L('M12 -138 Q21 -150 30 -138', '#fffdf7', 5)) + P('M-12 -122 Q0 -116 12 -122 Q10 -106 0 -106 Q-10 -106 -12 -122Z', '#d9534c', 3) : pair(C(21, -138, 11, '#ffffff', 0) + C(20, -137, 6, INK, 0) + C(17, -140, 2, '#ffffff', 0)) + L('M-9 -118 Q0 -110 9 -118', '#fffdf7', 4)) + pair(E(36, -122, 8, 5.5, '#f29aa3', 0)) + o.g(h);
  }
  function ude(x1, y1, x2, y2, c) { return L('M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2, INK, 15) + L('M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2, c, 8); }
  var MUSHI = [
    { n: 'すずむしさん', koe: 'リーン リーン', c: '#6b5b6e', w: '#e2dcef', ne: '#c3b0e6',       // バイオリン
      g: function () { return G('translate(20 -70) rotate(-28)', R(20, -5, 62, 10, 3, '#8a5a34', 4) + P('M-46 0 Q-46 -26 -24 -24 Q-14 -14 -2 -22 Q22 -24 22 0 Q22 24 -2 22 Q-14 14 -24 24 Q-46 26 -46 0Z', '#e08f48', 5) + L('M-30 -4 H70 M-30 4 H70', '#fbeccb', 2.5)) + ude(-34, -78, -8, -62, '#6b5b6e') + ude(34, -80, 64, -96, '#6b5b6e'); } },
    { n: 'こおろぎさん', koe: 'コロコロ コロコロ', c: '#8a5a3c', w: '#e9cfa6', ne: '#f0b070',       // もっきん
      g: function () { return [-60, -30, 0, 30, 60].map(function (x, i) { return R(x - 13, -52 + i * 2, 26, 50 - i * 4, 5, ['#ee7f78', '#f6b45e', '#f8dc72', '#a3d67c', '#7fb8ea'][i], 4); }).join('') + L('M-78 -26 H78', INK, 4) + ude(-34, -82, -48, -66, '#8a5a3c') + ude(34, -82, 48, -66, '#8a5a3c') + L('M-48 -66 L-30 -40 M48 -66 L30 -40', INK, 5) + C(-30, -40, 8, '#fffdf7', 4) + C(30, -40, 8, '#fffdf7', 4); } },
    { n: 'まつむしさん', koe: 'チンチロリン', c: '#b07f4a', w: '#f3e3b0', ne: '#f3d35e',       // すず
      g: function () { return ude(-34, -80, -58, -92, '#b07f4a') + ude(34, -80, 58, -92, '#b07f4a') + [-60, 60].map(function (x) { return at(x, -96, L('M0 0 V-16', INK, 7) + P('M-22 34 Q-20 -4 0 -6 Q20 -4 22 34Z', '#f8d95e', 4.5) + C(0, 38, 7, '#c98a3c', 3.5)); }).join(''); } }
  ];
  // くりかえしの ふし（1かい 8ます）。[ます, 高さ, 長さ, 大きさ, 音色]
  var MASU = 0.3;
  function rin(m, f) { return [0, 0.09, 0.18, 0.27, 0.36].map(function (a) { return [m + a / MASU, f, 0.1, 0.035, 'sine']; }); }
  var KURI = [
    rin(0, 1568).concat(rin(4, 1760)),
    [[0, 523, 0.24, 0.1, 'triangle'], [2, 659, 0.2, 0.085, 'triangle'], [3, 784, 0.2, 0.085, 'triangle'], [4, 440, 0.24, 0.1, 'triangle'], [6, 659, 0.2, 0.085, 'triangle'], [7, 587, 0.2, 0.085, 'triangle']],
    [[1, 1319, 0.5, 0.045, 'sine'], [2, 1175, 0.4, 0.04, 'sine'], [3, 1047, 0.5, 0.045, 'sine'], [5, 1319, 0.5, 0.045, 'sine'], [7, 1047, 0.6, 0.045, 'sine']]
  ];
  // ぜんいんの 曲（オリジナル）。[ます, 高さ, 長さ（ます）]
  var UTA = [[0, 784, 1.5], [2, 659, 1], [3, 784, 1], [4, 880, 2], [6, 784, 1.5], [8, 1047, 1.5], [10, 880, 1], [11, 784, 1], [12, 659, 3],
    [16, 587, 1.5], [18, 659, 1], [19, 784, 1], [20, 880, 1.5], [22, 1047, 1.5], [24, 784, 1], [25, 659, 1], [26, 587, 1], [27, 659, 1], [28, 523, 3.5]];
  var HIKUI = [[0, 262], [4, 220], [8, 262], [12, 196], [16, 294], [20, 220], [24, 196], [28, 262]];
  function orchestra(g) {
    var XS = [185, 500, 815], GY = 482;
    g.view(0, 14, 1000, 556);
    var s = yozora('#34456f', '#6474a6') + hoshi(40) + at(860, 104, tsukiE(58)) + P('M-1500 400 Q-600 350 200 392 T1500 380 T2500 400 V2400 H-1500Z', '#44705f', 0) + P('M-1500 470 Q-500 450 300 470 T1700 464 T2500 470 V2400 H-1500Z', '#5d8a72', 0);
    for (var i = -10; i < 22; i++) s += at(i * 84 + 30, 548 + ((i * 37) % 40 + 40) % 40, K.leaf(-4, 0, 26, 7, -18, '#76a583') + K.leaf(4, 0, 26, 7, 18, '#86b48f'));
    g.bg(s);
    var bgE = document.getElementById('lyBg');
    var ss = [[24, 480, 200, 1], [-50, 490, 230, 1], [344, 462, 170, -1], [664, 462, 170, 1], [980, 480, 190, -1], [1060, 490, 230, -1]].map(function (q) { return { x: q[0], y: q[1], e: g.add(susuki(q[2], q[3]), null, bgE) }; });
    // きのこの ぶたい
    XS.forEach(function (x, i) { g.add(at(x, GY, P('M-34 10 Q-30 50 -40 74 H40 Q30 50 34 10Z', '#fbeccb', 5) + P('M-104 14 Q-98 -20 0 -20 Q98 -20 104 14 Q60 30 0 30 Q-60 30 -104 14Z', ['#a98bd0', '#ee8c7c', '#f0b85a'][i], 5) + E(-58, 6, 13, 7, '#fffdf7', 0) + E(52, 10, 15, 7, '#fffdf7', 0) + E(4, 18, 11, 5, '#fffdf7', 0))); });
    var ms = MUSHI.map(function (o, i) { return { o: o, i: i, on: false, h: false, k: 0, e: g.add(mushi(o, false)) }; });
    var on = [], end = false;
    for (i = 0; i < MUSHI_KAI; i++) { var e = g.add(K.note(0, 0, 2, '#ffffff')); g.put(e, 420 + (i - (MUSHI_KAI - 1) / 2) * 76, 90); e.setAttribute('opacity', 0.45); on.push(e); }
    g.each(function (dt, t) {
      ss.forEach(function (o, i) { g.put(o.e, o.x, o.y, Math.sin(t * 0.8 + i) * 2.5); });
      ms.forEach(function (m) {
        m.k = Math.max(0, m.k - dt * 3);
        if (m.h !== m.on) { m.h = m.on; m.e.innerHTML = mushi(m.o, m.on); }
        g.put(m.e, XS[m.i], GY - 6 - Math.sin(m.k * Math.PI) * 13, m.on ? Math.sin(t * 5.2 + m.i) * 4 : Math.sin(t * 1.3 + m.i) * 1.2, 1.12, 1.12 * (1 + Math.sin(t * 1.8 + m.i) * 0.01));
      });
    });
    function onpu(m) {
      var e = g.add(K.note(0, 0, 1.9, m.o.ne), 'top'), x = XS[m.i] + (Math.random() * 90 - 45), y = GY - 250;
      g.tween(1.3, function (p) { g.put(e, x + Math.sin(p * 6) * 12, y - p * 80, Math.sin(p * 5) * 14); e.setAttribute('opacity', Math.min(1, (1 - p) * 2).toFixed(2)); }, function () { e.remove(); });
    }
    // 「こえ」の ときは、鳴りつづけると 声が きこえない ので、えらぶ たびに 1かいぶん だけ 鳴らす。
    // 「ゆび」「め」の ときは、ずっと 鳴りつづける（入力を とめない 鳴らし方）
    var tsuzuku = g.how !== 'koe', masu = 0, tsugi = 0, uta = false;
    function hitomasu(m, i, ato) {      // i ますめの 音
      return KURI[m.i].filter(function (n) { return Math.floor(n[0]) === i; }).map(function (n) { return [ato + (n[0] - i) * MASU, n[1], n[2], n[3], n[4]]; });
    }
    g.each(function () {
      if (!tsuzuku || uta) return;
      var now = performance.now() / 1000;
      if (!ms.some(function (m) { return m.on; })) { tsugi = 0; return; }
      if (!tsugi || now - tsugi > 1) { tsugi = now; masu = 0; }
      if (now < tsugi) return;
      ms.forEach(function (m) { if (!m.on) return; var ns = hitomasu(m, masu, 0.02); if (ns.length) { g.fushi(ns, true); m.k = 1; if (masu % 4 === m.i % 4) onpu(m); } });
      masu = (masu + 1) % 8; tsugi += MASU;
    });
    function ikkai() {      // 「こえ」の とき：1かいぶん
      var ns = [], ima = ms.filter(function (m) { return m.on; });
      ima.forEach(function (m) { for (var i = 0; i < 8; i++) ns = ns.concat(hitomasu(m, i, i * MASU)); });
      if (!ns.length) return 0.8;
      g.fushi(ns);
      for (var i = 0; i < 4; i++) (function (i) { g.after(i * 2 * MASU, function () { ima.forEach(function (m) { m.k = 1; if (i % 2 === m.i % 2) onpu(m); }); }); })(i);
      return 8 * MASU;
    }
    function round(n) {
      if (n >= MUSHI_KAI) { minna(); return; }
      if (!n) g.text('どの むしさんに する？', 'むしさんを えらぶと、おとが なるよ。もういちど えらぶと、とまるよ');
      g.erabu({ items: XS.map(function (x) { return { x: x, y: GY - 112, r: 128 }; }), onPick: function (i) {
        var m = ms[i];
        m.on = !m.on;
        g.text(m.on ? m.o.koe : m.o.n + 'は おやすみ', null);
        on[n].innerHTML = K.note(0, 0, 2, m.o.ne); on[n].setAttribute('opacity', 1);
        g.after(tsuzuku ? 1.1 : ikkai(), function () { round(n + 1); });
      } });
    }
    function minna() {
      uta = true;
      ms.forEach(function (m) { m.on = false; });
      g.text('さいごは みんなで！');
      g.after(2.4, function () {
        ms.forEach(function (m) { m.on = true; });
        g.text('むしの オーケストラ', null);
        var ns = UTA.map(function (n) { return [n[0] * MASU, n[1], Math.max(0.25, n[2] * MASU * 0.95), 0.1, 'triangle']; }).concat(HIKUI.map(function (n) { return [n[0] * MASU, n[1], 0.8, 0.09, 'triangle']; }));
        [2, 6, 10, 14, 18, 22, 26].forEach(function (m, i) { ns.push([m * MASU, i % 2 ? 1319 : 1568, 0.5, 0.03, 'sine']); });
        [0, 8, 16, 24, 30].forEach(function (m) { ns = ns.concat(rin(m, 1568).map(function (n) { return [n[0] * MASU, n[1], n[2], 0.022, n[4]]; })); });
        g.fushi(ns);
        var t0 = performance.now(), i = 0;
        g.each(function () {
          var h = (performance.now() - t0) / 1000 / MASU;
          while (i < 32 && h >= i) { ms.forEach(function (m) { if (i % 2 === m.i % 2) { m.k = 1; if (i % 6 === m.i * 2 % 6) onpu(m); } }); i++; }
          if (h >= 34 && !end) { end = true; g.finish({ text: 'すてきな えんそう だったね！' }); }
        });
      });
    }
    round(0);
  }

  // =========================================================
  // 3. くもを はらおう（のばす）
  // =========================================================
  function kumo(c) { return P('M-190 56 Q-250 52 -242 4 Q-234 -42 -180 -40 Q-170 -108 -98 -102 Q-50 -154 24 -124 Q90 -142 122 -84 Q190 -92 204 -32 Q252 -20 238 26 Q228 58 186 56Z', c, 5) + L('M-126 -42 Q-106 -68 -76 -60 M26 -78 Q58 -92 82 -64 M-50 18 Q-26 30 2 18', K.dk(c, 0.1), 7); }
  var FUKURO = pair(P('M12 -118 L40 -142 L42 -104Z', '#a98260', 5) + P('M34 -84 Q66 -50 44 -12 Q28 -30 30 -70Z', '#8a6446', 4.5) + L('M10 0 v8 M20 0 v8', '#e09a3c', 6)) + E(0, -62, 46, 62, '#a98260', 5) + E(0, -40, 28, 36, '#f0dfc0', 0) + L('M-14 -48 q6 8 12 0 q6 8 12 0 M-8 -30 q6 8 14 0', '#c9a67c', 4) + pair(C(19, -92, 18, '#fffdf7', 4.5) + C(18, -91, 8, INK, 0) + C(15, -94, 3, '#ffffff', 0) + E(34, -68, 7, 5, '#f29aa3', 0)) + P('M-6 -80 H6 L0 -68Z', '#f3b43c', 3.5);
  function tsukimi(g) {
    var bgE = document.getElementById('lyBg'), MX = 500, MY = 262, RR = 196;
    g.view(0, 14, 1000, 556);
    g.bg(yozora('#2f3f68', '#54669a') + hoshi(40));
    var hikari = g.add([420, 392, 365, 340, 316, 294, 273, 254, 237, 222, 209].map(function (r) { return C(0, 0, r, '#fbeeb4', 0).replace('/>', ' opacity="0.05"/>'); }).join(''), null, bgE), tsuki = g.add(tsukiE(RR), null, bgE);
    g.put(hikari, MX, MY); g.put(tsuki, MX, MY);
    // 月の うさぎ
    var usa = g.add('<g>' + L('M0 0 L22 -42', INK, 27) + L('M0 0 L22 -42', '#fffdf7', 18) + '</g>' + B.NAKAMA[0].svg, null, bgE), UK = 1.62;
    g.add(P('M-1500 470 Q-600 436 200 474 T1500 464 T2500 470 V2400 H-1500Z', '#4c7566', 0) + P('M-1500 536 Q-500 512 300 534 T1700 528 T2500 536 V2400 H-1500Z', '#5d8a72', 0), null, bgE);
    var ss = [[30, 540, 230, 1], [-50, 540, 200, 1], [330, 520, 110, 1], [690, 520, 120, -1], [972, 540, 240, -1], [1056, 540, 200, -1]].map(function (q) { return { x: q[0], y: q[1], e: g.add(susuki(q[2], q[3]), null, bgE) }; });
    // くらい あいだ、野原を くらく して おく（ゆっくり あかるく）
    var kurai = g.add(R(-1500, -1500, 4000, 4000, 0, '#26345a', 0), null, bgE);
    var tomo = [[132, B.NAKAMA[2].svg, 1.05], [868, B.NAKAMA[1].svg, 1.05], [252, FUKURO, 0.86], [748, B.NAKAMA[3].svg, 0.95]].map(function (q, i) { var o = { x: q[0], k: q[2], v: 0, to: 0, i: i, e: g.add(q[1]) }; o.e.setAttribute('opacity', 0); return o; });
    var CL = [{ x: 330, y: 330, dir: 'left', to: -520, c: '#8d99bb' }, { x: 676, y: 322, dir: 'right', to: 1520, c: '#97a3c4' }, { x: 356, y: 176, dir: 'left', to: -520, c: '#a2adcc' }, { x: 640, y: 170, dir: 'right', to: 1520, c: '#adb8d4' }];
    CL.slice().reverse().forEach(function (c) { c.e = g.add(kumo(c.c)); c.cx = c.x; c.on = 0; });
    var kaze = [0, 1, 2, 3, 4].map(function (i) { return { e: g.add(L('M-90 0 Q-30 -16 30 0 T120 -4', '#e6ecf8', 7), 'top'), y: 110 + i * 74, x: i * 260 }; });
    var ak = 0, akTo = 0, fu = 0, muki = -1, act = false, end = false;
    g.each(function (dt, t) {
      ak += (akTo - ak) * Math.min(1, dt * 1.1);
      fu += ((act ? 1 : 0) - fu) * Math.min(1, dt * 3);
      kurai.setAttribute('opacity', (0.5 * (1 - ak)).toFixed(3));
      hikari.setAttribute('opacity', ak.toFixed(3));
      kaze.forEach(function (k, i) { k.x += muki * dt * (260 + i * 24); if (k.x < -500) k.x = 1500; if (k.x > 1500) k.x = -500; g.put(k.e, k.x, k.y + Math.sin(t + i) * 8, 0, 1); k.e.setAttribute('opacity', (fu * 0.6).toFixed(2)); });
      ss.forEach(function (o, i) { g.put(o.e, o.x, o.y, Math.sin(t * 0.8 + i) * 2.5 + fu * muki * 8); });
      CL.forEach(function (c, i) { g.put(c.e, c.cx + Math.sin(t * 0.6 + i) * 9, c.y + Math.sin(t * 0.9 + i) * 4); });
      tomo.forEach(function (o) { o.v += (o.to - o.v) * Math.min(1, dt * 1.6); o.e.setAttribute('opacity', o.v.toFixed(2)); g.put(o.e, o.x, 562 - (end ? Math.abs(Math.sin(t * 2.8 + o.i)) * 18 : 0), Math.sin(t * 1.4 + o.i) * 1.5, o.k); });
      g.put(usa, MX, MY + 158 - (end ? Math.abs(Math.sin(t * 2.4)) * 10 : 0), 0, UK);
      g.put(usa.firstChild, 32, -50, end ? -2 + Math.sin(t * 4.4) * 24 : 104);
    });
    function harau(i) {
      if (i >= CL.length) { deta(); return; }
      var c = CL[i];
      g.text(['くもを はらおう', 'こっちの くもも', 'もうすこし', 'さいごの くも'][i], i ? undefined : g.byHow({ yubi: 'おして いると、かぜが ふいて くもが うごくよ', koe: 'こえが かぜに なって、くもが うごくよ', me: 'くもを みて いると、かぜが ふいて うごくよ' }));
      muki = c.to < 0 ? -1 : 1;
      g.nobasu({
        target: { get x() { return Math.max(170, Math.min(830, c.cx)); }, y: c.y, r: 150, dir: c.dir }, need: KUMO_SEC,
        onMove: function (p, a, dt) { act = a; c.cx += (lerp(c.x, c.to, p * 0.24) - c.cx) * 0.12; akTo = (i + p * 0.6) / CL.length * 0.8; },
        onDone: function () {
          act = false;
          var x0 = c.cx;
          g.oto('fuwa');
          akTo = (i + 1) / CL.length * 0.82;
          g.tween(1.5, function (p) { c.cx = lerp(x0, c.to, p * p); });
          tomo[i].to = 1;
          g.after(0.9, function () { g.text(['たぬきさんが みえた', 'きつねさんが みえた', 'ふくろうさんが みえた', 'りすさんが みえた'][i]); });
          g.after(3, function () { harau(i + 1); });
        }
      });
    }
    function deta() {
      akTo = 1;
      g.text('まんげつだ！');
      g.after(1.8, function () { end = true; g.oto('pyon'); g.finish({ text: 'つきの うさぎさんが てを ふって いるよ' }); });
    }
    harau(0);
  }

  window.Tsuki.add(9, {
    otsukimi: { start: otsukimi },
    orchestra: { start: orchestra },
    tsukimi: { start: tsukimi }
  });
})();
