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
    mountains: [[139.50, 36.80, 1.2], [139.42, 36.68, 1], [139.66, 36.95, 1.1], [139.92, 37.08, 1.2], [139.78, 37.01, 0.9], [139.40, 36.50, 0.8], [140.22, 36.75, 0.7]]
      .map(function (m) { var q = project(m[0], m[1]); return { x: q.x, y: q.y, s: m[2] }; }),
    lake: (function () { var q = project(139.47, 36.74); return { x: q.x, y: q.y, rx: 34, ry: 16 }; })(),
    // 川（3D の 地図で 使う。だいたいの ながれ）：きぬがわ・なかがわ
    rivers: [
      [[139.70, 36.90], [139.75, 36.82], [139.82, 36.74], [139.90, 36.64], [139.94, 36.54], [139.95, 36.44], [139.96, 36.32], [139.97, 36.20]],
      [[139.96, 37.12], [140.06, 37.00], [140.17, 36.90], [140.20, 36.78], [140.19, 36.68], [140.24, 36.60], [140.31, 36.52]]
    ].map(function (r) { return r.map(function (p) { var q = project(p[0], p[1]); return [q.x, q.y]; }); })
  };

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
  // しんかんせん マス：線路が 分かれた ところごとに、分かれた 先の「ふつう」の マスから 1つ えらぶ
  // （ゲームを はじめる たびに かわる。ゴールに 近すぎる マスには しない）
  function addShin(board, rand) {
    rand = rand || Math.random;
    var sq = board.squares, back = {}, toGoal = {};
    Object.keys(sq).forEach(function (id) { sq[id].next.forEach(function (n) { (back[n] = back[n] || []).push(id); }); });
    var q = [board.goal]; toGoal[board.goal] = 0;
    while (q.length) { var c = q.shift(); (back[c] || []).forEach(function (b) { if (toGoal[b] === undefined) { toGoal[b] = toGoal[c] + 1; q.push(b); } }); }
    var far = Math.max(6, Math.round((toGoal[board.start] || 20) * 0.3));
    var picked = [];
    Object.keys(sq).forEach(function (id) {
      var f = sq[id];
      if (f.next.length < 2) return;
      var cand = [];
      f.next.forEach(function (n) {
        var k = 0;
        while (n && sq[n].kind !== 'station' && k < 12) {
          if (sq[n].kind === 'normal' && toGoal[n] >= far) cand.push(n);
          n = sq[n].next[0]; k++;
        }
      });
      if (!cand.length) return;
      var c = cand[Math.floor(rand() * cand.length)];
      sq[c].kind = 'shin';
      picked.push(c);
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
    addShin: addShin
  };
})(window);
