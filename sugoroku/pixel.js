// とちぎ たびすごろく：ドット絵（3D の 地図に 立てる 建物・どうぶつ・街灯・雲）
// ・画像ファイルは 使わず、ここで 小さな 点（ドット）を ならべて 絵を 作る。すべて この 教材の オリジナル
// ・1まいの 絵（アトラス）に ならべ、3D の 地図（map3d.js）で 板に はって 立てる
// ・ひかる ところ（夕方の まどの あかり・街灯）は べつの 絵（glow）に かく
//
// つかいかた：var at = SugoPixel.atlas();  at.canvas / at.glow / at.cells[名前] = { x, y, w, h }
(function (global) {
  'use strict';

  var INK = '#3d3a35';
  var LIT = '#ffcf5a';

  function Grid(w, h) {
    this.w = w; this.h = h;
    this.c = new Array(w * h).fill(null);
    this.g = new Array(w * h).fill(null);
  }
  Grid.prototype.set = function (x, y, col, glow) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.c[y * this.w + x] = col;
    if (glow) this.g[y * this.w + x] = glow;
  };
  Grid.prototype.rect = function (x, y, w, h, col, glow) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, col, glow);
  };
  Grid.prototype.oval = function (cx, cy, rx, ry, col) {
    for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        var dx = (x - cx) / (rx + 0.35), dy = (y - cy) / (ry + 0.35);
        if (dx * dx + dy * dy <= 1) this.set(x, y, col);
      }
    }
  };
  // まわりに ふちどり（外がわ だけ）
  Grid.prototype.outline = function (col) {
    var add = [];
    for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) {
      if (this.c[y * this.w + x]) continue;
      var n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) {
        var xx = x + d[0], yy = y + d[1];
        return xx >= 0 && yy >= 0 && xx < this.w && yy < this.h && this.c[yy * this.w + xx] && this.c[yy * this.w + xx] !== col;
      }, this);
      if (n) add.push([x, y]);
    }
    add.forEach(function (p) { this.set(p[0], p[1], col); }, this);
  };
  // まど（ふちは しろ。夕方に ひかる）
  function win(g, x, y, w, h) {
    g.rect(x - 1, y - 1, w + 2, h + 2, '#fffdf7');
    g.rect(x, y, w, h, '#a9cfe0', LIT);
    if (w >= 3) g.rect(x + Math.floor(w / 2), y, 1, h, '#fffdf7');
  }

  // ---------- 建物 ----------
  function house(roof, roofD, wall) {
    var g = new Grid(24, 23);
    g.rect(3, 10, 18, 12, wall);
    for (var r = 0; r < 9; r++) { var half = 2 + r * 1.2; g.rect(Math.round(12 - half), 1 + r, Math.round(half * 2), 1, roof); }
    g.rect(1, 10, 22, 1, roofD);
    win(g, 7, 4, 2, 3);           // やねうらの まど
    win(g, 5, 13, 4, 3); win(g, 15, 13, 4, 3);
    g.rect(10, 15, 4, 7, '#8a6c4f'); g.set(13, 18, '#e8d9b0');
    g.rect(3, 21, 18, 1, '#b8a98d');
    g.outline(INK);
    return g;
  }
  function shop(awn) {
    var g = new Grid(26, 21);
    g.rect(2, 4, 22, 16, '#f7efdc');
    g.rect(1, 2, 24, 3, '#c9b99a');          // かんばんの いた
    g.rect(5, 3, 16, 1, '#fffdf7');
    for (var x = 1; x < 25; x++) g.rect(x, 7, 1, 3, Math.floor((x - 1) / 3) % 2 ? '#fffdf7' : awn);   // ひさし
    for (var x2 = 1; x2 < 25; x2 += 3) g.set(x2 + 1, 10, awn);
    win(g, 4, 12, 8, 5);
    g.rect(15, 12, 6, 8, '#8a6c4f'); win(g, 16, 13, 4, 2);
    g.outline(INK);
    return g;
  }
  function onsen() {
    var g = new Grid(28, 28);
    g.rect(3, 15, 22, 12, '#efe2c4');
    for (var r = 0; r < 6; r++) g.rect(1 + Math.max(0, 5 - r), 9 + r, 26 - Math.max(0, 5 - r) * 2, 1, r === 5 ? '#4f4a44' : '#6b5a4a');
    win(g, 5, 18, 4, 3); win(g, 19, 18, 4, 3);
    g.rect(11, 17, 6, 10, '#5f8fc4');          // のれん
    g.rect(13, 20, 1, 7, '#fffdf7'); g.rect(15, 20, 1, 7, '#fffdf7');
    g.outline(INK);
    // ゆげ（ふちどり なし）
    [[8, 0], [14, 1], [20, 0]].forEach(function (p) {
      for (var y = 0; y < 8; y++) g.set(p[0] + (Math.floor(y / 2) % 2 ? 1 : 0), p[1] + y, '#ffffff');
    });
    return g;
  }
  function torii() {
    var g = new Grid(24, 22);
    g.rect(0, 1, 24, 2, '#3d3a35');
    g.rect(1, 3, 22, 2, '#d0443a');
    g.rect(3, 7, 18, 2, '#d0443a');
    g.rect(11, 5, 2, 2, '#d0443a');
    g.rect(5, 5, 2, 17, '#d0443a'); g.rect(17, 5, 2, 17, '#d0443a');
    g.rect(4, 20, 4, 2, '#3d3a35'); g.rect(16, 20, 4, 2, '#3d3a35');
    g.outline(INK);
    return g;
  }
  function barn() {
    var g = new Grid(24, 22);
    g.rect(2, 9, 20, 12, '#c9463d');
    for (var r = 0; r < 8; r++) { var half = r < 3 ? 4 + r * 2 : 9 + (r - 3) * 0.6; g.rect(Math.round(12 - half), 1 + r, Math.round(half * 2), 1, '#6f6a62'); }
    g.rect(8, 12, 8, 9, '#fffdf7'); g.rect(9, 13, 6, 8, '#c9463d');
    for (var i = 0; i < 6; i++) { g.set(9 + i, 13 + i * 1.3, '#fffdf7'); g.set(14 - i, 13 + i * 1.3, '#fffdf7'); }
    win(g, 11, 4, 2, 2);
    g.outline(INK);
    return g;
  }
  function station() {
    var g = new Grid(32, 24);
    g.rect(3, 11, 26, 12, '#f7efdc');
    for (var r = 0; r < 7; r++) { var half = 6 + r * 1.6; g.rect(Math.round(16 - half), 2 + r, Math.round(half * 2), 1, '#5f7fa8'); }
    g.rect(0, 9, 32, 2, '#3f5f88');         // ひさし
    g.oval(16, 5, 2.2, 2.2, '#fffdf7');      // とけい
    g.set(16, 4, INK); g.set(16, 5, INK); g.set(17, 5, INK);
    win(g, 6, 14, 5, 3); win(g, 21, 14, 5, 3);
    g.rect(13, 14, 6, 9, '#8a6c4f'); win(g, 14, 15, 4, 3);
    g.rect(3, 22, 26, 1, '#b8a98d');
    g.outline(INK);
    return g;
  }

  // ---------- どうぶつ（2こまで 手を ふる） ----------
  var ANIM = {
    saru:    { body: '#a8714a', face: '#f0b9a0', belly: '#d9a07a', ears: 'side' },
    shika:   { body: '#c8925a', face: '#c8925a', belly: '#f3e4c8', ears: 'side', antler: true, spots: true },
    ushi:    { body: '#f7f5ef', face: '#f7f5ef', belly: '#f7f5ef', ears: 'side', horns: true, patches: true, muzzle: '#f3b8b0' },
    tanuki:  { body: '#8d7a64', face: '#c9b394', belly: '#d9c8a8', ears: 'round', mask: true },
    kitsune: { body: '#e8923a', face: '#e8923a', belly: '#fff3e0', ears: 'point', muzzle: '#fff3e0' },
    kuma:    { body: '#7a5236', face: '#7a5236', belly: '#b08a64', ears: 'round', muzzle: '#c9a27a' }
  };
  function animal(type, frame) {
    var a = ANIM[type];
    var g = new Grid(18, 21);
    // からだ
    g.oval(9, 15, 4.5, 4, a.body);
    g.oval(9, 16, 2.6, 2.6, a.belly);
    if (a.patches) { g.rect(6, 13, 2, 2, INK); g.rect(11, 16, 2, 2, INK); }
    if (a.spots) { g.set(6, 14, '#fffdf7'); g.set(12, 13, '#fffdf7'); g.set(11, 16, '#fffdf7'); }
    // あし
    g.rect(6, 19, 2, 1, a.body); g.rect(10, 19, 2, 1, a.body);
    // 手（frame 1 で ふる）
    g.rect(4, 14, 1, 3, a.body);
    if (frame) { g.rect(14, 9, 1, 3, a.body); g.set(13, 12, a.body); } else g.rect(14, 14, 1, 3, a.body);
    // あたま
    if (a.ears === 'side') { g.oval(4, 7, 1.4, 1, a.body); g.oval(14, 7, 1.4, 1, a.body); }
    if (a.ears === 'round') { g.oval(5, 3, 1.4, 1.4, a.body); g.oval(13, 3, 1.4, 1.4, a.body); }
    if (a.ears === 'point') { for (var i = 0; i < 3; i++) { g.rect(5 - 0, 1 + i, i + 1, 1, a.body); g.rect(13 - i, 1 + i, i + 1, 1, a.body); } g.set(5, 1, INK); g.set(13, 1, INK); }
    if (a.antler) { g.rect(5, 0, 1, 3, '#8a6c4f'); g.rect(4, 0, 1, 1, '#8a6c4f'); g.rect(12, 0, 1, 3, '#8a6c4f'); g.rect(13, 0, 1, 1, '#8a6c4f'); }
    if (a.horns) { g.set(5, 2, '#e8d9b0'); g.set(13, 2, '#e8d9b0'); }
    g.oval(9, 7, 4.2, 3.8, a.body);
    if (a.face !== a.body) g.oval(9, 8, 3, 2.6, a.face);
    if (a.mask) { g.rect(5, 6, 3, 2, '#5f5244'); g.rect(10, 6, 3, 2, '#5f5244'); }
    if (a.patches) g.rect(10, 4, 3, 2, INK);
    if (a.muzzle) g.oval(9, 9, 1.8, 1.2, a.muzzle);
    g.set(7, 7, INK); g.set(11, 7, INK);    // め
    g.set(9, 9, '#5a3a30');                 // はな
    g.set(6, 9, '#f3a0a6'); g.set(12, 9, '#f3a0a6');
    g.outline(INK);
    return g;
  }

  // ---------- 街灯・雲 ----------
  function lamp() {
    var g = new Grid(8, 24);
    g.rect(3, 6, 2, 16, '#5f5a52');
    g.rect(1, 21, 6, 2, '#5f5a52');
    g.rect(1, 0, 6, 1, '#4f4a44');
    g.rect(1, 1, 6, 4, '#f3ecd0', LIT);
    g.rect(2, 5, 4, 1, '#4f4a44');
    g.outline(INK);
    return g;
  }
  function cloud(seed) {
    var g = new Grid(34, 14);
    var bumps = seed ? [[7, 9, 6, 4], [15, 6, 7, 5], [24, 8, 6, 4], [29, 10, 4, 3]] : [[6, 9, 5, 4], [13, 7, 6, 5], [21, 6, 6, 5], [28, 9, 5, 4]];
    bumps.forEach(function (b) { g.oval(b[0], b[1], b[2], b[3], '#ffffff'); });
    g.rect(3, 10, 28, 3, '#ffffff');
    for (var x = 2; x < 32; x++) for (var y = 11; y < 14; y++) if (g.c[y * g.w + x]) g.set(x, y, '#e7eef3');
    g.outline('#c9d7e0');
    return g;
  }

  // ---------- アトラス（1まいに ならべる） ----------
  var cache = null;
  function atlas() {
    if (cache) return cache;
    var list = [
      ['house_r', house('#d9776a', '#a94f45', '#f7efdc')], ['house_b', house('#6f95c9', '#4a6f9f', '#f7efdc')],
      ['house_g', house('#7fae6a', '#55844a', '#f3ead2')], ['house_y', house('#d9a441', '#a87a2a', '#fffaf0')],
      ['shop_r', shop('#d0443a')], ['shop_g', shop('#3f9a5a')], ['shop_b', shop('#4f7fc0')],
      ['onsen', onsen()], ['torii', torii()], ['barn', barn()], ['station', station()],
      ['lamp', lamp()], ['cloud0', cloud(0)], ['cloud1', cloud(1)]
    ];
    Object.keys(ANIM).forEach(function (k) { list.push([k + '0', animal(k, 0)]); list.push([k + '1', animal(k, 1)]); });
    var W = 256, PAD = 2, x = PAD, y = PAD, rowH = 0, cells = {};
    list.forEach(function (it) {
      var g = it[1];
      if (x + g.w + PAD > W) { x = PAD; y += rowH + PAD; rowH = 0; }
      cells[it[0]] = { x: x, y: y, w: g.w, h: g.h, grid: g };
      x += g.w + PAD; rowH = Math.max(rowH, g.h);
    });
    var H = 1;
    while (H < y + rowH + PAD) H *= 2;
    function paint(useGlow) {
      var c = document.createElement('canvas');
      c.width = W; c.height = H;
      var ctx = c.getContext('2d');
      if (useGlow) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
      Object.keys(cells).forEach(function (k) {
        var cl = cells[k], g = cl.grid;
        for (var j = 0; j < g.h; j++) for (var i = 0; i < g.w; i++) {
          var col = useGlow ? g.g[j * g.w + i] : g.c[j * g.w + i];
          if (!col) continue;
          ctx.fillStyle = col;
          ctx.fillRect(cl.x + i, cl.y + j, 1, 1);
        }
      });
      return c;
    }
    cache = { canvas: paint(false), glow: paint(true), cells: cells, W: W, H: H, ANIMALS: Object.keys(ANIM) };
    return cache;
  }

  global.SugoPixel = { atlas: atlas };
})(window);
