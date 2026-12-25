// まいつきの あそび：1がつ（ふくわらい・だるま おこし・おもち ぷくー）
// 絵は すべて この ファイルで かいた オリジナル（部品は ../kisetsu/e-kit.js の KE）
(function () {
  'use strict';
  var K = window.KE;
  var P = K.P, C = K.C, E = K.E, R = K.R, L = K.L, G = K.G, T = K.T, INK = K.INK, hl = K.hl;

  // ---------- 決めた 数字（ここを かえると あそびが かわる） ----------
  var DARUMA_SEC = 3;       // だるま 1つを おこすのに いる 長さ（びょう。ぜんぶ たして）
  var MOCHI_SEC = 3;        // おもち 1つが いっぱいに ふくらむ 長さ（びょう。ぜんぶ たして）
  var FUKU_SWING = 7;       // ふくわらい：部品が 左右に 1往復する じかん（びょう）
  var FUKU_FALL = 26;       // ふくわらい：おちる 高さの ばらつき（上下に これだけ）

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a) { return (Math.random() * 2 - 1) * a; }
  function ease(p) { return p * p * (3 - 2 * p); }
  function text(x, y, s, t) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" text-anchor="middle" fill="' + INK + '">' + t + '</text>'; }
  function pair(s) { return G('scale(-1 1)', s) + s; }
  // えらぶ ときの 台（しろい まる）
  function plate(x, y, r) { return C(x, y, r, '#fffdf7', 5); }

  // へや（たたみと しょうじ）
  function room() {
    var s = R(-1500, -1500, 4000, 2000, 0, '#f6ead6', 0) + R(-1500, 470, 4000, 2000, 0, '#d5d9a4', 0);
    for (var i = -4; i < 9; i++) s += L('M' + (i * 250) + ' 474 L' + (i * 250 + (i - 2) * 160) + ' 1400', '#bcc285', 5);
    s += R(-1500, 456, 4000, 20, 0, '#b98d62', 0);
    var sh = R(0, 0, 300, 300, 6, '#c79a6c', 5) + R(16, 16, 268, 268, 2, '#fffdf6', 3);
    for (var a = 1; a < 4; a++) sh += L('M' + (16 + a * 67) + ' 16 V284 M16 ' + (16 + a * 67) + ' H284', '#c79a6c', 5);
    return s + G('translate(60 110)', sh) + G('translate(640 110)', sh);
  }

  // =========================================================
  // 1. ふくわらい（えらぶ・あいず）
  // =========================================================
  var SKIN = '#fdf3e6';
  function ell(cx, cy, rx, ry, f) { return E(cx, cy, rx, ry, f, 6); }

  // かお：back（りんかく）、area（部品を おける はんい）、y（部品の 高さ）、
  //       parts（部品：s＝絵、w・h＝よこ・たての はんぶん、smile＝わらった 絵）
  function meSmile(x) { return pair(L('M' + (x - 32) + ' 10 Q' + x + ' -28 ' + (x + 32) + ' 10', INK, 9)); }
  var WARAI = P('M-58 -14 Q0 6 58 -14 Q46 44 0 44 Q-46 44 -58 -14Z', '#d9534c', 5) + E(0, 30, 24, 11, '#f39aa0', 0);
  function hoppe(col, x, r) { return pair(E(x, 0, r, r * 0.8, col, 0)); }

  var FACES = {
    okame: { name: 'おかめ',
      back: P('M-262 60 Q-300 -262 0 -266 Q300 -262 262 60 Q256 190 196 210 L-196 210 Q-256 190 -262 60Z', '#3a3230', 6) + ell(0, 30, 236, 218, SKIN) +
        P('M-238 24 Q-222 -196 0 -204 Q222 -196 238 24 Q196 -110 0 -160 Q-196 -110 -238 24Z', '#3a3230', 5) + L('M0 -262 V-164', '#6b5d58', 4),
      area: { cy: 44, rx: 212, ry: 186 }, y: { mayu: -62, me: -14, hana: 42, kuchi: 126, hoppe: 74 },
      parts: {
        mayu: { s: pair(E(56, 0, 22, 12, INK, 0, 14)), w: 80, h: 16 },
        me: { s: pair(P('M28 10 Q58 -26 92 4 Q60 20 28 10Z', '#ffffff', 5) + C(60, 0, 9, INK, 0)), smile: meSmile(60), w: 94, h: 22 },
        hana: { s: P('M-24 14 Q-26 -22 0 -26 Q26 -22 24 14 Q0 28 -24 14Z', '#f3cfae', 5), w: 28, h: 26 },
        kuchi: { s: P('M-34 -6 Q-16 -22 0 -8 Q16 -22 34 -6 Q18 22 0 22 Q-18 22 -34 -6Z', '#d9534c', 5) + L('M-30 -4 Q0 6 30 -4', INK, 3.5), smile: WARAI, w: 36, h: 22 },
        hoppe: { s: hoppe('#f4a5a8', 88, 30), w: 118, h: 24 }
      } },
    hyottoko: { name: 'ひょっとこ',
      back: P('M-228 -40 Q-300 120 -250 190 Q-200 180 -190 60Z', '#eef4f8', 5) + ell(0, 40, 214, 216, '#f9d3b0') +
        P('M-240 0 Q-250 -262 0 -266 Q250 -262 240 0 Q200 -96 0 -104 Q-200 -96 -240 0Z', '#eef4f8', 6) +
        [[-150, -120], [-60, -160], [40, -164], [130, -130], [-100, -210], [0, -222], [96, -204], [-190, -64], [190, -66]].map(function (p) { return C(p[0], p[1], 13, '#5c8fc0', 0); }).join(''),
      area: { cy: 66, rx: 190, ry: 168 }, y: { mayu: -40, me: 4, hana: 58, kuchi: 140, hoppe: 88 },
      parts: {
        mayu: { s: G('rotate(-6)', pair(P('M24 -4 Q58 -34 94 8 Q60 -8 28 10Z', INK, 3))), w: 90, h: 22 },
        me: { s: C(-54, 0, 25, '#ffffff', 5) + C(-48, 2, 10, INK, 0) + C(54, 0, 20, '#ffffff', 5) + C(58, 2, 8, INK, 0), smile: meSmile(54), w: 86, h: 26 },
        hana: { s: P('M-30 18 Q-34 -6 -14 -14 Q-10 -30 0 -30 Q10 -30 14 -14 Q34 -6 30 18 Q0 32 -30 18Z', '#f0b48a', 5), w: 32, h: 30 },
        kuchi: { s: P('M-40 -14 Q0 -22 30 -20 L34 20 Q0 24 -40 16Z', '#f0b48a', 5) + E(34, 0, 13, 21, '#d9534c', 5) + E(35, 0, 5, 9, '#7a2f2c', 0), smile: WARAI, w: 48, h: 24 },
        hoppe: { s: hoppe('#ef9a72', 80, 26), w: 106, h: 21 }
      } },
    yukidaruma: { name: 'ゆきだるま',
      back: ell(0, 30, 236, 220, '#ffffff') + E(-120, -60, 40, 26, '#eaf2f8', 0, -40) +
        P('M-140 -146 L-116 -270 Q0 -292 116 -270 L140 -146 Q0 -120 -140 -146Z', '#5b8fc4', 6) + P('M-136 -172 Q0 -146 136 -172 L140 -146 Q0 -120 -140 -146Z', '#f2c14a', 5) +
        P('M-190 -136 Q0 -84 190 -136 Q196 -108 178 -100 Q0 -52 -178 -100 Q-196 -108 -190 -136Z', '#5b8fc4', 6) +
        P('M-196 176 Q0 268 196 176 Q206 214 176 228 Q0 300 -176 228 Q-206 214 -196 176Z', '#d9605a', 6),
      area: { cy: 46, rx: 206, ry: 146 }, y: { mayu: -36, me: 6, hana: 50, kuchi: 122, hoppe: 78 },
      parts: {
        mayu: { s: pair(L('M30 -10 L94 4 M62 -4 L76 -18', '#8a6242', 9)), w: 98, h: 22 },
        me: { s: pair(C(56, 0, 19, '#3f3a38', 0) + C(50, -7, 6, '#ffffff', 0)), smile: meSmile(56), w: 80, h: 20 },
        hana: { s: P('M-18 -16 Q60 -8 84 8 Q50 20 -14 20 Q-28 2 -18 -16Z', '#ef8a3a', 5) + L('M8 -10 L10 0 M34 2 L34 12', '#c9641f', 4), w: 84, h: 20 },
        kuchi: { s: [[-52, -12], [-28, 4], [0, 10], [28, 4], [52, -12]].map(function (p) { return C(p[0], p[1], 9, '#3f3a38', 0); }).join(''), smile: WARAI, w: 62, h: 20 },
        hoppe: { s: hoppe('#f6bcc4', 88, 28), w: 116, h: 23 }
      } },
    neko: { name: 'ねこ',
      back: P('M-222 -40 L-214 -262 Q-120 -240 -70 -180Z', '#f0b765', 6) + P('M222 -40 L214 -262 Q120 -240 70 -180Z', '#f0b765', 6) +
        P('M-192 -120 L-188 -216 Q-140 -196 -112 -168Z', '#f7c3cc', 0) + P('M192 -120 L188 -216 Q140 -196 112 -168Z', '#f7c3cc', 0) +
        ell(0, 30, 246, 214, '#f6cd86') + L('M-44 -170 Q-40 -130 -36 -112 M0 -180 V-112 M44 -170 Q40 -130 36 -112', '#d9943f', 14),
      area: { cy: 40, rx: 222, ry: 186 }, y: { mayu: -56, me: -8, hana: 48, kuchi: 104, hoppe: 82 },
      parts: {
        mayu: { s: pair(L('M38 6 Q62 -12 88 -2', '#b06f28', 10)), w: 92, h: 12 },
        me: { s: pair(E(62, 0, 28, 25, '#fff8cf', 5) + E(62, 0, 9, 20, INK, 0) + C(57, -9, 5, '#ffffff', 0)), smile: meSmile(62), w: 94, h: 26 },
        hana: { s: P('M-22 -12 Q0 -20 22 -12 Q16 14 0 18 Q-16 14 -22 -12Z', '#ec8a9c', 5), w: 25, h: 18 },
        kuchi: { s: L('M0 -16 V0 Q-8 22 -38 10 M0 0 Q8 22 38 10', INK, 7), smile: WARAI, w: 42, h: 18 },
        hoppe: { s: hoppe('#f49b8c', 86, 24) + pair(L('M96 -12 L152 -24 M98 2 L156 2 M96 16 L152 28', INK, 4.5)), w: 156, h: 28 }
      } },
    daruma: { name: 'だるま',
      back: P('M0 -262 Q232 -254 252 40 Q254 236 150 244 L-150 244 Q-254 236 -252 40 Q-232 -254 0 -262Z', '#e0524a', 6) + hl(-150, -160, 34, 15, -45) +
        ell(0, -12, 204, 160, '#fff4dc') + L('M-110 206 Q0 244 110 206 M-70 186 Q0 214 70 186', '#f7d64a', 12),
      area: { cy: -10, rx: 192, ry: 148 }, y: { mayu: -96, me: -44, hana: 10, kuchi: 74, hoppe: 30 },
      parts: {
        mayu: { s: pair(P('M20 12 Q40 -26 92 -10 Q78 -2 88 8 Q50 2 24 24Z', INK, 3)), w: 90, h: 24 },
        me: { s: pair(C(52, 0, 25, '#ffffff', 5) + C(48, 2, 10, INK, 0)), smile: meSmile(52), w: 78, h: 26 },
        hana: { s: P('M-28 12 Q-22 -20 0 -20 Q22 -20 28 12 Q14 20 0 14 Q-14 20 -28 12Z', '#f3c79c', 5), w: 30, h: 20 },
        kuchi: { s: P('M-40 -6 Q0 -20 40 -6 Q24 18 0 18 Q-24 18 -40 -6Z', '#d9534c', 5), smile: WARAI, w: 42, h: 18 },
        hoppe: { s: hoppe('#f4a5a8', 92, 24), w: 116, h: 20 }
      } }
  };
  var ORDER = ['mayu', 'me', 'hana', 'kuchi', 'hoppe'];
  var PART_NAME = { mayu: 'まゆ', me: 'め', hana: 'はな', kuchi: 'くち', hoppe: 'ほっぺ' };

  function faceSvg(id) {     // 見本（きちんと ならんだ かお）
    var f = FACES[id];
    return f.back + ORDER.map(function (k) { return G('translate(0 ' + f.y[k] + ')', f.parts[k].s); }).join('');
  }
  var NUNO = (function () {  // めかくしの ぬの
    var s = P('M-268 -250 Q0 -290 268 -250 Q250 0 274 214 Q230 262 184 226 Q138 270 92 230 Q46 272 0 232 Q-46 272 -92 230 Q-138 270 -184 226 Q-230 262 -274 214 Q-250 0 -268 -250Z', '#6fae9f', 6);
    for (var i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) {
      s += G('translate(' + (i * 100 + (j % 2 ? 24 : -20)) + ' ' + (j * 88 - 20) + ')', K.ring(0, 0, 5, function () { return C(0, -13, 9, '#fdf7ea', 0); }) + C(0, 0, 6, '#f2c14a', 0));
    }
    return s;
  })();

  // その 高さで、部品が かおから 出ない よこの はんい
  function room4(f, k, y) {
    var a = f.area, p = f.parts[k];
    var dy = Math.max(Math.abs(y - p.h - a.cy), Math.abs(y + p.h - a.cy)) / a.ry;
    return dy >= 1 ? 0 : Math.max(0, a.rx * Math.sqrt(1 - dy * dy) - p.w);
  }

  // おちる 高さ（左右にも うごける よゆうが ある ところまで、かおの まんなかへ よせる）
  function fallY(f, k, off) {
    var y = f.y[k] + off, d = y < f.area.cy ? 2 : -2;
    for (var i = 0; i < 40 && room4(f, k, y) < 50 && Math.abs(y - f.area.cy) > 2; i++) y += d;
    return y;
  }

  function fukuwarai(g) {
    var n = g.memo().n || 0;
    var pool = ['okame', 'hyottoko', 'yukidaruma'];
    if (n >= 1) pool.unshift('neko');
    if (n >= 2) pool.splice(1, 0, 'daruma');
    g.bg(room());
    askFace(0);

    // かおを えらぶ。4つ より 多い ときは、2つずつと「ほかの かお」に 分ける
    function askFace(at) {
      g.clear();
      g.view(0, 130, 1000, 480);
      var ids = pool.slice(at, at + (pool.length > 3 ? 2 : 3)), more = pool.length > 3;
      var xs = ids.length + (more ? 1 : 0) === 2 ? [250, 750] : [185, 500, 815];
      var items = ids.map(function (id, i) {
        g.add(plate(xs[i], 330, 138) + G(T(xs[i], 336, 0.4), faceSvg(id)) + text(xs[i], 530, 42, FACES[id].name));
        return { x: xs[i], y: 330, r: 138 };
      });
      if (more) {
        var x = xs[ids.length];
        g.add(plate(x, 330, 138) + C(x - 56, 330, 20, '#e58a2e', 0) + C(x, 330, 20, '#6fae9f', 0) + C(x + 56, 330, 20, '#5b8fc4', 0) + text(x, 530, 42, 'ほかの かお'));
        items.push({ x: x, y: 330, r: 138 });
      }
      g.text('どの かおに する？', g.byHow({ yubi: 'どの かおに する？', koe: 'どの かおに する？ ひかった ときに、こえを だしてね', me: 'どの かおに する？ すきな かおを、みてね' }));
      g.erabu({ items: items, onPick: function (i) {
        g.oto('kimaru');
        if (i >= ids.length) askFace(at + 2 >= pool.length ? 0 : at + 2);
        else askCover(ids[i]);
      } });
    }

    function askCover(id) {
      g.clear();
      g.add(plate(250, 330, 150) + G(T(250, 336, 0.44), faceSvg(id)) + text(250, 545, 44, 'みえる') +
        plate(750, 330, 150) + G(T(750, 336, 0.44), FACES[id].back + NUNO) + text(750, 545, 44, 'めかくし'));
      g.text('「みえる」と「めかくし」、どっちに する？');
      g.erabu({ items: [{ x: 250, y: 330, r: 150 }, { x: 750, y: 330, r: 150 }], onPick: function (i) { g.oto('kimaru'); board(id, i === 1); } });
    }

    function board(id, blind) {
      var f = FACES[id], CX = 500, CY = 430;
      g.clear();
      if (g.how === 'me') g.view(130, -30, 740, 730); else g.view(190, -30, 620, 730);
      // め：ひだり・みぎの 光は、画面の はしの ほうに 大きく はなす
      function side() { return Math.max(250, g.half() * 0.72); }
      var face = g.add('');
      g.put(face, CX, CY);
      face.innerHTML = f.back;
      var cloth = g.add(blind ? NUNO : '');
      g.put(cloth, CX, CY - (blind ? 800 : 0));
      var hand = g.add('');            // うごいて いる 部品
      var placed = {};
      if (blind) g.tween(1.2, function (p) { g.put(cloth, CX, CY - 800 * (1 - ease(p))); }, function () { next(0); });
      else g.after(0.3, function () { next(0); });

      function next(i) {
        if (i >= ORDER.length) { reveal(); return; }
        var k = ORDER[i], part = f.parts[k];
        var y = fallY(f, k, rnd(FUKU_FALL));
        var A = room4(f, k, y);        // 左右に うごける はば（かおの 外に 出ない）
        var UY = 65, HY = UY - CY;     // うかんで いる 高さ
        var pos = { x: CX, y: UY, r: Math.max(80, Math.min(120, part.w + 14)) };
        var x = 0, look = 1, on = true, ph = Math.random() * 6.28, W = side(), sp = [-W, 0, W];
        // しろい おさらに のせて 見せる（かみや ぬのと かさなっても 見える ように）
        hand.innerHTML = R(-part.w - 22, -part.h - 20, part.w * 2 + 44, part.h * 2 + 40, part.h + 18, '#fffdf7', 4) + part.s;
        g.each(function (dt) {
          if (!on) return;
          if (g.how === 'me') x += (sp[look] - x) * Math.min(1, dt * 4);
          else { ph += dt * 6.283 / FUKU_SWING; x = Math.sin(ph) * A; }
          pos.x = CX + x;
          g.put(hand, CX + x, UY + Math.sin(ph * 2) * 5);
        });
        function drop(idx) {
          on = false;
          hand.innerHTML = part.s;
          var x0 = x, x1 = g.how === 'me' ? clamp((idx - 1) * A * 0.85 + rnd(16), -A, A) : x;
          g.tween(0.9, function (p) {
            var q = p * p;
            g.put(hand, CX + x0 + (x1 - x0) * ease(p), CY + HY + (y - HY) * q);
          }, function () {
            hand.innerHTML = '';
            placed[k] = g.add(part.s, null, face);
            g.put(placed[k], x1, y);
            g.oto('pon');
            g.after(0.5, function () { next(i + 1); });
          });
        }
        var name = PART_NAME[k];
        g.text(name + 'を おくよ', i ? name : g.byHow({
          yubi: 'まゆを おくよ。すきな ところで、おしてね',
          koe: 'まゆを おくよ。すきな ところで、こえを だしてね',
          me: 'まゆを おくよ。おきたい ほうを、じっと みてね'
        }));
        if (g.how === 'me') {
          g.erabu({ items: sp.map(function (s) { return { x: CX + s, y: UY, r: 84 }; }), onLook: function (d) { look = d; },
            anyTap: function () { return look; }, onPick: function (d) { look = d; drop(d); } });
        } else g.aizu({ target: pos, onFire: function () { drop(1); } });
      }

      function reveal() {
        if (!blind) { g.after(0.4, laugh); return; }
        g.text('どんな かおかな？');
        g.after(1, function () {
          g.oto('fuwa');
          g.tween(1.6, function (p) { g.put(cloth, CX + 90 * ease(p), CY - 900 * p * p, 14 * p); }, function () { cloth.innerHTML = ''; g.after(0.6, laugh); });
        });
      }

      function laugh() {
        g.memo({ n: n + 1 });
        ['me', 'kuchi'].forEach(function (k) { placed[k].innerHTML = f.parts[k].smile; });
        // かおが にっこり ゆれる
        g.each(function (dt, t) {
          var b = Math.sin(t * 3.2);
          g.put(face, CX, CY + 6 - Math.abs(b) * 14, Math.sin(t * 1.6) * 5, 0.96 + b * 0.008, 0.96 - b * 0.012);
        });
        var inner = face.innerHTML;
        g.finish({
          text: 'おもしろい かおが できたね！',
          image: function () {
            return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="-350 -350 700 700">' +
              '<rect x="-350" y="-350" width="700" height="700" fill="#fdf0ee"/>' + C(-300, -300, 16, '#f2c14a', 0) + C(300, 296, 16, '#6fae9f', 0) + C(306, -290, 12, '#f4a5a8', 0) + C(-300, 300, 12, '#5b8fc4', 0) + inner + '</svg>';
          }
        });
      }
    }
  }

  // =========================================================
  // 2. だるま おこし（のばす）
  // =========================================================
  function darumaSvg(col, deco) {
    return {
      body: P('M0 -108 Q92 -105 100 10 Q102 90 54 100 L-54 100 Q-102 90 -100 10 Q-92 -105 0 -108Z', col, 5) + hl(-58, -66, 14, 7, -45) +
        E(0, -22, 68, 54, '#fff4dc', 4.5) + L('M-50 -46 Q-32 -64 -12 -48 M12 -48 Q32 -64 50 -46', INK, 8) +
        E(-48, -6, 9, 6, '#f29aa3', 0) + E(48, -6, 9, 6, '#f29aa3', 0) + L('M-40 58 Q0 86 40 58 M-24 48 Q0 64 24 48', deco, 8),
      neru: L('M-38 -22 Q-26 -13 -14 -22 M14 -22 Q26 -13 38 -22', INK, 5) + E(0, 5, 6, 5, '#d9534c', 0),
      okiru: C(-26, -22, 13, '#ffffff', 3.5) + C(26, -22, 13, '#ffffff', 3.5) + C(-25, -20, 6, INK, 0) + C(25, -20, 6, INK, 0) + L('M-9 5 Q0 13 9 5', INK, 4.5),
      warau: L('M-38 -16 Q-26 -32 -14 -16 M14 -16 Q26 -32 38 -16', INK, 5.5) + P('M-18 0 Q0 6 18 0 Q12 18 0 18 Q-12 18 -18 0Z', '#d9534c', 3)
    };
  }
  function daruma(g) {
    var ITEMS = [
      { x: 185, s: 0.95, col: '#e0524a', deco: '#f7d64a', side: -1, dir: 'left' },
      { x: 500, s: 1.15, col: '#f0b93c', deco: '#d9534c', side: -1, dir: 'center' },
      { x: 812, s: 1.36, col: '#5b8fc4', deco: '#f7d64a', side: 1, dir: 'right' }
    ];
    var FLOOR = 600;
    g.view(0, 170, 1000, 480);
    g.bg(room());
    var ds = ITEMS.map(function (o) {
      var v = darumaSvg(o.col, o.deco);
      g.add(E(o.x, FLOOR + 4, 100 * o.s, 14, INK, 0).replace('/>', ' opacity="0.14"/>'));
      var e = g.add('<g>' + v.body + '</g><g>' + v.neru + '</g>');
      return { o: o, v: v, e: e, face: e.lastChild, p: 0, wob: 3, act: false, up: false, hop: 0, zz: g.add('<g>' + text(0, 0, 34, 'z') + text(24, -26, 44, 'z') + '</g>') };
    });
    g.each(function (dt, t) {
      ds.forEach(function (d, i) {
        var o = d.o, s = o.s;
        d.wob += ((d.up ? 2.5 : d.act ? 9 : 3) - d.wob) * Math.min(1, dt * 3);
        // おきる ほど ゆれが 小さく ならない ように、ゆらゆらを たす
        var rot = o.side * 90 * (1 - ease(d.p)) + Math.sin(t * (d.act ? 4.2 : 1.7) + i) * d.wob;
        var y = FLOOR - 100 * s - d.hop * s;
        g.put(d.e, o.x + o.side * 22 * (1 - d.p), y, rot, s);
        d.zz.setAttribute('opacity', d.up || d.p > 0.45 ? 0 : 0.6);
        g.put(d.zz, o.x + 50 * s, y - 112 * s + Math.sin(t * 1.4 + i) * 8);
      });
    });
    function hop(d, times, done) {
      g.oto('pyon');
      g.tween(0.62, function (p) { d.hop = Math.sin(p * Math.PI) * 60; }, function () { if (times > 1) hop(d, times - 1, done); else if (done) done(); });
    }
    function next(i) {
      if (i >= ds.length) { end(); return; }
      var d = ds[i], o = d.o;
      g.text(i ? 'つぎの だるまを おこそう' : 'だるまを おこそう', i ? 'つぎの だるまも、おこしてね' : g.byHow({
        yubi: 'おして いると、だるまが おきるよ', koe: 'こえを だすと、だるまが おきるよ', me: 'だるまを みて いると、おきるよ' }));
      g.nobasu({
        target: { x: o.x, y: FLOOR - 105 * o.s, r: 118 * o.s, dir: o.dir }, need: DARUMA_SEC,
        onMove: function (p, a) { d.p += (p - d.p) * 0.2; d.act = a; },
        onDone: function () {
          d.act = false;
          var p0 = d.p;
          g.tween(0.5, function (p) { d.p = p0 + (1 - p0) * p; }, function () {
            d.up = true;
            d.face.innerHTML = d.v.okiru;
            g.text('おきた！', null);
            hop(d, 2, function () { d.face.innerHTML = d.v.warau; g.after(0.6, function () { next(i + 1); }); });
          });
        }
      });
    }
    function end() {
      var t0 = null;
      g.each(function (dt, t) {     // みんなで じゅんばんに はねる
        if (t0 === null) t0 = t;
        ds.forEach(function (d, i) { d.hop = Math.max(0, Math.sin((t - t0) * 2.6 - i * 1.1)) * 70 * Math.min(1, t - t0); });
      });
      g.finish({ text: 'みんな おきたね！' });
    }
    next(0);
  }

  // =========================================================
  // 3. おもち ぷくー（のばす・えらぶ）
  // =========================================================
  var MOCHI = '#fffdf6';
  var KAKERU = [
    { name: 'しょうゆ', on: function () { return P('M-88 -22 Q-86 -48 -58 -48 H58 Q86 -48 88 -22 Q90 6 66 4 Q52 2 46 18 Q34 26 26 8 Q0 -2 -18 12 Q-30 24 -42 8 Q-58 -2 -72 8 Q-90 4 -88 -22Z', '#b8743a', 4) + hl(-52, -32, 14, 5, -8); },
      pic: P('M-26 -34 H26 L44 30 Q46 62 0 62 Q-46 62 -44 30Z', '#7a4a34', 5) + R(-20, -62, 40, 30, 6, '#d9534c', 5) + P('M-34 4 H34 L39 34 Q0 44 -39 34Z', '#fdf3e0', 4) + hl(-26, -14, 4, 10, 12) },
    { name: 'きなこ', on: function () {
        var s = P('M-90 -10 Q-92 -50 -58 -50 H58 Q92 -50 90 -10 V8 Q92 34 64 36 Q0 44 -64 36 Q-92 34 -90 8Z', '#e6bf74', 4);
        [[-60, -30], [-30, -12], [0, -36], [28, -10], [58, -30], [70, 4], [-74, 6], [-44, 14], [10, 22], [44, 18]].forEach(function (p) { s += C(p[0], p[1], 3.5, '#c99a48', 0); });
        return s; },
      pic: P('M-56 -4 Q-30 -56 0 -56 Q30 -56 56 -4Z', '#e6bf74', 5) + C(-16, -26, 3.5, '#c99a48', 0) + C(12, -34, 3.5, '#c99a48', 0) + C(22, -14, 3.5, '#c99a48', 0) + P('M-66 -6 H66 Q60 54 0 56 Q-60 54 -66 -6Z', '#8fb7d4', 5) + L('M-50 18 Q0 34 50 18', '#ffffff', 5) },
    { name: 'のり', on: function () { return P('M-34 -54 Q0 -60 34 -54 L36 50 Q0 56 -36 50Z', '#3c5243', 4) + L('M-18 -38 L-10 -32 M12 -20 L20 -14 M-14 10 L-6 16 M10 26 L18 30', '#5f7a66', 3.5); },
      pic: G('rotate(-8)', R(-50, -46, 88, 88, 5, '#2f4236', 5)) + G('rotate(7)', R(-38, -42, 88, 88, 5, '#3c5243', 5)) + L('M-14 -18 L-4 -10 M18 6 L28 12 M-6 22 L4 28', '#5f7a66', 4) }
  ];
  function yaki() {     // しちりんと あみ
    var s = P('M50 326 H950 L922 440 Q916 456 892 456 H108 Q84 456 78 440Z', '#c98a6c', 6) + P('M50 326 H950 L943 358 H57Z', '#b27256', 5);
    s += R(430, 384, 140, 42, 12, '#7b4b3c', 5) + E(500, 326, 440, 28, '#6b4338', 5);
    for (var i = 0; i < 9; i++) s += E(148 + i * 88, 328 + (i % 2) * 8, 40, 12, i % 2 ? '#e8784a' : '#f09a56', 0);
    return s;
  }
  function ami() {
    var d = 'M30 306 H970';
    for (var i = 0; i < 17; i++) d += ' M' + (52 + i * 56) + ' 294 V320';
    return L(d, INK, 13) + L(d, '#a9a7a8', 7);
  }
  function omochi(g) {
    var XS = [175, 500, 825], DIR = ['left', 'center', 'right'], YA = 250;
    var ZARA = [330, 500, 670], YZ = 484;
    g.view(0, 24, 1000, 530);
    g.bg(R(-1500, -1500, 4000, 2000, 0, '#f3e9dc', 0) + R(-1500, 380, 4000, 2000, 0, '#d9b48c', 0) + L('M-1500 460 H2500 M-1500 560 H2500 M-1500 680 H2500 M-1500 820 H2500', '#c79f74', 4) + R(-1500, 368, 4000, 14, 0, '#b98d62', 0));
    var grill = g.add(yaki() + ami());
    var dish = g.add(E(500, 520, 290, 24, '#8fb7d4', 5) + E(500, 513, 250, 20, '#fbfdff', 4));
    var ms = XS.map(function (x, i) {
      var e = g.add(
        '<ellipse cx="4" cy="-34" rx="10" ry="6" fill="' + MOCHI + '" stroke="' + INK + '" stroke-width="5"/>' +
        R(-86, -46, 172, 92, 28, MOCHI, 5) + E(4, -36, 40, 12, MOCHI, 0) + '<g></g>' + '<g></g>' + '<g>' + K.face(0, 8, 2) + '</g>');
      return { e: e, bub: e.childNodes[0], cap: e.childNodes[2], koge: e.childNodes[3], top: e.childNodes[4], face: e.childNodes[5], x: x, y: YA, i: i, p: 0, act: false, s: 1, hop: 0 };
    });
    var yuge = g.add('', 'top');
    g.each(function (dt, t) {
      ms.forEach(function (m) {
        // いっぱいに ふくらむと、もとの 高さの 2ばいくらい
        var w = m.act ? Math.sin(t * 7) * 0.02 : Math.sin(t * 1.8 + m.i) * 0.012;
        var rx = 12 + 70 * m.p, ry = 6 + 104 * m.p;
        m.bub.setAttribute('rx', (rx * (1 + w)).toFixed(1));
        m.bub.setAttribute('ry', (ry * (1 - w)).toFixed(1));
        m.bub.setAttribute('cy', (-32 - ry * 0.62).toFixed(1));
        m.cap.setAttribute('rx', (rx * 0.86).toFixed(1));
        m.cap.setAttribute('ry', (12 * Math.min(1, m.p * 8)).toFixed(1));
        g.put(m.e, m.x, m.y - m.hop, 0, m.s * (1 + w), m.s * (1 - w));
      });
    });
    function bake(i) {
      if (i >= ms.length) { end(); return; }
      var m = ms[i];
      g.text(i ? 'つぎの おもちを やこう' : 'おもちを やこう', i ? 'つぎの おもちも、ふくらまそう' : g.byHow({
        yubi: 'おして いると、おもちが ふくらむよ', koe: 'こえを だすと、おもちが ふくらむよ', me: 'おもちを みて いると、ふくらむよ' }));
      g.nobasu({
        target: { x: m.x, y: YA - 40, r: 128, dir: DIR[i] }, need: MOCHI_SEC,
        onMove: function (p, a) { m.p += (p - m.p) * 0.2; m.act = a; },
        onDone: function () {
          var p0 = m.p;
          m.act = false;
          g.tween(0.4, function (p) { m.p = p0 + (1 - p0) * p; }, function () {
            g.text('ぷしゅー', null);
            g.oto('pushu');
            m.koge.innerHTML = L('M-60 40 H60', '#d9a05a', 9) + L('M-56 -14 L-40 -2 M-60 6 L-46 16 M44 -14 L58 -4 M48 8 L62 16', '#dba764', 6);
            yuge.innerHTML = [-1, 0, 1].map(function (k) { return C(k * 40, 0, 24 - Math.abs(k) * 5, '#ffffff', 0); }).join('');
            g.tween(1.2, function (p) {
              m.p = 1 - ease(p);
              g.put(yuge, m.x, YA - 80 - 90 * p, 0, 0.8 + p * 1.2);
              yuge.setAttribute('opacity', (0.85 * (1 - p)).toFixed(2));
            }, function () { yuge.innerHTML = ''; g.after(0.4, function () { topping(m, i); }); });
          });
        }
      });
    }
    function topping(m, i) {
      var xs = [185, 500, 815];
      var card = g.add(R(-1500, -1500, 4000, 4000, 0, '#fbf3e4', 0).replace('/>', ' opacity="0.9"/>') +
        KAKERU.map(function (k, j) { return plate(xs[j], 250, 135) + G(T(xs[j], 254, 1.35), k.pic) + text(xs[j], 450, 46, k.name); }).join(''), 'top');
      g.text('なにを つける？');
      g.erabu({ items: xs.map(function (x) { return { x: x, y: 250, r: 135 }; }), onPick: function (j) {
        card.remove();
        g.oto('kimaru');
        m.top.innerHTML = KAKERU[j].on();
        m.face.innerHTML = K.face(0, 8, 2);
        if (j === 2) m.face.innerHTML = G('translate(0 6)', E(0, 0, 25, 15, MOCHI, 3) + K.face(0, -3, 1.5, { blush: false }));
        g.text(KAKERU[j].name + 'の おもち');
        g.after(0.9, function () {
          var x0 = m.x, y0 = m.y;
          m.e.parentNode.appendChild(m.e);
          g.tween(1, function (p) {
            var q = ease(p);
            m.x = x0 + (ZARA[i] - x0) * q; m.y = y0 + (YZ - y0) * q - Math.sin(p * Math.PI) * 90; m.s = 1 - 0.12 * q;
          }, function () { g.oto('pon'); g.after(0.6, function () { bake(i + 1); }); });
        });
      } });
    }
    function end() {
      // あみを さげて、おさらを 大きく 見せる
      var s0 = 0.88;
      g.tween(1.2, function (p) {
        var q = ease(p), k = 1 + 0.55 * q;
        grill.setAttribute('opacity', (1 - q).toFixed(2));
        dish.setAttribute('transform', 'translate(' + (500 - 500 * k) + ' ' + (520 - 520 * k - 120 * q).toFixed(1) + ') scale(' + k.toFixed(3) + ')');
        ms.forEach(function (m, i) { m.x = 500 + (ZARA[i] - 500) * k; m.y = 520 + (YZ - 520) * k - 120 * q; m.s = s0 * k; });
      }, function () {
        grill.innerHTML = '';
        var t0 = null;
        g.each(function (dt, t) {
          if (t0 === null) t0 = t;
          ms.forEach(function (m, i) { m.hop = Math.max(0, Math.sin((t - t0) * 2.6 - i * 1.1)) * 60; });
        });
        g.finish({ text: 'おいしそうに やけたね！' });
      });
    }
    bake(0);
  }

  window.Tsuki.add(1, {
    fukuwarai: { start: fukuwarai },
    daruma: { start: daruma },
    omochi: { start: omochi }
  });
})();
