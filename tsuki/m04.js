// まいつきの あそび：4がつ（さくら まんかい・ちょうちょの おさんぽ・はるの どうぶつでんしゃ）
// 絵は すべて オリジナル（部品は ../kisetsu/e-kit.js の KE と buhin.js）。でんしゃは 実在の 車両に 似せない
(function () {
  'use strict';
  var K = window.KE, B = window.TsukiBuhin;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, INK = K.INK, at = B.at;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var SAKURA_SEC = 4;       // えだ 1つが まんかいに なるのに いる 長さ（びょう。ぜんぶ たして）
  var HANA_KAI = 8;         // ちょうが 花へ いく 回数
  var EKI_SEC = 5;          // でんしゃが つぎの えきまで はしる 時間（びょう）

  function ease(p) { return p * p * (3 - 2 * p); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function kage(x, y, rx, ry) { return E(x, y, rx, ry, INK, 0).replace('/>', ' opacity="0.13"/>'); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function kusa(x, y) { return at(x, y, K.leaf(-4, 0, 22, 6, -18, '#8fcb6a') + K.leaf(4, 0, 22, 6, 18, '#9dd47a')); }
  function sora() { return R(-1500, -1500, 4000, 2400, 0, '#d6edf8', 0) + at(170, 110, K.cloud(0, 0, 1.5)) + at(850, 90, K.cloud(0, 0, 1.3)); }
  // ひらひら まう 花びら（ゆっくり）
  function hanabira(g, n, ly) {
    for (var i = 0; i < n; i++) (function (i) {
      var e = g.add(K.petal(0, 6, 1.9 + i % 3 * 0.4), ly || 'top'), y = -120 - Math.random() * 760, x = i * 1200 / n - 100, v = 42 + Math.random() * 30, k = Math.random() * 6;
      g.each(function (dt, t) { y += v * dt; if (y > 820) y = -140; g.put(e, x + Math.sin(t * 0.8 + k) * 44, y, t * 38 + k * 60); });
    })(i);
  }

  // =========================================================
  // 1. さくら まんかい（えらぶ・のばす）
  // =========================================================
  function sakuraHana() { return K.ring(0, 0, 5, function () { return E(0, -11, 8.5, 11, '#fde2e8', 1.1); }) + C(0, 0, 5.5, '#ee92a8', 0) + C(0, 0, 2, '#fff2c4', 0); }
  function sakura(g) {
    g.view(0, 10, 1000, 570);
    var s = sora() + P('M-1500 440 Q-500 380 300 432 T1700 420 T2500 440 V2000 H-1500Z', '#cfe6b0', 0) + P('M-1500 500 Q-500 476 300 500 T1700 494 T2500 500 V2000 H-1500Z', '#b4d98f', 0);
    for (var i = -10; i < 22; i++) s += kusa(i * 84 + 30, 520 + ((i * 37) % 90 + 90) % 90);
    g.bg(s);
    var ki = 'M500 548 Q492 440 500 350 M500 420 Q420 330 250 262 M500 420 Q580 330 750 262 M500 380 V186 M330 300 L262 214 M280 274 L160 250 M210 256 L160 190 M670 300 L738 214 M720 274 L840 250 M790 256 L840 190 M500 270 L430 196 M500 250 L572 180';
    g.add(kage(500, 552, 130, 14) + L(ki, INK, 32) + L(ki, '#a07c66', 24) + P('M452 556 Q482 520 478 420 H522 Q518 520 548 556 Q500 540 452 556Z', '#a07c66', 0) + L('M452 556 Q482 520 482 450 M548 556 Q518 520 518 450', INK, 5));
    var EDA = [{ n: 'ひだりの えだ', x: 205, y: 222, dir: 'left' }, { n: 'まんなかの えだ', x: 500, y: 168, dir: 'center' }, { n: 'みぎの えだ', x: 795, y: 222, dir: 'right' }];
    EDA.forEach(function (e, k) {
      e.done = false; e.on = false; e.cp = 0; e.cto = 0; e.g = g.add('<g></g><g></g>');
      // まんかいの とき、花の うしろに 出る ふんわりした ももいろ
      e.g.firstChild.innerHTML = [[-78, 14, 56], [78, 14, 56], [-34, -34, 60], [38, -36, 58], [0, 34, 62]].map(function (p) { return C(p[0], p[1], p[2], '#f8c9d4', 5); }).join('') + E(0, 0, 112, 60, '#f8c9d4', 0);
      e.g.firstChild.setAttribute('opacity', 0);
      var n = 19;
      e.f = [];
      e.kumo = e.g.firstChild;
      for (var i = 0; i < n; i++) {
        var a = i * 2.4 + k, q = Math.sqrt((i + 0.5) / n);
        var f = { e: g.add('', null, e.g.lastChild), x: Math.cos(a) * q * 122, y: Math.sin(a) * q * 78, s: 0, open: false, r: i * 47 };
        f.e.innerHTML = '<g>' + C(0, 0, 8, '#ee92a8', 3) + '</g>';      // つぼみ
        g.put(f.e, f.x, f.y);
        e.f.push(f);
      }
      // つぼみの ついた ほそい えだ
      e.eda = g.add(L(e.f.map(function (f) { return 'M' + (f.x * 0.42).toFixed(0) + ' ' + (f.y * 0.35 + 22).toFixed(0) + ' L' + f.x.toFixed(0) + ' ' + f.y.toFixed(0); }).join(' '), '#8a6a56', 5));
      e.g.insertBefore(e.eda, e.g.firstChild);
      e.f = shuffle(e.f);
      g.put(e.g, e.x, e.y);
    });
    g.each(function (dt, t) {
      EDA.forEach(function (e, k) {
        g.put(e.g, e.x, e.y, Math.sin(t * 1.2 + k) * (e.on ? 2 : 0.8));
        if (Math.abs(e.cto - e.cp) > 0.005) { e.cp += (e.cto - e.cp) * Math.min(1, dt * 2); e.kumo.setAttribute('opacity', e.cp.toFixed(2)); }
        e.f.forEach(function (f) { if (f.open && f.s < 1) { f.s = Math.min(1, f.s + dt * 2.2); g.put(f.e, f.x, f.y, f.r, (1.15 + (f.r % 5) * 0.07) * (f.s + Math.sin(f.s * Math.PI) * 0.18)); } });
      });
    });
    function round() {
      var n = EDA.filter(function (e) { return !e.done; });
      if (!n.length) { g.after(1, owari); return; }
      if (n.length === 1) { saku(n[0], 'さいごは ' + n[0].n); return; }
      g.text(n.length === 3 ? 'どの えだに さかせる？' : 'つぎは どの えだ？');
      g.erabu({ items: n.map(function (e) { return { x: e.x, y: e.y, r: 122 }; }), dirs: n.map(function (e) { return e.dir; }), onPick: function (i) { g.oto('kimaru'); saku(n[i], n[i].n, n.length === 3); } });
    }
    function saku(e, t, first) {
      g.text(t, first ? g.byHow({ yubi: 'おして いると、さくらが さくよ', koe: 'こえを だすと、さくらが さくよ', me: 'えだを みて いると、さくらが さくよ' }) : undefined);
      g.nobasu({
        target: { x: e.x, y: e.y, r: 126, dir: e.dir }, need: SAKURA_SEC,
        onMove: function (p, a) {
          e.on = a; e.cto = p * 0.5;
          e.f.forEach(function (f, i) { if (!f.open && p * e.f.length > i + 0.2) { f.open = true; f.e.innerHTML = sakuraHana(); g.put(f.e, f.x, f.y, f.r, 0.2); } });
        },
        onDone: function () {
          e.on = false; e.done = true; e.cto = 1;
          e.f.forEach(function (f) { if (!f.open) { f.open = true; f.e.innerHTML = sakuraHana(); g.put(f.e, f.x, f.y, f.r, 0.2); } });
          g.oto('pyon');
          g.text('きれいに さいたね', null);
          g.after(1.4, round);
        }
      });
    }
    function owari() {
      hanabira(g, 22);
      g.finish({ text: 'さくらが まんかい！' });
    }
    round();
  }

  // =========================================================
  // 2. ちょうちょの おさんぽ（えらぶ・あいず）
  // =========================================================
  // 花：ねもとが 0,0。あたま（hd）の まんなかは 0,-110
  function kuki() { return L('M0 0 V-104', INK, 12) + L('M0 0 V-104', '#7cbf63', 7) + K.leaf(0, -4, 66, 14, -34, '#8fcb6a') + K.leaf(0, -4, 58, 14, 36, '#7cbf63'); }
  function tulip(c, d) { return P('M-34 -28 Q-40 28 0 32 Q40 28 34 -28 L16 -10 L0 -36 L-16 -10Z', c, 4.5) + P('M-16 -10 Q-18 18 0 30 Q18 18 16 -10 L0 -36Z', d, 3.5); }
  function maru(n, rx, ry, r, c, m, mr) { return K.ring(0, 0, n, function () { return E(0, -r, rx, ry, c, 3.5); }) + C(0, 0, mr, m, 3.5); }
  var HANA = [
    { n: 'あかい チューリップ', h: tulip('#e8736b', '#f09a90') },
    { n: 'たんぽぽ', h: maru(14, 7, 17, 22, '#f9d34a', '#f3b43c', 14) },
    { n: 'しろい マーガレット', h: maru(11, 9, 18, 24, '#fffdf7', '#f3c94f', 13) },
    { n: 'あおい ネモフィラ', h: maru(5, 18, 19, 19, '#8dbbe8', '#fffdf7', 14) + K.ring(0, 0, 5, function () { return C(0, -8, 2.6, '#4a4a78', 0); }) },
    { n: 'きいろい チューリップ', h: tulip('#f6cf56', '#fbe28d') },
    { n: 'れんげそう', h: maru(9, 9, 17, 20, '#e79ac4', '#fbe3ef', 13) },
    { n: 'オレンジの ポピー', h: maru(4, 25, 21, 18, '#f3a052', '#f8e07a', 13) },
    { n: 'むらさきの すみれ', h: E(-15, -16, 16, 19, '#a58bd0', 3.5, -24) + E(15, -16, 16, 19, '#a58bd0', 3.5, 24) + E(-20, 8, 16, 13, '#b9a2dd', 3.5, 20) + E(20, 8, 16, 13, '#b9a2dd', 3.5, -20) + E(0, 16, 17, 20, '#c9b6e6', 3.5) + C(0, 2, 7, '#f8dc7a', 2.5) }
  ];
  function osanpo(g) {
    var GY = 556, XS = [180, 500, 820], S = 1.3, HY = GY - 110 * S;
    g.view(0, 30, 1000, 550);
    var s = sora() + P('M-1500 250 Q-500 190 300 240 T1700 226 T2500 250 V2000 H-1500Z', '#cfe6b0', 0) + P('M-1500 460 Q-500 436 300 460 T1700 452 T2500 460 V2000 H-1500Z', '#b4d98f', 0);
    for (var i = -10; i < 22; i++) s += kusa(i * 84 + 20, 482 + ((i * 41) % 80 + 80) % 80);
    g.bg(s);
    var no = g.add('');      // うしろの 花ばたけ
    var naru = shuffle(HANA), tsugi = 3, pops = [];
    var slots = XS.map(function (x, i) {
      var o = { x: x, i: i, e: g.add('<g>' + kuki() + '</g><g><g></g></g>'), up: 1, hd: 0.5, on: 0 };
      o.set = function (h) { o.h = h; o.e.lastChild.firstChild.innerHTML = h.h; };
      o.set(naru[i]);
      return o;
    });
    var cho = B.mkCho(g, '#f7bccb', '#ee92a8', true);
    var cx = 500, cy = 130, fly = true, cr = 0;
    g.each(function (dt, t) {
      slots.forEach(function (o) {
        g.put(o.e, o.x, GY, Math.sin(t * 1.3 + o.i * 2) * 2.5, S, S * Math.max(0.01, o.up));
        g.put(o.e.lastChild, 0, -110, 0, o.hd * (1 + Math.sin(t * 2 + o.i) * 0.03));
      });
      pops = pops.filter(function (p) { p.t += dt; var q = Math.max(0, Math.min(1, p.t / 0.6)); g.put(p.e, p.x, p.y, 0, Math.max(0.01, p.s * (q + Math.sin(q * Math.PI) * 0.25))); return q < 1; });
      cho.wing(fly ? 0.68 + Math.sin(t * 9) * 0.32 : 0.6 + Math.sin(t * 2.4) * 0.3);
      g.put(cho.e, cx + (fly ? Math.sin(t * 1.4) * 12 : 0), cy + (fly ? Math.sin(t * 2.2) * 10 : 0), cr + Math.sin(t * 1.3) * 4, 1.15);
    });
    // 花ばたけに おなじ 花が ふえる（k：なんかいめ）
    function fuyasu(k, h) {
      var x0 = [500, 190, 810, 345, 655, 60, 940, 500][k], y0 = [380, 350, 350, 300, 300, 400, 400, 286][k];
      [[0, 0], [-74, 26], [72, 22], [-40, -26], [44, -24], [4, 44], [-112, -4], [110, -6]].forEach(function (d, j) {
        var x = x0 + d[0], y = y0 + d[1] + 24;
        var e = g.add(kuki() + at(0, -110, h.h, 0.95), null, no);
        pops.push({ e: e, x: x, y: y, s: 0.36 + (y - 260) * 0.0008, t: -j * 0.09 });
        g.put(e, x, y, 0, 0.01);
      });
      // たて画面・よこに ひろい 画面の はしにも すこし
      [-1, 1].forEach(function (d) { var e = g.add(kuki() + at(0, -110, h.h, 0.95), null, no), x = 500 + d * (560 + k * 34), y = 340 + (k * 37) % 110; pops.push({ e: e, x: x, y: y, s: 0.42, t: -0.5 }); g.put(e, x, y, 0, 0.01); });
    }
    function round(k) {
      if (k >= HANA_KAI) { yobu(); return; }
      if (k) g.text('つぎは どの はな？', null); else g.text('どの はなに とんで いく？');
      g.erabu({ items: XS.map(function (x) { return { x: x, y: HY, r: 104 }; }), onPick: function (i) {
        var o = slots[i], x0 = cx, y0 = cy, x1 = o.x, y1 = HY - 74;
        g.oto('kimaru');
        fly = true;
        g.tween(1.4, function (p) {
          var q = ease(p);
          cx = lerp(x0, x1, q); cy = lerp(y0, y1, q) - Math.sin(p * Math.PI) * 90; cr = Math.sin(p * Math.PI) * (x1 > x0 + 5 ? 14 : x1 < x0 - 5 ? -14 : 0);
        }, function () {
          fly = false;
          g.oto('pon');
          g.text(o.h.n, null);
          g.tween(0.6, function (p) { o.hd = 0.5 + 0.5 * p + Math.sin(p * Math.PI) * 0.2; }, function () {
            fuyasu(k, o.h);
            g.after(1.1, function () {
              fly = true;
              if (k + 1 >= HANA_KAI) { round(k + 1); return; }
              // さいた 花は うしろの 花ばたけへ。つぎの つぼみが のびる
              g.tween(0.35, function (p) { o.up = 1 - p; cy -= 2; }, function () {
                o.set(naru[tsugi++ % naru.length]); o.hd = 0.5;
                g.tween(0.45, function (p) { o.up = p; });
                round(k + 1);
              });
            });
          });
        });
      } });
    }
    function yobu() {
      var x0 = cx, y0 = cy;
      slots.forEach(function (o) { var a = o.hd; g.tween(0.8, function (p) { o.hd = lerp(a, 1, p); }); });
      g.tween(1.2, function (p) { cx = lerp(x0, 500, ease(p)); cy = lerp(y0, 170, ease(p)); });
      g.text('ともだちの ちょうちょを よぼう');
      g.aizu({ target: { x: 500, y: 170, r: 110, dir: 'center' }, onFire: function () {
        g.oto('pyon');
        g.text('おーい！', null);
        [['#f8dc7a', '#f3b86a', 210, 190], ['#bfe0f3', '#8fbfe0', 790, 180], ['#d5c3ec', '#b9a2dd', 350, 130], ['#cfe6a8', '#a8d482', 655, 125]].forEach(function (c, i) {
          var o = B.mkCho(g, c[0], c[1], true), p = 0, sx = i % 2 ? 1300 : -300;
          g.put(o.e, sx, 100);
          g.each(function (dt, t) {
            p = Math.min(1, p + dt / (2 + i * 0.3));
            o.wing(0.68 + Math.sin(t * 7 + i * 2) * 0.32);
            g.put(o.e, lerp(sx, c[2], ease(p)) + Math.sin(t * 0.9 + i * 2) * 34, c[3] + Math.sin(t * 1.7 + i) * 20, Math.sin(t * 1.1 + i) * 9, 0.9);
          });
        });
        g.after(2.8, function () { g.finish({ text: 'おはなばたけが いっぱい！' }); });
      } });
    }
    round(0);
  }

  // =========================================================
  // 3. はるの どうぶつでんしゃ（あいず）
  // =========================================================
  // のる どうぶつ。s：大きさ
  var KYAKU = B.NAKAMA.slice(0, 4).map(function (n) { return { name: n.name, svg: n.svg, s: 0.86 }; }).concat([
    { name: B.PANDA.name, svg: B.PANDA.svg, s: 0.86 }, { name: B.HITSUJI.name, svg: B.HITSUJI.svg, s: 0.86 },
    { name: B.KAERU.name, svg: B.KAERU.oki, s: 0.66, up: 26 }, { name: B.KUMA.name, svg: B.KUMA.oki, s: 0.68 }
  ]);
  // でんしゃ：せんろの 上が y＝0。まんなか（とびら）が x＝0。はなの もようの まるい でんしゃ（かんがえた もの）
  var SEKI = [-392, -304, -186, -98, 128, 216];      // まどの 中の せき
  function mado(x, y, w, h, r) { return 'M' + (x + r) + ' ' + y + 'h' + (w - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - 2 * r) + 'q0 ' + r + ' ' + -r + ' ' + r + 'h' + -(w - 2 * r) + 'q' + -r + ' 0 ' + -r + ' ' + -r + 'v' + -(h - 2 * r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'Z'; }
  function untenshu() {      // ねこの うんてんしゅさん
    return P('M-28 -20 L-30 -50 L-8 -36Z M28 -20 L30 -50 L8 -36Z', '#f2c078', 4) + E(0, -8, 32, 28, '#f2c078', 4.5) + K.face(0, -8, 1.8) + P('M-28 -26 Q-26 -50 0 -50 Q26 -50 28 -26 Q0 -36 -28 -26Z', '#5b8fc4', 4) + P('M4 -31 Q32 -34 40 -24 Q22 -20 4 -26Z', '#4a6f9c', 3) + C(4, -42, 5, '#f7d64a', 0);
  }
  function shatai() {
    var A = 'M-452 -26 V-168 Q-452 -204 -414 -204 H-92 Q-58 -204 -58 -168 V-26Z', F = 'M-46 -26 V-168 Q-46 -204 -8 -204 H300 Q392 -198 424 -92 Q440 -40 420 -26Z';
    function hole(d, c) { return '<path fill-rule="evenodd" d="' + d + '" fill="' + c + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>'; }
    var hana = function (x, y, k, c) { return at(x, y, K.ring(0, 0, 5, function () { return E(0, -10, 7, 9, c, 0); }) + C(0, 0, 5, '#f8dc7a', 0), k); };
    return hole(A + mado(-434, -182, 172, 94, 18) + mado(-228, -182, 172 - 14, 94, 18), '#a9d8b4') + hole(F + mado(-40, -178, 80, 142, 12) + mado(86, -182, 172, 94, 18) + mado(286, -178, 84, 82, 20), '#f7d58a') +
      L('M-450 -72 H-60', '#fffdf7', 11) + L('M52 -72 H424', '#fffdf7', 11) + hana(-400, -50, 1, '#f5a9bb') + hana(-255, -50, 1, '#fffdf7') + hana(-110, -50, 1, '#f5a9bb') + hana(108, -50, 1, '#f5a9bb') + hana(240, -50, 1, '#fffdf7') +
      C(408, -56, 13, '#fff6c8', 4) + P('M-58 -44 H-46 V-34 H-58Z', '#8a8f96', 4) +
      at(-255, -204, K.leaf(0, 4, 38, 12, -40, '#8fcb6a') + K.leaf(0, 4, 38, 12, 40, '#8fcb6a') + hana(0, -10, 1.3, '#f5a9bb')) + at(172, -204, K.leaf(0, 4, 38, 12, -40, '#8fcb6a') + K.leaf(0, 4, 38, 12, 40, '#8fcb6a') + hana(0, -10, 1.3, '#fffdf7')) +
      R(-446, -30, 382, 14, 5, '#7d6a5c', 4) + R(-40, -30, 458, 14, 5, '#7d6a5c', 4);
  }
  function sakuraKi(k) {
    return L('M0 140 V-190 M0 -120 L-70 -210 M0 -140 L72 -222', INK, 34) + L('M0 140 V-190 M0 -120 L-70 -210 M0 -140 L72 -222', '#a68a78', 24) +
      [[-92, -226, 66], [92, -236, 68], [-34, -296, 74], [44, -300, 70], [0, -226, 74]].map(function (p) { return C(p[0], p[1], p[2], '#f8c9d4', 5); }).join('') + E(0, -252, 112, 66, '#f8c9d4', 0) +
      [[-110, -220], [-62, -262], [-22, -320], [36, -300], [84, -254], [118, -220], [2, -250], [-36, -212], [52, -214]].map(function (p) { return at(p[0], p[1], K.ring(0, 0, 5, function () { return E(0, -9, 6.5, 9, '#ee9fb2', 0); }) + C(0, 0, 4, '#fff2c4', 0), k || 1); }).join('');
  }
  function hayashi(n) { return R(-9, -34, 18, 36, 3, '#a8805c', 4) + E(0, -100, 52, 74, n % 2 ? '#9ccf8a' : '#8cc483', 5) + L('M-16 -84 l8 -10 M10 -110 l8 -10 M-4 -138 l8 -9', '#74ab6b', 5); }
  function kanban(t) {
    return L('M-128 226 V-60 M128 226 V-60', INK, 14) + L('M-128 226 V-60 M128 226 V-60', '#a8805c', 8) + R(-176, -116, 352, 82, 16, '#fffdf7', 5) + R(-166, -52, 332, 9, 4, '#a9d8b4', 0) +
      '<text x="0" y="-65" font-size="44" font-weight="700" text-anchor="middle" fill="' + INK + '">' + t + '</text>';
  }
  function densha(g) {
    var TY = 440, D = 1800, PY = 556;      // せんろの 高さ・えきの あいだ・まって いる ところ
    g.view(0, 44, 1000, 546);
    g.bg(sora() + P('M-1500 330 Q-900 220 -200 300 T1000 270 T2500 320 V2000 H-1500Z', '#cfe6b0', 0) + P('M-1500 396 H2500 V2000 H-1500Z', '#b4d98f', 0));
    var ki = [0, 1, 2, 3, 4, 5].map(function (i) { return g.add(hayashi(i)); });
    // えき：うしろ（かんばん・かざり）と まえ（ホーム）
    var EKI = [
      { n: 'はなの えき', o: [-400, 400].map(function (x) { return [-46, 0, 46].map(function (d, i) { return at(x + d, -24, L('M0 226 V-104', '#7cbf63', 9) + at(0, -110, HANA[[0, 2, 4][i]].h), 0.95); }).join(''); }).join('') },
      { n: 'もりの えき', o: [-430, -330, 340, 440].map(function (x, i) { return at(x, 192, hayashi(i), 2.1); }).join('') },
      { n: 'おかの えき', o: P('M-660 194 Q-420 -310 -180 194Z M190 194 Q430 -290 670 194Z', '#a8d482', 5) + [[-420, -64], [-360, -40], [-480, -36], [430, -52], [380, -28], [500, -34]].map(function (p) { return at(p[0], p[1], HANA[1].h, 0.5); }).join('') },
      { n: 'かわの えき', o: [-420, 420].map(function (x) { return at(x, -40, R(-9, -40, 18, 272, 3, '#a8805c', 4) + E(0, -70, 62, 52, '#a5d68c', 5) + [-44, -22, 0, 22, 44].map(function (d) { return L('M' + d + ' -52 q' + (d / 5) + ' 46 ' + (d / 4) + ' 78', '#7fb96b', 6); }).join('')); }).join('') + E(-570, 200, 130, 13, '#9fd0ee', 0) + E(570, 200, 130, 13, '#9fd0ee', 0) },
      { n: 'さくらの えき', o: [-430, 430].map(function (x) { return at(x, 70, sakuraKi(1), 0.86); }).join('') }
    ];
    EKI.forEach(function (e) { e.ushiro = g.add(at(0, 206, e.o) + at(0, 176, kanban(e.n))); });
    g.add(R(-1500, TY - 6, 4000, 12, 0, '#8a8f96', 4));
    var makura = g.add([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].map(function (i) { return R(i * 90 - 500, TY + 6, 46, 12, 3, '#a8805c', 3); }).join(''));
    // でんしゃ：おく → おきゃくさん → 車体 → とびら → くるま
    var tr = g.add('<g></g><g></g><g></g><g></g><g></g><g></g><g></g>'), q = tr.childNodes;
    q[0].innerHTML = R(-446, -198, 384, 170, 20, '#fff3d6', 0) + R(-42, -198, 326, 170, 20, '#fff3d6', 0) + R(284, -174, 88, 90, 22, '#fff3d6', 0) + L('M-436 -180 H-66 M-36 -180 H270', '#e8cf9f', 5);
    q[2].innerHTML = shatai();
    q[3].innerHTML = q[4].innerHTML = R(0, -178, 40, 142, 6, '#fbe9bd', 4.5) + R(9, -164, 22, 66, 6, '#d6edf8', 3.5);
    var wheels = [-390, -290, -210, -118, 20, 110, 250, 350].map(function (x) { return { x: x, e: g.add(C(0, 0, 22, '#6b5d54', 4.5) + C(0, 0, 9, '#d9cdbd', 3) + L('M-15 0 H-11 M11 0 H15 M0 -15 V-11 M0 11 V15', '#d9cdbd', 4), null, q[5]) }; });
    var uten = g.add(untenshu(), null, q[1]);
    var home = EKI.map(function () { return g.add(R(-560, 470, 1120, 200, 6, '#e6d8bf', 5) + R(-556, 474, 1112, 14, 0, '#fffdf7', 0) + L('M-540 506 H540', '#f3c94f', 8, ' stroke-dasharray="34 20"')); });
    var mae = g.add('');      // ホームの どうぶつ
    var scr = -1150, v = 0, door = 0, noru = [], matsu = [];
    // のる どうぶつは まいかい かわる（1ぴきの えきと 2ひきの えき）
    var who = shuffle(KYAKU).slice(0, 6), kazu = shuffle([1, 2, 1, 2]), w = 0;
    kazu.forEach(function (n, i) {
      for (var j = 0; j < n; j++) { var d = who[w++]; matsu.push({ d: d, eki: i, dx: n === 1 ? 170 : [170, -170][j], e: g.add(d.svg, null, mae), hop: 0, state: 'matsu', k: Math.random() * 6 }); }
    });
    g.each(function (dt, t) {
      [0, 1, 2, 3, 4, 5].forEach(function (i) { g.put(ki[i], ((i * 330 - scr * 0.45) % 1980 + 1980) % 1980 - 490, 404 + (i % 2) * 8, 0, 0.8 + (i % 3) * 0.12); });
      g.put(makura, -(((scr % 90) + 90) % 90), 0);
      EKI.forEach(function (e, i) {
        var x = 500 + i * D - scr, vis = Math.abs(x - 500) < 1800 ? 'visible' : 'hidden';
        e.ushiro.setAttribute('visibility', vis); home[i].setAttribute('visibility', vis);
        g.put(e.ushiro, x, 0); g.put(home[i], x, 0);
      });
      var run = Math.min(1, Math.abs(v) / 300), bob = Math.sin(t * 9) * 2.2 * run + Math.sin(t * 1.8) * 0.8;
      g.put(tr, 500, TY - 14 + bob);
      wheels.forEach(function (o) { g.put(o.e, o.x, -8, scr / 22 * 57.3); });
      g.put(q[3], -40, 0, 0, Math.max(0.12, 1 - door * 0.88), 1);
      g.put(q[4], 40, 0, 0, -Math.max(0.12, 1 - door * 0.88), 1);
      g.put(uten, 328, -106, Math.sin(t * 1.4) * 3);
      noru.forEach(function (n, i) { g.put(n.e, n.x, -50 - (n.d.up || 0) + (n.busy ? 0 : -Math.abs(Math.sin(t * (2 + run * 2) + i)) * 4), Math.sin(t * 1.6 + i) * 3, n.d.s); });
      matsu.forEach(function (n, i) {
        if (n.state === 'matsu') {
          var x = 500 + n.eki * D - scr + n.dx;
          n.e.setAttribute('visibility', Math.abs(x - 500) < 1500 ? 'visible' : 'hidden');
          g.put(n.e, x, PY - Math.max(0, Math.sin(t * 2.6 + n.k)) * 9, Math.sin(t * 1.7 + n.k) * 3, n.d.s * 1.02);
        } else if (n.state === 'mi') g.put(n.e, n.x, n.y - Math.max(0, Math.sin(t * 2.4 + i * 1.1)) * 16, Math.sin(t * 1.5 + i) * 4, n.d.s * 1.06);
      });
    });
    function hashiru(to, sec, done) {
      var s0 = scr, last = scr;
      g.tween(sec, function (p) { scr = lerp(s0, to, ease(p)); v = (scr - last) * 60; last = scr; }, function () { v = 0; done(); });
    }
    function tobira(to, done) { var d0 = door; g.tween(0.8, function (p) { door = lerp(d0, to, ease(p)); }, done); }
    function namae(a) { return a.map(function (n) { return n.d.name; }).join('と '); }
    function tsuku(i) {
      var last = i === EKI.length - 1, a = matsu.filter(function (n) { return n.eki === i && n.state === 'matsu'; });
      g.text(EKI[i].n + (last ? 'に ついたよ' : '。' + namae(a) + 'が いるよ'), i ? undefined : EKI[i].n + '。' + namae(a) + 'が まって いるよ。' + g.byHow({ yubi: 'おすと、ドアが あくよ', koe: 'こえを だすと、ドアが あくよ', me: 'ドアを みつめると、あくよ' }));
      g.aizu({ target: { x: 500, y: TY - 122, r: 92, dir: 'center' }, onFire: function () {
        g.oto('pushu');
        tobira(1, function () { if (last) oriru(); else { g.text(namae(a) + '、どうぞ！', null); nori(i, a, 0); } });
      } });
    }
    function nori(i, a, j) {
      if (j >= a.length) {
        tobira(0, function () {
          g.text('しゅっぱつ しんこう！');
          g.oto('chime');
          g.after(1.1, function () { hashiru((i + 1) * D, EKI_SEC, function () { tsuku(i + 1); }); });
        });
        return;
      }
      var n = a[j], x0 = 500 + n.dx, seat = SEKI[noru.length];
      n.state = 'noru';
      g.tween(1, function (p) {      // とびらの まえへ ぴょん ぴょん
        g.put(n.e, lerp(x0, 500, ease(p)), lerp(PY, TY - 46, p * p) - Math.abs(Math.sin(p * Math.PI * 2)) * 30, 0, lerp(n.d.s * 1.02, n.d.s, p));
      }, function () {
        n.e.remove();
        var m = { d: n.d, e: g.add(n.d.svg, null, q[1]), x: 0, busy: true };
        noru.push(m);
        g.oto('pon');
        g.tween(0.9, function (p) { m.x = lerp(0, seat, ease(p)); }, function () { m.busy = false; });
        g.after(0.7, function () { nori(i, a, j + 1); });
      });
    }
    function oriru() {
      // さくらの えき：みんな おりて、おはなみ
      g.text('さあ、おはなみだ！', null);
      var sheet = g.add(P('M-430 -34 H430 L470 40 H-470Z', '#8fbde0', 5) + L('M-440 -14 H440 M-452 14 H452 M-300 -32 L-326 38 M-150 -32 L-162 38 M0 -32 V38 M150 -32 L162 38 M300 -32 L326 38', '#cfe4f3', 5), null, mae);
      mae.insertBefore(sheet, mae.firstChild);
      sheet.setAttribute('opacity', 0);
      g.tween(0.8, function (p) { sheet.setAttribute('opacity', p.toFixed(2)); g.put(sheet, 500, 552, 0, 0.6 + 0.4 * ease(p), 1); });
      var XS = [110, 266, 422, 578, 734, 890], all = noru.slice(), k = 0;
      matsu = [];
      (function tsugi() {
        if (k >= all.length) {
          g.after(0.9, function () { tobira(0); g.finish({ text: 'みんなで おはなみ！' }); });
          return;
        }
        var m = all[k], x1 = XS[[0, 5, 1, 4, 2, 3][k]], x0 = m.x;
        k++;
        m.busy = true;
        g.tween(0.35, function (p) { m.x = lerp(x0, 0, p); }, function () {
          noru.splice(noru.indexOf(m), 1);
          m.e.remove();
          var n = { d: m.d, e: g.add(m.d.svg, null, mae), state: 'oriru', x: x1, y: 572 };
          matsu.push(n);
          g.oto('pon');
          g.tween(0.9, function (p) { g.put(n.e, lerp(500, x1, ease(p)), lerp(TY - 46, 572, p) - Math.abs(Math.sin(p * Math.PI * 2)) * 34, 0, lerp(m.d.s, m.d.s * 1.06, p)); }, function () { n.state = 'mi'; });
          g.after(0.45, tsugi);
        });
      })();
      hanabira(g, 20);
    }
    g.text('どうぶつでんしゃが はしるよ');
    hashiru(0, 3.6, function () { tsuku(0); });
  }

  window.Tsuki.add(4, {
    sakura: { start: sakura },
    osanpo: { start: osanpo },
    densha: { start: densha }
  });
})();
