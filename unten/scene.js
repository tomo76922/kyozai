// うんてんし：横から 見た 画面を かく（canvas）
// ・右へ 走る のりものを、カメラが おいかける。景色は すっきり 少なめ（たんぼ・まち・川・もり・やまあい）
// ・絵は すべて この教材の 中で かく（外の 画像は つかわない）
//
// つかいかた：var sc = UntenScene.create(canvas)／sc.resize()／sc.draw(st)
//   st = { p: 先頭の 位置(m), stations: [{ x, n, k }], themeAt: function (x) {…}, line: { tram, shin, mtn, electric },
//          img: 電車の 絵（Image）, stopX: とまる 位置(m) または null, mark: ブレーキの めじるし(m) または null,
//          limits: [{ x0, x1, v }], showFront: true/false, t: 秒 }
(function (global) {
  'use strict';

  var INK = '#3d3a35';
  var FONT = '"Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","Meiryo",system-ui,sans-serif';

  function hash(k) { var s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }

  function create(cv) {
    var c = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var L = {};   // ならべかたの 数字

    function resize() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(2, global.devicePixelRatio || 1);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      L.pxm = Math.max(3.6, W / 200);                 // 1m が 何px か
      L.frontX = W * 0.56;                            // 先頭の 位置（画面の よこ）
      L.trainW = Math.max(190, Math.min(380, W * 0.28));
      L.trainH = L.trainW / 2;
      L.railY = Math.round(H * 0.64);
      L.horizon = Math.round(H * 0.44);
      L.midBase = Math.round(H * 0.5);
    }

    function sx(x, p) { return L.frontX + (x - p) * L.pxm; }

    // ---------- そら・やま ----------
    function sky(st) {
      var g = c.createLinearGradient(0, 0, 0, L.horizon);
      g.addColorStop(0, '#a9d8f0'); g.addColorStop(1, '#e9f5f3');
      c.fillStyle = g; c.fillRect(0, 0, W, L.horizon + 2);
      // くも（ゆっくり）
      c.fillStyle = 'rgba(255,255,255,0.9)';
      var off = st.p * L.pxm * 0.03 + st.t * 4;
      for (var k = -1; k < 5; k++) {
        var base = Math.floor(off / (W * 0.45));
        var i = base + k, x = i * W * 0.45 - off + hash(i) * W * 0.2, y = L.horizon * (0.15 + hash(i + 7) * 0.35), s = 0.6 + hash(i + 3) * 0.6;
        c.beginPath();
        c.ellipse(x, y, 46 * s, 16 * s, 0, 0, Math.PI * 2);
        c.ellipse(x + 30 * s, y - 10 * s, 30 * s, 18 * s, 0, 0, Math.PI * 2);
        c.ellipse(x - 26 * s, y - 4 * s, 26 * s, 13 * s, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    function ridge(u, hi, seed) {
      return (Math.sin(u * 0.004 + seed) * 0.5 + Math.sin(u * 0.011 + seed * 2) * 0.3 + Math.sin(u * 0.023 + seed * 3) * 0.2) * hi;
    }
    function mountains(st) {
      var high = st.line && st.line.mtn === 'high';
      var layers = [
        { f: 0.04, hi: high ? 70 : 26, base: high ? 70 : 34, col: '#c9d9e3', seed: 1 },
        { f: 0.09, hi: high ? 48 : 16, base: high ? 40 : 16, col: '#b7cdbf', seed: 4 }
      ];
      var sc = Math.min(1.4, H / 520);
      layers.forEach(function (ly) {
        var off = st.p * L.pxm * ly.f;
        c.beginPath(); c.moveTo(0, L.horizon + 2);
        for (var x = 0; x <= W + 8; x += 8) c.lineTo(x, L.horizon - (ly.base + ridge(x + off, ly.hi, ly.seed)) * sc);
        c.lineTo(W, L.horizon + 2); c.closePath();
        c.fillStyle = ly.col; c.fill();
      });
    }

    // ---------- とおくの まち・もり（ゆっくり うごく） ----------
    function midLayer(st) {
      var f = 0.4, step = 70, off = st.p * L.pxm * f;
      c.fillStyle = '#cfe6b4';
      c.fillRect(0, L.horizon, W, H - L.horizon);
      var k0 = Math.floor(off / step) - 2, k1 = k0 + Math.ceil(W / step) + 4;
      for (var k = k0; k <= k1; k++) {
        var x = k * step - off + hash(k) * 30;
        var wx = st.p + (x - L.frontX) / L.pxm;   // その あたりの けしき
        var th = st.themeAt(wx);
        var r = hash(k + 13), base = L.midBase;
        if (th === 'machi') {
          if (r < 0.75) house(x, base, 0.8 + hash(k + 5) * 0.5, k);
          else building(x, base, k);
        } else if (th === 'mori' || th === 'yama') {
          tree(x, base, 0.9 + r * 0.6, '#7fb07a');
          if (r > 0.4) tree(x + 22, base + 2, 0.7 + r * 0.4, '#8fbe84');
          if (th === 'yama') hill(x, base, k);
        } else if (th === 'ta') {
          if (r < 0.18) house(x, base, 0.7, k);
          else if (r < 0.45) tree(x, base, 0.7 + r * 0.5, '#8fbe84');
        }
      }
    }
    function house(x, base, s, k) {
      var w = 34 * s, h = 22 * s;
      var cols = ['#f4ead7', '#e8eef2', '#f6e3d3', '#eaf0e0'];
      var roofs = ['#b65a46', '#5d6f8a', '#7a6a5a', '#4f7f6a'];
      c.fillStyle = cols[k & 3]; c.strokeStyle = 'rgba(61,58,53,0.45)'; c.lineWidth = 1.5;
      c.fillRect(x, base - h, w, h); c.strokeRect(x, base - h, w, h);
      c.beginPath(); c.moveTo(x - 4, base - h); c.lineTo(x + w / 2, base - h - 14 * s); c.lineTo(x + w + 4, base - h); c.closePath();
      c.fillStyle = roofs[(k >> 2) & 3]; c.fill(); c.stroke();
      c.fillStyle = '#cfe7f2'; c.fillRect(x + w * 0.2, base - h * 0.7, w * 0.22, h * 0.32); c.fillRect(x + w * 0.58, base - h * 0.7, w * 0.22, h * 0.32);
    }
    function building(x, base, k) {
      var w = 30 + hash(k + 2) * 16, h = 40 + hash(k + 9) * 34;
      c.fillStyle = ['#e3e6ea', '#ece4d8', '#dfe8e4'][k % 3]; c.strokeStyle = 'rgba(61,58,53,0.45)'; c.lineWidth = 1.5;
      c.fillRect(x, base - h, w, h); c.strokeRect(x, base - h, w, h);
      c.fillStyle = '#c4dbe8';
      for (var yy = base - h + 6; yy < base - 8; yy += 10) for (var xx = x + 5; xx < x + w - 6; xx += 9) c.fillRect(xx, yy, 5, 5);
    }
    function tree(x, base, s, col) {
      c.fillStyle = '#8a6a4f'; c.fillRect(x - 2 * s, base - 10 * s, 4 * s, 10 * s);
      c.fillStyle = col; c.beginPath(); c.arc(x, base - 18 * s, 12 * s, 0, Math.PI * 2); c.fill();
    }
    function hill(x, base, k) {
      c.fillStyle = '#9cc58e';
      c.beginPath(); c.ellipse(x + 10, base + 2, 60 + hash(k) * 30, 26 + hash(k + 1) * 20, 0, Math.PI, 0); c.fill();
    }

    // ---------- 線路の まわり（いっしょに うごく） ----------
    function riverSpans(st, x0, x1) {
      // 川（kawa）の ところ：その かたまりの まんなかに 川
      var out = [];
      (st.kawa || []).forEach(function (r) { if (r.x1 > x0 && r.x0 < x1) out.push(r); });
      return out;
    }
    function nearGround(st) {
      var p = st.p, x0 = p - L.frontX / L.pxm, x1 = p + (W - L.frontX) / L.pxm;
      var top = L.midBase, bot = H;
      // たんぼ・まちの じめん（10m ごとに かえる）
      var step = 10;
      for (var x = Math.floor(x0 / step) * step; x < x1; x += step) {
        var th = st.themeAt(x + step / 2);
        var a = sx(x, p), b = sx(x + step, p) + 1;
        if (th === 'ta') {
          c.fillStyle = '#a9d48a'; c.fillRect(a, top + 6, b - a, L.railY - top - 10);
          c.fillRect(a, L.railY + 22, b - a, bot - L.railY - 22);
        } else if (th === 'machi') {
          c.fillStyle = '#d9d6cc'; c.fillRect(a, L.railY - 30, b - a, 12);
          c.fillStyle = '#c2dca8'; c.fillRect(a, L.railY + 22, b - a, bot - L.railY - 22);
        } else if (th === 'mori' || th === 'yama') {
          c.fillStyle = '#b4d39c'; c.fillRect(a, top + 6, b - a, bot - top - 6);
        }
      }
      // たんぼの いねの すじ
      c.strokeStyle = 'rgba(90,150,70,0.5)'; c.lineWidth = 2;
      for (var y = top + 14; y < bot; y += 12) {
        if (y > L.railY - 8 && y < L.railY + 26) continue;
        c.beginPath();
        var on = false;
        for (var xx = Math.floor(x0 / step) * step; xx < x1; xx += step) {
          var t2 = st.themeAt(xx + step / 2) === 'ta';
          if (t2 && !on) { c.moveTo(sx(xx, p), y); on = true; }
          if (!t2 && on) { c.lineTo(sx(xx, p), y); on = false; }
        }
        if (on) c.lineTo(W, y);
        c.stroke();
      }
      // あぜ道の 木（ときどき）
      var tstep = 45;
      for (var tx = Math.floor(x0 / tstep) * tstep; tx < x1 + tstep; tx += tstep) {
        var tk = Math.round(tx / tstep), th2 = st.themeAt(tx);
        if ((th2 === 'mori' || th2 === 'yama') && hash(tk) < 0.8) tree(sx(tx + hash(tk + 4) * 20, p), L.railY - 26, 1.4 + hash(tk) * 0.5, '#6fa56a');
        if (th2 === 'machi' && hash(tk) < 0.4) {
          // まちの 家（線路の むこう）
          house(sx(tx, p), L.railY - 30, 1.3, tk);
        }
      }
      // 川
      riverSpans(st, x0, x1).forEach(function (r) {
        var a = sx(r.x0, p), b = sx(r.x1, p);
        var g = c.createLinearGradient(0, top, 0, bot);
        g.addColorStop(0, '#9fd3ea'); g.addColorStop(1, '#6fb6d9');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(a + 30, top); c.lineTo(b - 30, top); c.lineTo(b, bot); c.lineTo(a, bot); c.closePath(); c.fill();
        // かわらの すじ
        c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2;
        for (var i = 0; i < 4; i++) {
          var yy = top + 20 + i * (bot - top) / 4, wv = (st.t * 20 + i * 37) % 40;
          c.beginPath(); c.moveTo(a + 40 + wv, yy); c.lineTo(a + 70 + wv, yy); c.stroke();
          c.beginPath(); c.moveTo(b - 90 + wv, yy + 8); c.lineTo(b - 64 + wv, yy + 8); c.stroke();
        }
      });
    }

    // 線路（じゃり・まくらぎ・レール）／しんかんせんは 高架／LRT は みち
    function track(st) {
      var p = st.p, x0 = p - L.frontX / L.pxm - 5, x1 = p + (W - L.frontX) / L.pxm + 5;
      var y = L.railY;
      var shin = st.line && st.line.shin, tram = st.line && st.line.tram;
      var rivers = riverSpans(st, x0, x1);
      function onRiver(x) { for (var i = 0; i < rivers.length; i++) if (x > rivers[i].x0 && x < rivers[i].x1) return true; return false; }
      if (shin) {
        // 高架の はしら（30m ごと）
        var ps = 30;
        for (var px = Math.floor(x0 / ps) * ps; px < x1; px += ps) {
          var X = sx(px, p);
          c.fillStyle = '#d5d3cd'; c.fillRect(X - 7, y + 20, 14, H - y);
          c.strokeStyle = 'rgba(61,58,53,0.35)'; c.lineWidth = 1.5; c.strokeRect(X - 7, y + 20, 14, H - y);
        }
        c.fillStyle = '#e3e1db'; c.fillRect(0, y + 4, W, 18);
        c.fillStyle = '#c9c6bf'; c.fillRect(0, y + 20, W, 4);
        c.fillStyle = '#ebe9e4'; c.fillRect(0, y - 16, W, 8);   // かべ
      } else if (tram) {
        c.fillStyle = '#b9b7b1'; c.fillRect(0, y + 2, W, 30);
        c.fillStyle = '#8fbf7c'; c.fillRect(0, y + 2, W, 8);    // しばの 軌道
        c.fillStyle = '#9e9b94'; c.fillRect(0, y + 30, W, 3);
        c.fillStyle = '#ffffff';
        var ds = 12;
        for (var dx = Math.floor(x0 / ds) * ds; dx < x1; dx += ds) c.fillRect(sx(dx, p), y + 22, 5 * L.pxm, 3);
      } else {
        // 鉄橋（川の ところ）
        rivers.forEach(function (r) {
          var a = sx(r.x0 + 6, p), b = sx(r.x1 - 6, p);
          c.fillStyle = '#7d8a99'; c.fillRect(a, y + 4, b - a, 12);
          var n = Math.max(2, Math.round((r.x1 - r.x0) / 25));
          for (var i = 0; i <= n; i++) {
            var X2 = a + (b - a) * i / n;
            c.fillStyle = '#c9c4b8'; c.fillRect(X2 - 6, y + 16, 12, H - y);
          }
          // トラス
          c.strokeStyle = '#6d7a89'; c.lineWidth = 3;
          c.beginPath();
          for (var j = 0; j < n; j++) {
            var u = a + (b - a) * j / n, v = a + (b - a) * (j + 1) / n, top2 = y - L.trainH * 0.95;
            c.moveTo(u, y + 4); c.lineTo(u + (v - u) / 2, top2); c.lineTo(v, y + 4);
          }
          c.moveTo(a + (b - a) / n / 2, y - L.trainH * 0.95); c.lineTo(b - (b - a) / n / 2, y - L.trainH * 0.95);
          c.stroke();
        });
        // じゃり
        c.fillStyle = '#a79f92';
        var lastOn = null, segA = 0;
        for (var gx = Math.floor(x0); gx <= x1 + 1; gx += 2) {
          var on = !onRiver(gx);
          if (on !== lastOn) {
            if (lastOn) c.fillRect(segA, y + 2, sx(gx, p) - segA, 16);
            segA = sx(gx, p); lastOn = on;
          }
        }
        if (lastOn) c.fillRect(segA, y + 2, W - segA, 16);
      }
      // まくらぎ
      if (!tram) {
        c.fillStyle = shin ? '#b8b4ab' : '#6e5b48';
        var ss = 2.5;
        for (var tx = Math.floor(x0 / ss) * ss; tx < x1; tx += ss) {
          var X3 = sx(tx, p);
          c.fillRect(X3, y + 2, Math.max(2, 0.6 * L.pxm), 5);
        }
      }
      // レール
      c.fillStyle = '#7b7f86'; c.fillRect(0, y - 1, W, 4);
      c.fillStyle = '#c9ccd2'; c.fillRect(0, y - 1, W, 1.5);
    }

    // 電柱・架線（電気で 走る 線）
    function catenary(st) {
      if (!st.line || !st.line.electric) return;
      var p = st.p, x0 = p - L.frontX / L.pxm - 50, x1 = p + (W - L.frontX) / L.pxm + 50;
      var wy = L.railY - L.trainH * 1.02, step = 50;
      c.strokeStyle = '#6b6762'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, wy); c.lineTo(W, wy); c.stroke();
      c.strokeStyle = 'rgba(107,103,98,0.5)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(0, wy - 10); c.lineTo(W, wy - 10); c.stroke();
      for (var x = Math.floor(x0 / step) * step; x < x1; x += step) {
        var X = sx(x, p);
        c.fillStyle = '#9a958d'; c.fillRect(X - 3, wy - 24, 6, L.railY - wy + 22);
        c.fillStyle = '#6b6762'; c.fillRect(X - 3, wy - 22, 22, 4);
      }
    }

    // ---------- 駅 ----------
    function stationBack(st, s) {
      var p = st.p, tram = st.line && st.line.tram, shin = st.line && st.line.shin;
      var len = tram ? 26 : shin ? 110 : 80;
      var a = sx(s.x - len + 10, p), b = sx(s.x + (tram ? 5 : 12), p);
      if (b < -50 || a > W + 50) return;
      var y = L.railY, th = L.trainH;
      // やね（むこうがわの ホーム）
      c.fillStyle = '#d9d4c8'; c.fillRect(a, y - th * 1.35, b - a, th * 0.14);
      c.strokeStyle = 'rgba(61,58,53,0.4)'; c.lineWidth = 1.5; c.strokeRect(a, y - th * 1.35, b - a, th * 0.14);
      c.fillStyle = '#bdb6a8';
      var n = Math.max(2, Math.round((b - a) / 90));
      for (var i = 0; i <= n; i++) c.fillRect(a + (b - a) * i / n - 3, y - th * 1.21, 6, th * 0.9);
      c.fillStyle = '#e8e3d8'; c.fillRect(a, y - th * 0.32, b - a, th * 0.12);
    }
    function stationFront(st, s, isTarget) {
      var p = st.p, tram = st.line && st.line.tram, shin = st.line && st.line.shin;
      var len = tram ? 26 : shin ? 110 : 80;
      var a = sx(s.x - len + 10, p), b = sx(s.x + (tram ? 5 : 12), p);
      if (b < -200 || a > W + 200) return;
      var y = L.railY, th = L.trainH, top = y - th * 0.1;
      // ホーム（てまえ）
      c.fillStyle = '#d8d3c8'; c.fillRect(a, top, b - a, H - top);
      c.fillStyle = '#c4bdb0'; c.fillRect(a, top + 16, b - a, 4);
      c.fillStyle = '#f2c94c'; c.fillRect(a, top + 4, b - a, 6);   // 点字ブロック
      c.strokeStyle = 'rgba(61,58,53,0.45)'; c.lineWidth = 2; c.strokeRect(a, top, b - a, H - top);
      // 駅名の かんばん（ホームの まんなか あたり）
      var nx = sx(s.x - len * 0.55, p);
      nameBoard(nx, top + 34, s);
    }
    function nameBoard(x, y, s) {
      var fs = Math.max(18, Math.min(30, W * 0.024));
      c.font = '700 ' + fs + 'px ' + FONT;
      var w = Math.max(c.measureText(s.n).width + 36, 150), h = fs * (s.k ? 2.5 : 1.9);
      c.fillStyle = '#9a958d'; c.fillRect(x - w / 2 + 12, y + h - 4, 6, 26); c.fillRect(x + w / 2 - 18, y + h - 4, 6, 26);
      rr(c, x - w / 2, y, w, h, 8); c.fillStyle = '#ffffff'; c.fill();
      c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#3f9a5a'; c.fillRect(x - w / 2 + 3, y + h * (s.k ? 0.66 : 0.8), w - 6, 5);
      c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(s.n, x, y + h * (s.k ? 0.36 : 0.42));
      c.font = '500 ' + Math.round(fs * 0.5) + 'px ' + FONT;
      c.fillStyle = '#6b6762';
      c.fillText(s.k, x, y + h * 0.84);
    }

    // とまる いち：赤い 線と「とまる」の かんばん
    function stopMark(st, x) {
      var X = sx(x, st.p);
      if (X < -100 || X > W + 100) return;
      var y = L.railY, th = L.trainH, topY = y - th * 1.62;
      c.save();
      c.strokeStyle = '#e0524a'; c.lineWidth = 4; c.setLineDash([10, 7]);
      c.beginPath(); c.moveTo(X, topY + 40); c.lineTo(X, y + 26); c.stroke();
      c.restore();
      c.fillStyle = '#9a958d'; c.fillRect(X - 3, topY + 30, 6, 16);
      var fs = Math.max(16, Math.min(26, W * 0.021));
      c.font = '700 ' + fs + 'px ' + FONT;
      var w = c.measureText('とまる').width + 26, h = fs * 1.6;
      rr(c, X - w / 2, topY, w, h, 8); c.fillStyle = '#e0524a'; c.fill();
      c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('とまる', X, topY + h / 2 + 1);
      // レールの 上の しるし
      c.fillStyle = '#e0524a';
      c.beginPath(); c.moveTo(X, y + 6); c.lineTo(X - 10, y + 24); c.lineTo(X + 10, y + 24); c.closePath(); c.fill();
    }
    // やさしい：ここで おす めじるし（あおい かんばん）
    function brakeMark(st, x) {
      var X = sx(x, st.p);
      if (X < -100 || X > W + 100) return;
      var y = L.railY, th = L.trainH;
      var fs0 = Math.max(15, Math.min(24, W * 0.019)), topY = y - th * 1.62 - fs0 * 1.6 - 10;
      c.save();
      c.strokeStyle = '#3f6fc6'; c.lineWidth = 3; c.setLineDash([6, 8]);
      c.beginPath(); c.moveTo(X, topY + 40); c.lineTo(X, y + 26); c.stroke();
      c.restore();
      var fs = Math.max(15, Math.min(24, W * 0.019));
      c.font = '700 ' + fs + 'px ' + FONT;
      var w = c.measureText('ここで おす').width + 24, h = fs * 1.6;
      rr(c, X - w / 2, topY, w, h, 8); c.fillStyle = '#3f6fc6'; c.fill();
      c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ここで おす', X, topY + h / 2 + 1);
    }
    // スピード せいげんの かんばん（まるい しるし）
    function limitSign(st, x, v) {
      var X = sx(x, st.p);
      if (X < -60 || X > W + 60) return;
      var y = L.railY, r = Math.max(18, Math.min(28, W * 0.022)), cy = y - L.trainH * 1.25;
      c.fillStyle = '#9a958d'; c.fillRect(X - 3, cy, 6, y - cy);
      c.beginPath(); c.arc(X, cy, r, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
      c.lineWidth = r * 0.22; c.strokeStyle = '#d9473f'; c.stroke();
      c.fillStyle = INK; c.font = '700 ' + Math.round(r * (v >= 100 ? 0.78 : 0.95)) + 'px ' + FONT;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(v), X, cy + 1);
    }


    // ---------- バスの みち ----------
    function hwAt(st, x) { return !!(st.hwAt && st.hwAt(x)); }
    function road(st) {
      var p = st.p, x0 = p - L.frontX / L.pxm - 5, x1 = p + (W - L.frontX) / L.pxm + 5;
      var y = L.railY;
      var rivers = riverSpans(st, x0, x1);
      // 川の 上は はし（下の けた）
      rivers.forEach(function (r) {
        var a = sx(r.x0, p), b = sx(r.x1, p);
        c.fillStyle = '#9aa3ad'; c.fillRect(a, y + 24, b - a, 14);
        var n = Math.max(2, Math.round((r.x1 - r.x0) / 25));
        for (var i = 0; i <= n; i++) { c.fillStyle = '#c9c4b8'; c.fillRect(a + (b - a) * i / n - 6, y + 38, 12, H - y); }
      });
      // むこうの ほどう
      c.fillStyle = '#e4ded2'; c.fillRect(0, y - 30, W, 12);
      c.fillStyle = '#c9c2b4'; c.fillRect(0, y - 19, W, 3);
      // しゃどう
      c.fillStyle = '#a7a49d'; c.fillRect(0, y - 16, W, 40);
      // まんなかの せん（てんせん）と はしの せん
      c.fillStyle = '#ffffff';
      var ds = 10;
      for (var dx = Math.floor(x0 / ds) * ds; dx < x1; dx += ds) c.fillRect(sx(dx, p), y - 12, 5 * L.pxm, 3);
      c.fillRect(0, y + 19, W, 3);
      // てまえ：ほどう（まち）・ガードレール（こうそくどうろ）・はしの らんかん（川）
      var step = 4;
      for (var x = Math.floor(x0 / step) * step; x < x1; x += step) {
        var a2 = sx(x, p), b2 = sx(x + step, p) + 1, mid = x + step / 2;
        var onR = false;
        for (var k = 0; k < rivers.length; k++) if (mid > rivers[k].x0 && mid < rivers[k].x1) onR = true;
        if (hwAt(st, mid)) {
          c.fillStyle = '#b4d39c'; if (!onR) c.fillRect(a2, y + 24, b2 - a2, 12);
          c.fillStyle = '#6b6762'; c.fillRect(a2 + (b2 - a2) / 2 - 2, y + 26, 5, 16);
          c.fillStyle = '#8a857c'; c.fillRect(a2, y + 27, b2 - a2, 11);
          c.fillStyle = '#fbfbf8'; c.fillRect(a2, y + 28, b2 - a2, 9);
        } else if (onR) {
          c.fillStyle = '#8a857c'; c.fillRect(a2, y + 22, 3, 16);
          c.fillStyle = '#d6d2c8'; c.fillRect(a2, y + 22, b2 - a2, 4);
        } else {
          c.fillStyle = '#d8d3c8'; c.fillRect(a2, y + 24, b2 - a2, 14);
          c.fillStyle = '#bdb6a8'; c.fillRect(a2, y + 24, b2 - a2, 3);
        }
      }
    }
    // バスてい（むこうの ほどうに ポールと やね）
    function busStopBack(st, s) {
      var p = st.p, X = sx(s.x - 4, p);
      if (X < -200 || X > W + 200) return;
      var y = L.railY, th = L.trainH;
      // やね つきの まちあいじょ
      var a = sx(s.x - 30, p), b = sx(s.x - 12, p);
      c.fillStyle = '#9a958d';
      c.fillRect(a + 4, y - th * 1.05, 5, th * 0.8); c.fillRect(b - 9, y - th * 1.05, 5, th * 0.8);
      c.fillStyle = '#7fa8c9'; c.fillRect(a - 4, y - th * 1.12, b - a + 8, th * 0.1);
      c.strokeStyle = 'rgba(61,58,53,0.5)'; c.lineWidth = 1.5; c.strokeRect(a - 4, y - th * 1.12, b - a + 8, th * 0.1);
      c.fillStyle = '#b5482f'; c.fillRect(a + 10, y - th * 0.48, b - a - 20, 6);
      // ポール
      var py = y - th * 1.08, r = Math.max(14, th * 0.16);
      c.fillStyle = '#8a857c'; c.fillRect(X - 3, py, 6, y - 20 - py);
      c.fillStyle = '#c9c2b4'; c.fillRect(X - 10, y - 24, 20, 6);
      c.beginPath(); c.arc(X, py, r, 0, Math.PI * 2); c.fillStyle = '#ffffff'; c.fill();
      c.lineWidth = r * 0.25; c.strokeStyle = '#3f9a5a'; c.stroke();
      // バスの しるし（かんたんな かたち）
      c.fillStyle = '#3f9a5a';
      rr(c, X - r * 0.5, py - r * 0.42, r, r * 0.7, r * 0.15); c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(X - r * 0.38, py - r * 0.3, r * 0.76, r * 0.22);
      c.fillStyle = '#3f9a5a'; c.beginPath(); c.arc(X - r * 0.28, py + r * 0.32, r * 0.12, 0, Math.PI * 2); c.arc(X + r * 0.28, py + r * 0.32, r * 0.12, 0, Math.PI * 2); c.fill();
    }
    function busStopFront(st, s) {
      var X = sx(s.x - 18, st.p);
      if (X < -200 || X > W + 200) return;
      nameBoard(X, L.railY + 30, s);
    }
    // しんごうと おうだん ほどう
    function signal(st, g) {
      var p = st.p, X = sx(g.x, p);
      if (X < -200 || X > W + 200) return;
      var y = L.railY, th = L.trainH;
      // とまる せん
      c.fillStyle = '#ffffff'; c.fillRect(X - 2, y - 16, Math.max(4, 0.5 * L.pxm), 38);
      // おうだん ほどう（しろい しま）
      var a = sx(g.x + 1.5, p), b = sx(g.x + 6.5, p);
      for (var yy = y - 15; yy < y + 22; yy += 8) { c.fillStyle = '#f4f4f0'; c.fillRect(a, yy, b - a, 5); }
      // あるく ひと（あかの とき）
      if (g.walk != null) person((a + b) / 2, y - 22 + g.walk * 52, g.walkKid);
      // しんごう（はしらは わたった さき）
      var PX = sx(g.x + 8, p), top = y - th * 2.0;
      c.fillStyle = '#8a857c'; c.fillRect(PX - 3, top, 6, y - 18 - top);
      var bw = Math.max(54, th * 0.62), bh = bw * 0.36, bx = PX - bw - 2, by = top - bh / 2;
      c.fillRect(bx + bw - 6, top - 2, 10, 4);
      rr(c, bx, by, bw, bh, bh * 0.3); c.fillStyle = '#4a4744'; c.fill();
      c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
      var cols = [g.state === 'green' ? '#3fcf8e' : '#2e4a3c', '#5a5040', g.state === 'red' ? '#ff5a4a' : '#5a3330'];
      for (var i = 0; i < 3; i++) {
        var cx = bx + bw * (i + 0.5) / 3;
        c.beginPath(); c.arc(cx, by + bh / 2, bh * 0.34, 0, Math.PI * 2); c.fillStyle = cols[i]; c.fill();
        if ((i === 0 && g.state === 'green') || (i === 2 && g.state === 'red')) {
          c.beginPath(); c.arc(cx, by + bh / 2, bh * 0.5, 0, Math.PI * 2); c.fillStyle = i === 0 ? 'rgba(63,207,142,0.25)' : 'rgba(255,90,74,0.25)'; c.fill();
        }
      }
    }
    // あるく ひと（かんたんな かたち）
    function person(x, y, kid) {
      var s = kid ? 0.75 : 1, step = Math.sin(y * 0.4) * 4 * s;
      c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y - 14 * s); c.lineTo(x - step, y); c.moveTo(x, y - 14 * s); c.lineTo(x + step, y); c.stroke();
      c.fillStyle = kid ? '#f3c93a' : '#58b8de';
      rr(c, x - 7 * s, y - 34 * s, 14 * s, 22 * s, 5 * s); c.fill(); c.stroke();
      c.beginPath(); c.arc(x, y - 41 * s, 7 * s, 0, Math.PI * 2); c.fillStyle = '#f6d7b8'; c.fill(); c.stroke();
      if (kid) { c.fillStyle = '#e0524a'; c.fillRect(x - 8 * s, y - 33 * s, 4 * s, 14 * s); }
    }

    // ---------- のりもの ----------
    function train(st) {
      var img = st.img;
      if (!img || !img.complete || !img.naturalWidth) return;
      var w = L.trainW, h = L.trainH;
      var bob = st.v > 0.3 ? Math.sin(st.t * 18) * 0.8 : 0;
      c.drawImage(img, L.frontX - w * 0.98, L.railY - h * 0.88 + bob, w, h);
    }
    // 先頭の しるし（とまる 線と くらべやすく）
    function frontMark(st) {
      var X = L.frontX, y = L.railY;
      c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 2;
      c.beginPath(); c.moveTo(X, y + 6); c.lineTo(X - 9, y + 22); c.lineTo(X + 9, y + 22); c.closePath(); c.fill(); c.stroke();
    }

    // てまえの くさ
    function foreground(st) {
      var f = 1.3, step = 60, off = st.p * L.pxm * f;
      var k0 = Math.floor(off / step) - 1, k1 = k0 + Math.ceil(W / step) + 2;
      for (var k = k0; k <= k1; k++) {
        if (hash(k + 50) > 0.45) continue;
        var x = k * step - off + hash(k) * 40;
        var wx = st.p + (x - L.frontX) / L.pxm;
        var th = st.themeAt(wx);
        if (th === 'kawa' || st.inStation(wx)) continue;
        var y = H - 6 - hash(k + 1) * 20;
        c.strokeStyle = '#6fa56a'; c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x, y); c.lineTo(x - 6, y - 16);
        c.moveTo(x + 4, y); c.lineTo(x + 6, y - 20);
        c.moveTo(x + 8, y); c.lineTo(x + 16, y - 14);
        c.stroke();
        if (th === 'ta' && hash(k + 9) < 0.3) { c.fillStyle = '#f3c93a'; c.beginPath(); c.arc(x + 6, y - 22, 4, 0, Math.PI * 2); c.fill(); }
      }
    }

    function draw(st) {
      if (!W) resize();
      c.clearRect(0, 0, W, H);
      sky(st);
      mountains(st);
      midLayer(st);
      nearGround(st);
      var bus = st.line && st.line.bus;
      (st.stations || []).forEach(function (s) { if (bus) busStopBack(st, s); else stationBack(st, s); });
      catenary(st);
      (st.limits || []).forEach(function (z) { limitSign(st, z.x0, z.v); });
      if (bus) road(st); else track(st);
      if (bus) (st.signals || []).forEach(function (g) { signal(st, g); });
      train(st);
      (st.stations || []).forEach(function (s) { if (bus) busStopFront(st, s); else stationFront(st, s); });
      if (st.mark != null) brakeMark(st, st.mark);
      if (st.stopX != null) stopMark(st, st.stopX);
      if (st.showFront) frontMark(st);
      foreground(st);
    }

    resize();
    return { resize: resize, draw: draw, layout: function () { return L; } };
  }

  global.UntenScene = { create: create };
})(window);
