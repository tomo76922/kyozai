// まいつきの あそび：8がつ（うみの なかまたち・かきごおり やさん・ひまわり のびのび）
// 絵は すべて オリジナル（部品は ../kisetsu/e-kit.js の KE と buhin.js）
(function () {
  'use strict';
  var K = window.KE, B = window.TsukiBuhin;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK, at = B.at, pair = B.pair;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var NAKAMA_KAZU = 5;      // うみから 出て くる なかまの 数（3〜7）
  var DERU_SEC = 2;         // なかま 1ぴきが 出て くるのに いる 長さ（びょう。ぜんぶ たして）
  var SHIO_SEC = 3;         // クジラが しおを ふくのに いる 長さ（びょう）
  var KOORI_SEC = 4;        // こおりが つもるのに いる 長さ（びょう）
  var KYAKU_KAZU = 2;       // かきごおりやさんの おきゃくさんの 数（2まで）
  var NOBI_SEC = 2.5;       // ひまわりが 1だん のびるのに いる 長さ（びょう。4だん ある）

  function ease(p) { return p * p * (3 - 2 * p); }
  function out(p) { return 1 - Math.pow(1 - p, 3); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function me(x, y, r) { return C(x, y, r, INK, 0) + C(x - r * 0.3, y - r * 0.35, r * 0.35, '#ffffff', 0); }
  function hoho(x, y, r) { return E(x, y, r, r * 0.62, '#f29aa3', 0); }

  // =========================================================
  // 1. うみの なかまたち（えらぶ・のばす）
  // =========================================================
  // ひだりむき。まんなかが 0,0。はば 150〜190
  var UMI = {
    sakana: { n: 'おさかなさん', s: P('M52 0 Q86 -44 98 -36 Q90 0 98 36 Q86 44 52 0Z', '#f3a25c', 5) + P('M-16 -42 Q10 -76 40 -52 L34 -28Z', '#f3a25c', 5) + E(-8, 0, 72, 46, '#f8c26e', 5) + P('M-22 -45 Q-6 0 -22 45 L-2 46 Q14 0 -2 -46Z', '#fffaf0', 0) + E(-8, 0, 72, 46, 'none', 5) + me(-50, -10, 8) + hoho(-44, 12, 10) + L('M-72 10 Q-64 18 -56 12', INK, 4) + P('M8 8 Q36 2 32 26 Q14 26 8 8Z', '#f3a25c', 4) },
    kame: { n: 'かめさん', s: P('M40 20 Q84 40 78 62 Q50 60 26 34Z', '#a6d08a', 5) + P('M-30 24 Q-60 62 -36 76 Q-6 62 -4 30Z', '#a6d08a', 5) + L('M74 8 L92 14', INK, 8) + E(-88, -8, 34, 28, '#a6d08a', 5) + P('M-68 24 Q-62 -54 8 -56 Q76 -50 82 24 Q10 40 -68 24Z', '#7fb06a', 5) + P('M-22 -8 L4 -34 L34 -10 L22 18 L-14 18Z', '#a3cb86', 4) + L('M4 -34 V-54 M34 -10 L64 -22 M-22 -8 L-48 -22 M22 18 L30 30 M-14 18 L-20 28', '#5c8a4c', 4) + me(-98, -14, 6.5) + hoho(-86, 0, 8) + L('M-112 2 Q-104 10 -96 4', INK, 4) },
    iruka: { n: 'イルカさん', s: P('M74 8 Q104 -30 120 -26 Q112 4 120 34 Q96 34 74 8Z', '#7fa9d6', 5) + P('M2 -46 Q26 -92 46 -82 Q38 -58 46 -34Z', '#7fa9d6', 5) + P('M-116 6 Q-104 -8 -86 -8 Q-62 -58 0 -50 Q66 -42 88 6 Q66 14 40 22 Q-20 44 -72 22 Q-104 24 -116 6Z', '#93bbe4', 5) + P('M-108 10 Q-60 4 -10 14 Q20 20 36 22 Q-20 40 -72 20 Q-100 22 -108 10Z', '#fffdf7', 0) + P('M-20 18 Q-4 58 20 56 Q22 34 8 16Z', '#7fa9d6', 5) + me(-62, -14, 7) + hoho(-52, 2, 9) + L('M-106 8 Q-90 14 -76 6', INK, 4) },
    tako: { n: 'たこさん', s: pair(P('M4 26 Q10 70 40 72 Q58 66 48 54 Q34 58 30 30Z M26 22 Q46 60 72 50 Q80 38 66 34 Q52 40 46 10Z', '#f08a80', 5)) + E(0, -20, 60, 54, '#f39a8e', 5) + K.hl(-30, -50, 13, 7, -35) + pair(me(20, -16, 7) + hoho(36, 2, 9)) + E(0, 8, 10, 8, '#c9534c', 4) },
    kurage: { n: 'くらげさん', s: [-34, -12, 12, 34].map(function (x, i) { return L('M' + x + ' 10 q-12 20 0 38 t0 ' + (i % 3 ? 40 : 28), INK, 13) + L('M' + x + ' 10 q-12 20 0 38 t0 ' + (i % 3 ? 40 : 28), '#d9c6f2', 7); }).join('') + P('M-64 14 Q-66 -66 0 -68 Q66 -66 64 14 Q48 28 32 14 Q16 28 0 14 Q-16 28 -32 14 Q-48 28 -64 14Z', '#e6d8f8', 5) + K.hl(-32, -42, 13, 7, -35) + K.face(0, -14, 2.2) },
    fugu: { n: 'ふぐさん', s: P('M56 0 Q82 -28 92 -20 Q86 0 92 20 Q82 28 56 0Z', '#f3cf6a', 5) + K.ring(0, 0, 14, function () { return P('M-7 -56 L0 -74 L7 -56Z', '#fbe9a8', 3.5); }) + C(0, 0, 60, '#f8dc8a', 5) + P('M-54 24 Q0 6 54 24 Q34 58 0 57 Q-34 58 -54 24Z', '#fffdf7', 0) + C(0, 0, 60, 'none', 5) + me(-34, -12, 8) + me(8, -12, 8) + hoho(-46, 8, 9) + hoho(22, 8, 9) + E(-13, 8, 9, 6, '#e98a7e', 4) + P('M30 -2 Q56 -10 54 14 Q38 18 30 -2Z', '#f3cf6a', 4) },
    tatsu: { n: 'たつのおとしごさん', s: P('M34 -30 Q62 -26 56 4 Q40 6 28 -4Z', '#f7d58a', 4.5) + L('M-6 -34 Q34 -20 24 20 Q14 48 0 60 Q-16 78 -2 88 Q18 92 14 74', INK, 39) + L('M-6 -34 Q34 -20 24 20 Q14 48 0 60', '#f5b07a', 29) + L('M0 60 Q-16 78 -2 88 Q18 92 14 74', INK, 24) + L('M0 60 Q-16 78 -2 88 Q18 92 14 74', '#f5b07a', 14) + L('M14 -14 L32 -20 M18 6 L38 4 M14 28 L32 32', '#d98a52', 5) + P('M-66 -52 Q-72 -40 -58 -36 L-30 -34 Q-8 -20 8 -36 Q24 -60 6 -82 Q-20 -96 -34 -66Z', '#f5b07a', 5) + P('M-12 -86 L-10 -106 L4 -90 L16 -102 L16 -78', '#f7d58a', 4.5) + me(-18, -62, 7) + hoho(-14, -46, 8) }
  };
  function mogura(w, r, c) { return L('M0 40 Q' + (-w) + ' -30 ' + (r * 0.3) + ' -90 T' + r + ' -210', INK, 25) + L('M0 40 Q' + (-w) + ' -30 ' + (r * 0.3) + ' -90 T' + r + ' -210', c, 17); }
  // さんご・いわ・わかめ（下の まんなかが 0,0）
  var KAGE = [
    P('M-150 60 Q-164 -40 -104 -62 Q-84 -122 -14 -112 Q40 -132 78 -78 Q142 -68 140 60Z', '#a99ab8', 5) + L('M-100 -34 Q-80 -52 -58 -44 M70 -48 Q92 -46 102 -28 M-30 -86 Q-8 -96 14 -88', '#8d7ea0', 6) + E(-80, 34, 20, 11, '#c5b8d2', 0) + at(98, 40, P('M0 -26 L7 -8 L26 -8 L11 4 L17 22 L0 11 L-17 22 L-11 4 L-26 -8 L-7 -8Z', '#f8c26e', 4)),
    [['M0 60 V-40 M0 10 Q-50 6 -56 -56 M-34 -8 Q-76 -14 -88 -50 M0 -8 Q46 -14 52 -84 M34 -34 Q78 -36 88 -78 M0 -40 Q-10 -80 -22 -106']].map(function (d) { return L(d[0], INK, 41) + L(d[0], '#f5a0ae', 32); }).join('') + [[-56, -40], [-84, -46], [52, -66], [84, -72], [-18, -92], [0, -10], [0, 30]].map(function (p) { return C(p[0], p[1], 5, '#fbd3da', 0); }).join(''),
    mogura(44, -70, '#6fb45e') + mogura(-34, -22, '#8fcb6a') + mogura(40, 34, '#7cbf63') + mogura(-46, 84, '#8fcb6a') + P('M-110 60 Q-100 4 -40 8 Q0 -18 50 6 Q108 4 112 60Z', '#c9b48e', 5)
  ];
  function kujira() {      // しおふきの あなが 0,-128
    return P('M196 -14 Q250 -60 236 -124 Q276 -138 286 -106 Q318 -134 340 -104 Q318 -20 232 40Z', '#6f93c6', 5) + P('M-250 20 Q-250 -128 -40 -132 Q130 -130 226 -30 Q250 0 226 40 Q120 120 -60 116 Q-232 116 -250 20Z', '#7fa5d6', 5) + P('M-246 38 Q-120 62 0 50 Q110 44 196 62 Q100 118 -60 114 Q-214 112 -246 38Z', '#fffdf7', 4.5) +
      L('M-200 70 Q-130 84 -60 82 M-170 92 Q-110 102 -50 100', '#d5dfec', 5) + P('M20 44 Q30 108 88 110 Q96 70 66 40Z', '#6f93c6', 5) + me(-150, -14, 13) + hoho(-128, 18, 20) + L('M-222 26 Q-196 44 -166 34', INK, 6) + K.hl(-120, -94, 34, 11, -14) + E(0, -130, 20, 6, INK, 0);
  }
  function umi(g) {
    g.view(0, 10, 1000, 560);
    var XS = [180, 500, 820], DIR = ['left', 'center', 'right'], GY = 470;
    var s = [-1500, 30, 70, 110, 150, 190, 230, 270, 310, 350, 390, 430].map(function (y, i) { return R(-1500, y, 4000, 2600, 0, K.mix('#a9def0', '#6bb4dc', i / 11), 0); }).join('');
    s += [[-60, 150], [180, 110], [430, 170], [740, 120], [980, 160]].map(function (q) { return P('M' + q[0] + ' -900 h' + q[1] + ' L' + (q[0] + q[1] - 130) + ' 480 h-' + (q[1] * 1.4) + 'Z', '#ffffff', 0).replace('/>', ' opacity="0.13"/>'); }).join('');
    s += P('M-1500 490 Q-1100 456 -700 486 T100 480 T900 484 T2500 480 V2400 H-1500Z', '#f3e0b4', 0);
    for (var i = -12; i < 26; i++) s += E(i * 88 + 20, 520 + (i * 53 % 90 + 90) % 90, 7, 3.5, '#e0c890', 0);
    g.bg(s);
    var awa = [];
    for (i = 0; i < 9; i++) awa.push({ e: g.add(C(0, 0, 8 + i % 4 * 4, '#dff3fb', 3).replace('/>', ' opacity="0.7"/>')), x: 40 + i * 117, y: 100 + (i * 211) % 480, v: 22 + i % 3 * 9 });
    var oku = g.add(''), mae = g.add(''), kage = KAGE.map(function (k, j) { return g.add(k, null, mae); });
    var oy = [], ugoku = -1, umiE = [oku, mae];
    g.each(function (dt, t) {
      awa.forEach(function (a, i) { a.y -= a.v * dt; if (a.y < -200) a.y = 620; g.put(a.e, a.x + Math.sin(t + i) * 10, a.y); });
      kage.forEach(function (e, j) { g.put(e, XS[j], GY, j === ugoku ? Math.sin(t * 5) * 1.6 : 0, 1, 1 + Math.sin(t * 1.1 + j) * 0.012); });
      oy.forEach(function (o, i) {
        if (!o.jiyu) { g.put(o.e, o.x, o.y + Math.sin(t * 2) * 5, Math.sin(t * 1.6) * 4, o.k * o.m, o.k); return; }
        o.a += dt * (0.32 + i * 0.05); o.w = Math.min(1, o.w + dt * 0.5);
        var tx = 500 + Math.sin(o.a) * o.ax, ty = o.by + Math.sin(o.a * 2 + i) * 22, m = -Math.cos(o.a);
        var q = ease(o.w), x = lerp(o.x, tx, q), y = lerp(o.y, ty, q);
        o.m += (clamp(m * 4, -1, 1) - o.m) * Math.min(1, dt * 3);
        g.put(o.e, x, y, Math.sin(t * 1.8 + i) * 4, o.k * (Math.abs(o.m) < 0.12 ? 0.12 * (o.m < 0 ? -1 : 1) : o.m), o.k);
      });
    });
    var jun = shuffle(['sakana', 'kame', 'iruka'].concat(shuffle(['tako', 'kurage', 'fugu', 'tatsu']))).sort(function (a, b) { return ('sakanakameiruka'.indexOf(a) < 0) - ('sakanakameiruka'.indexOf(b) < 0); });
    jun = shuffle(jun.slice(0, NAKAMA_KAZU));
    function round(n) {
      if (n >= jun.length) { umiNoUe(); return; }
      var d = UMI[jun[n]];
      g.text(n ? 'つぎは どこかな？' : 'どこに いるかな？', n ? undefined : 'うみの なかまが かくれて いるよ。どこに いるかな？');
      g.erabu({ items: XS.map(function (x) { return { x: x, y: GY - 70, r: 130 }; }), onPick: function (i) {
        g.oto('kimaru');
        ugoku = i;
        var o = { e: g.add(d.s, null, oku), x: XS[i], y: GY - 20, k: 0.6, m: 1, a: 0, w: 0, jiyu: false, ax: 330, by: [110, 235, 165, 290, 80, 200, 260][n % 7] };
        oy.push(o);
        g.text('だれか いるよ', n ? null : g.byHow({ yubi: 'だれか いるよ。おして いると、でて くるよ', koe: 'だれか いるよ。こえを だすと、でて くるよ', me: 'だれか いるよ。みて いると、でて くるよ' }));
        g.nobasu({
          target: { x: XS[i], y: GY - 100, r: 138, dir: DIR[i] }, need: DERU_SEC,
          onMove: function (p) { p = ease(p); o.y = lerp(GY - 20, GY - 232, p); o.k = lerp(0.6, 0.92, p); },
          onDone: function () {
            ugoku = -1;
            g.oto('pyon');
            g.text(d.n + '！');
            g.after(1.7, function () { o.a = Math.asin(clamp((o.x - 500) / o.ax, -1, 1)); o.jiyu = true; round(n + 1); });
          }
        });
      } });
    }
    // うみの 上へ。クジラが しおを ふく
    function umiNoUe() {
      g.text('あれ？ おおきな かげが…', null);
      var maku = g.add(R(-1500, -1500, 4000, 4000, 0, '#8ccbe6', 0), 'top');
      maku.setAttribute('opacity', 0);
      g.after(1.2, function () {
        g.tween(1.4, function (p) { maku.setAttribute('opacity', ease(p).toFixed(2)); }, function () {
          umiE.concat(awa.map(function (a) { return a.e; })).forEach(function (e) { e.remove(); });
          oy = []; awa = [];
          ue();
          g.tween(1.4, function (p) { maku.setAttribute('opacity', (1 - ease(p)).toFixed(2)); }, function () { maku.remove(); });
        });
      });
    }
    function ue() {
      var s = R(-1500, -1500, 4000, 2600, 0, '#cdeaf8', 0) + at(140, 120, K.cloud(0, 0, 1.5)) + at(870, 200, K.cloud(0, 0, 1.2)) + at(860, 84, K.sun(0, 0, 40)) + R(-1500, 330, 4000, 2600, 0, '#7cc0e0', 0);
      g.bg(s);
      var shio = g.add(''), ka = g.add(UMI.kame.s), kj = g.add(kujira()), nami = g.add(P('M-1500 462 ' + Array(21).join('q50 -26 100 0 t100 0 ') + 'V2600 H-1500Z', '#6bb4dc', 0) + L('M-1500 462 ' + Array(21).join('q50 -26 100 0 t100 0 '), '#d5eef8', 7));
      var tomo = [];
      jun.filter(function (k) { return k !== 'kame'; }).slice(0, 4).forEach(function (k, i) { tomo.push({ e: g.add(UMI[k].s), x: [130, 870, 330, 680][i], y: [492, 496, 536, 540][i], m: i % 2 ? 1 : -1 }); });
      var nami2 = g.add(P('M-1500 566 ' + Array(21).join('q50 -22 100 0 t100 0 ') + 'V2600 H-1500Z', '#5aa5d2', 0));
      var ky = 760, sp = 0, spTo = 0, tsubu = [];
      for (var i = 0; i < 14; i++) tsubu.push({ e: g.add(K.drop(0, 0, 1.3)), a: i / 14, d: (i % 2 ? 1 : -1) * (60 + (i * 37) % 110) });
      ka.setAttribute('visibility', 'hidden');
      g.each(function (dt, t) {
        sp += (spTo - sp) * Math.min(1, dt * 2.5);
        var by = ky + Math.sin(t * 1.1) * 6, h = sp * 158 + Math.sin(t * 3) * 4 * sp, ax = 500, ay = by - 124;
        g.put(kj, 500, by, Math.sin(t * 0.9) * 1.5, 0.94);
        shio.innerHTML = sp < 0.03 ? '' : P('M' + (ax - 13) + ' ' + ay.toFixed(1) + ' Q' + (ax - 16) + ' ' + (ay - h * 0.7).toFixed(1) + ' ' + (ax - 34 - sp * 52).toFixed(1) + ' ' + (ay - h * 0.94).toFixed(1) + ' Q' + (ax - 60 * sp) + ' ' + (ay - h - 30 * sp).toFixed(1) + ' ' + ax + ' ' + (ay - h - 14 * sp).toFixed(1) + ' Q' + (ax + 60 * sp) + ' ' + (ay - h - 30 * sp).toFixed(1) + ' ' + (ax + 34 + sp * 52).toFixed(1) + ' ' + (ay - h * 0.94).toFixed(1) + ' Q' + (ax + 16) + ' ' + (ay - h * 0.7).toFixed(1) + ' ' + (ax + 13) + ' ' + ay.toFixed(1) + 'Z', '#e2f4fc', 4.5) + L('M' + ax + ' ' + (ay - 6).toFixed(1) + ' V' + (ay - h * 0.8).toFixed(1), '#b5dcf0', 6);
        tsubu.forEach(function (d) { d.a = (d.a + dt * 0.55) % 1; g.put(d.e, ax + d.d * (0.4 + d.a), ay - h * 0.9 - 40 * Math.sin(d.a * Math.PI) + d.a * d.a * 170, 0, 1); d.e.setAttribute('opacity', (sp * Math.min(1, (1 - d.a) * 3)).toFixed(2)); });
        if (sp > 0.05) g.put(ka, ax, ay - h - 34, Math.sin(t * 2) * 5, 0.62);
        tomo.forEach(function (o, i) { g.put(o.e, o.x + Math.sin(t * 0.7 + i) * 12, o.y - Math.abs(Math.sin(t * 1.3 + i * 1.4)) * 26, Math.sin(t * 1.3 + i) * 6, 0.72 * o.m, 0.72); });
        g.put(nami, Math.sin(t * 0.6) * 30, 0); g.put(nami2, Math.cos(t * 0.5) * 34, 0);
      });
      g.after(1, function () {
        g.tween(2.2, function (p) { ky = lerp(760, 382, ease(p)); }, function () {
          g.oto('fuwa');
          g.text('クジラさんだ！', g.byHow({ yubi: 'クジラさんだ！ おして いると、しおを ふくよ', koe: 'クジラさんだ！ こえを だすと、しおを ふくよ', me: 'クジラさんだ！ みて いると、しおを ふくよ' }));
          ka.removeAttribute('visibility'); g.put(ka, 500, -900);
          g.nobasu({
            target: { x: 500, y: 330, r: 150, dir: 'center' }, need: SHIO_SEC,
            onMove: function (p) { spTo = p * 0.85; },
            onDone: function () { spTo = 1; g.oto('pushu'); g.text('ぷしゅー！', null); g.after(1.8, function () { g.finish({ text: 'うみの なかまが いっぱい！' }); }); }
          });
        });
      });
    }
    round(0);
  }

  // =========================================================
  // 2. かきごおり やさん（のばす・えらぶ）
  // =========================================================
  var SHIRO = [
    [{ n: 'いちご', c: '#f0767f' }, { n: 'メロン', c: '#8fd07a' }, { n: 'ブルーハワイ', c: '#6db9ec' }],
    [{ n: 'レモン', c: '#f8dc5e' }, { n: 'ぶどう', c: '#ae8ad8' }, { n: 'みかん', c: '#f7a552' }]
  ];
  // かざり（下の まんなかが 0,0）
  var KAZARI = [
    [{ n: 'さくらんぼ', s: L('M-16 -26 Q-6 -66 18 -76 M22 -24 Q24 -56 18 -76', '#7cbf63', 6) + C(-18, -16, 20, '#e2525a', 4.5) + C(22, -14, 20, '#e2525a', 4.5) + K.hl(-24, -23, 6, 4, -30) + K.hl(16, -21, 6, 4, -30) },
      { n: 'バニラアイス', s: P('M-44 0 Q-50 -62 0 -66 Q50 -62 44 0 Q30 12 16 2 Q0 14 -16 2 Q-30 12 -44 0Z', '#fff3d2', 5) + K.hl(-18, -44, 10, 6, -30) },
      { n: 'しらたま', s: C(-26, -16, 22, '#fffdf7', 4.5) + C(26, -16, 22, '#fffdf7', 4.5) + C(0, -34, 23, '#fffdf7', 4.5) + K.hl(-8, -44, 7, 4, -30) }],
    [{ n: 'あずき', s: [[-34, -8], [-12, -6], [12, -6], [34, -8], [-22, -22], [2, -22], [24, -22], [-8, -37], [14, -36]].map(function (p) { return E(p[0], p[1], 14, 10, '#8a4a4e', 4, p[0]) + E(p[0] - 3, p[1] - 3, 4, 2, '#c08a8c', 0); }).join('') },
      { n: 'くだもの', s: C(-28, -22, 24, '#a9d36a', 4.5) + C(-28, -22, 9, '#f6f5d8', 0) + K.ring(-28, -22, 8, function () { return E(0, -14, 1.8, 3, INK, 0); }) + P('M8 0 Q-4 -40 24 -54 Q54 -44 44 0 Q26 10 8 0Z', '#ee6a70', 4.5) + [[18, -22], [32, -18], [25, -36]].map(function (p) { return E(p[0], p[1], 2, 3.5, '#fbe7a6', 0); }).join('') + P('M10 -48 L24 -64 L42 -48 L26 -44Z', '#7cbf63', 4) },
      { n: 'うさぎりんご', s: P('M-50 -6 Q-40 -46 6 -46 Q48 -42 50 -6 Q0 14 -50 -6Z', '#fff6da', 5) + P('M-48 -10 Q-38 -46 6 -46 Q40 -42 48 -14 L22 -22 L46 -34 L8 -32Z', '#e2525a', 4) + C(-30, -14, 4, INK, 0) + hoho(-18, -6, 6) }]
  ];
  // うつわの ふちが 0,0。h：つもった 高さ（0〜1）、c：シロップ、q：シロップの かかりぐあい（0〜1）
  function yama(h, c, q) {
    if (h <= 0.01) return '';
    var H = 26 + h * 150, w = 88 + h * 18, ps = [[-w, 4], [-w * 0.98, -H * 0.3], [-w * 0.74, -H * 0.62], [-w * 0.42, -H * 0.87], [0, -H], [w * 0.42, -H * 0.87], [w * 0.74, -H * 0.62], [w * 0.98, -H * 0.3], [w, 4]];
    function kumo(a) { var d = 'M' + a[0][0].toFixed(1) + ' ' + a[0][1].toFixed(1); for (var i = 1; i < a.length; i++) { var x = a[i - 1], y = a[i], mx = (x[0] + y[0]) / 2, my = (x[1] + y[1]) / 2, dx = y[1] - x[1], dy = x[0] - y[0]; d += ' Q' + (mx + dx * 0.34).toFixed(1) + ' ' + (my + dy * 0.34).toFixed(1) + ' ' + y[0].toFixed(1) + ' ' + y[1].toFixed(1); } return d; }
    var s = P(kumo(ps) + 'Z', '#fbfeff', 5) + L('M' + (-w * 0.5) + ' ' + (-H * 0.3) + ' q14 -12 28 0 M' + (w * 0.2) + ' ' + (-H * 0.22) + ' q14 -12 28 0 M' + (-w * 0.1) + ' ' + (-H * 0.52) + ' q14 -12 28 0', '#cfe6f2', 6);
    if (c && q > 0) {
      var b = -H * (1 - 0.72 * q), u = ps.filter(function (p) { return p[1] <= b; });
      if (u.length > 2) {
        var a = u[0], z = u[u.length - 1], n = 5, d = kumo(u);
        for (var i = 1; i <= n; i++) { var x0 = z[0] + (a[0] - z[0]) * (i - 1) / n, x1 = z[0] + (a[0] - z[0]) * i / n; d += ' Q' + ((x0 + x1) / 2).toFixed(1) + ' ' + (a[1] + (i % 2 ? 46 : 26)).toFixed(1) + ' ' + x1.toFixed(1) + ' ' + a[1].toFixed(1); }
        s += P(d + 'Z', c, 5) + K.hl(-w * 0.34, -H * 0.72, 14, 7, -40);
      }
    }
    return s;
  }
  function utsuwa() { return P('M-22 92 L-14 66 H14 L22 92Z', '#d5ecf6', 5) + E(0, 96, 58, 11, '#d5ecf6', 5) + P('M-112 0 Q-96 72 0 74 Q96 72 112 0Z', '#e2f3fa', 5) + L('M-78 18 Q-64 50 -34 58', '#ffffff', 8) + R(-120, -9, 240, 18, 9, '#cfe8f4', 5); }
  function kakigori(g) {
    var GY = 442, CX = 500, UY = 408;
    g.view(0, 14, 1000, 556);
    var s = R(-1500, -1500, 4000, 2600, 0, '#d9eef6', 0);
    for (var i = -15; i < 26; i++) s += R(i * 100, -1500, 50, 1600, 0, i % 2 ? '#8fc6e6' : '#fffdf7', 0) + E(i * 100 + 25, 100, 25, 17, i % 2 ? '#8fc6e6' : '#fffdf7', 0);
    s += L('M-1500 82 H2500', '#6aa6cc', 5);
    // こおりの はた
    s += at(120, 150, L('M-80 0 H80', '#a8805c', 7) + P('M-68 4 H68 V140 Q34 126 0 140 T-68 140Z', '#fffdf7', 4.5) + P('M-68 104 Q-34 84 0 104 T68 104 V140 Q34 126 0 140 T-68 140Z', '#8fc6e6', 0) + P('M-68 4 H68 V140 Q34 126 0 140 T-68 140Z', 'none', 4.5) + '<text x="0" y="82" font-size="62" font-weight="bold" text-anchor="middle" fill="#e2625a">氷</text>');
    // シロップの びん
    s += R(784, 292, 230, 12, 3, '#c79a6c', 4) + ['#f0767f', '#8fd07a', '#6db9ec', '#f8dc5e'].map(function (c, i) { return at(812 + i * 56, 292, R(-20, -64, 40, 64, 8, c, 4) + R(-9, -84, 18, 22, 4, '#fffdf7', 4) + R(-20, -44, 40, 22, 0, '#fffdf7', 0)); }).join('');
    g.bg(s);
    var ushiro = g.add('');
    g.add(R(-1500, GY, 4000, 1800, 0, '#9ccbb4', 0) + R(-1500, GY - 8, 4000, 26, 0, '#c3e2d0', 5));
    // けずる きかい（うつわの 上）
    var kikai = g.add(R(-128, -196, 26, 330, 6, '#7fb0d8', 5) + R(102, -196, 26, 330, 6, '#7fb0d8', 5) + R(-150, 126, 300, 20, 8, '#6a9cc6', 5) + R(-140, -214, 280, 40, 12, '#8fbde2', 5) + R(-64, -174, 128, 24, 4, '#6a9cc6', 5) + R(-54, -150, 108, 66, 8, '#e6f6fd', 5) + L('M-34 -138 L-12 -116 M6 -140 L34 -110', '#ffffff', 7) + R(-128, -86, 256, 18, 5, '#6a9cc6', 5) + '<g></g>');
    var han = g.add(L('M0 0 L46 0', INK, 17) + L('M0 0 L46 0', '#c8ccd2', 9) + C(0, 0, 12, '#c8ccd2', 4.5) + C(46, 0, 13, '#e2625a', 4.5), null, kikai);
    var dai = g.add(''), yuki = [];
    for (i = 0; i < 16; i++) yuki.push({ e: g.add(C(0, 0, 7 + i % 3 * 2, '#c3e2f2', 0) + C(-1, -1, 5 + i % 3 * 2, '#ffffff', 0)), a: i / 16, d: (i * 47) % 130 - 65 });
    var act = false, ky = -700, rot = 0, fu = 0, h = 0, ko = [], end = false;
    g.each(function (dt, t) {
      fu += ((act ? 1 : 0) - fu) * Math.min(1, dt * 5);
      rot += fu * dt * 260;
      g.put(kikai, CX, ky + (act ? Math.sin(t * 24) * 0.8 : 0));
      // よこから 見た ハンドル（まわると 左右に のびちぢみ）
      g.put(han, 0, -224, 0, Math.cos(rot / 57.3) * 1.2, 1);
      var top = UY - 20 - h * 150;
      yuki.forEach(function (y) { y.a = (y.a + dt * 1.1) % 1; g.put(y.e, CX + y.d * (0.5 + h * 0.3), lerp(ky - 60, top, y.a)); y.e.setAttribute('opacity', (ky > 100 && ky - 60 < top ? fu : 0).toFixed(2)); });
      ko.forEach(function (o, i) {
        var hop = o.uki || end ? Math.abs(Math.sin(t * 3 + i)) * 20 : o.aruku ? Math.abs(Math.sin(t * 7)) * 14 : 0;
        g.put(o.e, o.x, GY + 22 - hop, Math.sin(t * 1.6 + i) * 2, 1.6 * o.k, 1.6 * o.k * (1 + Math.sin(t * 1.7 + i) * 0.008));
      });
    });
    var who = shuffle(B.NAKAMA.slice(0, 4).concat([B.PANDA, B.HITSUJI])).slice(0, KYAKU_KAZU);
    function kuru(n) {
      if (n >= who.length) { owari(); return; }
      var o = { d: who[n], e: g.add(who[n].svg, null, ushiro), x: 1260, k: 1, aruku: true, v: {} };
      ko.push(o);
      dai.innerHTML = ''; h = 0;
      g.text('いらっしゃいませ', null);
      g.tween(1.5, function (p) { o.x = lerp(1260, 500, ease(p)); }, function () {
        o.aruku = false;
        g.text(o.d.name + 'が きたよ', o.d.name + 'が きたよ。かきごおりを つくろう');
        g.after(1.6, function () {
          // おきゃくさんは よこで まつ
          g.tween(1, function (p) { o.x = lerp(500, 215, ease(p)); ky = lerp(-700, 296, ease(p)); });
          g.after(0.4, function () {
            dai.innerHTML = '<g></g>' + utsuwa() + '<g></g>';
            g.tween(0.6, function (p) { g.put(dai, CX, UY, 0, Math.max(0.01, 0.82 * out(p))); }, function () { g.after(0.4, function () { kezuru(n, o); }); });
          });
        });
      });
    }
    function kezuru(n, o) {
      var m = dai.firstChild;
      g.text('こおりを けずろう', g.byHow({ yubi: 'おして いると、こおりが ふわふわ つもるよ', koe: 'こえを だすと、こおりが ふわふわ つもるよ', me: 'こおりを みて いると、ふわふわ つもるよ' }));
      g.nobasu({
        target: { x: CX, y: 372, r: 138, dir: 'center' }, need: KOORI_SEC,
        onMove: function (p, a) { act = a; if (Math.abs(p - h) > 0.004) { h = p; m.innerHTML = yama(h); } },
        onDone: function () {
          act = false; h = 1; m.innerHTML = yama(1);
          g.oto('fuwa'); g.text('ふわふわ！', null);
          g.after(0.7, function () { g.tween(0.9, function (p) { ky = lerp(296, -700, p * p); }); });
          g.after(1.7, function () { shiroppu(n, o); });
        }
      });
    }
    function shiroppu(n, o) {
      var ss = SHIRO[n % 2], m = dai.firstChild;
      g.text('シロップは どれに する？');
      g.choose({ y: 250, cards: ss.map(function (x) { return { name: x.n, pic: at(0, 56, yama(1, x.c, 1), 0.86) }; }), onPick: function (i) {
        var x = ss[i];
        o.v.c = x.c;
        g.text(x.n + 'の シロップ', null);
        var bin = g.add(L('M0 40 V130', x.c, 13) + G('rotate(180)', R(-26, -40, 52, 78, 10, x.c, 5) + R(-11, -66, 22, 28, 4, '#fffdf7', 5) + R(-26, -14, 52, 26, 0, '#fffdf7', 0)));
        g.tween(2, function (p) { g.put(bin, CX + Math.sin(p * 9) * 34, 116); m.innerHTML = yama(1, x.c, Math.max(0.35, p)); }, function () { bin.remove(); m.innerHTML = yama(1, x.c, 1); g.oto('pon'); g.after(0.8, function () { kazaru(n, o); }); });
      } });
    }
    function kazaru(n, o) {
      var ks = KAZARI[n % 2];
      g.text('なにを のせる？');
      g.choose({ y: 250, cards: ks.map(function (k) { return { name: k.n, pic: at(0, 44, k.s, 1.6) }; }), onPick: function (i) {
        o.v.s = ks[i].s;
        var e = g.add(o.v.s, null, dai.lastChild);
        g.tween(0.7, function (p) { g.put(e, 0, lerp(-420, -160, p * p), 0, 0.95); }, function () {
          g.oto('pon');
          g.text('できあがり！', null);
          g.after(1, function () {
            var x0 = o.x;
            g.tween(1, function (p) { o.x = lerp(x0, 215, p); g.put(dai, lerp(CX, 400, ease(p)), UY, 0, 0.82); }, function () {
              g.text('つめたくて おいしい！');
              g.oto('pyon');
              o.uki = true;
              g.after(2.4, function () { o.uki = false; o.aruku = true; g.tween(0.6, function (p) { dai.setAttribute('opacity', (1 - p).toFixed(2)); }); g.tween(1.2, function (p) { o.x = lerp(215, -260, ease(p)); }, function () { o.aruku = false; dai.innerHTML = ''; dai.removeAttribute('opacity'); kuru(n + 1); }); });
            });
          });
        });
      } });
    }
    function owari() {
      var XS = ko.length === 1 ? [400] : [130, 606];
      g.text('みんなで いただきます', null);
      g.put(dai, 0, 0);
      ko.forEach(function (o, i) { var x0 = i ? 1260 : -260; o.aruku = true; g.tween(1.6, function (p) { o.x = lerp(x0, XS[i], ease(p)); }, function () { o.aruku = false; }); });
      g.after(1.8, function () {
        ko.forEach(function (o, i) { var e = g.add(yama(1, o.v.c, 1) + utsuwa() + at(0, -160, o.v.s, 0.95), null, dai); g.tween(0.6, function (p) { g.put(e, XS[i] + 226, UY, 0, Math.max(0.01, 0.82 * out(p))); }); });
        end = true;
        g.finish({ text: 'ひんやり おいしいね！' });
      });
    }
    kuru(0);
  }

  // =========================================================
  // 3. ひまわり のびのび（のばす）
  // =========================================================
  // あたま（まんなかが 0,0）。q：0 つぼみ 〜 1 まんかい
  function himawari(q) {
    var s = '';
    if (q < 0.98) s += K.ring(0, 0, 9, function () { return P('M-13 -30 Q0 -' + (74 - q * 10).toFixed(0) + ' 13 -30Z', '#8fcb6a', 4); });
    if (q > 0.02) { var k = 0.35 + 0.65 * q; s += K.ring(0, 0, 16, function () { return E(0, -(48 + 46 * k), 17 * k, 40 * k, '#f3b43c', 4); }) + G('rotate(11)', K.ring(0, 0, 16, function () { return E(0, -(44 + 38 * k), 15 * k, 36 * k, '#f9d34a', 4); })); }
    s += C(0, 0, 38 + 22 * q, q > 0.3 ? '#a8713f' : '#8fcb6a', 5);
    if (q > 0.3) s += K.ring(0, 0, 14, function () { return C(0, -(38 + 22 * q) + 11, 3.6, '#7d5029', 0); }) + K.face(0, 0, 2.2 + q * 0.7);
    else s += K.face(0, 2, 2);
    return s;
  }
  function tori() { return P('M36 4 L74 -12 L70 14Z', '#6f9fd8', 4.5) + E(0, 0, 46, 32, '#8dbbe8', 5) + E(-6, 12, 30, 17, '#fffdf7', 0) + C(-34, -18, 25, '#8dbbe8', 5) + P('M-58 -20 L-78 -12 L-56 -8Z', '#f3b43c', 4) + C(-40, -22, 5, INK, 0) + hoho(-32, -10, 7); }
  function hane2() { return P('M-12 0 Q4 -66 44 -62 Q50 -20 22 6Z', '#6f9fd8', 5); }
  function kumoSan() { return P('M-104 34 Q-140 30 -134 -2 Q-128 -28 -98 -26 Q-90 -66 -48 -64 Q-18 -92 20 -74 Q62 -82 78 -44 Q122 -44 128 -8 Q132 32 96 34Z', '#fffdf7', 5) + K.face(0, -8, 3.2); }
  function himawariG(g) {
    g.view(0, 10, 1000, 560);
    var GY = 480, HMAX = 1360, DAN = [430, 770, 1110, HMAX];
    var s = '', i;
    for (i = 0; i < 26; i++) s += R(-1500, -1500 + i * 80, 4000, 2600, 0, K.mix('#a9d8f3', '#dff2fb', i / 25), 0);
    g.bg(s);
    var w = g.add('');      // せかい（カメラで うごく）
    var fuukei = [[120, -330, 1.3], [860, -190, 1.1], [160, -560, 1], [880, -700, 1.4], [130, -900, 1.2], [330, -1010, 0.9], [-300, -500, 1.5], [1300, -420, 1.5], [-420, -900, 1.4], [1400, -880, 1.3]].map(function (c) { return at(c[0], GY + c[1], K.cloud(0, 0, c[2])); }).join('');
    fuukei += P('M-3000 ' + (GY + 10) + ' L-1500 ' + (GY - 190) + ' L-700 ' + (GY - 90) + ' L-200 ' + (GY - 210) + ' L300 ' + (GY - 90) + ' L760 ' + (GY - 230) + ' L1300 ' + (GY - 90) + ' L2100 ' + (GY - 210) + ' L4000 ' + (GY + 10) + 'Z', '#b5d9b8', 0);
    [[80, 1], [880, 0.9], [-420, 1.1], [1380, 1]].forEach(function (q, i) { fuukei += at(q[0], GY + 6, R(-70, -84, 140, 90, 4, '#fbeccb', 5) + P('M-90 -78 L0 -146 L90 -78Z', i % 2 ? '#7fb0e6' : '#ee8c7c', 5) + R(-18, -46, 36, 52, 4, '#c79a6c', 4.5) + R(28, -58, 28, 28, 4, '#a9d8f0', 4), q[1]); });
    fuukei += R(-4000, GY, 9000, 3000, 0, '#a9d68a', 0) + E(500, GY + 4, 86, 18, '#b98a5e', 5);
    for (i = -14; i < 26; i++) if (Math.abs(i * 84 + 30 - 500) > 100) fuukei += at(i * 84 + 30, GY + 40 + ((i * 37) % 60 + 60) % 60, K.leaf(-4, 0, 22, 6, -18, '#8fcb6a') + K.leaf(4, 0, 22, 6, 18, '#7cbf63'));
    g.add(fuukei, null, w);
    var kuki = g.add(L('M0 0', INK, 31) + L('M0 0', '#7cbf63', 21), null, w), haE = g.add('', null, w), tomoE = g.add('', null, w), atama = g.add(himawari(0), null, w);
    function kx(h) { return 500 + Math.sin(h / 190) * 15; }
    var H = 60, Hv = 60, q = 0, ha = [], cam = 0, zk = 1, act = false, tomo = [], end = false, qk = 1;
    for (i = 0; i < 9; i++) (function (i) { var m = i % 2 ? 1 : -1; ha.push({ h: 90 + i * 136, m: m, k: 0, e: g.add(G('scale(' + m + ' 1)', P('M0 0 Q30 -66 104 -52 Q128 -30 134 0 Q70 34 0 0Z', i % 3 ? '#8fcb6a' : '#7cbf63', 5) + L('M6 -2 Q60 -22 118 -8 M44 -14 L58 -36 M76 -16 L92 -36', '#5f9a4c', 4)), null, haE) }); })(i);
    function kukiKaku() { var d = 'M500 ' + GY; for (var y = 30; y < Hv; y += 30) d += ' L' + kx(y).toFixed(1) + ' ' + (GY - y); d += ' L' + kx(Hv).toFixed(1) + ' ' + (GY - Hv).toFixed(1); kuki.firstChild.setAttribute('d', d); kuki.lastChild.setAttribute('d', d); }
    kukiKaku();
    g.each(function (dt, t) {
      if (Math.abs(H - Hv) > 0.3) { Hv += (H - Hv) * Math.min(1, dt * 6); kukiKaku(); }
      cam += (Math.max(0, Hv - 235) - cam) * Math.min(1, dt * 4);
      // zk が 小さいと、とおくから ぜんたいを 見る（じめんの 下が 0）
      var z = zk, oy = lerp(GY + 72 - GY * z, cam, clamp((z - 0.34) / 0.66, 0, 1));
      w.setAttribute('transform', 'translate(' + (500 - 500 * z).toFixed(2) + ' ' + oy.toFixed(2) + ') scale(' + z.toFixed(4) + ')');
      var hx = kx(Hv), hy = GY - Hv;
      g.put(atama, hx, hy, Math.sin(t * (end ? 2 : 1.4)) * (end ? 7 : 4) + (act ? Math.sin(t * 7) * 2 : 0), (1.05 + q * 0.12) * qk);
      ha.forEach(function (l, i) { l.k += ((Hv > l.h + 50 ? 1 : 0) - l.k) * Math.min(1, dt * 3); g.put(l.e, kx(l.h), GY - l.h, l.m * -10 + Math.sin(t * 1.3 + i) * 4, Math.max(0.01, l.k)); });
      tomo.forEach(function (o) {
        o.a += dt; o.w = Math.min(1, o.w + dt / 1.5);
        var tx = hx + o.dx * (1 + q * 0.36) + Math.sin(o.a * 0.9) * 16, ty = hy + o.dy + Math.sin(o.a * 1.5) * 12, k = ease(o.w);
        g.put(o.e, lerp(o.x0, tx, k), lerp(hy + o.dy - 40, ty, k), Math.sin(o.a * 1.2) * 4, o.k);
        o.f(t);
      });
    });
    function kuru(k) {
      var o;
      if (k === 0) { var c = B.mkCho(g, '#f7b6c8', '#fbd9a0', true); tomoE.appendChild(c.e); var yy = g.add('', null, tomoE); yy.appendChild(c.e); o = { e: yy, dx: 176, dy: -50, k: 1, f: function (t) { c.wing(0.78 + 0.22 * Math.sin(t * 6)); } }; }
      else if (k === 1) { var e = g.add(tori() + '<g>' + hane2() + '</g>', null, tomoE); o = { e: e, dx: 205, dy: 70, k: 1.05, f: function (t) { g.put(e.lastChild, 4, -8, 0, 1, Math.sin(t * 6) * 0.9); } }; }
      else { o = { e: g.add(kumoSan(), null, tomoE), dx: -248, dy: 10, k: 0.92, f: function () {} }; }
      o.x0 = k === 2 ? -300 : 1300; o.a = 0; o.w = 0;
      tomo.push(o);
    }
    var HITO = [['ちょうちょさん', 'こんにちは'], ['ことりさん', 'こんにちは'], ['くもさん', 'こんにちは']];
    function nobiru(k) {
      var h0 = H;
      g.text(['ひまわりを のばそう', 'もっと のびるよ', 'もっと もっと', 'おひさまの ところまで'][k], k ? undefined : g.byHow({ yubi: 'おして いると、ひまわりが のびるよ', koe: 'こえを だすと、ひまわりが のびるよ', me: 'ひまわりを みて いると、のびるよ' }));
      g.nobasu({
        target: { x: 500, y: 270, r: 150, dir: 'center' }, need: NOBI_SEC,
        onMove: function (p, a) { act = a; H = lerp(h0, DAN[k], p); },
        onDone: function () {
          act = false; H = DAN[k];
          if (k < 3) {
            g.oto('pyon'); kuru(k);
            g.text(HITO[k].join('、') + '！');
            g.after(2.6, function () { nobiru(k + 1); });
          } else { g.oto('pon'); g.after(0.7, saku); }
        }
      });
    }
    var hi = null;
    function saku() {
      hi = g.add(K.sun(0, 0, 50), 'top');
      g.tween(1.4, function (p) { g.put(hi, 836, lerp(-120, 92, ease(p)), p * 40); });
      g.text('さあ、さくよ', g.byHow({ yubi: 'さあ、さくよ。おして いてね', koe: 'さあ、さくよ。こえを だしてね', me: 'さあ、さくよ。みて いてね' }));
      var last = -1;
      g.nobasu({
        target: { x: 500, y: 250, r: 170, dir: 'center' }, need: NOBI_SEC,
        onMove: function (p, a) { act = a; q = p; if (Math.abs(p - last) > 0.012) { last = p; atama.innerHTML = himawari(p); } },
        onDone: function () {
          act = false; q = 1; atama.innerHTML = himawari(1);
          g.oto('pyon'); g.text('おおきく さいた！', null);
          g.after(1.8, function () {
            g.text('こんなに のびたよ', null);
            g.tween(0.8, function (p) { hi.setAttribute('opacity', (1 - p).toFixed(2)); });
            g.tween(2.2, function (p) { zk = lerp(1, 0.34, ease(p)); qk = lerp(1, 1.5, ease(p)); });
            g.after(4.4, function () {
              g.tween(0.8, function (p) { hi.setAttribute('opacity', p.toFixed(2)); });
              g.tween(2, function (p) { zk = lerp(0.34, 1, ease(p)); qk = lerp(1.5, 1, ease(p)); }, function () { end = true; g.finish({ text: 'そらまで とどく ひまわりだ！' }); });
            });
          });
        }
      });
    }
    nobiru(0);
  }

  window.Tsuki.add(8, {
    umi: { start: umi },
    kakigori: { start: kakigori },
    himawari: { start: himawariG }
  });
})();
