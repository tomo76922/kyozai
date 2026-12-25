// まいつきの あそび：3がつ（ひなだん かざり・つくし にょきにょき・はるを おこそう）
// 絵は すべて この ファイルで かいた オリジナル（部品は ../kisetsu/e-kit.js の KE）
(function () {
  'use strict';
  var K = window.KE;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var TSUKUSHI_SEC = 2.5;   // つくし 1本が のびるのに いる 長さ（びょう。ぜんぶ たして）
  var OKOSU_SEC = 3;        // 1ぴき おこすのに いる 長さ（びょう。ぜんぶ たして）

  function ease(p) { return p * p * (3 - 2 * p); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function pair(s) { return G('scale(-1 1)', s) + s; }
  function at(x, y, s, k) { return G('translate(' + x + ' ' + y + ')' + (k ? ' scale(' + k + ')' : ''), s); }
  function kage(x, y, rx, ry) { return E(x, y, rx, ry, INK, 0).replace('/>', ' opacity="0.13"/>'); }
  function layer(g) { return g.add('', null, document.getElementById('lyBg')); }

  // =========================================================
  // 1. ひなだん かざり（あいず）
  // =========================================================
  // にんぎょう：すわった すその まんなかが 0,0。高さは 115 くらいまで
  var KURO = '#3a3230', HADA = '#fdf0e0';
  function kao() { return C(0, -72, 21, HADA, 3.5) + K.face(0, -70, 1.5); }
  function odairi() {
    return P('M-18 -54 Q-64 -34 -72 0 H72 Q64 -34 18 -54Z', '#5b78b8', 4) + P('M-26 0 Q-16 -30 0 -52 Q16 -30 26 0Z', '#ece3f4', 3) + L('M-54 -14 h10 M44 -14 h10 M-42 -30 h8 M34 -30 h8', '#f2d675', 5) +
      kao() + P('M-22 -76 Q-20 -97 0 -97 Q20 -97 22 -76 Q0 -88 -22 -76Z', KURO, 3) + P('M-9 -92 V-108 Q0 -114 9 -108 V-92Z', KURO, 3) + L('M7 -106 Q24 -116 22 -92', KURO, 5) +
      R(-5, -44, 10, 34, 3, '#e8c98f', 3) + C(-7, -12, 6, HADA, 2.5) + C(7, -12, 6, HADA, 2.5);
  }
  function ohina() {
    return P('M-18 -54 Q-66 -32 -76 0 H76 Q66 -32 18 -54Z', '#e88a9d', 4) + P('M-15 -54 Q-46 -30 -52 0 H52 Q46 -30 15 -54Z', '#f7dc8a', 2.5) + P('M-13 -54 Q-32 -28 -38 0 H38 Q32 -28 13 -54Z', '#a8d49a', 2.5) + P('M-11 -54 Q-20 -26 -24 0 H24 Q20 -26 11 -54Z', '#fff7f2', 2.5) +
      P('M-25 -50 Q-32 -98 0 -98 Q32 -98 25 -50 Q18 -46 16 -56 H-16 Q-18 -46 -25 -50Z', KURO, 3) + kao() + P('M-20 -80 Q-12 -94 0 -92 Q12 -94 20 -80 Q8 -84 0 -88 Q-8 -84 -20 -80Z', KURO, 0) +
      P('M-13 -96 L-15 -110 L-6 -103 L0 -114 L6 -103 L15 -110 L13 -96Z', '#f3c94f', 3) + P('M0 -8 L-25 -29 Q0 -46 25 -29Z', '#fbe7a6', 3) + L('M0 -10 L-11 -34 M0 -10 V-37 M0 -10 L11 -34', '#e58aa0', 2.5);
  }
  function kanjo(mono) {
    return P('M-44 0 Q-40 -26 -18 -30 H18 Q40 -26 44 0Z', '#d9534c', 4) + P('M-17 -54 Q-44 -40 -48 -16 L-24 -14 L-18 -26 H18 L24 -14 L48 -16 Q44 -40 17 -54Z', '#fffaf3', 4) + L('M-10 -53 L0 -38 L10 -53', '#d9534c', 4) +
      P('M-24 -52 Q-31 -97 0 -97 Q31 -97 24 -52 Q18 -48 16 -56 H-16 Q-18 -48 -24 -52Z', KURO, 3) + kao() + P('M-20 -80 Q-12 -94 0 -92 Q12 -94 20 -80 Q8 -84 0 -88 Q-8 -84 -20 -80Z', KURO, 0) + mono;
  }
  var KANJO = [
    kanjo(L('M-14 -34 Q0 -56 14 -34', '#c9973a', 4) + P('M-15 -34 H15 L18 -28 L12 -10 H-12Z', '#f3c94f', 3)),                       // ひさげ
    kanjo(P('M-13 -22 L-16 -4 H16 L13 -22Z', '#efd9ae', 3) + R(-24, -29, 48, 8, 2, '#f6e6c4', 3) + K.ring(0, -39, 5, function () { return E(0, -7, 4.5, 6, '#f5a9bb', 1.8); }) + C(0, -39, 3, '#f3c94f', 0)),   // さんぽう
    kanjo(L('M-22 -20 L40 -36', INK, 9) + L('M-22 -20 L40 -36', '#c9973a', 5) + E(44, -38, 13, 9, '#f3c94f', 3, -14))                     // ながえ
  ];
  function hayashi(col, mono, open) {
    return P('M-17 -54 Q-46 -36 -48 0 H48 Q46 -36 17 -54Z', col, 4) + L('M-10 -53 L0 -38 L10 -53', '#fffaf3', 5) + C(0, -72, 21, HADA, 3.5) + K.face(0, -70, 1.5, { mouth: !open }) + (open ? E(0, -61, 4.5, 5.5, '#c9534c', 2) : '') +
      L('M-20 -72 V-62 M20 -72 V-62', KURO, 5) + P('M-22 -79 Q-18 -112 10 -108 Q28 -104 22 -79 Q0 -90 -22 -79Z', KURO, 3) + mono;
  }
  function tsuzumi(x, y, s) { return at(x, y, P('M-16 -14 L-5 0 L-16 14 H16 L5 0 L16 -14Z', '#d9605a', 3) + E(0, -14, 17, 6, '#fff7e6', 3) + E(0, 14, 17, 6, '#fff7e6', 3), s); }
  var HAYASHI = [
    hayashi('#8cc3a0', L('M-34 -40 L-14 -20 M34 -40 L14 -20', '#a8754c', 5) + E(0, -14, 24, 16, '#d9605a', 3) + E(0, -16, 17, 11, '#fff7e6', 3)),   // たいこ
    hayashi('#8fb7da', tsuzumi(-20, -18, 1)),                                                                                                       // おおつづみ
    hayashi('#c3a5d6', tsuzumi(27, -48, 0.85)),                                                                                                     // こつづみ
    hayashi('#f0b27a', L('M-6 -54 L40 -46', INK, 9) + L('M-6 -54 L40 -46', '#b98a48', 5) + C(16, -48, 5, HADA, 2.5) + C(30, -45, 5, HADA, 2.5)),     // ふえ
    hayashi('#e8a0ae', P('M0 -4 L-17 -24 Q0 -36 17 -24Z', '#fbe7a6', 3), true)                                                                      // うたい
  ];
  function ki(sakura) {
    var s = P('M-34 0 L-28 -22 H28 L34 0Z', '#fffaf3', 4) + L('M-20 -11 H20', '#d9605a', 4) + L('M0 -22 V-52', INK, 13) + L('M0 -22 V-52', '#a8754c', 8) +
      [[-24, -56, 22], [24, -56, 22], [-12, -80, 22], [14, -82, 22], [0, -60, 24]].map(function (p) { return C(p[0], p[1], p[2], sakura ? '#f8c9d4' : '#7fb56e', 4); }).join('') + C(0, -68, 24, sakura ? '#f8c9d4' : '#7fb56e', 0);
    [[-26, -58], [22, -52], [-8, -84], [18, -84], [0, -60]].forEach(function (p) {
      s += sakura ? at(p[0], p[1], K.ring(0, 0, 5, function () { return E(0, -5, 3.6, 5, '#ee92a8', 0); }) + C(0, 0, 2.5, '#fbe7a6', 0)) : C(p[0], p[1], 7, '#f3a23c', 2.5);
    });
    return s;
  }
  function tansu() { return R(-40, -78, 80, 72, 4, '#4a3532', 4) + L('M-40 -54 H40 M-40 -30 H40', '#e8c25a', 4) + L('M-8 -66 H8 M-8 -42 H8 M-8 -18 H8', '#e8c25a', 5) + L('M-34 -2 H34', INK, 7); }
  function guruma() {   // ごしょぐるま
    return L('M34 -34 H78', INK, 8) + P('M-38 -84 Q0 -108 38 -84 L44 -74 H-44Z', '#4a3532', 4) + R(-34, -74, 68, 44, 3, '#d9605a', 4) + R(-20, -66, 40, 26, 2, '#fbe7a6', 3) + L('M-20 -58 H20 M-20 -49 H20', '#b98a48', 2.5) +
      C(0, -24, 24, '#fbf0dc', 4) + K.ring(0, -24, 8, function () { return L('M0 -5 V-21', '#8a5f34', 4); }) + C(0, -24, 6, '#e8c25a', 3);
  }
  function bonbori() { return P('M-22 0 Q0 -14 22 0Z', '#4a3532', 3) + L('M0 -6 V-62', '#4a3532', 6) + P('M-18 -62 L-26 -108 H26 L18 -62Z', '#fdf4e0', 4) + R(-28, -113, 56, 8, 3, '#4a3532', 0) + R(-20, -65, 40, 7, 3, '#4a3532', 0) + at(0, -84, K.ring(0, 0, 5, function () { return E(0, -6, 4, 6, '#f2a5b6', 0); })); }

  function hina(g) {
    var Y = [146, 272, 398, 524];
    g.view(0, 6, 1000, 544);
    var s = R(-1500, -1500, 4000, 4000, 0, '#fbeee6', 0);
    for (var i = -4; i < 14; i++) s += at(i * 110, i % 2 ? 90 : 330, K.petal(0, 0, 2, i * 37));
    s += R(-1500, 528, 4000, 2000, 0, '#dcc9a4', 0) + L('M-1500 528 H2500', '#c2a878', 5);
    s += P('M180 146 V28 L340 16 L500 28 L660 16 L820 28 V146Z', '#f3d98a', 5) + L('M340 18 V146 M500 28 V146 M660 18 V146', '#cda64a', 4);
    Y.forEach(function (y, i) {
      var x0 = 52 - i * 13, w = 1000 - 2 * x0;
      s += R(x0, y - 16, w, i < 3 ? 126 : 40, 3, '#cf5049', 5) + R(x0 + 3, y - 13, w - 6, 22, 2, '#e2736a', 0) + L('M' + (x0 + 4) + ' ' + (y + 13) + ' H' + (x0 + w - 4), '#f3c94f', 4);
    });
    g.bg(s);
    var bon = [104, 896].map(function (x) { var e = g.add(bonbori()); g.put(e, x, Y[0]); return e; });
    var hana = g.add(P('M-14 0 L-18 -26 Q0 -34 18 -26 L14 0Z', '#8fb7da', 3.5) + L('M0 -28 V-66 M0 -36 L-18 -58 M0 -36 L18 -58', '#8a6242', 5) + [[0, -70], [-20, -60], [20, -60], [-9, -48], [10, -46]].map(function (p) { return at(p[0], p[1], K.ring(0, 0, 5, function () { return E(0, -6, 5, 6, '#f2a5b6', 1.5); }) + C(0, 0, 3, '#fbe7a6', 0)); }).join(''));
    g.put(hana, 500, Y[0]);

    // ならぶ じゅん。at：光る ところ、dir：目で 見る むき
    var STEP = [
      { t: 'おだいりさま', x: 285, y: 0, dir: 'left', d: [[285, odairi()]] },
      { t: 'おひなさま', x: 715, y: 0, dir: 'right', d: [[715, ohina()]] },
      { t: 'さんにん かんじょ', x: 190, y: 1, dir: 'left', d: [[190, KANJO[0]]] },
      { t: 'さんにん かんじょ', x: 500, y: 1, dir: 'center', d: [[500, KANJO[1]]], q: true },
      { t: 'さんにん かんじょ', x: 810, y: 1, dir: 'right', d: [[810, KANJO[2]]], q: true },
      { t: 'ごにん ばやし', x: 185, y: 2, dir: 'left', d: [[120, HAYASHI[0]], [250, HAYASHI[1]]] },
      { t: 'ごにん ばやし', x: 500, y: 2, dir: 'center', d: [[500, HAYASHI[2]]], q: true },
      { t: 'ごにん ばやし', x: 815, y: 2, dir: 'right', d: [[750, HAYASHI[3]], [880, HAYASHI[4]]], q: true },
      { t: 'たちばなの き', x: 150, y: 3, dir: 'left', d: [[150, ki(false)]] },
      { t: 'かざりの どうぐ', x: 500, y: 3, dir: 'center', d: [[430, tansu()], [550, guruma()]] },
      { t: 'さくらの き', x: 850, y: 3, dir: 'right', d: [[850, ki(true)]] }
    ];
    // これから ならぶ ところの しるし（うすい ざぶとん）
    var za = STEP.map(function (st) { return g.add(st.d.map(function (d) { return E(d[0], Y[st.y] - 4, 46, 8, '#fff3df', 0).replace('/>', ' opacity="0.55"/>'); }).join('')); });
    var ningyo = [], end = false;
    g.each(function (dt, t) {
      ningyo.forEach(function (n, i) {
        if (n.busy) return;
        g.put(n.e, n.x, n.y, Math.sin(t * (end ? 2.4 : 1.3) + i * 0.7) * (end ? 4 : 1) * n.k);
      });
    });
    function next(i) {
      if (i >= STEP.length) { owari(); return; }
      var st = STEP[i];
      g.aizu({ target: { x: st.x, y: Y[st.y] - 56, r: 74, dir: st.dir }, onFire: function () {
        za[i].remove();
        g.text(st.t, st.q ? null : undefined);
        st.d.forEach(function (d, j) {
          var n = { e: g.add(d[1]), x: d[0], y: Y[st.y], busy: true, k: st.y < 3 ? 1 : 0 };
          ningyo.push(n);
          n.e.setAttribute('opacity', 0);
          g.tween(1, function (p) {      // ふわっと おりて くる
            n.e.setAttribute('opacity', Math.min(1, p * 2).toFixed(2));
            g.put(n.e, n.x, n.y - 70 * (1 - ease(p)), Math.sin(p * Math.PI * 2) * 5);
          }, function () { n.busy = false; if (!j) g.oto('pon'); });
        });
        g.after(1.3, function () { next(i + 1); });
      } });
    }
    function owari() {
      g.text('ぼんぼりが つくよ', null);
      // ゆっくり 明るく（点滅しない）
      var hi = [104, 896].map(function (x) {
        var e = g.add('<circle r="100" fill="url(#tkGlow)"/>'); g.put(e, x, Y[0] - 84, 0, 1.25); e.setAttribute('opacity', 0);
        LYfirst(e, bon[0]);
        var f = g.add(P('M-17 -64 L-24 -105 H24 L17 -64Z', '#ffd873', 0)); g.put(f, x, Y[0]); f.setAttribute('opacity', 0);
        return [e, f];
      });
      g.tween(2, function (p) { hi.forEach(function (h) { h[0].setAttribute('opacity', p.toFixed(2)); h[1].setAttribute('opacity', (p * 0.75).toFixed(2)); }); }, function () {
        end = true;
        g.finish({ text: 'ひなだんの できあがり！' });
      });
    }
    function LYfirst(e, b) { b.parentNode.insertBefore(e, b); }
    g.text('ひなだんを かざろう', g.byHow({
      yubi: 'おすと、おひなさまが ならぶよ', koe: 'こえを だすと、おひなさまが ならぶよ', me: 'ひかって いる ところを みつめると、おひなさまが ならぶよ' }));
    next(0);
  }

  // =========================================================
  // 2. つくし にょきにょき（のばす）
  // =========================================================
  // つくし：ねもとが 0,0。h：たかさ（あたまの まんなかまで）、me：0 ねむい 〜 1 おきた
  function tsukushi(h, open) {
    var s = '', W = 13;
    s += P('M' + -W + ' 14 V' + (-h + 20).toFixed(1) + ' H' + W + ' V14Z', '#ecd3a4', 4.5) + L('M-5 8 V' + (-h + 34).toFixed(1), '#f8e8c8', 5);
    for (var y = 62; y < h - 52; y += 74) s += at(0, -y, P('M-15 8 L-22 -14 L-11 -5 L-5 -19 L0 -6 L6 -19 L11 -5 L22 -14 L15 8Z', '#a87850', 3.5));
    s += at(0, -h, P('M-32 18 Q-40 -34 0 -56 Q40 -34 32 18 Q0 34 -32 18Z', '#d3a26c', 5) + L('M-26 -16 L-14 -28 M-6 -40 L6 -40 M14 -28 L26 -16 M-31 0 L-26 -5 M31 0 L26 -5', '#b07e4b', 4) +
      (open ? K.face(0, -2, 2) : L('M-20 -4 Q-14 3 -8 -4 M8 -4 Q14 3 20 -4', INK, 4) + E(-22, 8, 6, 4, '#f29aa3', 0) + E(22, 8, 6, 4, '#f29aa3', 0) + L('M-3 10 Q0 13 3 10', INK, 3)));
    return s;
  }
  function tanpopo(x, y, k) { return at(x, y, K.leaf(0, 0, 34, 8, -62, '#7cbf63') + K.leaf(0, 0, 34, 8, 62, '#7cbf63') + L('M0 0 V-34', '#6fae58', 6) + K.ring(0, -40, 10, function () { return E(0, -11, 5, 9, '#f9d34a', 2); }) + C(0, -40, 7, '#f3b43c', 0), k); }
  function nohara() {
    var s = R(-1500, -1500, 4000, 2200, 0, '#d9eef8', 0) + at(190, 100, K.cloud(0, 0, 1.6)) + at(800, 76, K.cloud(0, 0, 1.3)) +
      P('M-1500 400 Q-700 300 0 384 T1100 360 T2500 390 V2000 H-1500Z', '#cfe6b0', 0) + P('M-1500 470 Q-600 440 200 470 T1500 462 T2500 470 V2000 H-1500Z', '#b4d98f', 0);
    [[370, 448, 0.7], [640, 440, 0.7], [40, 450, 0.7], [955, 446, 0.7], [330, 548, 1.1], [660, 556, 1.1], [30, 560, 1], [960, 556, 1.1]].forEach(function (p) { s += tanpopo(p[0], p[1], p[2]); });
    for (var i = -12; i < 24; i++) s += at(i * 76 + 20, 490 + (i * 37 % 60 + 60) % 60, K.leaf(-4, 0, 22, 6, -18, '#8fcb6a') + K.leaf(4, 0, 22, 6, 18, '#9dd47a'));
    return s;
  }
  // ちょう：まんなかが 0,0。はねは 2つの まとまり（はばたかせる）
  function hane(c1, c2) { return P('M4 -6 Q34 -58 66 -44 Q80 -14 6 4Z', c1, 4.5) + P('M5 4 Q54 6 48 34 Q30 52 4 14Z', c2, 4.5) + C(46, -28, 8, '#fffaf0', 0) + C(30, 24, 5, '#fffaf0', 0); }
  function mkCho(g, c1, c2, awake) {
    var e = g.add('<g></g><g></g><g></g>');
    e.childNodes[0].innerHTML = e.childNodes[1].innerHTML = hane(c1, c2);
    e.childNodes[2].innerHTML = L('M-5 -40 Q-10 -58 -20 -60 M5 -40 Q10 -58 20 -60', INK, 4) + C(-21, -60, 4, INK, 0) + C(21, -60, 4, INK, 0) + E(0, 10, 9, 26, '#f6d9a8', 4) + C(0, -26, 19, '#fbe7c4', 4) + '<g></g>';
    var o = { e: e, kao: e.childNodes[2].lastChild, wing: function (k) { g.put(e.childNodes[0], 0, 0, 0, -k, 1); g.put(e.childNodes[1], 0, 0, 0, k, 1); },
      face: function (a) { o.kao.innerHTML = a ? K.face(0, -27, 1.4) : L('M-13 -27 Q-9 -22 -5 -27 M5 -27 Q9 -22 13 -27', INK, 3) + E(-13, -19, 4, 3, '#f29aa3', 0) + E(13, -19, 4, 3, '#f29aa3', 0); } };
    o.face(awake); o.wing(1);
    return o;
  }
  function nyokinyoki(g) {
    var GY = 520;
    // ひだり・まんなか・みぎに 分かれて はえる（目で 見分けやすい ように 大きく はなす）
    var XS = [130, 500, 870, 250, 750], DIR = ['left', 'center', 'right', 'left', 'right'];
    g.view(0, 20, 1000, 550);
    g.bg(nohara());
    var ts = XS.map(function (x, i) {
      return { x: x, h: 34, to: 180 + Math.random() * 155, e: g.add(''), open: false, last: '', k: 0, i: i, on: false };
    });
    // うしろの 2本は すこし おくに
    [3, 4].forEach(function (i) { ts[i].e.parentNode.insertBefore(ts[i].e, ts[0].e); });
    g.add(XS.map(function (x, i) { return at(x, GY + (i > 2 ? -26 : 0), P('M-46 16 Q-34 -8 0 -6 Q34 -8 46 16 Q0 26 -46 16Z', '#b98d62', 4) + K.leaf(-34, 14, 24, 7, -30, '#8fcb6a') + K.leaf(34, 14, 24, 7, 30, '#8fcb6a')); }).join(''));
    var end = false;
    g.each(function (dt, t) {
      ts.forEach(function (o) {
        var h = o.h, key = h.toFixed(0) + o.open;
        if (key !== o.last) { o.last = key; o.e.innerHTML = tsukushi(h, o.open); }
        o.k = Math.max(0, o.k - dt);
        g.put(o.e, o.x, GY + (o.i > 2 ? -26 : 0), Math.sin(t * (end ? 2.6 : 1.5) + o.i) * (o.open ? (end ? 6 : 3) : 1.2) + (o.on ? Math.sin(t * 7) * 1.5 : 0), 1, 1 + Math.sin(o.k * 14) * 0.05 * o.k);
      });
    });
    function sodateru(i) {
      if (i >= ts.length) { chou(); return; }
      var o = ts[i], h0 = o.h;
      if (i) g.text((i + 1) + 'ほんめ', null);
      g.nobasu({
        target: { x: o.x, get y() { return GY + (i > 2 ? -26 : 0) - o.h; }, r: 74, dir: DIR[i] }, need: TSUKUSHI_SEC,
        onMove: function (p, a) { o.on = a; o.h += (lerp(h0, o.to, p) - o.h) * 0.18; },
        onDone: function () {
          var h1 = o.h; o.on = false;
          g.tween(0.4, function (p) { o.h = lerp(h1, o.to, p); }, function () { o.open = true; o.k = 1; g.oto('pyon'); g.text(i === 4 ? '5ほん そだったよ！' : 'にょきっ！', i === 4 ? undefined : null); g.after(i === 4 ? 1.4 : 0.8, function () { sodateru(i + 1); }); });
        }
      });
    }
    function chou() {
      // ちょうが 3びき ひらひら やって くる
      var cs = [['#f8dc7a', '#f3b86a', 1], ['#bfe0f3', '#8fbfe0', 0], ['#f7bccb', '#ee92a8', 2]].map(function (c, i) {
        var o = mkCho(g, c[0], c[1], true), tk = ts[c[2]];
        g.put(o.e, -300, 0);
        return { o: o, x: tk.x, y: GY - tk.to - 118, i: i, p: 0 };
      });
      end = true;
      g.each(function (dt, t) {
        cs.forEach(function (c) {
          c.p = Math.min(1, c.p + dt / (2.6 + c.i * 0.5));
          var q = ease(c.p), sx = c.x < 500 ? -160 : 1160;
          c.o.wing(0.68 + Math.sin(t * 6 + c.i) * 0.32);
          g.put(c.o.e, lerp(sx, c.x, q) + Math.sin(t * 1.1 + c.i * 2) * 26, Math.max(112, lerp(100, c.y, q)) + Math.sin(t * 2 + c.i) * 14, Math.sin(t * 1.3 + c.i) * 8, 0.9);
        });
      });
      g.after(2.8, function () { g.finish({ text: 'ちょうちょが あそびに きたよ！' }); });
    }
    g.text('つくしを のばそう', g.byHow({
      yubi: 'おして いると、つくしが のびるよ', koe: 'こえを だすと、つくしが のびるよ', me: 'つくしを みて いると、のびるよ' }));
    sodateru(0);
  }

  // =========================================================
  // 3. はるを おこそう（えらぶ・のばす）
  // =========================================================
  // どれも あしもとが 0,0。ne：ねて いる ところ、oki：おきた ところ
  function nemuri(x, y, k) { return at(x, y, L('M-22 0 Q-15 8 -8 0 M8 0 Q15 8 22 0', INK, 4.5) + E(-27, 12, 8, 5, '#f29aa3', 0) + E(27, 12, 8, 5, '#f29aa3', 0) + L('M-4 14 Q0 18 4 14', INK, 3.5), k); }
  var KAERU = {
    name: 'かえるさん',
    ne: E(0, -40, 74, 44, '#8fcb6a', 5) + pair(C(32, -78, 20, '#8fcb6a', 5)) + E(0, -66, 50, 20, '#8fcb6a', 0) + nemuri(0, -56, 1.35) +
      P('M-92 2 Q-84 -44 -10 -36 Q58 -34 96 2 Q0 20 -92 2Z', '#c99a5e', 5) + L('M-84 0 Q0 -22 88 0 M-38 -14 L-30 -30 M6 -15 L16 -30 M46 -10 L58 -20', '#a87840', 4),
    oki: pair(P('M30 -34 Q78 -40 80 -8 Q76 4 46 0Z', '#8fcb6a', 5) + E(52, 0, 26, 9, '#8fcb6a', 4.5) + L('M44 -60 L78 -100', INK, 19) + L('M44 -60 L78 -100', '#8fcb6a', 12)) + E(0, -52, 58, 50, '#8fcb6a', 5) + E(0, -34, 38, 28, '#f3f3cf', 0) +
      pair(C(32, -104, 22, '#8fcb6a', 5) + C(32, -104, 12, '#ffffff', 3) + C(31, -103, 7, INK, 0) + E(40, -70, 9, 6, '#f29aa3', 0)) + P('M-26 -74 Q0 -64 26 -74 Q20 -48 0 -48 Q-20 -48 -26 -74Z', '#d9534c', 4.5)
  };
  var KUMA = {
    name: 'くまさん',
    ne: E(26, -48, 92, 50, '#b98a5e', 5) + C(112, -48, 13, '#b98a5e', 5) + pair(C(30, -88, 16, '#b98a5e', 5) + C(30, -88, 7, '#e7c49a', 0)).replace(/^/, '<g transform="translate(-52 0)">') + '</g>' + E(-52, -50, 54, 44, '#b98a5e', 5) + E(-52, -32, 24, 17, '#f4e3c8', 0) + E(-52, -40, 8, 6, INK, 0) +
      at(-52, -54, L('M-32 0 Q-24 9 -16 0 M16 0 Q24 9 32 0', INK, 5) + E(-38, 13, 9, 6, '#f29aa3', 0) + E(38, 13, 9, 6, '#f29aa3', 0)) + L('M-56 -28 Q-52 -24 -48 -28', INK, 3.5) + E(-88, -6, 26, 12, '#b98a5e', 5) + E(-18, -5, 26, 12, '#b98a5e', 5),
    oki: pair(L('M44 -66 L80 -112', INK, 29) + L('M44 -66 L80 -112', '#b98a5e', 21)) + E(0, -44, 56, 46, '#b98a5e', 5) + E(0, -38, 34, 32, '#f4e3c8', 0) + pair(E(38, -6, 24, 15, '#b98a5e', 5) + E(42, -6, 10, 7, '#e7c49a', 0) + C(36, -154, 17, '#b98a5e', 5) + C(36, -154, 8, '#e7c49a', 0)) +
      E(0, -114, 56, 48, '#b98a5e', 5) + pair(C(22, -122, 6, INK, 0) + E(40, -106, 9, 6, '#f29aa3', 0)) + E(0, -98, 25, 18, '#f4e3c8', 0) + E(0, -107, 8, 6, INK, 0) + P('M-12 -98 Q0 -92 12 -98 Q10 -82 0 -82 Q-10 -82 -12 -98Z', '#d9534c', 3.5)
  };
  var TSUBOMI = L('M0 0 V-44', INK, 12) + L('M0 0 V-44', '#7cbf63', 7) + K.leaf(0, -2, 60, 14, -56, '#8fcb6a') + K.leaf(0, -2, 60, 14, 56, '#8fcb6a');
  var CHOU = { name: 'ちょうちょさん' };

  function okosou(g) {
    var GY = 500;
    g.view(0, 20, 1000, 540);
    // ふゆの けしき。はるの 色を 3まい かさねて、おきる たびに 1まいずつ 出す
    var OKA = 'M-1500 330 Q-700 230 40 306 T1060 286 T2500 320 V2000 H-1500Z', JI = 'M-1500 400 Q-500 372 300 402 T1700 392 T2500 400 V2000 H-1500Z';
    function edaKi(x, y, k) { return at(x, y, L('M0 0 V-120 M0 -70 L-44 -128 M0 -84 L46 -140 M0 -112 L-14 -170', INK, 21) + L('M0 0 V-120 M0 -70 L-44 -128 M0 -84 L46 -140 M0 -112 L-14 -170', '#a68a78', 14), k); }
    function sakuraKi(x, y, k) { return at(x, y, [[-52, -134, 38], [50, -146, 40], [-12, -182, 44], [4, -132, 42]].map(function (p) { return C(p[0], p[1], p[2], '#f8c9d4', 5); }).join('') + C(0, -148, 46, '#f8c9d4', 0) + [[-60, -130], [-30, -168], [6, -192], [54, -152], [14, -132], [-14, -140], [34, -170]].map(function (p) { return at(p[0], p[1], K.ring(0, 0, 5, function () { return E(0, -7, 5, 7, '#ee9fb2', 0); }) + C(0, 0, 3.5, '#fff2c4', 0)); }).join(''), k); }
    g.bg(R(-1500, -1500, 4000, 2600, 0, '#dfe3e6', 0) + P(OKA, '#d5d2c8', 0) + P(JI, '#cbc3b2', 0) + edaKi(80, 350, 0.95) + edaKi(925, 346, 1));
    function sp(s) { var e = layer(g); e.innerHTML = s; e.setAttribute('opacity', 0); return { e: e, p: 0, to: 0 }; }
    var kusa = '';
    for (var i = -12; i < 24; i++) kusa += at(i * 72 + 14, 430 + ((i * 47) % 120 + 120) % 120, K.leaf(-4, 0, 22, 6, -18, '#8fcb6a') + K.leaf(4, 0, 22, 6, 18, '#9dd47a'));
    var haru = [
      sp(R(-1500, -1500, 4000, 1880, 0, '#cfeaf8', 0) + K.sun(500, 92, 40) + at(240, 100, K.cloud(0, 0, 1.4)) + at(760, 84, K.cloud(0, 0, 1.2)) + P(OKA, '#c5e2a4', 0) + P(JI, '#cbc3b2', 0) + edaKi(80, 350, 0.95) + edaKi(925, 346, 1)),
      sp(P(JI, '#aad684', 0) + kusa + edaKi(80, 350, 0.95) + edaKi(925, 346, 1)),
      sp(sakuraKi(80, 350, 0.95) + sakuraKi(925, 346, 1) + [[300, 440, 0.8], [700, 436, 0.8], [370, 548, 1], [640, 552, 1], [30, 540, 1], [970, 536, 1]].map(function (p) { return tanpopo(p[0], p[1], p[2]); }).join(''))
    ];
    var XS = [180, 500, 820];
    var who = [KAERU, KUMA, CHOU].map(function (d, i) {
      var o = { d: d, i: i, x: XS[i], y: GY, s: 1, awake: false, act: false, busy: false, hop: 0, sh: g.add(kage(0, 0, 84, 12)), e: g.add('') };
      if (d === CHOU) {
        o.e.innerHTML = '<g>' + TSUBOMI + '</g><g></g>';
        o.hana = o.e.firstChild;
        o.cho = mkCho(g, '#f7c46a', '#ee9a7a', false);
        o.e.lastChild.appendChild(o.cho.e);
        o.k = 0.3; o.h = 0;
      } else o.e.innerHTML = d.ne;
      // すう すう（ねいきの しるし）
      o.z = g.add('<g></g><g></g>');
      [0, 1].forEach(function (j) { o.z.childNodes[j].innerHTML = L('M-9 -9 H9 L-9 9 H9', '#8d9bb0', 5); });
      return o;
    });
    var end = false;
    g.each(function (dt, t) {
      haru.forEach(function (h) { h.p += (h.to - h.p) * Math.min(1, dt * 2); h.e.setAttribute('opacity', h.p.toFixed(3)); });
      who.forEach(function (o) {
        var y = o.y - o.hop - (o.awake && !o.busy ? Math.abs(Math.sin(t * (end ? 3 : 2) + o.i)) * (end ? 34 : 8) : 0);
        var b = o.awake ? 0 : Math.sin(t * 1.5 + o.i) * 0.02;
        var up = o.cho ? o.y - y : 0;      // ちょうは 草を のこして、からだだけ とぶ
        g.put(o.e, o.x, y + up, o.act ? Math.sin(t * 8) * 2.5 : o.awake && !o.cho ? Math.sin(t * 1.8 + o.i) * 3 : 0, o.s * (1 - b * 0.4), o.s * (1 + b));
        g.put(o.sh, o.x, o.y + 2, 0, o.s);
        if (o.cho) {
          var kTo = o.awake ? 0.7 + Math.sin(t * 6) * 0.3 : 0.3 + (o.act ? Math.sin(t * 8) * 0.06 : 0);
          o.k += (kTo - o.k) * Math.min(1, dt * 8);
          o.cho.wing(o.k);
          g.put(o.cho.e, 0, -78 - o.h - up / o.s + (o.awake ? Math.sin(t * 2.1) * 8 : 0), 0, 1.25);
        }
        [0, 1].forEach(function (j) {
          var q = ((t * 0.32 + j * 0.5 + o.i * 0.3) % 1), z = o.z.childNodes[j];
          z.setAttribute('opacity', o.awake || o.busy ? 0 : (Math.sin(q * Math.PI) * 0.9).toFixed(2));
          g.put(z, o.x + o.s * (52 + q * 26 + Math.sin(q * 5) * 6), o.y - o.s * (128 + q * 56), 0, o.s * (0.8 + q * 0.6));
        });
      });
    });
    function round(n) {
      var ne = who.filter(function (o) { return !o.awake; });
      if (!ne.length) { owari(); return; }
      if (ne.length === 1) { okosu(n, ne[0], 'center', 'さいごは ' + ne[0].d.name); return; }
      g.text(n ? 'つぎは だれを おこす？' : 'だれを おこす？');
      g.erabu({ items: ne.map(function (o) { return { x: o.x, y: GY - 66, r: 112 }; }), onPick: function (i) {
        g.oto('kimaru');
        okosu(n, ne[i], ne.length === 3 ? ['left', 'center', 'right'][i] : ['left', 'right'][i], ne[i].d.name);
      } });
    }
    function okosu(n, o, dir, name) {
      g.text(name + 'を おこそう', n ? undefined : g.byHow({ yubi: name + 'を おして いると、めを さますよ', koe: 'こえを だすと、' + name + 'が めを さますよ', me: name + 'を みて いると、めを さますよ' }));
      g.nobasu({
        target: { x: o.x, y: GY - 66, r: 112, dir: dir }, need: OKOSU_SEC,
        onMove: function (p, a) { o.act = a; haru[n].to = p * 0.5; },
        onDone: function () {
          o.act = false; o.awake = true; o.busy = true;
          haru[n].to = 1;
          if (o.cho) { o.cho.face(true); g.tween(0.8, function (p) { o.h = 46 * ease(p); }); }
          else o.e.innerHTML = o.d.oki;
          g.oto('pyon');
          g.text(o.d.name + '、おはよう！');
          g.tween(0.8, function (p) { o.hop = Math.sin(p * Math.PI) * 60; }, function () { o.hop = 0; o.busy = false; g.after(1.4, function () { narabu(n, o); }); });
        }
      });
    }
    // おきた 子は うしろの おかへ。ねて いる 子は 目で 見分けやすい ように 大きく はなれる
    function narabu(n, o) {
      var ne = who.filter(function (w) { return !w.awake; });
      if (!ne.length) { owari(); return; }
      var to = ne.length === 2 ? [215, 785] : [500], from = who.map(function (w) { return [w.x, w.y, w.s]; });
      var ok = who.filter(function (w) { return w.awake; });
      [o.sh, o.e].reverse().forEach(function (e) { var f = who[0].sh.parentNode.firstChild; e.parentNode.insertBefore(e, f); });
      o.busy = true;
      g.tween(1.5, function (p) {
        var q = ease(p);
        ne.forEach(function (w, i) { w.x = lerp(from[w.i][0], to[i], q); });
        ok.forEach(function (w, i) {
          var tx = ok.length === 1 ? 500 : [250, 750][i];
          w.x = lerp(from[w.i][0], tx, q); w.y = lerp(from[w.i][1], 340, q); w.s = lerp(from[w.i][2], 0.72, q);
          if (w === o) w.hop = Math.abs(Math.sin(p * Math.PI * 3)) * 26;
        });
      }, function () { o.hop = 0; o.busy = false; round(n + 1); });
    }
    function owari() {
      var from = who.map(function (w) { return [w.x, w.y, w.s]; });
      g.text('みんな おきたね', null);
      g.tween(1.6, function (p) {
        var q = ease(p);
        who.forEach(function (w, i) { w.x = lerp(from[i][0], [200, 500, 800][i], q); w.y = lerp(from[i][1], GY + 14, q); w.s = lerp(from[i][2], 1.25, q); });
      }, function () { end = true; g.finish({ text: 'みんな おきたよ！ はるが きたね' }); });
    }
    round(0);
  }

  window.Tsuki.add(3, {
    hinadan: { start: hina },
    tsukushi: { start: nyokinyoki },
    haruokoshi: { start: okosou }
  });
})();
