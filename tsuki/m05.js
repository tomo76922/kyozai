// まいつきの あそび：5がつ（こいのぼり およげ・かしわもち やさん・だいすきな ひとへ はなたば）
// 絵は すべて オリジナル（部品は ../kisetsu/e-kit.js の KE と buhin.js）
(function () {
  'use strict';
  var K = window.KE, B = window.TsukiBuhin;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK, at = B.at;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var KOI_SEC = 4;          // こいのぼり 1ぴきが 空へ 上がるのに いる 長さ（びょう。ぜんぶ たして）
  var KYAKU_KAZU = 3;       // かしわもちやさんの おきゃくさんの 数（3まで）

  function ease(p) { return p * p * (3 - 2 * p); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // ふわふわ のぼる ハート
  function heart(g, x, y, n) {
    for (var i = 0; i < n; i++) (function (i) {
      var e = g.add(P('M0 14 Q-26 -4 -14 -17 Q-4 -23 0 -10 Q4 -23 14 -17 Q26 -4 0 14Z', ['#f5a9bb', '#f8c3a0', '#f7d58a'][i % 3], 3), 'top'), x0 = x + (i - (n - 1) / 2) * 62;
      e.setAttribute('opacity', 0);
      g.tween(2.4 + i * 0.25, function (p) { g.put(e, x0 + Math.sin(p * 6 + i) * 14, y - p * 130, Math.sin(p * 5 + i) * 12, 0.7 + p * 0.5); e.setAttribute('opacity', Math.sin(p * Math.PI).toFixed(2)); }, function () { e.remove(); });
    })(i);
  }

  // =========================================================
  // 1. こいのぼり およげ（えらぶ・のばす）
  // =========================================================
  // くちが 0,0。からだは みぎへ のびる。len：長さ、t：なみの すすみ、amp：なみの 大きさ
  function koiKata(len, t, amp) {
    function cy(s) { return amp * s * Math.sin(5 * s - t); }
    function w(s) { return 42 + 13 * Math.sin(Math.min(1, s * 1.5) * Math.PI) - 19 * s; }
    var a = [], b = [], i, s, n = 11;
    for (i = 0; i <= n; i++) { s = i / n; a.push((s * len).toFixed(1) + ' ' + (cy(s) - w(s)).toFixed(1)); b.unshift((s * len).toFixed(1) + ' ' + (cy(s) + w(s)).toFixed(1)); }
    var e = cy(1.15);
    return { cy: cy, w: w, d: 'M' + a.join(' L') + ' L' + (len * 1.2).toFixed(1) + ' ' + (e - 60).toFixed(1) + ' Q' + (len * 1.12).toFixed(1) + ' ' + (e - 10).toFixed(1) + ' ' + (len * 1.1).toFixed(1) + ' ' + e.toFixed(1) + ' Q' + (len * 1.12).toFixed(1) + ' ' + (e + 10).toFixed(1) + ' ' + (len * 1.2).toFixed(1) + ' ' + (e + 60).toFixed(1) + ' L' + b.join(' L') + 'Z' };
  }
  var UROKO = [];
  [0.36, 0.5, 0.64, 0.78].forEach(function (s, i) { (i % 2 ? [-0.62, 0, 0.62] : [-0.32, 0.32]).forEach(function (v) { UROKO.push([s, v]); }); });
  function uroko(c) { return P('M-13 -15 Q15 -13 15 0 Q15 13 -13 15', c.u, 3.5); }
  function koiKao(c) { return P('M4 -42 Q74 -50 84 0 Q74 50 4 42Z', c.k, 0) + L('M80 -49 Q98 0 80 49', INK, 4.5) + E(1, 0, 11, 41, '#fffdf7', 4.5) + C(48, -12, 18, '#ffffff', 4.5) + C(46, -11, 9, INK, 0) + C(43, -15, 3, '#ffffff', 0) + E(56, 18, 10, 6, '#f29aa3', 0); }
  function koiE(c, len) {      // カードと しるしに つかう とまった 絵
    var k = koiKata(len, 1, 14);
    return P(k.d, c.c, 5) + UROKO.map(function (u) { return at((u[0] * len).toFixed(1), (k.cy(u[0]) + u[1] * k.w(u[0])).toFixed(1), uroko(c), 0.9); }).join('') + koiKao(c);
  }
  var IRO = [
    [{ n: 'くろ', c: '#6d6a74', u: '#a5a3ae', k: '#e8e4dc' }, { n: 'あか', c: '#e2625a', u: '#f6b0a6', k: '#fbe3d6' }, { n: 'あお', c: '#5b8fd0', u: '#aacdf0', k: '#e3eefa' }],
    [{ n: 'みどり', c: '#6fb572', u: '#b9e0b0', k: '#ebf5e0' }, { n: 'きいろ', c: '#f4c64a', u: '#fbe7a6', k: '#fff6dc' }, { n: 'ピンク', c: '#f09ab4', u: '#fad0dc', k: '#fdeef2' }],
    [{ n: 'むらさき', c: '#a184cf', u: '#d3c2ec', k: '#f1eafa' }, { n: 'オレンジ', c: '#f09a4e', u: '#fbd0a2', k: '#fdeedd' }, { n: 'みずいろ', c: '#7cc6dc', u: '#c3e8f1', k: '#ebf8fb' }]
  ];
  function koinobori(g) {
    var PX = 270, Y = [128, 252, 374], LEN = [390, 360, 330];
    g.view(0, 0, 1000, 570);
    var s = R(-1500, -1500, 4000, 2600, 0, '#cfeaf8', 0) + at(720, 86, K.cloud(0, 0, 1.6)) + at(90, 170, K.cloud(0, 0, 1.3)) + at(900, 300, K.cloud(0, 0, 1.1)) +
      P('M-1500 480 L-420 480 L-160 380 L60 470 L300 400 L560 480 L800 392 L1040 480 L1300 400 L2500 480 V800 H-1500Z', '#a9d3b4', 0) + P('M-1500 496 Q-500 470 300 494 T1700 488 T2500 496 V2000 H-1500Z', '#b4d98f', 0);
    for (var i = -10; i < 22; i++) s += at(i * 84 + 30, 524 + ((i * 37) % 60 + 60) % 60, K.leaf(-4, 0, 22, 6, -18, '#8fcb6a') + K.leaf(4, 0, 22, 6, 18, '#9dd47a'));
    g.bg(s);
    // かぜの すじ
    var kaze = [0, 1, 2, 3, 4, 5].map(function (i) { return { e: g.add(L('M-80 0 Q-20 -14 30 0 T110 -4', '#ffffff', 7)), x: i * 230, y: 100 + (i * 83) % 330 }; });
    g.add(R(PX - 9, 62, 18, 474, 5, '#e8d9bd', 4.5) + E(PX, 538, 46, 12, '#a8c98a', 4));
    var ya = g.add(K.ring(0, 0, 8, function (i) { return L('M0 0 V-38', INK, 6) + E(0, -36, 8, 12, i % 2 ? '#e2625a' : '#f4c64a', 3); }) + C(0, 0, 9, '#f7d64a', 4));
    var fuku = 0, act = false, kois = [], rot = 0;
    g.each(function (dt, t) {
      fuku += ((act ? 1 : kois.length ? 0.35 : 0.15) - fuku) * Math.min(1, dt * 2.5);      // かぜは ゆっくり 強く・弱く
      rot += dt * (30 + fuku * 170);
      g.put(ya, PX, 58, rot);
      kaze.forEach(function (k, i) { k.x += dt * (60 + fuku * 260); if (k.x > 1700) k.x = -700; g.put(k.e, k.x, k.y + Math.sin(t + i) * 10); k.e.setAttribute('opacity', (fuku * 0.75).toFixed(2)); });
      kois.forEach(function (o) {
        var w = o.up ? 0.75 + 0.25 * Math.sin(t * 0.7 + o.i) : fuku;
        o.w += (w - o.w) * Math.min(1, dt * 2);
        o.t += dt * (1.6 + o.w * 3.2);
        var len = o.len * (0.72 + 0.28 * Math.min(1, o.p * 1.4 + 0.2)), k = koiKata(len, o.t, 12 + o.w * 14);
        o.body.setAttribute('d', k.d);
        o.u.forEach(function (n, i) { var u = UROKO[i], c = k.cy(u[0]); g.put(n, u[0] * len, c + u[1] * k.w(u[0]), (k.cy(u[0] + 0.05) - c) / (0.05 * len) * 57.3 * 0.9, 0.95); });
        o.y += (o.yTo - o.y) * Math.min(1, dt * 3);
        g.put(o.e, PX + 16, o.y, lerp(22, 2, Math.min(1, o.w * 0.6 + o.p * 0.5)) + Math.sin(o.t * 0.5) * 2);
      });
    });
    function round(i) {
      if (i >= 3) { g.after(0.8, function () { g.finish({ text: 'こいのぼりが げんきに およいで いるよ！' }); }); return; }
      g.text(i ? 'つぎは どの いろ？' : 'どの こいのぼりに する？');
      g.choose({ y: 250, cards: IRO[i].map(function (c) { return { name: c.n, pic: G('translate(-112 0) scale(0.6)', koiE(c, 310)) }; }), onPick: function (j) { ageru(i, IRO[i][j]); } });
    }
    function ageru(i, c) {
      var e = g.add('<g>' + P('M0 0', c.c, 5) + '</g><g></g><g>' + koiKao(c) + '</g>');
      var o = { e: e, body: e.firstChild.firstChild, u: UROKO.map(function () { return g.add(uroko(c), null, e.childNodes[1]); }), i: i, t: i * 2, len: LEN[i], y: 372, yTo: 372, w: 0, p: 0, up: false };
      kois.push(o);
      g.text(c.n + 'の こいのぼり', g.byHow({
        yubi: 'おして いると、かぜが ふいて こいのぼりが あがるよ', koe: 'こえが かぜに なって、こいのぼりが あがるよ', me: 'こいのぼりを みて いると、そらへ あがるよ' }));
      g.nobasu({
        target: { x: 510, get y() { return Math.min(420, o.y + 16); }, r: 122, dir: 'center' }, need: KOI_SEC,
        onMove: function (p, a) { act = a; o.p = p; o.yTo = lerp(Math.max(372, Y[i]), Y[i], p); },
        onDone: function () { act = false; o.p = 1; o.yTo = Y[i]; o.up = true; g.oto('pyon'); g.text('およいだ！', null); heart(g, 560, Y[i] + 40, 3); g.after(1.6, function () { round(i + 1); }); }
      });
    }
    round(0);
  }

  // =========================================================
  // 2. かしわもち やさん（えらぶ）
  // =========================================================
  var MOCHI = [{ n: 'しろい もち', c: '#fffdf7' }, { n: 'ピンクの もち', c: '#f9cdd8' }, { n: 'よもぎの もち', c: '#b5d39a' }];
  var AN = [{ n: 'つぶあん', c: '#7a4a48', tsubu: '#9c6864' }, { n: 'こしあん', c: '#8a5a5a' }, { n: 'みそあん', c: '#ecc98a' }];
  var HA = [{ n: 'みどりの はっぱ', c: '#7cbf63' }, { n: 'ちゃいろの はっぱ', c: '#c09a62' }, { n: 'まるい はっぱ', c: '#9fce72', maru: true }];
  function an(a) { return E(0, 0, 42, 28, a.c, 4) + (a.tsubu ? [[-20, -6], [-2, -14], [16, -8], [-10, 8], [10, 9], [26, 4], [-28, 6]].map(function (p) { return E(p[0], p[1], 7, 5, a.tsubu, 0, p[0]); }).join('') : K.hl(-14, -11, 11, 5, -18)); }
  function happa(h) {
    if (h.maru) return P('M0 78 Q-86 60 -82 -10 Q-74 -74 0 -70 Q74 -74 82 -10 Q86 60 0 78Z', h.c, 5) + L('M0 74 V-56 M0 60 Q-52 30 -46 -36 M0 60 Q52 30 46 -36', K.dk(h.c, 0.25), 4);
    return P('M0 84 Q-14 70 -26 68 Q-34 50 -46 46 Q-46 30 -58 20 Q-52 4 -60 -12 Q-48 -26 -48 -42 Q-32 -50 -26 -66 Q-10 -68 0 -86 Q10 -68 26 -66 Q32 -50 48 -42 Q48 -26 60 -12 Q52 4 58 20 Q46 30 46 46 Q34 50 26 68 Q14 70 0 84Z', h.c, 5) +
      L('M0 80 V-66 M0 46 L-34 26 M0 46 L34 26 M0 14 L-40 -8 M0 14 L40 -8 M0 -20 L-30 -40 M0 -20 L30 -40', K.dk(h.c, 0.25), 4);
  }
  // f：0 ひろげた もち 〜 1 ふたつに おった もち。h が あると はっぱで つつむ
  function kashiwa(m, a, h, f) {
    var s = '';
    if (h) s += h.maru ? E(0, 2, 104, 50, K.dk(h.c, 0.12), 5) : P('M-108 14 Q-96 -10 -84 -14 Q-72 -40 -48 -40 Q-24 -58 0 -54 Q24 -58 48 -40 Q72 -40 84 -14 Q96 -10 108 14Z', K.dk(h.c, 0.12), 5);
    if (!f) return s + E(0, 6, 100, 42, m.c, 5) + K.hl(-52, -12, 18, 7, -14) + (a ? at(0, 0, an(a)) : '');
    var top = lerp(-14, -58, f);
    s += (a && f < 1 ? at(0, -6, an(a)) : '') + P('M-92 22 Q-96 ' + top + ' 0 ' + (top - 6) + ' Q96 ' + top + ' 92 22 Q0 46 -92 22Z', m.c, 5) + K.hl(-44, top + 22, 18, 7, -20) + (a && f >= 1 ? L('M-62 25 Q0 41 62 25', a.c, 7) : '');
    if (h) s += P(h.maru ? 'M-106 4 Q-112 60 0 64 Q112 60 106 4 Q56 26 0 22 Q-56 26 -106 4Z' : 'M-110 6 Q-104 26 -92 32 Q-84 50 -62 50 Q-44 64 -22 58 Q0 70 22 58 Q44 64 62 50 Q84 50 92 32 Q104 26 110 6 Q60 26 0 20 Q-60 26 -110 6Z', h.c, 5) + L('M-92 20 Q0 48 92 20 M-54 30 L-62 44 M-16 36 L-20 54 M22 36 L28 54 M58 30 L68 42', K.dk(h.c, 0.25), 4);
    return s;
  }
  var OKYAKU = B.NAKAMA.slice(0, 4).map(function (n) { return { n: n.name, svg: n.svg, s: 1.75 }; }).concat([
    { n: B.PANDA.name, svg: B.PANDA.svg, s: 1.75 }, { n: B.HITSUJI.name, svg: B.HITSUJI.svg, s: 1.7 }, { n: B.KAERU.name, svg: B.KAERU.oki, s: 1.65 }, { n: B.KUMA.name, svg: B.KUMA.oki, s: 1.4 }
  ]);
  function kashiwamochi(g) {
    var GY = 436, MY = 482;
    g.view(0, 30, 1000, 550);
    var s = R(-1500, -1500, 4000, 2600, 0, '#f6ead6', 0);
    for (var i = -15; i < 26; i++) s += R(i * 100, -1500, 50, 1640, 0, i % 2 ? '#a9d3b4' : '#fffaf0', 0) + E(i * 100 + 25, 140, 25, 17, i % 2 ? '#a9d3b4' : '#fffaf0', 0);
    s += L('M-1500 122 H2500', '#8fbf9e', 5);
    // たなの こばこ
    s += [90, 910].map(function (x) { return R(x - 110, 312, 220, 12, 3, '#c79a6c', 4) + R(x - 86, 252, 70, 60, 5, '#f7d58a', 4) + R(x + 2, 268, 84, 44, 5, '#f5a9bb', 4) + L('M' + (x - 51) + ' 252 V312 M' + (x + 44) + ' 268 V312', '#fffaf0', 7); }).join('');
    g.bg(s);
    var ushiro = g.add('');
    g.add(R(-1500, GY, 4000, 1600, 0, '#d9b48a', 0) + R(-1500, GY - 8, 4000, 26, 0, '#e9cba4', 5) + L('M-1500 566 H2500', '#c79a6c', 5));
    var dai = g.add('');      // だいの 上の もち
    var ko = [], who = shuffle(OKYAKU).slice(0, KYAKU_KAZU), end = false;
    g.each(function (dt, t) {
      ko.forEach(function (o, i) {
        var hop = o.uki ? Math.abs(Math.sin(t * 4.2 + i)) * 26 : end ? Math.abs(Math.sin(t * 2.6 + i)) * 16 : o.aruku ? Math.abs(Math.sin(t * 7)) * 16 : 0;
        var m = o.moku ? Math.sin(t * 11) * 0.022 : Math.sin(t * 1.7 + i) * 0.008;
        g.put(o.e, o.x, GY + 24 - hop, Math.sin(t * 1.6 + i) * (o.uki ? 4 : 1.5), o.d.s * o.k * (1 - m), o.d.s * o.k * (1 + m));
      });
    });
    function kuru(i) {
      if (i >= who.length) { owari(); return; }
      var o = { d: who[i], e: g.add(who[i].svg, null, ushiro), x: 1260, k: 1, aruku: true };
      ko.push(o);
      dai.innerHTML = '';
      g.text('いらっしゃいませ', null);
      g.tween(1.5, function (p) { o.x = lerp(1260, 500, ease(p)); }, function () {
        o.aruku = false;
        g.text(o.d.n + 'が きたよ', o.d.n + 'が きたよ。かしわもちを つくろう');
        var sara = E(500, MY + 36, 142, 24, '#fffdf7', 5) + E(500, MY + 32, 108, 13, '#e6eef2', 0);
        dai.innerHTML = sara + '<g></g>';
        var mo = dai.lastChild, v = { m: null, a: null, h: null };
        g.put(mo, 500, MY);
        g.after(1.5, function () {
          erabu('もちは どれに する？', MOCHI.map(function (m) { return { name: m.n, pic: kashiwa(m, null, null, 0), s: 0.95 }; }), function (j) {
            v.m = MOCHI[j]; mo.innerHTML = kashiwa(v.m, null, null, 0); g.oto('pon');
            g.after(0.9, function () {
              erabu('なかの あんは？', AN.map(function (a) { return { name: a.n, pic: an(a), s: 1.9 }; }), function (j2) {
                v.a = AN[j2]; mo.innerHTML = kashiwa(v.m, v.a, null, 0); g.oto('pon');
                g.after(0.7, function () {
                  g.tween(0.8, function (p) { mo.innerHTML = kashiwa(v.m, v.a, null, Math.max(0.01, ease(p))); }, function () {
                    g.after(0.5, function () {
                      erabu('はっぱは どれに する？', HA.map(function (h) { return { name: h.n, pic: happa(h), s: 1.2 }; }), function (j3) {
                        v.h = HA[j3]; mo.innerHTML = kashiwa(v.m, v.a, v.h, 1); g.oto('pon');
                        o.v = v;
                        g.text('かしわもちの できあがり', null);
                        g.tween(0.5, function (p) { g.put(mo, 500, MY - Math.sin(p * Math.PI) * 26, 0, 1 + Math.sin(p * Math.PI) * 0.12); }, function () { g.after(0.8, function () { taberu(i, o, mo); }); });
                      });
                    });
                  });
                });
              });
            });
          });
        });
      });
    }
    function erabu(t, cards, fn) { g.text(t); g.choose({ y: 250, cards: cards, onPick: fn }); }
    function taberu(i, o, mo) {
      g.text('どうぞ！', null);
      g.tween(0.9, function (p) { g.put(mo, 500, lerp(MY, GY - 88, ease(p)), 0, lerp(1, 0.7, p)); }, function () {
        o.moku = true;
        g.text('もぐもぐ…', null);
        g.tween(1.8, function (p) { var k = 0.7 * (1 - Math.floor(p * 4) / 4); g.put(mo, 500, GY - 88, 0, Math.max(0.001, k)); }, function () {
          mo.innerHTML = '';
          o.moku = false; o.uki = true;
          g.oto('pyon');
          g.text('おいしい！');
          heart(g, 500, 190, 5);
          g.after(2.2, function () {
            o.uki = false; o.aruku = true;
            g.tween(1.2, function (p) { o.x = lerp(500, -280, ease(p)); }, function () { o.aruku = false; kuru(i + 1); });
          });
        });
      });
    }
    function owari() {
      var n = ko.length, XS = n === 1 ? [500] : n === 2 ? [280, 720] : [190, 500, 810];
      dai.innerHTML = '';
      g.text('みんな また きてくれたよ', null);
      ko.forEach(function (o, i) { var x0 = i < n / 2 ? -280 : 1280; o.k = 0.88; o.aruku = true; g.tween(1.6, function (p) { o.x = lerp(x0, XS[i], ease(p)); }, function () { o.aruku = false; }); });
      g.after(1.8, function () {
        ko.forEach(function (o, i) {
          var e = g.add(E(0, 32, 112, 20, '#fffdf7', 5) + kashiwa(o.v.m, o.v.a, o.v.h, 1), null, dai);
          g.tween(0.5, function (p) { g.put(e, XS[i], MY + 14, 0, Math.max(0.01, 0.85 * p)); });
        });
        end = true;
        g.finish({ text: 'みんな「おいしい！」って！' });
      });
    }
    kuru(0);
  }

  // =========================================================
  // 3. だいすきな ひとへ はなたば（えらぶ）
  // =========================================================
  function carnation(c, d) { return P('M-13 14 L-8 42 H8 L13 14Z', '#7cbf63', 4) + K.ring(0, -4, 9, function () { return P('M0 0 L-13 -26 L-7 -31 L-2 -27 L3 -32 L8 -28 L13 -25Z', c, 3); }) + K.ring(0, -4, 6, function () { return P('M0 0 L-9 -15 L-3 -19 L3 -16 L9 -14Z', d, 2.5); }) + C(0, -4, 5, c, 0); }
  function bara(c, d) { return K.ring(0, 0, 5, function () { return E(0, -17, 20, 17, c, 4); }) + C(0, 0, 20, d, 3.5) + L('M-10 3 Q-10 -12 3 -11 Q13 -8 9 3 Q3 12 -4 5 Q-6 -3 2 -3', INK, 3); }
  var HANA = B.HANA.map(function (h) { return { n: h.n, h: h.h }; }).concat([
    { n: 'あかい カーネーション', h: carnation('#e2625a', '#f08f86') }, { n: 'ピンクの カーネーション', h: carnation('#f5a9bb', '#fbd0da') }, { n: 'きいろい カーネーション', h: carnation('#f7d15e', '#fbe6a0') },
    { n: 'あかい ばら', h: bara('#dc5a5e', '#ee8784') },
    { n: 'ガーベラ', h: K.ring(0, 0, 14, function () { return E(0, -25, 6.5, 14, '#f09a4e', 3); }) + C(0, 0, 14, '#8a5a34', 3.5) + C(0, 0, 7, '#c98a4e', 0) },
    { n: 'すずらん', h: L('M-22 34 Q-16 -30 30 -32', '#6fae58', 6) + [[-13, -4], [6, -22], [28, -30]].map(function (p) { return at(p[0], p[1], P('M-10 18 Q-13 -2 0 -2 Q13 -2 10 18 L5 13 L0 19 L-5 13Z', '#fffdf7', 3.5)); }).join('') },
    { n: 'かすみそう', h: L('M0 36 L-22 -10 M0 36 L0 -24 M0 36 L24 -8 M0 12 L-30 12 M0 12 L30 14', '#7cbf63', 4) + [[-24, -14], [0, -30], [25, -12], [-33, 10], [33, 12], [-12, -2], [13, -4]].map(function (p) { return at(p[0], p[1], K.ring(0, 0, 5, function () { return C(0, -6, 5, '#ffffff', 2); }) + C(0, 0, 3, '#fbe7a6', 0)); }).join('') }
  ]);
  var RIBBON = [{ n: 'あかの リボン', c: '#e2625a' }, { n: 'あおの リボン', c: '#7fb3e0' }, { n: 'きいろの リボン', c: '#f7cf5e' }];
  function ribbon(c) {
    return P('M-6 8 L-40 84 L-24 78 L-14 92 L6 14Z M6 8 L40 84 L24 78 L14 92 L-6 14Z', K.dk(c, 0.1), 4.5) + P('M0 0 Q-44 -44 -74 -28 Q-84 0 -72 28 Q-42 42 0 6Z', c, 5) + P('M0 0 Q44 -44 74 -28 Q84 0 72 28 Q42 42 0 6Z', c, 5) + L('M-14 0 Q-38 -14 -56 -10 M14 0 Q38 -14 56 -10', K.dk(c, 0.2), 4) + R(-15, -14, 30, 32, 9, c, 5);
  }
  // たばねる ところ（くび）が 0,0
  var BASHO = [
    [[0, -200, 1.25], [-158, -238, 0.85], [158, -238, 0.85]], [[-104, -170, 1.25], [0, -318, 0.85], [62, -112, 0.85]], [[104, -170, 1.25], [-62, -112, 0.85], [-196, -164, 0.8]],
    [[-62, -268, 1.2], [196, -164, 0.8], [122, -300, 0.8]], [[66, -268, 1.2], [-122, -300, 0.8], [0, -122, 0.9]]
  ];
  function kukiE(p) { return 'M0 0 Q' + (p[0] * 0.3).toFixed(0) + ' ' + (p[1] * 0.6).toFixed(0) + ' ' + p[0] + ' ' + p[1]; }
  var KAMI_U = P('M0 40 L-236 -190 Q-190 -250 -128 -236 Q-70 -290 0 -268 Q70 -290 128 -236 Q190 -250 236 -190Z', '#fbe6ea', 5);
  var KAMI_M = P('M0 40 L-236 -190 Q-150 -120 -44 -92 L0 -62 L44 -92 Q150 -120 236 -190 L26 24Z', '#fdf4ee', 5) + L('M-150 -120 L-16 14 M150 -120 L16 14 M0 -54 V16', '#f0d3d3', 4);
  var HAPPA = [-62, -40, -20, 20, 40, 62].map(function (r) { return K.leaf(0, -20, 250 - Math.abs(r) * 0.7, 26, r, Math.abs(r) === 40 ? '#8fcb6a' : '#a6d97e'); }).join('');
  function eda() { return L('M-4 10 L-34 112 M0 10 V122 M4 10 L34 112 M-2 10 L-16 118 M2 10 L18 118', INK, 13) + L('M-4 10 L-34 112 M0 10 V122 M4 10 L34 112 M-2 10 L-16 118 M2 10 L18 118', '#7cbf63', 8); }
  function hanataba(g) {
    var CX = 500, CY = 432;
    g.view(0, 26, 1000, 554);
    var s = R(-1500, -1500, 4000, 3000, 0, '#fdf1e4', 0);
    for (var i = -8; i < 18; i++) for (var j = 0; j < 5; j++) s += C(i * 120 + (j % 2) * 60, 60 + j * 96, 7, '#f9ddd0', 0);
    s += R(-1500, 532, 4000, 1600, 0, '#e6cba6', 0) + L('M-1500 532 H2500', '#cba679', 5);
    g.bg(s);
    var taba = g.add('<g>' + eda() + KAMI_U + HAPPA + '</g><g></g><g></g><g>' + KAMI_M + '</g><g></g>'), q = taba.childNodes, end = false, hana = [], rib = '';
    g.each(function (dt, t) {
      g.put(taba, CX, CY - (end ? Math.abs(Math.sin(t * 1.6)) * 10 : 0), Math.sin(t * (end ? 1.6 : 1)) * (end ? 5 : 1.2));
      hana.forEach(function (h, i) { if (h.k < 1) { h.t += dt; h.k = Math.max(0, Math.min(1, h.t / 0.5)); } g.put(h.e, h.p[0], h.p[1] - (1 - ease(h.k)) * 60, h.p[0] * 0.12 + Math.sin(t * 1.4 + i) * 2, Math.max(0.01, h.p[2] * (h.k + Math.sin(h.k * Math.PI) * 0.15))); });
    });
    var pool = shuffle(HANA);
    function round(k) {
      if (k >= BASHO.length) { musubu(); return; }
      var three = pool.slice(k * 3, k * 3 + 3);
      g.text(k ? 'つぎは どの はな？' : 'どの はなに する？', k ? undefined : 'だいすきな ひとへ、はなたばを つくろう。どの はなに する？');
      g.choose({ y: 250, cards: three.map(function (h) { return { name: h.n, pic: h.h, s: 2.1 }; }), onPick: function (i) {
        var h = three[i];
        g.text(h.n, null);
        BASHO[k].forEach(function (p, j) {
          g.add(L(kukiE(p), '#7cbf63', 7), null, q[1]);
          // 小さい 花は おくに
          var e = g.add(h.h, null, q[2]);
          if (j) q[2].insertBefore(e, q[2].firstChild);
          e.setAttribute('transform', 'scale(0.01)');
          hana.push({ e: e, p: p, s: h.h, k: 0, t: -j * 0.22 });
        });
        g.oto('pon');
        g.after(1.7, function () { round(k + 1); });
      } });
    }
    function musubu() {
      g.text('リボンは どれに する？');
      g.choose({ y: 250, cards: RIBBON.map(function (r) { return { name: r.n, pic: at(0, -20, ribbon(r.c)), s: 1.15 }; }), onPick: function (i) {
        rib = ribbon(RIBBON[i].c);
        var e = g.add(rib, null, q[4]);
        g.text('ぎゅっ', null);
        g.tween(0.6, function (p) { g.put(e, 0, 6, 0, Math.max(0.01, p + Math.sin(p * Math.PI) * 0.2)); }, function () {
          g.oto('pyon');
          g.after(0.9, function () {
            end = true;
            [0, 1.8, 3.6].forEach(function (d) { g.after(d, function () { heart(g, 500, 190, 7); }); });
            g.finish({ text: 'だいすきな ひとへ どうぞ！', image: function () {
              return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="-280 -400 560 560">' + R(-280, -400, 560, 560, 0, '#fdf1e4', 0) + eda() + KAMI_U + HAPPA + hana.map(function (h) { return L(kukiE(h.p), '#7cbf63', 7); }).join('') +
                hana.slice().sort(function (a, b) { return a.p[2] - b.p[2]; }).map(function (h) { return G('translate(' + h.p[0] + ' ' + h.p[1] + ') rotate(' + (h.p[0] * 0.12).toFixed(1) + ') scale(' + h.p[2] + ')', h.s); }).join('') + KAMI_M + at(0, 6, rib) + '</svg>';
            } });
          });
        });
      } });
    }
    round(0);
  }

  window.Tsuki.add(5, {
    koinobori: { start: koinobori },
    kashiwamochi: { start: kashiwamochi },
    hanataba: { start: hanataba }
  });
})();
