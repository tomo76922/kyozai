// きせつクイズの 絵の 部品（すべての 絵で 同じ 決まりで 描く）
//
// ■ 絵の 決まり（viewBox は 0 0 200 200）
//   ・線：こげちゃ（INK）。外がわの 線は 3.5、こまかい ところは 2.5。かどは まるく する
//   ・色：やわらかい 中くらいの こさ。おくの 部品は dk()（少し こい色）、光る ところは hl()（白い つや）
//   ・影：物の 下に うすい 楕円の かげ（sh()）を おく
//   ・背景：季節の 色の うすい 丸と、小さな 季節の 小物（frame() が つける。絵の ほうでは 描かない）
//   ・歌の 絵は 場面の 絵に、小さな 音符を そえる（note()）
// ■ 絵を 足すとき
//   e-haru.js などで KE.add({ なまえ: function () { return '…'; } }) と 書く。
//   SVG は 厳密な XML で 書く（属性は かならず "" で かこむ。id は 使わない）
(function () {
  'use strict';

  var INK = '#4a3f37';
  var W = 3.5;     // 外がわの 線
  var W2 = 2.5;    // こまかい 線

  function n(v) { return Math.round(v * 10) / 10; }

  // ---------- 色 ----------
  function hex(c) {
    c = c.replace('#', '');
    if (c.length === 3) c = c.replace(/(.)/g, '$1$1');
    return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); });
  }
  function mix(a, b, t) {
    var x = hex(a), y = hex(b);
    return '#' + x.map(function (v, i) {
      var s = Math.round(v + (y[i] - v) * t).toString(16);
      return s.length < 2 ? '0' + s : s;
    }).join('');
  }
  function dk(c, t) { return mix(c, '#3a2c24', t == null ? 0.22 : t); }   // おくの 部品・かげの 色
  function lt(c, t) { return mix(c, '#ffffff', t == null ? 0.4 : t); }    // 明るい 色

  // ---------- 図形 ----------
  function sw(w) { return ' stroke="' + INK + '" stroke-width="' + (w == null ? W : w) + '" stroke-linejoin="round" stroke-linecap="round"'; }
  function fillAttr(f) { return ' fill="' + (f || 'none') + '"'; }
  function P(d, f, w) { return '<path d="' + d + '"' + fillAttr(f) + (w === 0 ? '' : sw(w)) + '/>'; }
  function C(cx, cy, r, f, w) {
    return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '"' + fillAttr(f) + (w === 0 ? '' : sw(w)) + '/>';
  }
  function E(cx, cy, rx, ry, f, w, rot) {
    return '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(rx) + '" ry="' + n(ry) + '"' + fillAttr(f) + (w === 0 ? '' : sw(w)) +
      (rot ? ' transform="rotate(' + n(rot) + ' ' + n(cx) + ' ' + n(cy) + ')"' : '') + '/>';
  }
  function R(x, y, w, h, r, f, sw_) {
    return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" rx="' + n(r || 0) + '"' +
      fillAttr(f) + (sw_ === 0 ? '' : sw(sw_)) + '/>';
  }
  // 線だけ（ふちどり なし）
  function L(d, col, w, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w || W2) + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
  }
  // ふちどりの ある 太い 線（くき・うで・あし など）
  function O(d, col, w) {
    return L(d, INK, w + 5) + L(d, col, w);
  }
  // まとめて うごかす
  function G(tf, inner, extra) { return '<g transform="' + tf + '"' + (extra || '') + '>' + inner + '</g>'; }
  function T(x, y, s, rot) { return 'translate(' + n(x) + ' ' + n(y) + ')' + (rot ? ' rotate(' + n(rot) + ')' : '') + (s && s !== 1 ? ' scale(' + n(s * 100) / 100 + ')' : ''); }

  // ---------- 影と つや ----------
  function sh(cx, cy, rx, ry) { return E(cx, cy, rx, ry || rx * 0.18, INK, 0) .replace('/>', ' opacity="0.13"/>'); }
  function hl(cx, cy, rx, ry, rot) {
    return E(cx, cy, rx, ry, '#ffffff', 0, rot).replace('/>', ' opacity="0.6"/>');
  }
  // かわいい かお（目と ほっぺ）
  function face(cx, cy, s, o) {
    s = s || 1;
    o = o || {};
    var e = 5 * s;
    var out = C(cx - e * 1.3, cy, 2.4 * s, INK, 0) + C(cx + e * 1.3, cy, 2.4 * s, INK, 0);
    if (o.blush !== false) out += E(cx - e * 2.4, cy + 4 * s, 3.2 * s, 2 * s, '#f29aa3', 0) + E(cx + e * 2.4, cy + 4 * s, 3.2 * s, 2 * s, '#f29aa3', 0);
    if (o.mouth !== false) out += L('M' + n(cx - 2.4 * s) + ' ' + n(cy + 4 * s) + ' Q' + n(cx) + ' ' + n(cy + 7 * s) + ' ' + n(cx + 2.4 * s) + ' ' + n(cy + 4 * s), INK, 1.8 * s);
    return out;
  }

  // ---------- よく 使う 部品 ----------
  // はっぱ（もとが 0,0、上に のびる）
  function leaf(x, y, len, wid, rot, col) {
    col = col || '#7cbf63';
    return G(T(x, y, 1, rot),
      P('M0 0 Q' + n(wid) + ' ' + n(-len * 0.45) + ' 0 ' + n(-len) + ' Q' + n(-wid) + ' ' + n(-len * 0.45) + ' 0 0Z', col, W2 + 0.5) +
      L('M0 -3 Q' + n(wid * 0.15) + ' ' + n(-len * 0.5) + ' 0 ' + n(-len * 0.85), dk(col, 0.3), 2));
  }
  // 花びらを まわりに ならべる
  function ring(cx, cy, k, fn) {
    var s = '';
    for (var i = 0; i < k; i++) s += G('translate(' + n(cx) + ' ' + n(cy) + ') rotate(' + n(360 * i / k) + ')', fn(i));
    return s;
  }
  // 音符（歌の 絵の しるし）
  function note(x, y, s, col) {
    col = col || '#e58aa0';
    return G(T(x, y, s || 1, -8),
      E(0, 0, 6, 4.6, col, W2, -20) + L('M5.3 -1 V-22 Q12 -18 14 -12', INK, 2.4));
  }
  function sun(cx, cy, r) {
    var rays = '';
    for (var i = 0; i < 10; i++) {
      var a = i * 36 * Math.PI / 180;
      rays += L('M' + n(cx + Math.cos(a) * (r + 5)) + ' ' + n(cy + Math.sin(a) * (r + 5)) + ' L' + n(cx + Math.cos(a) * (r + 12)) + ' ' + n(cy + Math.sin(a) * (r + 12)), '#f3b43c', 3.5);
    }
    return rays + C(cx, cy, r, '#f9cf4a') + hl(cx - r * 0.35, cy - r * 0.35, r * 0.25, r * 0.16, -35);
  }
  function cloud(cx, cy, s, col) {
    col = col || '#ffffff';
    return G(T(cx, cy, s || 1),
      P('M-28 10 Q-36 10 -36 1 Q-36 -9 -24 -9 Q-22 -22 -8 -22 Q4 -30 14 -18 Q28 -20 30 -6 Q40 -4 38 5 Q37 10 30 10Z', col));
  }

  // ---------- 子ども ----------
  // x, y は 足もと。s：大きさ（1 で 高さ 約100）
  // o：hair（かみの色）, style（'short' | 'long' | 'bob'）, shirt, bottom（'pants' | 'skirt'）, bcol,
  //    armL / armR（かたから 手までの [x, y]）, legs（'stand' | 'walk' | 'sit'）, hat（色）, back（せなかの 物の 色）
  function kid(x, y, s, o) {
    o = o || {};
    var skin = '#fbe0c8';
    var hair = o.hair || '#5b4234';
    var shirt = o.shirt || '#8cc3e8';
    var bcol = o.bcol || '#5d77a8';
    var aL = o.armL || [-14, 22];
    var aR = o.armR || [14, 22];
    var out = '';
    // あし
    if (o.legs === 'sit') {
      out += O('M-7 -24 Q-10 -6 -18 -4', skin, 8) + O('M7 -24 Q10 -6 18 -4', skin, 8);
      out += E(-20, -3, 6, 4, '#f2f0ea', W2) + E(20, -3, 6, 4, '#f2f0ea', W2);
    } else if (o.legs === 'walk') {
      out += O('M-6 -24 L-12 -4', skin, 8) + O('M6 -24 L11 -4', skin, 8);
      out += E(-14, -3, 7, 4, '#f2f0ea', W2) + E(13, -3, 7, 4, '#f2f0ea', W2);
    } else {
      out += O('M-6 -24 V-5', skin, 8) + O('M6 -24 V-5', skin, 8);
      out += E(-8, -3, 7, 4, '#f2f0ea', W2) + E(8, -3, 7, 4, '#f2f0ea', W2);
    }
    if (o.back) out += R(-17, -58, 34, 30, 8, o.back);
    // ふく
    if (o.bottom === 'skirt') {
      out += P('M-13 -36 L-18 -20 Q0 -15 18 -20 L13 -36Z', bcol);
    } else {
      out += P('M-13 -36 L-14 -20 H14 L13 -36Z', bcol);
    }
    // うで（ふくの 色の そで）
    out += O('M-11 -50 l' + n(aL[0] * 0.55) + ' ' + n(aL[1] * 0.55), shirt, 8) + O('M11 -50 l' + n(aR[0] * 0.55) + ' ' + n(aR[1] * 0.55), shirt, 8);
    out += O('M' + n(-11 + aL[0] * 0.55) + ' ' + n(-50 + aL[1] * 0.55) + ' L' + n(-11 + aL[0]) + ' ' + n(-50 + aL[1]), skin, 6);
    out += O('M' + n(11 + aR[0] * 0.55) + ' ' + n(-50 + aR[1] * 0.55) + ' L' + n(11 + aR[0]) + ' ' + n(-50 + aR[1]), skin, 6);
    out += P('M-14 -54 Q0 -58 14 -54 L15 -32 Q0 -29 -15 -32Z', shirt);
    out += hl(-7, -48, 3, 5, 20);
    // あたま
    if (o.style === 'long') out += P('M-21 -74 Q-24 -52 -16 -50 L16 -50 Q24 -52 21 -74Z', hair);
    out += C(0, -74, 19, skin);
    if (o.style === 'bob') {
      out += P('M-20 -70 Q-22 -96 0 -96 Q22 -96 20 -70 Q16 -84 0 -84 Q-12 -84 -20 -70Z', hair);
    } else {
      out += P('M-19 -72 Q-21 -95 0 -95 Q21 -95 19 -72 Q12 -82 4 -84 Q-2 -78 -10 -80 Q-16 -78 -19 -72Z', hair);
    }
    if (o.hat) {
      out += P('M-19 -82 Q-18 -100 0 -100 Q18 -100 19 -82Z', o.hat) + P('M-24 -82 Q0 -76 24 -82', 'none');
    }
    out += face(0, -70, 0.9);
    return G(T(x, y, s || 1), out);
  }

  // ---------- 背景（どの 絵にも 同じ 形で つける） ----------
  function petal(x, y, s, rot) {
    return G(T(x, y, s, rot), '<path d="M0 0 C-5 -4 -5 -11 -2 -13 L0 -11 L2 -13 C5 -11 5 -4 0 0Z" fill="#f5c3cf"/>');
  }
  function drop(x, y, s) { return G(T(x, y, s), '<path d="M0 -8 Q6 0 4 4 Q0 8 -4 4 Q-6 0 0 -8Z" fill="#a9d4ef"/>'); }
  function sparkle(x, y, s, col) {
    return G(T(x, y, s), '<path d="M0 -8 Q1.5 -1.5 8 0 Q1.5 1.5 0 8 Q-1.5 1.5 -8 0 Q-1.5 -1.5 0 -8Z" fill="' + col + '"/>');
  }
  function aleaf(x, y, s, rot, col) {
    return G(T(x, y, s, rot), '<path d="M0 6 Q-7 -2 0 -10 Q7 -2 0 6Z" fill="' + col + '"/>');
  }
  function flake(x, y, s) {
    return G(T(x, y, s), '<g stroke="#bcd6ea" stroke-width="2.2" stroke-linecap="round"><path d="M0 -7 V7"/><path d="M-6 -3.5 L6 3.5"/><path d="M-6 3.5 L6 -3.5"/></g>');
  }
  var BG = {
    haru:  { disc: '#fdeff1', deco: petal(30, 36, 1.1, -20) + petal(172, 30, 0.9, 25) + petal(18, 150, 0.8, 10) + petal(184, 142, 1, -30) },
    natsu: { disc: '#e9f5fb', deco: drop(28, 34, 1) + sparkle(172, 30, 1.1, '#9fd0ea') + sparkle(20, 150, 0.8, '#9fd0ea') + drop(182, 146, 0.9) },
    aki:   { disc: '#fbf0e2', deco: aleaf(28, 36, 1.1, -30, '#efb27a') + aleaf(172, 30, 1, 30, '#e9c46a') + aleaf(18, 150, 0.9, 20, '#e9c46a') + aleaf(184, 144, 1.1, -20, '#efb27a') },
    fuyu:  { disc: '#edf3f8', deco: flake(30, 34, 1.1) + flake(172, 30, 0.9) + flake(20, 150, 0.8) + flake(182, 146, 1) },
    all:   { disc: '#f4f1ea', deco: '' }
  };
  function frame(season, inner) {
    var b = BG[season] || BG.all;
    return C(100, 100, 92, b.disc, 0) + b.deco + inner;
  }

  // ---------- 絵の 一覧 ----------
  var PICS = {};
  var MAKERS = {};
  function add(map) { Object.keys(map).forEach(function (k) { MAKERS[k] = map[k]; }); }
  function get(id) {
    if (!(id in PICS)) PICS[id] = MAKERS[id] ? MAKERS[id]() : null;
    return PICS[id];
  }
  function has(id) { return !!MAKERS[id]; }
  function ids() { return Object.keys(MAKERS); }

  // ---------- メニューの しるし ----------
  add({
    iconUta: function () {
      return note(78, 130, 3.2) + note(138, 112, 2.4, '#8cb8e0');
    },
    iconAll: function () {
      return C(70, 70, 34, '#f7c3d0') + C(130, 70, 34, '#f8dc7a') + C(70, 130, 34, '#f2b98a') + C(130, 130, 34, '#bcd6ea') +
        G(T(70, 78, 2.2), '<path d="M0 0 C-5 -4 -5 -11 -2 -13 L0 -11 L2 -13 C5 -11 5 -4 0 0Z" fill="#ffffff"/>') +
        sparkle(130, 70, 2.2, '#ffffff') + aleaf(70, 132, 2.4, -20, '#e07a3e') +
        G(T(130, 130, 2.2), '<g stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"><path d="M0 -7 V7"/><path d="M-6 -3.5 L6 3.5"/><path d="M-6 3.5 L6 -3.5"/></g>');
    }
  });

  window.KE = {
    INK: INK, W: W, W2: W2, n: n,
    mix: mix, dk: dk, lt: lt,
    P: P, C: C, E: E, R: R, L: L, O: O, G: G, T: T,
    sh: sh, hl: hl, face: face,
    leaf: leaf, ring: ring, note: note, sun: sun, cloud: cloud, kid: kid,
    petal: petal, drop: drop, sparkle: sparkle, aleaf: aleaf, flake: flake,
    frame: frame, add: add, get: get, has: has, ids: ids
  };
})();

