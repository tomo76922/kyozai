// まいつきの あそび：7がつ（はなび どーん・たなばたの ほしつなぎ・すいかわり）
// 絵は すべて オリジナル（部品は ../kisetsu/e-kit.js の KE と buhin.js）
(function () {
  'use strict';
  var K = window.KE, B = window.TsukiBuhin;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK, at = B.at, pair = B.pair;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var HANABI_KAZU = 5;      // うちあげる 花火の 数
  var AGARU_SEC = 2;        // 花火 1つが 上がるのに いる 長さ（びょう。ぜんぶ たして）
  var HIRAKU = 2.4;         // 花火が ひろがる 長さ（びょう。みじかく しない＝きゅうに 光らせない）
  var KIERU = 3;            // 花火が きえて いく 長さ（びょう）
  var HOSHI_E = 2;          // ほしつなぎで 1かいに つくる 絵の 数
  var SUIKA_KAZU = 2;       // わる すいかの 数
  var ATARU = 4;            // なん回めで かならず 当たるか（すいか 1つに つき。5まで）
  var ARUKU = 9;            // ぼうが 左右に 1おうふく する 長さ（びょう）

  function ease(p) { return p * p * (3 - 2 * p); }
  function out(p) { return 1 - Math.pow(1 - p, 3); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function star5(r, c, w) {
    var a = [];
    for (var i = 0; i < 10; i++) { var q = i % 2 ? r * 0.5 : r, k = Math.PI * i / 5 - Math.PI / 2; a.push((Math.cos(k) * q).toFixed(1) + ' ' + (Math.sin(k) * q).toFixed(1)); }
    return P('M' + a.join(' L') + 'Z', c, w == null ? 4 : w);
  }
  // よぞらの 小さな 星（またたかない）
  function chibi(n, c) {
    var s = '';
    for (var i = 0; i < n; i++) s += C(-900 + (i * 397) % 2800, -700 + (i * 263) % 1080, 2 + i % 3, c, 0);
    return s;
  }

  // =========================================================
  // 1. はなび どーん（えらぶ・のばす）
  // =========================================================
  function ten(x, y, r, c) { return C(x, y, r, c, 0); }
  function wakka(n, r0, r1, c, d, o) {      // すじと 先の 玉
    var s = '';
    for (var i = 0; i < n; i++) { var a = (i + (o || 0)) / n * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); s += (r0 ? L('M' + (x * r0).toFixed(1) + ' ' + (y * r0).toFixed(1) + ' L' + (x * r1).toFixed(1) + ' ' + (y * r1).toFixed(1), c, d * 0.7, ' opacity="0.75"') : '') + ten(x * r1, y * r1, d, c); }
    return s;
  }
  function katachi(f, n, c, d) { var s = ''; for (var i = 0; i < n; i++) { var p = f(i / n * Math.PI * 2); s += ten(p[0], p[1], d, c); } return s; }
  function heartP(k) { return function (a) { return [16 * Math.pow(Math.sin(a), 3) * k, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * k]; }; }
  var HANABI = [
    { f: 392, s: wakka(20, 84, 150, '#f8c766', 6) + wakka(14, 34, 72, '#f58f86', 5, 0.5) },
    { f: 440, s: katachi(heartP(8.6), 30, '#f7a3bd', 8) + katachi(heartP(5), 18, '#fbd6e0', 6) },
    { f: 523, s: wakka(24, 0, 150, '#8fcbf2', 8) + wakka(18, 0, 108, '#bfe3f8', 7, 0.5) + wakka(10, 0, 60, '#f8e08a', 7) },
    { f: 349, s: K.ring(0, 0, 8, function () { return L('M0 -34 Q-46 -92 0 -148 Q46 -92 0 -34', '#a9dd9a', 7) + ten(0, -148, 8, '#dcf3cf'); }) + wakka(8, 0, 20, '#f8e08a', 6) },
    { f: 466, s: wakka(18, 56, 146, '#c3a7ec', 6) + wakka(18, 40, 104, '#e4d5f8', 5, 0.5) + ten(0, 0, 12, '#fbe9a8') },
    { f: 494, s: katachi(function (a) { var r = 104 + 42 * Math.cos(5 * a); return [r * Math.sin(a), -r * Math.cos(a)]; }, 40, '#f8dd72', 7) + wakka(10, 0, 46, '#fbf0c0', 6) }
  ];
  // うしろすがた。あしもとが 0,0
  function ushiro(kind, c, yk, ob) {
    var mimi = kind === 'u' ? pair(E(20, -196, 13, 38, c, 5, 8)) : kind === 'n' ? pair(P('M14 -156 L48 -190 L54 -136Z', c, 5)) : pair(C(38, -160, 17, c, 5));
    return mimi + P('M-52 0 Q-62 -86 -26 -96 H26 Q62 -86 52 0Z', yk, 5) + R(-54, -58, 108, 24, 6, ob, 4.5) + P('M0 -46 Q-34 -78 -38 -46 Q-34 -18 0 -46 Q34 -18 38 -46 Q34 -78 0 -46Z', ob, 4.5) + E(0, -124, 54, 45, c, 5) + pair(L('M46 -78 Q66 -54 58 -30', INK, 21) + L('M46 -78 Q66 -54 58 -30', yk, 13));
  }
  function hanabi(g) {
    g.view(0, 10, 1000, 560);
    var XS = [180, 500, 820], DIR = ['left', 'center', 'right'], YS = [196, 178, 196], KY = 440;
    var s = R(-1500, -1500, 4000, 2600, 0, '#34456f', 0) + [90, 170, 240, 300, 350].map(function (y, i) { return R(-1500, y, 4000, 400, 0, K.mix('#34456f', '#465b8a', (i + 1) / 5), 0); }).join('') + chibi(46, '#dfe6f5') + P('M-1500 372 L-300 330 L-60 384 L200 340 L420 388 L700 336 L960 384 L1200 332 L2500 372 V460 H-1500Z', '#2c3b60', 0);
    [[-200, 40], [40, 56], [130, 34], [300, 50], [390, 30], [610, 46], [720, 32], [880, 54], [980, 36], [1120, 50]].forEach(function (h, i) { s += R(h[0], 408 - h[1], 66, h[1] + 8, 3, '#26344f', 0) + R(h[0] + 14, 418 - h[1], 13, 13, 2, '#f3d58a', 0) + (i % 2 ? R(h[0] + 38, 418 - h[1], 13, 13, 2, '#f3d58a', 0) : ''); });
    s += R(-1500, 414, 4000, 2000, 0, '#3d5a8a', 0);
    for (var i = -8; i < 20; i++) s += L('M' + (i * 110) + ' ' + (436 + (i * 29 % 40 + 40) % 40) + ' q18 -8 36 0 t36 0', '#5a78a8', 4);
    s += P('M-1500 500 Q-500 484 300 500 T1700 496 T2500 500 V2400 H-1500Z', '#3d6a5a', 0);
    g.bg(s);
    var wa = XS.map(function (x, i) { return g.add('<circle cx="' + x + '" cy="' + YS[i] + '" r="96" fill="none" stroke="#e6ecf8" stroke-width="5" stroke-dasharray="14 18" stroke-linecap="round" opacity="0.75"/>'); });
    var sora = g.add('');
    var mae = [['u', '#fffdf7', '#8fb4e3', '#f3c94f', 300], ['k', '#b98a5e', '#7dbb9b', '#f0908a', 430], ['n', '#c9c2bd', '#f2a0ba', '#fffdf7', 570], ['k', '#6d6a74', '#f3c06a', '#7fa9dc', 700]].map(function (o) { return { x: o[4], e: g.add(ushiro(o[0], o[1], o[2], o[3])) }; });
    var tama = g.add(C(0, 0, 26, '#fbe3a0', 0).replace('/>', ' opacity="0.35"/>') + C(0, 0, 13, '#fbe9b0', 0));
    var o = { on: false, x: 500, y: 700 }, suji = g.add('', null, sora), kuse = 0;
    tama.setAttribute('visibility', 'hidden');
    g.each(function (dt, t) {
      kuse += ((o.on ? 1 : 0) - kuse) * Math.min(1, dt * 5);
      mae.forEach(function (m, i) { g.put(m.e, m.x, 604, Math.sin(t * 1.2 + i * 1.7) * 2, 0.82); });
      g.put(tama, o.x + Math.sin(t * 7) * 2 * kuse, o.y);
    });
    // ゆっくり ひろがって、ゆっくり きえる。vol：音の 大きさ（0 なら ならさない）
    function hiraku(h, x, y, vol, k) {
      var e = g.add(h.s, null, sora);
      e.setAttribute('opacity', 0);
      if (vol) g.fushi([[0, 196, 0.9, vol, 'triangle', 92], [0.12, h.f, 1.3, vol * 0.45], [0.42, h.f * 1.5, 1.4, vol * 0.3]]);
      g.tween(HIRAKU, function (p) { g.put(e, x, y, 0, k * (0.08 + 0.92 * out(p))); e.setAttribute('opacity', Math.min(1, p * 2.2).toFixed(2)); }, function () {
        g.tween(KIERU, function (p) { g.put(e, x, y + p * p * 26, 0, k * (1 + p * 0.06)); e.setAttribute('opacity', (1 - ease(p)).toFixed(2)); }, function () { e.remove(); });
      });
    }
    var jun = shuffle(HANABI);
    function round(n) {
      if (n >= HANABI_KAZU) { owari(); return; }
      wa.forEach(function (e) { e.removeAttribute('visibility'); });
      g.text(n ? 'つぎは どこに あげる？' : 'はなびを どこに あげる？');
      g.erabu({ items: XS.map(function (x, i) { return { x: x, y: YS[i], r: 118 }; }), onPick: function (i) {
        g.oto('kimaru');
        wa.forEach(function (e, j) { if (j !== i) e.setAttribute('visibility', 'hidden'); });
        o.x = XS[i]; o.y = KY; tama.removeAttribute('visibility');
        g.text('あがれ、あがれ', n ? undefined : g.byHow({ yubi: 'おして いると、はなびが あがるよ', koe: 'こえを だすと、はなびが あがるよ', me: 'はなびを みて いると、あがるよ' }));
        g.nobasu({
          target: { x: XS[i], get y() { return Math.min(400, o.y); }, r: 112, dir: DIR[i] }, need: AGARU_SEC,
          onMove: function (p, a) {
            o.on = a; o.y = lerp(KY, YS[i], p);
            suji.innerHTML = p > 0.02 ? L('M' + XS[i] + ' ' + KY + ' V' + o.y.toFixed(1), '#fbe9b0', 6, ' opacity="0.3"') : '';
          },
          onDone: function () {
            o.on = false; tama.setAttribute('visibility', 'hidden'); suji.innerHTML = '';
            wa[i].setAttribute('visibility', 'hidden');
            g.text('どーん', null);
            // 音は 小さめから はじめて、すこしずつ 大きく
            hiraku(jun[n % jun.length], XS[i], YS[i], 0.06 + 0.02 * Math.min(4, n), 1);
            g.after(HIRAKU + 0.9, function () { round(n + 1); });
          }
        });
      } });
    }
    function owari() {
      g.text('さいごは みんなで', null);
      var n = 0;
      (function tsugi() {
        var i = [0, 2, 1][n % 3];
        hiraku(jun[(n + 1) % jun.length], XS[i], YS[i] + (i === 1 ? -4 : 6), n < 3 ? 0.1 : 0, 0.98);
        n++;
        if (n === 3) g.after(1.6, function () { g.finish({ text: 'きれいな はなび だったね！' }); });
        if (n < 40) g.after(n < 3 ? 1.7 : 2.3, tsugi);
      })();
    }
    round(0);
  }

  // =========================================================
  // 2. たなばたの ほしつなぎ（あいず）
  // =========================================================
  // p：星の ばしょ、j：つなぐ じゅんばん（さいごは はじめの 星へ もどる）、e：できあがりの 絵
  var EE = [
    { n: 'ハート', p: [[500, 440], [310, 270], [370, 122], [500, 190], [630, 122], [690, 270]],
      e: P('M500 440 Q380 360 310 270 Q276 172 370 122 Q456 98 500 190 Q544 98 630 122 Q724 172 690 270 Q620 360 500 440Z', '#f5a0b6', 5) + K.hl(382, 176, 26, 14, -35) + at(500, 280, K.face(0, 0, 3.4)) },
    { n: 'ふね', p: [[250, 330], [330, 440], [670, 440], [750, 330], [520, 330], [520, 110]],
      e: P('M520 110 V318 H266Z', '#fffdf7', 5) + P('M536 150 V318 H690Z', '#f8dc8a', 5) + P('M528 110 V64 L586 86 L528 104', '#f0908a', 4.5) + L('M528 70 V330', INK, 9) + P('M250 330 H750 L670 440 H330Z', '#7fb0e6', 5) + L('M288 366 H716', '#fffdf7', 10) + at(500, 400, K.face(0, 0, 2.3)) },
    { n: 'うさぎ', p: [[500, 446], [340, 330], [396, 84], [500, 226], [604, 84], [660, 330]],
      e: pair(E(82, 170, 38, 100, '#fffdf7', 5, 14) + E(82, 176, 18, 70, '#f8c0cd', 0, 14)).replace(/^/, '<g transform="translate(500 0)">') + '</g>' + E(500, 334, 162, 114, '#fffdf7', 5) + at(500, 330, K.face(0, 0, 4)) },
    { n: 'さかな', p: [[250, 280], [430, 160], [620, 280], [750, 170], [750, 390], [430, 400]], j: [0, 1, 2, 3, 4, 2, 5],
      e: P('M604 280 Q690 200 750 170 Q724 280 750 390 Q690 360 604 280Z', '#f3a25c', 5) + P('M430 160 Q470 104 530 128 L540 190Z', '#f3a25c', 5) + P('M250 280 Q320 160 430 156 Q560 170 632 280 Q560 392 430 404 Q320 400 250 280Z', '#f8c26e', 5) + L('M400 172 Q450 280 400 392', '#e08f48', 6) + L('M466 226 q28 18 0 36 M466 290 q28 18 0 36 M524 256 q28 18 0 36', '#e08f48', 6) + C(338, 254, 14, INK, 0) + C(333, 249, 5, '#ffffff', 0) + E(352, 296, 17, 10, '#f29aa3', 0) + L('M276 300 Q290 312 306 304', INK, 5) },
    { n: 'おうち', p: [[330, 440], [330, 260], [500, 116], [670, 260], [670, 440]],
      e: R(590, 130, 44, 90, 4, '#c98a6a', 5) + P('M330 440 V250 L500 116 L670 250 V440Z', '#fbeccb', 5) + P('M296 268 L500 100 L704 268 L680 296 L500 148 L320 296Z', '#ee8c7c', 5) + P('M460 440 V360 Q500 320 540 360 V440Z', '#c79a6c', 5) + C(526, 398, 6, '#f8dc7a', 3) + R(372, 312, 62, 58, 6, '#a9d8f0', 4.5) + R(566, 312, 62, 58, 6, '#a9d8f0', 4.5) + L('M403 312 V370 M372 341 H434 M597 312 V370 M566 341 H628', INK, 4) },
    { n: 'ちょうちょ', p: [[500, 290], [300, 130], [340, 420], [660, 420], [700, 130]], j: [0, 1, 2, 0, 3, 4],
      e: '<g transform="translate(500 0)">' + pair(P('M4 290 Q60 90 170 96 Q252 130 196 240 Q150 300 4 290Z', '#c3a7ec', 5) + P('M4 290 Q150 290 180 350 Q190 440 120 436 Q40 420 4 290Z', '#f5b6c8', 5) + C(150, 172, 26, '#fbe9a8', 0) + C(124, 376, 18, '#fffdf7', 0) + L('M6 200 Q26 130 58 126', INK, 6) + C(60, 126, 8, INK, 0)) + E(0, 300, 24, 104, '#8a6a58', 5) + C(0, 206, 38, '#fbeccb', 5) + at(0, 206, K.face(0, 0, 1.9)) + '</g>' }
  ];
  function tanzaku(c, t) { return L('M0 -26 V0', '#e6e0cf', 3) + R(-15, 0, 30, 76, 3, c, 3.5) + (t ? L('M0 14 V60', K.dk(c, 0.2), 4) : at(0, 36, star5(10, '#fffdf7', 0))); }
  function sasa() {      // 左がわの ささ（右は うらがえし）
    var s = L('M30 1500 Q36 400 76 -40 Q100 -160 170 -240', INK, 19) + L('M30 1500 Q36 400 76 -40 Q100 -160 170 -240', '#7dbb6a', 13) + L('M34 470 h16 M42 300 h16 M54 130 h16', '#4f8a4c', 5);
    [[44, 420, 60], [46, 380, 118], [52, 290, 50], [54, 250, 126], [62, 160, 54], [66, 120, 120], [78, 20, 60], [44, 500, -40], [56, 210, -50], [70, 80, -46], [88, -80, 70], [100, -120, -30], [122, -178, 110], [140, -206, 10], [168, -238, 60], [168, -238, 120]].forEach(function (q, i) { s += K.leaf(q[0], q[1], 92, 20, q[2], i % 2 ? '#8fcb6a' : '#6fb45e') + K.leaf(q[0], q[1], 78, 17, q[2] + 26, '#a6d97e'); });
    return s;
  }
  function hoshi(g) {
    g.view(0, 14, 1000, 556);
    var s = R(-1500, -1500, 4000, 2600, 0, '#3a4a7a', 0) + G('translate(500 250) rotate(-16)', E(0, 0, 1600, 150, '#4b5d92', 0) + E(40, 10, 1500, 88, '#5b6fa6', 0)) + chibi(60, '#cfd9f2') + P('M-1500 520 Q-500 476 300 508 T1700 496 T2500 520 V2400 H-1500Z', '#41705f', 0);
    g.bg(s);
    var sa = [at(0, 0, sasa()), '<g transform="translate(1000 0) scale(-1 1)">' + sasa() + '</g>'].map(function (v) { return g.add(v); });
    var tz = [[104, 190, '#f5a0b6', 1], [128, 350, '#f8dc8a', 0], [60, 40, '#9fd0f0', 1], [896, 180, '#a9dd9a', 1], [872, 344, '#c3a7ec', 0], [944, 44, '#f5b07a', 1]].map(function (q) { return { x: q[0], y: q[1], e: g.add(tanzaku(q[2], q[3])) }; });
    var ba = g.add(''), ima = null, end = false, dekita = [];
    g.each(function (dt, t) {
      tz.forEach(function (z, i) { g.put(z.e, z.x, z.y, Math.sin(t * 1.1 + i * 1.3) * 7); });
      sa.forEach(function (e, i) { g.put(e, 0, 0, Math.sin(t * 0.6 + i) * 0.5); });
      if (ima) ima.st.forEach(function (z, i) { g.put(z.e, z.x, z.y, Math.sin(t * 0.9 + i) * 8, z.s + (i === ima.tsugi ? Math.sin(t * 2.4) * 0.12 + 0.35 : 0)); });
      dekita.forEach(function (d, i) { g.put(d.e, d.x, d.y + Math.sin(t * 1.3 + i * 2) * 8, Math.sin(t * 0.9 + i) * 2.5, d.k); });
    });
    // まえに つくって いない 絵から
    var m = g.memo().tsugi || 0, es = [];
    for (var i = 0; i < HOSHI_E; i++) es.push(EE[(m + i) % EE.length]);
    g.memo({ tsugi: (m + HOSHI_E) % EE.length });
    function dir(x) { return x < 400 ? 'left' : x > 600 ? 'right' : 'center'; }
    function hajime(k) {
      if (k >= es.length) { owari(); return; }
      var o = es[k], j = (o.j || o.p.map(function (q, i) { return i; })).concat([0]);
      ba.innerHTML = '<g></g><g></g><g></g>';
      var gE = ba.childNodes[0], gS = ba.childNodes[1], gH = ba.childNodes[2];
      ima = { tsugi: -1, st: o.p.map(function (q) { return { x: q[0], y: q[1], s: 0.8, e: g.add(star5(24, '#c9d3ea', 4), null, gH) }; }) };
      ima.st[0].e.innerHTML = star5(24, '#f8dc72', 4); ima.st[0].s = 1.05;
      g.text(k ? 'もう ひとつ つなごう' : 'ほしを つなごう', k ? undefined : g.byHow({ yubi: 'おすと、ほしと ほしが つながるよ', koe: 'こえを だすと、ほしと ほしが つながるよ', me: 'ひかって いる ほしを みつめると、つながるよ' }));
      g.after(0.6, function () { tsunagu(1); });
      function tsunagu(i) {
        if (i >= j.length) { arawareru(); return; }
        var a = o.p[j[i - 1]], b = o.p[j[i]];
        ima.tsugi = j[i];
        g.aizu({ target: { x: b[0], y: b[1], r: 82, dir: dir(b[0]) }, onFire: function () {
          var l = g.add('', null, gS), n = [523, 587, 659, 784, 880, 988, 1047][Math.min(6, i - 1)];
          g.tween(0.55, function (p) { p = ease(p); l.innerHTML = L('M' + a[0] + ' ' + a[1] + ' L' + lerp(a[0], b[0], p).toFixed(1) + ' ' + lerp(a[1], b[1], p).toFixed(1), '#fbe9a8', 8); }, function () {
            var z = ima.st[j[i]];
            z.e.innerHTML = star5(24, '#f8dc72', 4); z.s = 1.05;
            ima.tsugi = -1;
            g.fushi([[0, n, 0.5, 0.1, 'triangle']]);
            g.after(0.35, function () { tsunagu(i + 1); });
          });
        } });
      }
      function arawareru() {
        var e = g.add(o.e, null, gE);
        e.setAttribute('opacity', 0);
        g.tween(1.6, function (p) { e.setAttribute('opacity', p.toFixed(2)); gS.setAttribute('opacity', (1 - p * 0.6).toFixed(2)); }, function () {
          g.oto('pyon');
          g.text(o.n + 'に なった！');
          g.after(2.4, function () { hajime(k + 1); });
        });
      }
    }
    function owari() {
      ima = null; ba.innerHTML = '';
      es.forEach(function (o, i) {
        var d = { x: es.length === 1 ? 500 : lerp(320, 680, i / (es.length - 1)), y: es.length === 1 ? 270 : 270 + (i % 2 ? 34 : -34), k: es.length === 1 ? 0.95 : es.length === 2 ? 0.68 : 0.44, e: g.add(at(-500, -270, o.e), null, ba) };
        d.e.setAttribute('opacity', 0);
        dekita.push(d);
        g.tween(1.2, function (p) { d.e.setAttribute('opacity', p.toFixed(2)); });
      });
      g.after(0.8, function () { g.finish({ text: es.map(function (o) { return o.n; }).join('と ') + 'の ほしが できたよ！' }); });
    }
    hajime(0);
  }

  // =========================================================
  // 3. すいかわり（あいず）
  // =========================================================
  function suika() {
    var s = E(0, 0, 74, 66, '#6fb95e', 5);
    [-46, -16, 16, 46].forEach(function (x) { s += L('M' + (x * 0.35) + ' -62 Q' + (x * 1.25 - 7) + ' -32 ' + x * 1.2 + ' 0 Q' + (x * 1.25 + 7) + ' 34 ' + (x * 0.35) + ' 62', '#3f7f45', 10); });
    return s + E(0, 0, 74, 66, 'none', 5) + L('M0 -64 Q4 -82 20 -80', INK, 6) + K.hl(-40, -34, 14, 8, -40);
  }
  function hanbun() {      // われた すいか（左。右は うらがえし）
    return P('M8 -56 L-6 -34 L10 -12 L-8 12 L10 34 L0 58 Q-78 56 -80 0 Q-76 -58 8 -56Z', '#6fb95e', 5) + P('M2 -46 L-12 -30 L3 -10 L-14 12 L3 32 L-6 48 Q-64 44 -66 0 Q-62 -44 2 -46Z', '#fbeedd', 0) + P('M-6 -38 L-18 -26 L-5 -9 L-22 12 L-5 30 L-14 40 Q-56 36 -57 0 Q-54 -34 -6 -38Z', '#ee6f68', 0) + [[-40, -12], [-28, 6], [-42, 14], [-26, -20], [-28, 26]].map(function (p) { return E(p[0], p[1], 3.5, 5.5, INK, 0); }).join('');
  }
  function kire() { return P('M-52 -40 H52 Q46 18 0 26 Q-46 18 -52 -40Z', '#6fb95e', 4.5) + P('M-44 -40 H44 Q38 8 0 15 Q-38 8 -44 -40Z', '#fbeedd', 0) + P('M-38 -38 H38 Q32 0 0 7 Q-32 0 -38 -38Z', '#ee6f68', 0) + L('M-52 -40 H52', INK, 4.5) + [[-18, -24], [0, -14], [18, -24]].map(function (p) { return E(p[0], p[1], 3, 5, INK, 0); }).join(''); }
  // すなから 出て くる もの（下の はしが 0,0）
  var DERU = [
    { n: 'かにさん', s: pair(L('M36 -18 L62 -6 M38 -28 L68 -22', INK, 7) + L('M34 -40 L58 -64', INK, 9) + P('M56 -62 Q42 -92 66 -98 L68 -82 L82 -92 Q92 -68 56 -62Z', '#f08a72', 4.5) + L('M14 -50 V-66', INK, 5)) + E(0, -30, 48, 30, '#f08a72', 5) + pair(C(14, -70, 9, '#ffffff', 4) + C(14, -69, 4, INK, 0) + E(28, -30, 7, 5, '#f7b8ae', 0)) + L('M-10 -30 Q0 -20 10 -30', INK, 4.5) },
    { n: 'かいがら', s: P('M0 0 Q-62 -20 -52 -62 Q-40 -88 -24 -76 Q-10 -98 0 -82 Q10 -98 24 -76 Q40 -88 52 -62 Q62 -20 0 0Z', '#f9c3cf', 5) + L('M0 -4 V-70 M-4 -6 L-26 -64 M4 -6 L26 -64 M-8 -8 L-42 -50 M8 -8 L42 -50', '#e294a6', 4) },
    { n: 'ひとで', s: G('translate(0 -44) scale(1.12)', P('M0 -44 Q10 -44 15 -17 Q42 -18 44 -9 Q42 2 22 12 Q34 38 25 43 Q14 44 0 27 Q-14 44 -25 43 Q-34 38 -22 12 Q-42 2 -44 -9 Q-42 -18 -15 -17 Q-10 -44 0 -44Z', '#f6b45e', 4.5) + K.face(0, 2, 1.4)) },
    { n: 'やどかりさん', s: L('M14 -6 L26 12 M-4 -4 L2 13 M-22 -4 L-22 12', INK, 7) + P('M-60 0 Q-64 -34 -34 -36 L20 -20 L24 0Z', '#f0946e', 5) + P('M-22 -4 Q-34 -66 14 -84 Q50 -92 60 -62 Q72 -22 40 -2Z', '#a9c6ea', 5) + L('M8 -30 Q6 -56 28 -56 Q44 -50 36 -36 Q28 -30 24 -40', '#6f93c6', 5) + L('M-50 -34 L-56 -54 M-36 -36 L-34 -56', INK, 4.5) + C(-57, -57, 6, INK, 0) + C(-34, -59, 6, INK, 0) + L('M-44 -18 Q-38 -12 -32 -18', INK, 4) + L('M-56 -10 L-74 -16', INK, 9) + P('M-72 -16 Q-104 -8 -100 -38 L-86 -30 L-84 -48 Q-58 -40 -72 -16Z', '#f0946e', 4.5) },
    { n: 'まきがい', s: P('M-54 -6 Q-60 -42 -22 -52 L44 -84 Q56 -84 50 -70 L20 -16 Q-4 10 -54 -6Z', '#f8dca4', 5) + L('M-24 -50 Q0 -34 -4 -2 M0 -62 Q22 -48 18 -16 M22 -74 Q38 -62 34 -42', '#d9a95e', 5) + E(-40, -20, 12, 16, '#f7b8ae', 4, 20) }
  ];
  // めかくしを した くま。あしもとが 0,0。me：めかくしを とって にっこり
  function kuma(me) {
    var c = '#b98a5e', m = '#f5e2c4';
    return pair(C(40, -190, 19, c, 5) + C(40, -190, 9, m, 0)) + E(0, -52, 50, 54, c, 5) + E(0, -46, 32, 36, m, 0) + pair(E(26, -4, 25, 15, c, 5)) + E(0, -146, 60, 52, c, 5) +
      (me ? L('M-34 -148 Q-25 -160 -16 -148 M16 -148 Q25 -160 34 -148', INK, 5.5) : P('M-60 -164 Q0 -150 60 -164 L59 -136 Q0 -122 -59 -136Z', '#fffdf7', 4.5) + P('M56 -152 L88 -170 L84 -148 L92 -130Z', '#fffdf7', 4.5)) +
      E(0, -118, 23, 16, m, 0) + E(0, -125, 8, 6, INK, 0) + (me ? P('M-11 -115 Q0 -110 11 -115 Q9 -100 0 -100 Q-9 -100 -11 -115Z', '#d9534c', 3) : L('M-9 -112 Q0 -104 9 -112', INK, 4)) + pair(E(41, -122, 8, 5.5, '#f29aa3', 0));
  }
  function suikawari(g) {
    var GY = 392, SY = 480, SL = [170, 335, 500, 665, 830];
    g.view(0, 24, 1000, 556);
    var s = R(-1500, -1500, 4000, 2600, 0, '#bfe4f6', 0) + at(150, 100, K.cloud(0, 0, 1.6)) + at(640, 76, K.cloud(0, 0, 1.2)) + at(880, 116, K.sun(0, 0, 44)) + R(-1500, 208, 4000, 200, 0, '#6fb8dc', 0);
    for (var i = -8; i < 20; i++) s += L('M' + (i * 116) + ' ' + (232 + (i * 23 % 44 + 44) % 44) + ' q19 -9 38 0 t38 0', '#a5d8ee', 5);
    s += P('M-1500 306 Q-1300 290 -1100 306 T-700 306 T-300 306 T100 306 T500 306 T900 306 T1300 306 T1700 306 T2500 306 V2400 H-1500Z', '#e8f6fb', 0) + P('M-1500 320 Q-1300 304 -1100 320 T-700 320 T-300 320 T100 320 T500 320 T900 320 T1300 320 T1700 320 T2500 320 V2400 H-1500Z', '#f6e2b4', 0);
    for (i = -14; i < 30; i++) s += E(i * 78 + 20, 400 + (i * 61 % 170 + 170) % 170, 7, 3.5, '#e6cb92', 0);
    g.bg(s);
    var oku = g.add(''), kE = g.add(kuma(false)), suna = g.add(''), mae = g.add('');
    var bo = g.add(L('M0 0 V-118', INK, 25) + L('M0 0 V-118', '#d8a868', 16) + L('M-4 -104 V-40', '#edc894', 4));
    var te = g.add(L('M0 0', INK, 26) + L('M0 0', '#b98a5e', 17));
    // うで。q：0 ばんざい 〜 1 ふりおろした
    function ude(q) {
      var y = lerp(-212, -80, q), ex = lerp(112, 44, q), ey = lerp(-150, -62, q), d = [1, -1].map(function (k) { return 'M' + 40 * k + ' -84 Q' + (ex * k).toFixed(1) + ' ' + ey.toFixed(1) + ' ' + 11 * k + ' ' + y.toFixed(1); }).join(' ');
      te.firstChild.setAttribute('d', d); te.lastChild.setAttribute('d', d);
      return y;
    }
    var x = 500, u = 0, act = true, sw = 1, end = false, deta = [], sui = null, tomo = [];
    g.each(function (dt, t) {
      if (act) { u += dt / ARUKU * Math.PI * 2; x = 500 + Math.sin(u) * 336; }
      var hop = act ? Math.abs(Math.sin(t * 4)) * 7 : end ? Math.abs(Math.sin(t * 3)) * 12 : 0;
      g.put(kE, x, GY - hop, act ? Math.sin(t * 4) * 2 : 0);
      g.put(te, x, GY - hop);
      g.put(bo, x, GY + ude(end ? 1 : (1 - sw) / 2.2) - hop, act ? Math.sin(t * 2) * 4 : 0, 1, sw);
      deta.forEach(function (d, i) { g.put(d.e, d.x + (d.out >= 1 ? Math.sin(t * 1.4 + i) * 7 : 0), d.y + (1 - out(d.out)) * 60, Math.sin(t * 2 + i * 2) * 4, Math.max(0.01, d.k * out(d.out))); });
      if (sui) g.put(sui.e, sui.x, SY + sui.dy, sui.r || 0, sui.k);
      tomo.forEach(function (o, i) { g.put(o.e, o.x, GY + 16 - Math.abs(Math.sin(t * 3 + i + 1)) * 12, 0, 1.1); });
    });
    function sunaTobu(px) {      // すなが ふわっと とぶ
      for (var i = 0; i < 9; i++) (function (i) {
        var e = g.add(C(0, 0, 9 + i % 3 * 3, i % 2 ? '#ecd19a' : '#f9ebc8', 3), 'top'), v = (i - 4) * 24;
        g.tween(0.9, function (p) { g.put(e, px + v * p * 1.5, SY + 26 - Math.sin(p * Math.PI) * (74 + i % 3 * 22), 0, 1 - p * 0.6); e.setAttribute('opacity', (1 - p * p).toFixed(2)); }, function () { e.remove(); });
      })(i);
    }
    var jun = shuffle([0, 2, 4]), dn = shuffle(DERU), kai = 0, di = 0;
    function oku1(n) {      // n こめの すいかを おく
      var k = jun[n % 3];
      kai = 0;
      sui = { i: k, x: SL[k], dy: -40, k: 0.01, e: g.add(suika(), null, mae) };
      var me = sui;
      g.tween(0.7, function (p) { me.k = Math.max(0.01, out(p)); me.dy = -40 * (1 - ease(p)); }, function () { g.oto('pon'); });
      g.text(n ? 'もう ひとつ！' : 'すいかを わろう', n ? null : g.byHow({ yubi: 'ぼうが すいかの うえに きたら、おしてね', koe: 'ぼうが すいかの うえに きたら、こえを だしてね', me: 'すいかを みつめると、ぼうを ふるよ' }));
      g.after(1.2, function () { matsu(n); });
    }
    function matsu(n) {
      act = true;
      g.aizu({ target: { x: sui.x, y: SY, r: 104, dir: ['left', 'left', 'center', 'right', 'right'][sui.i] }, onFire: function () {
        kai++;
        act = false;
        var atari = Math.abs(x - sui.x) < 100 || kai >= ATARU, x0 = x, x1, k = -1;
        if (atari) x1 = sui.x;
        else {      // いちばん 近い、まだ ほって いない ところへ
          SL.forEach(function (sx, i) { if (i === sui.i || deta.some(function (d) { return d.i === i; })) return; if (k < 0 || Math.abs(sx - x0) < Math.abs(SL[k] - x0)) k = i; });
          x1 = SL[k];
        }
        g.text('えいっ', null);
        var far = Math.abs(x1 - x0);
        g.tween(0.25 + far / 420, function (p) { x = lerp(x0, x1, ease(p)); }, function () {
          g.tween(0.42, function (p) { sw = lerp(1, atari ? -0.95 : -1.2, p * p); }, function () { if (atari) ataru(n); else hazure(n, k); });
        });
      } });
    }
    function modosu() { var a = sw; g.tween(0.7, function (p) { sw = lerp(a, 1, ease(p)); }); }
    function hazure(n, i) {
      var d = dn[di++ % dn.length], o = { i: i, x: SL[i], y: SY + 34, k: 0.95, out: 0, d: d };
      g.oto('pon');
      sunaTobu(SL[i]);
      o.e = g.add(d.s, null, suna);
      deta.push(o);
      modosu();
      g.tween(0.9, function (p) { o.out = p; });
      g.text(d.n + 'が でて きた！');
      g.after(2.1, function () { act = true; g.after(0.5, function () { matsu(n); }); });
    }
    function ataru(n) {
      var me = sui;
      g.oto('pyon');
      me.e.innerHTML = '<g>' + hanbun() + '</g><g>' + hanbun() + '</g>';
      g.tween(0.8, function (p) { p = out(p); g.put(me.e.firstChild, -8 - 30 * p, 0, -16 * p); g.put(me.e.lastChild, 8 + 30 * p, 0, 16 * p, -1, 1); });
      g.text('やったー！ すいかが われた');
      modosu();
      g.after(2.6, function () {
        if (n + 1 >= SUIKA_KAZU) { owari(); return; }
        var ds = deta;
        g.tween(0.7, function (p) { me.k = Math.max(0.01, 1 - p); ds.forEach(function (d) { d.out = 1 - p; }); }, function () {
          me.e.remove(); ds.forEach(function (d) { d.e.remove(); }); deta = [];
          act = true;
          oku1(n + 1);
        });
      });
    }
    function owari() {
      var x0 = x, me = sui, sx = sui.x;
      g.text('みんなで たべよう', null);
      deta.forEach(function (d) { d.e.remove(); });
      deta = [];
      kE.innerHTML = kuma(true);
      bo.setAttribute('visibility', 'hidden');
      g.tween(0.6, function (p) { sw = lerp(1, -1.2, p); });
      g.tween(1.2, function (p) { p = ease(p); x = lerp(x0, 500, p); me.x = lerp(sx, 500, p); });
      [B.NAKAMA[0], B.NAKAMA[2]].forEach(function (n, i) { var o = { e: g.add(n.svg, null, oku), x: i ? 1240 : -240 }; tomo.push(o); g.tween(1.5, function (p) { o.x = lerp(i ? 1240 : -240, i ? 780 : 220, ease(p)); }); });
      g.after(1.5, function () {
        [220, 780].forEach(function (px) { var e = g.add(kire(), null, mae); g.tween(0.5, function (p) { g.put(e, px, GY - 14, 0, Math.max(0.01, 0.86 * p)); }); });
        [[110, 0], [310, 1], [690, 2], [890, 3]].forEach(function (q) { var d = { i: -1, x: q[0], y: SY + 74, k: 0.72, out: 0, e: g.add(dn[q[1]].s, null, mae) }; deta.push(d); g.tween(0.8, function (p) { d.out = p; }); });
        end = true;
        g.finish({ text: 'すいか、おいしそうだね！' });
      });
    }
    oku1(0);
  }

  window.Tsuki.add(7, {
    hanabi: { start: hanabi },
    hoshi: { start: hoshi },
    suikawari: { start: suikawari }
  });
})();
