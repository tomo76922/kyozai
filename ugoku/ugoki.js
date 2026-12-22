// うごく おえかき：えの うごき（6しゅるい）と、さわった ときの はんのう
// ・えは 10まいまで。大きさ・むきは 1まいずつ
// ・はいけい（haikei.js）の うごかない ところは 1かい だけ かき、まいかい かくのは えと 少しの かざりだけ
(function (global) {
  'use strict';

  var MAX = 10;
  var TAU = Math.PI * 2;
  // walk：左右に 行き来するか、foot：じめんの 上に いるか
  var MOVES = [
    { id: 'oyogu', name: 'およぐ', walk: true },
    { id: 'tobu', name: 'とぶ', walk: true },
    { id: 'aruku', name: 'あるく', walk: true, foot: true },
    { id: 'pyon', name: 'ぴょんぴょん', walk: true, foot: true },
    { id: 'yura', name: 'ゆらゆら' },
    { id: 'kuru', name: 'くるくる' }
  ];
  var CROSS = 24;                              // はしから はしまで（びょう。ゆっくり の とき）
  var RATE = { slow: 1, normal: 1.75 };
  var REACT = 1.1;                             // さわった ときの はんのうの ながさ（びょう）
  // 1まいずつの ばしょ（かさなりにくい ように ばらけた じゅん）
  var HOME = [[.5, .45], [.2, .28], [.8, .62], [.78, .24], [.22, .66], [.5, .16], [.36, .8], [.64, .8], [.1, .46], [.9, .44]];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function create(back, front) {
    var g = front.getContext('2d');
    var W = 0, H = 0, dpr = 1, raf = 0, last = 0, rate = 1, clock = 0;
    var bg = global.UgokuHaikei.get('umi'), deco = null, move = 'oyogu';
    var pics = [], edit = false, sel = null;

    function resize() {
      var r = front.parentNode.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) return;
      var ow = W, oh = H;
      W = r.width; H = r.height;
      dpr = Math.min(global.devicePixelRatio || 1, 1.5);
      [back, front].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
      paintBack();
      pics.forEach(function (p) { if (ow) { p.x *= W / ow; p.y *= H / oh; } });
      fitAll();
    }
    function paintBack() {
      if (!W) return;
      var b = back.getContext('2d');
      b.setTransform(dpr, 0, 0, dpr, 0, 0);
      b.clearRect(0, 0, W, H);
      bg.back(b, W, H);
      deco = bg.setup(W, H, Math.min(W, H) / 100);
    }

    // えの かずが ふえたら、はじめの 大きさを すこし 小さくする
    function crowd() { var n = pics.length; return n <= 1 ? 1 : n <= 3 ? 0.8 : n <= 6 ? 0.64 : 0.52; }
    function fitAll() { if (W) pics.forEach(fit); }
    // 画面の 大きさに あわせた えを つくって おく（まいかい ちぢめなくて すむように）
    function fit(p) {
      var k = Math.min(W * 0.42 / p.src.width, H * 0.46 / p.src.height) * crowd() * p.scale;
      k = Math.min(k, W * 0.9 / p.src.width, H * 0.8 / p.src.height);
      p.w = p.src.width * k; p.h = p.src.height * k;
      var aw = Math.max(1, Math.round(p.w * dpr)), ah = Math.max(1, Math.round(p.h * dpr));
      if (!p.art) p.art = document.createElement('canvas');
      if (p.art.width === aw && p.art.height === ah && p.drawn) return;
      p.art.width = aw; p.art.height = ah;
      var ag = p.art.getContext('2d');
      ag.imageSmoothingQuality = 'high';
      ag.drawImage(p.src, 0, 0, aw, ah);
      p.drawn = true;
    }

    function info() { return MOVES.filter(function (m) { return m.id === move; })[0]; }
    // その うごきで いて ほしい ばしょ（まんなかの 点）
    function goalY(p) {
      if (info().foot) {
        // うしろの 列ほど すこし 上に
        var lane = [0, .5, 1, .25, .75, 0, .5, 1, .25, .75][p.slot] || 0;
        return H * (bg.ground - lane * (pics.length > 3 ? 0.13 : 0.06)) - p.h / 2;
      }
      return clamp(H * HOME[p.slot][1], p.h * 0.55, H - p.h * 0.55);
    }

    // ---------- うごかす ----------
    function step(dt) {
      clock += dt;
      var m = info();
      pics.forEach(function (p) {
        if (p.react) { p.react.t += dt / REACT; if (p.react.t >= 1) p.react = null; }
        if (edit) return;                      // 「えを なおす」の ときは とまって まつ
        var d = dt * rate;
        p.t += d;
        p.y += (goalY(p) - p.y) * Math.min(1, dt * 1.6);
        if (m.walk) {
          var half = p.w / 2, edge = Math.min(half + W * 0.02, W / 2 - 1);
          if (p.x < edge) p.to = 1;
          if (p.x > W - edge) p.to = -1;
          // むきは 紙を うらがえす ように ゆっくり かえる
          var df = 2 * d / 1.8;
          p.face += clamp(p.to - p.face, -df, df);
          var go = move === 'pyon' ? (hop(p) > 0 ? 1.5 : 0) : 1;     // ぴょんぴょんは とんで いる ときだけ すすむ
          p.x += p.face * W / CROSS * d * p.pace * go;
        } else {
          p.face += clamp(p.to - p.face, -d, d);
          p.x += (clamp(W * HOME[p.slot][0], p.w * 0.5, W - p.w * 0.5) - p.x) * Math.min(1, dt * 0.8);
        }
        p.x = clamp(p.x, Math.min(p.w / 2, W / 2), Math.max(W - p.w / 2, W / 2));
      });
    }
    // ぴょんぴょんの たかさ（0〜1）。3ぶんの1は じめんで ひとやすみ
    function hop(p) {
      var c = (p.t / 1.9 + p.phase) % 1;
      return c < 0.62 ? Math.sin(c / 0.62 * Math.PI) : 0;
    }

    // ---------- かく ----------
    function drawPic(p) {
      var t = p.t, ph = p.phase * TAU, mv = edit ? '' : move;
      var x = p.x, y = p.y, rot = 0, sx = 1, sy = 1, foot = info().foot, wave = null, a, amp;
      if (mv === 'oyogu') {
        // しっぽの ほうほど 大きく 波うつ
        a = t / 3 * TAU + ph; amp = Math.min(p.w, p.h) * 0.06;
        y += Math.sin(t * 0.45 + ph) * H * 0.05;
        rot = Math.sin(a - 0.6) * 0.025;
        wave = function (f) { return Math.sin(a - f * 4.2) * amp * (0.25 + 0.75 * f); };
      } else if (mv === 'tobu') {
        // 両はしが はねの ように 上下する
        a = t / 1.8 * TAU + ph; amp = p.h * 0.10;
        y += Math.sin(t * 0.7 + ph) * H * 0.07 + Math.sin(a) * p.h * 0.03;
        rot = Math.cos(t * 0.7 + ph) * 0.09;
        wave = function (f) { return -Math.sin(a) * amp * (Math.pow(Math.abs(f * 2 - 1), 1.4) - 0.4); };
      } else if (mv === 'aruku') {
        a = t / 1.5 * TAU + ph;
        rot = Math.sin(a) * 0.06;
        y -= Math.abs(Math.cos(a)) * p.h * 0.035;
      } else if (mv === 'pyon') {
        var hh = hop(p), c = (t / 1.9 + p.phase) % 1;
        y -= hh * Math.min(p.h * 0.45, H * 0.2);
        var sq = c > 0.62 ? Math.sin((c - 0.62) / 0.38 * Math.PI) * 0.10 : -hh * 0.04;
        sy = 1 - sq; sx = 1 + sq * 0.7;
      } else if (mv === 'yura') {
        a = t / 5 * TAU + ph;
        x += Math.sin(a * 0.5) * W * 0.035; y += Math.sin(a * 0.8 + 1) * H * 0.03;
        rot = Math.sin(a) * 0.14;
      } else if (mv === 'kuru') {
        rot = t / 9 * TAU + ph * 0.1;
        y += Math.sin(t * 0.5 + ph) * H * 0.02;
      }
      if (p.react) {
        var q = p.react.t, e = q * q * (3 - 2 * q);
        if (p.react.kind === 'spin') rot += e * TAU * (p.to > 0 ? 1 : -1);
        else {
          var up = Math.abs(Math.sin(q * TAU)) * (1 - q * 0.55);
          y -= up * Math.min(p.h * 0.4, H * 0.16);
          sy *= 1 + 0.10 * Math.sin(q * TAU * 2) * (1 - q); sx *= 1 - 0.07 * Math.sin(q * TAU * 2) * (1 - q);
        }
      }
      // face：いま むいて いる ほう（-1 左、1 右）。lookR：もとの えが 右むき
      var turn = Math.sin(p.face * Math.PI / 2) * (p.lookR ? 1 : -1);
      p.cx = x; p.cy = y;
      g.save();
      if (foot && !(p.react && p.react.kind === 'spin')) { g.translate(x, y + p.h / 2); g.rotate(rot); g.scale(turn * sx, sy); g.translate(0, -p.h / 2); }
      else { g.translate(x, y); g.rotate(rot); g.scale(turn * sx, sy); }
      if (edit && p === sel) {
        g.save();
        g.strokeStyle = '#fff'; g.lineWidth = 8; box(p); g.strokeStyle = '#e8862a'; g.lineWidth = 4; g.setLineDash([14, 9]); box(p);
        g.restore();
      }
      if (!wave) g.drawImage(p.art, -p.w / 2, -p.h / 2, p.w, p.h);
      else {
        // えを たての ほそい おびに わけて、少しずつ ずらす
        var n = clamp(Math.round(p.w / 3.5), 12, 72), aw = p.art.width, ah = p.art.height, back = p.lookR;
        for (var i = 0; i < n; i++) {
          var s0 = Math.floor(aw * i / n), s1 = Math.floor(aw * (i + 1) / n), f = (i + 0.5) / n;
          var sw = Math.min(aw - s0, s1 - s0 + 1);       // つぎの おびと 1つ かさねて、すきまを ふさぐ
          if (sw > 0) g.drawImage(p.art, s0, 0, sw, ah, s0 / dpr - p.w / 2, wave(back ? 1 - f : f) - p.h / 2, sw / dpr, p.h);
        }
      }
      g.restore();
    }
    function box(p) { g.strokeRect(-p.w / 2 - 8, -p.h / 2 - 8, p.w + 16, p.h + 16); }

    function order() {
      // じめんを あるく ときは、おくの えから かく。「えを なおす」で えらんだ えは いちばん 上
      var l = pics.slice();
      if (info().foot) l.sort(function (a, b) { return (a.y + a.h / 2) - (b.y + b.h / 2); });
      if (edit && sel) { l.splice(l.indexOf(sel), 1); l.push(sel); }
      return l;
    }
    function draw() {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, front.width, front.height);
      if (!W || !deco) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (bg.behind) bg.behind(g, deco, W, H, clock);
      if (edit) { g.fillStyle = 'rgba(61,58,53,0.25)'; g.fillRect(0, 0, W, H); }
      order().forEach(drawPic);
      if (bg.front && !edit) bg.front(g, deco, W, H, clock);
    }
    function tick(now) {
      raf = requestAnimationFrame(tick);
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      step(dt);
      draw();
    }

    // さわった ところの え（なければ null）。小さい えも さわりやすい ように すこし ひろめに みる
    function hit(x, y) {
      var l = order();
      for (var i = l.length - 1; i >= 0; i--) {
        var p = l[i], pw = Math.max(p.w / 2 + 6, 40), ph = Math.max(p.h / 2 + 6, 40);
        if (Math.abs(x - p.cx) <= pw && Math.abs(y - p.cy) <= ph) return p;
      }
      return null;
    }
    function drop(p) { [p.src, p.art].forEach(function (c) { if (c) c.width = c.height = 0; }); }

    return {
      MAX: MAX,
      count: function () { return pics.length; },
      add: function (c) {
        if (pics.length >= MAX) return null;
        // あいて いる いちばん 小さい ばんごうの ばしょに 入れる
        var slot = 0;
        while (pics.some(function (p) { return p.slot === slot; })) slot++;
        var p = {
          src: c, slot: slot, scale: 1, lookR: false, drawn: false, art: null,
          x: W * HOME[slot][0], y: H * HOME[slot][1], cx: 0, cy: 0,
          to: slot % 2 ? 1 : -1, face: slot % 2 ? 1 : -1,
          t: 0, phase: (slot * 0.37) % 1, pace: 1 - (slot % 4) * 0.12, react: null, n: 0
        };
        pics.push(p);
        fitAll();
        if (W) p.y = goalY(p);
        return p;
      },
      // きりぬきを なおした とき：ばしょ・大きさ・むきは そのまま、えだけ 入れかえる
      swap: function (p, c) { drop({ src: p.src }); p.src = c; p.drawn = false; if (W) fit(p); },
      remove: function (p) {
        pics = pics.filter(function (q) { return q !== p; });
        drop(p);
        if (sel === p) sel = null;
        fitAll();
      },
      resizePic: function (p, v) { p.scale = clamp(v, 0.4, 2.2); if (W) { fit(p); p.y = goalY(p); p.x = clamp(p.x, Math.min(p.w / 2, W / 2), Math.max(W - p.w / 2, W / 2)); } },
      turnPic: function (p) { p.lookR = !p.lookR; },
      react: function (p) { p.react = { t: 0, kind: p.n++ % 2 ? 'spin' : 'hop' }; return p.react.kind; },
      hit: hit,
      setEdit: function (on) {
        edit = on;
        if (!on) sel = null;
        // むきを かえて いる とちゅうで とまると ほそく 見えるので、むきを きめて おく
        else pics.forEach(function (p) { p.face = p.to; p.react = null; });
      },
      select: function (p) { sel = p; },
      selected: function () { return sel; },
      setBack: function (id) { bg = global.UgokuHaikei.get(id); paintBack(); },
      setMove: function (id) { move = id; },
      setSpeed: function (id) { rate = RATE[id] || 1; },
      resize: resize,
      start: function () { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } },
      stop: function () { cancelAnimationFrame(raf); raf = 0; },
      // いま 見えて いる 画面を 1まいの えに する（「がぞうに する」）
      snapshot: function () {
        var c = document.createElement('canvas');
        c.width = back.width; c.height = back.height;
        var cg = c.getContext('2d');
        cg.drawImage(back, 0, 0);
        cg.drawImage(front, 0, 0);
        return c;
      },
      // えを のこさず けす
      clear: function () {
        pics.forEach(drop);
        pics = []; sel = null; edit = false;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, front.width, front.height);
      }
    };
  }

  global.UgokuUgoki = { MAX: MAX, list: MOVES, create: create };
})(window);
