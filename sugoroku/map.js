// とちぎ たびすごろく：地図・駅・線路・マスの データと、すごろくの ばんを 作る ところ
//
// ・駅の 位置は じっさいの 緯度・経度（だいたい）から 計算する。線路は ゲーム用に かんたんに した もの
// ・スタートと ゴールは 先生が えらべる（せってい）。えらんだ 駅から、
//   いろいろな 駅を 通る 2本の 道を 自動で えらび、分かれ道の ある ばんを 作る
// ・マスの 種類は、スタートと ゴールの 組み合わせごとに いつも 同じに なる（毎回 かわらない）
(function (global) {
  'use strict';

  // ---------- 駅 ----------
  // kana：画面に 出す 名前／say：読み上げ／items：名産品（art.js の ITEMS の 名前）
  // lx, ly：地図の 名前の 位置（駅の 丸からの ずれ）／lines：名前を 2行に するとき／td：スタート・ゴールの しるしの 位置（ふつうは 上、l は 左）
  var STATIONS = {
    utsunomiya:   { kanji: '宇都宮',   kana: 'うつのみや',   lon: 139.90, lat: 36.56, items: ['gyoza'],              lx: 0,   ly: 1 },
    nikko:        { kanji: '日光',     kana: 'にっこう',     lon: 139.60, lat: 36.75, items: ['yuba', 'yokan'],      lx: 0,   ly: 1, td: 'l' },
    kinugawa:     { kanji: '鬼怒川',   kana: 'きぬがわ',     lon: 139.72, lat: 36.84, items: ['manju'],              lx: 0,   ly: -1 },
    nasushiobara: { kanji: '那須塩原', kana: 'なすしおばら', lon: 140.00, lat: 36.95, items: ['soupyakisoba'],       lx: -1,  ly: 0 },
    nasu:         { kanji: '那須',     kana: 'なす',         lon: 140.12, lat: 37.06, items: ['milk', 'cheese'],     lx: 0,   ly: -1 },
    otawara:      { kanji: '大田原',   kana: 'おおたわら',   lon: 140.12, lat: 36.87, items: ['togarashi'],          lx: 1,   ly: 0 },
    yaita:        { kanji: '矢板',     kana: 'やいた',       lon: 139.92, lat: 36.81, items: ['ringo'],              lx: -1,  ly: 0 },
    sakura:       { kanji: 'さくら',   kana: 'さくら',       lon: 139.97, lat: 36.69, items: ['pan'],                lx: -1,  ly: 0 },
    karasuyama:   { kanji: '那須烏山', kana: 'なすからすやま', lon: 140.14, lat: 36.66, items: ['ayu'],              lx: 1,   ly: 0, lines: ['なす', 'からすやま'] },
    motegi:       { kanji: '茂木',     kana: 'もてぎ',       lon: 140.19, lat: 36.53, items: ['yuzu'],               lx: 1,   ly: 0 },
    mashiko:      { kanji: '益子',     kana: 'ましこ',       lon: 140.11, lat: 36.47, items: ['yakimono'],           lx: 1,   ly: 0 },
    moka:         { kanji: '真岡',     kana: 'もおか',       lon: 139.99, lat: 36.42, items: ['ichigo'],             lx: 0,   ly: 1 },
    oyama:        { kanji: '小山',     kana: 'おやま',       lon: 139.80, lat: 36.30, items: ['hatomugi'],           lx: 0,   ly: 1 },
    tochigi:      { kanji: '栃木',     kana: 'とちぎ',       lon: 139.71, lat: 36.39, items: ['kanpyo'],             lx: -1,  ly: 0 },
    sano:         { kanji: '佐野',     kana: 'さの',         lon: 139.58, lat: 36.32, items: ['ramen'],              lx: 0,   ly: 1 },
    ashikaga:     { kanji: '足利',     kana: 'あしかが',     lon: 139.45, lat: 36.35, items: ['potatoyakisoba'],     lx: 0,   ly: 1 },
    kanuma:       { kanji: '鹿沼',     kana: 'かぬま',       lon: 139.74, lat: 36.57, items: ['satsuki'],            lx: -1,  ly: 0 }
  };
  var ORDER = Object.keys(STATIONS);

  // 地図の 座標（viewBox 0 0 960 1100）
  function project(lon, lat) {
    return { x: Math.round((lon - 139.30) * 890 + 10), y: Math.round((37.17 - lat) * 1110 + 10) };
  }
  ORDER.forEach(function (k) {
    var s = STATIONS[k];
    var p = project(s.lon, s.lat);
    s.id = k; s.x = p.x; s.y = p.y;
  });

  // ---------- 線路 ----------
  // bend：線路を まげる むき（+ / -）と 強さ。マスが ならびきらない ときは 自動で まげる
  // （ほかの 線路の マスや 駅と かさならない ように、プログラムで しらべて きめた 値）
  var LINES = [
    ['utsunomiya', 'kanuma', 0], ['kanuma', 'nikko', -0.3], ['kanuma', 'kinugawa', 0.5], ['nikko', 'kinugawa', 0],
    ['utsunomiya', 'sakura', -0.1], ['sakura', 'yaita', 0], ['yaita', 'nasushiobara', -0.1], ['nasushiobara', 'nasu', -0.1],
    ['nasu', 'otawara', -0.1], ['nasushiobara', 'otawara', 0], ['otawara', 'karasuyama', 0], ['sakura', 'karasuyama', 0],
    ['karasuyama', 'motegi', -0.1], ['motegi', 'mashiko', 0], ['mashiko', 'moka', 0], ['moka', 'oyama', -0.2],
    ['utsunomiya', 'oyama', -0.7], ['oyama', 'tochigi', -0.1], ['utsunomiya', 'tochigi', 0.1], ['tochigi', 'sano', 0],
    ['sano', 'ashikaga', 0], ['ashikaga', 'nikko', 0], ['tochigi', 'kanuma', -0.7], ['yaita', 'kinugawa', 0]
  ];
  var SPACING = 46;      // マスと マスの あいだ（地図の 座標で）
  var PER_SQ = 60;       // この 長さごとに マスを 1つ（駅と 駅の 間の マスの 数を きめる）

  // ---------- 県の かたち（かんたんに した もの） ----------
  var OUTLINE = [
    [139.93, 37.16], [140.03, 37.14], [140.12, 37.13], [140.20, 37.09], [140.26, 37.00], [140.29, 36.90],
    [140.27, 36.80], [140.29, 36.70], [140.26, 36.60], [140.24, 36.50], [140.19, 36.42], [140.10, 36.36],
    [140.02, 36.30], [139.94, 36.24], [139.86, 36.20], [139.76, 36.21], [139.67, 36.22], [139.60, 36.25],
    [139.52, 36.27], [139.44, 36.28], [139.36, 36.31], [139.34, 36.38], [139.38, 36.44], [139.36, 36.52],
    [139.33, 36.60], [139.34, 36.70], [139.40, 36.80], [139.44, 36.88], [139.52, 36.94], [139.60, 37.00],
    [139.68, 37.05], [139.77, 37.10], [139.85, 37.14]
  ].map(function (p) { var q = project(p[0], p[1]); return [q.x, q.y]; });

  // かざり：山と みずうみ
  var DECOR = {
    // けしき「ふつう」の ときだけ 置く 小さな 山（線路から はなれた ところ）
    mountains: [[139.50, 36.80, 1.2], [139.42, 36.68, 1], [139.66, 36.95, 1.1], [139.92, 37.08, 1.2], [139.78, 37.01, 0.9], [139.40, 36.50, 0.8], [140.22, 36.75, 0.7]]
      .map(function (m) { var q = project(m[0], m[1]); return { x: q.x, y: q.y, s: m[2] }; }),
    // 中禅寺湖（ちゅうぜんじこ）
    lake: (function () { var q = project(139.46, 36.732); return { x: q.x, y: q.y, rx: 40, ry: 17, name: 'ちゅうぜんじこ' }; })(),
    // 川（だいたいの ながれ）：きぬがわ・なかがわ・わたらせがわ。label は 名前を 置く あたり
    rivers: [
      { name: 'きぬがわ', label: [139.86, 36.70], pts: [[139.66, 36.92], [139.72, 36.85], [139.78, 36.78], [139.86, 36.70], [139.93, 36.62], [139.96, 36.52], [139.96, 36.42], [139.92, 36.32], [139.88, 36.22]] },
      { name: 'なかがわ', label: [140.17, 36.80], pts: [[139.98, 37.13], [140.04, 37.03], [140.10, 36.94], [140.14, 36.86], [140.17, 36.78], [140.18, 36.68], [140.21, 36.59], [140.28, 36.50]] },
      { name: 'わたらせがわ', label: [139.38, 36.47], pts: [[139.42, 36.70], [139.43, 36.62], [139.39, 36.54], [139.37, 36.45], [139.41, 36.37], [139.47, 36.32], [139.55, 36.27], [139.64, 36.22]] }
    ].map(function (r) {
      var l = project(r.label[0], r.label[1]);
      return { name: r.name, label: { x: l.x, y: l.y }, pts: r.pts.map(function (p) { var q = project(p[0], p[1]); return [q.x, q.y]; }) };
    }),
    // おもな 目印（だいたいの 本当の 場所。駅や マスに かさなる ときは 近くの あいて いる ところに ずらす）
    landmarks: [
      { id: 'tower', name: 'うつのみや タワー', lon: 139.889, lat: 36.567 },
      { id: 'pagoda', name: 'ごじゅうのとう', lon: 139.599, lat: 36.758 },
      { id: 'falls', name: 'けごんの たき', lon: 139.505, lat: 36.738, fixed: true },
      { id: 'nantai', name: 'なんたいさん', lon: 139.491, lat: 36.772, fixed: true, up: true },
      { id: 'nasudake', name: 'なすだけ', lon: 139.963, lat: 37.118 },
      { id: 'gakko', name: 'あしかが がっこう', lon: 139.452, lat: 36.337 },
      { id: 'kiln', name: 'のぼりがま', lon: 140.093, lat: 36.467 }
    ].map(function (m) { var q = project(m.lon, m.lat); return { id: m.id, name: m.name, x: q.x, y: q.y, fixed: !!m.fixed, up: !!m.up }; })
  };
  function insideOutline(x, y) {
    var c = false, P = OUTLINE;
    for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
      var a = P[i], b = P[j];
      if (((a[1] > y) !== (b[1] > y)) && (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])) c = !c;
    }
    return c;
  }
  // 「けしき：ふつう」の ときに 足す 山と 木（線路・駅・目印から はなれた ところだけ。へいめんと 3D で 同じ 場所）
  function sceneExtras(board, lm) {
    var pts = [];
    Object.keys(board.paths).forEach(function (k) { board.paths[k].forEach(function (p, i) { if (i % 2 === 0) pts.push(p); }); });
    ORDER.forEach(function (k) { pts.push(STATIONS[k]); });
    var marks = [];
    if (lm) DECOR.landmarks.forEach(function (m) { if (lm[m.id]) marks.push(lm[m.id]); });
    DECOR.rivers.forEach(function (r) { r.pts.forEach(function (q) { marks.push({ x: q[0], y: q[1], r: 24 }); }); });
    marks.push({ x: DECOR.lake.x, y: DECOR.lake.y, r: 60 });
    function far(x, y, d) {
      return pts.every(function (p) { return Math.hypot(p.x - x, p.y - y) > d; }) &&
        marks.every(function (p) { return Math.hypot(p.x - x, p.y - y) > (p.r || 60); });
    }
    var out = { mountains: [], trees: [] };
    DECOR.mountains.forEach(function (m) { if (far(m.x, m.y, 80)) out.mountains.push(m); });
    var seed = 5;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var t = 0; t < 600 && out.trees.length < 14; t++) {
      var x = 40 + rnd() * 880, y = 40 + rnd() * 1020;
      if (!far(x, y, 90) || !insideOutline(x, y)) continue;
      if (out.trees.some(function (q) { return Math.hypot(q.x - x, q.y - y) < 40; })) continue;
      out.trees.push({ x: Math.round(x), y: Math.round(y) });
    }
    return out;
  }
  // 目印を 置く 場所：本当の 場所から いちばん 近い、駅・マス・線路・駅の 名前に かさならない ところ（目印の 名前の ぶんも あける）
  // rects：さきに きめた 駅の 名前などの 四角（{x0,x1,y0,y1}）
  // かえす もの：{ id: {x, y}, rivers: [{x, y}] }（へいめんと 3D で 同じ 場所を つかう）
  var LM_FS = 17;
  function lmLabelRect(m, x, y) {
    var w = m.name.length * LM_FS * 0.95 + 8;
    return m.up ? { x0: x - w / 2, x1: x + w / 2, y0: y - 52, y1: y - 30 } : { x0: x - w / 2, x1: x + w / 2, y0: y + 22, y1: y + 44 };
  }
  function placeLandmarks(board, rects) {
    var obs = [], R = 28;
    rects = (rects || []).slice();
    Object.keys(board.squares).forEach(function (id) {
      var q = board.squares[id];
      obs.push({ x: q.x, y: q.y, r: q.kind === 'station' ? (board.used[id] ? 40 : 26) : 22 });
    });
    Object.keys(board.paths).forEach(function (k) { board.paths[k].forEach(function (p, i) { if (i % 3 === 1) obs.push({ x: p.x, y: p.y, r: 12 }); }); });
    ORDER.forEach(function (k) { if (!board.used[k]) { var st = STATIONS[k]; obs.push({ x: st.x, y: st.y, r: 26 }); } });
    var lk = DECOR.lake;
    obs.push({ x: lk.x, y: lk.y, r: lk.ry + 4 }, { x: lk.x - lk.rx * 0.6, y: lk.y, r: lk.ry }, { x: lk.x + lk.rx * 0.6, y: lk.y, r: lk.ry });
    rects.push({ x0: lk.x - 62, x1: lk.x + 62, y0: lk.y + lk.ry + 4, y1: lk.y + lk.ry + 46 });
    function cHitR(c, r) {
      var nx = Math.max(r.x0, Math.min(c.x, r.x1)), ny = Math.max(r.y0, Math.min(c.y, r.y1));
      return Math.hypot(nx - c.x, ny - c.y) < c.r;
    }
    function rHitR(a, b) { return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1; }
    // かさなる 数（0 なら あいて いる）
    function hits(m, x, y) {
      var ic = { x: x, y: y, r: R }, lr = lmLabelRect(m, x, y), n = 0;
      obs.forEach(function (o) { if (Math.hypot(o.x - x, o.y - y) < o.r + R || cHitR(o, lr)) n++; });
      rects.forEach(function (q) { if (cHitR(ic, q) || rHitR(lr, q)) n += 3; });
      return n;
    }
    var out = {};
    function put(m, at) {
      out[m.id] = at;
      obs.push({ x: at.x, y: at.y, r: R });
      rects.push(lmLabelRect(m, at.x, at.y));
    }
    // 場所が きまって いる もの（湖の まわり）を さきに
    DECOR.landmarks.filter(function (m) { return m.fixed; }).forEach(function (m) { put(m, { x: m.x, y: m.y }); });
    DECOR.landmarks.filter(function (m) { return !m.fixed; }).forEach(function (m) {
      var best = null, low = null;
      for (var ring = 0; ring <= 34 && !best; ring++) {
        var rad = ring * 7, nA = ring ? 24 : 1;
        for (var a = 0; a < nA && !best; a++) {
          var an = a / nA * Math.PI * 2;
          var x = m.x + Math.cos(an) * rad, y = m.y + Math.sin(an) * rad;
          if (!insideOutline(x, y + 16) || !insideOutline(x, y - 10)) continue;
          var n = hits(m, x, y);
          if (!n) best = { x: Math.round(x), y: Math.round(y) };
          else if (!low || n * 1000 + rad < low.s) low = { s: n * 1000 + rad, x: Math.round(x), y: Math.round(y) };
        }
      }
      put(m, best || (low ? { x: low.x, y: low.y } : { x: m.x, y: m.y }));
    });
    // 川の 名前（川の 上の、あいて いる ところ）
    out.rivers = DECOR.rivers.map(function (r) {
      var best = null, bd = 1e9, low = null;
      for (var i = 0; i < r.pts.length - 1; i++) {
        for (var k = 0; k < 4; k++) {
          var x = r.pts[i][0] + (r.pts[i + 1][0] - r.pts[i][0]) * k / 4, y = r.pts[i][1] + (r.pts[i + 1][1] - r.pts[i][1]) * k / 4;
          if (!insideOutline(x, y)) continue;
          var w = r.name.length * LM_FS * 0.95 + 8, lr = { x0: x - w / 2, x1: x + w / 2, y0: y - 12, y1: y + 12 };
          var ok = obs.every(function (o) { return !cHitR(o, lr); }) && rects.every(function (q) { return !rHitR(lr, q); });
          var d = Math.hypot(x - r.label.x, y - r.label.y);
          if (ok && d < bd) { bd = d; best = { x: Math.round(x), y: Math.round(y) }; }
          if (!ok) {
            var nh = obs.filter(function (o) { return cHitR(o, lr); }).length + rects.filter(function (q) { return rHitR(lr, q); }).length * 3;
            if (!low || nh * 1000 + d < low.s) low = { s: nh * 1000 + d, x: Math.round(x), y: Math.round(y) };
          }
        }
      }
      if (!best && low) best = { x: low.x, y: low.y };
      if (best) { var w2 = r.name.length * LM_FS * 0.95 + 8; rects.push({ x0: best.x - w2 / 2, x1: best.x + w2 / 2, y0: best.y - 12, y1: best.y + 12 }); }
      return best;
    });
    return out;
  }

  // ---------- マスの 種類 ----------
  var KINDS = {
    normal: { label: '', short: '' },
    fwd1:  { label: '1ます すすむ',   short: '+1', say: 'いちます すすむ',   move: 1 },
    fwd2:  { label: '2ます すすむ',   short: '+2', say: 'にます すすむ',     move: 2 },
    fwd3:  { label: '3ます すすむ',   short: '+3', say: 'さんます すすむ',   move: 3 },
    back1: { label: '1ます もどる',   short: '-1', say: 'いちます もどる',   move: -1 },
    back2: { label: '2ます もどる',   short: '-2', say: 'にます もどる',     move: -2 },
    again: { label: 'もういっかい サイコロ', short: '', say: 'もう いっかい サイコロを ふれるよ' },
    rest:  { label: '1かい やすみ',   short: '', say: 'いっかい おやすみ' },
    shin:  { label: 'しんかんせん',   short: '', say: 'しんかんせんに なった！' }
  };
  // 出やすさ（ふつうの マスが いちばん 多い）
  var WEIGHTS = [['normal', 44], ['fwd1', 10], ['fwd2', 8], ['fwd3', 5], ['back1', 9], ['back2', 6], ['again', 9], ['rest', 6]];

  // ---------- べんりな もの ----------
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function rngOf(seedStr) {
    var h = 2166136261;
    for (var i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6D2B79F5;
      var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var lineInfo = {};   // 'a|b' → { n: 駅の間の マスの 数, bend }
  var adj = {};
  LINES.forEach(function (l) {
    var a = STATIONS[l[0]], b = STATIONS[l[1]];
    var n = Math.max(2, Math.min(6, Math.round(dist(a, b) / PER_SQ)));
    lineInfo[l[0] + '|' + l[1]] = { n: n, bend: l[2] };
    lineInfo[l[1] + '|' + l[0]] = { n: n, bend: -l[2] };
    (adj[l[0]] = adj[l[0]] || []).push(l[1]);
    (adj[l[1]] = adj[l[1]] || []).push(l[0]);
  });

  // 線路の 形（2次ベジェ曲線）。マスが ならびきる まで まげる
  function curveOf(a, b) {
    var info = lineInfo[a.id + '|' + b.id];
    var d = dist(a, b);
    var nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d;   // 線に 直角な むき
    var need = (info.n + 1) * SPACING;
    var sign = info.bend < 0 ? -1 : 1;
    var h = Math.abs(info.bend) * d * 0.25;
    function ctrl(hh) { return { x: (a.x + b.x) / 2 + nx * hh * sign, y: (a.y + b.y) / 2 + ny * hh * sign }; }
    function length(c) {
      var L = 0, p = a;
      for (var i = 1; i <= 40; i++) { var q = bez(a, c, b, i / 40); L += dist(p, q); p = q; }
      return L;
    }
    while (length(ctrl(h)) < need && h < d) h += 4;
    return { a: a, c: ctrl(h), b: b };
  }
  function bez(a, c, b, t) {
    var u = 1 - t;
    return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
  }
  // 曲線の 上に 同じ 間かくで n こ 点を 置く
  function pointsOn(cv, n) {
    var samples = [], L = 0, p = cv.a;
    samples.push({ t: 0, L: 0 });
    for (var i = 1; i <= 200; i++) { var q = bez(cv.a, cv.c, cv.b, i / 200); L += dist(p, q); p = q; samples.push({ t: i / 200, L: L }); }
    var out = [];
    for (var k = 1; k <= n; k++) {
      var want = L * k / (n + 1);
      for (var j = 1; j < samples.length; j++) {
        if (samples[j].L >= want) {
          var s0 = samples[j - 1], s1 = samples[j];
          var t = s0.t + (s1.t - s0.t) * ((want - s0.L) / Math.max(1e-6, s1.L - s0.L));
          var q = bez(cv.a, cv.c, cv.b, t);
          q.t = t;
          out.push(q);
          break;
        }
      }
    }
    return out;
  }

  // ---------- 道を えらぶ ----------
  // スタートから ゴールまでの 道（同じ 駅を 2回 通らない）を ぜんぶ さがし、
  // 長さが ちょうど よい 2本で、通る 駅が いちばん 多く なる 組み合わせを えらぶ
  function pathLen(p) {
    var L = 0;
    for (var i = 0; i < p.length - 1; i++) L += lineInfo[p[i] + '|' + p[i + 1]].n + 1;
    return L;
  }
  function allPaths(S, G) {
    var out = [];
    (function dfs(n, p) {
      if (out.length > 4000) return;
      if (n === G) { out.push(p.slice()); return; }
      adj[n].forEach(function (m) {
        if (p.indexOf(m) < 0) { p.push(m); dfs(m, p); p.pop(); }
      });
    })(S, [S]);
    return out;
  }
  function unionOk(paths, S) {
    var ed = {}, g = {};
    for (var pi = 0; pi < paths.length; pi++) {
      var P = paths[pi];
      for (var k = 0; k < P.length - 1; k++) {
        if (ed[P[k + 1] + '>' + P[k]]) return null;
        if (!ed[P[k] + '>' + P[k + 1]]) {
          ed[P[k] + '>' + P[k + 1]] = 1;
          (g[P[k]] = g[P[k]] || []).push(P[k + 1]);
        }
      }
    }
    var st = {}, cyc = false;
    (function v(n) {
      if (cyc) return;
      if (st[n] === 1) { cyc = true; return; }
      if (st[n] === 2) return;
      st[n] = 1; (g[n] || []).forEach(v); st[n] = 2;
    })(S);
    if (cyc) return null;
    for (var key in g) if (g[key].length > 2) return null;
    return g;
  }
  // 分かれ道の ある ばんで、どの 道を 通っても マスの 数が いくつ〜いくつに なるか
  function spanOf(g, S, G) {
    var memo = {};
    function f(n) {
      if (n === G) return [0, 0];
      if (memo[n]) return memo[n];
      var lo = Infinity, hi = -Infinity;
      (g[n] || []).forEach(function (m) {
        var r = f(m), w = lineInfo[n + '|' + m].n + 1;
        lo = Math.min(lo, r[0] + w); hi = Math.max(hi, r[1] + w);
      });
      return (memo[n] = [lo, hi]);
    }
    return f(S);
  }
  function chooseRoute(S, G) {
    var paths = allPaths(S, G).map(function (p) { return { p: p, L: pathLen(p) }; });
    // 通る 駅が 多い 道から 300本まで しらべる（iPad で 重く ならない ように）
    paths.sort(function (a, b) { return b.p.length - a.p.length || Math.abs(a.L - 40) - Math.abs(b.L - 40); });
    var RANGES = [[33, 48], [28, 54], [20, 66], [0, 999]];
    for (var r = 0; r < RANGES.length; r++) {
      var lo = RANGES[r][0], hi = RANGES[r][1];
      var ok = paths.filter(function (x) { return x.L >= lo && x.L <= hi; }).slice(0, 300);
      var best = null;
      for (var i = 0; i < ok.length; i++) {
        for (var j = i + 1; j < ok.length; j++) {
          var g = unionOk([ok[i].p, ok[j].p], S);
          if (!g) continue;
          var sp = spanOf(g, S, G);
          if (sp[0] < lo || sp[1] > hi) continue;   // まじわった ところで 近道・遠回りに なりすぎない
          var set = {};
          ok[i].p.concat(ok[j].p).forEach(function (s) { set[s] = 1; });
          var br = Object.keys(g).filter(function (k) { return g[k].length > 1; }).length;
          var sc = Object.keys(set).length * 10 + Math.min(br, 3) * 6 - Math.abs(sp[0] - 40) - Math.abs(sp[1] - 40);
          if (!best || sc > best.sc) best = { sc: sc, g: g };
        }
      }
      if (best) return best.g;
    }
    // 道が 1本しか ないとき
    var near = paths.sort(function (a, b) { return Math.abs(a.L - 40) - Math.abs(b.L - 40); })[0];
    return near ? unionOk([near.p], S) : {};
  }

  // ---------- ばんを 作る ----------
  // squares：{ id, x, y, kind, station, next: [id...] }
  function build(S, G) {
    if (!STATIONS[S] || !STATIONS[G] || S === G) { S = 'utsunomiya'; G = 'nikko'; }
    var g = chooseRoute(S, G);
    var rng = rngOf(S + '>' + G);
    var squares = {};
    var lines = [];
    var used = {};
    var paths = {};   // となりの マスへの 線路の かたち（3D の 電車が 走る 道）「a|b」→ 点の ならび
    function seg(cv, t0, t1) {
      var n = Math.max(3, Math.ceil((t1 - t0) * 40)), out = [];
      for (var i = 0; i <= n; i++) { var q = bez(cv.a, cv.c, cv.b, t0 + (t1 - t0) * i / n); out.push({ x: q.x, y: q.y }); }
      return out;
    }
    function stationSq(id) {
      if (!squares[id]) {
        var s = STATIONS[id];
        squares[id] = { id: id, x: s.x, y: s.y, kind: 'station', station: id, next: [] };
      }
      used[id] = true;
      return squares[id];
    }
    stationSq(S); stationSq(G);
    // スタートから 近い じゅんに マスの 種類を きめる（もどる マスを スタートの すぐ そばに 置かない ため）
    var depth = {}; depth[S] = 0;
    var queue = [S], order = [];
    while (queue.length) {
      var n = queue.shift();
      order.push(n);
      (g[n] || []).forEach(function (m) {
        if (depth[m] === undefined) { depth[m] = depth[n] + 1; queue.push(m); }
      });
    }
    order.forEach(function (a) {
      (g[a] || []).forEach(function (b) {
        var A = stationSq(a), B = stationSq(b);
        var info = lineInfo[a + '|' + b];
        var cv = curveOf(STATIONS[a], STATIONS[b]);
        lines.push({ from: a, to: b, curve: cv });
        var pts = pointsOn(cv, info.n);
        var prev = A, prevT = 0;
        var lastKind = 'station';
        pts.forEach(function (p, k) {
          var id = a + '>' + b + ':' + k;
          var kind = pick(rng);
          // スタートの そばに もどる マスは 置かない・同じ 種類の とくべつな マスを つづけない
          if (depth[a] === 0 && k < 2 && /^back/.test(kind)) kind = 'normal';
          if (kind !== 'normal' && kind === lastKind) kind = 'normal';
          // ゴールの すぐ 前に「やすみ」「もどる」は 置かない（さいごに こまらない ように）
          if (b === G && k === pts.length - 1 && (kind === 'rest' || /^back/.test(kind))) kind = 'normal';
          var sq = { id: id, x: Math.round(p.x), y: Math.round(p.y), kind: kind, next: [] };
          squares[id] = sq;
          prev.next.push(id);
          paths[prev.id + '|' + id] = seg(cv, prevT, p.t);
          prev = sq; prevT = p.t;
          lastKind = kind;
        });
        prev.next.push(b);
        paths[prev.id + '|' + b] = seg(cv, prevT, 1);
      });
    });
    return { start: S, goal: G, squares: squares, lines: lines, used: used, paths: paths };
  }
  // しんかんせん マス：線路が 分かれた ところごとに、右の 道と 左の 道に 1マスずつ、「ふつう」の マスから えらぶ
  // （ゲームを はじめる たびに かわる。ゴールに 近すぎる マスには しない）
  function addShin(board, rand) {
    rand = rand || Math.random;
    var sq = board.squares, back = {}, toGoal = {};
    Object.keys(sq).forEach(function (id) { sq[id].next.forEach(function (n) { (back[n] = back[n] || []).push(id); }); });
    var q = [board.goal]; toGoal[board.goal] = 0;
    while (q.length) { var c = q.shift(); (back[c] || []).forEach(function (b) { if (toGoal[b] === undefined) { toGoal[b] = toGoal[c] + 1; q.push(b); } }); }
    var far = Math.max(6, Math.round((toGoal[board.start] || 20) * 0.3));
    var picked = [];
    // 線路が 分かれる ところごとに、分かれた 道の それぞれに 1マスずつ（どちらを えらんでも しんかんせん マスが ある）
    Object.keys(sq).forEach(function (id) {
      var f = sq[id];
      if (f.next.length < 2) return;
      f.next.forEach(function (n) {
        var all = [], k = 0;
        while (n && sq[n] && sq[n].kind !== 'station' && k < 12) { all.push(n); n = sq[n].next[0]; k++; }
        // できれば「ふつう」の マスで、ゴールに 近すぎない ところ。なければ 少しずつ ゆるめる
        var cand = all.filter(function (x) { return sq[x].kind === 'normal' && toGoal[x] >= far; });
        if (!cand.length) cand = all.filter(function (x) { return sq[x].kind === 'normal' && toGoal[x] >= 3; });
        if (!cand.length) cand = all.filter(function (x) { return sq[x].kind === 'normal'; });
        if (!cand.length) cand = all.filter(function (x) { return sq[x].kind !== 'shin'; });
        if (!cand.length) return;
        var c = cand[Math.floor(rand() * cand.length)];
        sq[c].kind = 'shin';
        picked.push(c);
      });
    });
    return picked;
  }
  function pick(rng) {
    var total = 0, i;
    for (i = 0; i < WEIGHTS.length; i++) total += WEIGHTS[i][1];
    var r = rng() * total;
    for (i = 0; i < WEIGHTS.length; i++) { r -= WEIGHTS[i][1]; if (r < 0) return WEIGHTS[i][0]; }
    return 'normal';
  }

  global.SugoMap = {
    STATIONS: STATIONS,
    ORDER: ORDER,
    LINES: LINES,
    OUTLINE: OUTLINE,
    DECOR: DECOR,
    KINDS: KINDS,
    curveOf: function (a, b) { return curveOf(STATIONS[a], STATIONS[b]); },
    build: build,
    addShin: addShin,
    placeLandmarks: placeLandmarks,
    lmLabelRect: lmLabelRect,
    sceneExtras: sceneExtras
  };
})(window);
