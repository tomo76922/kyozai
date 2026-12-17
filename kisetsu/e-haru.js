// きせつクイズの 絵：春（絵の 決まりは e-kit.js の 上）
(function () {
  'use strict';
  var K = window.KE;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, O = K.O, G = K.G, T = K.T;
  var INK = K.INK, n = K.n, dk = K.dk, lt = K.lt, hl = K.hl, sh = K.sh;

  var GREEN = '#7cbf63';
  var STEM = '#6aa955';

  // ---------- 花の 部品 ----------
  function sakuraFlower(cx, cy, r, col) {
    col = col || '#f7b9c8';
    var pd = 'M0 0 C' + n(-r * 0.68) + ' ' + n(-r * 0.25) + ' ' + n(-r * 0.66) + ' ' + n(-r * 0.98) + ' ' + n(-r * 0.2) + ' ' + n(-r) +
      ' L0 ' + n(-r * 0.8) + ' L' + n(r * 0.2) + ' ' + n(-r) + ' C' + n(r * 0.66) + ' ' + n(-r * 0.98) + ' ' + n(r * 0.68) + ' ' + n(-r * 0.25) + ' 0 0Z';
    var s = K.ring(cx, cy, 5, function () { return P(pd, col); });
    s += K.ring(cx, cy, 5, function () { return L('M0 ' + n(-r * 0.18) + ' V' + n(-r * 0.5), '#ec8fa6', 2); });
    s += C(cx, cy, r * 0.22, '#f07f9b', 2);
    s += K.ring(cx, cy, 8, function (i) { return C(0, -r * (i % 2 ? 0.36 : 0.42), r * 0.055 + 0.6, '#f2c94c', 0); });
    return s;
  }
  function bud(x, y, s, rot, col) {
    return G(T(x, y, s, rot),
      P('M0 4 Q-9 -6 0 -18 Q9 -6 0 4Z', col || '#f39cb2') + P('M-6 2 Q0 10 6 2 Q0 0 -6 2Z', '#9cc96f', 2));
  }
  function tulipHead(x, y, s, col) {
    return G(T(x, y, s),
      P('M-24 -18 Q-28 12 0 22 Q28 12 24 -18 L12 -4 L0 -26 L-12 -4Z', col) +
      P('M-12 -4 L0 -26 L12 -4 Q6 14 0 16 Q-6 14 -12 -4Z', dk(col, 0.12), 2.5) +
      hl(-14, -2, 4, 9, 10));
  }
  function fourPetal(cx, cy, r, col, mid) {
    return K.ring(cx, cy, 4, function () { return E(0, -r * 0.55, r * 0.42, r * 0.55, col, 2); }) + C(cx, cy, r * 0.24, mid || '#e5a52a', 0);
  }
  function grass(x, y, s) {
    return G(T(x, y, s), P('M-14 0 Q-12 -14 -18 -24 Q-6 -16 -4 -4 Q-2 -20 4 -30 Q4 -14 2 -2 Q8 -14 18 -18 Q8 -8 10 0Z', '#9cd17f', 2.5));
  }

  // ---------- 虫の 部品 ----------
  function antenna(x, y, dx, dy) {
    return L('M' + x + ' ' + y + ' Q' + n(x + dx * 0.3) + ' ' + n(y + dy * 0.8) + ' ' + n(x + dx) + ' ' + n(y + dy), INK, 2.5) +
      C(x + dx, y + dy, 3, INK, 0);
  }
  // ちょう（上から 見た 形）
  function butterfly(cx, cy, s, wingCol, deco, body) {
    var out = '';
    out += antenna(-3, -30, -14, -20) + antenna(3, -30, 14, -20);
    out += P('M-4 -14 Q-40 -52 -52 -26 Q-58 -4 -6 -2Z', wingCol) + P('M4 -14 Q40 -52 52 -26 Q58 -4 6 -2Z', wingCol);
    out += P('M-5 0 Q-44 4 -38 30 Q-28 44 -4 12Z', wingCol) + P('M5 0 Q44 4 38 30 Q28 44 4 12Z', wingCol);
    out += deco || '';
    out += E(0, 0, 6, 24, body || '#5a4a40') + C(0, -26, 8, body || '#5a4a40');
    out += C(-3, -27, 1.6, '#ffffff', 0) + C(3, -27, 1.6, '#ffffff', 0);
    out += hl(-30, -32, 7, 4, -30) + hl(30, -32, 7, 4, 30);
    return G(T(cx, cy, s), out);
  }
  function legs6(spread, y0, len, col) {
    var out = '';
    [-1, 1].forEach(function (d) {
      out += L('M' + d * 8 + ' ' + (y0 - 10) + ' l' + d * spread + ' ' + (-len * 0.6), col || INK, 3);
      out += L('M' + d * 9 + ' ' + y0 + ' l' + d * (spread + 4) + ' 2', col || INK, 3);
      out += L('M' + d * 8 + ' ' + (y0 + 10) + ' l' + d * spread + ' ' + (len * 0.6), col || INK, 3);
    });
    return out;
  }

  K.add({
    // ===================== 花 =====================
    sakura: function () {
      return O('M18 178 Q60 140 96 120 Q130 98 178 82', '#9b6b4b', 9) +
        O('M120 104 Q140 70 150 48', '#9b6b4b', 6) +
        K.leaf(150, 50, 22, 9, 30, GREEN) +
        sakuraFlower(84, 92, 44) +
        sakuraFlower(150, 128, 26) + sakuraFlower(44, 150, 22, '#f9c8d3') +
        bud(152, 46, 1, 20) + bud(176, 92, 0.9, 70);
    },
    tanpopo: function () {
      var out = O('M86 106 Q84 150 90 182', STEM, 6) + O('M150 120 Q148 150 152 182', '#9cc28a', 4);
      out += P('M90 184 L54 150 L68 150 L44 128 L62 130 L52 108 L80 140 L84 184Z', GREEN, 3);
      out += P('M92 184 L128 154 L114 154 L136 132 L118 134 L126 116 L100 146 L98 184Z', GREEN, 3);
      out += K.ring(86, 76, 26, function () { return P('M-3 -14 Q0 -36 3 -14Z', '#f6c93b', 2); });
      out += K.ring(86, 76, 18, function () { return P('M-2.5 -6 Q0 -24 2.5 -6Z', '#f9d95a', 1.8); });
      out += C(86, 76, 7, '#eab12a', 0);
      out += C(150, 102, 22, '#ffffff', 0).replace('/>', ' opacity="0.9"/>') +
        K.ring(150, 102, 16, function () { return L('M0 -4 V-20', '#cfc6b4', 1.6) + C(0, -21, 2.4, '#ffffff', 1.4); }) +
        C(150, 102, 4, '#b7a98f', 0);
      return out + sh(96, 186, 50);
    },
    tulip: function () {
      return sh(100, 186, 56) +
        O('M100 96 V184', STEM, 7) + O('M146 120 V184', STEM, 5) +
        P('M100 182 Q54 160 56 104 Q82 120 100 182Z', GREEN, 3) +
        P('M102 182 Q136 166 132 126 Q114 140 102 182Z', GREEN, 3) +
        tulipHead(100, 78, 1.45, '#ee6b6b') + tulipHead(146, 108, 0.9, '#f6cf4a');
    },
    nanohana: function () {
      var out = sh(100, 186, 60);
      out += O('M62 186 V86', STEM, 5) + O('M100 186 V56', STEM, 5) + O('M140 186 V84', STEM, 5);
      out += P('M62 152 Q30 140 34 114 Q54 124 62 152Z', GREEN, 2.5) + P('M100 144 Q134 130 128 102 Q106 114 100 144Z', GREEN, 2.5) +
        P('M140 166 Q170 154 166 128 Q146 136 140 166Z', GREEN, 2.5);
      [[62, 76], [46, 92], [78, 92], [62, 104], [100, 44], [84, 60], [116, 60], [100, 74], [140, 72], [124, 88], [156, 88], [140, 100]].forEach(function (p, i) {
        out += fourPetal(p[0], p[1], i % 4 === 0 ? 17 : 14, '#f6d23d');
      });
      out += C(62, 62, 4, '#c3d96a', 1.8) + C(100, 30, 4, '#c3d96a', 1.8) + C(140, 58, 4, '#c3d96a', 1.8);
      return out;
    },
    tsukushi: function () {
      var out = P('M20 182 Q100 168 180 182', 'none') + K.leaf(40, 184, 30, 8, -20, '#9cd17f') + K.leaf(170, 184, 26, 7, 25, '#9cd17f');
      [[64, 74, 0.95], [104, 46, 1.1], [144, 84, 0.9]].forEach(function (t) {
        var x = t[0], y = t[1], k = t[2];
        var body = O('M0 30 V' + n((182 - y) / k), '#efe0c0', 11);
        [44, 76, 108].forEach(function (d) {
          if (d < (182 - y) / k - 6) body += P('M-9 ' + d + ' L0 ' + (d - 9) + ' L9 ' + d + ' L7 ' + (d + 5) + ' H-7Z', '#a77a52', 2.5);
        });
        body += P('M-13 30 Q-15 4 0 -6 Q15 4 13 30 Q0 36 -13 30Z', '#c79a68');
        body += L('M-12 10 H12 M-13 20 H13 M-6 0 V30 M6 0 V30', dk('#c79a68', 0.35), 1.8);
        body += hl(-6, 6, 2.5, 6, 0);
        out += G(T(x, y, k), body);
      });
      return sh(100, 184, 70) + out;
    },
    sumire: function () {
      var V = '#9b7bd0';
      function viola(x, y, s) {
        return G(T(x, y, s),
          E(-11, -16, 10, 15, dk(V, 0.1), 2.5, -18) + E(11, -16, 10, 15, dk(V, 0.1), 2.5, 18) +
          E(-17, 2, 12, 9, V, 2.5, 18) + E(17, 2, 12, 9, V, 2.5, -18) +
          P('M-12 6 Q0 34 12 6 Q0 2 -12 6Z', lt(V, 0.15), 2.5) +
          L('M-4 12 L-3 20 M0 12 V22 M4 12 L3 20', '#5e3f8f', 1.6) +
          C(0, 4, 3.5, '#f3d24a', 1.5));
      }
      var leafH = 'M0 0 Q-24 -6 -22 -30 Q-12 -46 0 -34 Q12 -46 22 -30 Q24 -6 0 0Z';
      return sh(100, 184, 60) +
        G(T(60, 182, 1, -20), P(leafH, GREEN, 3) + L('M0 -4 V-30', dk(GREEN, 0.3), 2)) +
        G(T(140, 182, 1.1, 18), P(leafH, GREEN, 3) + L('M0 -4 V-30', dk(GREEN, 0.3), 2)) +
        O('M96 184 Q92 130 86 94', STEM, 4.5) + O('M120 184 Q124 150 134 122', STEM, 4) +
        viola(84, 80, 1.7) + viola(136, 114, 1.05);
    },
    renge: function () {
      var col = '#e48bc0';
      function crown(x, y, s) {
        var o = '';
        for (var i = 0; i < 7; i++) {
          var a = -75 + i * 25;
          o += G('rotate(' + a + ')', P('M0 0 Q-9 -14 -6 -26 Q0 -32 6 -26 Q9 -14 0 0Z', i % 2 ? col : lt(col, 0.25), 2.2) + P('M-3 -20 Q0 -28 3 -20', '#ffffff', 1.4));
        }
        return G(T(x, y, s), o + C(0, 0, 5, '#9ccc6f', 2));
      }
      function leaflets(x, y, rot) {
        var o = O('M0 0 V-40', STEM, 3);
        [-30, -18, -6].forEach(function (d) { o += E(-8, d, 6, 4.5, GREEN, 2, -20) + E(8, d, 6, 4.5, GREEN, 2, 20); });
        return G(T(x, y, 1, rot), o + E(0, -44, 4.5, 6, GREEN, 2));
      }
      return sh(100, 184, 60) + leaflets(52, 184, -25) + leaflets(150, 184, 25) +
        O('M100 184 Q96 140 98 92', STEM, 5) + O('M128 184 Q136 150 146 126', STEM, 4) +
        crown(98, 86, 1.75) + crown(146, 120, 1);
    },
    clover: function () {
      function trefoil(x, y, s, rot) {
        var lf = P('M0 0 Q-16 -8 -14 -22 Q-6 -30 0 -20 Q6 -30 14 -22 Q16 -8 0 0Z', '#6cb85a', 2.5) +
          P('M-7 -14 L0 -8 L7 -14', 'none', 0) + L('M-7 -15 L0 -9 L7 -15', '#d7efc8', 2.5);
        return G(T(x, y, s, rot), K.ring(0, 0, 3, function () { return lf; }) + C(0, 0, 2.5, '#5aa04a', 0));
      }
      // 小さな 花が まるく あつまった 形（下の 花は 下を むく）
      var ball = C(0, 2, 20, '#e9ead8', 2.5);
      [[0, -14], [-10, -10], [10, -10], [-16, 0], [16, 0], [-12, 10], [12, 10], [0, 14], [0, 0], [-6, -4], [6, -4], [-6, 6], [6, 6]].forEach(function (p, i) {
        var a = Math.atan2(p[1] + 2, p[0]) * 180 / Math.PI + 90;
        ball += E(p[0], p[1], 3.6, 6.5, i % 4 ? '#ffffff' : '#fbe4ec', 1.6, a);
      });
      return sh(100, 184, 60) +
        O('M96 184 Q90 130 98 96', STEM, 5) + O('M60 184 Q56 160 52 140', STEM, 3.5) + O('M146 184 Q150 160 152 138', STEM, 3.5) +
        trefoil(52, 136, 1.4, -10) + trefoil(152, 134, 1.4, 12) +
        G(T(98, 72, 1.6), ball);
    },
    fuji: function () {
      var V = '#a78bd8';
      function cluster(x, y, len, s) {
        var o = O('M0 -6 Q2 ' + n(len * 0.5) + ' 0 ' + len, '#8a6a4f', 2.5);
        var rows = Math.round(len / 13);
        for (var i = 0; i < rows; i++) {
          var yy = i * 13 + 4, w = (1 - i / rows) * 20 + 6;
          var c = i < rows - 2 ? (i % 2 ? V : lt(V, 0.2)) : '#d9e8b0';
          o += E(-w * 0.5, yy, 7, 6, c, 2) + E(w * 0.5, yy + 3, 7, 6, c, 2);
          if (w > 14) o += E(0, yy + 6, 7, 6, lt(c, 0.12), 2);
        }
        return G(T(x, y, s), o);
      }
      return O('M14 40 Q60 26 100 34 Q140 42 186 30', '#9b6b4b', 8) +
        K.leaf(30, 46, 30, 8, 160, GREEN) + K.leaf(170, 40, 28, 8, 200, GREEN) + K.leaf(110, 44, 26, 7, 170, GREEN) +
        cluster(64, 40, 120, 1) + cluster(122, 44, 110, 1.05) + cluster(164, 40, 70, 0.9);
    },
    tsutsuji: function () {
      var col = '#ee6fa8';
      function azalea(x, y, s, rot) {
        var pet = P('M0 0 Q-20 -10 -16 -34 Q0 -44 16 -34 Q20 -10 0 0Z', col, 2.5);
        var o = K.ring(0, 0, 5, function () { return pet; });
        o += K.ring(0, 0, 5, function () { return L('M0 -6 V-26', '#d9508f', 1.8); });
        o += C(-6, -22, 1.8, '#b33a72', 0) + C(0, -26, 1.8, '#b33a72', 0) + C(6, -22, 1.8, '#b33a72', 0) + C(-3, -16, 1.8, '#b33a72', 0) + C(4, -15, 1.8, '#b33a72', 0);
        o += L('M0 2 Q20 10 30 30', '#d9508f', 1.8) + L('M2 2 Q26 4 36 20', '#d9508f', 1.8) + C(30, 30, 2.5, '#f1c44b', 0) + C(36, 20, 2.5, '#f1c44b', 0);
        o += C(0, 0, 4, lt(col, 0.4), 0);
        return G(T(x, y, s, rot), o);
      }
      return sh(100, 186, 66) +
        G(T(100, 140, 1), [-70, -40, 0, 40, 70, 110, -110, 150, 200].map(function (a, i) { return K.leaf(0, 0, 54 + (i % 3) * 6, 13, a, '#5fa65a'); }).join('')) +
        azalea(76, 92, 1.25, -15) + azalea(132, 118, 1, 20) + azalea(64, 150, 0.85, 0);
    },
    pansy: function () {
      var back = '#7a62c4', front = '#f6cf3f';
      return sh(100, 186, 56) +
        O('M100 130 Q98 160 100 184', STEM, 5) + K.leaf(100, 180, 40, 13, -50, GREEN) + K.leaf(100, 180, 40, 13, 50, GREEN) +
        G(T(100, 92, 1.5),
          E(-18, -18, 22, 24, back, 3, -20) + E(18, -18, 22, 24, back, 3, 20) +
          E(-26, 6, 20, 18, front, 3, 10) + E(26, 6, 20, 18, front, 3, -10) +
          P('M-22 14 Q-20 44 0 44 Q20 44 22 14 Q0 6 -22 14Z', front) +
          P('M-14 -2 Q-24 10 -16 22 Q0 34 16 22 Q24 10 14 -2 Q0 8 -14 -2Z', '#4d3a7a', 0) +
          L('M-8 14 L-14 24 M0 16 V30 M8 14 L14 24', '#4d3a7a', 2) +
          C(0, 4, 5, '#f3f1e9', 2) + hl(-26, -26, 5, 8, -20));
    },
    sweetpea: function () {
      function sp(x, y, s, col, rot) {
        return G(T(x, y, s, rot),
          P('M0 8 Q-34 6 -30 -22 Q-18 -38 0 -28 Q18 -38 30 -22 Q34 6 0 8Z', col) +
          P('M-26 -18 Q-20 -24 -14 -20 M14 -20 Q20 -24 26 -18', 'none', 1.8) +
          P('M-12 6 Q-16 -8 0 -10 Q16 -8 12 6 Q0 16 -12 6Z', dk(col, 0.1), 2.5) +
          P('M-4 10 Q0 22 4 10Z', '#9ccc6f', 2) + hl(-16, -20, 5, 3, -30));
      }
      return O('M100 186 Q90 150 104 120 Q118 90 100 60', STEM, 4.5) +
        L('M104 120 Q134 112 132 96 Q130 86 122 90', '#7fb768', 2.4) + L('M98 76 Q70 70 72 56 Q74 48 82 52', '#7fb768', 2.4) +
        K.leaf(100, 150, 30, 8, -55, GREEN) + K.leaf(104, 134, 28, 8, 55, GREEN) +
        sp(98, 52, 1.35, '#f4a6c4', -8) + sp(60, 104, 1.05, '#c6a2e6', -20) + sp(146, 100, 1.05, '#f7c3a6', 18);
    },

    // ===================== 虫 =====================
    monshiro: function () {
      var deco = C(-38, -30, 5, '#5a4a40', 0) + C(38, -30, 5, '#5a4a40', 0) +
        P('M-46 -40 Q-52 -30 -48 -22 Q-42 -32 -40 -44Z', '#5a4a40', 0) + P('M46 -40 Q52 -30 48 -22 Q42 -32 40 -44Z', '#5a4a40', 0) +
        C(-26, -14, 4.5, '#5a4a40', 0) + C(26, -14, 4.5, '#5a4a40', 0);
      return sh(100, 184, 40) + K.leaf(40, 186, 40, 12, 20, '#9cd17f') + K.leaf(166, 186, 36, 11, -20, '#9cd17f') +
        butterfly(100, 104, 1.45, '#fbfaf4', deco);
    },
    ageha: function () {
      var Y = '#f6d659';
      var deco = L('M-14 -26 L-24 -44 M-24 -18 L-40 -38 M-34 -10 L-52 -26', INK, 4) +
        L('M14 -26 L24 -44 M24 -18 L40 -38 M34 -10 L52 -26', INK, 4) +
        P('M-38 30 Q-28 44 -4 12 Q-16 30 -38 30Z', '#4a4038', 0) + P('M38 30 Q28 44 4 12 Q16 30 38 30Z', '#4a4038', 0) +
        C(-32, 24, 3, '#6ea6e6', 0) + C(-22, 30, 3, '#6ea6e6', 0) + C(32, 24, 3, '#6ea6e6', 0) + C(22, 30, 3, '#6ea6e6', 0) +
        C(-30, 34, 3.5, '#ee6b5a', 1.5) + C(30, 34, 3.5, '#ee6b5a', 1.5) +
        P('M-34 34 Q-40 48 -32 54 Q-28 46 -30 36Z', '#4a4038', 2) + P('M34 34 Q40 48 32 54 Q28 46 30 36Z', '#4a4038', 2);
      return sh(100, 184, 40) + butterfly(100, 96, 1.5, Y, deco);
    },
    shijimi: function () {
      var B = '#9cc6f2';
      var deco = P('M-6 -14 Q-36 -46 -48 -26', 'none', 0) +
        C(-30, -24, 2.6, '#5a7fb8', 0) + C(-20, -30, 2.6, '#5a7fb8', 0) + C(30, -24, 2.6, '#5a7fb8', 0) + C(20, -30, 2.6, '#5a7fb8', 0) +
        L('M-50 -24 Q-56 -6 -8 -2 M50 -24 Q56 -6 8 -2', '#ffffff', 3) +
        C(-26, 22, 3, '#f2a45c', 0) + C(26, 22, 3, '#f2a45c', 0);
      return sh(100, 184, 50) +
        O('M100 186 V146', STEM, 4) + G(T(100, 130, 1.1), C(0, 0, 18, '#f7f2ea', 2.5) + K.ring(0, 0, 12, function () { return E(0, -12, 4, 6, '#fbe4ec', 1.6); })) +
        butterfly(100, 76, 1.05, B, deco, '#5d6a7a');
    },
    tentomushi: function () {
      var Rd = '#e9534f';
      return sh(100, 176, 52) +
        K.leaf(100, 186, 70, 40, 0, '#8ccf72') +
        G(T(100, 104, 1.3),
          legs6(16, 10, 20) + antenna(-6, -38, -12, -14) + antenna(6, -38, 12, -14) +
          C(0, -30, 16, '#4a4038') + face(0, -30, 0.7) +
          P('M-38 4 Q-38 -30 0 -30 Q38 -30 38 4 Q38 38 0 40 Q-38 38 -38 4Z', Rd) +
          L('M0 -28 V39', INK, 3) +
          C(-20, -10, 7, '#4a4038', 0) + C(20, -10, 7, '#4a4038', 0) + C(-24, 14, 7, '#4a4038', 0) + C(24, 14, 7, '#4a4038', 0) +
          C(-10, 28, 5.5, '#4a4038', 0) + C(10, 28, 5.5, '#4a4038', 0) + C(0, -20, 0.1, Rd, 0) +
          hl(-22, -18, 8, 4, -30));
      function face(x, y, s) { return K.face(x, y + 2, s, { blush: true }); }
    },
    mitsubachi: function () {
      var Y = '#f6c94a';
      return sh(100, 182, 46) +
        G(T(100, 100, 1.4),
          E(-24, -26, 22, 13, '#eaf4fb', 2.5, -35).replace('/>', ' opacity="0.95"/>') + E(24, -26, 22, 13, '#eaf4fb', 2.5, 35) +
          E(-20, -12, 14, 9, '#eaf4fb', 2.2, -15) + E(20, -12, 14, 9, '#eaf4fb', 2.2, 15) +
          L('M-14 18 l-12 14 M14 18 l12 14 M-10 24 l-6 16 M10 24 l6 16', INK, 3) +
          P('M0 42 L-4 34 H4Z', INK, 2) +
          E(0, 10, 22, 26, Y) +
          P('M-21 0 Q0 6 21 0 L22 8 Q0 14 -22 8Z', '#4a4038', 0) + P('M-17 20 Q0 26 17 20 L14 28 Q0 33 -14 28Z', '#4a4038', 0) +
          C(0, -24, 15, Y) + K.face(0, -22, 0.7) +
          antenna(-6, -36, -12, -16) + antenna(6, -36, 12, -16) + hl(-10, -2, 5, 8, 20));
    },
    kumabachi: function () {
      return sh(100, 182, 52) +
        G(T(100, 100, 1.4),
          E(-28, -22, 24, 13, '#c9cfe6', 2.5, -30) + E(28, -22, 24, 13, '#c9cfe6', 2.5, 30) +
          L('M-16 22 l-14 12 M16 22 l14 12 M-10 28 l-6 14 M10 28 l6 14', INK, 3.5) +
          C(0, 16, 26, '#3f3733') + hl(-10, 8, 6, 9, 20) +
          P('M-22 -8 Q0 -22 22 -8 Q24 4 0 6 Q-24 4 -22 -8Z', '#f3cf3c') +
          C(0, -28, 14, '#3f3733') + C(-5, -30, 2.4, '#ffffff', 0) + C(5, -30, 2.4, '#ffffff', 0) +
          E(-10, -24, 2.6, 1.8, '#f29aa3', 0) + E(10, -24, 2.6, 1.8, '#f29aa3', 0) +
          antenna(-6, -40, -12, -14) + antenna(6, -40, 12, -14));
    },
    ari: function () {
      function ant(x, y, s, rot) {
        var A = '#4a4038';
        return G(T(x, y, s, rot),
          L('M-6 -2 l-14 -10 M-6 2 l-16 4 M-4 6 l-10 14 M6 -2 l14 -10 M6 2 l16 4 M4 6 l10 14', A, 3) +
          E(0, 22, 11, 15, A, 0) + C(0, 2, 8, A, 0) + C(0, -16, 11, A, 0) +
          L('M-4 -26 Q-10 -38 -18 -40 M4 -26 Q10 -38 18 -40', A, 2.5) +
          C(-4, -17, 2.2, '#ffffff', 0) + C(4, -17, 2.2, '#ffffff', 0) +
          hl(-4, 16, 3, 6, 10) + hl(-4, -21, 3, 2, -20));
      }
      return sh(100, 176, 70) +
        ant(70, 112, 1.6, -15) + ant(140, 130, 1.15, 20) +
        G(T(140, 92, 1), P('M-10 6 Q-12 -6 0 -8 Q12 -6 10 6Z', '#fbf3dc') + hl(-3, -3, 3, 2, 0));
    },
    dangomushi: function () {
      var Gc = '#8d8f9c';
      var segs = '';
      [-24, -12, 0, 12, 24].forEach(function (y) { segs += L('M-34 ' + y + ' Q0 ' + (y - 8) + ' 34 ' + y, dk(Gc, 0.35), 2.2); });
      return sh(100, 172, 66) +
        G(T(84, 104, 1.3),
          L('M-30 26 l-6 8 M-18 32 l-4 8 M18 32 l4 8 M30 26 l6 8', INK, 3) +
          E(0, 4, 38, 32, Gc) + segs + hl(-14, -14, 12, 5, -15) +
          E(0, -30, 20, 9, dk(Gc, 0.15)) + K.face(0, -31, 0.6, { mouth: false }) +
          L('M-8 -38 l-8 -8 M8 -38 l8 -8', INK, 2.4)) +
        G(T(158, 140, 1), C(0, 0, 18, Gc) + L('M-16 -6 Q0 -14 16 -6 M-17 4 Q0 -4 17 4', dk(Gc, 0.35), 2) + hl(-6, -8, 5, 3, -20));
    },
    aomushi: function () {
      var Gc = '#93cf6c';
      var body = '';
      for (var i = 5; i >= 0; i--) body += C(-56 + i * 20, -Math.sin(i * 0.9) * 6, 15, i % 2 ? Gc : lt(Gc, 0.12), 3);
      body += C(56, -12, 17, Gc) + K.face(56, -14, 0.8);
      body += L('M-62 12 V18 M-38 14 V20 M-18 12 V18 M2 12 V18 M22 12 V18', INK, 2.5);
      return P('M18 170 Q40 96 110 92 Q176 90 186 150 Q140 186 18 170Z', '#b7de8a') +
        L('M30 164 Q100 130 176 146', '#94c56d', 3) + L('M70 150 L84 120 M120 140 L132 112', '#94c56d', 2.5) +
        G(T(96, 132, 1.05), body);
    },
    kemushi: function () {
      var Bc = '#c48a4c';
      var body = '';
      for (var i = 0; i < 6; i++) {
        var x = -50 + i * 18;
        for (var k = -3; k <= 3; k++) body += L('M' + x + ' -6 l' + k * 3 + ' -18', '#7a5030', 1.8);
      }
      for (var j = 0; j < 6; j++) body += C(-50 + j * 18, 0, 13, j % 2 ? Bc : '#d9a868', 3);
      body += C(-50, 0, 3, '#f3cf3c', 0) + C(-14, 0, 3, '#f3cf3c', 0) + C(22, 0, 3, '#f3cf3c', 0);
      body += C(54, -2, 15, '#6e4a32') + K.face(54, -4, 0.7);
      return O('M20 150 Q100 130 182 156', '#9b6b4b', 9) + K.leaf(150, 146, 40, 12, 30, GREEN) + K.leaf(50, 142, 36, 11, -40, GREEN) +
        G(T(96, 118, 1.1), body);
    },
    otama: function () {
      function tad(x, y, s, rot) {
        return G(T(x, y, s, rot),
          P('M10 0 Q30 -10 44 4 Q30 0 22 10 Q16 6 10 0Z', '#5c5560', 2.5) +
          E(0, 0, 15, 12, '#5c5560') + C(-6, -4, 3, '#ffffff', 0) + C(-6, -4, 1.4, INK, 0) + hl(2, -6, 4, 2, -10));
      }
      return E(100, 108, 84, 64, '#bfe2ef', 3) +
        L('M44 92 Q60 86 76 92 M120 140 Q136 134 152 140 M120 76 Q132 72 144 76', '#ffffff', 3) +
        K.leaf(26, 160, 40, 9, -10, '#9cd17f') + K.leaf(40, 166, 36, 8, 20, '#9cd17f') +
        tad(76, 108, 1.4, -10) + tad(126, 92, 1.05, 20) + tad(124, 136, 1.15, -25) + C(168, 98, 4, '#ffffff', 1.5) + C(160, 88, 2.5, '#ffffff', 1.4);
    },
    kaeru: function () {
      var Gc = '#7fc95a';
      return E(100, 166, 70, 16, '#a7a2b3') + hl(80, 160, 20, 3, 0) +
        G(T(100, 116, 1.3),
          P('M-38 40 Q-50 30 -36 14 Q-24 24 -20 38Z', dk(Gc, 0.08)) + P('M38 40 Q50 30 36 14 Q24 24 20 38Z', dk(Gc, 0.08)) +
          P('M-34 8 Q-36 -30 0 -32 Q36 -30 34 8 Q30 40 0 40 Q-30 40 -34 8Z', Gc) +
          P('M-18 14 Q0 40 18 14 Q0 6 -18 14Z', '#f3f6d8', 2.2) +
          C(-20, -30, 12, Gc) + C(20, -30, 12, Gc) +
          C(-20, -30, 7, '#ffffff', 2) + C(20, -30, 7, '#ffffff', 2) + C(-19, -29, 3.6, INK, 0) + C(21, -29, 3.6, INK, 0) +
          L('M-12 -6 Q0 2 12 -6', INK, 2.5) + E(-22, -8, 4, 2.6, '#f29aa3', 0) + E(22, -8, 4, 2.6, '#f29aa3', 0) +
          E(-22, 40, 10, 5, Gc, 2.5) + E(22, 40, 10, 5, Gc, 2.5) +
          L('M-28 20 Q-34 30 -28 38 M28 20 Q34 30 28 38', INK, 2.5) +
          hl(-14, -14, 7, 4, -20));
    }
  });

  // ---------- 行事の 部品 ----------
  // 紅白の まく（式の しるし）
  function kohaku(y, h) {
    var o = '';
    for (var x = 10; x < 190; x += 20) o += R(x, y, 20, h, 0, (x / 20) % 2 < 1 ? '#f3f0ea' : '#ee7f86', 0);
    return o + R(10, y, 180, h, 4, 'none', 3) + R(10, y - 6, 180, 10, 4, '#f3f0ea', 3);
  }
  // おひなさま（type: 'o' おだいりさま／'m' おひなさま）
  function hina(x, y, s, type) {
    var robe = type === 'o' ? '#3f4f86' : '#e2585f';
    var inner = type === 'o' ? '#e9c55a' : '#f3a7b6';
    var o = P('M-26 30 Q-30 4 -12 -10 H12 Q30 4 26 30Z', robe) +
      P('M-8 -10 L0 16 L8 -10Z', inner, 2.5) + L('M-4 -10 L0 4 L4 -10', '#ffffff', 2) +
      hl(-18, 10, 3, 8, 15);
    if (type === 'o') {
      o += R(-3, -4, 6, 26, 3, '#c9a06a', 2.2);
      o += P('M-15 -28 Q-16 -42 0 -42 Q16 -42 15 -28Z', '#2f2a28', 0);
      o += C(0, -24, 13, '#fbf6ef') + P('M-13 -26 Q-12 -38 0 -38 Q12 -38 13 -26 Q6 -32 0 -32 Q-6 -32 -13 -26Z', '#2f2a28', 0);
      o += P('M-6 -38 L-4 -60 Q2 -62 6 -54 L6 -38Z', '#2f2a28', 2.2);
    } else {
      o += P('M-15 -26 Q-18 4 -12 6 L12 6 Q18 4 15 -26Z', '#2f2a28', 0);
      o += C(0, -24, 13, '#fbf6ef') + P('M-13 -26 Q-12 -38 0 -38 Q12 -38 13 -26 Q6 -32 0 -32 Q-6 -32 -13 -26Z', '#2f2a28', 0);
      o += P('M-8 -38 L-6 -46 L0 -40 L6 -46 L8 -38Z', '#f0c44a', 2);
      o += P('M-6 0 L-14 20 Q-2 26 4 20Z', '#f6e3a3', 2.2);
    }
    o += C(-4, -24, 1.6, INK, 0) + C(4, -24, 1.6, INK, 0) + E(-7, -20, 2.5, 1.6, '#f29aa3', 0) + E(7, -20, 2.5, 1.6, '#f29aa3', 0) +
      L('M-1.5 -18 H1.5', '#d9585f', 2);
    return G(T(x, y, s), o);
  }
  function bonbori(x, y, s) {
    return G(T(x, y, s), L('M0 0 V30', '#2f2a28', 3) + R(-10, 28, 20, 4, 2, '#2f2a28', 0) +
      P('M-10 -8 Q-12 -26 0 -28 Q12 -26 10 -8 Q0 -2 -10 -8Z', '#fbf1d2') + P('M-6 -26 Q-2 -18 -6 -10 M6 -26 Q2 -18 6 -10', 'none', 1.6) +
      P('M-6 -28 L-3 -34 H3 L6 -28Z', '#2f2a28', 0));
  }
  function hishi(x, y, s) {
    var d = function (dy, col) { return P('M-26 ' + dy + ' L0 ' + (dy - 10) + ' L26 ' + dy + ' L0 ' + (dy + 10) + 'Z', col, 2.5); };
    return G(T(x, y, s),
      P('M-22 14 L0 4 L22 14 V22 L0 32 L-22 22Z', '#c9894c') + L('M-22 14 L0 24 L22 14 M0 24 V32', INK, 2.5) +
      d(6, '#a3cf7a') + d(-2, '#fbf8ef') + d(-10, '#f4a9bc') + hl(-8, -12, 5, 2, -20));
  }
  function mochiBall(x, y, r, col) { return C(x, y, r, col) + hl(x - r * 0.35, y - r * 0.4, r * 0.32, r * 0.18, -30); }
  function kashiwa(x, y, s) {
    var lf = 'M-44 10 Q-50 -6 -40 -14 Q-42 -30 -26 -30 Q-20 -44 -4 -40 Q8 -50 20 -40 Q36 -42 38 -28 Q52 -20 46 -4 Q52 8 44 14 Z';
    return G(T(x, y, s),
      P(lf, '#7fae55') + L('M-40 4 Q0 -14 40 4 M-22 -4 l-8 -18 M-4 -8 l0 -22 M14 -7 l8 -20 M30 -2 l10 -14', '#5a8a3c', 2) +
      P('M-34 14 Q-34 -22 0 -22 Q34 -22 34 14Z', '#fbf8ef') + hl(-14, -10, 9, 4, -20) +
      P('M8 -21 Q40 -18 44 14 L34 14 Q30 -6 8 -21Z', '#8fbd62') + L('M14 -16 Q30 -6 36 10', '#5a8a3c', 1.8) +
      P('M-48 14 H48 Q40 22 0 22 Q-40 22 -48 14Z', '#7fae55'));
  }
  function koiFish(x, y, s, col, rot) {
    return G(T(x, y, s, rot),
      P('M-44 -12 Q0 -18 30 -10 Q40 0 30 10 Q0 18 -44 12 L-34 0Z', col) +
      P('M-44 -12 L-58 -16 L-50 0 L-58 16 L-44 12 L-34 0Z', col) +
      E(-6, 0, 8, 6, lt(col, 0.3), 1.8) + E(-22, 0, 7, 5, lt(col, 0.3), 1.8) +
      C(24, -2, 6, '#ffffff', 2) + C(25, -2, 2.6, INK, 0) + P('M34 -4 Q38 0 34 4', 'none', 2) +
      hl(4, -8, 10, 2.5, 0));
  }
  function koinoboriPole(x, y, s) {
    return G(T(x, y, s),
      O('M0 -80 V90', '#c9a06a', 5) + C(0, -84, 6, '#f0c44a', 2.5) +
      K.ring(0, -70, 6, function () { return L('M0 0 V-10', INK, 2) + C(0, -11, 2.2, '#f0c44a', 1.4); }) +
      P('M3 -66 Q30 -70 56 -62 L50 -58 L56 -52 Q30 -46 3 -54Z', '#7cc0e8', 2.5) +
      koiFish(60, -34, 0.95, '#4a4f63', 0) + koiFish(56, 0, 0.8, '#e85f5f', 0) + koiFish(50, 30, 0.65, '#5a92d8', 0));
  }
  function carnation(x, y, s, col) {
    col = col || '#e85a6e';
    return G(T(x, y, s),
      O('M0 20 V90', STEM, 4) + K.leaf(0, 70, 26, 4, -55, GREEN) + K.leaf(0, 60, 26, 4, 55, GREEN) +
      P('M-8 22 Q0 38 8 22 L6 8 H-6Z', '#8fc36b', 2.5) +
      P('M-26 4 L-22 -6 L-26 -14 L-16 -18 L-14 -28 L-4 -24 L2 -32 L8 -24 L18 -28 L18 -18 L28 -14 L24 -4 L28 4 Q0 18 -26 4Z', col) +
      P('M-16 -2 L-12 -10 L-4 -8 L0 -16 L6 -8 L14 -10 L16 -2', 'none', 2) + hl(-12, -14, 5, 2.5, -30));
  }
  function bentoBox(x, y, s) {
    return G(T(x, y, s),
      R(-42, -26, 84, 54, 10, '#e46a5a') + R(-36, -20, 72, 42, 6, '#fbf6ea', 2.5) + L('M-2 -20 V22', INK, 2.5) +
      P('M-30 14 L-20 -12 L-10 14Z', '#ffffff', 2.5) + R(-26, 4, 12, 10, 2, '#3f4a3c', 0) +
      R(4, -16, 26, 12, 4, '#f6d35a', 2.5) + L('M10 -16 V-4 M17 -16 V-4 M24 -16 V-4', '#e1b33a', 1.4) +
      E(10, 8, 7, 8, '#ee7b68', 2.5) + L('M5 14 l-2 6 M10 15 v6 M15 14 l2 6', INK, 2) +
      C(24, 10, 6, '#6cb85a', 2.5) + C(28, 4, 4, '#6cb85a', 2));
  }
  function dango(x, y, s, rot) {
    return G(T(x, y, s, rot),
      O('M0 -46 V44', '#d9b98a', 3) + mochiBall(0, -26, 13, '#f4a9bc') + mochiBall(0, -2, 13, '#fbf8ef') + mochiBall(0, 22, 13, '#a3cf7a'));
  }
  function teaBush(x, y, w) {
    return P('M' + (x - w) + ' ' + y + ' Q' + (x - w) + ' ' + (y - 22) + ' ' + x + ' ' + (y - 24) + ' Q' + (x + w) + ' ' + (y - 22) + ' ' + (x + w) + ' ' + y + 'Z', '#6fb85a') +
      L('M' + (x - w + 8) + ' ' + (y - 12) + ' Q' + x + ' ' + (y - 20) + ' ' + (x + w - 8) + ' ' + (y - 12), '#9fd77f', 3);
  }
  function seedling(x, y, s) {
    return G(T(x, y, s), L('M0 0 Q-4 -16 -10 -24 M0 0 Q0 -18 2 -28 M0 0 Q6 -14 12 -22', '#5fae4a', 3.5));
  }

  K.add({
    // ===================== 行事 =====================
    hinamatsuri: function () {
      return P('M20 182 L20 150 H180 V182Z', '#e2585f') + P('M42 150 V112 H158 V150Z', '#e2585f') +
        L('M20 158 H180 M42 120 H158', '#ffffff', 2.5) +
        hina(78, 86, 1.15, 'o') + hina(122, 86, 1.15, 'm') +
        bonbori(32, 118, 0.9) + bonbori(168, 118, 0.9) + hishi(70, 160, 0.75) +
        G(T(130, 160, 0.75), C(0, 4, 18, '#f3e3c0') + C(-6, 0, 4, '#f4a9bc', 1.5) + C(4, -2, 4, '#a3cf7a', 1.5) + C(0, 8, 4, '#fbf8ef', 1.5) + C(8, 6, 4, '#f4d35a', 1.5));
    },
    sotsugyo: function () {
      return kohaku(36, 60) +
        K.kid(100, 182, 1.35, { shirt: '#3f4a6e', bcol: '#3f4a6e', armL: [-6, 22], armR: [18, 8], style: 'short' }) +
        G(T(132, 112, 1, -35), R(-26, -6, 52, 12, 6, '#2f2a28') + R(-18, -6, 8, 12, 0, '#e5585f', 0) + hl(4, -3, 12, 1.5, 0)) +
        G(T(80, 116, 0.6), K.ring(0, 0, 8, function () { return E(0, -9, 5, 8, '#f39cb2', 2); }) + C(0, 0, 5, '#f6d35a', 2));
    },
    shunbun: function () {
      var star = function (x, y) { return K.sparkle(x, y, 0.8, '#f6d35a'); };
      return P('M100 24 A76 76 0 0 0 100 176Z', '#bfe2f3') + P('M100 24 A76 76 0 0 1 100 176Z', '#4f5d92') +
        C(100, 100, 76, 'none') + L('M100 24 V176', INK, 3) +
        K.sun(62, 92, 18) +
        C(146, 96, 22, '#f6d97a') + C(158, 88, 20, '#4f5d92', 0) +
        star(124, 60) + star(132, 138) + star(166, 150) +
        G(T(64, 148, 0.6), K.cloud(0, 0, 1));
    },
    nyugaku: function () {
      return P('M100 30 L170 52 V124 H30 V52Z', '#f4ead3') + R(30, 52, 140, 72, 0, 'none') +
        P('M24 54 L100 26 L176 54', 'none', 4) +
        C(100, 62, 12, '#ffffff') + L('M100 62 V54 M100 62 H107', INK, 2.2) +
        [44, 74, 116, 146].map(function (x) { return R(x, 82, 18, 16, 2, '#bfe2f3', 2.5); }).join('') +
        sakuraFlower(30, 132, 14) + sakuraFlower(174, 128, 12) +
        K.kid(100, 186, 1.05, { shirt: '#f3f0ea', bcol: '#4f5d92', hat: '#f6d35a', back: '#e2585f', armL: [-12, 18], armR: [12, 18] }) +
        R(83, 128, 6, 22, 3, '#c9444b', 2) + R(111, 128, 6, 22, 3, '#c9444b', 2);
    },
    ohanami: function () {
      var tree = O('M100 120 V178', '#9b6b4b', 14) + O('M100 132 L72 110 M100 128 L130 106', '#9b6b4b', 7);
      var bloom = '';
      [[60, 76, 30], [100, 60, 36], [142, 76, 30], [80, 98, 24], [122, 98, 24]].forEach(function (c) {
        bloom += C(c[0], c[1], c[2], '#f8c6d2');
      });
      [[50, 70], [92, 50], [118, 62], [148, 86], [76, 96], [104, 84], [134, 64]].forEach(function (p) { bloom += sakuraFlower(p[0], p[1], 7); });
      return tree + bloom + P('M24 172 L60 152 H176 L150 182 H24Z', '#8ec5ea') + L('M60 152 L34 178 M100 152 L84 182 M140 152 L124 182', '#6aa9d6', 2) +
        G(T(70, 162, 0.42), bentoBox(0, 0, 1)) + dango(140, 156, 0.55, 70);
    },
    midori: function () {
      return P('M14 150 Q100 132 186 150 V186 H14Z', '#c9a77a', 0) + E(118, 160, 26, 8, '#8a6a45', 0) +
        O('M118 160 V104', '#9b6b4b', 6) +
        C(118, 86, 24, '#7cc463') + C(102, 98, 16, '#6fb85a') + C(136, 98, 16, '#6fb85a') + hl(110, 76, 7, 4, -20) +
        K.kid(66, 176, 1.1, { shirt: '#9fd77f', bcol: '#5a77a8', hat: '#f6d35a', armL: [10, 22], armR: [24, 16] }) +
        G(T(96, 150, 1, 30), O('M0 -46 V0', '#c9a06a', 4) + P('M-9 0 H9 L6 16 Q0 22 -6 16Z', '#a9b3bd')) +
        K.sun(44, 44, 14) + K.cloud(156, 42, 0.7);
    },
    shintai: function () {
      return R(70, 22, 18, 160, 4, '#f4ead3') + [40, 60, 80, 100, 120, 140, 160].map(function (y) { return L('M70 ' + y + ' H80', INK, 2); }).join('') +
        R(56, 176, 90, 10, 4, '#c9894c') + R(84, 58, 46, 10, 3, '#bfe2f3') +
        K.kid(114, 178, 1.2, { shirt: '#f3f0ea', bcol: '#4f5d92', armL: [-10, 24], armR: [10, 24] }) +
        R(84, 58, 46, 8, 3, '#8ec5ea') +
        G(T(160, 70, 0.8), K.sparkle(0, 0, 1.4, '#f6d35a') + K.sparkle(16, 22, 0.9, '#f6d35a'));
    },
    ensoku: function () {
      return P('M14 120 Q60 60 100 92 Q140 54 186 118 V140 H14Z', '#b7de8a') + P('M120 74 L136 48 L152 74Z', '#9cc77a', 2.5) +
        P('M20 182 Q60 140 100 150 Q150 160 184 132', 'none', 0) + P('M14 186 Q70 150 186 146 V186Z', '#e9d9b2') +
        K.kid(72, 178, 1.05, { shirt: '#f39c5a', bcol: '#5a77a8', back: '#5aa6d8', legs: 'walk', hat: '#f6d35a', armL: [-16, 14], armR: [14, 18] }) +
        K.kid(132, 170, 0.95, { shirt: '#9fd77f', bcol: '#e2585f', bottom: 'skirt', back: '#f39cb2', legs: 'walk', style: 'bob', hat: '#f6d35a', armL: [-14, 18], armR: [16, 12] }) +
        K.sun(40, 46, 14);
    },
    kodomonohi: function () {
      return koinoboriPole(54, 98, 0.95) +
        G(T(142, 150, 0.9),
          P('M-32 20 Q-34 -16 0 -18 Q34 -16 32 20Z', '#4a4f63') + P('M-40 20 H40 L34 30 H-34Z', '#c9894c') +
          P('M-14 -16 Q-30 -40 -36 -52 Q-18 -44 -6 -18Z', '#f0c44a', 3) + P('M14 -16 Q30 -40 36 -52 Q18 -44 6 -18Z', '#f0c44a', 3) +
          C(0, -6, 6, '#f0c44a', 2.5) + L('M-28 6 H28', '#f0c44a', 3) + hl(-16, -6, 6, 3, -20)) +
        L('M120 92 Q132 60 124 40 M132 94 Q148 70 150 44', '#5fae4a', 4);
    },
    hahanohi: function () {
      return K.kid(70, 182, 1.45, { shirt: '#f6d1a9', bcol: '#7aa36a', bottom: 'skirt', style: 'long', armL: [-10, 24], armR: [16, 10] }) +
        K.kid(136, 182, 0.95, { shirt: '#8ec5ea', bcol: '#4f5d92', armL: [-12, 18], armR: [-24, -6] }) +
        carnation(104, 96, 0.55) + carnation(112, 100, 0.5, '#f39cb2') +
        G(T(100, 52, 1), P('M0 12 Q-22 -2 -16 -14 Q-8 -22 0 -12 Q8 -22 16 -14 Q22 -2 0 12Z', '#f28b9c', 2.5) + hl(-8, -10, 3, 2, -20));
    },
    kotsu: function () {
      var stripes = '';
      for (var i = 0; i < 6; i++) stripes += R(30 + i * 24, 150, 14, 30, 2, '#ffffff', 2.5);
      return P('M14 140 H186 V186 H14Z', '#a9adb5', 0) + stripes +
        O('M160 140 V40', '#9aa1ab', 5) + R(146, 30, 28, 60, 8, '#4f5560') +
        C(160, 46, 9, '#8fcb6a', 2.5) + C(160, 74, 9, '#6a6f78', 2.5) + hl(157, 43, 3, 2, -20) +
        K.kid(80, 176, 1.25, { shirt: '#f3f0ea', bcol: '#4f5d92', hat: '#f6d35a', back: '#e2585f', armL: [-12, 22], armR: [6, -40], legs: 'walk' });
    },
    taue: function () {
      var rows = '';
      [[40, 120], [70, 120], [130, 120], [160, 120], [30, 150], [60, 150], [140, 150], [170, 150], [44, 178], [156, 178]].forEach(function (p) {
        rows += seedling(p[0], p[1], 1);
      });
      return P('M14 104 H186 V186 H14Z', '#a9cfe0') + L('M24 132 H70 M130 132 H176 M30 164 H64 M136 164 H170', '#ffffff', 2.5) +
        P('M14 104 Q60 92 100 100 Q140 108 186 96 V104 H14Z', '#8fbf6a', 0) + rows +
        K.kid(100, 170, 1.1, { shirt: '#f3f0ea', bcol: '#5a77a8', hat: '#e9cf8a', armL: [-6, 30], armR: [14, 26] }) +
        seedling(118, 158, 1.1) + E(100, 170, 30, 5, '#8cbfd4', 0);
    },

    // ===================== 行事の もの =====================
    hinaningyo: function () {
      return sh(100, 176, 70) + R(26, 156, 148, 16, 4, '#e2585f') + hina(68, 112, 1.5, 'o') + hina(132, 112, 1.5, 'm');
    },
    hishimochi: function () {
      return sh(100, 176, 50) + hishi(100, 112, 2);
    },
    hinaarare: function () {
      var a = '';
      [[-24, -6, '#f4a9bc'], [-10, -12, '#fbf8ef'], [6, -10, '#a3cf7a'], [22, -6, '#f6d35a'], [-16, 4, '#a3cf7a'], [0, 0, '#f4a9bc'], [16, 4, '#fbf8ef'],
        [-30, 6, '#fbf8ef'], [30, 6, '#f4a9bc'], [-4, -20, '#f6d35a'], [12, -22, '#f4a9bc']].forEach(function (p) { a += C(p[0], p[1], 7, p[2], 2.2); });
      return sh(100, 172, 56) +
        G(T(100, 112, 1.5), a + P('M-40 6 H40 Q38 36 0 38 Q-38 36 -40 6Z', '#e98a6a') + L('M-30 18 H30', '#ffffff', 2.5) + R(-12, 38, 24, 6, 2, '#c96a52', 2.5));
    },
    koinobori: function () {
      return K.cloud(150, 42, 0.8) + koinoboriPole(48, 100, 1.05);
    },
    kabutoKazari: function () {
      return sh(100, 176, 62) +
        G(T(100, 118, 1.6),
          P('M-32 20 Q-34 -16 0 -18 Q34 -16 32 20Z', '#4a4f63') + hl(-16, -6, 6, 3, -20) +
          P('M-40 20 Q-48 30 -40 36 H40 Q48 30 40 20Z', '#3a4060') + L('M-38 28 H38', '#f0c44a', 2.5) +
          P('M-14 -16 Q-30 -40 -36 -52 Q-18 -44 -6 -18Z', '#f0c44a', 3) + P('M14 -16 Q30 -40 36 -52 Q18 -44 6 -18Z', '#f0c44a', 3) +
          C(0, -6, 6, '#f0c44a', 2.5) + L('M-28 6 H28', '#f0c44a', 3));
    },
    kashiwamochi: function () {
      return sh(100, 160, 60) + kashiwa(100, 112, 1.6);
    },
    shosho: function () {
      return sh(100, 170, 64) +
        G(T(100, 100, 1, -8), R(-56, -40, 112, 80, 4, '#fbf6ea') + R(-48, -32, 96, 64, 2, 'none', 2) +
          L('M-30 -16 H30 M-30 -4 H30 M-30 8 H20', '#c9bfa8', 4) + C(30, 22, 8, '#e2585f', 2)) +
        G(T(108, 150, 1, -12), R(-58, -10, 116, 20, 10, '#2f2a28') + R(-26, -10, 12, 20, 0, '#e2585f', 0) + R(-14, -10, 6, 20, 0, '#fbf6ea', 0) + hl(10, -5, 20, 2, 0));
    },
    hanamidango: function () {
      return sh(100, 172, 50) + dango(84, 104, 1.5, -12) + dango(132, 112, 1.2, 14);
    },
    carnation: function () {
      return sh(100, 186, 40) + carnation(100, 80, 1.55);
    },
    botamochi: function () {
      function ohagi(x, y, s) {
        return G(T(x, y, s), E(0, 0, 30, 22, '#6b3f3a') + E(-10, -8, 8, 4, '#8a5a50', 0) +
          [[-14, -2], [-4, 6], [8, -6], [14, 6], [0, -12], [-18, 8], [18, -4]].map(function (p) { return C(p[0], p[1], 2.2, '#4f2c29', 0); }).join(''));
      }
      return E(100, 140, 72, 22, '#f3f0ea') + E(100, 136, 56, 14, 'none', 2) +
        ohagi(74, 118, 1.2) + ohagi(128, 120, 1.2) + ohagi(100, 96, 1.1);
    },
    obento: function () {
      return sh(100, 160, 70) + bentoBox(100, 110, 1.7) +
        G(T(100, 160, 1), L('M-60 0 H60', '#e2585f', 0));
    },
    suito: function () {
      return L('M74 52 Q40 100 72 150 M126 52 Q160 100 128 150', '#e2585f', 5) +
        sh(100, 182, 40) +
        R(64, 62, 72, 116, 22, '#7cc0e8') + R(78, 40, 44, 26, 8, '#5a92d8') + R(86, 30, 28, 14, 6, '#4f6fa8') +
        R(72, 98, 56, 46, 10, '#f3f0ea', 2.5) + K.sparkle(100, 120, 1.4, '#9fd0ea') + hl(76, 80, 4, 12, 0);
    },
    nae: function () {
      var leaves = '';
      for (var i = -4; i <= 4; i++) leaves += L('M' + (100 + i * 2) + ' 120 Q' + (100 + i * 10) + ' 80 ' + (100 + i * 18) + ' ' + (44 + Math.abs(i) * 8), i % 2 ? '#5fae4a' : '#7cc463', 4);
      return sh(100, 180, 40) + leaves +
        L('M90 134 Q86 160 80 172 M100 134 V176 M110 134 Q114 160 120 172 M96 134 L88 168 M104 134 L112 168', '#b39a74', 2.5) +
        R(84, 116, 32, 16, 6, '#e2c48a') + L('M84 124 H116', '#c9a06a', 2);
    }
  });

  K.add({
    // ===================== 食べ物 =====================
    ichigo: function () {
      function berry(x, y, s, rot) {
        var seeds = '';
        [[-12, -4], [0, -8], [12, -4], [-8, 8], [6, 6], [-2, 20], [14, 12], [-14, 14], [0, 30]].forEach(function (p) {
          seeds += E(p[0], p[1], 1.6, 2.6, '#f6e08a', 0);
        });
        return G(T(x, y, s, rot),
          P('M0 40 Q-30 20 -30 -6 Q-28 -22 0 -20 Q28 -22 30 -6 Q30 20 0 40Z', '#ec4d57') + seeds + hl(-16, -4, 5, 9, 20) +
          P('M0 -18 L-20 -26 L-8 -24 L-14 -34 L-2 -26 L0 -36 L4 -26 L14 -34 L10 -24 L22 -26Z', '#6fb85a', 2.5) +
          O('M0 -28 Q2 -36 6 -40', '#6fb85a', 3));
      }
      return sh(100, 176, 64) + K.leaf(150, 176, 36, 16, 60, '#6fb85a') +
        berry(76, 110, 1.5, -12) + berry(140, 128, 1.05, 16) +
        G(T(150, 66, 0.9), K.ring(0, 0, 5, function () { return E(0, -9, 7, 9, '#ffffff', 2); }) + C(0, 0, 5, '#f6d35a', 2));
    },
    takenoko: function () {
      var out = sh(100, 182, 52) + P('M44 182 Q50 120 100 24 Q150 120 156 182Z', '#e4c08a');
      out += P('M44 182 Q60 150 100 150 Q140 150 156 182Z', '#b98552');
      out += P('M52 150 Q70 110 100 110 Q120 116 140 150 Q100 132 52 150Z', '#c99260');
      out += P('M64 112 Q82 74 100 70 Q116 80 128 112 Q100 96 64 112Z', '#d6a36c');
      out += P('M80 72 Q92 44 100 30 Q108 50 116 72 Q100 62 80 72Z', '#b98552');
      out += P('M96 32 Q100 14 106 10 Q104 22 104 34Z', '#9fcf6a', 2.5);
      out += L('M58 160 l4 -6 M76 156 l3 -6 M120 156 l3 -6 M138 160 l4 -6 M80 124 l3 -6 M116 124 l3 -6', dk('#b98552', 0.3), 2);
      out += E(100, 184, 50, 6, '#f3e3c0', 2.5);
      return out + hl(80, 140, 5, 12, 20);
    },
    sakuramochi: function () {
      function mochi(x, y, s) {
        var grains = '';
        [[-14, -4], [-4, -10], [8, -6], [16, 2], [-10, 6], [2, 2], [12, 10], [-2, 12]].forEach(function (p) { grains += E(p[0], p[1], 3, 2, '#fbd3df', 0); });
        return G(T(x, y, s),
          E(0, 0, 32, 24, '#f6b8c8') + grains + hl(-14, -10, 8, 4, -20) +
          P('M8 -22 Q40 -16 38 10 Q34 26 12 24 Q30 8 8 -22Z', '#8fbd62') + L('M12 -16 Q30 0 18 20', '#5a8a3c', 1.8));
      }
      return E(100, 146, 74, 22, '#f3f0ea') + E(100, 142, 58, 14, 'none', 2) +
        mochi(72, 118, 1.25) + mochi(130, 116, 1.2) + sakuraFlower(100, 64, 18);
    },
    kyabetsu: function () {
      var Gc = '#b7de8a';
      return sh(100, 180, 64) +
        C(100, 108, 66, '#8fcb6a') +
        P('M44 108 Q40 52 100 46 Q160 52 156 108 Q150 150 100 160 Q50 150 44 108Z', Gc) +
        P('M64 110 Q60 72 100 68 Q140 72 136 110 Q130 140 100 144 Q70 140 64 110Z', '#cbe8a4') +
        L('M100 160 Q96 120 100 70 M100 120 Q80 112 70 92 M100 120 Q122 110 132 92 M100 140 Q76 134 58 120 M100 140 Q126 134 144 120', '#8fc56a', 2.5) +
        P('M38 118 Q24 90 44 70 Q50 100 38 118Z', '#8fcb6a', 2.5) + P('M162 118 Q176 90 156 70 Q150 100 162 118Z', '#8fcb6a', 2.5) +
        hl(78, 74, 12, 6, -30);
    },
    soramame: function () {
      var pod = '#8fcb6a';
      return sh(100, 170, 72) +
        G(T(100, 112, 1, -18),
          P('M-76 6 Q-76 -30 -30 -26 Q0 -40 34 -26 Q78 -30 78 6 Q60 36 0 30 Q-60 36 -76 6Z', pod) +
          P('M-66 4 Q-62 -14 -30 -14 Q0 -24 34 -14 Q66 -14 66 4 Q50 20 0 18 Q-50 20 -66 4Z', '#f7f6e6', 2.5) +
          [-38, 0, 38].map(function (x) {
            return E(x, 0, 17, 13, '#a6d47a') + P('M' + (x - 6) + ' -12 Q' + x + ' -16 ' + (x + 6) + ' -12', 'none', 2.5) + hl(x - 6, -4, 5, 3, -20);
          }).join('') +
          O('M78 4 Q90 0 92 -10', '#6fa955', 4));
    },
    asparagus: function () {
      function spear(x, s, rot) {
        var o = O('M0 0 V-118', '#8cc764', 12);
        [-40, -66, -90].forEach(function (y) { o += P('M-7 ' + y + ' L0 ' + (y - 10) + ' L7 ' + y + 'Z', '#6fae4c', 2); });
        o += P('M-8 -112 Q-8 -132 0 -138 Q8 -132 8 -112Z', '#7dbb58', 2.5) + L('M-6 -122 L0 -126 L6 -122', '#5a9a3e', 1.8);
        return G(T(x, 178, s, rot), o);
      }
      return sh(100, 180, 50) + spear(76, 1, -10) + spear(124, 1, 10) + spear(88, 1.1, -4) + spear(112, 1.1, 4) + spear(100, 1.15, 0) +
        R(70, 132, 60, 14, 4, '#e2585f') + hl(80, 136, 8, 2, 0);
    },
    greenpeas: function () {
      return sh(100, 168, 72) +
        G(T(100, 108, 1, 12),
          P('M-80 0 Q-60 -36 0 -34 Q60 -36 84 -8 Q60 30 0 30 Q-60 30 -80 0Z', '#7cc463') +
          P('M-66 0 Q-50 -20 0 -20 Q50 -20 70 -6 Q50 16 0 16 Q-50 16 -66 0Z', '#e8f3c8', 2.5) +
          [-44, -20, 4, 28, 50].map(function (x) { return C(x, -2, 11, '#9cd46f') + hl(x - 4, -6, 3.5, 2, -20); }).join('') +
          P('M-80 0 L-90 -10 L-86 4Z', '#6fa955', 2.5)) +
        C(60, 160, 9, '#9cd46f') + C(80, 166, 9, '#9cd46f') + C(142, 58, 9, '#9cd46f');
    },
    tamanegi: function () {
      return sh(100, 182, 52) +
        O('M100 64 Q94 40 80 20', '#7cc463', 7) + O('M100 64 Q104 36 120 18', '#8ccf6c', 7) +
        P('M100 60 Q40 90 50 140 Q62 176 100 178 Q138 176 150 140 Q160 90 100 60Z', '#fbf6e6') +
        L('M100 64 Q70 100 76 172 M100 64 Q130 100 124 172 M100 64 V176', '#e8dcc0', 2.2) +
        L('M88 178 l-4 8 M100 178 v9 M112 178 l4 8', '#c9b48a', 2.5) +
        hl(72, 110, 6, 16, 20);
    },
    asari: function () {
      function clam(x, y, s, rot, col) {
        var o = P('M-36 12 Q-38 -20 0 -32 Q38 -20 36 12 Q0 24 -36 12Z', col);
        o += L('M-28 0 Q0 -12 28 0 M-24 -12 Q0 -24 24 -12', dk(col, 0.25), 2);
        o += P('M-18 4 l6 -8 l6 8 l6 -8 l6 8 l6 -8', 'none', 1.8);
        o += P('M-8 -30 Q0 -36 8 -30 Z', dk(col, 0.2), 2) + hl(-16, -14, 7, 3, -20);
        return G(T(x, y, s, rot), o);
      }
      return E(100, 150, 78, 24, '#f3e3c0') + L('M40 150 Q100 166 160 150', '#e2c48a', 2) +
        clam(70, 124, 1.25, -10, '#c9b8a6') + clam(132, 126, 1.2, 14, '#a8b4c4') + clam(104, 92, 1.1, 0, '#d6c1a0');
    },
    katsuo: function () {
      var B = '#4f6488';
      return sh(100, 160, 72) +
        G(T(100, 104, 1.05),
          P('M-70 0 Q-40 -40 30 -34 Q66 -24 76 0 Q66 24 30 32 Q-40 40 -70 0Z', '#dfe5ec') +
          P('M-70 0 Q-40 -40 30 -34 Q66 -24 76 0 Q40 -12 -70 0Z', B, 0) +
          L('M-40 6 Q0 4 40 12 M-36 16 Q0 14 36 22 M-30 -4 Q0 -6 50 4', '#8a9ab3', 3) +
          P('M-70 0 Q-40 -40 30 -34 Q66 -24 76 0 Q66 24 30 32 Q-40 40 -70 0Z', 'none') +
          P('M-66 0 L-92 -22 L-84 0 L-92 22Z', B) +
          P('M-10 -32 L0 -50 L16 -34Z', B, 2.5) + P('M-4 30 L4 42 L14 30Z', '#8a9ab3', 2.5) +
          C(52, -6, 6, '#ffffff', 2) + C(53, -6, 2.8, INK, 0) + L('M38 -14 Q44 0 38 14', INK, 2) +
          hl(10, -22, 16, 3, 4));
    },
    kusamochi: function () {
      function km(x, y, s) {
        return G(T(x, y, s), E(0, 0, 28, 20, '#86b55a') + E(-6, -2, 4, 3, '#6f9a48', 0) + E(10, 6, 3, 2, '#6f9a48', 0) +
          hl(-12, -8, 7, 3.5, -20));
      }
      return E(100, 144, 74, 22, '#f3f0ea') + E(100, 140, 58, 14, 'none', 2) +
        km(72, 122, 1.2) + km(130, 124, 1.2) + km(100, 102, 1.15) +
        G(T(150, 64, 1), K.leaf(0, 20, 34, 10, -30, '#8ab86a') + K.leaf(0, 20, 30, 9, 20, '#9cc77a') + K.leaf(0, 20, 26, 8, 60, '#8ab86a'));
    },
    fukinoto: function () {
      return sh(100, 178, 56) + P('M40 178 Q100 166 160 178', 'none') +
        P('M54 176 Q40 120 72 100 Q76 140 96 176Z', '#7cbc5a') + P('M146 176 Q160 120 128 100 Q124 140 104 176Z', '#7cbc5a') +
        P('M62 176 Q56 110 100 70 Q144 110 138 176Z', '#9cd46f') +
        P('M80 120 Q86 80 100 66 Q114 80 120 120 Q100 108 80 120Z', '#c9e89c') +
        [[92, 96], [104, 92], [98, 106], [110, 104], [88, 108]].map(function (p) { return C(p[0], p[1], 4, '#eef3c8', 1.5); }).join('') +
        L('M100 176 Q96 150 100 124', '#7cbc5a', 2.5) + hl(76, 140, 5, 12, 10);
    }
  });

  // ---------- 歌の 場面（丸い まどの 中に 描く） ----------
  var RR = 80;
  function sky(col) { return C(100, 100, RR, col, 0); }
  // 丸の 中で、y より 下を ぬる
  function below(y, col) {
    var dx = Math.sqrt(RR * RR - (y - 100) * (y - 100));
    return '<path d="M' + n(100 - dx) + ' ' + y + ' A' + RR + ' ' + RR + ' 0 ' + (y < 100 ? 1 : 0) + ' 0 ' + n(100 + dx) + ' ' + y + 'Z" fill="' + col + '"/>';
  }
  function rim() { return C(100, 100, RR, 'none', 4); }
  function notes() { return K.note(36, 54, 1.3) + K.note(168, 60, 1.1, '#8cb8e0'); }
  function bird(x, y, s, col, rot) {
    return G(T(x, y, s, rot),
      P('M-14 4 L-30 -4 L-28 8Z', dk(col, 0.1), 2.5) +
      E(-2, 6, 18, 13, col) + E(2, 12, 11, 6, '#f6ead2', 0) +
      C(12, -6, 11, col) + P('M21 -8 L30 -5 L21 -2Z', '#f0b04a', 2) +
      P('M-12 2 Q-2 -6 8 4 Q-2 12 -12 2Z', dk(col, 0.15), 2.2) +
      C(15, -8, 2, INK, 0) + E(12, -1, 2.6, 1.6, '#f29aa3', 0) +
      L('M-4 18 V24 M4 18 V24', INK, 2.2));
  }
  function house(x, y, s, roof) {
    return G(T(x, y, s), R(-20, -18, 40, 26, 2, '#f4ead3') + P('M-26 -16 L0 -36 L26 -16Z', roof || '#c96a52') + R(-6, -6, 12, 14, 1, '#c9a06a', 2.5));
  }
  function hillTree(x, y, s, col) {
    return G(T(x, y, s), O('M0 0 V-14', '#9b6b4b', 4) + C(0, -24, 14, col || '#f8c6d2'));
  }

  K.add({
    // ===================== 歌 =====================
    ogawa: function () {
      return sky('#dff0fa') + below(86, '#b7de8a') +
        '<path d="M104 86 Q86 110 110 130 Q134 150 98 180 L132 178 Q160 150 136 126 Q118 108 124 86Z" fill="#8fcbe8"/>' +
        L('M112 104 Q104 112 114 122 M120 150 Q130 158 118 168', '#ffffff', 2.5) +
        fourPetal(56, 120, 12, '#f6d23d') + fourPetal(70, 150, 10, '#f6d23d') +
        G(T(160, 120, 0.7), K.ring(0, 0, 5, function () { return E(0, -9, 6, 9, '#9b7bd0', 2); }) + C(0, 0, 3, '#f6d35a', 0)) +
        G(T(118, 140, 0.9), P('M-10 0 Q0 -8 10 0 Q0 8 -10 0Z M10 0 L16 -5 V5Z', '#f39c8a', 2) + C(-4, -1, 1.2, INK, 0)) +
        K.cloud(68, 54, 0.6) + rim() + notes();
    },
    chochoUta: function () {
      var field = '';
      for (var i = 0; i < 9; i++) field += fourPetal(32 + i * 17, 140 + (i % 2) * 14, 9, '#f6d23d');
      return sky('#e3f2fb') + below(126, '#9fd77f') + field +
        G(T(78, 86, 0.6), butterflyMini('#fbfaf4')) + G(T(130, 70, 0.5, 20), butterflyMini('#f6d659')) +
        K.sun(150, 40, 10) + rim() + notes();
    },
    harugakita: function () {
      return sky('#dff0fa') +
        P('M20 120 L70 56 L112 120Z', '#9cc77a') + P('M78 120 L130 48 L184 120Z', '#86b86a') + P('M58 70 L70 56 L82 70 L76 74 L70 68 L64 74Z', '#ffffff', 2) +
        P('M118 64 L130 48 L142 64 L136 68 L130 62 L124 68Z', '#ffffff', 2) +
        below(118, '#b7de8a') + house(80, 150, 0.9) + hillTree(126, 156, 1) + hillTree(150, 146, 0.8) + hillTree(46, 150, 0.8) +
        fourPetal(104, 170, 7, '#f6d23d') + fourPetal(60, 172, 6, '#f6d23d') + K.sun(46, 44, 11) + rim() + notes();
    },
    oborozukiyo: function () {
      return sky('#f6d3b8') + below(70, '#e6c3d6') + below(110, '#a99cc8') +
        C(128, 66, 26, '#fbf3d6', 0).replace('/>', ' opacity="0.6"/>') + C(128, 66, 17, '#f9e7a6', 2.5) +
        L('M86 74 H170 M96 84 H160', '#ffffff', 4, ' opacity="0.7"') +
        P('M20 120 Q60 108 100 118 Q140 126 180 114 V124 H20Z', '#7d6aa8', 0) +
        below(130, '#d9cf5a') + (function () { var f = ''; for (var i = 0; i < 9; i++) f += C(34 + i * 17, 144 + (i % 2) * 10, 5, '#f6d23d', 1.6); return f; })() +
        rim() + notes();
    },
    dokokade: function () {
      function sprout(x, y) {
        return O('M' + x + ' ' + y + ' V' + (y - 14), '#6fb85a', 3) + G(T(x, y - 14, 1), E(-7, -3, 7, 4, '#9cd46f', 2, -20) + E(7, -3, 7, 4, '#9cd46f', 2, 20));
      }
      return sky('#dff0fa') + below(128, '#c9a77a') +
        sprout(60, 150) + sprout(96, 158) + sprout(132, 148) + sprout(76, 174) + sprout(118, 176) +
        bird(100, 76, 1.3, '#c9a06a', -10) + L('M120 60 l10 -6 M122 70 l12 0', INK, 2) +
        K.cloud(58, 54, 0.5) + rim() + notes();
    },
    hanaUta: function () {
      function boat(x, y, s) {
        return G(T(x, y, s), P('M-26 0 H26 Q20 12 -20 12Z', '#c9894c') + O('M-4 -20 L14 14', '#9b6b4b', 2.5) + C(-4, -10, 6, '#fbe0c8') + R(-9, -4, 10, 8, 3, '#8ec5ea', 2));
      }
      var bank = '';
      [[34, 96], [56, 84], [146, 84], [168, 96]].forEach(function (p) { bank += C(p[0], p[1], 14, '#f8c6d2'); });
      return sky('#e3f2fb') + below(96, '#9fd77f') + below(108, '#8fcbe8') +
        L('M40 126 H70 M110 140 H150 M60 160 H96', '#ffffff', 2.5) + bank +
        boat(80, 128, 1.1) + boat(134, 152, 0.9) + rim() + notes();
    },
    koinoboriUta: function () {
      var tiles = '';
      for (var r = 0; r < 3; r++) {
        for (var i = 0; i < 9; i++) {
          var tx = 22 + i * 18 + (r % 2) * 9, ty = 150 + r * 12;
          if (Math.pow(tx + 9 - 100, 2) + Math.pow(ty - 100, 2) < 72 * 72) tiles += P('M' + tx + ' ' + ty + ' q9 -8 18 0', 'none', 2.5);
        }
      }
      return sky('#dff0fa') + below(140, '#9aa6b8') + tiles +
        P('M32 140 L64 126 H136 L168 140Z', '#7d8aa0') +
        O('M150 140 V44', '#c9a06a', 4) +
        G(T(150, 52, 1), koiFish(-50, 6, 0.85, '#4a4f63', 180) + koiFish(-44, 34, 0.7, '#e85f5f', 180) + koiFish(-40, 58, 0.55, '#5a92d8', 180)) +
        K.cloud(56, 48, 0.55) + rim() + K.note(34, 98, 0.9) + K.note(170, 100, 0.8, '#8cb8e0');
    },
    soshunka: function () {
      return sky('#e8eff6') + below(150, '#ffffff') +
        O('M24 120 Q80 100 120 106 Q150 110 178 92', '#7d5a42', 6) + O('M96 104 Q104 86 116 78', '#7d5a42', 4) +
        P('M40 113 Q70 100 104 104 Q80 108 40 116Z', '#ffffff', 2) +
        G(T(60, 108, 0.5), K.ring(0, 0, 5, function () { return C(0, -8, 6, '#f6b8c8', 2); }) + C(0, 0, 3, '#f6d35a', 0)) +
        G(T(150, 100, 0.45), K.ring(0, 0, 5, function () { return C(0, -8, 6, '#ffffff', 2); }) + C(0, 0, 3, '#f6d35a', 0)) +
        bird(112, 88, 1.2, '#a9b35a', 0) + L('M126 72 l8 -6 M128 80 l10 -1', INK, 2) +
        E(70, 160, 20, 5, '#dfe8ee', 0) + rim() + notes();
    },
    sekurabe: function () {
      return sky('#f4ead3') +
        R(108, 24, 34, 160, 2, '#d6a36c', 0) + L('M108 30 V176 M142 30 V176', INK, 3.5) + L('M118 40 V170', '#c08a52', 2) +
        L('M104 78 H126 M104 98 H126 M104 120 H126', '#7d5a42', 3) +
        K.kid(76, 178, 1.15, { shirt: '#f3a65a', bcol: '#5a77a8', armL: [-12, 20], armR: [18, -8] }) +
        G(T(150, 156, 0.8, 10), P('M0 -34 Q-10 0 0 20 Q10 0 0 -34Z', '#7cc463') + L('M-6 -8 L6 -2 M-6 2 L6 8', '#e8dcc0', 3) + O('M0 -34 V-46', '#7cc463', 2.5)) +
        rim() + notes();
    },
    sakurasakura: function () {
      var trees = '';
      [[50, 104, 20], [78, 90, 22], [112, 98, 24], [148, 88, 22], [64, 128, 18], [132, 126, 20]].forEach(function (t) { trees += C(t[0], t[1], t[2], '#f8c6d2'); });
      return sky('#f3eef6') + P('M20 118 Q60 60 100 72 Q150 56 180 110 V180 H20Z', '#cfe3b6', 0) + trees +
        L('M30 112 H90 M110 108 H176 M40 140 H96 M112 142 H164', '#ffffff', 5, ' opacity="0.8"') +
        sakuraFlower(80, 160, 14) + sakuraFlower(126, 164, 11) + rim() + notes();
    },
    haruyokoi: function () {
      return sky('#f4ead3') + below(150, '#d9c39a') +
        R(122, 40, 52, 112, 2, '#e8d9bd', 0) + L('M122 40 V152 M148 40 V152 M174 40 V152 M122 70 H174 M122 100 H174 M122 128 H174', '#a7896a', 2.5) +
        O('M24 64 Q60 70 84 56', '#7d5a42', 4) + C(46, 66, 4, '#f39cb2', 1.8) + C(62, 66, 4, '#f39cb2', 1.8) + C(76, 60, 3.5, '#f39cb2', 1.8) +
        K.kid(82, 168, 0.95, { shirt: '#f6b8c8', bcol: '#f6b8c8', bottom: 'skirt', style: 'bob', armL: [-12, 16], armR: [12, 16] }) +
        E(74, 165, 8, 4, '#e2585f', 2.5) + E(90, 165, 8, 4, '#e2585f', 2.5) +
        rim() + notes();
    },
    chatsumi: function () {
      return sky('#dff0fa') + below(96, '#cfe8b0') +
        teaBush(62, 122, 28) + teaBush(138, 118, 30) + teaBush(76, 150, 32) + teaBush(144, 150, 24) + teaBush(102, 172, 30) +
        K.kid(102, 134, 0.95, { shirt: '#4f6fa8', bcol: '#4f6fa8', style: 'bob', hat: '#e9cf8a', armL: [-12, 16], armR: [16, 6] }) +
        G(T(132, 104, 0.8), P('M-14 -6 H14 L10 16 H-10Z', '#c9a06a') + L('M-12 2 H12 M-11 9 H11', dk('#c9a06a', 0.3), 2)) +
        K.cloud(150, 54, 0.55) + rim() + notes();
    }
  });

  function butterflyMini(col) {
    return L('M-3 -18 Q-8 -30 -14 -32 M3 -18 Q8 -30 14 -32', INK, 2.5) +
      P('M-3 -8 Q-34 -36 -40 -12 Q-40 4 -3 0Z', col) + P('M3 -8 Q34 -36 40 -12 Q40 4 3 0Z', col) +
      P('M-3 2 Q-30 8 -24 26 Q-14 32 -3 8Z', col) + P('M3 2 Q30 8 24 26 Q14 32 3 8Z', col) +
      E(0, 0, 4, 16, '#5a4a40') + C(-26, -14, 3.5, '#5a4a40', 0) + C(26, -14, 3.5, '#5a4a40', 0);
  }

  // ---------- 服の 部品 ----------
  function shirtShape(col, longSleeve) {
    var sl = longSleeve ? 'L-58 36 L-44 42 L-30 -2' : 'L-50 -6 L-38 4 L-30 -2';
    var sr = longSleeve ? 'L58 36 L44 42 L30 -2' : 'L50 -6 L38 4 L30 -2';
    return 'M-18 -40 Q0 -32 18 -40 L36 -32 ' + sr.replace('L30 -2', 'L30 -2') + ' L30 46 H-30 L-30 -2 ' + sl.split(' ').reverse().join(' ').replace(/^/, '') + 'Z';
  }
  function garment(col, o) {
    o = o || {};
    // 体と そで（そでは 長い）
    var out = P('M-30 -34 L-56 34 L-40 40 L-28 6Z', o.sleeve || col) + P('M30 -34 L56 34 L40 40 L28 6Z', o.sleeve || col);
    out += P('M-18 -42 Q0 -34 18 -42 L32 -34 V46 H-32 V-34Z', col);
    return out;
  }

  K.add({
    // ===================== てんき・ふく =====================
    haruichiban: function () {
      return L('M20 70 Q70 56 110 70 M30 96 Q80 84 130 96 M24 124 Q60 116 96 124', '#9fc7e0', 5) +
        K.kid(120, 182, 1.2, { shirt: '#f39c5a', bcol: '#5a77a8', armL: [-22, -2], armR: [6, -38], legs: 'walk' }) +
        G(T(56, 54, 1, -30), P('M-20 6 Q-18 -16 0 -16 Q18 -16 20 6Z', '#f6d35a') + P('M-28 6 H28 Q24 12 -24 12Z', '#e9b83a')) +
        G(T(160, 70, 0.6, 30), K.ring(0, 0, 5, function () { return E(0, -9, 6, 9, '#f8c6d2', 0); })) +
        G(T(170, 120, 0.5, -20), K.ring(0, 0, 5, function () { return E(0, -9, 6, 9, '#f8c6d2', 0); }));
    },
    pokapoka: function () {
      return K.sun(100, 64, 30) + K.face(100, 68, 1.1) +
        P('M20 172 Q100 140 180 172', 'none', 0) + E(100, 176, 80, 14, '#b7de8a', 0) +
        fourPetal(48, 160, 10, '#f6d23d') + fourPetal(150, 158, 10, '#f6d23d') +
        G(T(64, 124, 0.45), butterflyMini('#fbfaf4')) + G(T(142, 118, 0.4, 20), butterflyMini('#f6d659')) +
        sakuraFlower(100, 150, 14);
    },
    mask: function () {
      return sh(100, 160, 64) +
        L('M44 86 Q20 100 46 128 M156 86 Q180 100 154 128', '#ffffff', 6) + L('M44 86 Q20 100 46 128 M156 86 Q180 100 154 128', INK, 1.5) +
        P('M44 80 Q100 66 156 80 Q160 106 156 132 Q100 150 44 132 Q40 106 44 80Z', '#ffffff') +
        L('M48 96 Q100 86 152 96 M46 112 Q100 104 154 112 M48 126 Q100 122 152 126', '#cfd8e0', 2.5) +
        hl(70, 88, 12, 3, -6);
    },
    cardigan: function () {
      var c = '#f2a7b8';
      return sh(100, 176, 60) + G(T(100, 104, 1.35),
        garment(c) + P('M-14 -42 L0 -10 L14 -42 Q0 -36 -14 -42Z', '#f3f0ea', 2.5) + L('M0 -10 V46', INK, 2.5) +
        [-2, 12, 26, 38].map(function (y) { return C(5, y, 2.6, '#f3f0ea', 1.6); }).join('') +
        R(-32, 38, 64, 8, 3, dk(c, 0.1), 2.5) + R(-56, 30, 16, 8, 3, dk(c, 0.1), 2) + R(40, 30, 16, 8, 3, dk(c, 0.1), 2) +
        R(-26, 12, 16, 14, 3, 'none', 2) + R(10, 12, 16, 14, 3, 'none', 2) + hl(-20, -24, 4, 8, 10));
    },
    jumper: function () {
      var c = '#6fa0d8';
      return sh(100, 176, 60) + G(T(100, 104, 1.35),
        garment(c) + P('M-18 -42 Q0 -56 18 -42 Q0 -34 -18 -42Z', dk(c, 0.15), 2.5) +
        L('M0 -38 V46', INK, 2.5) + L('M0 -36 V44', '#f3f0ea', 1.4, ' stroke-dasharray="2 3"') + R(-3, -30, 6, 6, 1, '#f0c44a', 1.6) +
        R(-32, 38, 64, 8, 3, '#e4e8f0', 2.5) + R(-56, 30, 16, 8, 3, '#e4e8f0', 2) + R(40, 30, 16, 8, 3, '#e4e8f0', 2) +
        L('M-24 8 l8 10 M24 8 l-8 10', INK, 2.5) + hl(-20, -24, 4, 8, 10));
    },
    nagasode: function () {
      var c = '#a9d88a';
      return sh(100, 176, 60) + G(T(100, 104, 1.35),
        garment(c) + P('M-18 -42 L-6 -26 L0 -38 L6 -26 L18 -42 Q0 -36 -18 -42Z', '#f3f0ea', 2.5) +
        L('M0 -36 V46', INK, 2) + C(4, -18, 2.4, '#f3f0ea', 1.5) + C(4, 0, 2.4, '#f3f0ea', 1.5) + C(4, 18, 2.4, '#f3f0ea', 1.5) +
        R(-20, -14, 14, 12, 2, 'none', 2) + L('M-56 30 L-40 36 M56 30 L40 36', INK, 2) + hl(-20, -24, 4, 8, 10));
    },
    boushi: function () {
      return sh(100, 160, 64) +
        P('M40 120 Q36 52 100 50 Q160 52 156 120Z', '#f6d35a') + P('M40 120 Q100 108 156 120 Q190 128 178 140 Q100 150 40 136 Q30 128 40 120Z', '#e9b83a') +
        L('M100 50 Q90 84 92 116 M70 60 Q60 90 62 118 M130 60 Q140 90 138 118', dk('#f6d35a', 0.15), 2) +
        C(100, 50, 6, '#e9b83a', 2.5) + hl(66, 76, 8, 14, 20) + L('M100 140 Q80 160 64 168 M120 140 Q130 160 138 168', '#e2585f', 2.5);
    },
    kasa: function () {
      var drops = '';
      [[34, 40], [60, 28], [150, 34], [176, 56], [28, 90], [178, 110], [40, 150], [164, 160]].forEach(function (p) { drops += K.drop(p[0], p[1], 1.1); });
      return drops + sh(100, 184, 40) +
        P('M30 104 Q34 40 100 36 Q166 40 170 104 Q156 94 144 104 Q128 92 114 104 Q100 94 86 104 Q72 92 56 104 Q44 94 30 104Z', '#ee6b7d') +
        L('M100 36 Q86 70 86 104 M100 36 Q114 70 114 104 M100 36 Q60 60 56 104 M100 36 Q140 60 144 104', dk('#ee6b7d', 0.2), 2.5) +
        C(100, 34, 4, '#f3f0ea', 2) + O('M100 104 V166 Q100 178 88 178 Q80 176 80 168', '#9b6b4b', 4) + hl(60, 62, 8, 14, 30);
    },
    nagagutsu: function () {
      function boot(x, s) {
        return G(T(x, 160, s),
          P('M-18 -70 H18 V-10 Q40 -8 42 8 Q42 14 36 14 H-18Z', '#f6c93b') + R(-22, -76, 44, 10, 4, '#f6d659') +
          L('M-18 10 H38', INK, 3) + R(-18, 10, 56, 6, 2, '#d9a92a', 2) + hl(-8, -46, 4, 14, 0));
      }
      return E(100, 172, 80, 14, '#a9d4ef') + L('M40 172 H70 M120 176 H160', '#ffffff', 2.5) + boot(66, 1) + boot(130, 1) +
        K.drop(170, 120, 1.2) + K.drop(30, 120, 1);
    },
    raincoat: function () {
      var c = '#8cc9e8';
      return K.drop(30, 50, 1.1) + K.drop(170, 40, 1.1) + K.drop(160, 120, 1) + K.drop(36, 130, 1) +
        sh(100, 184, 40) +
        G(T(100, 104, 1.4),
          P('M-24 -36 Q-46 40 -40 54 H40 Q46 40 24 -36Z', c) + P('M-26 -38 Q-28 -64 0 -64 Q28 -64 26 -38 Q0 -30 -26 -38Z', c) +
          C(0, -40, 15, '#fbe0c8') + K.face(0, -38, 0.8) + P('M-26 -38 Q-28 -64 0 -64 Q28 -64 26 -38 Q14 -54 0 -54 Q-14 -54 -26 -38Z', dk(c, 0.1)) +
          L('M0 -24 V54', INK, 2.5) + C(-5, -10, 2.4, '#f3f0ea', 1.5) + C(-5, 8, 2.4, '#f3f0ea', 1.5) + C(-5, 26, 2.4, '#f3f0ea', 1.5) +
          E(-12, 60, 8, 5, '#f6c93b', 2.5) + E(12, 60, 8, 5, '#f6c93b', 2.5) + hl(-20, -6, 4, 12, 10));
    },
    niji: function () {
      var cols = ['#ee6b6b', '#f3a65a', '#f6d35a', '#8fcb6a', '#6fa0d8', '#9b7bd0'];
      var out = '';
      cols.forEach(function (c, i) {
        var r = 74 - i * 9;
        out += '<path d="M' + (100 - r) + ' 140 A' + r + ' ' + r + ' 0 0 1 ' + (100 + r) + ' 140" fill="none" stroke="' + c + '" stroke-width="9"/>';
      });
      return '<path d="M26 140 A74 74 0 0 1 174 140" fill="none" stroke="' + INK + '" stroke-width="3.5"/>' + out +
        '<path d="M73 140 A27 27 0 0 1 127 140" fill="none" stroke="' + INK + '" stroke-width="3.5"/>' +
        K.cloud(40, 142, 0.8) + K.cloud(160, 142, 0.8);
    },
    kumori: function () {
      return G(T(76, 70, 1), K.sun(0, 0, 22)) + K.cloud(118, 92, 1.3, '#e3e8ee') + K.cloud(78, 136, 1.4, '#d2d9e2') + K.cloud(140, 150, 0.9, '#e3e8ee');
    },

    // ===================== あそび・くらし =====================
    watage: function () {
      var seeds = '';
      [[120, 70, 0], [140, 56, 20], [150, 84, -10], [166, 66, 30], [132, 40, -20]].forEach(function (p) {
        seeds += G(T(p[0], p[1], 1, p[2]), L('M0 0 V-10', '#bfb39e', 1.5) + K.ring(0, -12, 8, function () { return L('M0 0 V-6', '#cfc6b4', 1.4); }));
      });
      return seeds + K.kid(72, 182, 1.3, { shirt: '#9fd77f', bcol: '#5a77a8', style: 'bob', armL: [-12, 20], armR: [24, -6] }) +
        O('M106 112 L112 78', '#9cc28a', 3) + C(112, 72, 9, '#ffffff', 1.6) + E(88, 88, 2.5, 2, INK, 0) +
        fourPetal(150, 170, 8, '#f6c93b') + fourPetal(170, 156, 7, '#f6c93b');
    },
    hanakanmuri: function () {
      var crown = '';
      for (var i = 0; i < 12; i++) {
        var a = i * 30 * Math.PI / 180;
        var x = 100 + Math.cos(a) * 58, y = 110 + Math.sin(a) * 30;
        crown += G(T(x, y, 0.9), C(0, 0, 13, i % 3 ? '#ffffff' : '#fbe4ec', 2.2) + K.ring(0, 0, 8, function () { return E(0, -7, 2.6, 4, '#f7f2ea', 1.2); }) + C(0, 0, 3, '#f6eecc', 0));
      }
      return sh(100, 160, 70) + '<ellipse cx="100" cy="110" rx="58" ry="30" fill="none" stroke="#6cb85a" stroke-width="9"/>' +
        '<ellipse cx="100" cy="110" rx="58" ry="30" fill="none" stroke="' + INK + '" stroke-width="2" stroke-dasharray="6 10"/>' + crown +
        G(T(150, 52, 1), K.ring(0, 0, 3, function () { return P('M0 0 Q-12 -6 -10 -16 Q-4 -22 0 -14 Q4 -22 10 -16 Q12 -6 0 0Z', '#6cb85a', 2); }));
    },
    shiohigari: function () {
      return P('M14 120 Q100 108 186 120 V186 H14Z', '#ead7a8') + P('M14 100 Q100 90 186 100 V120 Q100 108 14 120Z', '#9fd4ee', 0) +
        L('M30 106 H60 M120 104 H160', '#ffffff', 2.5) +
        K.kid(84, 176, 1.15, { shirt: '#f39c5a', bcol: '#5a77a8', hat: '#f3f0ea', armL: [16, 24], armR: [26, 14] }) +
        G(T(118, 168, 1, -20), O('M0 0 V-36', '#e2585f', 3) + P('M-12 0 H12', 'none') + L('M-10 0 H10 M-10 0 V8 M-3 0 V8 M4 0 V8 M10 0 V8', INK, 2.5)) +
        G(T(150, 160, 1), P('M-16 -16 H16 L12 16 H-12Z', '#5aa6d8') + L('M-16 -16 Q0 -36 16 -16', INK, 2) + E(0, -16, 16, 4, '#8fc6e8', 2)) +
        G(T(40, 170, 0.6), P('M-20 6 Q-22 -12 0 -18 Q22 -12 20 6 Q0 12 -20 6Z', '#c9b8a6')) + G(T(62, 182, 0.5), P('M-20 6 Q-22 -12 0 -18 Q22 -12 20 6 Q0 12 -20 6Z', '#a8b4c4'));
    },
    ichigogari: function () {
      function plant(x, y) {
        return K.leaf(x, y, 26, 10, -40, '#6fb85a') + K.leaf(x, y, 26, 10, 40, '#6fb85a') + K.leaf(x, y, 24, 9, 0, '#7cc463') +
          G(T(x + 14, y + 8, 0.5), P('M0 40 Q-30 20 -30 -6 Q-28 -22 0 -20 Q28 -22 30 -6 Q30 20 0 40Z', '#ec4d57') + P('M-16 -20 L0 -26 L16 -20 L0 -14Z', '#6fb85a', 2));
      }
      return P('M20 60 Q100 10 180 60 V80 H20Z', '#e8f2f6') + L('M20 60 V170 M180 60 V170 M100 26 V60', '#b9c9d2', 3) +
        R(14, 150, 172, 30, 6, '#c9a77a') + plant(40, 150) + plant(150, 150) +
        K.kid(96, 172, 1.05, { shirt: '#f6b8c8', bcol: '#5a77a8', style: 'bob', armL: [-14, 18], armR: [22, 10] }) +
        G(T(136, 140, 0.9), P('M-16 -10 H16 L12 12 H-12Z', '#f3e3c0') + L('M-12 -10 Q0 -28 12 -10', INK, 2.5) + C(-6, -12, 5, '#ec4d57', 1.6) + C(4, -12, 5, '#ec4d57', 1.6));
    },
    takenokohori: function () {
      function bamboo(x) { return O('M' + x + ' 186 V18', '#8fc46a', 10) + L('M' + (x - 5) + ' 60 H' + (x + 5) + ' M' + (x - 5) + ' 110 H' + (x + 5) + ' M' + (x - 5) + ' 150 H' + (x + 5), INK, 2); }
      return bamboo(30) + bamboo(172) + K.leaf(30, 40, 30, 7, 60, '#8fc46a') + K.leaf(172, 50, 30, 7, -60, '#8fc46a') +
        P('M14 160 Q100 150 186 160 V186 H14Z', '#c9a77a', 0) +
        G(T(134, 174, 0.55), P('M-50 0 Q-44 -56 0 -140 Q44 -56 50 0Z', '#d6a36c', 5) + P('M-40 -30 Q0 -50 40 -30 M-28 -70 Q0 -86 28 -70', 'none', 4) + P('M-4 -136 Q0 -156 6 -160 Q4 -146 4 -134Z', '#9fcf6a', 4)) +
        K.kid(80, 176, 1.15, { shirt: '#e9c56a', bcol: '#5a77a8', hat: '#f3f0ea', armL: [20, 6], armR: [30, 2] }) +
        G(T(116, 150, 1, -40), O('M0 -40 V0', '#c9a06a', 3.5) + P('M-8 0 H8 L5 14 H-5Z', '#a9b3bd'));
    },
    tsukushitori: function () {
      function tk(x, y, s) {
        return G(T(x, y, s), O('M0 0 V-28', '#efe0c0', 6) + P('M-7 -28 Q-8 -44 0 -48 Q8 -44 7 -28Z', '#c79a68', 2.5));
      }
      return P('M14 150 Q100 136 186 150 V186 H14Z', '#b7de8a', 0) +
        tk(30, 170, 1) + tk(46, 176, 0.9) + tk(166, 168, 1) + tk(150, 178, 0.85) +
        K.kid(92, 176, 1.15, { shirt: '#f6d35a', bcol: '#e2585f', bottom: 'skirt', style: 'long', armL: [24, 18], armR: [30, 6] }) +
        G(T(140, 150, 1), P('M-18 -10 H18 L14 14 H-14Z', '#d9b98a') + L('M-16 -2 H16 M-15 6 H15', dk('#d9b98a', 0.3), 2) + L('M-14 -10 Q0 -30 14 -10', INK, 2.5) +
          G(T(-6, -10, 0.5), P('M-7 0 Q-8 -16 0 -20 Q8 -16 7 0Z', '#c79a68', 2.5)) + G(T(6, -10, 0.5), P('M-7 0 Q-8 -16 0 -20 Q8 -16 7 0Z', '#c79a68', 2.5)));
    },
    picnic: function () {
      return P('M20 150 L56 118 H180 L156 168 H20Z', '#f3f0ea') +
        L('M44 128 L30 158 M80 118 L66 160 M116 118 L102 164 M152 118 L138 166 M44 134 H172 M30 148 H162', '#e2585f', 4) +
        P('M20 150 L56 118 H180 L156 168 H20Z', 'none') +
        G(T(84, 110, 1), R(-30, -6, 60, 34, 6, '#d6a36c') + L('M-30 6 H30 M-30 16 H30 M-14 -6 V28 M2 -6 V28 M18 -6 V28', dk('#d6a36c', 0.3), 2) +
          L('M-22 -6 Q0 -36 22 -6', INK, 5) + L('M-22 -6 Q0 -36 22 -6', '#c08a52', 2.5)) +
        G(T(136, 128, 1), P('M-18 6 L0 -16 L18 6Z', '#fbf6ea') + L('M-14 2 L0 -12 L14 2', '#f6d35a', 4) + L('M-12 6 H12', '#8fcb6a', 3)) +
        G(T(150, 92, 1), R(-8, -14, 16, 30, 4, '#f39c5a') + R(-8, -14, 16, 8, 3, '#f6d35a', 2.5) + O('M4 -14 L8 -26', '#e9e4da', 2)) +
        K.sun(40, 46, 12) + fourPetal(30, 176, 7, '#f6d23d') + fourPetal(172, 180, 6, '#f6d23d');
    },
    otamasukui: function () {
      return E(104, 150, 82, 30, '#a9d4ef') + L('M50 146 H80 M130 160 H160', '#ffffff', 2.5) +
        G(T(130, 150, 0.6), E(0, 0, 15, 12, '#5c5560') + P('M10 0 Q30 -10 44 4 Q30 0 22 10Z', '#5c5560', 2.5)) +
        G(T(70, 160, 0.5, 20), E(0, 0, 15, 12, '#5c5560') + P('M10 0 Q30 -10 44 4 Q30 0 22 10Z', '#5c5560', 2.5)) +
        K.kid(64, 128, 1, { shirt: '#8ec5ea', bcol: '#5a77a8', hat: '#f6d35a', armL: [20, 6], armR: [30, -4] }) +
        O('M106 74 L138 130', '#c9a06a', 3) + E(142, 138, 14, 9, '#ffffff', 2.5, 30) + L('M132 134 l18 8 M136 130 l12 14', '#cfd8e0', 1.4) +
        G(T(166, 100, 1), P('M-14 -12 H14 L11 14 H-11Z', '#7cc0e8') + E(0, -12, 14, 4, '#bfe2f3', 2) + L('M-14 -12 Q0 -30 14 -12', INK, 2));
    },
    shabondama: function () {
      var b = '';
      [[132, 60, 22], [160, 100, 14], [110, 30, 10], [150, 150, 12], [176, 56, 9], [96, 74, 8]].forEach(function (p) {
        b += C(p[0], p[1], p[2], '#e6f3fb', 2).replace('fill="#e6f3fb"', 'fill="#e6f3fb" fill-opacity="0.6"') +
          '<path d="M' + n(p[0] - p[2] * 0.6) + ' ' + n(p[1] - p[2] * 0.1) + ' A' + n(p[2] * 0.6) + ' ' + n(p[2] * 0.6) + ' 0 0 1 ' + n(p[0] - p[2] * 0.1) + ' ' + n(p[1] - p[2] * 0.6) + '" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>' +
          E(p[0] + p[2] * 0.3, p[1] + p[2] * 0.35, p[2] * 0.25, p[2] * 0.12, '#f6b8c8', 0, -30);
      });
      return b + K.kid(66, 182, 1.25, { shirt: '#f6d35a', bcol: '#e2585f', bottom: 'skirt', style: 'bob', armL: [-12, 20], armR: [26, -8] }) +
        O('M92 98 L112 84', '#7cc0e8', 3) + C(114, 82, 4, 'none', 2);
    },
    kazaguruma: function () {
      var cols = ['#ee6b7d', '#f6d35a', '#6fa0d8', '#8fcb6a'];
      var bl = '';
      cols.forEach(function (c, i) {
        bl += G('translate(100 76) rotate(' + (i * 90) + ')', P('M0 0 L0 -50 Q30 -46 34 -20Z', c) + P('M0 0 L34 -20 L18 -10Z', dk(c, 0.15), 2));
      });
      return sh(100, 184, 30) + O('M100 80 V182', '#c9a06a', 6) + bl + C(100, 76, 6, '#f3f0ea', 2.5) +
        L('M30 60 Q46 54 60 60 M140 140 Q156 134 170 140', '#9fc7e0', 3.5);
    },
    randoseru: function () {
      var c = '#d9474f';
      return sh(100, 180, 56) +
        L('M70 52 Q56 20 100 18 Q144 20 130 52', INK, 9) + L('M70 52 Q56 20 100 18 Q144 20 130 52', '#9b2f36', 5) +
        R(46, 48, 108, 128, 20, c) + P('M46 68 Q46 48 66 48 H134 Q154 48 154 68 V118 Q100 132 46 118Z', dk(c, 0.1)) +
        L('M46 118 Q100 132 154 118', INK, 3) + R(90, 110, 20, 20, 4, '#f0c44a', 2.5) + R(96, 116, 8, 8, 2, '#d9a92a', 0) +
        L('M58 160 H142', dk(c, 0.25), 2.5) + hl(64, 74, 6, 14, 10) +
        G(T(152, 140, 1), C(0, 0, 9, '#f6d35a', 2.5) + L('M0 9 V18', INK, 2));
    },
    buranko: function () {
      return L('M30 30 H170', INK, 10) + L('M30 30 H170', '#c9a06a', 6) + O('M36 30 L24 184 M164 30 L176 184', '#e2585f', 6) +
        L('M80 36 L74 120 M120 36 L126 120', INK, 3) +
        K.kid(100, 150, 1, { shirt: '#9fd77f', bcol: '#5a77a8', armL: [-26, -24], armR: [26, -24], legs: 'sit' }) +
        R(68, 118, 64, 10, 4, '#c9894c') + P('M14 184 Q100 174 186 184', 'none', 0);
    }
  });

  // 一覧で 確かめるとき 用
  window.SEASON_OF = window.SEASON_OF || {};
  K.ids().forEach(function (id) { if (!window.SEASON_OF[id]) window.SEASON_OF[id] = 'haru'; });
})();
