// まいつきの あそび：10がつ（おばけやしきの まど・かぼちゃ ランタン・トリック オア トリート）
// 絵は すべて オリジナル（部品は ../kisetsu/e-kit.js の KE と buhin.js）
// こわい 顔・大きな 音・きゅうな とびだしは 使わない。明かりも ゆっくり つける
(function () {
  'use strict';
  var K = window.KE, B = window.TsukiBuhin;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK, at = B.at, pair = B.pair;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var MADO_KAI = 6;         // おばけやしきで まどを えらぶ 回数（8まで）
  var AKARI = 1.1;          // まどの 明かりが つく 長さ（びょう。みじかく しない）
  var DERU = 1.6;           // なかまが まどから 出て くる 長さ（びょう。みじかく しない）
  var KABOCHA_KAZU = 2;     // つくる ランタンの 数（2まで）
  var IE_KAZU = 5;          // まわる いえの 数（5まで）

  function ease(p) { return p * p * (3 - 2 * p); }
  function out(p) { return 1 - Math.pow(1 - p, 3); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sora(a, b) { var s = ''; for (var i = 0; i < 20; i++) s += R(-1500, i ? -300 + i * 42 : -1500, 4000, 2600, 0, K.mix(a, b, i / 19), 0); return s; }
  function hoshi(n) { var s = ''; for (var i = 0; i < n; i++) s += C(-900 + (i * 397) % 2800, -700 + (i * 263) % 980, 2 + i % 3, '#f3e6f5', 0); return s; }
  function tsuki(r) { return C(0, 0, r, '#f9e08c', 5) + [[-0.4, -0.3, 0.16], [0.44, 0.12, 0.12], [0.1, 0.5, 0.13]].map(function (q) { return E(q[0] * r, q[1] * r, q[2] * r, q[2] * r * 0.8, '#f1cf6c', 0); }).join(''); }
  function starD(r) { var a = []; for (var i = 0; i < 10; i++) { var q = i % 2 ? r * 0.5 : r, k = Math.PI * i / 5 - Math.PI / 2; a.push((Math.cos(k) * q).toFixed(1) + ' ' + (Math.sin(k) * q).toFixed(1)); } return 'M' + a.join(' L') + 'Z'; }
  function heartD(k) { return 'M0 ' + 20 * k + ' Q' + -34 * k + ' ' + -4 * k + ' ' + -19 * k + ' ' + -20 * k + ' Q' + -5 * k + ' ' + -28 * k + ' 0 ' + -11 * k + ' Q' + 5 * k + ' ' + -28 * k + ' ' + 19 * k + ' ' + -20 * k + ' Q' + 34 * k + ' ' + -4 * k + ' 0 ' + 20 * k + 'Z'; }
  // かぼちゃ（まんなかが 0,0。はば 2r）
  function kabocha(r, c) {
    var q = r / 100; c = c || '#f3a04c';
    return G('scale(' + q + ')', P('M-8 -74 Q-12 -104 16 -112 L26 -98 Q12 -92 14 -72Z', '#7fae5c', 5 / q > 9 ? 9 : 5 / q) + pair(E(62, 6, 44, 70, K.dk(c, 0.1), 5 / q > 9 ? 9 : 5 / q)) + pair(E(32, 4, 44, 78, c, 5 / q > 9 ? 9 : 5 / q)) + E(0, 4, 38, 80, K.mix(c, '#ffffff', 0.12), 5 / q > 9 ? 9 : 5 / q));
  }
  function boushi(c) { return P('M-46 0 Q-24 -12 -20 -20 L4 -78 Q10 -88 22 -76 L18 -62 L22 -20 Q28 -10 46 0 Q0 16 -46 0Z', c, 5) + P('M-21 -18 Q0 -10 22 -18 L24 -6 Q0 4 -26 -6Z', '#f3a04c', 0); }

  // =========================================================
  // 1. おばけやしきの まど（えらぶ）
  // =========================================================
  // あしもと（まどの さん）が 0,0。高さ 170 くらい
  function obake(c, h) { return P('M-62 20 V-74 Q-60 -148 0 -150 Q60 -148 62 -74 V20Z', c, 5) + pair(E(66, -62, 16, 24, c, 5, -28)) + pair(E(20, -92, 8.5, 12, INK, 0) + C(17, -97, 3.4, '#ffffff', 0) + E(40, -72, 10, 7, '#f29aa3', 0)) + P('M-12 -70 Q0 -64 12 -70 Q10 -50 0 -50 Q-10 -50 -12 -70Z', '#e98a8a', 4) + (h || ''); }
  var DERU_KO = [
    { n: 'おばけさん', s: obake('#fffdf7') },
    { n: 'くろねこさん', s: L('M44 -10 Q88 -30 78 -84', INK, 21) + L('M44 -10 Q88 -30 78 -84', '#6b6478', 12) + P('M-44 20 Q-50 -56 0 -58 Q50 -56 44 20Z', '#6b6478', 5) + pair(P('M16 -138 L48 -168 L56 -112Z', '#6b6478', 5) + P('M28 -138 L44 -152 L48 -126Z', '#f2b3c0', 0)) + E(0, -98, 62, 52, '#6b6478', 5) + pair(C(24, -104, 13, '#fbe9a0', 0) + E(23, -103, 5.5, 9, INK, 0) + E(42, -84, 9, 6, '#f2a0b0', 0) + L('M52 -92 L78 -98 M52 -84 L78 -82', '#e6e0ee', 3.5)) + P('M-7 -88 H7 L0 -80Z', '#f2a0b0', 0) + L('M-14 -74 Q-7 -66 0 -76 Q7 -66 14 -74', '#fffdf7', 4) + P('M0 -40 L-24 -54 L-24 -26Z M0 -40 L24 -54 L24 -26Z', '#f3a04c', 4) + C(0, -40, 7, '#f3a04c', 4) },
    { n: 'こうもりさん', s: pair(P('M30 -80 Q70 -132 108 -112 Q100 -92 106 -66 Q90 -72 80 -52 Q66 -62 36 -44Z', '#a48ccb', 5)) + pair(P('M14 -120 L36 -160 L48 -106Z', '#8d73b8', 5)) + E(0, -72, 50, 58, '#8d73b8', 5) + E(0, -50, 30, 30, '#cbb8e6', 0) + pair(C(19, -88, 11, '#ffffff', 0) + C(18, -87, 6, INK, 0) + E(34, -72, 8, 5.5, '#f2a0b0', 0)) + P('M-11 -70 Q0 -65 11 -70 Q9 -55 0 -55 Q-9 -55 -11 -70Z', '#d9606a', 3.5) },
    { n: 'かぼちゃさん', s: at(0, -66, kabocha(86)) + at(0, -62, K.face(0, 0, 3.6)) },
    { n: 'ももいろ おばけさん', s: obake('#fbd3df', at(0, -146, P('M0 0 L-28 -16 V16Z M0 0 L28 -16 V16Z', '#ee7f98', 4) + C(0, 0, 7, '#ee7f98', 4))) },
    { n: 'まほうつかいの ねずみさん', s: P('M-40 20 Q-46 -54 0 -56 Q46 -54 40 20Z', '#7f73b5', 5) + pair(C(46, -112, 25, '#cfc8d4', 5) + C(46, -112, 13, '#f6c6d0', 0)) + E(0, -84, 52, 44, '#cfc8d4', 5) + K.face(0, -84, 2.6) + at(0, -118, boushi('#7f73b5'), 1) },
    { n: 'みずいろ おばけさん', s: obake('#cfe8f8', at(0, -142, boushi('#5f86b8'), 0.9)) },
    { n: 'しろねこさん', s: P('M-44 20 Q-50 -56 0 -58 Q50 -56 44 20Z', '#fffdf7', 5) + pair(P('M16 -138 L48 -168 L56 -112Z', '#fffdf7', 5) + P('M28 -138 L44 -152 L48 -126Z', '#f2b3c0', 0)) + E(0, -98, 62, 52, '#fffdf7', 5) + P('M-62 -98 Q-60 -146 -10 -149 Q-16 -110 -62 -98Z', '#f3b86a', 0) + E(0, -98, 62, 52, 'none', 5) + K.face(0, -96, 3) + pair(L('M52 -92 L78 -98 M52 -84 L78 -82', INK, 3)) }
  ];
  function yashiki(g) {
    var bgE = document.getElementById('lyBg'), XS = [185, 500, 815], WY = 372, WW = 172, WH = 208;
    g.view(0, 10, 1000, 560);
    g.bg(sora('#4d4a80', '#c48fb4') + hoshi(34) + at(846, 37, tsuki(21)));
    // まどの 中（くらい → 明るい）
    var mado = XS.map(function (x) {
      g.add(R(x - WW / 2 - 8, WY - WH - 8, WW + 16, WH + 16, 0, '#4a4468', 0), null, bgE);
      var a = g.add(R(x - WW / 2 - 8, WY - WH - 8, WW + 16, WH + 16, 0, '#fbe3a0', 0), null, bgE), k = g.add('', null, bgE);
      a.setAttribute('opacity', 0);
      return { x: x, akari: a, naka: k, v: 0, to: 0, ko: null };
    });
    // かべ（まどの ところは あいて いる）
    var kabe = 'M-60 132 H1060 V520 H-60Z' + XS.map(function (x) { return ' M' + (x - WW / 2) + ' ' + WY + ' V' + (WY - WH + 70) + ' Q' + (x - WW / 2) + ' ' + (WY - WH) + ' ' + x + ' ' + (WY - WH) + ' Q' + (x + WW / 2) + ' ' + (WY - WH) + ' ' + (x + WW / 2) + ' ' + (WY - WH + 70) + ' V' + WY + 'Z'; }).join('');
    var s = P(kabe, '#9a87b8', 5).replace('<path', '<path fill-rule="evenodd"');
    s += [[340, 190], [660, 190], [342, 330], [658, 330], [20, 220], [980, 220], [24, 430], [976, 430], [420, 436], [580, 436]].map(function (q) { return L('M' + (q[0] - 20) + ' ' + q[1] + ' h26 M' + (q[0] - 6) + ' ' + (q[1] + 14) + ' h26', '#857299', 5); }).join('');
    s += P('M-110 140 L10 62 H990 L1110 140Z', '#6f5f92', 5) + L('M-50 112 H1050 M-8 86 H1008', '#85749f', 5) + pair(P('M60 0 L110 0 L85 -52Z', '#6f5f92', 5)).replace(/^/, '<g transform="translate(500 64)">') + '</g>';
    s += XS.map(function (x) { return P('M' + (x - WW / 2) + ' ' + WY + ' V' + (WY - WH + 70) + ' Q' + (x - WW / 2) + ' ' + (WY - WH) + ' ' + x + ' ' + (WY - WH) + ' Q' + (x + WW / 2) + ' ' + (WY - WH) + ' ' + (x + WW / 2) + ' ' + (WY - WH + 70) + ' V' + WY + 'Z', 'none', 0) + L('M' + (x - WW / 2) + ' ' + WY + ' V' + (WY - WH + 70) + ' Q' + (x - WW / 2) + ' ' + (WY - WH) + ' ' + x + ' ' + (WY - WH) + ' Q' + (x + WW / 2) + ' ' + (WY - WH) + ' ' + (x + WW / 2) + ' ' + (WY - WH + 70) + ' V' + WY, INK, 21) + L('M' + (x - WW / 2) + ' ' + WY + ' V' + (WY - WH + 70) + ' Q' + (x - WW / 2) + ' ' + (WY - WH) + ' ' + x + ' ' + (WY - WH) + ' Q' + (x + WW / 2) + ' ' + (WY - WH) + ' ' + (x + WW / 2) + ' ' + (WY - WH + 70) + ' V' + WY, '#e7d3b0', 12) + R(x - WW / 2 - 24, WY - 6, WW + 48, 26, 6, '#e7d3b0', 5); }).join('');
    s += P('M-1500 466 Q-500 450 300 468 T1700 462 T2500 466 V2400 H-1500Z', '#6d9a72', 0);
    for (var i = -10; i < 22; i++) s += at(i * 84 + 20, 540 + ((i * 37) % 40 + 40) % 40, K.leaf(-4, 0, 22, 6, -18, '#5c8763') + K.leaf(4, 0, 22, 6, 18, '#7fab80'));
    s += [[70, 500, 48], [342, 508, 40], [658, 508, 40], [930, 500, 48]].map(function (q, i) { return at(q[0], q[1], kabocha(q[2], i % 2 ? '#f0b05a' : '#f3a04c') + at(0, 2, K.face(0, 0, q[2] / 24))); }).join('');
    g.add(s, null, bgE);
    var end = false, jun = shuffle(DERU_KO.slice(1)); jun.splice(Math.floor(Math.random() * 2), 0, DERU_KO[0]);
    g.each(function (dt, t) {
      mado.forEach(function (m, i) {
        m.v += Math.max(-dt / AKARI, Math.min(dt / AKARI, m.to - m.v));
        m.akari.setAttribute('opacity', ease(m.v).toFixed(3));
        if (m.ko) g.put(m.ko.e, m.x + Math.sin(t * 1.3 + i) * 5, WY + 4 + (1 - m.ko.p) * 240 - (end ? Math.abs(Math.sin(t * 2.4 + i)) * 14 : 0), Math.sin(t * 1.7 + i * 2) * (end ? 5 : 3), 0.95);
      });
    });
    function heru(m, fn) {      // いまの なかまは ゆっくり もどって、明かりも ゆっくり きえる
      if (!m.ko) { fn(); return; }
      var k = m.ko;
      m.to = 0;
      g.tween(1, function (p) { k.p = 1 - ease(p); }, function () { k.e.remove(); m.ko = null; fn(); });
    }
    function round(n) {
      if (n >= MADO_KAI) { owari(); return; }
      g.text(n ? 'つぎは どの まど？' : 'どの まどに する？', n ? undefined : 'まどを えらぶと、あかりが つくよ。だれが いるかな？');
      g.erabu({ items: XS.map(function (x) { return { x: x, y: WY - 100, r: 132 }; }), onPick: function (i) {
        var m = mado[i];
        g.oto('kimaru');
        g.text('だれかな？', null);
        heru(m, function () {
          m.to = 1;
          g.after(AKARI, function () {
            var d = jun[n % jun.length];
            m.ko = { p: 0, e: g.add(d.s, null, m.naka) };
            var ko = m.ko;
            g.tween(DERU, function (p) { ko.p = ease(p); }, function () {
              g.oto('pon');
              g.text('ばあ！ ' + d.n);
              g.after(2.3, function () { round(n + 1); });
            });
          });
        });
      } });
    }
    function owari() {
      // あいて いる まどにも だれか くる
      var nx = MADO_KAI;
      mado.forEach(function (m) { if (m.ko) return; m.to = 1; m.ko = { p: 0, e: g.add(jun[nx++ % jun.length].s, null, m.naka) }; var ko = m.ko; g.tween(DERU + 0.6, function (p) { ko.p = ease(p); }); });
      g.text('みんな なかよし', null);
      g.after(2.4, function () { end = true; g.finish({ text: 'おばけさん、また あそぼうね！' }); });
    }
    round(0);
  }

  // =========================================================
  // 2. かぼちゃ ランタン（えらぶ）
  // =========================================================
  // どれも f(c)：c の 色で ぬった 形（まんなかが 0,0）
  function futatsu(s) { return at(-66, 0, s) + G('translate(66 0) scale(-1 1)', s); }
  var KAO = [
    { me: [{ n: 'まるい め', f: function (c) { return futatsu(C(0, 0, 27, c, 5)); } }, { n: 'さんかくの め', f: function (c) { return futatsu(P('M0 -30 L32 24 H-32Z', c, 5)); } }, { n: 'ほしの め', f: function (c) { return futatsu(P(starD(38), c, 5)); } }],
      hana: [{ n: 'さんかくの はな', f: function (c) { return P('M0 -18 L20 14 H-20Z', c, 5); } }, { n: 'まるい はな', f: function (c) { return C(0, 0, 16, c, 5); } }, { n: 'ハートの はな', f: function (c) { return P(heartD(0.9), c, 5); } }],
      kuchi: [{ n: 'にっこり', f: function (c) { return P('M-84 -20 Q0 24 84 -20 Q62 50 0 50 Q-62 50 -84 -20Z', c, 5); } }, { n: 'はが みえる', f: function (c) { return P('M-84 -20 Q-52 0 -40 2 V20 L-16 22 V7 H16 V22 L40 20 V2 Q52 0 84 -20 Q62 50 0 50 Q-62 50 -84 -20Z', c, 5); } }, { n: 'わあ', f: function (c) { return E(0, 14, 34, 32, c, 5); } }] },
    { me: [{ n: 'ハートの め', f: function (c) { return futatsu(P(heartD(1.5), c, 5)); } }, { n: 'わらった め', f: function (c) { return futatsu(P('M-34 14 Q0 -46 34 14 Q24 20 20 12 Q0 -20 -20 12 Q-24 20 -34 14Z', c, 5)); } }, { n: 'しかくい め', f: function (c) { return futatsu(R(-25, -25, 50, 50, 9, c, 5)); } }],
      hana: [{ n: 'ほしの はな', f: function (c) { return P(starD(24), c, 5); } }, { n: 'ねこの はな', f: function (c) { return P('M-20 -10 H20 Q14 10 0 14 Q-14 10 -20 -10Z', c, 5); } }, { n: 'しずくの はな', f: function (c) { return P('M0 -22 Q22 6 0 18 Q-22 6 0 -22Z', c, 5); } }],
      kuchi: [{ n: 'ねこの くち', f: function (c) { return P('M-62 -12 Q-54 28 -28 28 Q-6 28 0 6 Q6 28 28 28 Q54 28 62 -12 Q74 -14 74 -4 Q64 46 28 46 Q8 46 0 34 Q-8 46 -28 46 Q-64 46 -74 -4 Q-74 -14 -62 -12Z', c, 5); } }, { n: 'なみなみ', f: function (c) { return P('M-86 -6 Q-64 -28 -43 -6 T0 -6 T43 -6 T86 -6 V20 Q64 42 43 20 T0 20 T-43 20 T-86 20Z', c, 5); } }, { n: 'おおきな くち', f: function (c) { return P('M-78 -18 H78 Q80 54 0 56 Q-80 54 -78 -18Z', c, 5); } }] }
  ];
  var KURA = '#6a4030', AKA = '#ffe58c', IRO = ['#f3a04c', '#ec8a66'];
  function kaoE(v, i, c) { return (v.me ? at(0, -44, v.me.f(c)) : '') + (v.hana ? at(0, 4, v.hana.f(c)) : '') + (v.kuchi ? at(0, 50, v.kuchi.f(c)) : ''); }
  var HIKARI = [250, 232, 215, 199, 184, 170].map(function (r) { return C(0, 0, r, '#ffe9a6', 0).replace('/>', ' opacity="0.09"/>'); }).join('');
  function lantern(g) {
    g.view(0, 10, 1000, 560);
    var CY = 300, KR = 178;
    var s = sora('#4d4a80', '#a97fb0') + hoshi(34) + at(120, 96, tsuki(46)) + R(-1500, 470, 4000, 2400, 0, '#a8795a', 0) + L('M-1500 470 H2500', '#8a6048', 6) + L('M-1500 548 H2500', '#97694d', 5);
    s += at(500, 0, [-440, -260, -90, 90, 260, 440].map(function (x, i) { return P('M' + (x - 30) + ' ' + (22 + Math.abs(x) * -0.02) + ' h60 l-30 46Z', ['#f3a04c', '#a48ccb', '#f9dc7a'][i % 3], 4.5); }).join('') + L('M-900 6 Q0 34 900 6', INK, 5));
    g.bg(s);
    var ko = [], end = false;
    g.each(function (dt, t) {
      ko.forEach(function (o, i) {
        o.a += Math.max(-dt / 1.8, Math.min(dt / 1.8, o.aTo - o.a));
        var a = ease(o.a) * (0.94 + 0.06 * Math.sin(t * 1.6 + i));      // ゆらぎは ほんの すこし、ゆっくり
        o.hi.setAttribute('opacity', a.toFixed(3)); o.li.setAttribute('opacity', a.toFixed(3));
        g.put(o.e, o.x, o.y - (end ? Math.abs(Math.sin(t * 2 + i)) * 10 : 0), Math.sin(t * 1.3 + i) * (end ? 3 : 1), o.k);
      });
    });
    function tsukuru(n) {
      if (n >= KABOCHA_KAZU) { owari(); return; }
      var e = g.add('<g opacity="0">' + HIKARI + '</g>' + E(0, 146, 150, 16, '#7d543e', 0) + kabocha(KR, IRO[n % 2]) + '<g></g><g opacity="0"></g>');
      var o = { e: e, hi: e.childNodes[0], ku: null, li: null, x: 1300, y: CY, k: 1, a: 0, aTo: 0, v: {}, i: n };
      o.li = e.lastChild; o.ku = e.lastChild.previousSibling;
      ko.push(o);
      g.text(n ? 'もう ひとつ つくろう' : 'かぼちゃの ランタンを つくろう');
      g.tween(1.5, function (p) { o.x = lerp(1300, 500, ease(p)); }, function () {
        g.after(n ? 0.6 : 1.4, function () { erabu(o, 0); });
      });
    }
    var DAN = [['me', 'めは どれに する？'], ['hana', 'はなは どれに する？'], ['kuchi', 'くちは どれに する？']];
    function erabu(o, d) {
      if (d >= DAN.length) { tomosu(o); return; }
      var key = DAN[d][0], xs = KAO[o.i % 2][key];
      g.text(DAN[d][1]);
      g.choose({ y: 250, cards: xs.map(function (x) { return { name: x.n, pic: kabocha(112, IRO[o.i % 2]) + at(0, key === 'kuchi' ? -4 : 4, x.f(KURA), key === 'hana' ? 1.5 : 0.92) }; }), onPick: function (i) {
        o.v[key] = xs[i];
        g.text(xs[i].n, null);
        o.ku.innerHTML = kaoE(o.v, o.i, KURA);
        var k = o.ku.lastChild;
        g.oto('pon');
        g.tween(0.6, function (p) { o.k = 1 + Math.sin(p * Math.PI) * 0.05; k.setAttribute('opacity', p.toFixed(2)); });
        g.after(1.5, function () { erabu(o, d + 1); });
      } });
    }
    function tomosu(o) {
      g.text('あかりを つけるよ');
      o.li.innerHTML = kaoE(o.v, o.i, AKA);
      g.after(1.6, function () {
        o.aTo = 1;
        g.oto('fuwa');
        g.after(2, function () {
          g.text('ぽわん', null);
          g.after(1.6, function () {
            if (o.i + 1 < KABOCHA_KAZU) g.tween(1.2, function (p) { o.x = lerp(500, -330, ease(p)); });
            g.after(o.i + 1 < KABOCHA_KAZU ? 0.6 : 0, function () { tsukuru(o.i + 1); });
          });
        });
      });
    }
    function owari() {
      if (ko.length > 1) {
        g.tween(1.6, function (p) { p = ease(p); ko.forEach(function (o, i) { o.x = lerp(i ? 500 : -330, i ? 725 : 275, p); o.k = lerp(1, 0.94, p); }); });
        g.text('ならべて みよう', null);
      }
      g.after(1.8, function () {
        end = true;
        g.finish({ text: 'すてきな ランタンが できたよ！', image: function () {
          // ほぞんする 画像は ましかく
          var ats = function (f) { return ko.map(function (o, i) { return at(ko.length > 1 ? 232 + i * 436 : 450, 460, f(o)); }).join(''); };
          return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 900 900">' + R(0, 0, 900, 900, 0, '#6a5c92', 0) + R(0, 600, 900, 300, 0, '#a8795a', 0) + ats(function () { return HIKARI; }) + ats(function (o) { return kabocha(KR, IRO[o.i % 2]) + kaoE(o.v, o.i, AKA); }) + '</svg>';
        } });
      });
    }
    tsukuru(0);
  }

  // =========================================================
  // 3. トリック オア トリート（あいず・えらぶ）
  // =========================================================
  // もらえる もの（まんなかが 0,0。はば 130 くらい）
  var OKASHI = [
    { n: 'あめ', s: pair(P('M30 0 L64 -24 Q56 0 64 24Z', '#f7b0c0', 5)) + C(0, 0, 36, '#f58fa8', 5) + L('M-22 -20 Q4 -8 -4 32 M8 -34 Q30 -14 26 22', '#fffdf7', 7) },
    { n: 'ペロペロキャンディ', s: L('M0 20 V76', INK, 13) + L('M0 20 V76', '#fffdf7', 6) + C(0, -16, 46, '#f9dc7a', 5) + L('M0 -16 Q14 -30 22 -12 Q24 14 -4 14 Q-34 8 -30 -22 Q-22 -50 8 -50', '#f08aa0', 9) },
    { n: 'チョコレート', s: R(-46, -58, 92, 116, 7, '#9a6a48', 5) + L('M0 -56 V10 M-44 -24 H44', '#7a4f34', 5) + P('M-50 8 L-34 -4 L-18 8 L-2 -4 L14 8 L30 -4 L50 8 V62 H-50Z', '#e2625a', 5) + R(-50, 28, 100, 14, 0, '#f9dc7a', 0) },
    { n: 'クッキー', s: C(0, 0, 54, '#e0ae6c', 5) + [[-22, -20], [16, -28], [28, 8], [-8, 8], [-28, 20], [8, 32]].map(function (q) { return C(q[0], q[1], 8, '#7a4f34', 0); }).join('') },
    { n: 'ドーナツ', s: C(0, 0, 56, '#e0ae6c', 5) + P('M-48 4 Q-54 -48 0 -50 Q54 -48 48 4 Q38 20 28 6 Q16 26 2 10 Q-14 28 -26 8 Q-40 20 -48 4Z', '#f5a0b6', 0) + C(0, 0, 18, '#fffdf7', 5) + L('M-30 -20 l8 4 M10 -38 l6 6 M34 -14 l-6 6 M-8 -34 l-8 4 M-36 2 l6 -4', '#fffdf7', 6) },
    { n: 'くまの グミ', s: pair(C(20, -48, 12, '#8fcf7a', 5) + E(32, 6, 13, 10, '#8fcf7a', 5, 24) + E(20, 48, 16, 13, '#8fcf7a', 5)) + E(0, 18, 33, 34, '#8fcf7a', 5) + C(0, -26, 32, '#8fcf7a', 5) + K.face(0, -24, 1.8) },
    { n: 'カップケーキ', s: P('M-44 4 H44 L32 60 H-32Z', '#9fd0f0', 5) + L('M-18 8 L-14 56 M0 8 V56 M18 8 L14 56', '#7fb0d8', 5) + P('M-54 8 Q-60 -22 -34 -26 Q-28 -56 0 -54 Q28 -56 34 -26 Q60 -22 54 8Z', '#fbe3ea', 5) + C(0, -60, 12, '#e2525a', 4.5) },
    { n: 'マカロン', s: P('M-52 -6 Q-52 -48 0 -48 Q52 -48 52 -6Z', '#c3a7ec', 5) + P('M-52 14 Q-52 52 0 52 Q52 52 52 14Z', '#c3a7ec', 5) + R(-56, -10, 112, 26, 12, '#fffdf7', 5) + K.hl(-24, -30, 12, 5, -18) },
    { n: 'ポップコーン', s: [[-28, -30], [0, -40], [28, -30], [-14, -20], [16, -20]].map(function (q) { return at(q[0], q[1], C(-9, 0, 13, '#fff6da', 4) + C(9, 0, 13, '#fff6da', 4) + C(0, -9, 13, '#fff6da', 4)); }).join('') + P('M-46 -12 H46 L34 60 H-34Z', '#fffdf7', 5) + P('M-26 -10 H-10 L-8 58 H-20Z M10 -10 H26 L20 58 H8Z', '#e2625a', 0) },
    { n: 'プリン', s: E(0, 44, 62, 13, '#e6f2f8', 5) + P('M-46 42 L-34 -30 H34 L46 42 Q0 54 -46 42Z', '#f9dc7a', 5) + P('M-34 -30 Q0 -44 34 -30 L38 -8 Q28 4 20 -6 Q8 8 -4 -4 Q-18 8 -26 -6 L-38 -8Z', '#a8683a', 4.5) }
  ];
  var OMOCHA = [
    { n: 'ミニカー', s: P('M-62 22 V-4 Q-60 -14 -42 -14 L-26 -40 H20 L40 -14 Q62 -12 62 4 V22Z', '#ee7f78', 5) + P('M-20 -32 H-4 V-14 H-32Z M6 -32 H16 L28 -14 H6Z', '#cfe8f8', 4) + C(-32, 24, 15, '#6d6a74', 5) + C(32, 24, 15, '#6d6a74', 5) + C(-32, 24, 5, '#fffdf7', 0) + C(32, 24, 5, '#fffdf7', 0) },
    { n: 'ボール', s: C(0, 0, 54, '#fffdf7', 5) + P('M-20 -50 Q-50 0 -20 50 Q-54 38 -54 0 Q-54 -38 -20 -50Z', '#7fb0e6', 4) + P('M20 -50 Q50 0 20 50 Q54 38 54 0 Q54 -38 20 -50Z', '#f3c94f', 4) + C(0, 0, 54, 'none', 5) },
    { n: 'こま', s: L('M0 -60 V-30', INK, 14) + L('M0 -60 V-30', '#c79a6c', 7) + P('M-60 -20 Q0 -40 60 -20 Q44 26 0 58 Q-44 26 -60 -20Z', '#7fc48a', 5) + P('M-52 2 Q0 22 52 2 L36 24 Q0 38 -36 24Z', '#f9dc7a', 0) + E(0, -20, 60, 13, '#a9dd9a', 5) },
    { n: 'くまの ぬいぐるみ', s: pair(C(26, -50, 14, '#d9ab78', 5) + E(38, 10, 14, 20, '#d9ab78', 5, -30) + E(24, 52, 17, 13, '#d9ab78', 5)) + E(0, 22, 36, 36, '#d9ab78', 5) + E(0, -26, 40, 34, '#d9ab78', 5) + K.face(0, -26, 2) + P('M0 8 L-20 -2 V18Z M0 8 L20 -2 V18Z', '#7fb0e6', 4) },
    { n: 'ふうせん', s: L('M0 34 Q14 52 0 76', INK, 4) + P('M-8 38 L0 26 L8 38Z', '#8fbdea', 4.5) + E(0, -16, 42, 48, '#8fbdea', 5) + K.hl(-16, -38, 9, 13, 20) }
  ];
  // いえ（とびらの 下の まんなかが 0,0）
  function ie(i) {
    var c = ['#f3c9a0', '#c9b6e4', '#a9d6c4', '#f5bccb', '#f6dc94'][i % 5], y = ['#a9654e', '#6f5f92', '#4f7f74', '#a45f78', '#b57a3c'][i % 5];
    return R(-250, -280, 500, 284, 0, c, 5) + P('M-296 -272 L-190 -400 H190 L296 -272Z', y, 5) + L('M-262 -300 H262 M-226 -340 H226 M-204 -374 H204', K.dk(y, 0.12), 5) +
      [-178, 178].map(function (x) { return R(x - 40, -204, 80, 84, 8, '#fbe9a8', 5) + L('M' + x + ' -204 V-120 M' + (x - 40) + ' -162 H' + (x + 40), INK, 4.5); }).join('') + [-178, 178].map(function (x, j) { return at(x, -34, kabocha(38, j ? '#f0b05a' : '#f3a04c') + K.face(0, 2, 1.7)); }).join('') +
      R(-90, -222, 180, 226, 8, '#fffaf0', 5) + R(-74, -206, 148, 208, 0, '#fbe3a0', 4);
  }
  function tobira(i) { var c = ['#7fae8a', '#e09a5c', '#ee8c7c', '#7f9fd0', '#8a78b8'][i % 5]; return R(0, -206, 148, 208, 5, c, 5) + R(20, -186, 108, 70, 6, K.lt(c, 0.25), 4) + R(20, -98, 108, 80, 6, K.lt(c, 0.25), 4) + C(128, -106, 9, '#f9dc7a', 4) + at(74, -150, kabocha(24)); }
  function kago() { return P('M-88 -84 Q-106 6 -58 10 H58 Q106 6 88 -84Z', '#f3a04c', 5) + L('M-46 -80 Q-58 -20 -34 8 M0 -80 V8 M46 -80 Q58 -20 34 8', '#d9823a', 5) + at(0, -36, K.face(0, 0, 3)) + R(-94, -94, 188, 20, 9, '#f7b56a', 5); }
  var KAGO_AT = [[-50, -112, -14], [50, -112, 12], [0, -124, 0], [-28, -158, -8], [30, -160, 10]];
  function trick(g) {
    var bgE = document.getElementById('lyBg'), GY = 470, DX = 660;
    g.view(0, 14, 1000, 556);
    g.bg(sora('#57528a', '#e0a0a8') + hoshi(26) + at(110, 104, tsuki(48)) + P('M-1500 420 Q-700 350 100 410 T1300 396 T2500 420 V2400 H-1500Z', '#7b6f9c', 0) + R(-1500, GY - 8, 4000, 2400, 0, '#7fa878', 0) + P('M-1500 ' + (GY + 24) + ' H2500 V' + (GY + 84) + ' H-1500Z', '#e3cfa8', 0) + L('M-1500 ' + (GY + 24) + ' H2500 M-1500 ' + (GY + 84) + ' H2500', '#c9b088', 5));
    var machi = g.add('', null, bgE), mae = g.add('', null, bgE);
    // うさぎさん（まほうつかいの ぼうしと マント）
    var usa = g.add(P('M-34 -56 Q-64 -20 -58 0 H58 Q64 -20 34 -56Z', '#8a78b8', 5) + B.NAKAMA[0].svg + at(0, -112, boushi('#8a78b8'), 0.92), null, mae);
    var ka = g.add('<g></g>' + kago(), null, mae), naka = ka.firstChild;
    var aruku = 0, end = false, ux = 168, kx = 340, kk = 0.86, now = null, mina = [], fuwa = 0, ky = GY + 62;
    g.each(function (dt, t) {
      fuwa = Math.max(0, fuwa - dt * 1.6);
      var hop = aruku ? Math.abs(Math.sin(t * 7)) * 14 : end ? Math.abs(Math.sin(t * 2.8)) * 18 : 0;
      g.put(usa, ux, GY + 54 - hop, Math.sin(t * 1.5) * 2, 1.32);
      g.put(ka, kx, ky - (aruku ? Math.abs(Math.sin(t * 7 + 0.5)) * 8 : 0), 0, kk * (1 + Math.sin(fuwa * Math.PI) * 0.06), kk * (1 - Math.sin(fuwa * Math.PI) * 0.05));
      if (now && now.ko) g.put(now.ko, 0, 0 - (now.uki ? Math.abs(Math.sin(t * 3)) * 9 : 0), Math.sin(t * 1.6) * 2, 1.12);
      mina.forEach(function (o, i) { g.put(o.e, o.x, o.y - Math.abs(Math.sin(t * 2.8 + i + 1)) * 15, Math.sin(t * 1.5 + i) * 2, o.k); });
    });
    var hito = shuffle(B.NAKAMA.slice(1, 4).concat([B.PANDA, B.HITSUJI])), ok = shuffle(OKASHI), om = shuffle(OMOCHA);
    function iku(n) {
      if (n >= IE_KAZU) { owari(); return; }
      var h = { i: n, e: g.add('<g>' + ie(n) + '</g><g></g><g>' + tobira(n) + '</g>', null, machi), ko: null, uki: false }, mae1 = now;
      g.text(n ? 'つぎの おうちへ いこう' : 'おうちへ いこう', null);
      aruku = 1;
      g.put(h.e, 2000, GY);
      g.put(h.e.lastChild, -74, 0);
      g.tween(n ? 2.4 : 1.8, function (p) { p = ease(p); g.put(h.e, lerp(1360, DX, p), GY); if (mae1) g.put(mae1.e, lerp(DX, -420, p), GY); }, function () {
        aruku = 0;
        if (mae1) mae1.e.remove();
        now = h;
        g.text(n ? 'トントン' : 'トリック オア トリート！', n ? 'トントン。だれか いるかな？' : g.byHow({ yubi: 'トリック オア トリート！ おすと、とびらが ひらくよ', koe: 'トリック オア トリート！ こえを だすと、とびらが ひらくよ', me: 'トリック オア トリート！ とびらを みつめると、ひらくよ' }));
        g.aizu({ target: { x: DX, y: GY - 104, r: 126, dir: 'right' }, onFire: function () { akeru(n, h); } });
      });
    }
    function akeru(n, h) {
      var d = hito[n % hito.length];
      g.oto('kimaru');
      h.ko = g.add(d.svg, null, h.e.childNodes[1]);
      g.tween(1.3, function (p) { g.put(h.e.lastChild, -74, 0, 0, lerp(1, 0.13, ease(p)), 1); }, function () {
        h.uki = true;
        g.text(d.name + 'だ！', d.name + 'だ！ どれか ひとつ、どうぞ');
        g.after(2.4, function () {
          h.uki = false;
          var xs = shuffle([ok[n * 2 % ok.length], ok[(n * 2 + 1) % ok.length], om[n % om.length]]);
          g.text('どれに する？', n ? undefined : null);
          g.choose({ y: 250, cards: xs.map(function (x) { return { name: x.n, pic: x.s, s: 1.32 }; }), onPick: function (i) { morau(n, h, xs[i]); } });
        });
      });
    }
    function morau(n, h, x) {
      var q = KAGO_AT[n % KAGO_AT.length], e = g.add(x.s, 'top'), tx = kx + q[0] * kk, ty = GY + 62 + q[1] * kk;
      g.put(e, DX, GY - 90);
      g.text(x.n + 'を もらったよ');
      g.tween(1.2, function (p) { var k = ease(p); g.put(e, lerp(DX, tx, k), lerp(GY - 90, ty, k) - Math.sin(p * Math.PI) * 110, q[2] * k, lerp(1, 0.72 * kk, k)); }, function () {
        e.remove();
        var m = g.add(at(q[0], q[1], G('rotate(' + q[2] + ') scale(0.72)', x.s)), null, naka);
        naka.insertBefore(m, naka.firstChild);
        fuwa = 1;
        g.oto('pon');
        g.after(1.4, function () {
          g.tween(0.8, function (p) { g.put(h.e.lastChild, -74, 0, 0, lerp(0.13, 1, ease(p)), 1); h.ko.setAttribute('opacity', Math.max(0, 1 - p * 1.6).toFixed(2)); }, function () { iku(n + 1); });
        });
      });
    }
    function owari() {
      var h = now, u0 = ux, k0 = kx;
      g.text('かごが いっぱい！', null);
      g.tween(1.6, function (p) { p = ease(p); if (h) g.put(h.e, lerp(DX, -420, p), GY); ux = lerp(u0, 296, p); kx = lerp(k0, 500, p); kk = lerp(0.86, 1.42, p); }, function () {
        if (h) h.e.remove();
        now = null;
      });
      hito.slice(0, 4).forEach(function (d, i) { var o = { e: g.add(d.svg, null, machi), x: 1300, y: i > 1 ? GY + 50 : GY - 2, k: 1.2 }, x1 = [824, 146, 716, 926][i]; mina.push(o); if (i === 1) o.x = -300; var x0 = o.x; g.tween(1.9, function (p) { o.x = lerp(x0, x1, ease(p)); }); });
      g.after(2.2, function () { end = true; g.finish({ text: 'ハッピー ハロウィン！' }); });
    }
    iku(0);
  }

  window.Tsuki.add(10, {
    yashiki: { start: yashiki },
    lantern: { start: lantern },
    trick: { start: trick }
  });
})();
