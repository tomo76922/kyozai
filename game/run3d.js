// ぴよぴよ ラン：立体（3D）の 見た目（three.js）
// ・three.js は ../shared/three/three.min.js（リポジトリの 中。ほかの 教材と 共通。オフラインで 動く）を、3D を つかう ときだけ 読みこむ
// ・ひよこ・石・池・切り株・どんぐり・はね・ほし・おうち・けしきは、すべて ここで 作る かんたんな 形（ローポリ）。外の 画像や モデルは つかわない
// ・真横から 見る（2.5D）。カメラの むきは かえず、右へ すすむ だけ（回したり ゆらしたり しない）
// ・あそぶ 面（z = 0）は 2D と ぴったり 同じ 大きさ・位置に うつる ように カメラを おく。当たり判定や はやさは game.js の まま
// ・おくの けしきほど カメラから とおいので、しぜんに ゆっくり ながれる（手前の くさ → もり → おか → やま）
// ・がしつ：kirei（きれい：かげあり・こまかい）／futsu（ふつう）／karui（かるい：こまかさと 数を へらす）
//
// つかいかた（game.js から）：
//   PiyoRun3D.supported() … 3D が つかえるか ／ PiyoRun3D.load() → Promise<bool> … three.js を 読みこむ
//   var v = PiyoRun3D.create(親の 要素, { quality, onLost }) … つかえない ときは null
//   v.resize(はば, たかさ) ／ v.render(ようす) ／ v.destroy()
(function (global) {
  'use strict';

  var T = null;   // THREE
  var U = 0.1;            // ゲームの 長さ 1 → 3D の 0.1
  var GROUND = 470, VH = 600;
  var FOV = 30;
  var RAFT_L = 13;   // いかだの ながさ（RAFT_W × U）
  var DIST = (VH / 2 * U) / Math.tan(FOV / 2 * Math.PI / 180);   // カメラから あそぶ 面までの きょり
  var CAM_Y = (GROUND - VH / 2) * U;                              // カメラの 高さ（がめんの まんなか）
  var INK = '#3d3a35';
  var PATH_Z = 13;        // みちの はば（手前と おくに 13ずつ）
  var BACK = 1;           // THREE.BackSide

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

  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- ステージごとの けしき と 光 ----------
  // 1 もり／2 くさはら／3 かわべ／4 ゆうがた／5 ゴールの まえ（目に やさしい おちついた 色）
  var THEMES = [
    { kind: 'forest', sky: ['#b9d7e3', '#e9f0e2'], sun: '#fbeec0', sunPos: [0.62, 0.78], sunR: 34,
      grass: '#8fb97c', grass2: '#7ea86c', path: '#e2cfa9', pathDot: '#cfb98f',
      tree: ['#6f9f68', '#7dac72', '#5f8f5d', '#86b47a'], trunk: '#9c7a58', hill: '#94b886', hill2: '#a6c596',
      mount: '#9fb9c6', snow: '#eef3f4',
      hemi: ['#f6f8f0', '#8a9a70', 1.75], dir: ['#fff4dc', 1.45] },
    { kind: 'meadow', sky: ['#c4def0', '#f5f1e2'], sun: '#fbeec0', sunPos: [0.7, 0.82], sunR: 34,
      grass: '#a5cb88', grass2: '#93bd77', path: '#e8d8ba', pathDot: '#d7c39d',
      tree: ['#86b878', '#94c184', '#7aac6e', '#a0c98c'], trunk: '#a3846a', hill: '#acd093', hill2: '#bcd9a4',
      mount: '#a6c1d2', snow: '#f0f4f6',
      hemi: ['#fbfaf0', '#9aaa7c', 1.8], dir: ['#fff6e0', 1.5] },
    { kind: 'river', sky: ['#bfdde9', '#eef3ea'], sun: '#f8edc4', sunPos: [0.66, 0.8], sunR: 32,
      grass: '#97c287', grass2: '#86b277', path: '#e4d5b7', pathDot: '#d3bf9b',
      tree: ['#78a977', '#86b582', '#6b9c6c', '#90bc88'], trunk: '#9c7c5e', hill: '#9cc28c', hill2: '#b0cfa0',
      mount: '#9ebbcb', snow: '#eef3f5', water: '#93c4e2', water2: '#e3f1fa',
      hemi: ['#f4f8f6', '#8aa08a', 1.8], dir: ['#fff5e2', 1.45] },
    { kind: 'evening', sky: ['#c8a8c0', '#f6d3a6'], sun: '#f7bd7a', sunPos: [0.82, 0.7], sunR: 52,
      grass: '#a3ad78', grass2: '#929d6a', path: '#e3cba6', pathDot: '#d0b48b',
      tree: ['#8c9667', '#7f8b5f', '#9aa36f', '#86905f'], trunk: '#8f7056', hill: '#b3a87e', hill2: '#c2b58c',
      mount: '#b49aac', snow: '#f4e4dc', house: ['#efdcc4', '#c47d68'], win: '#ffd88a',
      hemi: ['#f8d2b2', '#6f6457', 1.55], dir: ['#ffbe80', 1.75] },
    { kind: 'goal', sky: ['#a9d3ec', '#fbf1d8'], sun: '#fbe7a6', sunPos: [0.74, 0.8], sunR: 38,
      grass: '#a3cd87', grass2: '#90bd76', path: '#ead9b9', pathDot: '#d9c5a0',
      tree: ['#86b878', '#93c283', '#79ab6d', '#a0c98c'], trunk: '#a3846a', hill: '#acd194', hill2: '#c0dca8',
      mount: '#a8c4d6', snow: '#f2f6f8', flags: ['#e9a6a0', '#f3cf63', '#a9c7e0', '#b9d6a0', '#d9b8e0'],
      hemi: ['#fffaf0', '#9caa7c', 1.85], dir: ['#fff3d6', 1.55] },
    // ワールド2：2-1 いちごばたけ／2-2 うしの ぼくじょう（なすの 高原）／2-3 すぎなみき（にっこう）
    { kind: 'ichigo', sky: ['#e8cdc6', '#f9f0e6'], sun: '#fbeec0', sunPos: [0.7, 0.8], sunR: 34,
      grass: '#9cc287', grass2: '#89b076', path: '#dcc0a0', pathDot: '#c9a886',
      tree: ['#86b878', '#94c184', '#7aac6e', '#a0c98c'], trunk: '#a3846a', hill: '#b2cf9a', hill2: '#c3dbab',
      mount: '#b4c6d0', snow: '#f2f5f6',
      hemi: ['#fff7f0', '#a09a80', 1.8], dir: ['#fff3e0', 1.5] },
    { kind: 'bokujo', sky: ['#9fcdea', '#eef3e4'], sun: '#fbf0c8', sunPos: [0.8, 0.84], sunR: 32,
      grass: '#a2cb84', grass2: '#8fbb73', path: '#e6d6b4', pathDot: '#d4c09a',
      tree: ['#7fb070', '#8dbd7d', '#73a466', '#9ac68a'], trunk: '#9c7c5e', hill: '#a9d08f', hill2: '#bddca3',
      mount: '#a8bccb', snow: '#e9eef1', barn: ['#ece2cf', '#b8695c'],
      hemi: ['#f6fbff', '#93a57c', 1.85], dir: ['#fff8e8', 1.5] },
    { kind: 'sugi', sky: ['#c3d6cb', '#e9eee0'], sun: '#f6ecc4', sunPos: [0.6, 0.85], sunR: 30,
      grass: '#88ad7d', grass2: '#749a6a', path: '#d8cbb0', pathDot: '#c4b391',
      tree: ['#5f8a66', '#6a9570', '#557f5d', '#73a078'], trunk: '#8c6b52', hill: '#8fb294', hill2: '#a0bfa2',
      mount: '#9fb3b0', snow: '#eef2f0',
      hemi: ['#eef6ee', '#7c8f74', 1.7], dir: ['#fff3d8', 1.35] },
    // 2-4 いかだくだり（たかい がけの けいこく）／2-5 ほたるの トンネル（ゆうがた → よる）
    { kind: 'gorge', sky: ['#bcd9ea', '#eef2ea'], sun: '#f8edc4', sunPos: [0.7, 0.86], sunR: 30,
      grass: '#97bc87', grass2: '#7fa572', path: '#d9cdb3', pathDot: '#c7b996',
      tree: ['#6f9a6c', '#7ca878', '#628d62', '#86b07e'], trunk: '#8c6b52', hill: '#a0bda3', hill2: '#b5c8bc',
      mount: '#a3b8c2', snow: '#eef3f5', water: '#7fb6d8', water2: '#e3f1fa', cliff: ['#ab9f90', '#9a8f82', '#b8ad9f'],
      hemi: ['#f2f6f4', '#85917f', 1.75], dir: ['#fff5e2', 1.45] },
    { kind: 'hotaru', sky: ['#e3b4a3', '#f4d8bc'], night: ['#1d2444', '#3a3d60'], sun: '#f2c48d', sunPos: [0.8, 0.72], sunR: 46,
      grass: '#8fa77a', grass2: '#7a926a', path: '#d8c6a6', pathDot: '#c4b08c',
      tree: ['#6f8a62', '#7b9670', '#627d58', '#86a078'], trunk: '#86684f', hill: '#a3a483', hill2: '#b4b294',
      mount: '#a996a6', snow: '#f1e2da',
      hemi: ['#f6d4ba', '#6c6558', 1.6], dir: ['#ffc58e', 1.6],
      nightHemi: ['#8d9ccc', '#2c2f40', 0.95], nightDir: ['#a9b8e8', 0.45], moon: '#f3efd2' }
  ];
  var FLOWER_COLORS = ['#f2b8c6', '#f3cf63', '#fffdf7', '#d9b8e0', '#f4c29a'];

  // ---------- 作る ----------
  function create(wrap, opts) {
    if (!T || !supported()) return null;
    var Q = (opts && opts.quality) || 'futsu';
    var kirei = Q === 'kirei', karui = Q === 'karui';
    var DENS = karui ? 0.5 : kirei ? 1.25 : 1;   // けしきの 物の 数
    var SEG = karui ? 0 : 1;                     // まるい 形の こまかさ
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: !karui, powerPreference: 'default' });
    } catch (e) { return null; }
    if (!renderer.getContext()) return null;
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, kirei ? 2 : karui ? 1 : 1.5));
    renderer.outputColorSpace = T.SRGBColorSpace;
    if (kirei) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
    var cv = renderer.domElement;
    cv.className = 'cv3';
    cv.setAttribute('aria-hidden', 'true');
    wrap.parentNode.insertBefore(cv, wrap);
    var lost = false;
    cv.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      lost = true;
      if (opts && opts.onLost) setTimeout(opts.onLost, 0);
    });

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(FOV, 1, 1, 2200);
    camera.position.set(0, CAM_Y, DIST);
    scene.add(camera);
    scene.fog = new T.Fog('#ffffff', 220, 1700);

    var hemi = new T.HemisphereLight('#ffffff', '#888888', 1.8);
    scene.add(hemi);
    var sun = new T.DirectionalLight('#ffffff', 1.5);
    scene.add(sun);
    scene.add(sun.target);
    if (kirei) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      var sc = sun.shadow.camera;
      sc.left = -70; sc.right = 70; sc.top = 40; sc.bottom = -40; sc.near = 10; sc.far = 260;
      sun.shadow.bias = -0.0008;
    }

    var mSoft = new T.MeshLambertMaterial({ vertexColors: true });
    var mFlat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    var mLine = new T.MeshBasicMaterial({ color: INK, side: BACK });
    var mBlob = new T.MeshBasicMaterial({ color: '#3d3a35', transparent: true, opacity: 0.16, depthWrite: false });
    var keep = [mSoft, mFlat, mLine, mBlob];   // さいごに すてる もの

    // ---------- 形の どうぐ ----------
    function sph(r, w, h) { return new T.SphereGeometry(r, w, h); }
    function ico(r, d) { return new T.IcosahedronGeometry(r, d); }
    // いくつかの 形を 1つに まとめる（色は 頂点に もたせる。1つの 物を 1回で かける）
    function merge(parts) {
      var n = 0, list = [];
      parts.forEach(function (p) {
        var g = p[0].index ? p[0].toNonIndexed() : p[0];
        list.push([g, new T.Color(p[1])]);
        n += g.attributes.position.count;
      });
      var pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), o = 0;
      list.forEach(function (l) {
        var g = l[0], c = l[1];
        pos.set(g.attributes.position.array, o * 3);
        nor.set(g.attributes.normal.array, o * 3);
        for (var i = 0; i < g.attributes.position.count; i++) {
          col[(o + i) * 3] = c.r; col[(o + i) * 3 + 1] = c.g; col[(o + i) * 3 + 2] = c.b;
        }
        o += g.attributes.position.count;
      });
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
      geo.setAttribute('color', new T.BufferAttribute(col, 3));
      geo.computeBoundingSphere();
      geo.computeBoundingBox();
      return geo;
    }
    // 石らしく すこし でこぼこに する（同じ 場所の 頂点は 同じだけ うごかすので すきまが できない）
    function lumpy(geo, amt, seed) {
      var a = geo.attributes.position;
      for (var i = 0; i < a.count; i++) {
        var x = a.getX(i), y = a.getY(i), z = a.getZ(i);
        var h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed) * 43758.5453;
        h = (h - Math.floor(h)) - 0.5;
        var k = 1 + h * amt;
        a.setXYZ(i, x * k, y * k, z * k);
      }
      geo.computeVertexNormals();
      return geo;
    }
    // ふちどり（うらがえした 少し 大きい 形を こい色で かく。形が はっきり 見える）
    function outline(mesh, k) {
      var bb = mesh.geometry.boundingBox || (mesh.geometry.computeBoundingBox(), mesh.geometry.boundingBox);
      var c = new T.Vector3(); bb.getCenter(c);
      var o = new T.Mesh(mesh.geometry, mLine);
      o.scale.set(1 + k, 1 + k, 1 + k);
      o.position.set(-c.x * k, -c.y * k, -c.z * k);
      mesh.add(o);
      return o;
    }
    function shadowOf(mesh) { if (kirei) mesh.castShadow = true; return mesh; }

    // ---------- 空（カメラに ついていく。いつも 同じ ところに 見える） ----------
    var SKY_D = 2000;
    var skyGeo = new T.PlaneGeometry(1, 1, 1, 2);
    var skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
    skyGeo.setAttribute('color', new T.BufferAttribute(skyCol, 3));
    var sky = new T.Mesh(skyGeo, new T.MeshBasicMaterial({ vertexColors: true, fog: false, depthWrite: false }));
    sky.renderOrder = -10;
    sky.position.set(0, 0, -SKY_D);
    camera.add(sky);
    var sunMat = new T.MeshBasicMaterial({ color: '#ffffff', fog: false, depthWrite: false });
    var haloMat = new T.MeshBasicMaterial({ color: '#ffffff', fog: false, depthWrite: false, transparent: true, opacity: 0.35 });
    var sunDisc = new T.Mesh(new T.CircleGeometry(1, 40), sunMat);
    var sunHalo = new T.Mesh(new T.CircleGeometry(1.45, 40), haloMat);
    sunDisc.renderOrder = sunHalo.renderOrder = -9;
    camera.add(sunHalo); camera.add(sunDisc);
    keep.push(skyGeo, sky.material, sunMat, haloMat, sunDisc.geometry, sunHalo.geometry);

    // ---------- 地面（カメラの 横の うごきに ついていく。いちめん 同じ 色） ----------
    var groundMat = new T.MeshLambertMaterial({ color: '#8fb97c' });
    var ground = new T.Mesh(new T.PlaneGeometry(6000, 1500), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.05, -650);
    ground.receiveShadow = kirei;
    scene.add(ground);
    var pathMat = new T.MeshLambertMaterial({ color: '#e2cfa9' });
    var pathMesh = new T.Mesh(new T.PlaneGeometry(3000, PATH_Z * 2), pathMat);
    pathMesh.rotation.x = -Math.PI / 2;
    pathMesh.position.set(0, 0.02, 0);
    pathMesh.receiveShadow = kirei;
    scene.add(pathMesh);
    var waterMat = new T.MeshLambertMaterial({ color: '#a9cfe3' });
    var water = new T.Mesh(new T.PlaneGeometry(6000, 40), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.05, -52);
    water.visible = false;
    scene.add(water);
    keep.push(groundMat, ground.geometry, pathMat, pathMesh.geometry, waterMat, water.geometry);

    // ---------- けしき（くりかえしの もよう。カメラに あわせて ずらす） ----------
    var aspect = 1.4, builtAspect = 0, themeIdx = -1, lastNight = -1;
    var layers = [], themeTrash = [];
    function visHalf(depth) { return Math.tan(FOV / 2 * Math.PI / 180) * (DIST + depth) * Math.max(aspect, 1.8); }

    // list：{ x, y, z, s or [sx,sy,sz], ry, rz, c(色) } を W の はばに ならべ、2つ ぶん 作る
    function layer(geo, mat, list, W, zFar, drift) {
      var n = list.length;
      if (!n) return;
      // 物の 大きさぶん よけいに 見る（はしで きえたり 出たり しない ように）
      if (!geo.boundingSphere) geo.computeBoundingSphere();
      var pad = 0;
      list.forEach(function (it) {
        var sx = Array.isArray(it.s) ? Math.max(it.s[0], it.s[2]) : (it.s || 1);
        pad = Math.max(pad, sx * (geo.boundingSphere.radius + Math.abs(geo.boundingSphere.center.x)));
      });
      var hw = visHalf(zFar) + pad + 4;
      var copies = Math.ceil(2 * hw / W) + 1;
      var im = new T.InstancedMesh(geo, mat, n * copies);
      var m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), s = new T.Vector3();
      var col = new T.Color();
      for (var k = 0; k < copies; k++) {
        for (var i = 0; i < n; i++) {
          var it = list[i];
          p.set(it.x + k * W, it.y || 0, it.z);
          e.set(it.rx || 0, it.ry || 0, it.rz || 0);
          q.setFromEuler(e);
          if (Array.isArray(it.s)) s.set(it.s[0], it.s[1], it.s[2]); else s.set(it.s || 1, it.s || 1, it.s || 1);
          m4.compose(p, q, s);
          im.setMatrixAt(k * n + i, m4);
          if (it.c) im.setColorAt(k * n + i, col.set(it.c));
        }
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere();
      im.frustumCulled = false;
      var g = new T.Group();
      g.add(im);
      scene.add(g);
      layers.push({ g: g, W: W, hw: hw, drift: drift || 0 });
      themeTrash.push(im);
    }
    function own(geo) { themeTrash.push(geo); return geo; }
    function W_for(zFar) { return Math.ceil(visHalf(zFar) * 2 + 60); }
    function scatter(r, W, n, z0, z1, f) {
      var out = [];
      n = Math.max(1, Math.round(n * DENS));
      for (var i = 0; i < n; i++) {
        var o = f(r, (i + r() * 0.8) / n * W, z0 + (z1 - z0) * r());
        if (o) out.push(o);
      }
      return out;
    }

    // 木（まるい 葉っぱ）
    function roundTree(leaf, trunk, seed) {
      var r = rng(seed), d = SEG;
      var parts = [[new T.CylinderGeometry(0.55, 0.8, 6, 7).translate(0, 3, 0), trunk]];
      parts.push([lumpy(ico(3.4, d), 0.12, seed).translate(0, 8.4, 0), leaf]);
      parts.push([lumpy(ico(2.5, d), 0.12, seed + 1).translate(-2.4 + r(), 6.4, 0.6), leaf]);
      parts.push([lumpy(ico(2.6, d), 0.12, seed + 2).translate(2.4 - r(), 6.6, -0.5), leaf]);
      return own(merge(parts));
    }
    // とがった 木
    function pineTree(leaf, trunk) {
      return own(merge([
        [new T.CylinderGeometry(0.45, 0.6, 3, 6).translate(0, 1.5, 0), trunk],
        [new T.ConeGeometry(3.4, 5, 7).translate(0, 4.6, 0), leaf],
        [new T.ConeGeometry(2.7, 4.4, 7).translate(0, 7.2, 0), leaf],
        [new T.ConeGeometry(1.9, 3.6, 7).translate(0, 9.6, 0), leaf]
      ]));
    }
    function bush(color) {
      return own(merge([
        [ico(1.6, SEG).scale(1, 0.8, 1).translate(0, 0.9, 0), color],
        [ico(1.2, SEG).scale(1, 0.8, 1).translate(-1.5, 0.6, 0.3), color],
        [ico(1.1, SEG).scale(1, 0.8, 1).translate(1.5, 0.55, -0.2), color]
      ]));
    }
    function tuft(color) {
      var g = [];
      [[-0.35, 1.1, 0.25], [0, 1.5, 0], [0.35, 1.0, -0.25]].forEach(function (b) {
        g.push([new T.ConeGeometry(0.22, b[1], 4).translate(0, b[1] / 2, 0).rotateZ(b[2]).translate(b[0], 0, 0), color]);
      });
      return own(merge(g));
    }
    function flowerHead() {
      return own(merge([
        [ico(0.5, 0).scale(1, 0.55, 1).translate(0, 1.3, 0), '#ffffff'],
        [new T.CylinderGeometry(0.06, 0.06, 1.3, 4).translate(0, 0.65, 0), '#c8d9b8']
      ]));
    }
    function mountain(color, snow) {
      return own(merge([
        [new T.ConeGeometry(1, 1, 7).translate(0, 0.5, 0), color],
        [new T.ConeGeometry(0.3, 0.3, 7).translate(0, 0.86, 0), snow]
      ]));
    }
    function cloudGeo() {
      return own(merge([
        [ico(5, SEG).scale(1.6, 0.8, 1), '#ffffff'],
        [ico(4, SEG).scale(1.2, 0.9, 1).translate(-5.5, -0.8, 1), '#ffffff'],
        [ico(4.4, SEG).scale(1.2, 1, 1).translate(4, 1.8, -1), '#ffffff']
      ]));
    }

    function clearTheme() {
      layers.forEach(function (l) { scene.remove(l.g); });
      themeTrash.forEach(function (o) { if (o.dispose) o.dispose(); });
      layers = []; themeTrash = [];
    }

    function buildTheme(ti) {
      clearTheme();
      var th = THEMES[ti];
      themeIdx = ti;
      builtAspect = Math.max(aspect, 1.8);
      var r = rng(1000 + ti * 77);
      var W, list;

      // 空・光
      var c0 = new T.Color(th.sky[0]), c1 = new T.Color(th.sky[1]);
      // 上・まんなか・下（まんなかが 地平線）
      [c0, c0, c1, c1, c1, c1].forEach(function (c, i) { skyCol[i * 3] = c.r; skyCol[i * 3 + 1] = c.g; skyCol[i * 3 + 2] = c.b; });
      skyGeo.attributes.color.needsUpdate = true;
      scene.fog.color.set(th.sky[1]);
      hemi.color.set(th.hemi[0]); hemi.groundColor.set(th.hemi[1]); hemi.intensity = th.hemi[2];
      sun.color.set(th.dir[0]); sun.intensity = th.dir[1];
      sunMat.color.set(th.sun); haloMat.color.set(th.sun);
      groundMat.color.set(th.grass);
      pathMat.color.set(th.path);
      water.visible = th.kind === 'river' || th.kind === 'gorge';
      lastNight = -1;
      if (th.water) waterMat.color.set(th.water);
      placeSky();

      // とおくの 山（いちばん おく。ゆっくり ながれる）
      W = W_for(1050);
      list = scatter(r, W, 9, -780, -1000, function (r, x, z) {
        var h = 110 + r() * 110;
        return { x: x, z: z, s: [90 + r() * 70, h, 80 + r() * 40], ry: r() * 3 };
      });
      layer(mountain(th.mount, th.snow), mFlat, list, W, 1000);

      // くも（ゆっくり うごく）
      W = W_for(900);
      var cg = cloudGeo();
      var cm = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#bdbdbd', fog: false });
      themeTrash.push(cm);
      list = scatter(r, W, 6, -700, -880, function (r, x, z) {
        return { x: x, y: 95 + r() * 90, z: z, s: 1.6 + r() * 1.4 };
      });
      layer(cg, cm, list, W, 880, 2.2);

      // おか（2れつ）
      var hillGeo = own(merge([[lumpy(ico(1, 1 + SEG), 0.05, 9), '#ffffff']]));
      W = W_for(560);
      list = scatter(r, W, 14, -380, -560, function (r, x, z) {
        return { x: x, y: -8, z: z, s: [55 + r() * 40, 26 + r() * 20, 40], c: r() < 0.5 ? th.hill : th.hill2 };
      });
      layer(hillGeo, mSoft, list, W, 560);
      W = W_for(340);
      list = scatter(r, W, 14, -230, -330, function (r, x, z) {
        return { x: x, y: -6, z: z, s: [38 + r() * 30, 14 + r() * 12, 26], c: r() < 0.5 ? th.hill2 : th.hill };
      });
      layer(hillGeo, mSoft, list, W, 330);

      var trees = th.tree.map(function (c, i) { return roundTree(c, th.trunk, 50 + i); });
      var pines = th.tree.slice(0, 2).map(function (c) { return pineTree(c, th.trunk); });
      function treeRow(n, z0, z1, sMin, sMax, pineRate, gap) {
        var Wt = W_for(-z1);
        var byKind = trees.concat(pines).map(function () { return []; });
        scatter(r, Wt, n, z0, z1, function (r, x, z) {
          if (gap && r() < gap) return null;
          var k = r() < pineRate ? trees.length + Math.floor(r() * pines.length) : Math.floor(r() * trees.length);
          byKind[k].push({ x: x, z: z, s: sMin + r() * (sMax - sMin), ry: r() * 6 });
          return null;
        });
        trees.concat(pines).forEach(function (g, k) { layer(g, mSoft, byKind[k], Wt, -z1); });
      }

      var grassTuft = tuft(th.grass2);
      var fh = flowerHead();
      function flowers(n, z0, z1, s) {
        var Wf = W_for(Math.max(10, -z1));
        layer(fh, mSoft, scatter(r, Wf, n, z0, z1, function (r, x, z) {
          return { x: x, z: z, s: s * (0.8 + r() * 0.4), ry: r() * 6, c: FLOWER_COLORS[Math.floor(r() * FLOWER_COLORS.length)] };
        }), Wf, Math.max(10, -z1));
      }
      function tufts(n, z0, z1, s) {
        var Wg = W_for(Math.max(10, -z1));
        layer(grassTuft, mSoft, scatter(r, Wg, n, z0, z1, function (r, x, z) {
          return { x: x, z: z, s: s * (0.7 + r() * 0.6), ry: r() * 6 };
        }), Wg, Math.max(10, -z1));
      }

      // 手前の くさ（いちばん はやく ながれる。ひくくして あそぶ ところに かからない）
      tufts(110, 17, 50, 1.0);
      // みちの ふち
      var edge = own(merge([[ico(0.9, 0).scale(1.4, 0.45, 1), th.grass2]]));
      var We = W_for(10);
      layer(edge, mSoft, scatter(r, We, 90, -PATH_Z - 0.6, -PATH_Z - 0.2, function (r, x, z) {
        return { x: x, y: 0, z: z, s: 0.8 + r() * 0.6, ry: r() * 6 };
      }), We, 10);
      layer(edge, mSoft, scatter(r, We, 90, PATH_Z + 0.2, PATH_Z + 0.6, function (r, x, z) {
        return { x: x, y: 0, z: z, s: 0.8 + r() * 0.6, ry: r() * 6 };
      }), We, 10);
      // みちの こいしの もよう
      var dot = own(merge([[ico(0.5, 0).scale(1.5, 0.2, 0.9), th.pathDot]]));
      layer(dot, mSoft, scatter(r, We, 60, -PATH_Z + 1, PATH_Z - 1, function (r, x, z) {
        return { x: x, y: 0.02, z: z, s: 0.7 + r() * 0.8, ry: r() * 6 };
      }), We, 10);

      if (th.kind === 'forest') {
        // もり：木が たくさん。おくへ 何れつも
        treeRow(24, -26, -50, 1.3, 1.8, 0.35);
        treeRow(40, -64, -130, 1.6, 2.3, 0.45);
        treeRow(50, -150, -230, 2.0, 2.8, 0.5);
        // きのこ
        var mush = own(merge([
          [new T.CylinderGeometry(0.28, 0.36, 0.9, 6).translate(0, 0.45, 0), '#f4ead6'],
          [sph(0.75, 8, 5).scale(1, 0.6, 1).translate(0, 1.0, 0), '#c98a6c']
        ]));
        var Wm = W_for(30);
        layer(mush, mSoft, scatter(r, Wm, 18, -15, -22, function (r, x, z) { return { x: x, z: z, s: 0.8 + r() * 0.6 }; }), Wm, 30);
        layer(bush(th.tree[2]), mSoft, scatter(r, Wm, 14, -16, -24, function (r, x, z) { return { x: x, z: z, s: 0.9 + r() * 0.5, ry: r() * 6 }; }), Wm, 30);
        tufts(40, -15, -22, 1.0);
      } else if (th.kind === 'meadow') {
        // くさはら：ひろく ひらけて、花が いっぱい。さく と ぽつんと 木
        flowers(70, 16, 40, 1.0);
        flowers(70, -15, -40, 1.1);
        var Wb = W_for(60);
        layer(bush(th.tree[3]), mSoft, scatter(r, Wb, 10, -30, -60, function (r, x, z) { return { x: x, z: z, s: 1 + r() * 0.6, ry: r() * 6 }; }), Wb, 60);
        treeRow(8, -70, -160, 1.2, 1.7, 0, 0);
        // さく
        var Wfz = 6;
        var post = own(merge([
          [new T.BoxGeometry(0.5, 3, 0.5).translate(0, 1.5, 0), '#c9ab86'],
          [new T.BoxGeometry(Wfz, 0.35, 0.25).translate(Wfz / 2, 2.3, 0), '#d8bd98'],
          [new T.BoxGeometry(Wfz, 0.35, 0.25).translate(Wfz / 2, 1.2, 0), '#d8bd98']
        ]));
        var Wp = Math.ceil(W_for(40) / Wfz) * Wfz, plist = [];
        for (var px = 0; px < Wp; px += Wfz) plist.push({ x: px, z: -36 });
        layer(post, mSoft, plist, Wp, 40);
        tufts(30, -15, -30, 1.1);
      } else if (th.kind === 'river') {
        // かわべ：みちの おくを 川が ながれる（池より ずっと あかるい 水色）
        var shine = own(merge([[new T.BoxGeometry(3, 0.05, 0.35), th.water2]]));
        var Wr = W_for(75);
        layer(shine, mSoft, scatter(r, Wr, 40, -35, -70, function (r, x, z) { return { x: x, y: 0.1, z: z, s: [0.7 + r(), 1, 1] }; }), Wr, 75, 6);
        // あし（くさ）
        var reed = own(merge([
          [new T.ConeGeometry(0.16, 4.5, 4).translate(0, 2.25, 0), th.grass2],
          [new T.ConeGeometry(0.14, 3.6, 4).translate(0, 1.8, 0).rotateZ(0.2).translate(0.4, 0, 0.2), th.grass2],
          [new T.CylinderGeometry(0.28, 0.28, 1.1, 6).translate(0, 4.4, 0), '#a7825e']
        ]));
        layer(reed, mSoft, scatter(r, Wr, 34, -29, -33, function (r, x, z) { return r() < 0.4 ? null : { x: x, z: z, s: 0.8 + r() * 0.5, ry: r() * 6 }; }), Wr, 75);
        var rock = own(merge([[lumpy(ico(1, 0), 0.25, 3).scale(1.3, 0.7, 1), '#b6b2a8']]));
        layer(rock, mFlat, scatter(r, Wr, 24, -71, -75, function (r, x, z) { return { x: x, z: z, s: 0.8 + r() * 1.2, ry: r() * 6 }; }), Wr, 75);
        layer(rock, mFlat, scatter(r, Wr, 16, -28, -31, function (r, x, z) { return { x: x, z: z, s: 0.6 + r() * 0.8, ry: r() * 6 }; }), Wr, 75);
        treeRow(30, -80, -150, 1.1, 1.6, 0.3);
        treeRow(30, -160, -230, 1.3, 1.8, 0.4);
        tufts(40, -15, -27, 1.0);
        flowers(30, 16, 40, 0.9);
      } else if (th.kind === 'evening') {
        // ゆうがた：あたたかい 光。とおくの おうちに あかりが ともる
        treeRow(14, -26, -50, 1.0, 1.4, 0.3, 0.3);
        treeRow(26, -70, -140, 1.2, 1.7, 0.4);
        var hc = th.house;
        var house = own(merge([
          [new T.BoxGeometry(8, 6, 6).translate(0, 3, 0), hc[0]],
          [new T.ConeGeometry(6.6, 4, 4).rotateY(Math.PI / 4).scale(1, 1, 0.8).translate(0, 8, 0), hc[1]]
        ]));
        var Wh = W_for(260), hl = [], wl = [];
        scatter(r, Wh, 7, -170, -250, function (r, x, z) {
          var s = 1.4 + r() * 0.6;
          hl.push({ x: x, z: z, s: s });
          wl.push({ x: x - 1.6 * s, y: 3.2 * s, z: z + 3.05 * s, s: s });
          wl.push({ x: x + 1.6 * s, y: 3.2 * s, z: z + 3.05 * s, s: s });
          return null;
        });
        layer(house, mSoft, hl, Wh, 260);
        var winMat = new T.MeshBasicMaterial({ color: th.win });
        themeTrash.push(winMat);
        layer(own(new T.PlaneGeometry(1.4, 1.4)), winMat, wl, Wh, 260);
        tufts(40, -15, -24, 1.2);
        flowers(20, 16, 40, 0.9);
      } else if (th.kind === 'ichigo') {
        // いちごばたけ：ビニールハウスが ならび、みちの まえと うしろに いちごの うね
        var ghMat = new T.MeshLambertMaterial({ color: '#eef5f6', emissive: '#4a5052', transparent: true, opacity: 0.86, side: 2, depthWrite: false });
        themeTrash.push(ghMat);
        // かまぼこ形（よこ むき。みちと おなじ むきに のびる）
        var gh = own(new T.CylinderGeometry(5, 5, 16, karui ? 10 : 16, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateY(Math.PI / 2));
        var ghParts = [[new T.BoxGeometry(14, 1.2, 8).translate(0, 0.6, 0), '#8fbf7a']];
        for (var gk = -2; gk <= 2; gk++) ghParts.push([new T.CylinderGeometry(5.08, 5.08, 0.3, 12, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateY(Math.PI / 2).translate(gk * 3.8, 0, 0), '#c3cfd0']);
        var ghIn = own(merge(ghParts));
        var Wg2 = W_for(110), ghl = [];
        scatter(r, Wg2, 12, -32, -80, function (r, x, z) { ghl.push({ x: x, z: z, s: [1.7 + r() * 0.3, 1.5 + r() * 0.2, 1.3] }); return null; });
        layer(ghIn, mSoft, ghl, Wg2, 110);
        layer(gh, ghMat, ghl, Wg2, 110);
        // いちごの うね（つちの もりあがり・はっぱ・あかい いちご）
        var ridge = own(merge([
          [new T.CylinderGeometry(1.3, 1.3, 6, 8, 1, false, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 0.8, 1), '#c99f7c'],
          [ico(0.9, 0).scale(1.2, 0.7, 1).translate(-1.5, 1.2, 0), '#79a56c'],
          [ico(0.9, 0).scale(1.2, 0.7, 1).translate(1.5, 1.25, 0.2), '#86b077'],
          [sph(0.32, 6, 4).scale(1, 1.2, 1).translate(-0.8, 0.9, 0.9), '#e0605a'],
          [sph(0.32, 6, 4).scale(1, 1.2, 1).translate(2.2, 0.85, 0.85), '#e0605a']
        ]));
        var Wr2 = 6, rl2 = [], rf2 = [];
        var Wrr = Math.ceil(W_for(30) / Wr2) * Wr2;
        for (var rx2 = 0; rx2 < Wrr; rx2 += Wr2) { rl2.push({ x: rx2, z: -13 }); rl2.push({ x: rx2 + 3, z: -19 }); rf2.push({ x: rx2, z: 16 }); }
        layer(ridge, mSoft, rl2, Wrr, 30);
        layer(ridge, mSoft, rf2, Wrr, 30);
        treeRow(10, -120, -200, 1.2, 1.7, 0.2);
        flowers(20, 22, 40, 0.9);
      } else if (th.kind === 'bokujo') {
        // うしの ぼくじょう：しろい さく・あかい やねの 牛舎と サイロ・のんびり した うし・まるい ほしくさ
        var Wfz2 = 6;
        var post2 = own(merge([
          [new T.BoxGeometry(0.5, 3, 0.5).translate(0, 1.5, 0), '#f3ece0'],
          [new T.BoxGeometry(Wfz2, 0.35, 0.25).translate(Wfz2 / 2, 2.3, 0), '#f6f1e8'],
          [new T.BoxGeometry(Wfz2, 0.35, 0.25).translate(Wfz2 / 2, 1.2, 0), '#f6f1e8']
        ]));
        var Wp2 = Math.ceil(W_for(30) / Wfz2) * Wfz2, pl2 = [];
        for (var px2 = 0; px2 < Wp2; px2 += Wfz2) pl2.push({ x: px2, z: -24 });
        layer(post2, mSoft, pl2, Wp2, 30);
        var bc = th.barn;
        var barn = own(merge([
          [new T.BoxGeometry(12, 7, 8).translate(0, 3.5, 0), bc[0]],
          [new T.CylinderGeometry(5.2, 5.2, 8.4, 3).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).scale(1.25, 0.6, 1).translate(0, 8.6, 0), bc[1]],
          [new T.BoxGeometry(3.4, 4.6, 0.3).translate(0, 2.3, 4.05), '#a5584c'],
          [new T.CylinderGeometry(2.2, 2.2, 13, 12).translate(9.5, 6.5, 0), '#ddd8cc'],
          [sph(2.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(9.5, 13, 0), '#9fb2be']
        ]));
        var Wbn = W_for(220);
        layer(barn, mSoft, scatter(r, Wbn, 4, -130, -200, function (r, x, z) { return { x: x, z: z, s: 1.3 + r() * 0.4 }; }), Wbn, 220);
        // とおくで くさを たべる うし（あそびの うしと おなじ 形を 小さく）
        var Wcw = W_for(100);
        layer(G.cow, mSoft, scatter(r, Wcw, 10, -40, -95, function (r, x, z) { return { x: x, z: z, s: 0.8 + r() * 0.3, ry: r() < 0.5 ? 0.3 : Math.PI - 0.3 }; }), Wcw, 100);
        var bale = own(merge([[new T.CylinderGeometry(1.8, 1.8, 2.2, 12).rotateX(Math.PI / 2).translate(0, 1.8, 0), '#e8cf8a'],
          [new T.CylinderGeometry(1.0, 1.0, 2.25, 12).rotateX(Math.PI / 2).translate(0, 1.8, 0), '#d6b86c']]));
        layer(bale, mSoft, scatter(r, Wcw, 8, -30, -70, function (r, x, z) { return r() < 0.3 ? null : { x: x, z: z, s: 0.9 + r() * 0.3, ry: r() * 0.8 }; }), Wcw, 100);
        treeRow(8, -110, -200, 1.2, 1.7, 0.1, 0.3);
        flowers(30, 16, 40, 0.9);
        tufts(30, -15, -22, 1.0);
      } else if (th.kind === 'gorge') {
        // けいこく：りょうがわに たかい がけ。がけの 上に 木。おくを 川が ながれる
        var cliff = own(merge([
          [lumpy(new T.BoxGeometry(1, 1, 1, 3, 4, 2), 0.16, 5).translate(0, 0.5, 0), th.cliff[0]],
          [lumpy(new T.BoxGeometry(0.8, 0.25, 0.8, 2, 1, 2), 0.2, 6).translate(0.1, 0.98, 0), '#86ad78']
        ]));
        var Wcl = W_for(150);
        layer(cliff, mFlat, scatter(r, Wcl, 14, -95, -130, function (r, x, z) {
          return { x: x, z: z, y: -2, s: [26 + r() * 18, 26 + r() * 26, 18 + r() * 8], ry: (r() - 0.5) * 0.4 };
        }), Wcl, 150);
        var Wcl2 = W_for(280);
        var cliffFar = own(merge([
          [lumpy(new T.BoxGeometry(1, 1, 1, 3, 4, 2), 0.16, 8).translate(0, 0.5, 0), th.hill2],
          [lumpy(new T.BoxGeometry(0.8, 0.25, 0.8, 2, 1, 2), 0.2, 9).translate(0.1, 0.98, 0), th.hill]
        ]));
        layer(cliffFar, mFlat, scatter(r, Wcl2, 16, -190, -260, function (r, x, z) {
          return { x: x, z: z, y: -4, s: [45 + r() * 30, 60 + r() * 50, 30], ry: (r() - 0.5) * 0.3 };
        }), Wcl2, 280);
        var shine2 = own(merge([[new T.BoxGeometry(3, 0.05, 0.35), th.water2]]));
        var Wr3 = W_for(75);
        layer(shine2, mSoft, scatter(r, Wr3, 40, -35, -68, function (r, x, z) { return { x: x, y: 0.1, z: z, s: [0.7 + r(), 1, 1] }; }), Wr3, 75, 10);
        var rock2 = own(merge([[lumpy(ico(1, 0), 0.25, 3).scale(1.3, 0.7, 1), '#b6b2a8']]));
        layer(rock2, mFlat, scatter(r, Wr3, 24, -28, -32, function (r, x, z) { return { x: x, z: z, s: 0.7 + r() * 0.9, ry: r() * 6 }; }), Wr3, 75);
        treeRow(18, -140, -170, 1.2, 1.7, 0.6);
        tufts(40, -15, -26, 1.0);
        flowers(20, 16, 40, 0.8);
      } else if (th.kind === 'hotaru') {
        // ほたるの さと：ゆうがたの 林と しずかな 田んぼの あぜ
        treeRow(16, -26, -50, 1.0, 1.5, 0.3, 0.3);
        treeRow(30, -70, -140, 1.2, 1.8, 0.4);
        treeRow(40, -150, -230, 1.4, 2.0, 0.5);
        var Wb2 = W_for(40);
        layer(bush(th.tree[2]), mSoft, scatter(r, Wb2, 12, -16, -24, function (r, x, z) { return { x: x, z: z, s: 0.9 + r() * 0.5, ry: r() * 6 }; }), Wb2, 40);
        tufts(50, -15, -24, 1.1);
        tufts(40, 16, 30, 1.0);
      } else if (th.kind === 'sugi') {
        // すぎなみき：まっすぐ 高い すぎが ならぶ しずかな みち。こもれびと いしどうろう
        var cedar = own(merge([
          [new T.CylinderGeometry(0.75, 1.15, 30, 8).translate(0, 15, 0), th.trunk],
          [new T.ConeGeometry(3.2, 7, 8).translate(0, 22, 0), th.tree[2]],
          [new T.ConeGeometry(2.7, 6.5, 8).translate(0, 26.5, 0), th.tree[0]],
          [new T.ConeGeometry(2.0, 6, 8).translate(0, 30.5, 0), th.tree[1]],
          [new T.ConeGeometry(1.2, 4.5, 8).translate(0, 34, 0), th.tree[0]]
        ]));
        function cedarRow(n, z0, z1, sMin, sMax) {
          var Wc = W_for(-z1);
          layer(cedar, mSoft, scatter(r, Wc, n, z0, z1, function (r, x, z) { return { x: x, z: z, s: sMin + r() * (sMax - sMin), ry: r() * 6 }; }), Wc, -z1);
        }
        cedarRow(22, -13, -18, 0.95, 1.15);
        cedarRow(30, -30, -55, 1.0, 1.25);
        cedarRow(40, -70, -140, 1.1, 1.4);
        cedarRow(50, -160, -260, 1.3, 1.6);
        var lantern = own(merge([
          [new T.BoxGeometry(1.4, 0.4, 1.4).translate(0, 0.2, 0), '#b9b6ad'],
          [new T.CylinderGeometry(0.35, 0.45, 2.2, 6).translate(0, 1.5, 0), '#b9b6ad'],
          [new T.BoxGeometry(1.5, 1.1, 1.5).translate(0, 3.1, 0), '#cfccc2'],
          [new T.ConeGeometry(1.4, 0.9, 4).rotateY(Math.PI / 4).translate(0, 4.1, 0), '#a9a69c']
        ]));
        var Wl = W_for(20);
        layer(lantern, mFlat, scatter(r, Wl, 8, -10, -11, function (r, x, z) { return { x: x, z: z, s: 0.9 }; }), Wl, 20);
        // こもれび（ななめの やさしい 光）
        var beamMat = new T.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0.16, depthWrite: false, side: 2 });
        themeTrash.push(beamMat);
        var Wbm = W_for(40);
        layer(own(new T.PlaneGeometry(3, 46).translate(0, 23, 0)), beamMat, scatter(r, Wbm, 6, -20, -35, function (r, x, z) { return { x: x, z: z, rz: -0.35 }; }), Wbm, 40);
        tufts(50, -10, -14, 0.9);
        tufts(30, 16, 30, 1.0);
      } else {
        // ゴールの まえ：いろとりどりの はた・ふうせん・花
        flowers(60, 16, 40, 1.0);
        flowers(50, -15, -30, 1.1);
        treeRow(18, -50, -120, 1.1, 1.6, 0.2);
        treeRow(24, -140, -220, 1.3, 1.8, 0.35);
        var span = 24, Wq = Math.ceil(W_for(45) / span) * span, FZ = -40;
        var pole = own(merge([[new T.CylinderGeometry(0.22, 0.25, 9, 6).translate(0, 4.5, 0), '#c9ab86'],
          [sph(0.45, 8, 6).translate(0, 9.1, 0), '#f3cf63']]));
        var rope = own(merge([[new T.BoxGeometry(span, 0.1, 0.1).translate(span / 2, 0, 0), '#9b8a73']]));
        var flag = own(new T.CircleGeometry(1.1, 3).rotateZ(-Math.PI / 2));
        var pl = [], rl = [], fl = [];
        for (var q = 0; q < Wq; q += span) {
          pl.push({ x: q, z: FZ });
          rl.push({ x: q, y: 7.6, z: FZ });
          for (var f = 1; f < 8; f++) {
            var u = f / 8, sag = Math.sin(u * Math.PI) * 1.8;
            fl.push({ x: q + u * span, y: 8.0 - sag - 0.9, z: FZ + 0.1, s: 0.9, c: th.flags[(q / span * 7 + f) % th.flags.length] });
          }
        }
        layer(pole, mSoft, pl, Wq, 45);
        var flagMat = new T.MeshLambertMaterial({ color: '#ffffff', side: 2 });
        themeTrash.push(flagMat);
        layer(flag, flagMat, fl, Wq, 45);
        // ひもは すこし たるむ（2本に わける）
        var rope2 = rl.map(function (o) { return { x: o.x, y: 7.0, z: o.z, s: [0.5, 1, 1], rz: -0.14 }; })
          .concat(rl.map(function (o) { return { x: o.x + span, y: 7.0, z: o.z, s: [0.5, 1, 1], rz: Math.PI + 0.14 }; }));
        layer(rope, mSoft, rope2, Wq, 45);
        // ふうせん
        var bal = own(merge([[sph(1.4, 10, 8).scale(1, 1.2, 1).translate(0, 9, 0), '#ffffff'],
          [new T.CylinderGeometry(0.04, 0.04, 7.5, 3).translate(0, 4.2, 0), '#ffffff']]));
        var Wbl = W_for(80);
        layer(bal, mSoft, scatter(r, Wbl, 10, -45, -80, function (r, x, z) {
          return { x: x, y: 6 + r() * 6, z: z, s: 1 + r() * 0.3, c: th.flags[Math.floor(r() * th.flags.length)] };
        }), Wbl, 80);
        tufts(30, -15, -24, 1.0);
      }
    }

    function placeSky() {
      var th = themeIdx >= 0 ? THEMES[themeIdx] : THEMES[0];
      var hh = Math.tan(FOV / 2 * Math.PI / 180) * SKY_D;   // 空の 板の はんぶんの 高さ
      sky.scale.set(hh * 2 * aspect * 1.1, hh * 2.2, 1);
      var unit = hh / 300;   // がめんの 1（たて 600）
      sunDisc.position.set((th.sunPos[0] - 0.5) * 600 * aspect * unit, (th.sunPos[1] - 0.5) * 600 * unit, -SKY_D + 5);
      sunDisc.scale.setScalar(th.sunR * unit);
      sunHalo.position.copy(sunDisc.position); sunHalo.position.z -= 1;
      sunHalo.scale.setScalar(th.sunR * unit);
    }

    // ---------- ひよこ（main：あそぶ ひよこ。ほかは まいごの ちいさい ひよこ） ----------
    function makeChick(main) {
      var root = new T.Group();
      var body = new T.Group();
      root.add(body);
      var mY = new T.MeshLambertMaterial({ color: '#f7d667', emissive: '#000000' });
      var mY2 = new T.MeshLambertMaterial({ color: '#fbe7a1', emissive: '#000000' });
      var mW = new T.MeshLambertMaterial({ color: '#efc552', emissive: '#000000' });
      var mWhite = new T.MeshLambertMaterial({ color: '#fffdf7' });
      var mBeak = new T.MeshLambertMaterial({ color: '#e8a24a' });
      var mLeg = new T.MeshLambertMaterial({ color: '#d99a4c' });
      var mEye = new T.MeshBasicMaterial({ color: INK });
      var mHi = new T.MeshBasicMaterial({ color: '#fffdf7' });
      var mCheek = new T.MeshLambertMaterial({ color: '#efa49c' });
      keep.push(mY, mY2, mW, mWhite, mBeak, mLeg, mEye, mHi, mCheek);
      var seg = karui || !main ? [14, 10] : [22, 16];
      function add(parent, geo, mat, x, y, z) {
        var m = new T.Mesh(geo, mat);
        m.position.set(x || 0, y || 0, z || 0);
        parent.add(m);
        keep.push(geo);
        return m;
      }
      var torso = add(body, sph(1, seg[0], seg[1]).scale(2.5, 2.3, 2.1).translate(0, 3.0, 0), mY);
      shadowOf(torso);
      outline(torso, 0.06);
      add(body, sph(1, seg[0], seg[1]).scale(1.6, 1.25, 1.75).translate(0.85, 2.25, 0), mY2);
      var tail = add(body, new T.ConeGeometry(0.6, 1.4, 6), mY, -2.55, 3.55, 0);
      tail.rotation.z = 1.22;
      [[-0.25, 0.3], [0.25, -0.35]].forEach(function (t) {
        var c = add(body, new T.ConeGeometry(0.16, 1.1, 5), mW, t[0], 5.6, 0);
        c.rotation.z = t[1];
      });
      var beak = add(body, new T.ConeGeometry(0.46, 1.15, 8), mBeak, 2.75, 3.15, 0);
      beak.rotation.z = -Math.PI / 2;
      var eyes = [], his = [];
      [1, -1].forEach(function (sd) {
        var e = add(body, sph(0.36, 10, 8).scale(0.8, 1, 0.55), mEye, 1.05, 3.65, 1.72 * sd);
        eyes.push(e);
        his.push(add(body, sph(0.12, 6, 4), mHi, 1.18, 3.8, 1.92 * sd));
        add(body, sph(1, 8, 6).scale(0.5, 0.3, 0.18), mCheek, 1.35, 2.55, 1.66 * sd);
      });
      var wings = [];
      [1, -1].forEach(function (sd) {
        var piv = new T.Group();
        piv.position.set(-0.3, 3.25, 2.0 * sd);
        body.add(piv);
        var w = add(piv, sph(1, 12, 8).scale(1.3, 0.78, 0.32).translate(-0.95, -0.15, 0), mW);
        shadowOf(w);
        wings.push({ piv: piv, mesh: w, sd: sd });
      });
      var legs = [];
      [[0.55, 0.62], [-0.45, -0.62]].forEach(function (l) {
        var piv = new T.Group();
        piv.position.set(l[0], 1.0, l[1]);
        root.add(piv);
        add(piv, new T.CylinderGeometry(0.15, 0.15, 1.0, 6).translate(0, -0.5, 0), mLeg);
        add(piv, sph(1, 8, 6).scale(0.48, 0.16, 0.32).translate(0.22, -1.0, 0), mLeg);
        legs.push(piv);
      });
      // ほしの ときの ひかり（うしろがわ だけ かくので、ひよこに かぶらない）
      var glowMat = new T.MeshBasicMaterial({ color: '#fdeeaa', transparent: true, opacity: 0.5, side: BACK, depthWrite: false });
      keep.push(glowMat);
      var glow = add(root, sph(4.4, main ? 20 : 8, main ? 14 : 6), glowMat, 0, 3.0, 0);
      glow.visible = false;
      // はね の パワーアップ：あたまに しろい はね
      var hfeather = new T.Group();
      hfeather.position.set(-0.9, 5.4, 0.3);
      hfeather.rotation.z = 0.9;
      body.add(hfeather);
      add(hfeather, sph(1, 10, 6).scale(0.42, 1.25, 0.12).translate(0, 1.0, 0), mWhite);
      hfeather.visible = false;
      if (!main) { mY.color.set('#f9df7c'); }

      var blob = new T.Mesh(new T.CircleGeometry(1, 20), mBlob);
      blob.rotation.x = -Math.PI / 2;
      keep.push(blob.geometry);
      scene.add(blob);
      blob.visible = !kirei;
      scene.add(root);

      var dim = new T.Color('#000000'), starCol = new T.Color('#6a5414');
      function pose(o) {
        var air = o.air, t = o.t;
        root.position.set(o.x * U, (GROUND - o.y) * U, o.z || 0);
        var vis = o.alpha, csc = o.s || 1;
        root.visible = o.visible && vis > 0.02;
        root.scale.setScalar(Math.max(vis, 0.02) * csc);
        root.rotation.y = o.flip ? Math.PI : 0;
        var lift = (GROUND - o.y) * U;
        var sh = clamp(1 - lift / 30, 0.3, 1);
        blob.position.set(o.x * U, 0.06, o.z || 0);
        blob.scale.set(2.4 * sh * vis * csc, 1.6 * sh * vis * csc, 1);
        blob.visible = !kirei && root.visible;

        var bob = air ? 0 : Math.abs(Math.sin(o.phase)) * 0.3;
        var sq = o.squash > 0 ? 1 + o.squash * 1.2 : 1;
        var stretch = air ? clamp(1 + (-o.vy) / 6000, 0.92, 1.1) : 1;
        var wob = o.hit ? Math.sin(o.hit.t * 18) * 0.12 * Math.max(0, 1 - o.hit.t * 1.6) : 0;
        body.position.y = bob;
        body.rotation.z = -wob;
        body.scale.set(sq / stretch, stretch / sq, sq / stretch);

        // あし：はしるときは かわりばんこに うごく。そらでは そろえて まげる
        if (air || o.hit) {
          legs[0].rotation.z = 0.5; legs[1].rotation.z = 0.35;
        } else {
          var l = Math.sin(o.phase) * 0.75;
          legs[0].rotation.z = l; legs[1].rotation.z = -l;
        }
        // はね：ジャンプの ときは パタパタ
        var fe = o.feather > 0;
        var flap = air ? Math.sin(t * (fe ? 30 : 22)) * 0.75 : Math.sin(o.phase) * 0.15;
        wings.forEach(function (w) {
          w.piv.rotation.z = -0.15 + flap;
          w.piv.rotation.x = air ? -w.sd * (0.35 + Math.abs(flap) * 0.6) : 0;
          var k = fe ? 1.35 : 1;
          w.mesh.scale.set(k, k, 1);
        });
        mW.color.set(fe ? '#fffdf7' : '#efc552');
        hfeather.visible = fe;

        // め：ぶつかった ときは ぎゅっと とじる
        var shut = o.hit && o.hit.t < 0.6;
        eyes.forEach(function (e) { e.scale.y = shut ? 0.22 : 1; });
        his.forEach(function (h) { h.visible = !shut; });

        // ほし：やさしく キラキラ ひかる
        if (o.star > 0 && main) {
          var pulse = 0.5 + 0.5 * Math.sin(t * 6);
          glow.visible = true;
          glowMat.opacity = 0.35 + pulse * 0.25;
          glow.scale.setScalar(1 + pulse * 0.08);
          var e = dim.clone().lerp(starCol, 0.6 + pulse * 0.4);
          mY.emissive.copy(e); mY2.emissive.copy(e); mW.emissive.copy(e);
        } else {
          glow.visible = false;
          mY.emissive.copy(dim); mY2.emissive.copy(dim); mW.emissive.copy(dim);
        }
      }
      return { pose: pose, root: root, blob: blob };
    }
    var chick = makeChick(true);
    var minis = [];   // まいごの ひよこ（ひつような かずだけ つくる）
    function poseMinis(list) {
      list = list || [];
      while (minis.length < list.length) minis.push(makeChick(false));
      for (var i = 0; i < minis.length; i++) {
        if (i < list.length) minis[i].pose(list[i]);
        else { minis[i].root.visible = false; minis[i].blob.visible = false; }
      }
    }

    // ---------- しょうがいぶつ・アイテム・おうち の 形（ステージを かえても つかいまわす） ----------
    var G = {};
    G.stone = merge([
      [lumpy(ico(1, 1), 0.18, 4).scale(2.7, 1.75, 2.4).translate(0, 1.25, 0), '#b4afa5'],
      [ico(0.7, 0).scale(1.2, 0.45, 0.8).translate(1.6, 0.15, 1.6), '#9fbf8e']
    ]);
    G.stump = merge([
      [new T.CylinderGeometry(2.45, 2.75, 5.6, 12, 1, true).translate(0, 2.8, 0), '#b8895c'],
      [new T.CircleGeometry(2.45, 12).rotateX(-Math.PI / 2).translate(0, 5.6, 0), '#e8cf9e'],
      [new T.RingGeometry(1.0, 1.3, 12).rotateX(-Math.PI / 2).translate(0, 5.62, 0), '#c49a6a'],
      [sph(1, 8, 6).scale(1.1, 0.55, 0.8).translate(2.3, 0.2, 1.2), '#a87c52'],
      [sph(1, 8, 6).scale(1.1, 0.55, 0.8).translate(-2.3, 0.2, -1.0), '#a87c52'],
      [sph(1, 8, 6).scale(0.8, 0.5, 1.1).translate(-0.6, 0.2, 2.4), '#a87c52'],
      [sph(1, 8, 6).scale(0.9, 0.45, 0.5).rotateZ(-0.6).translate(1.9, 6.1, 0.6), '#9fc28f']
    ]);
    G.stumpLine = new T.CylinderGeometry(2.45, 2.75, 5.6, 12, 1, false).translate(0, 2.8, 0);
    G.stumpLine.computeBoundingBox();
    // 池：こい 青。ふちを あかるく して、みちや 川と まちがえない ように する
    G.pond = new T.CylinderGeometry(1, 1, 0.12, karui ? 20 : 32);
    G.pondRim = new T.CylinderGeometry(1, 1, 0.08, karui ? 20 : 32);
    G.pondShine = new T.BoxGeometry(1, 0.04, 0.7);
    G.blob = new T.CircleGeometry(1, 16).rotateX(-Math.PI / 2);
    G.acorn = merge([
      [sph(1, 12, 9).scale(0.95, 1.15, 0.95).translate(0, -0.2, 0), '#c98d4e'],
      [new T.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.18, 0.75, 1.18).translate(0, 0.35, 0), '#8a6a45'],
      [new T.CylinderGeometry(0.1, 0.12, 0.6, 5).translate(0.05, 1.3, 0), '#7a5a3a'],
      [sph(1, 6, 5).scale(0.22, 0.38, 0.1).translate(-0.4, -0.15, 0.86), '#f3e3c8']
    ]);
    G.feather = merge([
      [sph(1, 12, 8).scale(0.95, 2.0, 0.25), '#fffdf7'],
      [new T.CylinderGeometry(0.07, 0.07, 4.4, 5).translate(0, -0.3, 0.22), '#6f97b8']
    ]);
    var starShape = new T.Shape();
    for (var si = 0; si < 10; si++) {
      var sr = si % 2 ? 0.85 : 1.9, sa = Math.PI / 2 + si * Math.PI / 5;
      if (si) starShape.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr); else starShape.moveTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
    }
    G.star = new T.ExtrudeGeometry(starShape, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.25, bevelSegments: karui ? 1 : 2, curveSegments: 4 });
    G.star.translate(0, 0, -0.25);
    G.glow = sph(2.7, 16, 12);
    G.bigGlow = sph(3.9, 16, 12);
    // ばねの はっぱ：あかるい 黄緑の まるい はっぱ（のって いい もの）。下に ばね
    G.springLeaf = merge([
      [sph(1, 16, 8).scale(3.6, 0.55, 3.0), '#b7dc6e'],
      [new T.CylinderGeometry(3.9, 3.9, 0.22, 20).translate(0, -0.25, 0), '#fbf6d8'],
      [new T.BoxGeometry(5.4, 0.1, 0.25).translate(0, 0.5, 0), '#e9f6c8']
    ]);
    G.springCoil = merge([0, 1, 2, 3].map(function (k) {
      return [new T.CylinderGeometry(1.25, 1.25, 0.28, 12, 1, true).translate(0, 0.35 + k * 0.5, 0), '#8fae5e'];
    }).concat([[new T.CylinderGeometry(0.35, 0.35, 2.1, 6).translate(0, 1.05, 0), '#6f8f48']]));
    G.arrow = merge([
      [new T.ConeGeometry(1.1, 1.4, 4).translate(0, 1.4, 0), '#fffdf7'],
      [new T.BoxGeometry(0.8, 1.2, 0.5).translate(0, 0.25, 0), '#fffdf7']
    ]);
    // はすの はっぱ（すこし きれこみ。うらに あかるい ふち）
    G.lilyPad = merge([
      [new T.CylinderGeometry(1, 1, 0.25, 20, 1, false, 0.35, Math.PI * 2 - 0.7), '#7fbf6a'],
      [new T.CylinderGeometry(1.06, 1.06, 0.12, 20, 1, false, 0.35, Math.PI * 2 - 0.7).translate(0, -0.12, 0), '#e9f6c8']
    ]);
    // うし（よける もの）：白に くろい もよう。こい 色で ふちどり
    G.cow = merge([
      [sph(1, 12, 9).scale(4.1, 1.9, 2.2).translate(-0.2, 3.3, 0), '#fbf8f0'],
      [sph(1, 8, 6).scale(1.2, 0.9, 0.25).translate(-1.8, 3.6, 2.0), '#4a4744'],
      [sph(1, 8, 6).scale(0.9, 0.7, 0.25).translate(1.0, 2.7, 2.05), '#4a4744'],
      [sph(1, 8, 6).scale(1.0, 0.8, 0.25).translate(0.2, 3.8, -2.0), '#4a4744'],
      [sph(1, 10, 8).scale(1.4, 1.25, 1.2).translate(4.1, 4.2, 0), '#fbf8f0'],
      [sph(1, 8, 6).scale(0.85, 0.65, 0.9).translate(5.2, 3.6, 0), '#f2c0b8'],
      [new T.ConeGeometry(0.3, 0.9, 6).rotateZ(-0.4).translate(3.9, 5.6, 0.7), '#efe3c4'],
      [new T.ConeGeometry(0.3, 0.9, 6).rotateZ(-0.4).translate(3.9, 5.6, -0.7), '#efe3c4'],
      [sph(1, 6, 4).scale(0.7, 0.35, 0.3).translate(3.3, 4.8, 1.3), '#fbf8f0'],
      [sph(1, 6, 4).scale(0.7, 0.35, 0.3).translate(3.3, 4.8, -1.3), '#fbf8f0'],
      [sph(0.18, 6, 4).translate(4.6, 4.5, 1.05), '#3d3a35'],
      [sph(0.18, 6, 4).translate(4.6, 4.5, -1.05), '#3d3a35'],
      [new T.CylinderGeometry(0.45, 0.4, 1.9, 6).translate(-2.8, 0.95, 1.1), '#f4efe4'],
      [new T.CylinderGeometry(0.45, 0.4, 1.9, 6).translate(-2.8, 0.95, -1.1), '#f4efe4'],
      [new T.CylinderGeometry(0.45, 0.4, 1.9, 6).translate(2.4, 0.95, 1.1), '#f4efe4'],
      [new T.CylinderGeometry(0.45, 0.4, 1.9, 6).translate(2.4, 0.95, -1.1), '#f4efe4'],
      [new T.CylinderGeometry(0.1, 0.1, 2.2, 4).rotateZ(-0.5).translate(-4.6, 3.0, 0), '#3d3a35']
    ]);
    // うごく くも（のれる もの）：白くて ふわふわ。上の めんが ひよこの 足もと（y=0）
    G.cloudStep = merge([
      [ico(1, 1 + SEG).scale(9, 1.4, 3.6).translate(0, -1.3, 0), '#fffdf7'],
      [ico(1, 1).scale(8.4, 1.0, 3.2).translate(0, -2.3, 0), '#dde8f1'],
      [ico(2.4, 1).scale(1, 0.8, 1).translate(-3, -0.4, -1.6), '#fffdf7'],
      [ico(2.1, 1).scale(1, 0.8, 1).translate(3.4, -0.5, -1.4), '#fffdf7'],
      [ico(1.6, 1).scale(1, 0.8, 1).translate(0.4, -0.3, -2.0), '#fffdf7']
    ]);
    // いちご（2-1 で どんぐりの かわり）
    G.berry = merge([
      [sph(1, 12, 8).scale(1.05, 0.75, 1.05).translate(0, 0.25, 0), '#e0605a'],
      [new T.ConeGeometry(1.05, 1.7, 12).rotateX(Math.PI).translate(0, -0.6, 0), '#e0605a'],
      [new T.ConeGeometry(0.9, 0.5, 7).translate(0, 1.05, 0), '#7fae6a'],
      [new T.CylinderGeometry(0.08, 0.1, 0.6, 4).translate(0, 1.5, 0), '#6a8f55'],
      [sph(0.12, 4, 3).translate(-0.45, 0.1, 0.88), '#f8e3a0'],
      [sph(0.12, 4, 3).translate(0.4, -0.3, 0.82), '#f8e3a0'],
      [sph(0.12, 4, 3).translate(0, -0.8, 0.6), '#f8e3a0'],
      [sph(0.12, 4, 3).translate(0.3, 0.45, 0.92), '#f8e3a0']
    ]);
    G.foam = new T.RingGeometry(3.0, 4.2, 18).rotateX(-Math.PI / 2);
    G.lotus = merge([[sph(0.7, 8, 6).scale(1, 0.7, 1), '#f2b8c6'], [sph(0.3, 6, 4).translate(0, 0.3, 0), '#f3cf63']]);
    Object.keys(G).forEach(function (k) { keep.push(G[k]); });
    var M = {
      stone: mFlat,
      stump: mSoft,
      pond: new T.MeshLambertMaterial({ color: '#2f5f8f' }),
      pondRim: new T.MeshLambertMaterial({ color: '#a9d0ee' }),
      pondShine: new T.MeshBasicMaterial({ color: '#d6eaf8' }),
      star: new T.MeshLambertMaterial({ color: '#f3cf63', emissive: '#5c4612' }),
      featherGlow: new T.MeshBasicMaterial({ color: '#e1edf6', transparent: true, opacity: 0.55, side: BACK, depthWrite: false }),
      starGlow: new T.MeshBasicMaterial({ color: '#fdf0c4', transparent: true, opacity: 0.6, side: BACK, depthWrite: false }),
      arrow: new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.92 }),
      cloud: new T.MeshLambertMaterial({ vertexColors: true, emissive: '#3a3a3a' }),
      rrock: new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: '#8f8a84' }),
      foam: new T.MeshBasicMaterial({ color: '#f0f8ff', transparent: true, opacity: 0.85, depthWrite: false }),
      berryGlow: new T.MeshBasicMaterial({ color: '#fde0d8', transparent: true, opacity: 0.6, side: BACK, depthWrite: false })
    };
    Object.keys(M).forEach(function (k) { keep.push(M[k]); });

    // ---------- ステージの 物 ----------
    var stageGroup = null, curStage = null, itemObjs = [], house = null, springObjs = [], padObjs = [], cowObjs = [], cloudObjs = [];
    var raftObj = null, riverShine = [];
    function clearStage() {
      if (stageGroup) {
        scene.remove(stageGroup);
        stageGroup.traverse(function (o) { if (o.userData.own) { o.geometry.dispose(); [].concat(o.material).forEach(function (m) { m.dispose(); }); } });
      }
      stageGroup = null; itemObjs = []; house = null; curStage = null; springObjs = []; padObjs = []; cowObjs = []; cloudObjs = [];
      raftObj = null; riverShine = [];
    }
    function setStage(st) {
      clearStage();
      curStage = st;
      if (!st) return;
      stageGroup = new T.Group();
      scene.add(stageGroup);
      st.obs.forEach(function (o) {
        var cx = (o.x + o.w / 2) * U, m, b;
        if (o.pond) return;   // はすの いけの 中の みずは、いけ ごと かく
        if (o.kind === 'puddle') {
          var g = new T.Group();
          g.position.set(cx, 0, 0);
          var rx = o.w / 2 * U;
          var rim = new T.Mesh(G.pondRim, M.pondRim); rim.scale.set(rx + 0.45, 1, 8.9); rim.position.y = 0.05;
          var pd = new T.Mesh(G.pond, M.pond); pd.scale.set(rx, 1, 8); pd.position.y = 0.09;
          var s1 = new T.Mesh(G.pondShine, M.pondShine); s1.scale.set(rx * 0.55, 1, 1); s1.position.set(-rx * 0.2, 0.17, -2.8);
          var s2 = new T.Mesh(G.pondShine, M.pondShine); s2.scale.set(rx * 0.4, 1, 1); s2.position.set(rx * 0.25, 0.17, 2.6);
          g.add(rim); g.add(pd); g.add(s1); g.add(s2);
          if (kirei) pd.receiveShadow = rim.receiveShadow = true;
          stageGroup.add(g);
          return;
        }
        if (o.kind === 'cow') {
          m = new T.Mesh(G.cow, mSoft);
          outline(m, 0.05);
          var cg2 = new T.Group();
          cg2.add(m);
          cg2.position.set(cx, 0, 0);
          shadowOf(m);
          stageGroup.add(cg2);
          var cb = null;
          if (!kirei) {
            cb = new T.Mesh(G.blob, mBlob);
            cb.scale.set(4.6, 1, 2.6);
            stageGroup.add(cb);
          }
          cowObjs.push({ o: o, g: cg2, m: m, b: cb });
          return;
        }
        if (o.kind === 'rrock') {
          // 川の 岩（よける もの）：こい はいいろ。まわりに しろい あわ
          m = new T.Mesh(G.stone, M.rrock);
          m.rotation.y = (o.x % 7) * 0.4;
          m.scale.set(1, 0.85, 1);
          outline(m, 0.08);
          m.position.set(cx, -0.3, 0);
          stageGroup.add(m);
          var foam = new T.Mesh(G.foam, M.foam);
          foam.position.set(cx, 0.2, 0);
          stageGroup.add(foam);
          return;
        }
        if (o.kind === 'stone') {
          m = new T.Mesh(G.stone, M.stone);
          m.rotation.y = (o.x % 7) * 0.4;
          outline(m, 0.08);
        } else {
          m = new T.Mesh(G.stump, M.stump);
          var ol = new T.Mesh(G.stumpLine, mLine);
          ol.scale.set(1.06, 1.03, 1.06); ol.position.y = -0.05;
          m.add(ol);
        }
        m.position.set(cx, 0, 0);
        shadowOf(m);
        stageGroup.add(m);
        if (!kirei) {
          b = new T.Mesh(G.blob, mBlob);
          b.position.set(cx + 0.4, 0.05, 0.4);
          b.scale.set(o.w * U * 0.62, 1, 2.6);
          stageGroup.add(b);
        }
      });
      // ばねの はっぱ
      (st.springs || []).forEach(function (p) {
        var g = new T.Group();
        g.position.set((p.x + p.w / 2) * U, 0, 0);
        var coil = new T.Mesh(G.springCoil, mSoft);
        var leaf = new T.Mesh(G.springLeaf, mSoft);
        leaf.position.y = 2.2;
        shadowOf(leaf);
        var arrow = new T.Mesh(G.arrow, M.arrow);
        g.add(coil); g.add(leaf); g.add(arrow);
        stageGroup.add(g);
        springObjs.push({ p: p, g: g, coil: coil, leaf: leaf, arrow: arrow });
      });
      // はすの はっぱの いけ
      (st.ponds || []).forEach(function (pd) {
        var g = new T.Group();
        var cx = (pd.x0 + pd.x1) / 2 * U, rx = (pd.x1 - pd.x0) / 2 * U;
        g.position.set(cx, 0, 0);
        var rim = new T.Mesh(G.pondRim, M.pondRim); rim.scale.set(rx + 0.45, 1, 8.9); rim.position.y = 0.05;
        var water = new T.Mesh(G.pond, M.pond); water.scale.set(rx, 1, 8); water.position.y = 0.09;
        g.add(rim); g.add(water);
        stageGroup.add(g);
        pd.pads.forEach(function (pad, k) {
          var m = new T.Mesh(G.lilyPad, mSoft);
          var w = (pad.w / 2 - 4) * U;
          m.scale.set(w, 1, Math.min(6.5, w * 0.9));
          m.rotation.y = k % 2 ? 0.12 : -0.12;   // まるくない ときも 向きが くずれない ように すこしだけ
          m.position.set((pad.x + pad.w / 2) * U, 0.3, 0);
          if (kirei) m.receiveShadow = true;
          stageGroup.add(m);
          if (k === 0) {
            var lo = new T.Mesh(G.lotus, mSoft);
            lo.position.set((pad.x + pad.w * 0.15) * U, 0.6, 2.4);
            stageGroup.add(lo);
          }
          padObjs.push({ pad: pad, m: m, k: k });
        });
      });
      // うごく くも
      (st.clouds || []).forEach(function (c) {
        var m = new T.Mesh(G.cloudStep, M.cloud);
        m.scale.x = c.w / 180;
        shadowOf(m);
        stageGroup.add(m);
        var b = new T.Mesh(G.blob, mBlob);
        b.scale.set(c.w * U * 0.4, 1, 2);
        b.position.set((c.x + c.w / 2) * U, 0.05, 0);
        stageGroup.add(b);
        cloudObjs.push({ c: c, m: m });
      });
      st.items.forEach(function (it) {
        if (it.kind === 'maigo') return;   // まいごの ひよこは poseMinis で かく
        var g = new T.Group(), inner;
        g.position.set(it.x * U, (GROUND - it.y) * U, 0);
        if (it.kind === 'big') {
          inner = new T.Mesh(st.fruit ? G.berry : G.acorn, mSoft);
          inner.scale.setScalar(st.fruit ? 1.75 : 1.85);
          g.add(new T.Mesh(G.bigGlow, st.fruit ? M.berryGlow : M.starGlow));
        } else if (it.kind === 'acorn') {
          inner = new T.Mesh(st.fruit ? G.berry : G.acorn, mSoft);
          inner.scale.setScalar(1.05);
        } else if (it.kind === 'feather') {
          inner = new T.Mesh(G.feather, mSoft);
          inner.rotation.z = -0.5;
          g.add(new T.Mesh(G.glow, M.featherGlow));
        } else {
          inner = new T.Mesh(G.star, M.star);
          g.add(new T.Mesh(G.glow, M.starGlow));
        }
        shadowOf(inner);
        g.add(inner);
        stageGroup.add(g);
        itemObjs.push({ it: it, g: g, inner: inner });
      });
      if (st.river) makeRiver(st.river);
      if (st.tunnel) makeTunnel(st.tunnel);
      house = makeHouse(st.len * U);
      stageGroup.add(house.g);
    }

    function ownMesh(geo, mat, parent) {
      var m = new T.Mesh(geo, mat);
      m.userData.own = true;
      (parent || stageGroup).add(m);
      return m;
    }
    // 川（2-4）：みちの ところを 水に する。はしに 木の のりば。いかだに のって くだる
    function makeRiver(rv) {
      var x0 = rv.x0 * U, x1 = rv.x1 * U, w = x1 - x0;
      var wm = ownMesh(new T.PlaneGeometry(w, 60).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#6aa7cf' }));
      wm.position.set((x0 + x1) / 2, 0.12, -10);
      var deep = ownMesh(new T.PlaneGeometry(w, 10).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#5b97c0' }));
      deep.position.set((x0 + x1) / 2, 0.14, -3);
      // ながれる しろい すじ
      var sg = new T.BoxGeometry(2.2, 0.06, 0.3);
      var smat = new T.MeshBasicMaterial({ color: '#eef6fb' });
      var rr = rng(77), n = Math.max(6, Math.round(w / 3));
      for (var i = 0; i < n; i++) {
        var m = ownMesh(i ? sg : sg, i ? smat : smat);
        if (i) m.userData.own = false;
        var bx = rr() * w;
        m.position.set(x0 + bx, 0.2, -30 + rr() * 46);
        m.scale.x = 0.6 + rr();
        riverShine.push({ m: m, bx: bx, w: w, x0: x0, sp: 12 + rr() * 6 });
      }
      // のりば・おりば
      var dockMat = new T.MeshLambertMaterial({ color: '#c29a70' });
      var postMat = new T.MeshLambertMaterial({ color: '#8f6b4c' });
      [[x0 - 10, x0 + 1.4], [x1 - 1.4, x1 + 10]].forEach(function (d, k) {
        var dk = ownMesh(new T.BoxGeometry(d[1] - d[0], 0.8, 22), k ? dockMat.clone() : dockMat);
        dk.position.set((d[0] + d[1]) / 2, 0.4, 0);
        outline(dk, 0.03);
        [d[0] + 1, d[1] - 1].forEach(function (px) {
          [-10, 10].forEach(function (pz) {
            var pm = ownMesh(new T.CylinderGeometry(0.5, 0.5, 3.4, 6), k || px !== d[0] + 1 || pz !== -10 ? postMat.clone() : postMat);
            pm.position.set(px, 0.9, pz);
          });
        });
      });
      // いかだ（のって いい もの：あかるい 木の 色）
      var raft = new T.Group();
      var logMat = new T.MeshLambertMaterial({ vertexColors: true });
      var logs = [];
      for (var j = 0; j < 5; j++) {
        logs.push([new T.CylinderGeometry(0.9, 0.9, RAFT_L, 8).rotateZ(Math.PI / 2).translate(0, -0.55, -4.4 + j * 2.2), j % 2 ? '#b8875a' : '#c49463']);
        logs.push([new T.CircleGeometry(0.9, 8).rotateY(-Math.PI / 2).translate(-RAFT_L / 2 - 0.01, -0.55, -4.4 + j * 2.2), '#e6cfa6']);
        logs.push([new T.CircleGeometry(0.9, 8).rotateY(Math.PI / 2).translate(RAFT_L / 2 + 0.01, -0.55, -4.4 + j * 2.2), '#e6cfa6']);
      }
      logs.push([new T.BoxGeometry(0.7, 0.35, 11).translate(-RAFT_L / 2 + 2.6, 0.38, 0), '#e8d6a8']);
      logs.push([new T.BoxGeometry(0.7, 0.35, 11).translate(RAFT_L / 2 - 2.6, 0.38, 0), '#e8d6a8']);
      var rm = new T.Mesh(merge(logs), logMat);
      rm.userData.own = true;
      outline(rm, 0.03);
      raft.add(rm);
      var wake = new T.Mesh(new T.RingGeometry(0.75, 1, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#f0f8ff', transparent: true, opacity: 0.75, depthWrite: false }));
      wake.userData.own = true;
      wake.scale.set(RAFT_L * 0.62, 1, 7);
      wake.position.y = 0.22;
      raft.add(wake);
      stageGroup.add(raft);
      raftObj = { g: raft };
    }
    // トンネル（2-5）：うしろの いしの かべ・てんじょう・いりぐちと でぐちの アーチ
    function makeTunnel(tn) {
      var x0 = tn.x0 * U, x1 = tn.x1 * U, w = x1 - x0;
      var wallMat = new T.MeshLambertMaterial({ color: '#4b4a52' });
      var wall = ownMesh(new T.BoxGeometry(w, 44, 2), wallMat);
      wall.position.set((x0 + x1) / 2, 22, -17);
      var ceil = ownMesh(new T.BoxGeometry(w + 2, 3, 34), new T.MeshLambertMaterial({ color: '#3f3e46' }));
      ceil.position.set((x0 + x1) / 2, 41, -2);
      var floor = ownMesh(new T.PlaneGeometry(w, 30).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#8f877a' }));
      floor.position.set((x0 + x1) / 2, 0.03, -1);
      // いしの もよう（かべの すじ）
      var lineMat = new T.MeshBasicMaterial({ color: '#3a3940' });
      for (var y = 4.6; y < 40; y += 4.6) {
        var ln = ownMesh(new T.BoxGeometry(w, 0.25, 0.1), y > 5 ? lineMat.clone() : lineMat);
        ln.position.set((x0 + x1) / 2, y, -15.95);
      }
      // いりぐちと でぐちの いしの わく（おくの はしらと 上の はり。手前には おかない ので ひよこが かくれない）
      var frameMat = new T.MeshLambertMaterial({ color: '#8d8a84' });
      [x0, x1].forEach(function (ex, k) {
        var pil = ownMesh(new T.BoxGeometry(3.2, 44, 10), k ? frameMat.clone() : frameMat);
        pil.position.set(ex, 22, -13);
        outline(pil, 0.02);
        var lin = ownMesh(new T.BoxGeometry(3.2, 5, 34), frameMat.clone());
        lin.position.set(ex, 38.5, -2);
        outline(lin, 0.02);
      });
    }

    // ゴールの おうち（ドアの まんなかが ゴール）
    function makeHouse(x) {
      var g = new T.Group();
      g.position.set(x, 0, 0);
      function own2(geo, mat) {
        var m = new T.Mesh(geo, mat);
        m.userData.own = true;
        shadowOf(m);
        g.add(m);
        return m;
      }
      function lam(c, extra) { var m = new T.MeshLambertMaterial(Object.assign({ color: c }, extra || {})); return m; }
      var zB = -12, zF = -3;   // ひよこが まえを とおれる ように、すこし おくに たてる
      var dep = zF - zB, zc = (zF + zB) / 2;
      own2(new T.BoxGeometry(14.4, 12, dep).translate(0, 6, zc), lam('#fff4dc'));
      var roofShape = new T.Shape();
      roofShape.moveTo(-9.4, 0); roofShape.lineTo(0, 7.6); roofShape.lineTo(9.4, 0); roofShape.closePath();
      own2(new T.ExtrudeGeometry(roofShape, { depth: dep + 1.2, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 1 }).translate(0, 11.5, zB - 0.6), lam('#c8665a'));
      own2(new T.BoxGeometry(2.2, 5, 2.2).translate(4.6, 16, zc), lam('#c8a98a'));
      // ドア（アーチ）
      var door = new T.Shape();
      door.moveTo(-2.4, 0); door.lineTo(-2.4, 5.2); door.absarc(0, 5.2, 2.4, Math.PI, 0, true); door.lineTo(2.4, 0); door.closePath();
      own2(new T.ExtrudeGeometry(door, { depth: 0.3, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, zF), lam('#b88a5e'));
      own2(sph(0.3, 6, 4).translate(1.3, 3.8, zF + 0.4), lam(INK));
      // まど（ゴールすると あかりが ともる）
      var winMat = lam('#f6e7c8', { emissive: '#000000' });
      own2(new T.CylinderGeometry(1.7, 1.7, 0.3, 16).rotateX(Math.PI / 2).translate(4.4, 7.8, zF + 0.1), winMat);
      own2(new T.BoxGeometry(3.4, 0.25, 0.2).translate(4.4, 7.8, zF + 0.3), lam('#8f6f50'));
      own2(new T.BoxGeometry(0.25, 3.4, 0.2).translate(4.4, 7.8, zF + 0.3), lam('#8f6f50'));
      own2(new T.CylinderGeometry(1.1, 1.1, 0.3, 14).rotateX(Math.PI / 2).translate(0, 14.2, zF + 0.6), winMat);
      // うえきばち と 花
      own2(new T.CylinderGeometry(1.4, 1.0, 2.4, 8).translate(-5.2, 1.2, zF + 1.5), lam('#d99a6c'));
      own2(sph(0.75, 8, 6).translate(-5.8, 3.1, zF + 1.5), lam('#f2b8c6'));
      own2(sph(0.75, 8, 6).translate(-4.6, 3.3, zF + 1.5), lam('#f2b8c6'));
      // ゴールの はた
      own2(new T.CylinderGeometry(0.2, 0.2, 10, 6).translate(-11, 5, 0), lam('#8f7a62'));
      var fs = new T.Shape(); fs.moveTo(0, 0); fs.lineTo(3.6, -1.2); fs.lineTo(0, -2.4); fs.closePath();
      var flag = own2(new T.ExtrudeGeometry(fs, { depth: 0.15, bevelEnabled: false }), lam('#f3cf63', { side: 2 }));
      flag.position.set(-11, 10, 0);
      return { g: g, win: winMat, flag: flag };
    }

    // ---------- 大きさ ----------
    var cssW = 1, cssH = 1;
    function resize(w, h) {
      cssW = Math.max(1, w); cssH = Math.max(1, h);
      aspect = cssW / cssH;
      renderer.setSize(cssW, cssH, false);
      cv.style.width = cssW + 'px';
      cv.style.height = cssH + 'px';
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      if (themeIdx >= 0 && aspect > builtAspect + 0.01) buildTheme(themeIdx);
      else placeSky();
    }

    // ---------- かく ----------
    // s：{ ti, st, camX, viewW, t, goal, chick: { x, y, phase, air, vy, squash, star, feather, hit, alpha, visible, t } }
    // ゆうがた → よる（2-5）：空の 色と 光を だんだん かえる
    var cA = new T.Color(), cB = new T.Color();
    function applyNight(th, k) {
      function mix(a, b) { return cA.set(a).lerp(cB.set(b), k).clone(); }
      var top = mix(th.sky[0], th.night[0]), bot = mix(th.sky[1], th.night[1]);
      [top, top, bot, bot, bot, bot].forEach(function (c, i) { skyCol[i * 3] = c.r; skyCol[i * 3 + 1] = c.g; skyCol[i * 3 + 2] = c.b; });
      skyGeo.attributes.color.needsUpdate = true;
      scene.fog.color.copy(bot);
      hemi.color.copy(mix(th.hemi[0], th.nightHemi[0]));
      hemi.groundColor.copy(mix(th.hemi[1], th.nightHemi[1]));
      hemi.intensity = th.hemi[2] + (th.nightHemi[2] - th.hemi[2]) * k;
      sun.color.copy(mix(th.dir[0], th.nightDir[0]));
      sun.intensity = th.dir[1] + (th.nightDir[1] - th.dir[1]) * k;
      sunMat.color.copy(mix(th.sun, th.moon));
      haloMat.opacity = 0.35 * (1 - k * 0.6);
    }

    function render(s) {
      if (lost) return;
      if (s.ti !== themeIdx) buildTheme(s.ti);
      if (s.st !== curStage) setStage(s.st);
      var thn = THEMES[themeIdx];
      if (thn.night) {
        var nk = clamp(s.night || 0, 0, 1);
        if (Math.abs(nk - lastNight) > 0.004) { lastNight = nk; applyNight(thn, nk); }
      }
      var cx = (s.camX + s.viewW / 2) * U;
      camera.position.x = cx;
      ground.position.x = cx;
      pathMesh.position.x = cx;
      water.position.x = cx;
      var t = s.t || 0;
      layers.forEach(function (l) {
        var d = l.drift ? t * l.drift : 0;
        var base = cx - d;
        l.g.position.x = Math.floor((base - l.hw) / l.W) * l.W + d;
      });
      sun.position.set(cx - 40, 80, 70);
      sun.target.position.set(cx + 10, 0, 0);

      if (curStage) {
        var x0 = (s.camX - 80) * U, x1 = (s.camX + s.viewW + 80) * U;
        for (var i = 0; i < itemObjs.length; i++) {
          var o = itemObjs[i], it = o.it, ix = it.x * U;
          if (ix < x0 || ix > x1) { o.g.visible = false; continue; }
          o.g.visible = !it.got;
          if (it.got) continue;
          var bob = Math.sin(t * 3 + it.ph) * 0.4;
          if (it.kind === 'acorn' || it.kind === 'big') {
            o.g.position.y = (GROUND - it.y) * U + bob * 0.5;
            if (it.kind === 'big') o.g.children[0].scale.setScalar(1 + Math.sin(t * 4 + it.ph) * 0.07);
            o.inner.rotation.y = Math.sin(t * 1.6 + it.ph) * 0.9;
            o.inner.rotation.z = Math.sin(t * 2.4 + it.ph) * 0.15;
          } else {
            o.g.position.y = (GROUND - it.y) * U + bob;
            if (it.kind === 'star') o.inner.rotation.y = t * 1.8;
            else o.inner.rotation.y = Math.sin(t * 1.5) * 0.8;
            o.g.children[0].scale.setScalar(1 + Math.sin(t * 4) * 0.06);
          }
        }
        springObjs.forEach(function (so) {
          var p = so.p;
          var ext = p.t < 0.6 ? Math.sin(p.t * 22) * Math.exp(-p.t * 6) * 1.2 : 0;
          so.leaf.position.y = 2.2 + ext;
          so.coil.scale.y = (2.2 + ext) / 2.2;
          so.arrow.position.y = 4.0 + Math.sin(t * 5) * 0.3;
        });
        cowObjs.forEach(function (co) {
          var o = co.o, ox = (o.x + o.w / 2) * U;
          co.g.position.x = ox;
          co.g.rotation.y = o.face < 0 ? Math.PI : 0;
          var st6 = (o.step || 0) * 6;
          co.m.position.y = Math.abs(Math.sin(st6)) * 0.18;
          co.m.rotation.z = Math.sin(st6) * 0.03;
          if (co.b) co.b.position.set(ox, 0.05, 0.3);
        });
        cloudObjs.forEach(function (cl) {
          var c = cl.c;
          var top = c.y0 + Math.sin(t * 1.2 + c.ph) * c.amp + (c.squish || 0) * 6;
          cl.m.position.set((c.x + c.w / 2) * U, (GROUND - top) * U, 0);
          cl.m.scale.y = 1 - (c.squish || 0) * 0.12;
        });
        padObjs.forEach(function (po) {
          po.m.position.y = 0.3 - po.pad.dip * 0.3 + Math.sin(t * 2 + po.k) * 0.08;
        });
        if (house) {
          var lit = s.goal ? clamp((s.goal.t - 0.4) / 0.4, 0, 1) : 0;
          house.win.emissive.setRGB(0.55 * lit, 0.42 * lit, 0.12 * lit);
          house.flag.rotation.y = Math.sin(t * 3) * 0.25;
        }
      }
      if (raftObj) {
        raftObj.g.visible = s.raft != null;
        if (s.raft != null) {
          raftObj.g.position.set(s.raft * U, 0.25 + Math.sin(t * 3) * 0.2, 0);
          raftObj.g.rotation.z = Math.sin(t * 2.2) * 0.02;
        }
      }
      riverShine.forEach(function (rs) {
        var bx = ((rs.bx - t * rs.sp) % rs.w + rs.w) % rs.w;
        rs.m.position.x = rs.x0 + bx;
      });
      chick.pose(s.chick);
      poseMinis(s.minis);
      renderer.render(scene, camera);
    }

    function destroy() {
      clearStage();
      clearTheme();
      scene.remove(chick.root);
      minis.forEach(function (m) { scene.remove(m.root); scene.remove(m.blob); });
      keep.forEach(function (o) { if (o && o.dispose) o.dispose(); });
      renderer.dispose();
      try { if (renderer.forceContextLoss) renderer.forceContextLoss(); } catch (e) {}
      if (cv.parentNode) cv.parentNode.removeChild(cv);
    }

    return { resize: resize, render: render, destroy: destroy, canvas: cv, isLost: function () { return lost; },
      stats: function () { var r = renderer.info.render; return { calls: r.calls, tris: r.triangles }; } };
  }

  global.PiyoRun3D = { supported: supported, load: load, create: create, THEMES: THEMES };
})(window);