// ---------- 場面と よく 使う 部品（春・夏・秋・冬で 共通） ----------
(function () {
  'use strict';
  var K = window.KE;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, O = K.O, G = K.G, T = K.T;
  var INK = K.INK, n = K.n, dk = K.dk, lt = K.lt, hl = K.hl, sh = K.sh;
  var RR = 80;   // 歌の 場面の 丸い まどの 大きさ

  function fourPetal(cx, cy, r, col, mid) {
    return K.ring(cx, cy, 4, function () { return E(0, -r * 0.55, r * 0.42, r * 0.55, col, 2); }) + C(cx, cy, r * 0.24, mid || '#e5a52a', 0);
  }
  function antenna(x, y, dx, dy) {
    return L('M' + x + ' ' + y + ' Q' + n(x + dx * 0.3) + ' ' + n(y + dy * 0.8) + ' ' + n(x + dx) + ' ' + n(y + dy), INK, 2.5) +
      C(x + dx, y + dy, 3, INK, 0);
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
  function sky(col) { return C(100, 100, RR, col, 0); }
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
  function garment(col, o) {
    o = o || {};
    // 体と そで（そでは 長い）
    var out = P('M-30 -34 L-56 34 L-40 40 L-28 6Z', o.sleeve || col) + P('M30 -34 L56 34 L40 40 L28 6Z', o.sleeve || col);
    out += P('M-18 -42 Q0 -34 18 -42 L32 -34 V46 H-32 V-34Z', col);
    return out;
  }
  function butterflyMini(col) {
    return L('M-3 -18 Q-8 -30 -14 -32 M3 -18 Q8 -30 14 -32', INK, 2.5) +
      P('M-3 -8 Q-34 -36 -40 -12 Q-40 4 -3 0Z', col) + P('M3 -8 Q34 -36 40 -12 Q40 4 3 0Z', col) +
      P('M-3 2 Q-30 8 -24 26 Q-14 32 -3 8Z', col) + P('M3 2 Q30 8 24 26 Q14 32 3 8Z', col) +
      E(0, 0, 4, 16, '#5a4a40') + C(-26, -14, 3.5, '#5a4a40', 0) + C(26, -14, 3.5, '#5a4a40', 0);
  }

  var parts = { fourPetal: fourPetal, antenna: antenna, legs6: legs6, sky: sky, below: below, rim: rim, notes: notes,
    bird: bird, house: house, garment: garment, butterflyMini: butterflyMini };
  Object.keys(parts).forEach(function (k) { K[k] = parts[k]; });
})();
