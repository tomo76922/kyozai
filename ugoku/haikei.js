// うごく おえかき：はいけい（6しゅるい）
// ・ぜんぶ プログラムで かいた 自分の 絵（外の 画像や、ほかの 作品に にせた ものは つかわない）
// ・back：うごかない ところ（1かい だけ かいて おく）
//   behind／front：えの うしろ／てまえで ゆっくり うごく もの（まいかい かくので 少しだけ。強い 点めつは しない）
// ・ground：あるく・ぴょんぴょん の ときの 足もとの たかさ（上から 0〜1）
// ・move：その はいけいを えらんだ ときに はじめから えらばれる うごき
(function (global) {
  'use strict';

  // いつも 同じ ならびに なる らんすう
  function rng(seed) {
    return function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  }
  function fillDown(g, W, H, stops) {
    var s = g.createLinearGradient(0, 0, 0, H);
    stops.forEach(function (x) { s.addColorStop(x[0], x[1]); });
    g.fillStyle = s;
    g.fillRect(0, 0, W, H);
  }
  // なだらかな おか。pts は 左から 右への たかさ（0〜1）
  function land(g, W, H, color, pts) {
    g.fillStyle = color;
    g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * pts[0]);
    var st = W / (pts.length - 1);
    for (var i = 1; i < pts.length; i++) {
      g.bezierCurveTo(st * (i - 0.5), H * pts[i - 1], st * (i - 0.5), H * pts[i], st * i, H * pts[i]);
    }
    g.lineTo(W, H); g.closePath(); g.fill();
  }
  function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function oval(g, x, y, rx, ry, a) { g.beginPath(); g.ellipse(x, y, rx, ry, a || 0, 0, 7); g.fill(); }
  function poly(g, pts) {
    g.beginPath();
    pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    g.closePath(); g.fill();
  }
  function cloud(g, x, y, s, color) {
    g.fillStyle = color || '#ffffff';
    g.beginPath();
    g.ellipse(x, y, s * 1.5, s * 0.55, 0, 0, 7);
    g.moveTo(x + s * 0.1, y - s * 0.35);
    g.arc(x - s * 0.45, y - s * 0.35, s * 0.55, 0, 7);
    g.moveTo(x + s * 1.05, y - s * 0.4);
    g.arc(x + s * 0.35, y - s * 0.45, s * 0.7, 0, 7);
    g.fill();
  }
  // よこに ゆっくり ながれる くも
  function drift(list, W, clock) {
    return list.map(function (c) {
      var span = W + c[2] * 4;
      return [((c[0] * W + clock * c[3] * W) % span + span) % span - c[2] * 2, c[1], c[2]];
    });
  }

  // ---------- うみ ----------
  function seaBack(g, W, H) {
    var u = Math.min(W, H) / 100, rnd = rng(7), i, x, y;
    var sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#a9e4f2');
    sky.addColorStop(0.35, '#5fc0df');
    sky.addColorStop(0.75, '#2f8fc2');
    sky.addColorStop(1, '#23729f');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // 上から さしこむ ひかり
    for (i = 0; i < 6; i++) {
      x = W * (0.02 + i * 0.19);
      var wide = W * (0.05 + rnd() * 0.05), lean = W * 0.12;
      var ray = g.createLinearGradient(0, 0, 0, H * 0.75);
      ray.addColorStop(0, 'rgba(255,255,255,0.26)');
      ray.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = ray;
      g.beginPath();
      g.moveTo(x, 0); g.lineTo(x + wide, 0);
      g.lineTo(x + wide * 1.9 - lean, H * 0.75); g.lineTo(x - lean, H * 0.75);
      g.closePath(); g.fill();
    }

    // とおくの 岩
    function hill(base, up, color, seed) {
      var r = rng(seed), n = 7, px = 0, py = H * base;
      g.fillStyle = color;
      g.beginPath(); g.moveTo(0, H); g.lineTo(0, py);
      for (var k = 1; k <= n; k++) {
        var nx = W * k / n, ny = H * (base - up * r());
        g.bezierCurveTo(px + W / n / 2, py, nx - W / n / 2, ny, nx, ny);
        px = nx; py = ny;
      }
      g.lineTo(W, H); g.closePath(); g.fill();
    }
    hill(0.80, 0.20, '#2c82ae', 3);
    hill(0.86, 0.12, '#27759c', 11);

    // すな
    var sand = g.createLinearGradient(0, H * 0.84, 0, H);
    sand.addColorStop(0, '#f3dfae');
    sand.addColorStop(1, '#dcbd80');
    g.fillStyle = sand;
    g.beginPath();
    g.moveTo(0, H * 0.90);
    g.bezierCurveTo(W * 0.2, H * 0.84, W * 0.36, H * 0.92, W * 0.55, H * 0.89);
    g.bezierCurveTo(W * 0.74, H * 0.86, W * 0.86, H * 0.91, W, H * 0.87);
    g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    g.fillStyle = 'rgba(166,128,70,0.35)';
    for (i = 0; i < 70; i++) {
      x = rnd() * W; y = H * (0.925 + rnd() * 0.07);
      g.beginPath(); g.ellipse(x, y, u * 0.35, u * 0.2, 0, 0, 7); g.fill();
    }

    // 岩
    function rock(cx, by, rx, ry) {
      g.fillStyle = '#6f8794';
      g.beginPath(); g.moveTo(cx - rx, by);
      g.bezierCurveTo(cx - rx, by - ry * 1.1, cx - rx * 0.2, by - ry * 1.3, cx + rx * 0.2, by - ry);
      g.bezierCurveTo(cx + rx * 0.8, by - ry * 0.9, cx + rx, by - ry * 0.4, cx + rx, by);
      g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.2)';
      g.beginPath(); g.ellipse(cx - rx * 0.35, by - ry * 0.75, rx * 0.3, ry * 0.14, -0.4, 0, 7); g.fill();
    }
    rock(W * 0.86, H * 0.925, u * 13, u * 13);
    rock(W * 0.96, H * 0.94, u * 10, u * 8);
    rock(W * 0.10, H * 0.94, u * 9, u * 7);

    // さんご
    function coral(cx, by, size, color) {
      g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
      (function arm(ax, ay, ang, len, wd, depth) {
        var ex = ax + Math.cos(ang) * len, ey = ay + Math.sin(ang) * len;
        g.lineWidth = wd;
        g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke();
        if (depth) {
          arm(ex, ey, ang - 0.45, len * 0.75, wd * 0.8, depth - 1);
          arm(ex, ey, ang + 0.5, len * 0.7, wd * 0.8, depth - 1);
        }
      })(cx, by, -Math.PI / 2, size, size * 0.42, 3);
    }
    coral(W * 0.76, H * 0.94, u * 5, '#ef8f86');
    coral(W * 0.20, H * 0.95, u * 4, '#f2b04e');

    // ひとで
    g.save();
    g.translate(W * 0.60, H * 0.955); g.rotate(0.3);
    g.fillStyle = '#f0a052'; g.strokeStyle = '#f0a052'; g.lineJoin = 'round'; g.lineWidth = u * 1.2;
    g.beginPath();
    for (i = 0; i < 10; i++) {
      var rr = i % 2 ? u * 1.3 : u * 3.2, an = -Math.PI / 2 + i * Math.PI / 5;
      g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr * 0.8);
    }
    g.closePath(); g.fill(); g.stroke();
    g.restore();
  }
  function bubble(g, x, y, r) {
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
  }

  // ---------- そら ----------
  function skyBack(g, W, H) {
    var u = Math.min(W, H) / 100, i;
    fillDown(g, W, H, [[0, '#6fb9ec'], [0.6, '#b5def7'], [1, '#e6f5fb']]);
    // おひさま
    var sx = W * 0.86, sy = H * 0.17;
    g.fillStyle = 'rgba(255,236,150,0.35)'; dot(g, sx, sy, u * 15);
    g.fillStyle = '#ffd95c'; dot(g, sx, sy, u * 9.5);
    // にじ
    var cs = ['#f08a80', '#f6b56a', '#f6de78', '#9ed48c', '#86bfe8', '#b39bdc'];
    g.lineWidth = u * 2.1;
    g.globalAlpha = 0.55;
    for (i = 0; i < 6; i++) {
      g.strokeStyle = cs[i];
      g.beginPath(); g.arc(W * 0.3, H * 0.95, Math.min(W * 0.34, H * 0.62) - i * u * 2.1, Math.PI, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;
    land(g, W, H, '#a5d6a0', [0.84, 0.78, 0.86, 0.80, 0.87, 0.79]);
    land(g, W, H, '#84c37e', [0.90, 0.92, 0.86, 0.91, 0.86, 0.90]);
    // とおくの 家と 木
    function house(x, y, s, wall, roof) {
      g.fillStyle = wall; g.fillRect(x - s, y - s * 1.2, s * 2, s * 1.2);
      g.fillStyle = roof; poly(g, [[x - s * 1.3, y - s * 1.2], [x, y - s * 2.2], [x + s * 1.3, y - s * 1.2]]);
      g.fillStyle = '#8a6a4c'; g.fillRect(x - s * 0.25, y - s * 0.7, s * 0.5, s * 0.7);
    }
    house(W * 0.62, H * 0.90, u * 3, '#fff4dd', '#e08a70');
    house(W * 0.68, H * 0.90, u * 2.4, '#fdf0f0', '#7fa8d0');
    [0.1, 0.14, 0.4, 0.76, 0.93].forEach(function (x, k) {
      g.fillStyle = k % 2 ? '#5da562' : '#4d9657';
      dot(g, W * x, H * (k % 2 ? 0.885 : 0.9), u * 3);
    });
  }

  // ---------- もり ----------
  function forestBack(g, W, H) {
    var u = Math.min(W, H) / 100, rnd = rng(5), i, x;
    fillDown(g, W, H, [[0, '#c9ebe2'], [0.6, '#e4f4d6'], [1, '#e4f4d6']]);
    function tree(x, base, h, leaf, trunk) {
      g.fillStyle = trunk; g.fillRect(x - h * 0.045, base - h * 0.5, h * 0.09, h * 0.5);
      g.fillStyle = leaf;
      dot(g, x, base - h * 0.78, h * 0.21); dot(g, x - h * 0.15, base - h * 0.6, h * 0.18); dot(g, x + h * 0.15, base - h * 0.6, h * 0.18);
    }
    for (i = 0; i < 12; i++) tree(W * (i + rnd() * 0.6) / 11.5, H * 0.72, H * (0.42 + rnd() * 0.14), '#b4d9ae', '#bccfa6');
    land(g, W, H, '#9fcf8f', [0.68, 0.66, 0.70, 0.67, 0.69]);
    [0.04, 0.2, 0.36, 0.61, 0.79, 0.95].forEach(function (x, k) {
      tree(W * x, H * 0.78, H * (0.56 + rnd() * 0.12), k % 2 ? '#6fb36c' : '#5ca364', '#9a7450');
    });
    land(g, W, H, '#7dbb6e', [0.77, 0.75, 0.78, 0.76, 0.77]);
    // みち
    g.fillStyle = '#e6d2a4';
    g.beginPath(); g.moveTo(0, H * 0.84);
    g.bezierCurveTo(W * 0.3, H * 0.80, W * 0.6, H * 0.86, W, H * 0.82);
    g.lineTo(W, H * 0.96); g.bezierCurveTo(W * 0.6, H, W * 0.3, H * 0.94, 0, H * 0.98);
    g.closePath(); g.fill();
    // きのこ・はな
    function mushroom(x, y, s) {
      g.fillStyle = '#fff4e2'; g.fillRect(x - s * 0.3, y - s, s * 0.6, s);
      g.fillStyle = '#e5786a'; g.beginPath(); g.arc(x, y - s * 0.9, s, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = '#fff4e2'; dot(g, x - s * 0.4, y - s * 1.3, s * 0.17); dot(g, x + s * 0.35, y - s * 1.35, s * 0.2);
    }
    mushroom(W * 0.13, H * 0.81, u * 2.6); mushroom(W * 0.165, H * 0.815, u * 1.8); mushroom(W * 0.88, H * 0.80, u * 2.4);
    for (i = 0; i < 16; i++) {
      x = W * rnd(); var y = H * (i % 2 ? 0.775 + rnd() * 0.02 : 0.985);
      g.fillStyle = ['#ffffff', '#f9c9d6', '#ffe58a'][i % 3];
      for (var k = 0; k < 5; k++) dot(g, x + Math.cos(k * 1.257) * u * 0.7, y + Math.sin(k * 1.257) * u * 0.7, u * 0.5);
      g.fillStyle = '#f0b03c'; dot(g, x, y, u * 0.45);
    }
  }

  // ---------- うちゅう ----------
  function spaceBack(g, W, H) {
    var u = Math.min(W, H) / 100, rnd = rng(9), i;
    fillDown(g, W, H, [[0, '#1c2450'], [0.6, '#2f3a78'], [1, '#4a4a8c']]);
    for (i = 0; i < 110; i++) {
      g.fillStyle = i % 7 ? 'rgba(255,255,255,0.75)' : '#ffe9a8';
      dot(g, rnd() * W, rnd() * H * 0.86, u * (0.12 + rnd() * 0.25));
    }
    // あまのがわ
    g.save(); g.translate(W * 0.5, H * 0.4); g.rotate(-0.35);
    g.fillStyle = 'rgba(190,190,255,0.09)'; oval(g, 0, 0, W * 0.6, H * 0.12); oval(g, 0, 0, W * 0.5, H * 0.07);
    g.restore();
    // わの ある ほし
    var px = W * 0.80, py = H * 0.24, r = u * 10;
    g.strokeStyle = '#e9d3a0'; g.lineWidth = u * 1.6;
    g.fillStyle = '#e8a878'; dot(g, px, py, r);
    g.fillStyle = 'rgba(255,240,215,0.35)'; oval(g, px, py - r * 0.35, r * 0.88, r * 0.13); oval(g, px, py + r * 0.3, r * 0.9, r * 0.12);
    g.beginPath(); g.ellipse(px, py, r * 1.8, r * 0.45, -0.25, -0.25, Math.PI + 0.25); g.stroke();
    // あおい ほし・ピンクの ほし
    g.fillStyle = '#6cb3e0'; dot(g, W * 0.15, H * 0.22, u * 7.5);
    g.fillStyle = '#8fd0a0'; oval(g, W * 0.15 - u * 2, H * 0.22 - u * 1.5, u * 3, u * 2, 0.5); oval(g, W * 0.15 + u * 3, H * 0.22 + u * 2.5, u * 2.2, u * 1.6, -0.4);
    g.fillStyle = '#e59ac0'; dot(g, W * 0.48, H * 0.12, u * 3.6);
    // つきの じめん
    land(g, W, H, '#8e90b8', [0.86, 0.83, 0.87, 0.82, 0.86]);
    land(g, W, H, '#c5c6dc', [0.89, 0.87, 0.90, 0.88, 0.87]);
    g.fillStyle = '#aaacc8';
    [[0.1, 0.95, 6], [0.3, 0.925, 3.5], [0.47, 0.97, 7], [0.7, 0.93, 4.5], [0.9, 0.96, 6.5]].forEach(function (c) { oval(g, W * c[0], H * c[1], u * c[2], u * c[2] * 0.3); });
  }

  // ---------- まち ----------
  function townBack(g, W, H) {
    var u = Math.min(W, H) / 100, rnd = rng(13), i, x;
    fillDown(g, W, H, [[0, '#9ed4ef'], [0.75, '#e2f3f7'], [1, '#e2f3f7']]);
    // とおくの ビル
    x = 0;
    while (x < W) {
      var fw = W * (0.05 + rnd() * 0.05), fh = H * (0.22 + rnd() * 0.24);
      g.fillStyle = 'rgba(140,175,200,0.45)'; g.fillRect(x, H * 0.76 - fh, fw, fh);
      x += fw * 1.05;
    }
    var walls = ['#f6d9a8', '#f2b8a4', '#bfd9c0', '#c5cfe8', '#f3e3b3', '#e4c3d6'];
    var shops = ['#e07b68', '#5f9bc6', '#69ab74', '#e0a23e', '#a985c4', '#d9789c'];
    for (i = 0; i < 6; i++) {
      var bw = W / 6, bx = i * bw + bw * 0.05, w = bw * 0.9, bh = H * [0.40, 0.29, 0.46, 0.33, 0.42, 0.30][i], by = H * 0.80;
      g.fillStyle = walls[i]; g.fillRect(bx, by - bh, w, bh);
      if (i % 2) { g.fillStyle = shops[i]; poly(g, [[bx - w * 0.05, by - bh], [bx + w / 2, by - bh - H * 0.09], [bx + w * 1.05, by - bh]]); }
      else { g.fillStyle = 'rgba(80,70,60,0.35)'; g.fillRect(bx - w * 0.02, by - bh - u * 1.5, w * 1.04, u * 1.8); }
      // まど
      for (var r = 0; by - bh + H * 0.03 + r * H * 0.085 < by - H * 0.19; r++) for (var c = 0; c < 3; c++) {
        g.fillStyle = '#fdf9e6'; g.fillRect(bx + w * (0.12 + c * 0.28), by - bh + H * 0.035 + r * H * 0.085, w * 0.2, H * 0.05);
        g.fillStyle = 'rgba(110,170,205,0.55)'; g.fillRect(bx + w * (0.14 + c * 0.28), by - bh + H * 0.04 + r * H * 0.085, w * 0.16, H * 0.04);
      }
      // おみせの ひさし・ドア
      g.fillStyle = 'rgba(110,170,205,0.6)'; g.fillRect(bx + w * 0.1, by - H * 0.085, w * 0.42, H * 0.06);
      g.fillStyle = '#8a6a4c'; g.fillRect(bx + w * 0.62, by - H * 0.1, w * 0.24, H * 0.1);
      for (c = 0; c < 6; c++) {
        g.fillStyle = c % 2 ? '#fffdf5' : shops[i];
        g.fillRect(bx + w * c / 6, by - H * 0.145, w / 6 + 0.5, H * 0.03);
        g.beginPath(); g.arc(bx + w * (c + 0.5) / 6, by - H * 0.115, w / 12, 0, Math.PI); g.fill();
      }
    }
    // ほどう・どうろ
    g.fillStyle = '#d9d4c8'; g.fillRect(0, H * 0.80, W, H * 0.06);
    g.fillStyle = '#bdb7a9'; g.fillRect(0, H * 0.855, W, H * 0.012);
    g.fillStyle = '#8d929c'; g.fillRect(0, H * 0.867, W, H);
    g.fillStyle = '#f4f1e6';
    for (i = 0; i < 9; i++) g.fillRect(W * (i + 0.2) / 9, H * 0.985, W * 0.06, H * 0.01);
    // なみき
    [0.17, 0.5, 0.835].forEach(function (x) {
      g.fillStyle = '#93714f'; g.fillRect(W * x - u * 0.7, H * 0.72, u * 1.4, H * 0.10);
      g.fillStyle = '#6db06c'; dot(g, W * x, H * 0.69, u * 5); dot(g, W * x - u * 3, H * 0.72, u * 3.6); dot(g, W * x + u * 3, H * 0.72, u * 3.6);
    });
  }

  // ---------- ゆきの くに ----------
  function snowBack(g, W, H) {
    var u = Math.min(W, H) / 100, rnd = rng(17), i;
    fillDown(g, W, H, [[0, '#8fb6dc'], [0.7, '#d5e6f4'], [1, '#d5e6f4']]);
    // 山
    function mount(x, top, half, base) {
      g.fillStyle = '#9db7d3'; poly(g, [[x - half, base], [x, top], [x + half, base]]);
      var k = 0.36, y = top + (base - top) * k, hw = half * k;
      g.fillStyle = '#ffffff';
      poly(g, [[x, top], [x + hw, y], [x + hw * 0.45, y - u * 2], [x + hw * 0.1, y + u * 2.5], [x - hw * 0.4, y - u * 1.5], [x - hw, y]]);
    }
    mount(W * 0.2, H * 0.26, W * 0.24, H * 0.76); mount(W * 0.74, H * 0.22, W * 0.28, H * 0.76); mount(W * 0.47, H * 0.38, W * 0.2, H * 0.76);
    land(g, W, H, '#e3eef7', [0.70, 0.66, 0.71, 0.67, 0.70]);
    function fir(x, base, h) {
      g.fillStyle = '#8c6c52'; g.fillRect(x - h * 0.05, base - h * 0.15, h * 0.1, h * 0.15);
      for (var k = 0; k < 3; k++) {
        var y = base - h * (0.12 + k * 0.26), w = h * (0.32 - k * 0.075);
        g.fillStyle = '#5b9480'; poly(g, [[x - w, y], [x, y - h * 0.4], [x + w, y]]);
        g.fillStyle = '#ffffff'; poly(g, [[x - w * 0.42, y - h * 0.232], [x, y - h * 0.4], [x + w * 0.42, y - h * 0.232], [x, y - h * 0.2]]);
      }
    }
    [0.05, 0.14, 0.34, 0.6, 0.9, 0.97].forEach(function (x) { fir(W * x, H * (0.75 + rnd() * 0.03), H * (0.26 + rnd() * 0.1)); });
    land(g, W, H, '#f7fbfe', [0.78, 0.76, 0.79, 0.75, 0.78]);
    // かまくら
    var kx = W * 0.77, ky = H * 0.835, kr = u * 12;
    g.fillStyle = '#e1ecf6'; g.beginPath(); g.arc(kx, ky, kr, Math.PI, 0); g.closePath(); g.fill();
    g.fillStyle = '#7f98b8'; g.beginPath(); g.arc(kx - kr * 0.1, ky, kr * 0.42, Math.PI, 0); g.closePath(); g.fill();
    // ゆきだるま
    var sx = W * 0.22, sy = H * 0.835;
    g.strokeStyle = '#c3d5e6'; g.lineWidth = u * 0.4;
    [[sy - u * 5, 5.6], [sy - u * 13, 4.2]].forEach(function (b) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx, b[0], u * b[1], 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = '#4a4a52'; dot(g, sx - u * 1.5, sy - u * 13.8, u * 0.55); dot(g, sx + u * 1.5, sy - u * 13.8, u * 0.55);
    g.fillStyle = '#ee9a4e'; poly(g, [[sx, sy - u * 13], [sx + u * 3.2, sy - u * 12.2], [sx, sy - u * 12]]);
    g.fillStyle = '#d96a64'; g.fillRect(sx - u * 3.6, sy - u * 10.2, u * 7.2, u * 1.6); g.fillRect(sx + u * 1.4, sy - u * 9.5, u * 1.7, u * 4.5);
    g.fillStyle = 'rgba(170,195,220,0.35)';
    for (i = 0; i < 26; i++) oval(g, rnd() * W, H * (0.86 + rnd() * 0.13), u * (0.8 + rnd() * 1.6), u * 0.35);
  }

  // ---------- 一覧 ----------
  var LIST = [
    {
      id: 'umi', name: 'うみ', move: 'oyogu', ground: 0.93, back: seaBack,
      setup: function (W, H, u) {
        var rnd = rng(21), b = [], i;
        for (i = 0; i < 14; i++) b.push({ x: rnd() * W, y: rnd() * H, r: u * (0.5 + rnd() * 1.3), v: H * (0.03 + rnd() * 0.03), p: rnd() * 6 });
        return {
          b: b,
          w: [0.03, 0.065, 0.29, 0.325, 0.67, 0.70, 0.925].map(function (x, k) {
            return { x: W * x, y: H * 0.955, h: u * (16 + rnd() * 14), w: u * 2.2, p: k * 1.3, c: k % 2 ? '#3f9a68' : '#2f8558' };
          })
        };
      },
      behind: function (g, s, W, H, clock) {
        g.lineCap = 'round';
        s.w.forEach(function (w) {
          var sway = Math.sin(clock * 0.7 + w.p) * w.h * 0.16;
          g.strokeStyle = w.c; g.lineWidth = w.w;
          g.beginPath(); g.moveTo(w.x, w.y);
          g.bezierCurveTo(w.x - w.h * 0.18, w.y - w.h * 0.35, w.x + w.h * 0.2 + sway * 0.4, w.y - w.h * 0.65, w.x + sway, w.y - w.h);
          g.stroke();
        });
      },
      front: function (g, s, W, H, clock) {
        g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.fillStyle = 'rgba(255,255,255,0.18)';
        s.b.forEach(function (b) {
          var span = H + b.r * 4, y = ((b.y - b.v * clock) % span + span) % span - b.r * 2;
          bubble(g, b.x + Math.sin(clock * 0.8 + b.p) * b.r * 2, y, b.r);
        });
      }
    },
    {
      id: 'sora', name: 'そら', move: 'tobu', ground: 0.95, back: skyBack,
      setup: function (W, H, u) { return [[0.1, H * 0.16, u * 8, 0.006], [0.5, H * 0.28, u * 6, 0.009], [0.8, H * 0.47, u * 9, 0.005], [0.3, H * 0.6, u * 7, 0.008]]; },
      behind: function (g, s, W, H, clock) { drift(s, W, clock).forEach(function (c) { cloud(g, c[0], c[1], c[2], 'rgba(255,255,255,0.92)'); }); }
    },
    {
      id: 'mori', name: 'もり', move: 'aruku', ground: 0.93, back: forestBack,
      setup: function (W, H, u) {
        var rnd = rng(31), l = [];
        for (var i = 0; i < 9; i++) l.push({ x: rnd() * W, y: rnd() * H, r: u * (1 + rnd() * 0.6), v: H * (0.03 + rnd() * 0.02), p: rnd() * 6, c: ['#8cc46a', '#e2b84e', '#74b06a'][i % 3] });
        return l;
      },
      front: function (g, s, W, H, clock) {
        s.forEach(function (l) {
          g.fillStyle = l.c;
          var a = clock * 0.8 + l.p;
          oval(g, l.x + Math.sin(a) * l.r * 5, (l.y + l.v * clock) % (H * 1.06) - H * 0.03, l.r * 1.3, l.r * 0.6, Math.sin(a) * 0.9);
        });
      }
    },
    {
      id: 'uchu', name: 'うちゅう', move: 'yura', ground: 0.95, back: spaceBack,
      setup: function (W, H, u) {
        var rnd = rng(41), l = [];
        for (var i = 0; i < 12; i++) l.push({ x: rnd() * W, y: rnd() * H * 0.8, r: u * (0.9 + rnd() * 0.8), p: rnd() * 6 });
        return l;
      },
      // ほしは 大きさが ゆっくり かわるだけ（ちかちか させない）
      behind: function (g, s, W, H, clock) {
        g.fillStyle = '#fff2c0';
        s.forEach(function (t) {
          var r = t.r * (1 + 0.18 * Math.sin(clock * 0.6 + t.p));
          g.beginPath();
          for (var k = 0; k < 8; k++) {
            var q = k % 2 ? r * 0.35 : r;
            g.lineTo(t.x + Math.cos(k * Math.PI / 4) * q, t.y + Math.sin(k * Math.PI / 4) * q);
          }
          g.closePath(); g.fill();
        });
      }
    },
    {
      id: 'machi', name: 'まち', move: 'aruku', ground: 0.955, back: townBack,
      setup: function (W, H, u) { return [[0.15, H * 0.1, u * 6, 0.006], [0.6, H * 0.17, u * 5, 0.008], [0.9, H * 0.08, u * 7, 0.005]]; },
      behind: function (g, s, W, H, clock) { drift(s, W, clock).forEach(function (c) { cloud(g, c[0], c[1], c[2], 'rgba(255,255,255,0.85)'); }); }
    },
    {
      id: 'yuki', name: 'ゆきの くに', move: 'pyon', ground: 0.95, back: snowBack,
      setup: function (W, H, u) {
        var rnd = rng(51), l = [];
        for (var i = 0; i < 45; i++) l.push({ x: rnd() * W, y: rnd() * H, r: u * (0.35 + rnd() * 0.6), v: H * (0.035 + rnd() * 0.03), p: rnd() * 6 });
        return l;
      },
      front: function (g, s, W, H, clock) {
        g.fillStyle = 'rgba(255,255,255,0.92)';
        g.beginPath();
        s.forEach(function (f) {
          var x = f.x + Math.sin(clock * 0.5 + f.p) * f.r * 6, y = (f.y + f.v * clock) % (H * 1.04) - H * 0.02;
          g.moveTo(x + f.r, y); g.arc(x, y, f.r, 0, 7);
        });
        g.fill();
      }
    }
  ];

  global.UgokuHaikei = {
    list: LIST,
    get: function (id) { return LIST.filter(function (b) { return b.id === id; })[0] || LIST[0]; }
  };
})(window);
