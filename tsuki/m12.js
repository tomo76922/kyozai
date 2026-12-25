// まいつきの あそび：12がつ（サンタの そり・ツリーの かざりつけ・プレゼント なにかな）
// 絵も 曲も すべて オリジナル（部品は ../kisetsu/e-kit.js の KE と buhin.js）
(function () {
  'use strict';
  var K = window.KE, B = window.TsukiBuhin;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK, at = B.at, pair = B.pair;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var IE_KAZU = 5;          // プレゼントを とどける いえの 数
  var SORI_SEC = 2;         // つぎの まちまで そりを はしらせる 長さ（びょう。ぜんぶ たして）
  var KAZARI_KAZU = 10;     // ツリーに つける かざりの 数（10まで）
  var AKARI = 3;            // ツリーの 明かりが つく 長さ（びょう。みじかく しない）
  var HAKO_KAI = 5;         // プレゼントを あける 回数（5まで）

  function ease(p) { return p * p * (3 - 2 * p); }
  function out(p) { return 1 - Math.pow(1 - p, 3); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sora(a, b) { var s = ''; for (var i = 0; i < 20; i++) s += R(-1500, i ? -300 + i * 42 : -1500, 4000, 2600, 0, K.mix(a, b, i / 19), 0); return s; }
  function hoshi(n) { var s = ''; for (var i = 0; i < n; i++) s += C(-900 + (i * 397) % 2800, -700 + (i * 263) % 1040, 2 + i % 3, '#e6ecfa', 0); return s; }
  function starD(r) { var a = []; for (var i = 0; i < 10; i++) { var q = i % 2 ? r * 0.5 : r, k = Math.PI * i / 5 - Math.PI / 2; a.push((Math.cos(k) * q).toFixed(1) + ' ' + (Math.sin(k) * q).toFixed(1)); } return 'M' + a.join(' L') + 'Z'; }
  function yuki(g, n, par) {      // ゆっくり ふる ゆき
    for (var i = 0; i < n; i++) (function (i) {
      var e = g.add(C(0, 0, 4 + i % 3 * 1.5, '#ffffff', 0), null, par), x = (i * 397) % 1100 - 50, y = (i * 173) % 760 - 160, v = 24 + (i * 7) % 18;
      g.each(function (dt, t) { y += v * dt; if (y > 640) y = -180; g.put(e, x + Math.sin(t * 0.7 + i) * 24, y); });
    })(i);
  }
  // リボンの はこ（下の まんなかが 0,0。はば w、高さ h）。ふたは べつ
  function hako(w, h, c, r) { return R(-w / 2, -h, w, h, 6, c, 5) + R(-w * 0.1, -h + 2, w * 0.2, h - 4, 0, r, 0); }
  function futa(w, c, r) { var k = w / 200; return R(-w / 2 - 10 * k, -34 * k, w + 20 * k, 36 * k, 7, K.lt(c, 0.12), 5) + R(-w * 0.1, -31 * k, w * 0.2, 30 * k, 0, r, 0) + pair(P('M' + 4 * k + ' ' + -36 * k + ' Q' + 26 * k + ' ' + -92 * k + ' ' + 66 * k + ' ' + -74 * k + ' Q' + 76 * k + ' ' + -44 * k + ' ' + 4 * k + ' ' + -36 * k + 'Z', r, 5)) + E(0, -41 * k, 13 * k, 11 * k, K.dk(r, 0.08), 5); }
  function chiisaiHako(c, r) { return hako(58, 46, c, r) + at(0, -44, futa(58, c, r)); }
  var HAKO_IRO = [['#e2675f', '#f9dc7a'], ['#6fae7c', '#f7b0bc'], ['#7fa9dc', '#fffaf0'], ['#f3b65c', '#d9605a'], ['#b096d8', '#f9dc7a']];

  // =========================================================
  // 1. サンタの そり（のばす・えらぶ）
  // =========================================================
  // トナカイ（あしもとが 0,0。右むき）。あしは べつに うごかす
  var TONA = P('M-52 -78 Q-54 -100 -30 -100 H30 Q52 -100 50 -72 Q48 -46 24 -46 H-28 Q-52 -48 -52 -78Z', '#b9875a', 5) + E(-54, -92, 12, 9, '#f3dcb8', 4.5) + P('M26 -88 L40 -140 L72 -128 L52 -66Z', '#b9875a', 0) + L('M27 -98 L40 -132 M54 -66 L66 -112', INK, 5) +
    L('M44 -164 Q30 -190 38 -214 M37 -192 L18 -204 M66 -166 Q74 -192 66 -216 M70 -194 L88 -208', INK, 13) + L('M44 -164 Q30 -190 38 -214 M37 -192 L18 -204 M66 -166 Q74 -192 66 -216 M70 -194 L88 -208', '#8d6a4a', 6) +
    E(28, -148, 17, 9, '#b9875a', 4.5, 20) + E(62, -142, 38, 31, '#b9875a', 5) + E(82, -132, 22, 17, '#f3dcb8', 4.5) + C(98, -138, 10, '#e2625a', 4.5) + C(62, -150, 5, INK, 0) + E(56, -132, 8, 5, '#f29aa3', 0) + L('M80 -122 Q87 -117 93 -122', INK, 3.5) + P('M32 -112 Q46 -96 66 -98 L64 -86 Q44 -84 28 -100Z', '#d9534c', 4.5) + C(52, -86, 7, '#f9dc7a', 4);
  function ashi() { return L('M0 0 V44', INK, 17) + L('M0 0 V42', '#b9875a', 9) + L('M0 40 V44', '#6b5040', 10); }
  // サンタさん（まんなかの 下が 0,0。こしから 上）
  var SANTA = P('M-48 0 Q-54 -66 0 -72 Q54 -66 48 0Z', '#e2625a', 5) + R(-49, -20, 98, 13, 0, '#6b5040', 0) + R(-10, -24, 20, 20, 4, '#f9dc7a', 4) + E(0, -98, 43, 38, '#fbdcc0', 5) +
    P('M-44 -98 Q-54 -40 0 -36 Q54 -40 44 -98 Q30 -84 14 -88 Q0 -94 -14 -88 Q-30 -84 -44 -98Z', '#ffffff', 5) + E(0, -92, 9, 7, '#f2a58e', 3.5) + pair(C(17, -106, 4.8, INK, 0) + E(28, -95, 7, 5, '#f29aa3', 0)) + L('M-8 -74 Q0 -67 8 -74', '#d9534c', 4) +
    P('M-44 -122 Q-36 -182 14 -178 Q-30 -160 -62 -158 Q-30 -196 20 -176 Q42 -160 44 -122Z', '#e2625a', 0) + P('M-42 -122 Q-36 -176 6 -178 Q-24 -176 -62 -146 Q-34 -192 10 -182 Q40 -170 42 -122Z', '#e2625a', 5) + R(-52, -134, 104, 22, 11, '#ffffff', 5) + C(-62, -146, 13, '#ffffff', 5);
  function sori() {
    return P('M-150 -96 Q-120 -140 -74 -134 Q-54 -160 -30 -134 L-20 -60 H-128Z', '#c79a6c', 5) + at(-96, -108, chiisaiHako('#7fa9dc', '#fffaf0')) + at(-50, -112, G('scale(0.8)', chiisaiHako('#6fae7c', '#f7b0bc'))) + at(38, -44, SANTA) +
      P('M-160 -84 Q-150 -72 -100 -74 Q20 -64 88 -76 Q104 -112 132 -106 Q152 -98 140 -80 Q132 -86 126 -78 Q120 -20 76 -14 H-96 Q-152 -20 -160 -84Z', '#d9534c', 5) + L('M-140 -54 Q-20 -40 104 -54', '#f9dc7a', 7) + L('M-150 8 H100 Q142 8 146 -26 M-88 -14 V8 M56 -14 V8', INK, 15) + L('M-150 8 H100 Q142 8 146 -26 M-88 -14 V8 M56 -14 V8', '#f3c94f', 7);
  }
  // いえ（下の まんなかが 0,0）
  function ie(i) {
    var c = ['#e8b48c', '#b9cfa8', '#c3b6dc'][i % 3], y = ['#a9654e', '#5f8a74', '#75689c'][i % 3];
    return R(40, -218, 34, 70, 0, '#c98a72', 5) + R(34, -230, 46, 18, 8, '#ffffff', 5) + R(-98, -134, 196, 138, 0, c, 5) + P('M-126 -128 L-62 -204 H62 L126 -128Z', y, 5) + P('M-128 -140 L-66 -214 Q0 -222 66 -214 L128 -140 Q112 -122 92 -142 Q72 -120 48 -146 Q24 -122 0 -146 Q-24 -122 -48 -146 Q-72 -120 -92 -142 Q-112 -122 -128 -140Z', '#ffffff', 5) + R(-48, -112, 96, 90, 6, '#4c5478', 5);
  }
  function akarino(svg) { return R(-46, -110, 92, 86, 4, '#fbe7a0', 0) + G('translate(0 -24) scale(0.47)', svg); }
  var WAKU = R(-48, -112, 96, 90, 6, 'none', 5) + R(-58, -28, 116, 15, 6, '#ffffff', 5);
  function santa(g) {
    var bgE = document.getElementById('lyBg'), XS = [185, 500, 815], GY = 512;
    g.view(0, 14, 1000, 556);
    g.bg(sora('#2f3d68', '#56699f') + hoshi(44) + at(884, 92, C(0, 0, 44, '#f9e08c', 5) + C(-14, -10, 7, '#f1cf6c', 0) + C(16, 12, 5, '#f1cf6c', 0)));
    var asa = g.add(sora('#a9d3ec', '#fbdcc0'), null, bgE); asa.setAttribute('opacity', 0);
    var hi = g.add([150, 128, 108].map(function (r) { return C(0, 0, r, '#fff0b8', 0).replace('/>', ' opacity="0.3"/>'); }).join('') + C(0, 0, 84, '#fbd668', 5), null, bgE); g.put(hi, 657, 760);
    function oka(y, h, c) { var d = 'M-3000 ' + y; for (var i = 0; i < 7; i++) d += ' q250 ' + -h + ' 500 0 t500 0'; return P(d + ' V2400 H-3000Z', c, 0); }
    function momi(k) { return G('scale(' + k + ')', R(-8, -20, 16, 24, 0, '#8a6a4c', 4) + P('M0 -150 L46 -76 H28 L58 -16 H-58 L-28 -76 H-46Z', '#5f8f78', 5) + P('M0 -150 L22 -114 Q10 -104 0 -114 Q-10 -104 -22 -114Z', '#ffffff', 0)); }
    var o1 = g.add(oka(390, 90, '#a9b9da'), null, bgE), o2 = g.add(oka(452, 50, '#c9d6ec') + (function () { var s = ''; for (var i = -8; i < 16; i++) s += at(i * 250 + [30, 120, 60, 190][((i % 4) + 4) % 4], 452, momi([0.9, 0.7, 1, 0.8][((i % 4) + 4) % 4])); return s; })(), null, bgE);
    var o3 = g.add(oka(506, 14, '#eef4fb'), null, bgE);
    yuki(g, 16, bgE);
    var machi = [], scr = 0, v = 50, vTo = 50, yoake = 0, end = false, hashi = 0;
    var so = g.add('<g></g><g></g><g></g><g></g>', 'main'), nz = so.childNodes;      // たづな・トナカイ 2とう・そり
    nz[0].innerHTML = L('M116 -76 Q250 -56 318 -84 M318 -80 Q400 -62 470 -86', INK, 5);
    [1, 2].forEach(function (i) { nz[i].innerHTML = '<g></g><g></g>' + TONA + '<g></g><g></g>'; [0, 1, nz[i].childNodes.length - 2, nz[i].childNodes.length - 1].forEach(function (j) { nz[i].childNodes[j].innerHTML = ashi(); }); });
    nz[3].innerHTML = sori();
    var sx = 236, sy = 248;
    g.each(function (dt, t) {
      v += (vTo - v) * Math.min(1, dt * 2.5);
      scr += v * dt; hashi += dt * (3 + Math.min(9, Math.abs(v) / 60));
      g.put(o1, -((scr * 0.2) % 1000), 0); g.put(o2, -((scr * 0.55) % 1000), 0); g.put(o3, -(scr % 1000), 0);
      var up = Math.sin(t * 1.4) * 7;
      g.put(so, sx, sy + up, Math.sin(t * 1.1) * 1.5, 0.92);
      [1, 2].forEach(function (i) {
        var x = i === 1 ? 292 : 446, b = Math.sin(hashi + i) * 5, n = nz[i].childNodes, m = n.length, a = 26;
        g.put(nz[i], x, -6 + b, 0, 0.92);
        g.put(n[0], -26, -52, Math.sin(hashi + i + 2.4) * a); g.put(n[1], 34, -52, Math.sin(hashi + i + 0.6) * a);
        g.put(n[m - 2], -38, -52, Math.sin(hashi + i) * a); g.put(n[m - 1], 24, -52, Math.sin(hashi + i + 3) * a);
      });
      machi = machi.filter(function (o) { var x = o.x - scr; if (x < -1300) { o.e.remove(); return false; } g.put(o.e, x, GY); return true; });
      machi.forEach(function (o) { o.ie.forEach(function (h, i) {
        h.v += Math.max(0, Math.min(dt / 1.3, h.to - h.v)); h.a.setAttribute('opacity', ease(h.v).toFixed(3));
        if (h.v > 0) h.d.setAttribute('transform', 'translate(0 ' + (-24 - Math.abs(Math.sin(t * (end ? 3 : 2) + i)) * 4).toFixed(1) + ') scale(0.47)');
      }); });
      asa.setAttribute('opacity', yoake.toFixed(3));
      g.put(hi, 657, lerp(780, 312, ease(yoake)));
    });
    var dare = [];
    var maeE = g.add('', 'main'); so.parentNode.insertBefore(maeE, so);      // いえは そりの うしろ
    function atarashii(x) {      // 3げんの まち
      var o = { x: x, e: g.add('', null, maeE), ie: [] }, js = shuffle([0, 1, 2]);
      XS.forEach(function (hx, i) {
        if (!dare.length) dare = shuffle(B.NAKAMA.slice(0, 4).concat([B.PANDA, B.HITSUJI]));
        var h = g.add(ie(js[i]) + '<g opacity="0">' + akarino(dare.pop().svg) + '</g>' + WAKU, null, o.e);
        g.put(h, hx, 0);
        var a = [].filter.call(h.childNodes, function (n) { return n.nodeName === 'g'; })[0];
        o.ie.push({ e: h, a: a, d: a.lastChild, v: 0, to: 0 });
      });
      machi.push(o); g.put(o.e, x - scr, GY);
      return o;
    }
    function hashire(n) {
      if (n >= IE_KAZU) { owari(); return; }
      vTo = 60;
      g.text(n ? 'つぎの まちへ' : 'サンタさん、しゅっぱつ！', n ? undefined : g.byHow({ yubi: 'おして いると、そりが はやく はしるよ', koe: 'こえを だすと、そりが はやく はしるよ', me: 'そりを みて いると、はやく はしるよ' }));
      g.nobasu({
        target: { x: 440, y: 176, r: 160, dir: 'center' }, need: SORI_SEC,
        onMove: function (p, a) { vTo = a ? 560 : 60; },      // やめても とまらず、ゆっくり すすむ
        onDone: function () {
          var o = atarashii(scr + 1250), s0;
          v = vTo = 0; s0 = scr;
          g.oto('chime');
          g.tween(2.4, function (p) { scr = lerp(s0, s0 + 1250, 1 - Math.pow(1 - p, 2.2)); }, function () { todoke(n, o); });
        }
      });
    }
    function todoke(n, o) {
      g.text('どの おうちに する？', n ? null : 'まちに ついたよ。どの おうちに プレゼントを とどける？');
      g.erabu({ items: XS.map(function (x) { return { x: x, y: GY - 104, r: 130 }; }), onPick: function (i) {
        var h = o.ie[i], q = HAKO_IRO[n % 5], e = g.add(chiisaiHako(q[0], q[1]), 'top'), x0 = 170, y0 = 192, x1 = XS[i] + 57, y1 = GY - 226;
        g.oto('kimaru');
        g.put(e, x0, y0);
        g.text('プレゼントを どうぞ', null);
        g.tween(1.5, function (p) { g.put(e, lerp(x0, x1, ease(p)), lerp(y0, y1, p * p) - Math.sin(p * Math.PI) * 54, Math.sin(p * 9) * 8, 1.1); }, function () {
          g.tween(0.4, function (p) { g.put(e, x1, y1 + p * 26, 0, 1.1 * (1 - p * 0.7)); e.setAttribute('opacity', (1 - p).toFixed(2)); }, function () { e.remove(); });
          h.to = 1;
          g.oto('fuwa');
          g.tween(3, function (p) { yoake = lerp(n, n + 1, p) / IE_KAZU * 0.45; });
          g.after(1.1, function () { g.text('とどいたよ！', n % 2 ? null : undefined); });
          g.after(2.5, function () { hashire(n + 1); });
        });
      } });
    }
    function owari() {
      var o = machi[machi.length - 1];
      g.text('もうすぐ あさだよ', null);
      if (o) o.ie.forEach(function (h) { h.to = 1; });
      vTo = 0; v = 0;
      g.tween(3.6, function (p) { yoake = lerp(0.45, 1, ease(p)); }, function () { end = true; g.finish({ text: 'あさに なったよ。メリー クリスマス！' }); });
    }
    hashire(0);
  }

  // =========================================================
  // 2. ツリーの かざりつけ（えらぶ・あいず）
  // =========================================================
  function tama(c) { return R(-9, -47, 18, 14, 3, '#f3c94f', 4) + C(0, 0, 36, c, 5) + L('M-32 6 Q0 20 32 6', K.lt(c, 0.45), 6) + K.hl(-14, -15, 6, 9, 30); }
  // どれも まんなかが 0,0。高さ 90 くらい
  var KAZARI = [
    { n: 'あかい ボール', s: tama('#e2625a') }, { n: 'あおい ボール', s: tama('#6fa3dc') }, { n: 'きいろい ボール', s: tama('#f6cd58') }, { n: 'むらさきの ボール', s: tama('#ab8fd6') },
    { n: 'すず', s: P('M-36 24 Q-26 12 -26 -10 Q-24 -36 0 -36 Q24 -36 26 -10 Q26 12 36 24Z', '#f6cd58', 5) + C(0, 30, 9, '#d9a03c', 4.5) + pair(P('M2 -36 L30 -52 V-24Z', '#e2625a', 4.5)) + C(0, -37, 7, '#e2625a', 4) },
    { n: 'くつした', s: P('M-20 -36 H18 V6 Q20 14 34 18 Q44 32 28 40 H-2 Q-22 38 -20 14Z', '#e2625a', 5) + R(-26, -46, 50, 20, 8, '#ffffff', 5) + L('M-14 -6 H14', '#f9dc7a', 6) },
    { n: 'キャンディの つえ', s: L('M10 44 V-14 Q10 -38 -10 -38 Q-28 -38 -28 -18', INK, 22) + L('M10 44 V-14 Q10 -38 -10 -38 Q-28 -38 -28 -18', '#ffffff', 13) + L('M4 36 L16 28 M4 16 L16 8 M4 -4 L16 -12 M2 -30 L10 -22 M-16 -42 L-12 -32 M-33 -26 L-23 -26', '#e2625a', 7) },
    { n: 'ゆきの けっしょう', s: [0, 60, 120].map(function (a) { return G('rotate(' + a + ')', L('M0 -44 V44 M-12 -36 L0 -24 L12 -36 M-12 36 L0 24 L12 36', INK, 13)); }).join('') + [0, 60, 120].map(function (a) { return G('rotate(' + a + ')', L('M0 -44 V44 M-12 -36 L0 -24 L12 -36 M-12 36 L0 24 L12 36', '#cfeafa', 6)); }).join('') },
    { n: 'ハート', s: P('M0 38 Q-56 -4 -36 -30 Q-14 -48 0 -20 Q14 -48 36 -30 Q56 -4 0 38Z', '#f58fa8', 5) + K.hl(-20, -18, 6, 9, 30) },
    { n: 'リボン', s: P('M-6 6 L-22 42 L-8 38 L0 14 L8 38 L22 42 L6 6Z', '#d9534c', 4.5) + pair(P('M4 0 Q22 -34 44 -24 Q50 14 40 22 Q22 22 4 0Z', '#e2625a', 5)) + E(0, 0, 11, 13, '#d9534c', 4.5) },
    { n: 'くまの かざり', s: pair(C(26, -28, 13, '#c9986a', 5)) + C(0, 0, 38, '#c9986a', 5) + E(0, 12, 17, 13, '#f3dcb8', 0) + E(0, 5, 6, 4.5, INK, 0) + pair(C(14, -7, 4.6, INK, 0) + E(26, 8, 6, 4.5, '#f29aa3', 0)) + L('M-6 14 Q0 20 6 14', INK, 3) },
    { n: 'クッキーさん', s: pair(E(22, 4, 14, 9, '#cf9a5e', 5, -20) + E(12, 34, 10, 14, '#cf9a5e', 5, -14)) + E(0, 12, 20, 24, '#cf9a5e', 5) + C(0, -20, 25, '#cf9a5e', 5) + K.face(0, -18, 1.3) + C(0, 8, 4, '#e2625a', 0) + C(0, 20, 4, '#6fae7c', 0) },
    { n: 'てぶくろ', s: P('M-24 24 V-14 Q-22 -40 2 -40 Q24 -38 24 -12 V-6 Q40 -18 44 -4 Q42 10 24 24Z', '#6fae7c', 5) + R(-30, 18, 60, 20, 8, '#ffffff', 5) + P(starD(12), '#f9dc7a', 0) },
    { n: 'プレゼント', s: at(0, 36, chiisaiHako('#7fa9dc', '#fffaf0')) },
    { n: 'ゆきだるま', s: C(0, 18, 26, '#ffffff', 5) + C(0, -16, 21, '#ffffff', 5) + K.face(0, -14, 1.2) + P('M-20 -2 Q0 8 20 -2 L18 8 Q0 16 -18 8Z', '#e2625a', 4) + C(0, 22, 3.5, INK, 0) }
  ];
  var TREE = P('M-26 0 H26 V-70 H-26Z', '#9b7550', 5) + P('M0 -250 L206 -56 Q150 -28 104 -48 Q54 -22 0 -42 Q-54 -22 -104 -48 Q-150 -28 -206 -56Z', '#5b9a6d', 5) + P('M0 -350 L160 -186 Q118 -160 80 -178 Q40 -156 0 -172 Q-40 -156 -80 -178 Q-118 -160 -160 -186Z', '#68a878', 5) + P('M0 -452 L112 -310 Q76 -288 42 -304 Q0 -284 -42 -304 Q-76 -288 -112 -310Z', '#78b685', 5) + P('M-50 -4 H50 L40 44 H-40Z', '#d98a5c', 5) + R(-58, -14, 116, 18, 7, '#e8a878', 5);
  // かざりを つける ところ（木の ねもとが 0,0）。したから うえへ
  var TOKORO = [[-142, -78], [-50, -84], [48, -82], [142, -78], [-92, -158], [4, -150], [94, -160], [-52, -246], [50, -244], [0, -338]];
  var DENKYU = [[-176, -62], [-96, -66], [0, -58], [96, -66], [176, -62], [-128, -192], [-44, -196], [44, -196], [128, -192], [-80, -318], [0, -290], [80, -318], [-24, -394], [30, -388]];
  var DCOL = ['#ffe58c', '#ffb3a6', '#bfe4ff', '#d8f3a8'];
  function hoshiE(c) { return P(starD(40), c, 5); }
  function tree(g) {
    var bgE = document.getElementById('lyBg'), TX = 500, TY = 522;
    g.view(0, 14, 1000, 556);
    var s = R(-1500, -1500, 4000, 3000, 0, '#f3dfc4', 0); for (var i = -19; i < 32; i++) s += R(i * 80, -1500, 34, 3000, 0, '#efd7b8', 0);
    s += R(-1500, 440, 4000, 2000, 0, '#c99b70', 0) + R(-1500, 428, 4000, 16, 0, '#fffaf0', 4) + L('M-1500 500 H2500 M-1500 560 H2500 M-1500 640 H2500', '#b98a60', 5);
    // まど
    s += at(190, 160, R(-108, -100, 216, 190, 8, '#4d5f92', 5) + [[-70, -60], [-24, -76], [44, -58], [78, -20], [-80, 10], [14, -10], [-36, 24]].map(function (q) { return C(q[0], q[1], 5, '#ffffff', 0); }).join('') + P('M-106 62 Q-40 38 10 60 T106 54 V88 H-106Z', '#eef4fb', 0) + L('M0 -100 V90 M-108 -6 H108', '#fffaf0', 10) + R(-108, -100, 216, 190, 8, 'none', 5) + R(-122, 84, 244, 20, 6, '#fffaf0', 5));
    s += E(500, 540, 330, 40, '#dd8078', 5) + E(500, 540, 290, 30, '#eba49a', 0);
    g.bg(s);
    var kurai = g.add(R(-1500, -1500, 4000, 4000, 0, '#3a3560', 0), null, bgE);
    var hikari = g.add([330, 290, 252, 216, 184].map(function (r) { return C(0, 0, r, '#ffe9a6', 0).replace('/>', ' opacity="0.09"/>'); }).join(''), null, bgE); g.put(hikari, TX, 290);
    var tr = g.add(TREE + '<g></g><g></g><g></g>'), hs = [].slice.call(tr.childNodes, -3);
    hs[0].innerHTML = DENKYU.map(function (q, i) { return C(q[0], q[1], 8, '#c9c3b4', 3.5); }).join('');
    g.put(tr, TX, TY);
    hs[1].innerHTML = DENKYU.map(function (q, i) { var c = DCOL[i % 4]; return C(q[0], q[1], 24, c, 0).replace('/>', ' opacity="0.3"/>') + C(q[0], q[1], 16, c, 0).replace('/>', ' opacity="0.45"/>') + C(q[0], q[1], 9, c, 3); }).join('');
    var usa = g.add(B.NAKAMA[0].svg), kuma = g.add(B.NAKAMA[1].svg), ri = g.add(B.NAKAMA[3].svg);
    var sirusi = g.add(C(0, 0, 40, 'none', 0) + '<circle r="38" fill="#fff6cf" opacity="0.75"/><circle r="38" fill="none" stroke="#f3c94f" stroke-width="6" stroke-dasharray="14 10"/>'); sirusi.setAttribute('visibility', 'hidden');
    var a = 0, aTo = 0, end = false, tsuketa = [], hold = null, sp = null, hosi = null, tobu = 0;
    g.each(function (dt, t) {
      a += Math.max(0, Math.min(dt / AKARI, aTo - a));
      var k = ease(a);
      kurai.setAttribute('opacity', (k * 0.42).toFixed(3));
      hikari.setAttribute('opacity', k.toFixed(3));
      hs[1].setAttribute('opacity', (k * (0.94 + 0.06 * Math.sin(t * 1.5))).toFixed(3));
      tobu = Math.max(0, tobu - dt * 1.8);
      g.put(usa, 182, 540 - Math.sin(tobu * Math.PI) * 26 - (end ? Math.abs(Math.sin(t * 2.7)) * 20 : 0), Math.sin(t * 1.4) * 2, 1.2);
      g.put(kuma, 806, 540 - (end ? Math.abs(Math.sin(t * 2.7 + 1)) * 20 : 0), Math.sin(t * 1.3 + 1) * 2, 1.2);
      g.put(ri, 920, 548 - (end ? Math.abs(Math.sin(t * 2.7 + 2)) * 20 : 0), Math.sin(t * 1.5 + 2) * 2, 1.05);
      if (hold) g.put(hold.e, hold.x, hold.y + (hold.mv ? 0 : Math.sin(t * 2) * 5), hold.mv ? 0 : Math.sin(t * 2.3) * 5, hold.k);
      if (sp) g.put(sirusi, TX + sp[0], TY + sp[1], t * 24, 1 + Math.sin(t * 2.6) * 0.07);
      tsuketa.forEach(function (o, i) { g.put(o.e, o.p[0], o.p[1], Math.sin(t * 1.4 + i) * (end ? 6 : 2.5), 0.62); });
    });
    var yamaF = [];
    function mittsu() { var xs = []; while (xs.length < 3) { if (!yamaF.length) yamaF = shuffle(KAZARI); var x = yamaF.pop(); if (xs.indexOf(x) < 0) xs.push(x); } return xs; }
    function erabu(n) {
      if (n >= KAZARI_KAZU) { hoshiTsuke(); return; }
      g.text('どの かざりに する？', n ? null : 'ツリーを かざろう。どの かざりに する？');
      var xs = mittsu();
      g.choose({ y: 250, cards: xs.map(function (x) { return { name: x.n, pic: x.s, s: 1.75 }; }), onPick: function (i) { tsukeru(n, xs[i]); } });
    }
    function tsukeru(n, x) {
      hold = { e: g.add(x.s, 'top'), x: 182, y: 268, k: 1.15 };
      g.put(hold.e, hold.x, hold.y, 0, hold.k);
      sp = TOKORO[n]; sirusi.setAttribute('visibility', 'visible'); g.put(sirusi, TX + sp[0], TY + sp[1]);
      g.text('ひかって いる ところに つけよう', n ? null : g.byHow({ yubi: 'おすと、ひかって いる ところに つくよ', koe: 'こえを だすと、ひかって いる ところに つくよ', me: 'ひかって いる ところを みつめると、つくよ' }));
      g.aizu({ target: { x: TX + sp[0], y: TY + sp[1], r: 92, dir: 'center' }, onFire: function () {
        var h = hold, q = sp;
        h.mv = true; tobu = 1;
        g.tween(0.8, function (p) { h.x = lerp(182, TX + q[0], ease(p)); h.y = lerp(268, TY + q[1], ease(p)) - Math.sin(p * Math.PI) * 50; h.k = lerp(1.15, 0.62, p); }, function () {
          h.e.remove(); hold = null; sp = null; sirusi.setAttribute('visibility', 'hidden');
          tsuketa.push({ p: q, x: x, e: g.add(x.s, null, hs[2]) });
          g.fushi([[0, [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319][n % 10], 0.4, 0.09, 'triangle']]);
          g.text(n + 1 === KAZARI_KAZU ? 'ぜんぶ ついたよ！' : (n + 1) + 'こ ついたよ', null);
          g.after(n + 1 === KAZARI_KAZU ? 1.4 : 0.9, function () { erabu(n + 1); });
        });
      } });
    }
    function hoshiTsuke() {
      g.text('てっぺんに おほしさま');
      hosi = g.add(hoshiE('#e8dcae') + '<g opacity="0">' + hoshiE('#ffe066') + '</g>', null, hs[2]);
      g.tween(1.6, function (p) { g.put(hosi, 0, lerp(-760, -458, out(p)), (1 - p) * 90); }, function () {
        g.after(0.5, function () {
          g.text('あかりが つくよ', null);
          aTo = 1; g.oto('fuwa');
          g.tween(AKARI, function (p) { hosi.lastChild.setAttribute('opacity', ease(p).toFixed(3)); }, function () {
            end = true;
            g.finish({ text: 'きれいな ツリーが できたよ！', image: function () {
              return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="-300 -540 620 620">' + R(-300, -540, 620, 620, 0, '#6d6690', 0) + R(-300, 4, 620, 80, 0, '#8d7088', 0) + at(0, -220, [330, 290, 252, 216, 184].map(function (r) { return C(0, 0, r, '#ffe9a6', 0).replace('/>', ' opacity="0.09"/>'); }).join('')) + TREE + hs[1].innerHTML +
                tsuketa.map(function (o) { return at(o.p[0], o.p[1], o.x.s, 0.62); }).join('') + at(0, -458, hoshiE('#ffe066')) + '</svg>';
            } });
          });
        });
      });
    }
    erabu(0);
  }

  // =========================================================
  // 3. プレゼント なにかな（えらぶ）
  // =========================================================
  function wa(x, r, c) { return C(x, -r, r, c || '#6b5d54', 5) + C(x, -r, r * 0.35, '#fffaf0', 0); }
  // おもちゃ：あしもとが 0,0、右むき、高さ 130 くらい。ugoki(t) は [よこ, たて, かたむき, よこの のび]
  var OMOCHA = [
    { n: 'くまの ぬいぐるみ', w: 1, s: pair(E(20, -8, 20, 13, '#d9ab78', 5) + E(44, -54, 13, 23, '#d9ab78', 5, -34) + C(32, -122, 15, '#d9ab78', 5)) + E(0, -44, 38, 38, '#d9ab78', 5) + E(0, -40, 22, 22, '#f3dcb8', 0) + E(0, -98, 45, 38, '#d9ab78', 5) + K.face(0, -98, 2.3) + pair(P('M0 -66 L24 -76 V-54Z', '#e2625a', 4)) + C(0, -65, 6, '#e2625a', 4), ugoki: function (t) { return [Math.sin(t * 3) * 14, -Math.abs(Math.sin(t * 3)) * 16, Math.sin(t * 3) * 9]; } },
    { n: 'きしゃ', w: 1, s: R(-74, -58, 142, 34, 6, '#6fa3dc', 5) + R(-74, -112, 62, 72, 6, '#e2625a', 5) + R(-62, -98, 38, 30, 5, '#fdf3cf', 4.5) + R(-84, -124, 82, 18, 7, '#f6cd58', 5) + R(-12, -82, 80, 46, 14, '#6fa3dc', 5) + P('M28 -80 L24 -110 H54 L50 -80Z', '#f6cd58', 5) + K.face(32, -58, 1.3) + wa(-52, 19) + wa(-4, 19) + wa(44, 19), ugoki: function (t) { return [Math.sin(t * 1.6) * 44, -Math.abs(Math.sin(t * 7)) * 4, 0]; } },
    { n: 'ロボット', w: 1, s: pair(R(8, -24, 24, 24, 5, '#8f9bb0', 5) + R(40, -76, 17, 38, 8, '#8f9bb0', 5)) + R(-40, -84, 80, 64, 9, '#a9c9e6', 5) + C(-16, -52, 8, '#e2625a', 4) + C(6, -52, 8, '#f6cd58', 4) + C(26, -52, 6, '#6fae7c', 4) + L('M0 -140 V-154', INK, 5) + C(0, -158, 8, '#f6cd58', 4.5) + R(-36, -142, 72, 54, 12, '#c9dcee', 5) + K.face(0, -114, 2.1), ugoki: function (t) { var a = Math.sin(t * 4); return [a * 10, -Math.abs(a) * 7, a * 7]; } },
    { n: 'あひるさん', w: 1, s: P('M-70 -62 Q-86 -92 -66 -100 Q-54 -78 -30 -76 Q56 -84 54 -44 Q48 -14 -8 -14 Q-64 -14 -70 -62Z', '#f9dc6a', 5) + P('M-34 -58 Q-8 -66 10 -50 Q-6 -28 -30 -34 Q-42 -44 -34 -58Z', '#f3c94f', 4.5) + C(26, -100, 34, '#f9dc6a', 5) + P('M52 -106 Q80 -108 84 -96 Q74 -84 52 -88Z', '#f09a4c', 4.5) + C(34, -108, 5.5, INK, 0) + E(22, -92, 8, 5, '#f29aa3', 0) + wa(-34, 15, '#e2625a') + wa(26, 15, '#e2625a'), ugoki: function (t) { return [Math.sin(t * 1.7) * 38, -Math.abs(Math.sin(t * 5)) * 6, Math.sin(t * 5) * 6]; } },
    { n: 'こま', w: 0.9, s: P('M-10 -20 H10 L0 0Z', '#8d6a4a', 4.5) + L('M0 -92 V-122', INK, 17) + L('M0 -92 V-121', '#c79a6c', 9) + P('M-66 -74 Q0 -108 66 -74 Q48 -24 0 -14 Q-48 -24 -66 -74Z', '#e2625a', 5) + P('M-58 -52 Q0 -30 58 -52 L46 -36 Q0 -16 -46 -36Z', '#f9dc7a', 0) + E(0, -76, 66, 15, '#f7b0a4', 5), ugoki: function (t) { return [Math.sin(t * 1.8) * 30, 0, Math.sin(t * 4) * 9, 1 + Math.sin(t * 9) * 0.05]; } },
    { n: 'うさぎの にんぎょう', w: 1, s: pair(E(18, -8, 19, 12, '#fbd3df', 5) + E(16, -148, 12, 32, '#fbd3df', 5, 8) + E(16, -146, 5, 20, '#f29ab0', 0, 8)) + E(0, -42, 36, 36, '#8fbf9c', 5) + C(0, -52, 5, '#fffaf0', 0) + C(0, -34, 5, '#fffaf0', 0) + E(0, -96, 42, 36, '#fbd3df', 5) + K.face(0, -96, 2.2), ugoki: function (t) { return [Math.sin(t * 1.7) * 26, -Math.abs(Math.sin(t * 3.4)) * 42, Math.sin(t * 1.7) * 5]; } },
    { n: 'ミニカー', w: 1, s: P('M-78 -20 V-46 Q-76 -58 -54 -60 L-34 -96 H26 L50 -60 Q80 -56 78 -36 V-20Z', '#f3b65c', 5) + P('M-28 -86 H-6 V-60 H-44Z M6 -86 H20 L36 -60 H6Z', '#dff0fa', 4) + C(70, -44, 6, '#fff6cf', 3.5) + wa(-42, 20) + wa(42, 20), ugoki: function (t) { return [Math.sin(t * 2) * 50, -Math.abs(Math.sin(t * 8)) * 3, Math.sin(t * 2 + 1.5) * 3]; } },
    { n: 'ゆらゆら もくば', w: 1, s: P('M-74 -16 Q0 26 74 -16 L68 -28 Q0 8 -68 -28Z', '#f6cd58', 5) + L('M-30 -44 L-42 -12 M26 -44 L38 -12', INK, 17) + L('M-30 -44 L-42 -12 M26 -44 L38 -12', '#c9986a', 9) + P('M-46 -74 Q-70 -70 -66 -40 Q-52 -44 -42 -58Z', '#8d6a4a', 4.5) + P('M-46 -60 Q-44 -88 -10 -84 Q14 -84 20 -118 Q26 -142 50 -136 L82 -112 Q82 -94 60 -96 Q50 -92 48 -70 Q46 -40 20 -40 H-24 Q-46 -40 -46 -60Z', '#c9986a', 5) + P('M36 -142 Q12 -138 8 -100 Q4 -86 14 -84 Q28 -100 30 -122Z', '#8d6a4a', 4.5) + C(52, -116, 5, INK, 0) + E(56, -102, 7, 4.5, '#f29aa3', 0) + P('M-24 -84 Q-4 -76 8 -86 L6 -58 Q-8 -52 -24 -60Z', '#e2625a', 4.5), ugoki: function (t) { return [0, 0, Math.sin(t * 2.8) * 11]; } }
  ];
  // こうしんの 曲（オリジナル）。[なんびょう後, 高さ, 長さ]
  var KOSHIN = [[0, 523, 0.35], [0.4, 523, 0.18], [0.6, 587, 0.18], [0.8, 659, 0.35], [1.2, 523, 0.35], [1.6, 698, 0.35], [2, 659, 0.35], [2.4, 587, 0.7], [3.2, 587, 0.35], [3.6, 587, 0.18], [3.8, 659, 0.18], [4, 698, 0.35], [4.4, 587, 0.35], [4.8, 784, 0.35], [5.2, 494, 0.35], [5.6, 523, 0.8]];
  function present(g) {
    var bgE = document.getElementById('lyBg'), XS = [185, 500, 815], GY = 520, TANA = 190;
    g.view(0, 14, 1000, 556);
    var s = R(-1500, -1500, 4000, 3000, 0, '#dcebe2', 0); for (var i = -14; i < 24; i++) for (var j = -7; j < 5; j++) s += at(i * 110 + (j % 2 ? 55 : 0), j * 96 + 40, P(starD(9), '#cbe0d3', 0));
    s += R(-1500, 420, 4000, 2000, 0, '#d3a67a', 0) + R(-1500, 408, 4000, 16, 0, '#fffaf0', 4) + L('M-1500 480 H2500 M-1500 556 H2500 M-1500 640 H2500', '#c3946a', 5);
    s += [150, 850].map(function (x) { return P('M' + (x - 12) + ' ' + TANA + ' h24 v40 q-12 14 -24 0Z', '#a97b52', 5); }).join('') + R(40, TANA, 920, 20, 6, '#c79a6c', 5);
    s += E(500, 532, 520, 44, '#a9cbb4', 5);
    g.bg(s);
    var tanaE = g.add('', null, bgE), narabi = [], end = false, march = false;
    var hk = XS.map(function (x, i) { return { x: x, i: i, e: g.add('<g></g><g></g><g></g>'), k: 0, fx: 0, fy: 0, fr: 0, yure: 0 }; });
    var iro = 0;
    // うちがわ（ふたの した）→ おもちゃ → はこ の まえ、の じゅんに かさねる
    hk.forEach(function (h) { h.e.insertBefore(h.e.childNodes[1], h.e.firstChild); var a = h.e.childNodes; h.toy = a[0]; h.hon = a[1]; h.futa = a[2]; });
    function shin(h) {      // あたらしい はこ
      var c = HAKO_IRO[iro++ % 5];
      h.fx = h.fy = h.fr = 0; h.k = 0; h.fo = 1;
      h.hon.innerHTML = hako(180, 128, c[0], c[1]); h.futa.innerHTML = futa(180, c[0], c[1]); h.toy.innerHTML = '';
      g.tween(0.6, function (p) { h.k = out(p); });
    }
    hk.forEach(shin);
    g.each(function (dt, t) {
      hk.forEach(function (h) {
        g.put(h.e, h.x, GY, Math.sin(t * 1.6 + h.i * 2) * 1.2 + Math.sin(t * 9) * h.yure * 2.5, Math.max(0.001, h.k * 0.98));
        g.put(h.futa, h.fx, -126 + h.fy, h.fr); h.futa.setAttribute('opacity', h.fo.toFixed(2));
      });
      narabi.forEach(function (o, i) {
        if (o.asobi !== undefined) { var u = o.d.ugoki(o.asobi += dt), q = Math.min(1, o.asobi * 1.5) * o.am; g.put(o.e, o.x + u[0] * q, o.y + u[1] * q, u[2] * q, o.k * (1 + ((u[3] || 1) - 1) * q), o.k); }
        else if (march || end) { g.put(o.e, o.x, o.y - Math.abs(Math.sin(t * (march ? 5 : 2.8) + i * (march ? 0 : 1))) * 16, Math.sin(t * (march ? 5 : 2.8)) * 4, o.k); }
        else g.put(o.e, o.x, o.y, Math.sin(t * 1.4 + i) * 2, o.k);
      });
    });
    var toys = shuffle(OMOCHA);
    function round(n) {
      if (n >= HAKO_KAI) { koushin(); return; }
      g.text(n ? 'つぎは どの はこ？' : 'どの はこに する？', n ? undefined : 'プレゼント、なにかな？ どの はこに する？');
      g.erabu({ items: XS.map(function (x) { return { x: x, y: GY - 88, r: 128 }; }), onPick: function (i) { g.oto('kimaru'); akeru(n, hk[i]); } });
    }
    function akeru(n, h) {
      var d = toys[n % toys.length], o = { d: d, x: h.x, y: GY - 6, k: 0.86 };
      g.text('なにかな？', null);
      g.tween(0.9, function (p) { h.yure = Math.sin(p * Math.PI); }, function () {
        h.yure = 0;
        g.oto('pon');
        // ふたが ふわっと あく（きゅうに とびださない）
        g.tween(1, function (p) { h.fy = -Math.sin(p * Math.PI * 0.75) * 130; h.fx = (h.i === 2 ? -1 : 1) * ease(p) * 96; h.fr = (h.i === 2 ? -1 : 1) * p * 50; h.fo = Math.min(1, (1 - p) * 2.4); });
        o.e = g.add(d.s, null, h.toy); narabi.push(o);
        // はこの なかに いる あいだは、はこの 中の いちで うごかす
        o.x = 0; o.y = 0; o.k = 0.84;
        g.tween(1.1, function (p) { o.y = -out(p) * 158; }, function () {
          var m = g.add(d.s); o.e.remove(); o.e = m; o.x = h.x; o.y = GY - 158; o.k = 0.84; g.put(m, o.x, o.y, 0, o.k);
          g.oto('pyon');
          g.text(d.n + 'だ！');
          g.tween(0.5, function (p) { h.k = 1 - ease(p); });
          g.tween(0.7, function (p) { o.y = lerp(GY - 158, GY + 6, p * p) - Math.sin(p * Math.PI) * 30; o.k = lerp(0.84, 1.3, p); }, function () {
            o.asobi = 0; o.am = 1;
            g.after(2.6, function () {
              g.tween(0.3, function (p) { o.am = 1 - p; }, function () {
                delete o.asobi;
                var x0 = o.x, x1 = 500 + (n - (HAKO_KAI - 1) / 2) * 172;
                g.tween(1, function (p) { o.x = lerp(x0, x1, ease(p)); o.y = lerp(GY + 6, TANA, ease(p)) - Math.sin(p * Math.PI) * 40; o.k = lerp(1.3, 0.82, p); }, function () { tanaE.appendChild(o.e); });
                if (n + 1 < HAKO_KAI) { shin(h); g.after(1.1, function () { round(n + 1); }); }
                else g.after(1.3, function () { round(n + 1); });
              });
            });
          });
        });
      });
    }
    function koushin() {
      g.text('おもちゃの こうしん');
      hk.forEach(function (h) { var k0 = h.k; g.tween(0.6, function (p) { h.k = k0 * (1 - ease(p)); }); });
      narabi.forEach(function (o, i) { var x0 = o.x; g.tween(0.9, function (p) { o.y = lerp(TANA, GY - 10, ease(p)) - Math.sin(p * Math.PI) * 30; o.k = lerp(0.82, 1.08, p); }); g.after(0.9, function () { g.tween(1.1, function (p) { o.x = x0 + p * p * 1150; }, function () { o.x = x0 - 1150; }); }); });
      g.after(2.2, function () {
        march = true;
        g.fushi(KOSHIN.map(function (n) { return [n[0], n[1], n[2], 0.09, 'triangle']; }).concat([0, 0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6].map(function (a, i) { return [a, [262, 262, 349, 392, 294, 349, 392, 262][i], 0.5, 0.07, 'triangle']; })));
        narabi.forEach(function (o, i) { var x1 = 500 + (i - (narabi.length - 1) / 2) * 184, x0 = x1 - 1100; o.x = x0; g.tween(5.8, function (p) { o.x = lerp(x0, x1, p); }); });
        g.after(6.2, function () { march = false; end = true; g.finish({ text: 'おもちゃが せいぞろい！' }); });
      });
    }
    round(0);
  }

  window.Tsuki.add(12, {
    santa: { start: santa },
    tree: { start: tree },
    present: { start: present }
  });
})();
