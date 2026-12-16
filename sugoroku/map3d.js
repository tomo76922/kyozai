// とちぎ たびすごろく：立体（3D）の 地図（three.js）
// ・three.js は ../shared/three/three.min.js（リポジトリの 中。ほかの 教材と 共通。オフラインで 動く）を、3D を つかう ときだけ 読みこむ
// ・地面・山・川・木・駅・電車は すべて ここで 作る かんたんな 形（ローポリ）。外の 画像や モデルは つかわない
// ・ななめ上から 見下ろす。カメラの むきは かえない（ぐるぐる 回さない）。近づく・はなれる・おいかける だけ
// ・画質：kirei（きれい：かげあり）／futsu（ふつう）／karui（かるい：こまかさを へらし、1秒に 30まい）
//
// つかいかた：
//   SugoMap3D.supported()                      … 3D が つかえるか
//   SugoMap3D.load() → Promise<bool>          … three.js を 読みこむ
//   var v = SugoMap3D.create(wrapEl, board, { quality }) … 地図を 作る（つかえない ときは null）
//   v.layout(players, turn) / v.setWait(on) / v.highlight(ways) / v.step(i, from, to, ms) → Promise
//   v.overview(ms) / v.follow(i, ms) → Promise（カメラ）／ v.screenPos(sqId) ／ v.destroy()
(function (global) {
  'use strict';

  var A = global.SugoArt, M = global.SugoMap;
  var T = null;   // THREE
  var FONT = '"Hiragino Maru Gothic ProN", "Hiragino Sans", "Hiragino Kaku Gothic ProN", sans-serif';
  var INK = '#3d3a35';
  var KIND_COLOR = { normal: '#fffdf7', fwd1: '#bfe0b0', fwd2: '#bfe0b0', fwd3: '#bfe0b0', back1: '#f4c6bf', back2: '#f4c6bf', again: '#c7dcf2', rest: '#eedfb8', shin: '#dff3ff' };
  var WAY_COLOR = { l: '#8a6fc4', r: '#e08a2e' };

  function supported() {
    try {
      var c = document.createElement('canvas');
      return !!(global.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) { return false; }
  }
  var loading = null;
  function load() {
    if (global.THREE) { T = global.THREE; return Promise.resolve(true); }
    if (loading) return loading;
    loading = new Promise(function (res) {
      var s = document.createElement('script');
      s.src = '../shared/three/three.min.js';
      s.onload = function () { T = global.THREE || null; res(!!T); };
      s.onerror = function () { loading = null; res(false); };
      document.head.appendChild(s);
    });
    return loading;
  }

  // 地図の 座標（960×1100）→ 3D の 座標（1 = 10）
  function wx(x) { return (x - 480) / 10; }
  function wz(y) { return (y - 550) / 10; }
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }

  // ---------- 絵（SVG → canvas） ----------
  function svgImage(body) {
    return new Promise(function (res) {
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { res(null); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="256" height="256">' + body + '</svg>');
    });
  }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function texOf(c) {
    var t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 2;
    return t;
  }
  // 文字が はばに おさまる 大きさ
  function fitFont(ctx, text, maxW, size, weight) {
    var s = size;
    do { ctx.font = (weight || 800) + ' ' + s + 'px ' + FONT; s -= 2; } while (ctx.measureText(text).width > maxW && s > 12);
  }

  // マスの 上の しるし
  function kindTexture(kind) {
    var c = canvas(128, 128), ctx = c.getContext('2d');
    ctx.fillStyle = KIND_COLOR[kind]; ctx.beginPath(); ctx.arc(64, 64, 64, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var K = M.KINDS[kind];
    if (kind === 'again') {
      ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = INK; ctx.lineWidth = 7;
      roundRect(ctx, 34, 34, 60, 60, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(64, 64, 8, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'rest') {
      ctx.font = 'italic 800 56px ' + FONT; ctx.fillText('zz', 64, 66);
    } else if (kind === 'shin') {
      // しんかんせんの はな（よこから）
      ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(14, 84); ctx.lineTo(14, 52); ctx.quadraticCurveTo(14, 42, 24, 42); ctx.lineTo(62, 42);
      ctx.bezierCurveTo(92, 42, 110, 62, 116, 84); ctx.closePath();
      ctx.fillStyle = '#fbfbf8'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#2f9bd6'; ctx.fillRect(0, 36, 128, 26); ctx.fillStyle = '#f2c230'; ctx.fillRect(0, 62, 128, 6); ctx.restore();
      ctx.stroke();
      ctx.fillStyle = '#2c3440'; ctx.beginPath(); ctx.moveTo(66, 47); ctx.quadraticCurveTo(84, 48, 92, 60); ctx.lineTo(66, 60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7a746a'; ctx.fillRect(10, 90, 110, 6);
    } else if (K && K.short) {
      ctx.font = '800 62px ' + FONT; ctx.fillText(K.short, 64, 68);
    }
    return texOf(c);
  }

  // 駅の 看板：名産品の 絵と 名前（駅の 名前は 画面の 上に 大きく 出す）
  function signTexture(st, tag) {
    var n = st.items.length;
    var W = n > 1 ? 512 : 320, H = 320, c = canvas(W, H), ctx = c.getContext('2d');
    var tex = texOf(c);
    function draw(imgs) {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = tag === 'goal' ? '#d9544b' : tag === 'start' ? '#5e9a4e' : INK; ctx.lineWidth = 12;
      roundRect(ctx, 6, 6, W - 12, H - 12, 36); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var cell = (W - 30) / n;
      st.items.forEach(function (k, i) {
        var cx = 15 + cell * i + cell / 2;
        if (imgs && imgs[i]) ctx.drawImage(imgs[i], cx - 100, 18, 200, 200);
        fitFont(ctx, A.ITEMS[k].name, cell - 20, 50, 800);
        ctx.fillText(A.ITEMS[k].name, cx, 262);
      });
      tex.needsUpdate = true;
    }
    draw(null);
    Promise.all(st.items.map(function (k) { return svgImage(A.itemBody(k)); })).then(draw);
    tex.aspect = W / H;
    return tex;
  }

  function itemTexture(k) {
    var c = canvas(256, 256), ctx = c.getContext('2d');
    var tex = texOf(c);
    svgImage(A.itemBody(k)).then(function (img) {
      if (!img) return;
      ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.arc(128, 128, 126, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(img, 28, 28, 200, 200);
      tex.needsUpdate = true;
    });
    return tex;
  }
  function flagTexture(text, color) {
    var c = canvas(256, 128), ctx = c.getContext('2d');
    ctx.fillStyle = color; roundRect(ctx, 0, 0, 256, 128, 22); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    fitFont(ctx, text, 220, 64);
    ctx.fillText(text, 128, 68);
    return texOf(c);
  }

  function faceTexture(i, drv) {
    var c = canvas(256, 256), ctx = c.getContext('2d');
    var a = A.ANIMALS[i];
    var tex = texOf(c);
    function draw(img) {
      ctx.clearRect(0, 0, 256, 256);
      ctx.fillStyle = drv ? '#fffdf7' : a.light; ctx.strokeStyle = a.fill; ctx.lineWidth = 16;
      ctx.beginPath(); ctx.arc(128, 128, 116, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (img) ctx.drawImage(img, 18, 14, 220, 220);
      tex.needsUpdate = true;
    }
    draw(null);
    svgImage(drv || a.face).then(draw);
    return tex;
  }

  // ---------- 形 ----------
  // 道に そった 帯（川・線路）
  function ribbon(pts, width, y, off) {
    var pos = [], idx = [];
    for (var i = 0; i < pts.length; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
      var dx = p1.x - p0.x, dz = p1.z - p0.z, L = Math.hypot(dx, dz) || 1;
      var nx = -dz / L, nz = dx / L;
      var o = off || 0;
      pos.push(pts[i].x + nx * (o - width / 2), y, pts[i].z + nz * (o - width / 2));
      pos.push(pts[i].x + nx * (o + width / 2), y, pts[i].z + nz * (o + width / 2));
      if (i > 0) { var k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  function bezPts(cv, n) {
    var out = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      out.push({ x: wx(u * u * cv.a.x + 2 * u * t * cv.c.x + t * t * cv.b.x), z: wz(u * u * cv.a.y + 2 * u * t * cv.c.y + t * t * cv.b.y) });
    }
    return out;
  }
  function polyLen(pts) { var L = 0; for (var i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); return L; }
  // 道の 上の 長さ s の ところの 位置と むき
  function along(pts, s) {
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i];
      var d = Math.hypot(b.x - a.x, b.z - a.z);
      if (s <= d || i === pts.length - 1) {
        var k = d ? Math.min(1, s / d) : 0;
        return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, dir: Math.atan2(b.x - a.x, b.z - a.z) };
      }
      s -= d;
    }
    var l = pts[pts.length - 1];
    return { x: l.x, z: l.z, dir: 0 };
  }
  function inside(poly, x, z) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if (((a.z > z) !== (b.z > z)) && (x < (b.x - a.x) * (z - a.z) / (b.z - a.z) + a.x)) c = !c;
    }
    return c;
  }

  // ---------- 地図を 作る ----------
  function create(wrap, board, opts) {
    if (!T || !supported()) return null;
    var Q = (opts && opts.quality) || 'futsu';
    var kirei = Q === 'kirei', karui = Q === 'karui';
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: !karui, powerPreference: 'default' });
    } catch (e) { return null; }
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, kirei ? 2 : karui ? 1 : 1.5));
    renderer.outputColorSpace = T.SRGBColorSpace;
    if (kirei) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; }
    var cv = renderer.domElement;
    cv.className = 'map3d';
    cv.setAttribute('aria-hidden', 'true');
    wrap.appendChild(cv);

    var scene = new T.Scene();
    var SKY = '#d6ecf5';
    scene.background = new T.Color(SKY);
    scene.fog = new T.Fog(SKY, 170, 330);
    var camera = new T.PerspectiveCamera(30, 1, 1, 600);

    // 光（やさしく 明るく。旅が すすむと 夕方の 色に かわる）
    var hemi = new T.HemisphereLight('#fffaf0', '#b9c7a5', 1.9);
    scene.add(hemi);
    var sun = new T.DirectionalLight('#fff4e0', 1.5);
    sun.position.set(-40, 90, 50);
    scene.add(sun);
    if (kirei) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      var sc = sun.shadow.camera;
      sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; sc.near = 10; sc.far = 250;
      sun.shadow.bias = -0.0008;
      sun.target.position.set(0, 0, 0);
      scene.add(sun.target);
    }

    var PITCH = 0.95;   // 見下ろす 角度（ラジアン）
    var UPY = Math.cos(PITCH), UPZ = -Math.sin(PITCH);   // ドット絵の 板の 上むき（カメラに 正面を むける）

    // ---------- ドット絵（pixel.js）の 板 ----------
    var PX = global.SugoPixel ? global.SugoPixel.atlas() : null;
    var pxMat = null;
    if (PX) {
      var pxTex = new T.CanvasTexture(PX.canvas), glowTex = new T.CanvasTexture(PX.glow);
      [pxTex, glowTex].forEach(function (t) { t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; });
      pxMat = new T.MeshLambertMaterial({ map: pxTex, emissiveMap: glowTex, emissive: '#ffffff', emissiveIntensity: 0, alphaTest: 0.5, side: T.DoubleSide });
    }
    // 板を まとめて 1つの 形に する（cell：アトラスの 名前、s：1ドットの 大きさ）
    function Quads() {
      var q = [], mesh = null, posA = null, uvA = null;
      function fill(i) {
        var it = q[i], c = PX.cells[it.cell], w = c.w * it.s, h = c.h * it.s;
        var x0 = it.x - w / 2, x1 = it.x + w / 2, y = it.y, z = it.z;
        posA.set([x0, y, z, x1, y, z, x1, y + h * UPY, z + h * UPZ, x0, y + h * UPY, z + h * UPZ], i * 12);
        var u0 = c.x / PX.W, u1 = (c.x + c.w) / PX.W, v0 = 1 - (c.y + c.h) / PX.H, v1 = 1 - c.y / PX.H;
        if (it.flip) { var tu = u0; u0 = u1; u1 = tu; }
        uvA.set([u0, v0, u1, v0, u1, v1, u0, v1], i * 8);
      }
      return {
        list: q,
        add: function (cell, x, z, s, y, flip) { q.push({ cell: cell, x: x, z: z, s: s, y: y || 0, flip: !!flip }); return q.length - 1; },
        build: function () {
          if (!q.length || !pxMat) return null;
          posA = new Float32Array(q.length * 12); uvA = new Float32Array(q.length * 8);
          var nor = new Float32Array(q.length * 12), idx = [];
          for (var i = 0; i < q.length; i++) {
            fill(i);
            for (var k = 0; k < 4; k++) nor.set([0, -UPZ, UPY], i * 12 + k * 3);
            idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
          }
          var g = new T.BufferGeometry();
          g.setAttribute('position', new T.BufferAttribute(posA, 3));
          g.setAttribute('normal', new T.BufferAttribute(nor, 3));
          g.setAttribute('uv', new T.BufferAttribute(uvA, 2));
          g.setIndex(idx);
          mesh = new T.Mesh(g, pxMat);
          mesh.userData.dyn = true;
          mesh.frustumCulled = false;
          if (kirei) mesh.castShadow = true;
          scene.add(mesh);
          return mesh;
        },
        set: function (i, cell, x, y, z) {
          var it = q[i];
          if (cell) it.cell = cell;
          if (x !== undefined) { it.x = x; it.y = y; it.z = z; }
          fill(i);
        },
        update: function () { if (mesh) { mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.attributes.uv.needsUpdate = true; } }
      };
    }
    var stills = Quads(), movers = Quads(), sky = Quads();
    var folks = [];   // 手を ふる どうぶつ（いまは 置かない：地図を すっきり させる）
    var SCENE = (opts && opts.scene) === 'some' ? 'some' : 'few';
    var LM = (opts && opts.lm) || M.placeLandmarks(board);

    var mats = {};
    function mat(color, extra) {
      var key = color + (extra ? JSON.stringify(extra) : '');
      if (!mats[key]) mats[key] = new T.MeshLambertMaterial(Object.assign({ color: color, flatShading: true }, extra || {}));
      return mats[key];
    }
    function add(mesh, shadow) {
      if (kirei && shadow) { mesh.castShadow = true; }
      scene.add(mesh);
      return mesh;
    }

    // 外の 地面（となりの 県）
    var outside = new T.Mesh(new T.PlaneGeometry(700, 700), mat('#e9eee3'));
    outside.rotation.x = -Math.PI / 2;
    outside.position.y = -1.2;
    outside.receiveShadow = kirei;
    scene.add(outside);

    // 県の かたち（なめらかに した ふち）
    var O = M.OUTLINE, n = O.length, poly = [];
    for (var i = 0; i < n; i++) {
      var p0 = O[(i - 1 + n) % n], p1 = O[i], p2 = O[(i + 1) % n], p3 = O[(i + 2) % n];
      for (var k = 0; k < 4; k++) {
        var t = k / 4, t2 = t * t, t3 = t2 * t;
        var f = function (a, b, c2, d) { return 0.5 * ((2 * b) + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3); };
        poly.push({ x: wx(f(p0[0], p1[0], p2[0], p3[0])), z: wz(f(p0[1], p1[1], p2[1], p3[1])) });
      }
    }
    var shape = new T.Shape(poly.map(function (p) { return new T.Vector2(p.x, -p.z); }));
    var land = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: 1.2, bevelEnabled: false, curveSegments: 1 }), [mat('#e2ebcf'), mat('#c8d3b0')]);
    land.rotation.x = -Math.PI / 2;
    land.position.y = -1.2;
    land.receiveShadow = kirei;
    scene.add(land);

    // じゃまを しない ために、線路・駅・マスの 点を おぼえる
    var busy = [];
    function free(x, z, r) {
      for (var i = 0; i < busy.length; i++) if (Math.hypot(busy[i].x - x, busy[i].z - z) < r + busy[i].r) return false;
      return true;
    }

    // 川・みずうみ
    // 川は 細めの 青い 線（線路や マスと 見分けやすく）
    var water = mat('#a9d3ea', { flatShading: false });
    var riverMat = mat('#a3cde8', { flatShading: false, side: T.DoubleSide });
    M.DECOR.rivers.forEach(function (r) {
      var pts = [];
      var c3 = new T.CatmullRomCurve3(r.pts.map(function (p) { return new T.Vector3(wx(p[0]), 0, wz(p[1])); }));
      c3.getPoints(80).forEach(function (v) { pts.push({ x: v.x, z: v.z }); });
      var m = new T.Mesh(ribbon(pts, 1.0, 0.06), riverMat);
      m.receiveShadow = kirei;
      scene.add(m);
      pts.forEach(function (p, i) { if (i % 3 === 0) busy.push({ x: p.x, z: p.z, r: 0.6 }); });
    });
    var lk = M.DECOR.lake;
    var lake = new T.Mesh(new T.CylinderGeometry(1, 1, 0.1, karui ? 16 : 28), water);
    lake.scale.set(lk.rx / 10, 1, lk.ry / 10);
    lake.position.set(wx(lk.x), 0.02, wz(lk.y));
    scene.add(lake);
    busy.push({ x: wx(lk.x), z: wz(lk.y), r: lk.rx / 10 + 1 });

    // 線路
    var onRoute = {};
    board.lines.forEach(function (l) { onRoute[l.from + '|' + l.to] = onRoute[l.to + '|' + l.from] = true; });
    var sleepers = [];
    function track(cvv, used) {
      var pts = bezPts(cvv, 40);
      pts.forEach(function (p) { busy.push({ x: p.x, z: p.z, r: used ? 1.8 : 1 }); });
      if (!used) {
        scene.add(new T.Mesh(ribbon(pts, 0.5, 0.04), mat('#d6ccb5')));
        return;
      }
      var bal = new T.Mesh(ribbon(pts, 2.2, 0.06), mat('#c9bda4'));
      bal.receiveShadow = kirei;
      scene.add(bal);
      scene.add(new T.Mesh(ribbon(pts, 0.24, 0.2, -0.5), mat('#8a8176')));
      scene.add(new T.Mesh(ribbon(pts, 0.24, 0.2, 0.5), mat('#8a8176')));
      var L = polyLen(pts), step = karui ? 1.8 : 1.2;
      for (var s = step / 2; s < L; s += step) sleepers.push(along(pts, s));
    }
    M.LINES.forEach(function (l) { if (!onRoute[l[0] + '|' + l[1]]) track(M.curveOf(l[0], l[1]), false); });
    board.lines.forEach(function (l) { track(l.curve, true); });
    if (sleepers.length) {
      var sl = new T.InstancedMesh(new T.BoxGeometry(1.6, 0.12, 0.34), mat('#9a7a5c'), sleepers.length);
      var m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1);
      sleepers.forEach(function (p, i) {
        q.setFromAxisAngle(up, p.dir);
        m4.compose(new T.Vector3(p.x, 0.12, p.z), q, one);
        sl.setMatrixAt(i, m4);
      });
      scene.add(sl);
    }

    // マス
    var sqMeshes = {}, shinHalos = [];
    var kindTex = {};
    var discGeo = new T.CylinderGeometry(1.55, 1.55, 0.4, karui ? 12 : 20);
    var rimGeo = new T.CylinderGeometry(1.8, 1.8, 0.3, karui ? 12 : 20);
    var topGeo = new T.CircleGeometry(1.5, karui ? 12 : 20);
    topGeo.rotateX(-Math.PI / 2);
    Object.keys(board.squares).forEach(function (id) {
      var s = board.squares[id];
      busy.push({ x: wx(s.x), z: wz(s.y), r: s.kind === 'station' ? 3.5 : 2 });
      if (s.kind === 'station') return;
      var g = new T.Group();
      g.position.set(wx(s.x), 0, wz(s.y));
      var rim = new T.Mesh(rimGeo, mat(INK)); rim.position.y = 0.15; g.add(rim);
      var disc = new T.Mesh(discGeo, mat(KIND_COLOR[s.kind])); disc.position.y = 0.3; g.add(disc);
      if (s.kind === 'shin') {
        // しんかんせん マス：大きめで、水色の 光る わ
        disc.scale.set(1.25, 1, 1.25); rim.scale.set(1.25, 1, 1.25);
        var halo = new T.Mesh(new T.RingGeometry(2.4, 3.0, 32), new T.MeshBasicMaterial({ color: '#2f9bd6', transparent: true, opacity: 0.7, depthWrite: false }));
        halo.rotation.x = -Math.PI / 2; halo.position.y = 0.12; g.add(halo);
        shinHalos.push(halo);
      }
      if (s.kind !== 'normal') {
        if (!kindTex[s.kind]) kindTex[s.kind] = new T.MeshLambertMaterial({ map: kindTexture(s.kind) });
        var top = new T.Mesh(topGeo, kindTex[s.kind]); top.position.y = 0.51; g.add(top);
        if (s.kind === 'shin') top.scale.set(1.25, 1, 1.25);
      }
      if (kirei) disc.castShadow = rim.receiveShadow = true;
      scene.add(g);
      sqMeshes[id] = g;
    });

    // 分かれ道・合流の 駅の ポイント：てんてつき と まるい ひょうじ
    (function () {
      var outs = {}, ins = {};
      board.lines.forEach(function (l) {
        var cv = l.curve;
        (outs[l.from] = outs[l.from] || []).push({ x: cv.c.x - cv.a.x, y: cv.c.y - cv.a.y });
        (ins[l.to] = ins[l.to] || []).push({ x: cv.c.x - cv.b.x, y: cv.c.y - cv.b.y });
      });
      var boxM = mat('#6f6a62'), inkM = mat(INK), white = mat('#fffdf7'), red = mat('#d0443a');
      [outs, ins].forEach(function (grp) {
        Object.keys(grp).forEach(function (k) {
          var ds = grp[k], st = M.STATIONS[k];
          if (ds.length < 2 || !st) return;
          var u = ds.slice(0, 2).map(function (d) { var m = Math.hypot(d.x, d.y) || 1; return { x: d.x / m, y: d.y / m }; });
          var bx = u[0].x + u[1].x, by = u[0].y + u[1].y, bm = Math.hypot(bx, by);
          if (bm < 0.2) { bx = -u[0].y; by = u[0].x; bm = 1; }
          bx /= bm; by /= bm;
          // マスや 線路に かさならない ところを さがす（分かれる むきの まわり）
          var sx = wx(st.x), sz = wz(st.y), base0 = Math.atan2(by, bx), at = null;
          for (var tries = 0; tries < 24 && !at; tries++) {
            var dist = 4.2 + (tries % 3) * 0.9, an = base0 + Math.ceil(tries / 6) * 0.45 * ((tries >> 1) % 2 ? -1 : 1) * (tries ? 1 : 0);
            var cx = sx + Math.cos(an) * dist, cz = sz + Math.sin(an) * dist;
            if (busy.every(function (o) { return Math.hypot(o.x - cx, o.z - cz) > o.r + 0.9; })) at = { x: cx, z: cz };
          }
          if (!at) at = { x: sx + bx * 4.4, z: sz + by * 4.4 };
          var g = new T.Group();
          g.position.set(at.x, 0, at.z);
          g.rotation.y = Math.atan2(at.x - sx, at.z - sz);
          var base = new T.Mesh(new T.BoxGeometry(1.1, 0.5, 0.8), boxM); base.position.y = 0.3; g.add(base);
          var lever = new T.Mesh(new T.BoxGeometry(0.12, 0.9, 0.12), inkM); lever.position.set(0.3, 0.85, 0); lever.rotation.z = -0.5; g.add(lever);
          var pole = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 1.6, 6), inkM); pole.position.set(-0.3, 1.2, 0); g.add(pole);
          var rim = new T.Mesh(new T.CylinderGeometry(0.74, 0.74, 0.08, 18), red); rim.rotation.x = Math.PI / 2; rim.position.set(-0.3, 2.1, 0); g.add(rim);
          var disc = new T.Mesh(new T.CylinderGeometry(0.58, 0.58, 0.12, 18), white); disc.rotation.x = Math.PI / 2; disc.position.set(-0.3, 2.1, 0); g.add(disc);
          var bar = new T.Mesh(new T.BoxGeometry(0.7, 0.16, 0.16), red); bar.position.set(-0.3, 2.1, 0); g.add(bar);
          if (kirei) g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
          scene.add(g);
          busy.push({ x: g.position.x, z: g.position.z, r: 1.4 });
        });
      });
    })();
    // 目印の 場所を さきに おぼえる（看板が 目印に かさならない ように）
    M.DECOR.landmarks.forEach(function (m) {
      var at = LM[m.id] || m;
      busy.push({ x: wx(at.x), z: wz(at.y + 12), r: m.id === 'nantai' ? 4.6 : 2.6 });
    });
    // 駅：ホーム・駅舎・名産品の 看板
    var signs = [];
    var platGeo = new T.CylinderGeometry(2.7, 2.7, 0.6, karui ? 14 : 24);
    var platRim = new T.CylinderGeometry(3.0, 3.0, 0.45, karui ? 14 : 24);
    var offGeo = new T.CylinderGeometry(2, 2, 0.4, 12);
    var platTop = new T.CircleGeometry(2.3, karui ? 14 : 24); platTop.rotateX(-Math.PI / 2);
    var goalRing = null;
    // 駅の 名前の むき（へいめんの 地図で かさならない ように きめた むきを つかう）
    var NAME_DIR = { r: [1, 0], l: [-1, 0], t: [0, -1], b: [0, 0.9], tr: [0.75, -0.75], tl: [-0.75, -0.75], br: [0.75, 0.7], bl: [-0.75, 0.7] };
    function nameDirOf(k) {
      var st = M.STATIONS[k];
      return (opts && opts.nameDir && opts.nameDir[k]) || (st.lx < 0 ? 'l' : st.lx > 0 ? 'r' : st.ly < 0 ? 't' : 'b');
    }
    // 駅の 名前の ある ところは あける（看板は 背が 高く、画面では 立てた 場所より 上（北）に 見える ので、その ぶんも）
    var nameSpots = {}, signAvoid = [];
    M.ORDER.forEach(function (k) {
      var st = M.STATIONS[k];
      if (!board.used[k]) return;
      var x = wx(st.x), z = wz(st.y);
      var v = NAME_DIR[nameDirOf(k)] || NAME_DIR.b;
      var n0 = { x: x + v[0] * 4.5, z: z + v[1] * 4.5, r: 3.2 };
      nameSpots[k] = n0;
      signAvoid.push(n0, { x: n0.x, z: n0.z + 3.5, r: 3.6 });
    });
    M.ORDER.forEach(function (k, si) {
      var st = M.STATIONS[k];
      var x = wx(st.x), z = wz(st.y);
      var used = !!board.used[k];
      if (!used) {
        var o = new T.Mesh(offGeo, mat('#e8e2d2')); o.position.set(x, 0.2, z); scene.add(o);
        return;
      }
      var rim = new T.Mesh(platRim, mat(INK)); rim.position.set(x, 0.22, z); scene.add(rim);
      var pl = new T.Mesh(platGeo, mat('#efe6d0')); pl.position.set(x, 0.32, z); pl.receiveShadow = kirei; scene.add(pl);
      // ホームの 上に 名産品の 絵（へいめんの 地図と おなじ）
      var top = new T.Mesh(platTop, new T.MeshLambertMaterial({ map: itemTexture(st.items[0]), transparent: true }));
      top.position.set(x, 0.63, z); scene.add(top);
      // 看板を 置く 場所（線路や マスから はなれた ところ）
      function spot(radii, extra) {
        var best = null;
        for (var a = 0; a < 24; a++) {
          var ang = a / 24 * Math.PI * 2;
          radii.forEach(function (R) {
            var px = x + Math.sin(ang) * R, pz = z + Math.cos(ang) * R;
            var d = 99;
            busy.forEach(function (b) { d = Math.min(d, Math.hypot(b.x - px, b.z - pz) - b.r); });
            (extra || []).forEach(function (b) { d = Math.min(d, Math.hypot(b.x - px, b.z - pz) - b.r); });
            var score = Math.min(d, 3) - R * 0.12 + (pz < z ? 0.3 : 0);   // すこし おく（北）が よい
            if (!best || score > best.score) best = { x: px, z: pz, score: score };
          });
        }
        return best;
      }
      var tag = k === board.goal ? 'goal' : k === board.start ? 'start' : '';
      var nameAt = nameSpots[k];
      var best = spot([5, 5.8, 6.6], signAvoid);
      var tex = signTexture(st, tag);
      var bw = 4 * tex.aspect, bh = 4;
      var sg = new T.Group();
      sg.position.set(best.x, 0, best.z);
      var post = new T.CylinderGeometry(0.16, 0.16, 2.6, 6);
      [-bw / 2 + 0.5, bw / 2 - 0.5].forEach(function (dx) { var m = new T.Mesh(post, mat('#7a6a58')); m.position.set(dx, 1.3, 0); sg.add(m); });
      var board3 = new T.Mesh(new T.PlaneGeometry(bw, bh), new T.MeshLambertMaterial({ map: tex, transparent: true }));
      board3.position.set(0, 2.6 + bh / 2 - 0.4, 0);
      board3.rotation.x = -0.55;   // カメラの ほうへ すこし かたむける
      sg.add(board3);
      if (kirei) board3.castShadow = true;
      scene.add(sg);
      signs.push({ x: best.x, z: best.z, id: k, group: sg, board: board3 });
      busy.push({ x: best.x, z: best.z, r: bw / 2 + 0.6 });
      signAvoid.push({ x: best.x, z: best.z - 3, r: bw / 2 + 0.4 });   // 看板どうしも かさねない
      // スタート・ゴールの 旗
      if (tag) {
        var fl = new T.Group();
        var fs = spot([3.3, 3.9], [nameAt]);
        fl.position.set(fs.x, 0, fs.z);
        var pole = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 6, 6), mat('#6b6257')); pole.position.y = 3; fl.add(pole);
        var flag = new T.Mesh(new T.PlaneGeometry(3.6, 1.8), new T.MeshLambertMaterial({ map: flagTexture(tag === 'goal' ? 'ゴール' : 'スタート', tag === 'goal' ? '#d9544b' : '#5e9a4e'), side: T.DoubleSide }));
        flag.position.set(1.9, 5, 0); flag.rotation.x = -0.35; fl.add(flag);
        scene.add(fl);
        if (tag === 'goal') {
          goalRing = new T.Mesh(new T.RingGeometry(3.4, 4.2, 40), new T.MeshBasicMaterial({ color: '#d9544b', transparent: true, opacity: 0.6 }));
          goalRing.rotation.x = -Math.PI / 2; goalRing.position.set(x, 0.1, z);
          scene.add(goalRing);
        }
      }
    });

    // 駅の 名前（画面の 上に 文字で 出す：遠くから 見ても 読める ように）
    var labelLayer = document.createElement('div');
    labelLayer.className = 'st3d-labels';
    labelLayer.setAttribute('aria-hidden', 'true');
    wrap.appendChild(labelLayer);
    var labels = M.ORDER.map(function (k) {
      var st = M.STATIONS[k];
      var el = document.createElement('div');
      var used = !!board.used[k];
      var d = nameDirOf(k);
      el.className = 'st3d-label' + (used ? '' : ' is-off') + ' is-' + d;
      (st.lines || [st.kana]).forEach(function (t, i) { if (i) el.appendChild(document.createElement('br')); el.appendChild(document.createTextNode(t)); });
      labelLayer.appendChild(el);
      return { el: el, x: wx(st.x), z: wz(st.y), d: d, R: used ? 3.0 : 2.0 };
    });
    var lastCam = '';
    var pv = null;
    function placeLabels() {
      var key = cam.target.x.toFixed(2) + ',' + cam.target.z.toFixed(2) + ',' + cam.dist.toFixed(2) + ',' + wrap.clientWidth + 'x' + wrap.clientHeight;
      if (key === lastCam) return;
      lastCam = key;
      if (!pv) pv = new T.Vector3();
      var W = wrap.clientWidth, H = wrap.clientHeight;
      var zoom = Math.max(1, fullDist / cam.dist);
      labelLayer.style.fontSize = Math.round(Math.min(30, 17 + (zoom - 1) * 7)) + 'px';
      labels.forEach(function (lb) {
        pv.set(lb.x, 0.6, lb.z).project(camera);
        var sx = (pv.x + 1) / 2 * W, sy = (1 - pv.y) / 2 * H;
        pv.set(lb.x + lb.R, 0.6, lb.z).project(camera);
        var r = Math.abs((pv.x + 1) / 2 * W - sx) + 3;
        var v = NAME_DIR[lb.d] || NAME_DIR.b;
        var tx = sx + v[0] * r, ty = sy + v[1] * r;
        lb.el.style.transform = 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px)';
      });
      lmLabels.forEach(function (lb) {
        pv.set(lb.x, 0.3, lb.z).project(camera);
        lb.el.style.transform = 'translate(' + ((pv.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - pv.y) / 2 * H).toFixed(1) + 'px)';
      });
      // 目印の 名前が 駅の 名前に かさなる ときは 出さない（駅の 名前が だいじ）
      var used = labels.map(function (lb) { return lb.el.getBoundingClientRect(); });
      lmLabels.forEach(function (lb) {
        lb.el.style.visibility = '';
        var r = lb.el.getBoundingClientRect();
        var hit = used.some(function (q) { return r.left < q.right + 4 && r.right > q.left - 4 && r.top < q.bottom + 2 && r.bottom > q.top - 2; });
        if (hit) lb.el.style.visibility = 'hidden'; else used.push(r);
      });
    }

    // ---------- おもな 目印（ひかえめな 色の シンプルな 形） ----------
    function lmMesh(id) {
      var g = new T.Group(), I = mat('#8f877b');
      function put(geo, color, x, y, z, ry) { var m = new T.Mesh(geo, typeof color === 'string' ? mat(color) : color); m.position.set(x, y, z); if (ry) m.rotation.y = ry; g.add(m); return m; }
      if (id === 'tower') {
        put(new T.CylinderGeometry(0.25, 0.75, 7, 6), '#eac7c0', 0, 3.5, 0);
        put(new T.CylinderGeometry(1.0, 0.8, 0.5, 10), '#f6f3ea', 0, 5.2, 0);
        put(new T.CylinderGeometry(0.06, 0.06, 1.6, 4), I, 0, 7.8, 0);
      } else if (id === 'pagoda') {
        for (var i = 0; i < 5; i++) {
          var w = 1.6 - i * 0.18, y = 0.55 + i * 1.0;
          put(new T.BoxGeometry(w * 1.1, 0.6, w * 1.1), '#e6c3b3', 0, y, 0);
          put(new T.ConeGeometry(w * 1.25, 0.45, 4), '#b0938a', 0, y + 0.5, 0, Math.PI / 4);
        }
        put(new T.CylinderGeometry(0.06, 0.06, 1.4, 4), I, 0, 6.2, 0);
      } else if (id === 'falls') {
        put(new T.BoxGeometry(3.2, 3.2, 1.2), '#d2c8b9', 0, 1.6, -0.4);
        put(new T.BoxGeometry(0.9, 3.0, 0.1), '#e8f3fa', 0, 1.6, 0.25);
        put(new T.CylinderGeometry(1.1, 1.1, 0.1, 12), '#d9ecf6', 0, 0.06, 0.9);
      } else if (id === 'nantai') {
        put(new T.ConeGeometry(4.6, 5.6, 8), '#cbd8bb', 0, 2.8, 0);
        put(new T.ConeGeometry(1.5, 1.8, 8), '#f1f2ec', 0, 4.7, 0).scale.setScalar(1.03);
      } else if (id === 'nasudake') {
        put(new T.CylinderGeometry(1.0, 3.6, 3.6, 8), '#d6d0bf', 0, 1.8, 0);
        [[0.3, 4.4, 0.5], [0.8, 5.3, 0.6], [1.4, 6.2, 0.5]].forEach(function (c) { put(new T.IcosahedronGeometry(c[2], 0), '#f6f5f0', c[0], c[1], 0); });
      } else if (id === 'gakko') {
        put(new T.BoxGeometry(0.45, 2.2, 0.45), '#dcc6af', -1.2, 1.1, 0);
        put(new T.BoxGeometry(0.45, 2.2, 0.45), '#dcc6af', 1.2, 1.1, 0);
        put(new T.BoxGeometry(3.4, 0.35, 0.7), '#cfae96', 0, 2.3, 0);
        put(new T.ConeGeometry(2.4, 0.7, 4), '#b0938a', 0, 2.8, 0, Math.PI / 4).scale.set(1, 1, 0.45);
      } else if (id === 'kiln') {
        for (var j = 0; j < 4; j++) {
          var arch = new T.CylinderGeometry(0.75, 0.75, 1.3, 10, 1, false, 0, Math.PI);
          var a = put(arch, '#dcb99d', -2.1 + j * 1.4, 0.05 + j * 0.35, -j * 0.4);
          a.rotation.z = Math.PI / 2; a.rotation.y = Math.PI / 2;
        }
      }
      if (kirei) g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
      return g;
    }
    var lmLabels = [];
    function lmLabel(text, x, y, river) {
      var el = document.createElement('div');
      el.className = 'st3d-label lm3d-label' + (river ? ' is-river' : '');
      String(text).split('\n').forEach(function (t, i) { if (i) el.appendChild(document.createElement('br')); el.appendChild(document.createTextNode(t)); });
      labelLayer.insertBefore(el, labelLayer.firstChild);   // 駅の 名前より 下に
      lmLabels.push({ el: el, x: wx(x), z: wz(y) });
    }
    M.DECOR.landmarks.forEach(function (m) {
      var at = LM[m.id] || m;
      var g = lmMesh(m.id);
      g.position.set(wx(at.x), 0, wz(at.y + 12));
      scene.add(g);
      if (m.id !== 'falls') lmLabel(m.name, at.x, m.up ? at.y - 40 : at.y + 34);
    });
    lmLabel('けごんの たき\n' + lk.name, lk.x, lk.y + lk.ry + 26);
    M.DECOR.rivers.forEach(function (r, i) {
      var at = LM.rivers && LM.rivers[i];
      if (at) lmLabel(r.name, at.x, at.y, true);
    });

    // ---------- 「けしき：ふつう」：線路から はなれた ところに 山と 木を 少しだけ ----------
    if (SCENE === 'some') {
      var EX = M.sceneExtras(board, LM);
      EX.mountains.forEach(function (m) {
        var x = wx(m.x), z = wz(m.y), R = 4.2 * m.s, H = 4.6 * m.s;
        var mt = new T.Mesh(new T.ConeGeometry(R, H, 7), mat('#d0dcb8'));
        mt.position.set(x, H / 2 - 0.05, z); mt.rotation.y = m.s * 3;
        add(mt, true).receiveShadow = kirei;
      });
      var treePts = EX.trees.map(function (t) { return { x: wx(t.x), z: wz(t.y), s: 1.0 }; });
      var trees = function (list, geo, color, yk) {
        if (!list.length) return;
        var im = new T.InstancedMesh(geo, mat(color), list.length);
        var m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3();
        list.forEach(function (p, i) {
          v.set(p.s, p.s, p.s);
          m4.compose(new T.Vector3(p.x, yk * p.s, p.z), q, v);
          im.setMatrixAt(i, m4);
        });
        if (kirei) im.castShadow = true;
        scene.add(im);
      };
      trees(treePts, new T.ConeGeometry(0.9, 2.4, 5), '#9dbb8c', 1.2);
      var trunks = new T.InstancedMesh(new T.CylinderGeometry(0.15, 0.2, 0.7, 5), mat('#a8917a'), treePts.length || 1);
      treePts.forEach(function (p, i) { trunks.setMatrixAt(i, new T.Matrix4().makeTranslation(p.x, 0.2, p.z)); });
      if (treePts.length) scene.add(trunks);
    }

    // ---------- 動かない ものを まとめる（かく 回数を へらして かるく する） ----------
    (function batch() {
      scene.updateMatrixWorld(true);
      var groups = {};
      scene.traverse(function (o) {
        if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.material.transparent) return;
        var key = o.material.uuid + (o.castShadow ? 's' : '') + (o.receiveShadow ? 'r' : '');
        (groups[key] = groups[key] || { mat: o.material, cs: o.castShadow, rs: o.receiveShadow, list: [] }).list.push(o);
      });
      Object.keys(groups).forEach(function (key) {
        var gr = groups[key];
        if (gr.list.length < 2) return;
        var geos = gr.list.map(function (o) {
          var g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
          if (!g.attributes.normal) g.computeVertexNormals();
          g.applyMatrix4(o.matrixWorld);
          return g;
        });
        var n = 0;
        geos.forEach(function (g) { n += g.attributes.position.count; });
        var useUv = !!gr.mat.map && geos.every(function (g) { return g.attributes.uv; });
        if (gr.mat.map && !useUv) return;
        var pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = useUv ? new Float32Array(n * 2) : null, at = 0;
        geos.forEach(function (g) {
          pos.set(g.attributes.position.array, at * 3);
          nor.set(g.attributes.normal.array, at * 3);
          if (uv) uv.set(g.attributes.uv.array, at * 2);
          at += g.attributes.position.count;
          g.dispose();
        });
        var mg = new T.BufferGeometry();
        mg.setAttribute('position', new T.BufferAttribute(pos, 3));
        mg.setAttribute('normal', new T.BufferAttribute(nor, 3));
        if (uv) mg.setAttribute('uv', new T.BufferAttribute(uv, 2));
        var mm = new T.Mesh(mg, gr.mat);
        mm.castShadow = gr.cs; mm.receiveShadow = gr.rs;
        gr.list.forEach(function (o) { o.parent.remove(o); });
        scene.add(mm);
      });
    })();

    // ドット絵の 板を つくる（まとめる のは おわった あと）
    stills.build(); movers.build();
    // 雲（県の 北と 西の 空に うかぶ）
    var clouds = [];
    if (PX) {
      var r3 = rng(31), nC = karui ? 4 : 8;
      for (var ci = 0; ci < nC; ci++) {
        var cz = bounds0().z0 - 6 - r3() * 26, cx = -90 + r3() * 180;
        clouds.push({ i: sky.add(ci % 2 ? 'cloud1' : 'cloud0', cx, cz, 0.35 + r3() * 0.25, 10 + r3() * 14), x: cx, y: 0, z: cz, v: 0.6 + r3() * 0.8 });
      }
      clouds.forEach(function (c) { c.y = sky.list[c.i].y; });
      var skyMesh = sky.build();
      if (skyMesh) skyMesh.castShadow = false;
    }
    function bounds0() {
      var z0 = 1e9; poly.forEach(function (p) { z0 = Math.min(z0, p.z); }); return { z0: z0 };
    }

    // ---------- 電車 ----------
    var trains = [];
    var blobGeo = new T.CircleGeometry(2.2, 20); blobGeo.rotateX(-Math.PI / 2);
    var blobMat = new T.MeshBasicMaterial({ color: '#3d3a35', transparent: true, opacity: 0.18, depthWrite: false });
    var ringGeo = new T.RingGeometry(2.6, 3.3, 36); ringGeo.rotateX(-Math.PI / 2);
    var wheelGeo = new T.CylinderGeometry(0.42, 0.42, 0.3, 10); wheelGeo.rotateZ(Math.PI / 2);
    var pinGeo = new T.ConeGeometry(0.8, 1.5, 8); pinGeo.rotateX(Math.PI);
    function bx3(parent, w, h, d, m, x, y, z) {
      var o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x || 0, y || 0, z || 0); parent.add(o); return o;
    }
    var headM = new T.MeshLambertMaterial({ color: '#fff3b0', emissive: '#ffe28a', emissiveIntensity: 0 });
    function makeTrain(pl, idx) {
      var a = A.ANIMALS[pl.animal];
      var TRS = global.SugoTrains;
      var t = TRS ? TRS.get(pl.shin || pl.train) : null;
      var g = new T.Group();       // 位置と むき
      var body = new T.Group();    // はずむ ところ
      g.add(body);
      var dark = mat(INK), win = mat(t ? t.win : '#cfe7f2');
      var kind = t ? t.kind : 'emu';
      var wheelsAt = [[-1, -1.2], [1, -1.2], [-1, 1.2], [1, 1.2]];
      var faceY = 3.2, faceZ = 1.1;
      if (kind === 'sl') {
        var bk = mat(t.body), rd = mat(t.band1);
        var boiler = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 2.6, 16), bk); boiler.rotation.x = Math.PI / 2; boiler.position.set(0, 1.55, 0.6); body.add(boiler);
        bx3(body, 2.0, 2.0, 1.4, bk, 0, 1.6, -1.2);              // うんてんしつ
        bx3(body, 2.3, 0.25, 1.7, dark, 0, 2.7, -1.2);           // やね
        bx3(body, 0.9, 0.6, 0.06, win, 0, 2.0, -0.48);           // まど
        var chim = new T.Mesh(new T.CylinderGeometry(0.3, 0.24, 0.9, 10), bk); chim.position.set(0, 2.6, 1.5); body.add(chim);
        var dome = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), bk); dome.position.set(0, 2.35, 0.5); body.add(dome);
        bx3(body, 2.0, 0.3, 3.8, rd, 0, 0.7, 0);                  // あかい だいしゃ
        wheelsAt = [[-1, -1.3], [1, -1.3], [-1, 0], [1, 0], [-1, 1.2], [1, 1.2]];
        var smoke = new T.Mesh(new T.SphereGeometry(0.45, 8, 6), mat('#fffdf7')); smoke.position.set(0, 3.3, 1.6); body.add(smoke);
        faceY = 3.8; faceZ = -1.2;
      } else if (kind === 'shin') {
        // しんかんせん：上と 下の 色・おび・ながい はな
        var top3 = mat(t.top), low3 = mat(t.low), band3 = mat(t.band), dk = mat(t.win);
        bx3(body, 2.1, 0.9, 3.6, low3, 0, 0.95, -0.4);
        bx3(body, 2.1, 0.22, 3.6, band3, 0, 1.5, -0.4);
        bx3(body, 2.1, 0.75, 3.6, top3, 0, 1.98, -0.4);
        bx3(body, 2.14, 0.3, 3.0, dk, 0, 1.9, -0.6);                // まど
        var nl = t.nose / 30;                                       // はなの ながさ
        var noseG = new T.SphereGeometry(1.05, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
        var noseLow = new T.Mesh(noseG, low3); noseLow.rotation.x = Math.PI / 2; noseLow.scale.set(1, nl, 0.86); noseLow.position.set(0, 1.4, 1.4); body.add(noseLow);
        var noseTop = new T.Mesh(noseG, top3); noseTop.rotation.x = Math.PI / 2; noseTop.scale.set(0.97, nl * 0.88, 0.8); noseTop.position.set(0, 1.62, 1.4); body.add(noseTop);
        var cab = new T.Mesh(new T.SphereGeometry(0.5, 12, 8), dk); cab.scale.set(1.2, 0.55, 1.6); cab.position.set(0, 2.05, 1.6); body.add(cab);
        bx3(body, 1.8, 0.35, 3.4, dark, 0, 0.55, -0.4);
        bx3(body, 0.08, 0.5, 0.08, dark, 0, 2.6, -1.4);
        faceY = 3.3; faceZ = -1.0;
        wheelsAt = [[-1, -1.6], [1, -1.6], [-1, 0.9], [1, 0.9]];
      } else if (kind === 'trolley') {
        var tb = mat(t.body), rf = mat(t.roof);
        bx3(body, 2.1, 0.9, 3.8, tb, 0, 1.0, 0);
        bx3(body, 2.16, 0.18, 3.86, mat(t.band1), 0, 1.4, 0);
        bx3(body, 2.2, 0.16, 3.9, rf, 0, 2.6, 0);                 // やね
        [[-1, -1.8], [1, -1.8], [-1, 0], [1, 0], [-1, 1.8], [1, 1.8]].forEach(function (q) { bx3(body, 0.12, 1.2, 0.12, rf, q[0] * 1.0, 1.95, q[1]); });
        faceY = 2.0; faceZ = 0.6;
      } else {
        var cb = mat(t ? t.body : a.fill), r1 = mat(t ? t.band1 : a.light), r2 = mat(t ? t.band2 : a.light), roof = mat(t ? t.roof : a.light);
        var tram = kind === 'tram';
        bx3(body, 2.1, 1.5, 3.8, cb, 0, tram ? 1.15 : 1.35, 0);
        bx3(body, 2.2, 0.3, 3.9, roof, 0, tram ? 2.05 : 2.25, 0);
        if (t && t.winBand) bx3(body, 2.14, 0.6, 3.6, mat(t.winBand), 0, 1.6, 0);
        bx3(body, 2.16, 0.55, 2.4, win, 0, tram ? 1.45 : 1.6, -0.45);
        bx3(body, 1.7, 0.7, 0.08, win, 0, tram ? 1.5 : 1.65, 1.92);
        bx3(body, 2.14, 0.16, 3.84, r1, 0, tram ? 0.82 : 1.0, 0);
        bx3(body, 2.14, 0.12, 3.84, r2, 0, tram ? 0.68 : 0.86, 0);
        if (kind === 'express') {
          // とっきゅうの はな
          var nose = new T.Mesh(new T.CylinderGeometry(0.01, 1.05, 1.2, 4, 1), cb);
          nose.rotation.x = Math.PI / 2; nose.rotation.y = Math.PI / 4; nose.scale.set(1, 1, 0.75); nose.position.set(0, 1.2, 2.5); body.add(nose);
        }
        if (!tram) bx3(body, 2.0, 0.35, 3.6, dark, 0, 0.55, 0);
        if (kind === 'dc') {
          bx3(body, 0.2, 0.5, 0.2, dark, 0.5, 2.6, -1.2);        // けむりだし
        } else {
          bx3(body, 1.2, 0.08, 0.08, dark, 0, tram ? 2.65 : 2.85, -0.6);
          var pan2 = bx3(body, 0.08, 0.6, 0.08, dark, 0, tram ? 2.4 : 2.6, -0.6); pan2.rotation.x = 0.5;
        }
        if (t && t.battery) {
          bx3(body, 0.9, 0.36, 0.05, mat('#fffdf7'), 1.08, 1.2, 0.6);
          bx3(body, 0.5, 0.24, 0.05, r1, 1.1, 1.2, 0.5);
        }
        if (tram) { faceY = 2.9; wheelsAt = [[-1, -1.3], [1, -1.3], [-1, 1.3], [1, 1.3]]; }
      }
      wheelsAt.forEach(function (w) {
        var wh = new T.Mesh(wheelGeo, dark); wh.position.set(w[0] * 0.95, 0.45, w[1]); body.add(wh);
      });
      // ライト
      bx3(body, 0.35, 0.22, 0.06, headM, 0, kind === 'shin' ? 1.2 : 0.95, kind === 'sl' ? 2.0 : kind === 'express' ? 2.9 : kind === 'shin' ? 1.4 + t.nose / 30 * 0.95 : 1.93);
      // 運転士（いつも カメラの ほうを むく）
      var drv = opts && opts.driver ? opts.driver(pl) : null;
      var face = new T.Sprite(new T.SpriteMaterial({ map: faceTexture(pl.animal, drv) }));
      face.scale.set(2.1, 2.1, 1);
      face.position.set(0, faceY, faceZ);
      body.add(face);
      if (kirei) body.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
      var blob = new T.Mesh(blobGeo, blobMat); blob.position.y = 0.36; g.add(blob);
      blob.visible = !kirei;
      var ring = new T.Mesh(ringGeo, new T.MeshBasicMaterial({ color: a.fill, transparent: true, opacity: 0.8, depthWrite: false }));
      ring.position.y = 0.6; ring.visible = false; g.add(ring);
      // いまの ばんの しるし（上で ゆっくり うごく）
      var pin = new T.Mesh(pinGeo, mat(a.fill)); pin.visible = false; g.add(pin);
      g.scale.setScalar(1.35);
      scene.add(g);
      return { key: pl.shin || pl.train, g: g, body: body, ring: ring, pin: pin, face: face, moving: false, pos: null, dir: 0, off: { x: 0, z: 0 }, offTo: { x: 0, z: 0 } };
    }

    // 線路の かたち
    function pathOf(from, to) {
      var p = board.paths[from + '|' + to];
      if (p) return p.map(function (q) { return { x: wx(q.x), z: wz(q.y) }; });
      p = board.paths[to + '|' + from];
      if (p) return p.slice().reverse().map(function (q) { return { x: wx(q.x), z: wz(q.y) }; });
      var a = board.squares[from], b = board.squares[to];
      return [{ x: wx(a.x), z: wz(a.y) }, { x: wx(b.x), z: wz(b.y) }];
    }
    // とまって いる ときの むき：来た 道の むき（スタートは つぎの マスへの むき）
    function restDir(pl) {
      var tr = pl.trail || [];
      if (tr.length >= 2) { var p = pathOf(tr[tr.length - 2], tr[tr.length - 1]); var a = p[p.length - 2], b = p[p.length - 1]; return Math.atan2(b.x - a.x, b.z - a.z); }
      var sq = board.squares[pl.pos];
      if (sq && sq.next.length) { var p2 = pathOf(pl.pos, sq.next[0]); return Math.atan2(p2[1].x - p2[0].x, p2[1].z - p2[0].z); }
      return Math.PI;
    }
    function angLerp(a, b, k) {
      var d = b - a;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      return a + d * k;
    }

    var players = [], turn = 0, waitOn = false, ways = null, wayMeshes = [];
    var OFFS = [[[0, 0]], [[-1.7, 0], [1.7, 0]], [[-1.7, -1], [1.7, -1], [0, 1.6]], [[-1.7, -1.5], [1.7, -1.5], [-1.7, 1.5], [1.7, 1.5]]];
    // ゴールまでの のこり マス（昼 → 夕方 の 目安）
    var toGoal = {};
    (function () {
      var back = {};
      Object.keys(board.squares).forEach(function (id) { board.squares[id].next.forEach(function (n) { (back[n] = back[n] || []).push(id); }); });
      var q = [board.goal]; toGoal[board.goal] = 0;
      while (q.length) { var c = q.shift(); (back[c] || []).forEach(function (b) { if (toGoal[b] === undefined) { toGoal[b] = toGoal[c] + 1; q.push(b); } }); }
    })();
    var startLeft = toGoal[board.start] || 1;
    var eve = 0, eveTo = 0;
    function smooth(a, b, v) { var t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
    function layout(pls, tu) {
      players = pls; turn = tu;
      var left = startLeft;
      pls.forEach(function (p) { var d = p.done ? 0 : toGoal[p.pos]; if (d !== undefined) left = Math.min(left, d); });
      eveTo = smooth(0.45, 0.92, 1 - left / startLeft);
      while (trains.length < pls.length) trains.push(makeTrain(pls[trains.length], trains.length));
      // しんかんせんに なった・もどった ときは 作りなおす（場所と むきは そのまま）
      pls.forEach(function (p, i) {
        var old = trains[i];
        if (old.key === (p.shin || p.train)) return;
        var nt = makeTrain(p, i);
        ['moving', 'pos', 'dir', 'dirTo', 'off', 'offTo', 'anim'].forEach(function (k) { nt[k] = old[k]; });
        scene.remove(old.g);
        old.g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
        trains[i] = nt;
      });
      var bySq = {};
      pls.forEach(function (p, i) { (bySq[p.pos] = bySq[p.pos] || []).push(i); });
      pls.forEach(function (p, i) {
        var tr = trains[i];
        tr.ring.visible = tr.pin.visible = i === tu && !p.done;
        if (tr.moving) return;
        var sq = board.squares[p.pos];
        var list = bySq[p.pos], o = OFFS[Math.min(list.length, 4) - 1][Math.min(list.indexOf(i), 3)];
        tr.offTo = { x: o[0] * (sq.kind === 'station' ? 1.2 : 1), z: o[1] * (sq.kind === 'station' ? 1.2 : 1) };
        if (!tr.pos) { tr.off = { x: tr.offTo.x, z: tr.offTo.z }; tr.dir = restDir(p); }
        tr.pos = { x: wx(sq.x), z: wz(sq.y) };
        tr.dirTo = restDir(p);
      });
    }

    // 1マス すすむ（線路の 上を 走る）
    function step(i, from, to, ms) {
      var tr = trains[i];
      if (!tr) return Promise.resolve();
      var pts = pathOf(from, to), L = polyLen(pts);
      tr.moving = true;
      tr.offTo = { x: 0, z: 0 };
      return new Promise(function (res) {
        tr.anim = { pts: pts, L: L, t0: performance.now(), ms: ms, res: res };
        setTimeout(function () { if (tr.anim && tr.anim.res === res) finishStep(tr); }, ms + 500);   // かくれて いる ときも すすむ
      });
    }
    function finishStep(tr) {
      var an = tr.anim; if (!an) return;
      var e = along(an.pts, an.L);
      tr.pos = { x: e.x, z: e.z };
      tr.anim = null; tr.moving = false;
      an.res();
    }

    function setWait(on) { waitOn = on; }
    function highlight(ws) {
      wayMeshes.forEach(function (m) { scene.remove(m); });
      wayMeshes = [];
      if (!ws) return;
      ws.forEach(function (w) {
        var id = w.first, nn = 0;
        while (id && nn < 8) {
          var s = board.squares[id];
          var big = s.kind === 'station';
          var rm = new T.Mesh(new T.RingGeometry(big ? 3.8 : 2.0, big ? 4.6 : 2.7, 28), new T.MeshBasicMaterial({ color: WAY_COLOR[w.side], transparent: true, opacity: 0.85, depthWrite: false }));
          rm.rotation.x = -Math.PI / 2; rm.position.set(wx(s.x), big ? 0.7 : 0.62, wz(s.y));
          scene.add(rm); wayMeshes.push(rm);
          if (big) break;
          id = s.next[0]; nn++;
        }
      });
    }

    // ---------- カメラ ----------
    var dirV = new T.Vector3(0, Math.sin(PITCH), Math.cos(PITCH));
    var bounds = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
    poly.forEach(function (p) { bounds.x0 = Math.min(bounds.x0, p.x); bounds.x1 = Math.max(bounds.x1, p.x); bounds.z0 = Math.min(bounds.z0, p.z); bounds.z1 = Math.max(bounds.z1, p.z); });
    var center = new T.Vector3((bounds.x0 + bounds.x1) / 2, 0, (bounds.z0 + bounds.z1) / 2 + 2);
    var fullDist = 200;
    var ZOOM_K = { l: 0.33, m: 0.46, s: 0.6 }[(opts && opts.zoom)] || 0.46;   // かくだい：おおきく／ふつう／ひろく
    function fitFull() {
      // 県ぜんたいが 画面に おさまる きょり
      var corners = [];
      for (var i = 0; i < poly.length; i += 4) corners.push(new T.Vector3(poly[i].x, 0, poly[i].z));
      corners.push(new T.Vector3(center.x, 7, bounds.z0));   // おくの 看板の 上
      var d = 60;
      for (var it = 0; it < 80; it++) {
        camera.position.copy(center).addScaledVector(dirV, d);
        camera.lookAt(center);
        camera.updateMatrixWorld();
        var ok = corners.every(function (c) { var v = c.clone().project(camera); return Math.abs(v.x) < 0.94 && Math.abs(v.y) < 0.92; });
        if (ok) break;
        d += 5;
      }
      fullDist = d;
    }
    var cam = { target: center.clone(), dist: 200 };
    var goal = { target: center.clone(), dist: 200, follow: -1, k: 2.2 };
    var camWait = [];
    // 駅に 止まった とき：駅と 名産品の 看板に すこし 近づく
    function lookStation(id, ms) {
      var st = M.STATIONS[id];
      if (!st) return Promise.resolve();
      var sx = wx(st.x), sz = wz(st.y), sg = null;
      signs.forEach(function (o) { if (o.id === id) sg = o; });
      lookAt = id;
      goal.follow = -1;
      goal.target = sg ? new T.Vector3((sx + sg.x) / 2, 1.5, (sz + sg.z) / 2) : new T.Vector3(sx, 0, sz);
      goal.dist = fullDist * 0.27; goal.k = 2.4;
      return settle(ms);
    }
    function overview(ms) {
      lookAt = null;
      goal.follow = -1; goal.target = center.clone(); goal.dist = fullDist; goal.k = 2.0;
      return settle(ms);
    }
    // すすむ むき（3マス 先までの むき。分かれ道は 2つの 道の あいだ）
    var aheadV = { x: 0, z: 0 }, aheadCache = {};
    function aheadOf(i) {
      var p = players[i];
      if (!p || p.done) return { x: 0, z: 0 };
      if (aheadCache[p.pos]) return aheadCache[p.pos];
      var s0 = board.squares[p.pos], pts = [];
      s0.next.forEach(function (n) {
        var id = n, k = 0;
        while (id && k < 3) { var q = board.squares[id]; pts.push(q); if (!q.next.length) break; id = q.next[0]; k++; }
      });
      var x = 0, z = 0;
      pts.forEach(function (q) { x += wx(q.x) - wx(s0.x); z += wz(q.y) - wz(s0.y); });
      var m = Math.hypot(x, z);
      return (aheadCache[p.pos] = m > 0.01 ? { x: x / m, z: z / m } : { x: 0, z: 0 });
    }
    function follow(i, ms) {
      lookAt = null;
      if (goal.follow !== i) { var a0 = aheadOf(i); aheadV.x = a0.x; aheadV.z = a0.z; }
      goal.follow = i; goal.dist = fullDist * ZOOM_K; goal.k = 1.8;
      return settle(ms);
    }
    function settle(ms) {
      return new Promise(function (res) {
        var t = setTimeout(done, ms || 900);
        function done() { clearTimeout(t); res(); }
        camWait.push({ until: performance.now() + (ms || 900), res: done });
      });
    }

    // ---------- まいフレーム ----------
    var raf = 0, last = performance.now(), acc = 0, running = true, tAll = 0, tAll0 = 0, lastWave = -1, lookAt = null;
    var C = function (h) { return new T.Color(h); };
    var DAY = { sky: C(SKY), hs: C('#fffaf0'), hg: C('#b9c7a5'), hi: 1.9, su: C('#fff4e0'), si: 1.5, sp: new T.Vector3(-40, 90, 50), out: C('#e4ecdc') };
    var EVE = { sky: C('#f6d0b0'), hs: C('#ffe8d2'), hg: C('#b8b0a2'), hi: 1.7, su: C('#ffc08a'), si: 1.45, sp: new T.Vector3(-90, 50, 30), out: C('#ecdccb') };
    var tmpC = new T.Color();
    function applyEve(e) {
      tmpC.copy(DAY.sky).lerp(EVE.sky, e);
      scene.background.copy(tmpC); scene.fog.color.copy(tmpC);
      hemi.color.copy(DAY.hs).lerp(EVE.hs, e); hemi.groundColor.copy(DAY.hg).lerp(EVE.hg, e);
      hemi.intensity = DAY.hi + (EVE.hi - DAY.hi) * e;
      sun.color.copy(DAY.su).lerp(EVE.su, e); sun.intensity = DAY.si + (EVE.si - DAY.si) * e;
      sun.position.copy(DAY.sp).lerp(EVE.sp, e);
      outside.material.color.copy(DAY.out).lerp(EVE.out, e);
      var glow = smooth(0.35, 1, e);
      if (pxMat) pxMat.emissiveIntensity = glow * 1.1;
      headM.emissiveIntensity = glow * 1.4;
    }
    var minDt = karui ? 1 / 30 : 0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(0.1, (now - last) / 1000);
      if (minDt && (acc += dt, now - last < minDt * 1000 - 2)) return;
      last = now; acc = 0;
      tAll += dt;
      // 電車
      trains.forEach(function (tr, i) {
        if (tr.anim) {
          var an = tr.anim;
          var k = Math.min(1, (now - an.t0) / an.ms);
          var e = along(an.pts, an.L * ease(k));
          tr.pos = { x: e.x, z: e.z };
          tr.dir = angLerp(tr.dir, e.dir, Math.min(1, dt * 10));
          if (k >= 1) finishStep(tr);
        } else if (tr.dirTo !== undefined) {
          tr.dir = angLerp(tr.dir, tr.dirTo, Math.min(1, dt * 6));
        }
        var kk = Math.min(1, dt * 5);
        tr.off.x += (tr.offTo.x - tr.off.x) * kk; tr.off.z += (tr.offTo.z - tr.off.z) * kk;
        if (tr.pos) {
          // 横に ずらす のは 線路に 直角な むき
          var c = Math.cos(tr.dir), s = Math.sin(tr.dir);
          tr.g.position.set(tr.pos.x + tr.off.x * c + tr.off.z * s, 0, tr.pos.z - tr.off.x * s + tr.off.z * c);
          tr.g.rotation.y = tr.dir;
        }
        var me = i === turn;
        tr.body.position.y = me && waitOn && !tr.anim ? Math.abs(Math.sin(tAll * 2.0)) * 0.9 : (tr.anim ? Math.abs(Math.sin(tAll * 14)) * 0.06 : 0);
        if (tr.ring.visible) tr.ring.material.opacity = 0.45 + Math.sin(tAll * 2.6) * 0.3;
        if (tr.pin.visible) tr.pin.position.y = 5.4 + Math.sin(tAll * 2.2) * 0.4;
      });
      // 昼 → 夕方（ゆっくり かわる）
      if (Math.abs(eveTo - eve) > 0.001 || !tAll0) { eve += (eveTo - eve) * Math.min(1, dt * 0.8); applyEve(eve); tAll0 = 1; }
      // どうぶつが 手を ふる・雲が ながれる
      if (folks.length && (tAll - lastWave) > 0.12) {
        lastWave = tAll;
        folks.forEach(function (f) {
          var fast = f.st && f.st === lookAt;
          var w = fast ? ((tAll * 4) | 0) % 2 : (Math.sin(tAll * 1.3 + f.ph) > 0.55 ? ((tAll * 3 + f.ph) | 0) % 2 : 0);
          if (w !== f.w) { f.w = w; movers.set(f.i, f.name + w); }
        });
        movers.update();
      }
      if (clouds.length) {
        clouds.forEach(function (c) {
          c.x += c.v * dt; if (c.x > 100) c.x = -100;
          sky.set(c.i, null, c.x, c.y, c.z);
        });
        sky.update();
      }
      signs.forEach(function (sg) {
        var to = sg.id === lookAt ? 1.18 : 1;
        var sc = sg.board.scale.x + (to - sg.board.scale.x) * Math.min(1, dt * 6);
        sg.board.scale.setScalar(sc);
      });
      shinHalos.forEach(function (h) { h.material.opacity = 0.45 + Math.sin(tAll * 3) * 0.3; });
      if (goalRing) goalRing.material.opacity = 0.35 + Math.sin(tAll * 2.2) * 0.25;
      wayMeshes.forEach(function (m) { m.material.opacity = 0.6 + Math.sin(tAll * 5) * 0.3; });
      // カメラ（やさしく おいかける）
      if (goal.follow >= 0 && trains[goal.follow]) {
        // すすむ ほうの 先が 見える ように、電車を まんなかより すこし 手前に おく
        var gp = trains[goal.follow].g.position, ah = aheadOf(goal.follow);
        var kA = Math.min(1, dt * 2.5);
        aheadV.x += (ah.x - aheadV.x) * kA; aheadV.z += (ah.z - aheadV.z) * kA;
        var far = goal.dist * 0.12;
        goal.target.set(gp.x + aheadV.x * far, 0, gp.z + 1 + aheadV.z * far * 1.3);
      }
      var f = 1 - Math.exp(-dt * goal.k);
      cam.target.lerp(goal.target, f);
      cam.dist += (goal.dist - cam.dist) * f;
      camera.position.copy(cam.target).addScaledVector(dirV, cam.dist);
      camera.lookAt(cam.target);
      if (camWait.length) {
        camWait = camWait.filter(function (w) {
          var near = cam.target.distanceTo(goal.target) < 0.5 && Math.abs(cam.dist - goal.dist) < 1;
          if (near || now >= w.until) { w.res(); return false; }
          return true;
        });
      }
      if (running) {
        if (fx) { fx.bokeh.uniforms.focus.value = cam.dist; fx.comp.render(dt); }
        else renderer.render(scene, camera);
        placeLabels();
      }
    }

    // 「きれい」の ときだけ：光の ぼかし・奥行きの ぼけ
    var fx = null;
    if (kirei && T.EffectComposer) {
      try {
        var comp = new T.EffectComposer(renderer);
        comp.addPass(new T.RenderPass(scene, camera));
        var bokeh = new T.BokehPass(scene, camera, { focus: 150, aperture: 0.00015, maxblur: 0.004 });
        comp.addPass(bokeh);
        var bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), 0.22, 0.5, 0.9);
        comp.addPass(bloom);
        comp.addPass(new T.OutputPass());
        fx = { comp: comp, bokeh: bokeh, bloom: bloom };
      } catch (err) { fx = null; }
    }
    function resize() {
      var w = wrap.clientWidth, h = wrap.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      if (fx) { fx.comp.setSize(w, h); fx.bloom.resolution.set(w / 2, h / 2); }
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      var was = cam.dist === fullDist || goal.follow < 0;
      fitFull();
      if (goal.follow < 0) goal.dist = fullDist;
      if (was && cam.dist === 200) cam.dist = fullDist;
    }
    var ro = global.ResizeObserver ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(wrap); else global.addEventListener('resize', resize);
    resize();
    cam.dist = goal.dist = fullDist;
    cam.target.copy(center);
    raf = requestAnimationFrame(frame);

    // 画面の 上の 位置（その マスが 画面の どこに 見えるか）
    function screenPos(id) {
      var s = board.squares[id];
      var v = new T.Vector3(wx(s.x), 0, wz(s.y)).project(camera);
      var r = cv.getBoundingClientRect();
      return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    }

    function destroy() {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); else global.removeEventListener('resize', resize);
      camWait.forEach(function (w) { w.res(); });
      trains.forEach(function (tr) { if (tr.anim) finishStep(tr); });
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
      });
      if (fx) fx.comp.dispose();
      renderer.dispose();
      if (renderer.forceContextLoss) renderer.forceContextLoss();
      if (cv.parentNode) cv.parentNode.removeChild(cv);
      if (labelLayer.parentNode) labelLayer.parentNode.removeChild(labelLayer);
    }
    function pause(on) { running = !on; }

    return {
      layout: layout, step: step, setWait: setWait, highlight: highlight,
      overview: overview, follow: follow, lookStation: lookStation, screenPos: screenPos, destroy: destroy, pause: pause,
      quality: Q, _scene: scene, _renderer: renderer
    };
  }

  global.SugoMap3D = { supported: supported, load: load, create: create };
})(window);
