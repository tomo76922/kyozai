// うごく おえかき：はいけい「うみ」と およぐ うごき
// ・はいけいは ぜんぶ プログラムで かいた 自分の 絵（外の 画像は つかわない）
// ・うごかない ところは 1かい だけ かいて おき、まいかい かくのは 絵・あわ・かいそうだけ（iPad で なめらかに うごくように）
(function (global) {
  'use strict';

  // いつも 同じ ならびに なる らんすう
  function rng(seed) {
    return function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  }

  // ---------- うごかない はいけい ----------
  function drawBack(g, W, H) {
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

  // ---------- うごく うみ ----------
  var SPEED = {
    slow: { cross: 24, wave: 3.0, turn: 1.8 },      // cross：はしから はしまで（びょう）、wave：波 1つ、turn：むきを かえる
    normal: { cross: 13, wave: 1.9, turn: 1.2 }
  };

  function create(back, front) {
    var g = front.getContext('2d');
    var W = 0, H = 0, dpr = 1, raf = 0, last = 0, speed = SPEED.slow;
    var pic = null, art = null;      // pic：切りぬいた 絵、art：画面の 大きさに あわせた もの
    var s = null, bubbles = [], weeds = [], clock = 0;

    function resize() {
      var r = front.parentNode.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return;
      W = r.width; H = r.height;
      dpr = Math.min(global.devicePixelRatio || 1, 1.5);
      [back, front].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
      var bg = back.getContext('2d');
      bg.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBack(bg, W, H);
      var rnd = rng(21), i, u = Math.min(W, H) / 100;
      bubbles = [];
      for (i = 0; i < 14; i++) bubbles.push({ x: rnd() * W, y: rnd() * H, r: u * (0.5 + rnd() * 1.3), v: H * (0.03 + rnd() * 0.03), p: rnd() * 6 });
      weeds = [];
      [0.03, 0.065, 0.29, 0.325, 0.67, 0.70, 0.925].forEach(function (x, k) {
        weeds.push({ x: W * x, y: H * 0.955, h: u * (16 + rnd() * 14), w: u * 2.2, p: k * 1.3, c: k % 2 ? '#3f9a68' : '#2f8558' });
      });
      fit();
    }

    // 絵を 画面の 大きさに あわせて おく（まいかい ちぢめなくて すむように）
    function fit() {
      if (!pic || !W) return;
      var k = Math.min(W * 0.42 / pic.width, H * 0.46 / pic.height);
      var old = s && s.W ? { x: s.x / s.W } : null;
      if (!art) art = document.createElement('canvas');
      art.width = Math.max(1, Math.round(pic.width * k * dpr));
      art.height = Math.max(1, Math.round(pic.height * k * dpr));
      var ag = art.getContext('2d');
      ag.imageSmoothingQuality = 'high';
      ag.drawImage(pic, 0, 0, art.width, art.height);
      if (!s) s = { x: W * 0.5, to: -1, face: -1 };
      if (old) s.x = old.x * W;
      s.W = W; s.w = pic.width * k; s.h = pic.height * k;
    }

    function step(dt) {
      clock += dt;
      bubbles.forEach(function (b) {
        b.y -= b.v * dt;
        if (b.y < -b.r * 2) b.y = H + b.r * 2;
      });
      if (!s) return;
      var edge = s.w / 2 + W * 0.02;
      if (s.x < edge) s.to = 1;
      if (s.x > W - edge) s.to = -1;
      // むきは 紙を うらがえす ように ゆっくり かえる（face：-1 は 左むき）
      var df = 2 * dt / speed.turn;
      s.face += Math.max(-df, Math.min(df, s.to - s.face));
      s.x += s.face * W / speed.cross * dt;
      s.x = Math.max(s.w / 2, Math.min(W - s.w / 2, s.x));
    }

    // 絵を たての ほそい おびに わけ、少しずつ ずらして 波うたせる。しっぽの ほうほど 大きく ゆれる
    function drawPic() {
      var t = clock / speed.wave * Math.PI * 2;
      var y = H * 0.46 + Math.sin(clock * 0.45) * H * 0.07 + Math.sin(t) * s.h * 0.015;
      var n = Math.min(56, Math.max(12, Math.round(s.w / 7)));
      var aw = art.width, ah = art.height, amp = Math.min(s.h, s.w) * 0.06;
      var turn = Math.sin(s.face * Math.PI / 2);
      g.save();
      g.translate(s.x, y);
      g.rotate(Math.sin(t - 0.6) * 0.025);
      g.scale(-turn, 1);             // 絵は 左むきに かかれて いると みる
      for (var i = 0; i < n; i++) {
        var a = Math.floor(aw * i / n), b = Math.floor(aw * (i + 1) / n), f = (i + 0.5) / n;
        var sw = Math.min(aw - a, b - a + 1);       // つぎの おびと 1つ かさねて、すきまを ふさぐ
        var off = Math.sin(t - f * 4.2) * amp * (0.25 + 0.75 * f);
        g.drawImage(art, a, 0, sw, ah, a / dpr - s.w / 2, off - s.h / 2, sw / dpr, s.h);
      }
      g.restore();
    }

    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, front.width, front.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.lineCap = 'round';
      weeds.forEach(function (w) {
        var sway = Math.sin(clock * 0.7 + w.p) * w.h * 0.16;
        g.strokeStyle = w.c; g.lineWidth = w.w;
        g.beginPath(); g.moveTo(w.x, w.y);
        g.bezierCurveTo(w.x - w.h * 0.18, w.y - w.h * 0.35, w.x + w.h * 0.2 + sway * 0.4, w.y - w.h * 0.65, w.x + sway, w.y - w.h);
        g.stroke();
      });
      if (art && s) drawPic();
      g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.fillStyle = 'rgba(255,255,255,0.18)';
      bubbles.forEach(function (b) {
        g.beginPath(); g.arc(b.x + Math.sin(clock * 0.8 + b.p) * b.r * 2, b.y, b.r, 0, 7); g.fill(); g.stroke();
      });
    }

    function tick(now) {
      raf = requestAnimationFrame(tick);
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      step(dt);
      draw();
    }

    return {
      setPic: function (c) { pic = c; s = null; fit(); },
      setSpeed: function (id) { speed = SPEED[id] || SPEED.slow; },
      resize: resize,
      start: function () { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } },
      stop: function () { cancelAnimationFrame(raf); raf = 0; },
      // いま 見えて いる 画面を 1まいの 絵に する（「がぞうに する」）
      snapshot: function () {
        var c = document.createElement('canvas');
        c.width = back.width; c.height = back.height;
        var cg = c.getContext('2d');
        cg.drawImage(back, 0, 0);
        cg.drawImage(front, 0, 0);
        return c;
      },
      // 絵を のこさず けす
      clear: function () {
        pic = null; s = null;
        if (art) { art.width = art.height = 0; art = null; }
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, front.width, front.height);
      }
    };
  }

  global.UgokuUmi = { create: create };
})(window);
