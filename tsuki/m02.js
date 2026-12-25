// まいつきの あそび：2がつ（ゆきだるま づくり・おにを わらわせよう・ゆきの したから こんにちは）
// 絵は すべて この ファイルで かいた オリジナル（部品は ../kisetsu/e-kit.js の KE）
(function () {
  'use strict';
  var K = window.KE;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK, hl = K.hl;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var YUKI_SEC = 4;         // ゆきだま 1つを ころがすのに いる 長さ（びょう。ぜんぶ たして）
  var TOKASU_SEC = 3;       // ゆきやま 1つを とかすのに いる 長さ（びょう。ぜんぶ たして）
  var MAME = 10;            // おにが 大わらい するまでの まめの 数

  function ease(p) { return p * p * (3 - 2 * p); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function pair(s) { return G('scale(-1 1)', s) + s; }
  function kage(x, y, rx, ry) { return E(x, y, rx, ry, INK, 0).replace('/>', ' opacity="0.13"/>'); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // ゆっくり ふる ゆき
  function yukiFuru(g) {
    for (var i = 0; i < 14; i++) (function (i) {
      var e = g.add(C(0, 0, 5 + i % 3 * 2, '#ffffff', 0), null, document.getElementById('lyBg')), y = Math.random() * 900 - 150, v = 26 + Math.random() * 18;
      g.each(function (dt, t) { y += v * dt; if (y > 800) y = -160; g.put(e, i * 76 + Math.sin(t * 0.6 + i) * 24, y); });
    })(i);
  }
  function mountains(y) {
    var s = R(-1500, -1500, 4000, 2200, 0, '#d7e8f2', 0);
    s += P('M-700 ' + y + ' L-420 ' + (y - 190) + ' L-160 ' + y + 'Z M-200 ' + y + ' L120 ' + (y - 240) + ' L430 ' + y + 'Z M380 ' + y + ' L700 ' + (y - 200) + ' L1010 ' + y + 'Z M940 ' + y + ' L1260 ' + (y - 230) + ' L1580 ' + y + 'Z', '#c3d9e6', 0);
    return s;
  }
  function tree(h) {
    return R(-9, -34, 18, 36, 3, '#a8805c', 4) + P('M-66 -28 Q0 -12 66 -28 L0 -' + h + 'Z', '#7fae95', 5) + P('M-22 -' + (h * 0.68).toFixed(0) + ' L0 -' + h + ' L22 -' + (h * 0.68).toFixed(0) + ' Q12 -' + (h * 0.6).toFixed(0) + ' 0 -' + (h * 0.68).toFixed(0) + ' Q-12 -' + (h * 0.6).toFixed(0) + ' -22 -' + (h * 0.68).toFixed(0) + 'Z', '#ffffff', 4);
  }

  // =========================================================
  // 1. ゆきだるま づくり（のばす・えらぶ）
  // =========================================================
  var YUKI = '#ffffff', KAGE = '#dbe8f1';
  // あたま（半径 92）の まんなかが 0,0
  var BOUSHI = [
    { name: 'けいとの ぼうし', pic: P('M-74 -50 Q-72 -138 0 -140 Q72 -138 74 -50Z', '#d9605a', 5) + L('M-36 -58 L-30 -122 M0 -58 V-134 M36 -58 L30 -122', '#f0a8a0', 7) + R(-86, -76, 172, 34, 16, '#fbf0dc', 5) + C(0, -148, 22, '#fbf0dc', 5) },
    { name: 'バケツ', pic: P('M-70 -56 L-50 -146 H50 L70 -56 Q0 -34 -70 -56Z', '#6f9fcb', 5) + P('M-64 -80 L-58 -104 H58 L64 -80 Q0 -62 -64 -80Z', '#a9c9e4', 0) + E(0, -146, 50, 11, '#8fb7da', 5) + L('M-66 -62 Q0 -200 66 -62', '#8a8f96', 6) },
    { name: 'はっぱの かざり', pic: G('translate(0 -84)', K.leaf(0, 6, 84, 24, -52, '#7cbf63') + K.leaf(0, 6, 84, 24, 52, '#7cbf63') + K.leaf(0, 8, 78, 22, 0, '#8fcb6a') + C(-20, 0, 15, '#e0524a', 4) + C(20, 0, 15, '#e0524a', 4) + C(0, 9, 15, '#e0524a', 4)) }
  ];
  var KAO = [
    { name: 'にこにこ', pic: pair(L('M20 -12 Q34 -32 48 -12', INK, 7) + E(58, 16, 13, 9, '#f6b3bb', 0)) + P('M-34 20 Q0 32 34 20 Q28 50 0 50 Q-28 50 -34 20Z', '#d9534c', 5) + P('M-4 -4 Q30 2 46 12 Q24 18 -2 12 Q-10 4 -4 -4Z', '#ef8a3a', 4) },
    { name: 'まんまる おめめ', pic: pair(C(34, -14, 15, '#3f3a38', 0) + C(29, -20, 5, '#ffffff', 0) + E(60, 14, 12, 8, '#f6b3bb', 0)) + C(0, 10, 11, '#ef8a3a', 4) + E(0, 40, 13, 15, '#d9534c', 5) },
    { name: 'ウインク', pic: L('M-50 -10 Q-34 -28 -18 -10', INK, 7) + C(34, -14, 14, '#3f3a38', 0) + C(30, -19, 4.5, '#ffffff', 0) + pair(E(60, 14, 13, 9, '#f6b3bb', 0)) + P('M-4 -4 Q30 2 46 12 Q24 18 -2 12 Q-10 4 -4 -4Z', '#ef8a3a', 4) + L('M-26 28 Q4 54 32 24', INK, 7) }
  ];
  function muffler(col, deco) {
    return P('M34 86 L74 78 L88 168 L46 174Z', col, 5) + L('M50 160 L82 155', deco, 8) +
      P('M-82 48 Q0 98 82 48 Q100 72 84 90 Q0 134 -84 90 Q-100 72 -82 48Z', col, 5) + L('M-58 72 L-62 94 M-22 84 L-24 106 M20 84 L22 106 M58 72 L62 94', deco, 8);
  }
  var MUFFLER = [
    { name: 'あか', pic: muffler('#d9605a', '#fbf0dc') },
    { name: 'みどり', pic: muffler('#6fae7f', '#f7e08a') },
    { name: 'むらさき', pic: muffler('#a58bc9', '#f6d3e0') }
  ];
  function yukidaruma(g) {
    var GY = 580;
    g.view(0, 60, 1000, 560);
    g.bg(mountains(430) + P('M-1500 430 Q-600 396 100 430 T1500 420 T2500 430 V2000 H-1500Z', '#f4f9fc', 0));
    yukiFuru(g);
    var trees = [0, 1, 2, 3, 4].map(function (i) { var e = g.add(tree(150 + i % 3 * 34)); e.style.transition = 'opacity 0.8s'; return e; });
    var bumps = [0, 1, 2, 3, 4, 5].map(function (i) { return g.add(L(i % 2 ? 'M-60 0 Q0 -16 60 0' : 'M-34 0 Q0 -10 34 0', '#cfe0ea', 7)); });
    var sh = g.add(kage(0, 0, 100, 14)), ball = g.add('');
    var scr = 0, v = 0, act = false, rolling = true, ang = 0, r = 26, bx = 500;
    ball.innerHTML = C(0, 0, 100, YUKI, 5) + L('M-62 -34 Q-36 -66 0 -68 M34 58 Q58 44 66 16 M-30 30 Q-14 44 8 40', KAGE, 10) + C(36, -30, 7, KAGE, 0) + C(-50, 14, 6, KAGE, 0);
    g.each(function (dt, t) {
      v += ((rolling && act ? 230 : 0) - v) * Math.min(1, dt * 3);     // やめても、ゆっくり とまる
      scr += v * dt;
      ang += v * dt / r * 57.3;
      trees.forEach(function (e, i) {
        var x = ((i * 330 - scr * 0.6) % 1650 + 1650) % 1650 - 320;
        g.put(e, x, 444 + i % 2 * 14);
        e.style.opacity = !rolling && Math.abs(x - 500) < 190 ? 0 : 1;      // ゆきだるまの うしろに かくれる 木は けす
      });
      bumps.forEach(function (e, i) { g.put(e, ((i * 290 - scr) % 1740 + 1740) % 1740 - 360, 500 + (i * 53) % 110); });
      if (rolling) {
        g.put(sh, bx, GY, 0, r / 100);
        g.put(ball, bx, GY - r + (act ? -Math.abs(Math.sin(t * 7)) * 4 : 0), ang + (act ? 0 : Math.sin(t * 1.8) * 3), r / 100);
      }
    });
    function roll(R1, text, say, done) {
      r = 26; bx = 500; rolling = true;
      g.text(text, say);
      g.nobasu({
        target: { get x() { return 500; }, get y() { return GY - Math.max(r, 70); }, get r() { return Math.max(96, r * 1.1); } }, need: YUKI_SEC,
        onMove: function (p, a) { act = a; r += (26 + (R1 - 26) * p - r) * 0.15; },
        onDone: function () { act = false; var r0 = r; g.tween(0.6, function (p) { r = lerp(r0, R1, p); }, function () { g.oto('pon'); g.after(0.7, done); }); }
      });
    }
    roll(140, 'ゆきだまを ころがそう', g.byHow({
      yubi: 'おして いると、ゆきだまが ころがって おおきく なるよ', koe: 'こえを だすと、ゆきだまが ころがって おおきく なるよ', me: 'ゆきだまを みて いると、ころがって おおきく なるよ' }),
    function () {
      g.text('おおきな からだが できた！', 'からだが できたよ');
      g.tween(1.6, function (p) { bx = 500 - 800 * ease(p); ang -= 2; }, function () {
        roll(104, 'つぎは あたま', 'つぎは、あたまを つくろう', build);
      });
    });
    function build() {
      rolling = false;
      var man = g.add('<g></g><g></g><g></g><g></g>');      // うで・からだ・あたま・かざり
      var arms = man.childNodes[0], head = man.childNodes[2], deco = man.childNodes[3];
      man.childNodes[1].innerHTML = C(0, -140, 140, YUKI, 5) + L('M-104 -108 Q-92 -50 -44 -26', KAGE, 12) + C(0, -160, 9, '#6b5a4c', 0) + C(0, -116, 9, '#6b5a4c', 0) + C(0, -72, 9, '#6b5a4c', 0);
      var x = -300, hx = 500, hy = GY - 104, hr = 104, done = false;
      g.text('からだに のせるよ', null);
      ball.innerHTML = '';
      head.innerHTML = C(0, 0, 92, YUKI, 5) + L('M-68 26 Q-56 54 -28 68', KAGE, 10);
      g.each(function (dt, t) {
        if (done) return;
        g.put(man, x, GY);
        g.put(head, hx - x, hy - GY, 0, hr / 92);
        g.put(sh, x, GY, 0, 1.4);
      });
      g.tween(1.5, function (p) { x = lerp(-300, 500, ease(p)); hx = 500; hy = lerp(GY - 104, GY - 460, ease(Math.min(1, p * 1.5))); hr = lerp(104, 92, p); }, function () {
        g.tween(0.6, function (p) { hy = lerp(GY - 460, GY - 338, p * p); }, function () { g.oto('pon'); g.after(0.6, function () { kimeru(0); }); });
      });
      // ぼうし → かお → マフラー を 3つずつから
      var STEP = [['どの ぼうしに する？', BOUSHI, 0.88, 80], ['どんな かおに する？', KAO, 1.35, 0], ['どの マフラーに する？', MUFFLER, 1, -84]];
      function kimeru(i) {
        if (i >= STEP.length) { owari(); return; }
        var s = STEP[i];
        g.text(s[0]);
        g.choose({ y: 270, cards: s[1].map(function (c) { return { name: c.name, pic: G('translate(0 ' + s[3] + ')', c.pic), s: s[2] }; }), onPick: function (j) {
          var e = g.add(s[1][j].pic, null, deco);
          g.text(s[1][j].name, s[1][j].name);
          g.tween(0.6, function (p) { g.put(e, 0, -338 - 160 * (1 - p) * (1 - p)); }, function () { g.oto('pon'); g.after(1, function () { kimeru(i + 1); }); });
        } });
      }
      function owari() {
        done = true;
        // きの うで（みぎの うでを ふる）
        var te = L('M0 0 L92 -34 M62 -23 L78 -58 M72 -27 L104 -8', INK, 17) + L('M0 0 L92 -34 M62 -23 L78 -58 M72 -27 L104 -8', '#a8754c', 9);
        var a = g.add(te, null, arms), b = g.add(G('scale(-1 1)', te), null, arms);
        g.each(function (dt, t) {
          g.put(man, 500, GY - Math.abs(Math.sin(t * 2.2)) * 10, Math.sin(t * 1.6) * 3);
          g.put(a, 118, -196, -24 + Math.sin(t * 5) * 22);
          g.put(b, -118, -190, 12 + Math.sin(t * 1.6) * 5);
        });
        g.finish({ text: 'ゆきだるまが てを ふって いるよ！' });
      }
    }
  }

  // =========================================================
  // 2. おにを わらわせよう（あいず）
  // =========================================================
  // かお：h＝0（おこった かお）〜 1（大わらい）
  function oniKao(h) {
    var rot = lerp(17, -16, Math.min(1, h * 1.5)), by = lerp(-44, -56, h);
    var s = [-1, 1].map(function (d) { return G('translate(' + d * 40 + ' ' + by.toFixed(1) + ') rotate(' + (rot * d).toFixed(1) + ')', R(-23, -6, 46, 12, 6, '#5b3f32', 0)); }).join('');
    if (h < 0.65) s += pair(C(38, -18, 17, '#ffffff', 4) + C(35, -16, 8, INK, 0));
    else s += pair(L('M20 -12 Q38 -36 56 -12', INK, 8));
    s += E(0, 6, 13, 9, '#d9705f', 4) + pair(E(66, 14, 16, 10, '#d9605a', 0).replace('/>', ' opacity="' + (0.25 + h * 0.55).toFixed(2) + '"/>'));
    if (h < 0.55) {
      var c = lerp(-16, 24, h / 0.55);
      s += L('M-32 ' + (40 - c / 3).toFixed(1) + ' Q0 ' + (40 + c).toFixed(1) + ' 32 ' + (40 - c / 3).toFixed(1), INK, 7);
    } else {
      var o = lerp(20, 50, (h - 0.55) / 0.45), w = lerp(38, 52, (h - 0.55) / 0.45);
      s += P('M' + -w + ' 26 Q0 40 ' + w + ' 26 Q' + (w * 0.8) + ' ' + (30 + o) + ' 0 ' + (32 + o) + ' Q' + -w * 0.8 + ' ' + (30 + o) + ' ' + -w + ' 26Z', '#b9403c', 5) +
        pair(P('M' + (w * 0.42) + ' 32 L' + (w * 0.58) + ' 46 L' + (w * 0.74) + ' 30Z', '#ffffff', 3));
    }
    return s;
  }
  function mame() { return E(0, 0, 21, 16, '#e0b878', 4.5) + L('M-7 -5 Q2 -9 10 -4', '#b98a48', 4); }
  function oni(g) {
    var OX = 500, OY = 484;
    g.view(0, 40, 1000, 590);
    // にわ（しょうじの ある 家の まえ）
    var s = R(-1500, -1500, 4000, 2000, 0, '#f3e6d2', 0) + R(-1500, 440, 4000, 2000, 0, '#dcc9a4', 0) + R(-1500, 428, 4000, 16, 0, '#b98d62', 0);
    [90, 690].forEach(function (x) {
      s += R(x, 120, 220, 308, 4, '#c79a6c', 5) + R(x + 14, 134, 192, 280, 2, '#fffdf6', 3) + L('M' + (x + 78) + ' 134 V414 M' + (x + 142) + ' 134 V414 M' + (x + 14) + ' 204 H' + (x + 206) + ' M' + (x + 14) + ' 274 H' + (x + 206) + ' M' + (x + 14) + ' 344 H' + (x + 206), '#c79a6c', 5);
    });
    g.bg(s);
    var RED = '#ef8f7f';
    g.add(kage(OX, OY + 8, 150, 16));
    var body = g.add('<g></g><g></g><g></g>');
    var ude = body.childNodes[0], kao = body.childNodes[2];
    var kami = '';
    [[-74, -40], [-58, -74], [-26, -94], [10, -98], [44, -86], [70, -56], [82, -22], [-84, -8]].forEach(function (p) { kami += C(p[0], p[1], 25, '#6b4a3a', 5); });
    body.childNodes[1].innerHTML =
      P('M-52 -60 L-56 -6 Q-58 6 -40 6 H-14 L-8 -44 H8 L14 6 H40 Q58 6 56 -6 L52 -60Z', RED, 5) +
      P('M-82 -140 Q-94 -48 -60 -44 H60 Q94 -48 82 -140 Q74 -190 0 -190 Q-74 -190 -82 -140Z', RED, 5) +
      P('M-86 -98 Q0 -72 86 -98 L78 -46 Q62 -26 28 -30 L0 -46 L-28 -30 Q-62 -26 -78 -46Z', '#f7d64a', 5) + L('M-58 -78 L-46 -58 M-20 -74 L-14 -58 M22 -74 L16 -58 M58 -78 L48 -58', '#8a5f34', 8) +
      C(0, -112, 4, '#c9604f', 0);
    var HEAD = G('translate(0 -252)', P('M-50 -84 L-38 -142 L-10 -96Z', '#f7d64a', 5) + P('M50 -84 L38 -142 L10 -96Z', '#f7d64a', 5) + L('M-42 -112 L-26 -106 M42 -112 L26 -106', '#d9a23a', 5) + kami +
      E(0, 0, 92, 84, RED, 5) + [[-54, -56], [-20, -70], [18, -70], [52, -56]].map(function (p) { return C(p[0], p[1], 21, '#6b4a3a', 0); }).join('') + hl(-62, -4, 6, 10, 20));
    var hand = P('M0 -12 Q34 -4 58 10 Q78 14 76 30 Q66 46 48 36 Q22 28 -4 16Z', RED, 5);
    var ur = g.add(hand, null, ude), ul = g.add(G('scale(-1 1)', hand), null, ude);
    var h = 0, hTo = 0, kusu = 0, hop = 0, last = -1, end = false;
    g.each(function (dt, t) {
      h += (hTo - h) * Math.min(1, dt * 2.5);
      kusu = Math.max(0, kusu - dt * 0.9);
      if (Math.abs(h - last) > 0.004) { last = h; kao.innerHTML = HEAD + G('translate(0 -246)', oniKao(h)); }
      var y = end ? Math.abs(Math.sin(t * 4)) * 22 : 0;
      g.put(body, OX + Math.sin(t * 9) * 7 * kusu, OY - hop - y, Math.sin(t * (end ? 4 : 1.6)) * (end ? 5 : 1.6), 1 + Math.sin(t * 1.8) * 0.008);
      var a = end ? -46 + Math.sin(t * 8) * 14 : lerp(34, 4, h) + Math.sin(t * 9) * 12 * kusu;
      g.put(ur, 74, -150, a);
      g.put(ul, -74, -150, -a);
    });
    // ます（まめの いれもの）。ひだり → まんなか → みぎへ うつる
    var MX = { left: 170, center: 500, right: 830 };
    var masu = g.add('<g></g>' + P('M-74 -34 H74 L64 44 H-64Z', '#e3bd86', 5) + L('M-68 6 H68', '#c99a5e', 4));
    var naka = masu.firstChild;
    naka.innerHTML = [[-40, -40], [0, -48], [40, -40], [-20, -56], [22, -56]].map(function (p) { return G('translate(' + p[0] + ' ' + p[1] + ')', mame()); }).join('');
    var mx = MX.left, my = 566;
    g.put(masu, mx, my);
    var pos = { x: mx, y: my - 80, r: 92, dir: 'left' };
    var tobu = g.add(mame(), 'main'), wait = true;
    g.each(function (dt, t) { if (wait) g.put(tobu, pos.x, pos.y - 10 + Math.sin(t * 2.2) * 8, Math.sin(t * 1.5) * 12, 1.5); });
    function dirOf(i) { var q = i / MAME; return q < 0.3 ? 'left' : q < 0.7 ? 'center' : 'right'; }
    function move(i, fn) {
      var d = dirOf(i);
      if (d === pos.dir) { fn(); return; }
      var x0 = pos.x;
      pos.dir = d;
      g.tween(0.8, function (p) { pos.x = lerp(x0, MX[d], ease(p)); g.put(masu, pos.x, my); }, fn);
    }
    function next(i) {
      if (i >= MAME) { owari(); return; }
      wait = true;
      tobu.innerHTML = mame();
      move(i, function () { g.aizu({ target: pos, onFire: function () { nageru(i); } }); });
    }
    function nageru(i) {
      wait = false;
      var x0 = pos.x, y0 = pos.y - 10, x1 = OX + (Math.random() * 80 - 40), y1 = OY - 128;
      g.tween(1.1, function (p) {     // ふんわり とんで、おなかに ぽふっ
        g.put(tobu, lerp(x0, x1, p), lerp(y0, y1, p) - Math.sin(p * Math.PI) * 110, p * 260, 1.5 - p * 0.3);
      }, function () {
        tobu.innerHTML = '';
        kusu = 1;
        hTo = (i + 1) / MAME * 0.92;
        g.oto('pon');
        // まめは あしもとに ころん
        var m = g.add(mame()), sd = i % 2 ? 1 : -1, gx = OX + sd * (112 + (i % 5) * 26), gy = OY + 14 + (i % 3) * 12;
        masu.parentNode.insertBefore(m, masu);
        g.tween(0.7, function (p) { g.put(m, lerp(x1, gx, p), lerp(y1, gy, p) - Math.sin(p * Math.PI) * 60, p * 300 * sd); });
        if (i === 2) g.text('あれ？ くすぐったい みたい');
        if (i === 6) g.text('にこっと してきたよ');
        g.after(0.9, function () { next(i + 1); });
      });
    }
    function owari() {
      hTo = 1;
      masu.innerHTML = '';
      g.text('わっはっは！', null);
      g.oto('warau');
      end = true;
      g.after(1.6, function () { g.finish({ text: 'おにさんが おおわらい！' }); });
    }
    g.text('まめで おにを わらわせよう', g.byHow({
      yubi: 'おすと、まめが とんで いくよ。おにさんを わらわせよう', koe: 'こえを だすと、まめが とんで いくよ。おにさんを わらわせよう', me: 'まめを みつめると、とんで いくよ。おにさんを わらわせよう' }));
    next(0);
  }

  // =========================================================
  // 3. ゆきの したから こんにちは（えらぶ・のばす）
  // =========================================================
  // なかま：あしもとが 0,0。高さは 160 くらいまで
  function karada(col, belly) { return E(0, -36, 42, 38, col, 5) + E(0, -30, 25, 25, belly, 0) + pair(E(20, -4, 16, 9, col, 4.5)); }
  function kaoS(y) { return K.face(0, y, 2.1); }
  var NAKAMA = [
    { name: 'うさぎさん', svg: pair(E(20, -132, 11, 29, '#fffdf7', 5, 8) + E(20, -130, 5, 19, '#f7c3cc', 0, 8)) + karada('#fffdf7', '#fdf1ea') + E(0, -84, 40, 35, '#fffdf7', 5) + kaoS(-86) },
    { name: 'きつねさん', svg: P('M30 -20 Q84 -20 78 -72 Q66 -84 58 -66 Q54 -40 26 -36Z', '#eda45c', 5) + P('M78 -72 Q66 -84 58 -66 Q66 -56 77 -60Z', '#fffaf0', 4) + pair(P('M12 -112 L36 -148 L44 -94Z', '#eda45c', 5) + P('M24 -114 L34 -132 L37 -106Z', '#6b4a3a', 0)) + karada('#eda45c', '#fffaf0') +
      P('M-46 -98 Q0 -132 46 -98 Q42 -66 0 -48 Q-42 -66 -46 -98Z', '#eda45c', 5) + pair(P('M5 -60 Q18 -88 42 -84 Q34 -64 2 -51Z', '#fffaf0', 0)) + pair(C(17, -92, 5, INK, 0)) + E(0, -56, 6, 5, INK, 0) },
    { name: 'たぬきさん', svg: E(44, -26, 24, 15, '#a98260', 5, -30) + L('M46 -36 L54 -20', '#6b4a3a', 7) + pair(C(29, -112, 13, '#a98260', 5) + C(29, -111, 6, '#6b4a3a', 0)) + karada('#a98260', '#f4e3c8') + E(0, -84, 44, 35, '#a98260', 5) + pair(E(20, -86, 15, 13, '#6b4a3a', 0, 20) + C(17, -88, 5.5, '#ffffff', 0) + C(17, -87, 3.6, INK, 0)) + E(0, -68, 16, 11, '#f4e3c8', 0) + E(0, -73, 6, 4.5, INK, 0) + L('M-6 -65 Q0 -60 6 -65', INK, 3) },
    { name: 'りすさん', svg: P('M26 -10 Q88 -16 74 -92 Q56 -128 36 -100 Q54 -90 44 -64 Q36 -44 22 -40Z', '#c98a56', 5) + L('M52 -36 Q70 -62 58 -96', '#f0cda0', 8) + pair(P('M14 -112 L26 -138 L36 -104Z', '#c98a56', 5)) + karada('#c98a56', '#fbeeda') + E(0, -84, 38, 33, '#c98a56', 5) + L('M0 -114 V-100', '#8a5a34', 7) + kaoS(-86) },
    { name: 'ふきのとう', svg: pair(P('M0 -2 Q58 -14 60 -70 Q26 -66 0 -22Z', '#8fcb6a', 5) + P('M0 -8 Q50 -40 40 -104 Q8 -84 0 -40Z', '#a6d97e', 5)) + K.ring(0, -98, 8, function () { return C(0, -21, 11, '#fbf6cf', 3.5); }) + C(0, -98, 19, '#f4eda8', 4) + P('M-42 -4 Q-34 -66 0 -72 Q34 -66 42 -4 Q0 10 -42 -4Z', '#b9e394', 5) + kaoS(-38) },
    { name: 'ふくじゅそう', svg: L('M0 0 V-60', INK, 15) + L('M0 0 V-60', '#7cbf63', 8) + K.leaf(0, -8, 58, 15, -62, '#7cbf63') + K.leaf(0, -8, 58, 15, 62, '#7cbf63') + K.leaf(0, -22, 46, 13, -40, '#8fcb6a') + K.leaf(0, -22, 46, 13, 40, '#8fcb6a') +
      K.ring(0, -98, 12, function (i) { return E(0, -34, 12, 21, i % 2 ? '#f9d34a' : '#fbe07a', 3.5); }) + C(0, -98, 26, '#f3b43c', 4) + kaoS(-100) }
  ];
  function yama() {
    return P('M-148 6 Q-146 -92 -84 -138 Q-54 -186 2 -184 Q60 -184 88 -136 Q148 -92 148 6 Q0 24 -148 6Z', '#ffffff', 5) +
      P('M-128 -2 Q-120 -60 -92 -88 Q-90 -30 -40 -4 Q-84 4 -128 -2Z', '#dfebf3', 0) + L('M34 -132 Q56 -122 62 -100 M-20 -60 Q0 -72 22 -62 M70 -42 Q84 -46 96 -38', '#cfe0ea', 7);
  }
  function yukinoshita(g) {
    var XS = [180, 500, 820], DIR = ['left', 'center', 'right'], YG = 392, ZX = [300, 500, 700], ZY = 590;
    g.view(0, 90, 1000, 530);
    g.bg(mountains(300) + P('M-1500 300 Q-500 262 200 300 T1700 292 T2500 300 V2000 H-1500Z', '#f1f7fb', 0) + G('translate(340 316) scale(0.8)', tree(170)) + G('translate(668 312) scale(0.7)', tree(190)) + G('translate(-70 330)', tree(190)) + G('translate(1070 330)', tree(180)));
    yukiFuru(g);
    var haru = g.add('', null, document.getElementById('lyBg'));
    // とけた ところの くさ
    var kusa = XS.map(function (x) { var e = g.add(E(0, 4, 128, 20, '#b9dc9a', 0) + K.leaf(-84, 4, 26, 7, -14, '#7cbf63') + K.leaf(-74, 6, 22, 7, 18, '#8fcb6a') + K.leaf(86, 6, 26, 7, 12, '#7cbf63')); g.put(e, x, YG, 0, 0); return e; });
    var inner = XS.map(function () { return g.add(''); });
    var yamas = XS.map(function (x, i) { return { e: g.add(yama()), x: x, k: 1, i: i, on: false }; });
    var tomo = [];
    g.each(function (dt, t) {
      yamas.forEach(function (y) {
        var b = Math.sin(t * (y.on ? 6 : 1.6) + y.i) * (y.on ? 0.02 : 0.01);      // なかで もぞもぞ
        y.e.setAttribute('visibility', y.k < 0.02 ? 'hidden' : 'visible');
        g.put(y.e, y.x, YG + 6, 0, 0.55 + 0.45 * y.k + b, Math.max(0.001, y.k * (1 - b)));
      });
      tomo.forEach(function (n, i) { if (!n.busy) g.put(n.e, n.x, n.y - Math.max(0, Math.sin(t * (n.fast ? 2.8 : 1.7) - i * 1.1)) * (n.fast ? 46 : 8), Math.sin(t * 1.5 + i) * 3, n.s); });
    });
    // どうぶつと 花が どちらも 出る ように えらぶ
    var ani = shuffle(NAKAMA.slice(0, 4)), hana = shuffle(NAKAMA.slice(4));
    var who = shuffle([ani[0], ani[1], hana[0]]);

    function round(k) {
      if (k) g.text('つぎは どの ゆきやま？');
      else g.text('どの ゆきやまに する？', 'ゆきの したに、だれか いるよ。どの ゆきやまに する？');
      g.erabu({ items: XS.map(function (x) { return { x: x, y: YG - 88, r: 128 }; }), onPick: function (i) { g.oto('kimaru'); tokasu(k, i); } });
    }
    function tokasu(k, i) {
      var y = yamas[i], n = who[k];
      inner[i].innerHTML = n.svg;
      g.put(inner[i], XS[i], YG);
      y.on = true;
      g.text('ゆきを とかそう', g.byHow({ yubi: 'おして いると、ゆきが とけるよ', koe: 'こえを だすと、ゆきが とけるよ', me: 'ゆきやまを みて いると、とけるよ' }));
      g.nobasu({
        target: { x: XS[i], y: YG - 88, r: 128, dir: DIR[i] }, need: TOKASU_SEC,
        onMove: function (p) { y.k += (1 - 0.8 * p - y.k) * 0.15; g.put(kusa[i], XS[i], YG, 0, p); },
        onDone: function () {
          var k0 = y.k;
          g.tween(0.7, function (p) { y.k = k0 * (1 - p); }, function () {
            y.k = 0; y.on = false;
            g.oto('pyon');
            g.text(n.name + '、こんにちは！');
            g.tween(0.7, function (p) { g.put(inner[i], XS[i], YG - Math.sin(p * Math.PI) * 46); }, function () { g.after(1.1, function () { mae(k, i, n); }); });
          });
        }
      });
    }
    // まえに 出て きて ならぶ。あいた ところには また ゆきが つもる
    function mae(k, i, n) {
      var m = { e: g.add(n.svg), x: ZX[k], y: ZY, s: 0.95, busy: true };
      inner[i].innerHTML = '';
      tomo.push(m);
      g.tween(1, function (p) {
        g.put(m.e, lerp(XS[i], m.x, ease(p)), lerp(YG, ZY, ease(p)) - Math.sin(p * Math.PI) * 70, 0, lerp(1, m.s, p));
        if (k < 2) { yamas[i].k = ease(p); g.put(kusa[i], XS[i], YG, 0, 1 - p); }
      }, function () {
        m.busy = false;
        g.oto('pon');
        g.after(0.7, function () { if (k < 2) round(k + 1); else owari(); });
      });
    }
    function owari() {
      // のこりの ゆきも とけて、みんなが まんなかに そろう
      var k0 = yamas.map(function (y) { return y.k; });
      haru.innerHTML = P('M-1500 318 Q-500 280 200 318 T1700 310 T2500 318 V2000 H-1500Z', '#cfe6b4', 0) + [[90, 420], [250, 372], [770, 380], [920, 440], [130, 560], [880, 580]].map(function (p) { return G('translate(' + p[0] + ' ' + p[1] + ')', K.leaf(0, 0, 26, 7, -16, '#8fcb6a') + K.leaf(4, 0, 24, 7, 18, '#7cbf63')); }).join('');
      haru.setAttribute('opacity', 0);
      g.tween(2, function (p) {
        haru.setAttribute('opacity', p.toFixed(2));
        yamas.forEach(function (y, i) { y.k = k0[i] * (1 - p); g.put(kusa[i], XS[i], YG, 0, 1); });
        tomo.forEach(function (m, i) { m.x = lerp(ZX[i], [215, 500, 785][i], ease(p)); m.y = lerp(ZY, 560, p); m.s = lerp(0.95, 1.75, ease(p)); });
      }, function () {
        tomo.forEach(function (m) { m.fast = true; });
        g.finish({ text: 'みんな そろったね！' });
      });
    }
    round(0);
  }

  window.Tsuki.add(2, {
    yukidaruma: { start: yukidaruma },
    oni: { start: oni },
    yukinoshita: { start: yukinoshita }
  });
})();
