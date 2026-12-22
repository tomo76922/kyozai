// うごく おえかき：しゃしんから 絵だけを 切りぬく
// ・紙の 明るさの むら（かげ・うすぐらい へや）を さきに 直してから、紙の 白を けす
// ・けすのは 外がわから つながって いる 白だけ。絵の 中の 白（目・白い ふく など）は のこす
// ・計算は ぜんぶ この ページの 中。しゃしんは どこにも 送らず、保存も しない
(function (global) {
  'use strict';

  var CELL = 16;        // 紙の 明るさを しらべる ますめ（px）
  var GAP = 3;          // 線の すきまを ふさぐ はば（りょうがわから この px ずつ。すきまから 中の 白が きえないように）
  var STEP = 0.10;      // となりの ますめと この くらいの ちがいなら、同じ 紙の つづき（かげの ぼかし）と みる

  // ---------- 1. 明るさの むらを 直す ----------
  // ますめごとに「明るい ほうの 色」を しらべ、ふちから 紙が つづいて いる ところを たどる。
  // 絵で かくれて いる ところの 紙の 色は、まわりの 紙から なめらかに うめる。
  function paperMap(px, w, h) {
    var cw = Math.ceil(w / CELL), ch = Math.ceil(h / CELL), n = cw * ch;
    var R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n), L = new Float32Array(n);
    var hist = new Uint16Array(256);
    var cx, cy, x, y, i, k;
    for (cy = 0; cy < ch; cy++) {
      for (cx = 0; cx < cw; cx++) {
        var x0 = cx * CELL, y0 = cy * CELL, x1 = Math.min(w, x0 + CELL), y1 = Math.min(h, y0 + CELL);
        hist.fill(0);
        for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) {
          i = (y * w + x) * 4;
          hist[(px[i] * 77 + px[i + 1] * 150 + px[i + 2] * 29) >> 8]++;
        }
        var need = (x1 - x0) * (y1 - y0) * 0.35, sum = 0, th = 255;
        while (th > 0 && (sum += hist[th]) < need) th--;
        var r = 0, g = 0, b = 0, c = 0;
        for (y = y0; y < y1; y++) for (x = x0; x < x1; x++) {
          i = (y * w + x) * 4;
          if (((px[i] * 77 + px[i + 1] * 150 + px[i + 2] * 29) >> 8) >= th) { r += px[i]; g += px[i + 1]; b += px[i + 2]; c++; }
        }
        k = cy * cw + cx;
        R[k] = Math.max(1, r / c); G[k] = Math.max(1, g / c); B[k] = Math.max(1, b / c);
        L[k] = Math.log(R[k] * 0.3 + G[k] * 0.59 + B[k] * 0.11);
      }
    }
    function rg(a) { return R[a] / G[a]; }
    function bg(a) { return B[a] / G[a]; }
    function median(list) { list.sort(function (a, b) { return a - b; }); return list[list.length >> 1]; }

    // 紙の 色あい：ふちの 明るい ほうの ますめから きめる（きいろい あかりの へやでも だいじょうぶ なように）
    var edge = [];
    for (k = 0; k < n; k++) {
      cx = k % cw; cy = (k / cw) | 0;
      if (cx < 2 || cy < 2 || cx >= cw - 2 || cy >= ch - 2) edge.push(k);
    }
    edge.sort(function (a, b) { return L[b] - L[a]; });
    var top = edge.slice(0, Math.max(1, edge.length >> 1));
    var refRg = median(top.map(rg)), refBg = median(top.map(bg));
    function likePaper(a) { return Math.abs(rg(a) - refRg) < 0.13 && Math.abs(bg(a) - refBg) < 0.13; }

    // ふちの 紙から となりへ となりへ たどる
    var ok = new Uint8Array(n), queue = [];
    function walk() {
      while (queue.length) {
        var a = queue.pop(), ax = a % cw, ay = (a / cw) | 0;
        for (var d = 0; d < 4; d++) {
          var bx = ax + (d === 0) - (d === 1), by = ay + (d === 2) - (d === 3);
          if (bx < 0 || by < 0 || bx >= cw || by >= ch) continue;
          var b = by * cw + bx;
          if (ok[b] || Math.abs(L[b] - L[a]) > STEP || !likePaper(b) ||
            Math.abs(rg(b) - rg(a)) > 0.045 || Math.abs(bg(b) - bg(a)) > 0.045) continue;
          ok[b] = 1;
          queue.push(b);
        }
      }
    }
    // （くっきりした かげの 中も 紙なので、くらくても 色あいが 紙と 同じ ふちは はじめから 紙と みる）
    var topL = L[top[top.length >> 1]];
    edge.forEach(function (a) { if (likePaper(a) && L[a] > topL - 0.95) { ok[a] = 1; queue.push(a); } });
    walk();

    // たどれなかった ところを まわりから うめる
    var src = [R, G, B], out = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
    function fill(times) {
      for (var c = 0; c < 3; c++) {
        var s = src[c], o = out[c], sum = 0, cnt = 0, q;
        for (q = 0; q < n; q++) if (ok[q]) { sum += s[q]; cnt++; }
        var mean = cnt ? sum / cnt : 255;
        for (q = 0; q < n; q++) o[q] = ok[q] ? s[q] : (o[q] || mean);
        for (var t = 0; t < times; t++) {
          // 行きと 帰りを こうごに して、早く なじませる
          for (var z = 0; z < n; z++) {
            q = t & 1 ? n - 1 - z : z;
            if (ok[q]) continue;
            var qx = q % cw, v = 0, m = 0;
            if (qx > 0) { v += o[q - 1]; m++; }
            if (qx < cw - 1) { v += o[q + 1]; m++; }
            if (q >= cw) { v += o[q - cw]; m++; }
            if (q < n - cw) { v += o[q + cw]; m++; }
            o[q] += 1.6 * (v / m - o[q]);
          }
        }
      }
    }
    // 絵で くぎられた むこうがわの 紙も、うめた 色と 近ければ 紙と みて、そこから また たどる
    for (var round = 0; round < 3; round++) {
      fill(120);
      var added = 0;
      for (k = 0; k < n; k++) {
        if (ok[k] || !likePaper(k)) continue;
        var p = Math.log(out[0][k] * 0.3 + out[1][k] * 0.59 + out[2][k] * 0.11);
        if (Math.abs(L[k] - p) < 0.09) { ok[k] = 1; queue.push(k); added++; }
      }
      if (!added) break;
      walk();
    }
    fill(120);
    // まわりの ますめで いちばん くらい 紙・あかるい 紙（かげの さかいめの 点を 紙と みる ため）
    var low = new Float32Array(n);
    for (k = 0; k < n; k++) {
      cx = k % cw; cy = (k / cw) | 0;
      var mn = 1e9;
      for (y = Math.max(0, cy - 1); y <= Math.min(ch - 1, cy + 1); y++) for (x = Math.max(0, cx - 1); x <= Math.min(cw - 1, cx + 1); x++) {
        i = y * cw + x;
        if (ok[i]) mn = Math.min(mn, out[0][i] * 0.3 + out[1][i] * 0.59 + out[2][i] * 0.11);
      }
      low[k] = mn;
    }
    // ふちが まんなかより ずっと くらい ときは、つくえが はいって いそう
    var all = Array.prototype.slice.call(L).sort(function (a, b) { return b - a; });
    return { cw: cw, ch: ch, map: out, low: low, desk: topL < all[(n * 0.08) | 0] - 0.35 };
  }

  // 紙が まっしろに なるように、1つずつの 点を 紙の 色で わる
  function flatten(img) {
    var w = img.width, h = img.height, px = img.data;
    var pm = paperMap(px, w, h), cw = pm.cw, ch = pm.ch, m = pm.map;
    var color = new Uint8ClampedArray(w * h * 4);
    var score = new Uint8Array(w * h);      // 紙から どれだけ ちがうか（0 は 紙）
    var xi = new Uint16Array(w), xf = new Float32Array(w), x, y;
    for (x = 0; x < w; x++) {
      var fx = Math.max(0, Math.min(cw - 1.001, (x + 0.5) / CELL - 0.5));
      xi[x] = fx | 0; xf[x] = fx - (fx | 0);
    }
    var two = cw > 1 ? 1 : 0;
    for (y = 0; y < h; y++) {
      var fy = Math.max(0, Math.min(ch - 1.001, (y + 0.5) / CELL - 0.5));
      var yi = fy | 0, yf = fy - yi, r0 = yi * cw, r1 = Math.min(ch - 1, yi + 1) * cw;
      for (x = 0; x < w; x++) {
        var i = y * w + x, j = i * 4, a = r0 + xi[x], b = r1 + xi[x], f = xf[x];
        var c0 = 0, c1 = 0, c2 = 0;
        var w00 = (1 - f) * (1 - yf), w10 = f * (1 - yf), w01 = (1 - f) * yf, w11 = f * yf;
        c0 = px[j] / (m[0][a] * w00 + m[0][a + two] * w10 + m[0][b] * w01 + m[0][b + two] * w11);
        c1 = px[j + 1] / (m[1][a] * w00 + m[1][a + two] * w10 + m[1][b] * w01 + m[1][b + two] * w11);
        c2 = px[j + 2] / (m[2][a] * w00 + m[2][a + two] * w10 + m[2][b] * w01 + m[2][b + two] * w11);
        // かげの さかいめ：まわりの 紙の いちばん くらい ところ より あかるければ、紙の あかるさと みて 直す
        var c = c0 * 0.3 + c1 * 0.59 + c2 * 0.11;
        if (c < 0.97) {
          var near = pm.low[((y / CELL) | 0) * cw + ((x / CELL) | 0)];
          var lum = px[j] * 0.3 + px[j + 1] * 0.59 + px[j + 2] * 0.11;
          if (near < 1e9 && near < lum / c * 0.86) {
            var up = lum >= near ? 1 / c : lum / near / c;
            c0 *= up; c1 *= up; c2 *= up;
          }
        }
        color[j] = c0 * 252; color[j + 1] = c1 * 252; color[j + 2] = c2 * 252; color[j + 3] = 255;
        if (c0 > 1.1) c0 = 1.1;
        if (c1 > 1.1) c1 = 1.1;
        if (c2 > 1.1) c2 = 1.1;
        var hi = c0 > c1 ? (c0 > c2 ? c0 : c2) : (c1 > c2 ? c1 : c2);
        var lo = c0 < c1 ? (c0 < c2 ? c0 : c2) : (c1 < c2 ? c1 : c2);
        var s = Math.max(1 - (c0 * 0.3 + c1 * 0.59 + c2 * 0.11), (hi - lo) * 1.1);
        score[i] = s <= 0 ? 0 : s >= 1 ? 255 : s * 255;
      }
    }
    score = smooth(score, w, h);
    // くらい しゃしんは ざらざらが 大きいので、もう いちど ならす
    var dark = 0;
    for (x = 0; x < m[1].length; x++) if (m[1][x] < 100) dark++;
    if (dark > m[1].length * 0.2) score = smooth(score, w, h);
    return { w: w, h: h, color: color, desk: pm.desk, score: score };
  }

  // 3×3 の 平均（くらい へやの しゃしんの ざらざらを へらす）
  function smooth(src, w, h) {
    var tmp = new Uint16Array(w * h), out = new Uint8Array(w * h), x, y, i;
    for (y = 0; y < h; y++) for (x = 0, i = y * w; x < w; x++, i++) {
      tmp[i] = src[x ? i - 1 : i] + src[i] + src[x < w - 1 ? i + 1 : i];
    }
    for (y = 0; y < h; y++) for (x = 0, i = y * w; x < w; x++, i++) {
      out[i] = (tmp[y ? i - w : i] + tmp[i] + tmp[y < h - 1 ? i + w : i]) / 9;
    }
    return out;
  }

  // ---------- 2. 外がわから つながって いる 白を けす ----------
  // 「けす つよさ」（0〜100）→ どこまでを 紙と みるか
  function limitOf(power) { return 255 * 0.045 * Math.pow(9, power / 100); }

  // かえす もの：1＝のこす、0＝けす
  function cut(flat, power) {
    var w = flat.w, h = flat.h, n = w * h, s = flat.score, lim = limitOf(power);
    var FAR = 255, dist = new Uint8Array(n), x, y, i;
    // 絵の 線からの きょり（ふちから はみ出した ところは 紙と みる）
    for (y = 0, i = 0; y < h; y++) for (x = 0; x < w; x++, i++) {
      if (s[i] >= lim) { dist[i] = 0; continue; }
      var d = FAR;
      if (x && dist[i - 1] + 1 < d) d = dist[i - 1] + 1;
      if (y) {
        if (dist[i - w] + 1 < d) d = dist[i - w] + 1;
      }
      dist[i] = d;
    }
    for (y = h - 1, i = n - 1; y >= 0; y--) for (x = w - 1; x >= 0; x--, i--) {
      if (x < w - 1 && dist[i + 1] + 1 < dist[i]) dist[i] = dist[i + 1] + 1;
      if (y < h - 1 && dist[i + w] + 1 < dist[i]) dist[i] = dist[i + w] + 1;
    }
    // ふちから、線に 近すぎない 紙だけを たどる（線の すきまからは 中に 入らない）
    var out = new Uint8Array(n), stack = new Int32Array(n), sp = 0;
    function push(j) { if (!out[j] && dist[j] > GAP) { out[j] = 1; stack[sp++] = j; } }
    for (x = 0; x < w; x++) { push(x); push(n - 1 - x); }
    for (y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    var reached = sp > 0;
    while (sp) {
      i = stack[--sp]; x = i % w;
      if (x) push(i - 1);
      if (x < w - 1) push(i + 1);
      if (i >= w) push(i - w);
      if (i < n - w) push(i + w);
    }
    // 線の きわまで もどす
    for (var step = 0; step <= GAP; step++) {
      sp = 0;
      for (i = 0; i < n; i++) {
        if (out[i] || dist[i] === 0) continue;
        x = i % w;
        if ((x && out[i - 1]) || (x < w - 1 && out[i + 1]) || (i >= w && out[i - w]) || (i < n - w && out[i + w])) stack[sp++] = i;
      }
      while (sp) out[stack[--sp]] = 1;
    }
    var keep = new Uint8Array(n);
    for (i = 0; i < n; i++) keep[i] = out[i] ? 0 : 1;
    dropDust(keep, w, h, stack);
    return { keep: keep, reached: reached };
  }

  // ごみ・紙の ざらざらの ような 小さな 点を けす
  function dropDust(keep, w, h, stack) {
    var n = w * h, min = Math.max(20, n * 0.00012), i, k;
    for (i = 0; i < n; i++) {
      if (keep[i] !== 1) continue;
      var head = 0, tail = 0;
      stack[tail++] = i; keep[i] = 2;
      while (head < tail) {
        var a = stack[head++], x = a % w;
        if (x && keep[a - 1] === 1) { keep[a - 1] = 2; stack[tail++] = a - 1; }
        if (x < w - 1 && keep[a + 1] === 1) { keep[a + 1] = 2; stack[tail++] = a + 1; }
        if (a >= w && keep[a - w] === 1) { keep[a - w] = 2; stack[tail++] = a - w; }
        if (a < n - w && keep[a + w] === 1) { keep[a + w] = 2; stack[tail++] = a + w; }
      }
      if (tail < min) for (k = 0; k < tail; k++) keep[stack[k]] = 0;
    }
    for (i = 0; i < n; i++) if (keep[i]) keep[i] = 1;
  }

  // ---------- 3. すきとおった 絵に する ----------
  // edit：ゆびで なおした ところ（0＝そのまま、1＝けす、2＝もどす）
  // out（ImageData）の [x0,x1)×[y0,y1) だけを かきなおす
  function paint(flat, keep, edit, out, x0, y0, x1, y1) {
    var w = flat.w, h = flat.h, c = flat.color, o = out.data;
    function on(x, y) {
      if (x < 0 || y < 0 || x >= w || y >= h) return 0;
      var j = y * w + x, e = edit[j];
      return e ? e - 1 : keep[j];
    }
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
      var i = (y * w + x) * 4, a = 0;
      if (on(x, y)) {
        // ふちを なめらかに（白い ふちどりが のこらないように、すこし 内がわへ）
        var s = on(x - 1, y - 1) + on(x, y - 1) + on(x + 1, y - 1) + on(x - 1, y) + 1 + on(x + 1, y) +
          on(x - 1, y + 1) + on(x, y + 1) + on(x + 1, y + 1);
        a = s >= 9 ? 255 : Math.max(0, (s - 2.5) / 6.5) * 255;
      }
      o[i] = c[i]; o[i + 1] = c[i + 1]; o[i + 2] = c[i + 2]; o[i + 3] = a;
    }
  }

  // 絵の ある ところだけの 四角（なければ null）
  function bounds(img) {
    var w = img.width, h = img.height, d = img.data, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var y = 0, i = 3; y < h; y++) for (var x = 0; x < w; x++, i += 4) {
      if (d[i] < 24) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  global.UgokuKiri = { flatten: flatten, cut: cut, paint: paint, bounds: bounds };
})(window);
