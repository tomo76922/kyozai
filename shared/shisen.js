// しせん（共通の部品）
// iPad の インカメラの 映像から、MediaPipe Face Landmarker で 顔の 点（黒目・目じり・鼻・ほお）を 読み取り、
// 「ひだり」「まんなか」「みぎ」の どちらを 見ているかを 判定する。
// iPad の「視線トラッキング」機能に たよらないので、視線トラッキングに 対応していない iPad（第8世代など）でも 使えます。
//
// ・目（黒目の いち）、かお（顔の 向き）、りょうほう から 選べる
// ・その子に あわせる「あわせる（キャリブレーション）」の 結果は、この iPad の中に 保存する
// ・カメラの 映像は ページの中だけで 処理し、保存も 送信も しない
// ・MediaPipe の プログラムと モデルは shared/mediapipe/ に あり、外部からは 読み込まない（オフラインで 動く）
//
// つかいかた（くわしくは README の「しせん（共通の部品）」）:
//   <script src="../shared/shisen.js"></script>
//   var eye = Shisen.create({ onDir: function (dir) {...}, onStatus: function (st) {...} });
//   Shisen.explain({ onOk: function () { eye.start().then(...) } });   // なぜ カメラを つかうかを 見せてから
//   Shisen.calibrate(eye, { onDone: function () {...} });               // ひだり・まんなか・みぎ を 見てもらう
//   Shisen.openTest(eye, {});                                           // しせんテスト
//   <div data-ss-look></div>   を 教材の せってい に おくと、なかま（ひよこ・うさぎ・くま・ほし・しゃしん）と おと・よみあげ を えらべる
(function (global) {
  'use strict';

  var MP_VERSION = '0.10.35';
  var SETTINGS_KEY = 'shisen-v1';
  var CALIB_KEY = 'shisen-calib-v1';
  var PHOTO_KEY = 'shisen-photo-v1';   // せんせいが えらんだ しゃしん（この iPad の なかだけ）
  var CHARAS = ['hiyoko', 'usagi', 'kuma', 'hoshi', 'photo'];
  var CHARA_NAMES = { hiyoko: 'ひよこ', usagi: 'うさぎ', kuma: 'くま', hoshi: 'ほし', photo: 'しゃしん' };
  var DEFAULTS = { source: 'both', dwell: 0.5, preview: false, calSec: 5, chara: 'hiyoko', sound: true, voice: true };
  var CAL_SECS = [5, 8, 12];   // あわせる ときに 1つの まるを みる じかん（ふつう・ゆっくり・とても ゆっくり）
  var CAL_FIND = 2000;         // まるが でてから はかりはじめる までの「みつける じかん」（この間は きろく しない）
  var CAL_REST = 800;          // はなまるの あと、つぎの まるへ とびうつる まえの やすみ
  var CAL_JUMP = 1000;         // キャラクターが つぎの ばしょへ ぴょんと とびうつる じかん
  var CAL_GIVEUP = 30000;      // 1つの まるで これだけ みていない じかんが つづいたら、いったん やめる
  var CAL_SIZE0 = 1.3;         // まるの 大きさ（はじめ）。1 が もとの 大きさ
  var CAL_SIZE1 = 0.5;         // まるの 大きさ（きろくの おわり）。だんだん 小さく して、めを まんなかに あつめる
  var CALL_SAY = 1500;         // みていない ときに、てを ふってから「ここだよ」と いう までの あいだ
  var HZ = 15;                 // 判定は 1びょうに 15かいまで（ゲームが カクカク しないように）
  var ENTER = 0.5;             // まんなか → ひだり／みぎ に なる さかい（あわせた はばの 半分）
  var LEAVE = 0.35;            // ひだり／みぎ → まんなか に もどる さかい（ゆれで いったり きたり しないように）
  var MIN_SPAN = { eye: 0.012, head: 0.02 };   // これより 小さい ちがいしか ないときは 見わけられない

  var me = document.currentScript;
  var BASE = me && me.src ? new URL('mediapipe/', me.src).href : '../shared/mediapipe/';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function med(a) { if (!a.length) return NaN; a = a.slice().sort(function (x, y) { return x - y; }); return a[a.length >> 1]; }
  function now() { return performance.now(); }

  function isSupported() {
    return !!(global.navigator && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof WebAssembly === 'object');
  }

  // ---------- ほぞん（この iPad の中だけ） ----------
  function readJSON(key) { try { return JSON.parse((global.kyozaiStore || localStorage).getItem(key) || 'null'); } catch (e) { return null; } }
  function writeJSON(key, v) { try { (global.kyozaiStore || localStorage).setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } }

  function loadSettings() {
    var d = readJSON(SETTINGS_KEY) || {};
    return {
      source: d.source === 'eye' || d.source === 'face' ? d.source : 'both',
      dwell: clamp(Number(d.dwell) || DEFAULTS.dwell, 0.3, 1.5),
      preview: !!d.preview,
      calSec: CAL_SECS.indexOf(Number(d.calSec)) >= 0 ? Number(d.calSec) : DEFAULTS.calSec,
      chara: CHARAS.indexOf(d.chara) >= 0 ? d.chara : DEFAULTS.chara,
      sound: d.sound !== false,
      voice: d.voice !== false
    };
  }
  function saveSettings(s) {
    var cur = loadSettings();
    if (s.source) cur.source = s.source;
    if (s.dwell != null) cur.dwell = clamp(Number(s.dwell), 0.3, 1.5);
    if (s.preview != null) cur.preview = !!s.preview;
    if (s.calSec != null && CAL_SECS.indexOf(Number(s.calSec)) >= 0) cur.calSec = Number(s.calSec);
    if (s.chara && CHARAS.indexOf(s.chara) >= 0) cur.chara = s.chara;
    if (s.sound != null) cur.sound = !!s.sound;
    if (s.voice != null) cur.voice = !!s.voice;
    return writeJSON(SETTINGS_KEY, cur);
  }
  function validTriple(t) {
    return t && isFinite(t.L) && isFinite(t.C) && isFinite(t.R);
  }
  function loadCalib() {
    var d = readJSON(CALIB_KEY);
    if (!d || !(validTriple(d.eye) || validTriple(d.head))) return null;
    return d;
  }
  function saveCalib(c) { return writeJSON(CALIB_KEY, c); }

  // ---------- 顔の 点から 目と 顔の 向きを 数に する ----------
  // eye：黒目が 目じりと 目がしらの 間の どこに あるか（左右の 目の 平均。0〜1）
  // head：鼻の 先が 左右の ほおの 間の どこに あるか（0〜1。顔の 向き）
  function features(lm) {
    if (!lm || lm.length < 478) return null;
    var eA = [lm[33], lm[133]], eB = [lm[362], lm[263]];
    var i1 = lm[468], i2 = lm[473];
    var cA = (eA[0].x + eA[1].x) / 2, cB = (eB[0].x + eB[1].x) / 2;
    // 黒目は、ちかい ほうの 目に わりあてる
    if (Math.abs(i1.x - cA) + Math.abs(i2.x - cB) > Math.abs(i1.x - cB) + Math.abs(i2.x - cA)) { var t = i1; i1 = i2; i2 = t; }
    function ratio(iris, e) {
      var lo = Math.min(e[0].x, e[1].x), hi = Math.max(e[0].x, e[1].x);
      return hi - lo > 1e-4 ? (iris.x - lo) / (hi - lo) : 0.5;
    }
    var lo = Math.min(lm[234].x, lm[454].x), hi = Math.max(lm[234].x, lm[454].x);
    return {
      eye: (ratio(i1, eA) + ratio(i2, eB)) / 2,
      head: hi - lo > 1e-4 ? (lm[1].x - lo) / (hi - lo) : 0.5
    };
  }

  // あわせた 結果（L・C・R）を もとに、-1（ひだり）〜 0（まんなか）〜 +1（みぎ） に なおす
  function norm(v, t) {
    if (!validTriple(t)) return 0;
    var d = v - t.C, toR = t.R - t.C, toL = t.L - t.C;
    if (!toR || !toL) return 0;
    if (d * toR > 0) return d / toR;
    if (d * toL > 0) return -(d / toL);
    return 0;
  }
  function spanOk(t, min) {
    return validTriple(t) && (t.R - t.C) * (t.L - t.C) < 0 && Math.min(Math.abs(t.R - t.C), Math.abs(t.L - t.C)) >= min;
  }
  // どれを つかえるか（目・かお）
  function usable(calib, source) {
    var e = !!calib && spanOk(calib.eye, MIN_SPAN.eye) && source !== 'face';
    var h = !!calib && spanOk(calib.head, MIN_SPAN.head) && source !== 'eye';
    return { eye: e, head: h };
  }
  function score(f, calib, source) {
    var u = usable(calib, source);
    var se = u.eye ? norm(f.eye, calib.eye) : 0;
    var sh = u.head ? norm(f.head, calib.head) : 0;
    if (u.eye && u.head) return Math.abs(se) >= Math.abs(sh) ? se : sh;   // りょうほう：大きく 動いた ほう
    return u.eye ? se : sh;
  }
  // prev：いまの 判定（さかいに ゆとりを もたせる）
  function classify(s, prev) {
    if (prev === 'left' ? s <= -LEAVE : s <= -ENTER) return 'left';
    if (prev === 'right' ? s >= LEAVE : s >= ENTER) return 'right';
    return 'center';
  }

  // ---------- MediaPipe（いちど だけ 読み込む） ----------
  var landmarkerP = null;
  function loadLandmarker() {
    if (landmarkerP) return landmarkerP;
    landmarkerP = import(BASE + 'vision_bundle.mjs').then(function (mp) {
      return mp.FilesetResolver.forVisionTasks(BASE + 'wasm').then(function (fileset) {
        function make(delegate) {
          return mp.FaceLandmarker.createFromOptions(fileset, {
            baseOptions: { modelAssetPath: BASE + 'face_landmarker.task', delegate: delegate },
            runningMode: 'VIDEO',
            numFaces: 1,
            minFaceDetectionConfidence: 0.5,
            minFacePresenceConfidence: 0.5,
            minTrackingConfidence: 0.5,
            outputFaceBlendshapes: false,
            outputFacialTransformationMatrixes: false
          });
        }
        // GPU が つかえれば GPU（かるい）。だめなら CPU
        return make('GPU').catch(function () { return make('CPU'); });
      });
    });
    landmarkerP.then(cacheForOffline, function () { landmarkerP = null; });
    return landmarkerP;
  }
  // つかえた ときに、オフライン用に まとめて 保存してもらう（sw.js）
  function cacheForOffline() {
    try {
      var sw = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (sw) sw.postMessage({ type: 'cache-shisen' });
    } catch (e) {}
  }

  // ---------- しせんの センサー ----------
  // opt: { onDir(dir), onStatus(status), source, calib }
  //   dir：'left' / 'center' / 'right' / null（顔が 見えない）
  //   status：'loading' / 'ok' / 'noface' / 'dark'
  function create(opt) {
    opt = opt || {};
    var conf = loadSettings();
    var st = {
      source: opt.source || conf.source,
      calib: opt.calib !== undefined ? opt.calib : loadCalib(),
      stream: null, running: false, starting: null,
      raf: 0, lastRun: 0, lastTs: 0, lastFace: 0, lastLight: 0,
      sm: null, raw: null, dir: null, s: 0, status: 'loading', dark: false,
      sampling: null
    };
    var video = document.createElement('video');
    video.setAttribute('playsinline', '');
    video.setAttribute('muted', '');
    video.muted = true;
    video.autoplay = true;
    video.className = 'ss-video';
    var light = document.createElement('canvas');
    light.width = 16; light.height = 12;
    var lightCtx = light.getContext('2d', { willReadFrequently: true });
    var landmarker = null;

    // 映像は かくした 場所に おいておく（ページの 中に ないと 止まる ことが ある）
    function park() {
      addStyle();
      var p = document.getElementById('ss-park');
      if (!p) { p = document.createElement('div'); p.id = 'ss-park'; document.body.appendChild(p); }
      p.appendChild(video);
    }

    var api = {
      video: video,
      start: start,
      stop: stop,
      isRunning: function () { return st.running; },
      getDir: function () { return st.dir; },
      getScore: function () { return st.s; },
      getStatus: function () { return st.status; },
      getRaw: function () { return st.raw; },
      getCalib: function () { return st.calib; },
      setCalib: function (c) { st.calib = c; st.dir = null; },
      setSource: function (s) { st.source = s; st.dir = null; },
      getSource: function () { return st.source; },
      canJudge: function () { var u = usable(st.calib, st.source); return u.eye || u.head; },
      sample: sample,
      collect: collect,
      showPreview: function (box) { if (box) { box.appendChild(video); video.classList.add('ss-video-show'); } else { video.classList.remove('ss-video-show'); park(); } }
    };

    // カメラを つかう（ボタンを おした ときに よぶ）
    function start() {
      if (st.running) return Promise.resolve();
      if (st.starting) return st.starting;
      if (!isSupported()) {
        var e = new Error('not supported'); e.name = 'NotSupportedError';
        return Promise.reject(e);
      }
      park();
      setStatus('loading');
      var lm = loadLandmarker();
      st.starting = navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: 'user',
          width: { ideal: 320 },     // 小さめの 映像で 読み取る（かるく する）
          height: { ideal: 240 },
          frameRate: { ideal: 30, max: 30 }
        }
      }).then(function (stream) {
        st.stream = stream;
        video.srcObject = stream;
        var pl = video.play();
        return Promise.all([lm, pl && pl.catch ? pl.catch(function () {}) : null]);
      }).then(function (r) {
        st.starting = null;
        if (!st.stream) throw Object.assign(new Error('stopped'), { name: 'AbortError' });
        landmarker = r[0];
        st.running = true;
        st.lastFace = now();
        st.sm = null;
        st.raf = requestAnimationFrame(tick);
      }, function (err) {
        st.starting = null;
        stopStream();
        throw err;
      });
      return st.starting;
    }

    function stopStream() {
      if (st.stream) st.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
      st.stream = null;
      try { video.srcObject = null; } catch (e) {}
    }
    function stop() {
      cancelAnimationFrame(st.raf);
      st.running = false;
      stopStream();
      st.dir = null;
      if (st.sampling) { var s = st.sampling; st.sampling = null; s.done(); }
    }

    function setStatus(s) {
      if (s === st.status) return;
      st.status = s;
      if (opt.onStatus) opt.onStatus(s);
    }
    function setDir(d) {
      if (d === st.dir) return;
      st.dir = d;
      if (opt.onDir) opt.onDir(d);
    }

    // 部屋の 明るさ（1びょうに 1かい、とても 小さく して はかる）
    function checkLight() {
      try {
        lightCtx.drawImage(video, 0, 0, 16, 12);
        var d = lightCtx.getImageData(0, 0, 16, 12).data, sum = 0;
        for (var i = 0; i < d.length; i += 4) sum += d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        st.dark = sum / (d.length / 4) < 45;
      } catch (e) { st.dark = false; }
    }

    function tick() {
      if (!st.running) return;
      st.raf = requestAnimationFrame(tick);
      var t = now();
      if (t - st.lastRun < 1000 / HZ - 4) return;
      st.lastRun = t;
      if (video.readyState < 2 || !landmarker) return;
      if (t - st.lastLight > 1000) { st.lastLight = t; checkLight(); }
      var ts = Math.max(t, st.lastTs + 1);
      st.lastTs = ts;
      var res;
      try { res = landmarker.detectForVideo(video, ts); } catch (e) { return; }
      var lm = res && res.faceLandmarks && res.faceLandmarks[0];
      var f = features(lm);
      if (st.sampling) st.sampling.add(f);
      if (f) {
        st.lastFace = t;
        // こまかい ゆれを ならす
        if (!st.sm) st.sm = { eye: f.eye, head: f.head };
        else { st.sm.eye += (f.eye - st.sm.eye) * 0.5; st.sm.head += (f.head - st.sm.head) * 0.5; }
        st.raw = { eye: st.sm.eye, head: st.sm.head };
        setStatus('ok');
        if (api.canJudge()) {
          st.s = score(st.sm, st.calib, st.source);
          setDir(classify(st.s, st.dir));
        } else {
          st.s = 0;
          setDir('center');
        }
      } else if (t - st.lastFace > 600) {
        st.sm = null;
        st.raw = null;
        setDir(null);
        setStatus(st.dark ? 'dark' : 'noface');
      }
    }

    // ms の 間 あつめて、まんなかの 値（中央値）を かえす
    function sample(ms) {
      return new Promise(function (resolve) {
        var eyes = [], heads = [], n = 0;
        if (st.sampling) st.sampling.done();
        var timer = setTimeout(function () { s.done(); }, ms);
        var s = {
          add: function (f) { n++; if (f) { eyes.push(f.eye); heads.push(f.head); } },
          done: function () {
            clearTimeout(timer);
            if (st.sampling === s) st.sampling = null;
            resolve({ eye: med(eyes), head: med(heads), faceRatio: n ? eyes.length / n : 0, n: n });
          }
        };
        st.sampling = s;
      });
    }

    // あつめはじめる。pause(true) の 間は あつめない。done() で まんなかの 値（中央値）を かえす
    function collect() {
      if (st.sampling) st.sampling.done();
      var eyes = [], heads = [], n = 0, off = false;
      var c = {
        add: function (f) { if (off) return; n++; if (f) { eyes.push(f.eye); heads.push(f.head); } },
        pause: function (p) { off = !!p; },
        done: function () {
          if (st.sampling === c) st.sampling = null;
          off = true;
          return { eye: med(eyes), head: med(heads), faceRatio: n ? eyes.length / n : 0, n: eyes.length };
        }
      };
      st.sampling = c;
      return c;
    }

    return api;
  }

  // ---------- 見た目（いちどだけ 入れる） ----------
  var CSS = [
    '#ss-park{position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:0;pointer-events:none}',
    '.ss-video{display:block;width:100%;height:100%;object-fit:cover;transform:scaleX(-1);background:#3d3a35}',
    '.ss-wrap{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;',
    'background:var(--bg,#f3efe6);color:var(--text,#3d3a35);overflow-y:auto}',
    '.ss-wrap.ss-dim{background:rgba(243,239,230,.6)}',
    '.ss-card{display:flex;flex-direction:column;align-items:center;gap:14px;width:min(760px,94vw);margin:auto;',
    'padding:clamp(18px,3vh,30px) clamp(18px,4vw,40px);background:var(--card,#fffdf7);border:3px solid var(--card-border,#e2dccf);',
    'border-radius:32px;box-shadow:0 6px 0 #d9d2c3;text-align:center}',
    '.ss-title{margin:0;font-size:clamp(28px,4.2vw,40px);font-weight:700;letter-spacing:.04em}',
    '.ss-text{margin:0;font-size:clamp(19px,2.4vw,23px);font-weight:700;line-height:1.6;word-break:keep-all;overflow-wrap:anywhere}',
    '.ss-sub{margin:0;font-size:clamp(16px,2vw,18px);color:var(--muted,#7a746a);line-height:1.5;word-break:keep-all;overflow-wrap:anywhere}',
    '.ss-err{margin:0;padding:10px 16px;font-size:18px;line-height:1.5;background:#fbe3dc;border-radius:12px;word-break:keep-all;overflow-wrap:anywhere}',
    '.ss-btns{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:4px}',
    '.ss-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:68px;padding:8px 28px;font:inherit;',
    'font-size:clamp(20px,2.6vw,26px);font-weight:700;color:var(--text,#3d3a35);border-radius:999px;cursor:pointer;',
    'background:var(--card,#fffdf7);border:3px solid var(--card-border,#e2dccf)}',
    '.ss-btn-go{background:#e3efe2;border-color:#8fb58c}.ss-btn:active{background:var(--active,#f6e7c8)}',
    '.ss-btn:focus-visible{outline:4px solid var(--active-border,#c9a96b);outline-offset:3px}',
    '.ss-icon{width:64px;height:64px;padding:10px;border-radius:50%;background:var(--btn,#e6efe9);border:3px solid var(--btn-border,#a9c2b3)}',
    '.ss-spin{width:44px;height:44px;border-radius:50%;border:6px solid #e8e1d2;border-top-color:#8fb58c;animation:ss-spin 1s linear infinite}',
    // あわせる（くらい はいけいに、あかるい まると キャラクター）
    '.ss-cal{position:fixed;inset:0;z-index:60;overflow:hidden;background:#1c2233;color:#fff;--ssd:max(25vmin,120px)}',
    '.ss-dot{position:absolute;top:42%;width:var(--ssd);height:var(--ssd);margin:calc(var(--ssd)/-2) 0 0 calc(var(--ssd)/-2);',
    'transform:scale(var(--sss,1));transition:opacity .35s ease}',
    '.ss-dot.is-hide{opacity:0;transform:scale(calc(var(--sss,1)*.4))}',
    '.ss-dot.is-show{transition:opacity .45s ease,transform .6s cubic-bezier(.3,1.5,.5,1)}',
    '.ss-dot.is-move{transition:left 1s ease-in-out,transform 1s ease-in-out}',
    '.ss-hop{position:absolute;inset:0}',
    '.ss-dot.is-jump .ss-hop{animation:ss-jump 1s ease-in-out}',
    '.ss-pos-L{left:max(15%,calc(var(--ssd)*.9 + 16px))}.ss-pos-C{left:50%}.ss-pos-R{left:min(85%,calc(100% - var(--ssd)*.9 - 16px))}',
    // まるの ふち：ゆっくり（3びょうに 1かい）あかるく なったり くらく なったり。さは 小さめ
    '.ss-rim{position:absolute;inset:-4%;border-radius:50%;border:calc(var(--ssd)*.045) solid #ffd43b;',
    'box-shadow:0 0 calc(var(--ssd)*.28) rgba(255,214,90,.75);animation:ss-glow 3s ease-in-out infinite}',
    '.ss-face{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 50% 40%,#fffcf2,#ffeeb8);overflow:visible}',
    '.ss-ringsvg{position:absolute;left:-17%;top:-17%;width:134%;height:134%;transform:rotate(-90deg);transition:opacity .3s ease}',
    '.ss-ringsvg.is-off{opacity:0}',
    '.ss-ring{transition:stroke .3s ease}',
    '.ss-cal.is-pause .ss-ring{stroke:#8d93a6}',
    '.ss-say{position:absolute;left:50%;top:73%;transform:translateX(-50%);margin:0;padding:10px 30px;font-size:clamp(28px,4vw,40px);',
    'font-weight:700;color:#fff;background:rgba(255,255,255,.12);border:3px solid rgba(255,255,255,.35);border-radius:999px;white-space:nowrap}',
    '.ss-cal.is-pause .ss-say{background:rgba(255,212,59,.2);border-color:#ffd43b}',
    '.ss-cal-cancel{position:absolute;right:16px;bottom:16px}',
    '.ss-cal-msg{position:absolute;left:50%;top:84%;transform:translateX(-50%);margin:0;font-size:22px;font-weight:700;color:#ffc9a8;white-space:nowrap}',
    '.ss-hana{position:absolute;top:42%;width:calc(var(--ssd)*.5);height:calc(var(--ssd)*.5);margin:calc(var(--ssd)*-.25) 0 0 calc(var(--ssd)*-.25);',
    'animation:ss-pop .5s ease-out;transition:opacity .6s ease}',
    '.ss-hana.is-fade{opacity:0}',
    '.ss-hana svg{width:100%;height:100%}',
    '.ss-cal-done{position:absolute;left:50%;top:76%;transform:translate(-50%,-50%);margin:0;padding:18px 44px;font-size:clamp(36px,6vw,60px);font-weight:700;',
    'color:#3d3a35;background:#ffd43b;border-radius:999px;white-space:nowrap;animation:ss-pop .5s ease-out}',
    // キャラクター（まるの なか・しせんテスト・せってい）
    '.ss-c{position:absolute;inset:7%;transform-origin:50% 85%}',
    '.ss-c svg{display:block;width:100%;height:100%;overflow:visible}',
    '.ss-c-photo{inset:9%}',
    '.ss-c-photo img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%;border:3px solid #fff;box-sizing:border-box;background:#fff}',
    '.ss-arm,.ss-eyes{transform-box:view-box}',
    '.ss-joy{display:none}',
    '.is-happy .ss-joy,.is-on .ss-joy{display:inline}.is-happy .ss-eyes,.is-on .ss-eyes{display:none}',
    // まるの なか：ぴょんぴょん → まばたき → くびを かしげる を くりかえす
    '.ss-dot .ss-c{animation:ss-seq 6s ease-in-out infinite}',
    '.ss-dot .ss-eyes{animation:ss-blink 6s linear infinite}',
    '.ss-dot.is-happy .ss-c{animation:ss-joy .9s ease-in-out infinite}',
    '.ss-dot.is-happy .ss-arm-l{animation:ss-cheer-l .9s ease-in-out infinite}.ss-dot.is-happy .ss-arm-r{animation:ss-cheer-r .9s ease-in-out infinite}',
    '.ss-dot.is-call .ss-c{animation:ss-sway 1.8s ease-in-out infinite}',
    '.ss-dot.is-call .ss-arm-r{animation:ss-wave .8s ease-in-out infinite}',
    '.ss-dot.is-call .ss-c-photo{animation:ss-wiggle .9s ease-in-out infinite}',
    '.ss-dot.is-jump .ss-c{animation:none}',
    '.ss-kira{position:absolute;width:16%;height:16%;margin:-8% 0 0 -8%;pointer-events:none;animation:ss-kira 1.2s ease-out forwards}',
    '.ss-kira svg{display:block;width:100%;height:100%}',
    // テスト
    '.ss-dirs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;width:100%}',
    '.ss-dir{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:10px 4px 8px;',
    'border-radius:24px;border:4px solid var(--card-border,#e2dccf);background:#f6f2e9;color:#b9b1a2}',
    '.ss-tc{position:relative;width:clamp(80px,15vh,130px);aspect-ratio:1/1}',
    '.ss-tc .ss-c{inset:0}',
    '.ss-dir-l{font-size:clamp(16px,2vw,19px);font-weight:700}',
    '.ss-dir .ss-c{animation:ss-sway 3.4s ease-in-out infinite}',
    '.ss-dir[data-d="center"] .ss-c{animation-delay:-1.1s}.ss-dir[data-d="right"] .ss-c{animation-delay:-2.3s}',
    '.ss-dir.is-on{background:#f6e7c8;border-color:#c9a96b;color:var(--text,#3d3a35)}',
    '.ss-dir.is-on .ss-c{animation:ss-joy .8s ease-in-out infinite}',
    '.ss-dir.is-on .ss-arm-l{animation:ss-cheer-l .8s ease-in-out infinite}.ss-dir.is-on .ss-arm-r{animation:ss-cheer-r .8s ease-in-out infinite}',
    '.ss-note{position:absolute;left:70%;top:10%;font-style:normal;font-size:clamp(22px,3vw,30px);font-weight:700;color:#e0884a;pointer-events:none;',
    'animation:ss-note 1.4s ease-out forwards}',
    '.ss-state{margin:0;min-height:1.6em;font-size:clamp(20px,2.6vw,26px);font-weight:700}',
    '.ss-state.is-warn{color:#b4583f}',
    '.ss-prev{width:min(240px,60vw);aspect-ratio:4/3;border-radius:16px;overflow:hidden;border:3px solid var(--card-border,#e2dccf)}',
    '.ss-meter{position:relative;width:100%;height:16px;border-radius:999px;background:#e8e1d2}',
    '.ss-meter i{position:absolute;top:-6px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#3d3a35;transition:left .08s linear}',
    '.ss-meter b{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1.5px;background:#c8665a}',
    // せってい（キャラクター・しゃしん・おと）
    '.ss-look{display:flex;flex-direction:column;gap:10px}',
    '.ss-chip,.ss-look .ss-chip{display:inline-block;width:40px;height:40px;margin:0 6px 0 0;vertical-align:middle;flex:none}',
    '.ss-chip img{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}',
    '.ss-look-note{margin:0;font-size:16px;line-height:1.6;color:var(--muted,#7a746a);word-break:keep-all;overflow-wrap:anywhere}',
    '.ss-look-warn{margin:0;padding:8px 14px;font-size:16px;font-weight:700;line-height:1.6;background:#fbe3dc;border-radius:12px;word-break:keep-all;overflow-wrap:anywhere}',
    '.ss-file{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none}',
    '@keyframes ss-spin{to{transform:rotate(360deg)}}',
    '@keyframes ss-glow{0%,100%{opacity:.6}50%{opacity:1}}',
    '@keyframes ss-seq{0%,26%,100%{transform:translateY(0) rotate(0)}6%,18%{transform:translateY(-16%) rotate(0)}12%{transform:translateY(0) scale(1.04,.96)}',
    '46%,60%{transform:translateY(0) rotate(-14deg)}70%{transform:translateY(0) rotate(0)}}',
    '@keyframes ss-blink{0%,30%,34%,100%{transform:scaleY(1)}32%{transform:scaleY(.1)}}',
    '@keyframes ss-joy{0%,100%{transform:translateY(0) scale(1)}20%{transform:translateY(0) scale(1.06,.94)}50%{transform:translateY(-12%) scale(.97,1.04)}80%{transform:translateY(0) scale(1.04,.96)}}',
    '@keyframes ss-cheer-l{0%,100%{transform:rotate(0)}50%{transform:rotate(60deg)}}',
    '@keyframes ss-cheer-r{0%,100%{transform:rotate(0)}50%{transform:rotate(-60deg)}}',
    '@keyframes ss-wave{0%,100%{transform:rotate(-115deg)}50%{transform:rotate(-155deg)}}',
    '@keyframes ss-sway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}',
    '@keyframes ss-wiggle{0%,100%{transform:rotate(-10deg) translateY(0)}50%{transform:rotate(10deg) translateY(-6%)}}',
    '@keyframes ss-jump{0%,100%{transform:translateY(0)}50%{transform:translateY(-60%)}}',
    '@keyframes ss-kira{0%{transform:scale(.2);opacity:0}35%{transform:scale(1);opacity:1}100%{transform:translate(var(--kx,0),var(--ky,0)) scale(.5);opacity:0}}',
    '@keyframes ss-note{0%{transform:translate(0,0);opacity:0}25%{opacity:1}100%{transform:translate(20%,-160%);opacity:0}}',
    '@keyframes ss-pop{0%{transform:scale(.3);opacity:0}70%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}',
    '.ss-cal-done{animation-name:ss-pop2}@keyframes ss-pop2{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}70%{transform:translate(-50%,-50%) scale(1.1);opacity:1}100%{transform:translate(-50%,-50%) scale(1)}}',
    // うごきを へらす せっていの ときは、はねる・とぶ うごきを とめる（まばたき・てを ふる・ふちの あかるさは のこす）
    '@media (prefers-reduced-motion:reduce){.ss-spin,.ss-hana,.ss-cal-done,.ss-dot .ss-c,.ss-dot.is-happy .ss-c,.ss-dot.is-call .ss-c,',
    '.ss-dot.is-jump .ss-hop,.ss-dir .ss-c,.ss-dir.is-on .ss-c,.ss-note,.ss-kira{animation:none}.ss-kira{opacity:.8}.ss-note{opacity:0}}'
  ].join('');
  function addStyle() {
    if (document.getElementById('ss-style')) return;
    var s = document.createElement('style');
    s.id = 'ss-style';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function el(html) {
    addStyle();
    var d = document.createElement('div');
    d.innerHTML = html;
    var n = d.firstChild;
    document.body.appendChild(n);
    return n;
  }
  var CAM_SVG = '<svg class="ss-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.8l1.4-2h6.6l1.4 2h1.8A2.5 2.5 0 0 1 21 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/><circle cx="12" cy="12.5" r="3.6"/></svg>';

  // ことば（カメラが つかえなかった とき）
  function errorMessage(err) {
    var name = err && err.name;
    if (name === 'NotSupportedError' || name === 'SecurityError' || !isSupported()) {
      return 'この ページでは カメラが つかえません。インターネットの アドレス（https://…）で ひらいてください。';
    }
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return 'カメラを つかう きょかが ありません。iPad の「せってい」→「Safari」→「カメラ」を「きょか」にしてから、もういちど ためしてください。';
    }
    if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'カメラが みつかりません。';
    if (name === 'NotReadableError') return 'カメラを ほかの アプリが つかっているようです。ほかの アプリを とじてから、もういちど ためしてください。';
    return 'カメラの じゅんびが できませんでした。はじめて つかう ときは、インターネットに つながった ところで ためしてください。';
  }

  // ---------- カメラを つかう まえの おしらせ ----------
  // opt: { eye, onOk, onCancel, purpose }  → eye.start() まで する（purpose：なにの ために つかうか。はじめは「ひよこを うごかす」）
  var explained = false;
  function explain(opt) {
    var eye = opt.eye;
    if (eye.isRunning()) { opt.onOk(); return; }
    var w = el('<div class="ss-wrap ss-dim"><div class="ss-card" role="dialog" aria-modal="true" aria-labelledby="ss-t1">' +
      CAM_SVG +
      '<p class="ss-title" id="ss-t1">カメラを つかうね</p>' +
      '<p class="ss-text">どちらを みているかを しらべて ' + (opt.purpose || 'ひよこを うごかす') + 'ために、iPad の まえの カメラを つかいます。<br>' +
      'うつした ようすは この iPad の なかだけで つかい、ほぞんも しないし、どこにも おくりません。</p>' +
      '<p class="ss-sub">このあと「カメラを つかっても いいですか」と きかれたら、「きょか」を おしてね。</p>' +
      '<div class="ss-loading" hidden><div class="ss-spin" aria-hidden="true"></div><p class="ss-sub">じゅんびしています…（はじめては すこし じかんが かかります）</p></div>' +
      '<p class="ss-err" role="alert" hidden></p>' +
      '<div class="ss-btns"><button type="button" class="ss-btn ss-btn-go" data-a="ok">カメラを つかう</button>' +
      '<button type="button" class="ss-btn" data-a="no">やめる</button></div></div></div>');
    var okBtn = w.querySelector('[data-a="ok"]');
    var loading = w.querySelector('.ss-loading');
    var errEl = w.querySelector('.ss-err');
    function close() { if (w.parentNode) w.parentNode.removeChild(w); }
    function go() {
      explained = true;
      audio();   // ボタンを おした ときに おとの じゅんび（iPad）
      errEl.hidden = true;
      loading.hidden = false;
      loading.style.display = 'flex'; loading.style.flexDirection = 'column'; loading.style.alignItems = 'center'; loading.style.gap = '6px';
      okBtn.disabled = true;
      eye.start().then(function () { close(); opt.onOk(); }, function (err) {
        loading.hidden = true; loading.style.display = '';
        okBtn.disabled = false;
        okBtn.textContent = 'もういちど ためす';
        errEl.textContent = errorMessage(err);
        errEl.hidden = false;
      });
    }
    okBtn.addEventListener('click', go);
    w.querySelector('[data-a="no"]').addEventListener('click', function () { eye.stop(); close(); if (opt.onCancel) opt.onCancel(); });
    try { okBtn.focus({ preventScroll: true }); } catch (e) {}
    // いちど せつめい して きょかも あれば、すぐ じゅんびに はいる
    if (explained) go();
  }

  // ---------- よみあげ ----------
  function say(text, on) {
    if (!on || !global.speechSynthesis || !global.SpeechSynthesisUtterance) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      u.rate = 0.9;
      u.volume = 0.9;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  // ---------- おと（ぜんぶ プログラムで つくる。オフラインで なる） ----------
  var actx = null;
  function audio() {
    if (!actx) {
      var C = global.AudioContext || global.webkitAudioContext;
      if (!C) return null;
      try { actx = new C(); } catch (e) { return null; }
    }
    if (actx.state === 'suspended') { try { actx.resume(); } catch (e) {} }
    return actx;
  }
  // iPad では、さわった ときに おとを ならせる ように する
  document.addEventListener('pointerdown', function () { if (actx && actx.state === 'suspended') audio(); }, true);
  function tone(freq, at, dur, vol, type) {
    var a = audio();
    if (!a) return;
    try {
      var t = a.currentTime + at;
      var o = a.createOscillator(), g = a.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
  }
  // ピロン（まるが でた とき）
  function soundPiron(on) {
    if (!on) return;
    tone(1046.5, 0, 0.35, 0.14); tone(2093, 0, 0.2, 0.03);
    tone(1568, 0.11, 0.55, 0.14); tone(3136, 0.11, 0.25, 0.025);
  }
  // キラッ（はなまる）
  function soundKira(on) {
    if (!on) return;
    [1318.5, 1568, 2093].forEach(function (f, k) { tone(f, k * 0.08, 0.4, 0.09); });
  }
  // ぽん（しせんテスト：ひだり・まんなか・みぎ で たかさを かえる）
  var PON = { left: [523.3, 659.3], center: [659.3, 784], right: [784, 1046.5] };
  function soundPon(dir, on) {
    if (!on || !PON[dir]) return;
    tone(PON[dir][0], 0, 0.22, 0.1, 'triangle');
    tone(PON[dir][1], 0.1, 0.3, 0.09, 'triangle');
  }
  // きょうざいの「おと なし」（opt.speak === false）と、せんせいの せってい の りょうほうを みる
  function soundOn(opt) { return opt.speak !== false && loadSettings().sound; }
  function voiceOn(opt) { return opt.speak !== false && loadSettings().voice; }

  // ---------- キャラクター ----------
  // どれも 100×100。ss-arm-l／ss-arm-r：て（ふる・よろこぶ）、ss-eyes：め（まばたき）、ss-joy：うれしい め
  var EYES = function (y, x1, x2, r) {
    return '<g class="ss-eyes" style="transform-origin:50px ' + y + 'px">' +
      '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="#3d3a35"/><circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="#3d3a35"/>' +
      '<circle cx="' + (x1 + r * 0.38) + '" cy="' + (y - r * 0.38) + '" r="' + (r * 0.36) + '" fill="#fff"/><circle cx="' + (x2 + r * 0.38) + '" cy="' + (y - r * 0.38) + '" r="' + (r * 0.36) + '" fill="#fff"/></g>' +
      '<g class="ss-joy" fill="none" stroke="#3d3a35" stroke-width="3.4" stroke-linecap="round">' +
      '<path d="M' + (x1 - 5) + ' ' + (y + 1.5) + ' Q' + x1 + ' ' + (y - 6) + ' ' + (x1 + 5) + ' ' + (y + 1.5) + '"/>' +
      '<path d="M' + (x2 - 5) + ' ' + (y + 1.5) + ' Q' + x2 + ' ' + (y - 6) + ' ' + (x2 + 5) + ' ' + (y + 1.5) + '"/></g>';
  };
  function arms(color, stroke, lx, rx, y, sy) {
    var st = stroke ? ' stroke="' + stroke + '" stroke-width="2"' : '';
    return '<g class="ss-arm ss-arm-l" style="transform-origin:' + (lx + 5) + 'px ' + sy + 'px"><ellipse cx="' + lx + '" cy="' + y + '" rx="7" ry="12" transform="rotate(25 ' + lx + ' ' + y + ')" fill="' + color + '"' + st + '/></g>' +
      '<g class="ss-arm ss-arm-r" style="transform-origin:' + (rx - 5) + 'px ' + sy + 'px"><ellipse cx="' + rx + '" cy="' + y + '" rx="7" ry="12" transform="rotate(-25 ' + rx + ' ' + y + ')" fill="' + color + '"' + st + '/></g>';
  }
  var STAR_PTS = (function () {
    var p = [];
    for (var k = 0; k < 10; k++) {
      var a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 20 : 42;
      p.push((50 + Math.cos(a) * r).toFixed(1) + ',' + (57 + Math.sin(a) * r).toFixed(1));
    }
    return p.join(' ');
  })();
  var CHARA_SVG = {
    hiyoko: arms('#f5c518', '', 22, 78, 68, 58) +
      '<ellipse cx="41" cy="90" rx="7" ry="3.5" fill="#f08c2a"/><ellipse cx="59" cy="90" rx="7" ry="3.5" fill="#f08c2a"/>' +
      '<path d="M45 27 Q50 14 52 26 Q57 16 58 28" fill="none" stroke="#e8b51f" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="50" cy="58" r="31" fill="#ffd43b" stroke="#e8b51f" stroke-width="2"/>' +
      '<ellipse cx="32" cy="64" rx="6" ry="4" fill="#ff9aa2" opacity=".85"/><ellipse cx="68" cy="64" rx="6" ry="4" fill="#ff9aa2" opacity=".85"/>' +
      EYES(52, 40, 60, 5) +
      '<path d="M44 60 L56 60 L50 68 Z" fill="#f08c2a" stroke="#d9731a" stroke-width="1.5" stroke-linejoin="round"/>',
    usagi: '<g transform="rotate(-8 39 34)"><ellipse cx="39" cy="22" rx="7.5" ry="19" fill="#fff" stroke="#d9cbbd" stroke-width="2"/><ellipse cx="39" cy="24" rx="3.6" ry="13" fill="#ffc2cc"/></g>' +
      '<g transform="rotate(8 61 34)"><ellipse cx="61" cy="22" rx="7.5" ry="19" fill="#fff" stroke="#d9cbbd" stroke-width="2"/><ellipse cx="61" cy="24" rx="3.6" ry="13" fill="#ffc2cc"/></g>' +
      arms('#fff', '#d9cbbd', 25, 75, 76, 66) +
      '<circle cx="50" cy="63" r="28" fill="#fff" stroke="#d9cbbd" stroke-width="2"/>' +
      '<ellipse cx="34" cy="71" rx="5.5" ry="3.6" fill="#ffc2cc"/><ellipse cx="66" cy="71" rx="5.5" ry="3.6" fill="#ffc2cc"/>' +
      EYES(59, 41, 59, 4.5) +
      '<ellipse cx="50" cy="67" rx="3.6" ry="2.6" fill="#ff8fa3"/>' +
      '<path d="M50 69.5 Q47 74 43.5 72 M50 69.5 Q53 74 56.5 72" fill="none" stroke="#c98b8b" stroke-width="2" stroke-linecap="round"/>',
    kuma: '<circle cx="28" cy="34" r="11" fill="#b97a45"/><circle cx="28" cy="34" r="6" fill="#f1d2ad"/>' +
      '<circle cx="72" cy="34" r="11" fill="#b97a45"/><circle cx="72" cy="34" r="6" fill="#f1d2ad"/>' +
      arms('#b97a45', '', 23, 77, 74, 64) +
      '<circle cx="50" cy="59" r="30" fill="#c98b52" stroke="#a8693a" stroke-width="2"/>' +
      '<ellipse cx="50" cy="69" rx="13" ry="10" fill="#f1d7b5"/>' +
      '<ellipse cx="31" cy="65" rx="5.5" ry="3.6" fill="#ff9aa2" opacity=".7"/><ellipse cx="69" cy="65" rx="5.5" ry="3.6" fill="#ff9aa2" opacity=".7"/>' +
      EYES(54, 39, 61, 4.6) +
      '<ellipse cx="50" cy="65" rx="5" ry="3.6" fill="#3d3a35"/>' +
      '<path d="M50 68.5 Q50 73 46 74 M50 68.5 Q50 73 54 74" fill="none" stroke="#3d3a35" stroke-width="2" stroke-linecap="round"/>',
    hoshi: arms('#f2b705', '', 18, 82, 62, 54) +
      '<polygon points="' + STAR_PTS + '" fill="#ffcf33" stroke="#e0a800" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<ellipse cx="37" cy="65" rx="4.5" ry="3" fill="#ff9aa2" opacity=".85"/><ellipse cx="63" cy="65" rx="4.5" ry="3" fill="#ff9aa2" opacity=".85"/>' +
      EYES(57, 43, 57, 4) +
      '<path d="M45 65 Q50 70 55 65" fill="none" stroke="#3d3a35" stroke-width="2.4" stroke-linecap="round"/>'
  };
  function charaSvg(kind) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + (CHARA_SVG[kind] || CHARA_SVG.hiyoko) + '</svg>';
  }
  // ---------- しゃしん（この iPad の なかだけに ほぞん。どこにも おくらない） ----------
  function loadPhoto() {
    try { var d = (global.kyozaiStore || localStorage).getItem(PHOTO_KEY); return d && d.indexOf('data:image/') === 0 ? d : null; } catch (e) { return null; }
  }
  function savePhoto(d) { try { (global.kyozaiStore || localStorage).setItem(PHOTO_KEY, d); return true; } catch (e) { return false; } }
  function removePhoto() { try { (global.kyozaiStore || localStorage).removeItem(PHOTO_KEY); } catch (e) {} }
  // いま つかう キャラクター（しゃしんが ない ときは ひよこ）
  function currentChara() {
    var k = loadSettings().chara;
    if (k === 'photo' && !loadPhoto()) k = 'hiyoko';
    return k;
  }
  function charaHTML(kind) {
    kind = kind || currentChara();
    if (kind === 'photo') {
      var ph = loadPhoto();
      if (ph) return '<div class="ss-c ss-c-photo"><img alt="" src="' + ph + '"></div>';
      kind = 'hiyoko';
    }
    return '<div class="ss-c ss-c-' + kind + '">' + charaSvg(kind) + '</div>';
  }
  var KIRA_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 Q11.5 8.5 20 10 Q11.5 11.5 10 20 Q8.5 11.5 0 10 Q8.5 8.5 10 0Z" fill="#fff6b0"/></svg>';

  // ---------- あわせる（キャリブレーション） ----------
  // opt: { speak: true, askSame: true, onDone(calib), onCancel() }
  //   speak：false で おとも よみあげも ださない（きょうざいの「おと なし」）。せんせいの せってい（おと・よみあげ）も みる
  function calibrate(eye, opt) {
    opt = opt || {};
    audio();   // ボタンを おした ときに おとの じゅんび
    var saved = loadCalib();
    if (opt.askSame !== false && saved) {
      var w0 = el('<div class="ss-wrap ss-dim"><div class="ss-card" role="dialog" aria-modal="true" aria-labelledby="ss-t2">' +
        '<p class="ss-title" id="ss-t2">めの じゅんび</p>' +
        '<p class="ss-text">まえに あわせた ときと おなじで いい？</p>' +
        '<p class="ss-sub">すわる ばしょや、iPad の おきかたが かわった ときは「あわせなおす」を えらんでね。</p>' +
        '<div class="ss-btns"><button type="button" class="ss-btn ss-btn-go" data-a="same">まえと おなじ</button>' +
        '<button type="button" class="ss-btn" data-a="redo">あわせなおす</button>' +
        '<button type="button" class="ss-btn" data-a="no">やめる</button></div></div></div>');
      function close0() { if (w0.parentNode) w0.parentNode.removeChild(w0); }
      w0.querySelector('[data-a="same"]').addEventListener('click', function () { close0(); eye.setCalib(saved); if (opt.onDone) opt.onDone(saved); });
      w0.querySelector('[data-a="redo"]').addEventListener('click', function () { close0(); run(); });
      w0.querySelector('[data-a="no"]').addEventListener('click', function () { close0(); if (opt.onCancel) opt.onCancel(); });
      return;
    }
    run();

    function run() {
      audio();
      var useVoice = voiceOn(opt), useSound = soundOn(opt);
      var total = loadSettings().calSec * 1000;
      var w = el('<div class="ss-cal" role="dialog" aria-modal="true" aria-label="めの じゅんび">' +
        '<div class="ss-dot is-hide ss-pos-C" aria-hidden="true"><div class="ss-hop">' +
          '<svg class="ss-ringsvg is-off" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="5"/>' +
          '<circle class="ss-ring" cx="50" cy="50" r="46" fill="none" stroke="#7ee08a" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/></svg>' +
          '<div class="ss-rim"></div>' +
          '<div class="ss-face">' + charaHTML() + '</div></div></div>' +
        '<p class="ss-say" aria-live="polite">ここだよ</p>' +
        '<p class="ss-cal-msg" role="status"></p>' +
        '<button type="button" class="ss-btn ss-cal-cancel">やめる</button></div>');
      var dot = w.querySelector('.ss-dot');
      var hop = w.querySelector('.ss-hop');
      var ringSvg = w.querySelector('.ss-ringsvg');
      var ring = w.querySelector('.ss-ring');
      var sayEl = w.querySelector('.ss-say');
      var msg = w.querySelector('.ss-cal-msg');
      var stopped = false;
      var raf = 0, timer = 0, coll = null, mood = '', lastKira = 0;
      function close() {
        stopped = true;
        cancelAnimationFrame(raf);
        clearTimeout(timer);
        if (coll) { coll.done(); coll = null; }
        try { if (global.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
        if (w.parentNode) w.parentNode.removeChild(w);
      }
      w.querySelector('.ss-cal-cancel').addEventListener('click', function () { close(); if (opt.onCancel) opt.onCancel(); });
      function later(ms, fn) { clearTimeout(timer); timer = setTimeout(function () { if (!stopped) fn(); }, ms); }

      // まんなかを さきに はかると、ひだり・みぎ で「まるを みているか」が わかる
      var ORDER = ['C', 'L', 'R'];
      var got = {};
      var i = 0;
      var P = null;   // いまの まる
      function setText(t) { if (sayEl.textContent !== t) sayEl.textContent = t; }
      function setSize(s) { dot.style.setProperty('--sss', s.toFixed(3)); }
      function setPos(p) { dot.classList.remove('ss-pos-L', 'ss-pos-C', 'ss-pos-R'); dot.classList.add('ss-pos-' + p); }
      // キャラクターの ようす：''（いつもの うごき）・'happy'（みている）・'call'（てを ふって よぶ）
      function setMood(m) {
        if (m === mood) return;
        mood = m;
        dot.classList.toggle('is-happy', m === 'happy');
        dot.classList.toggle('is-call', m === 'call');
      }
      // まわりに 小さな キラキラ
      function kira() {
        if (hop.querySelectorAll('.ss-kira').length >= 8) return;
        var a = Math.random() * Math.PI * 2, r = 56 + Math.random() * 12;
        var k = document.createElement('i');
        k.className = 'ss-kira';
        k.innerHTML = KIRA_SVG;
        k.style.left = (50 + Math.cos(a) * r).toFixed(1) + '%';
        k.style.top = (50 + Math.sin(a) * r).toFixed(1) + '%';
        k.style.setProperty('--kx', (Math.cos(a) * 70).toFixed(0) + '%');
        k.style.setProperty('--ky', (Math.sin(a) * 70).toFixed(0) + '%');
        hop.appendChild(k);
        setTimeout(function () { if (k.parentNode) k.parentNode.removeChild(k); }, 1300);
      }
      // はなまるを その ばしょに のこす（すこし したら きえる）
      function stamp(p) {
        var h = document.createElement('div');
        h.className = 'ss-hana ss-pos-' + p;
        h.setAttribute('aria-hidden', 'true');
        h.innerHTML = HANAMARU_SVG;
        w.insertBefore(h, dot);
        setTimeout(function () { h.classList.add('is-fade'); }, 1400);
        setTimeout(function () { if (h.parentNode) h.parentNode.removeChild(h); }, 2200);
      }
      // つぎの ばしょへ ぴょんと とびうつる（いきなり きえないので、めで おいやすい）
      function jumpTo(p, cb) {
        setMood('');
        ringSvg.classList.add('is-off');
        dot.classList.remove('is-jump');
        void dot.offsetWidth;   // とぶ うごきを はじめから
        dot.classList.add('is-move', 'is-jump');
        setPos(p);
        setSize(CAL_SIZE0);
        later(CAL_JUMP, function () { dot.classList.remove('is-move', 'is-jump'); cb(); });
      }

      // まるを みているか（まんなかは かおが みえれば よい。ひだり・みぎ は まんなかから うごいて いるか）
      function looking() {
        var raw = eye.getRaw();
        if (!raw || eye.getStatus() !== 'ok') return false;
        if (P === 'C' || !got.C) return true;
        var src = eye.getSource();
        function away(k, min) {
          var c = got.C[k];
          if (!isFinite(c) || !isFinite(raw[k])) return false;
          var d = raw[k] - c;
          if (Math.abs(d) < min * 0.5) return false;
          // みぎ は、ひだりと はんたいがわ で ないと いけない
          if (P === 'R' && got.L && isFinite(got.L[k])) {
            var dl = got.L[k] - c;
            if (Math.abs(dl) >= min * 0.5 && d * dl > 0) return false;
          }
          return true;
        }
        return (src !== 'face' && away('eye', MIN_SPAN.eye)) || (src !== 'eye' && away('head', MIN_SPAN.head));
      }

      function nextPoint() {
        if (stopped) return;
        if (i >= ORDER.length) { finish(); return; }
        P = ORDER[i];
        w.classList.remove('is-pause');
        msg.textContent = '';
        if (i === 0) {
          // はじめの まるは、ふわっと 大きく でる
          setPos(P);
          setSize(CAL_SIZE0);
          requestAnimationFrame(function () { requestAnimationFrame(function () {
            if (stopped) return;
            dot.classList.add('is-show');
            dot.classList.remove('is-hide');
            later(600, function () { dot.classList.remove('is-show'); appear(); });
          }); });
        } else {
          jumpTo(P, appear);
        }
      }
      // まるが でた：ピロン と ならして「ここだよ」
      function appear() {
        ring.style.strokeDashoffset = '0';
        setText('ここだよ');
        soundPiron(useSound);
        setTimeout(function () { if (!stopped) say('ここだよ', useVoice); }, useSound ? 450 : 0);
        // みつける じかん（この 間は きろく しない）
        later(CAL_FIND, record);
      }

      function record() {
        coll = eye.collect();
        coll.pause(true);
        ringSvg.classList.remove('is-off');
        setText('じーっと みてね');
        var recMs = 0, badMs = 0, goodMs = 0, pausedMs = 0, paused = false, lastNag = 0, callAt = 0;
        var lastT = performance.now();
        (function frame() {
          if (stopped) return;
          var t = performance.now();
          var dt = Math.min(100, t - lastT);
          lastT = t;
          var ok = looking();
          coll.pause(!ok);
          if (ok) { goodMs += dt; badMs = 0; } else { badMs += dt; goodMs = 0; }
          if (!paused && badMs >= 500) {
            // みていない：のこりの じかんを とめて、キャラクターが てを ふって よぶ
            paused = true;
            callAt = t;
            w.classList.add('is-pause');
            setText('ここだよ');
          } else if (paused && goodMs >= 300) {
            // みたら つづきから
            paused = false;
            w.classList.remove('is-pause');
            msg.textContent = '';
            setText('じーっと みてね');
          }
          if (paused) {
            pausedMs += dt;
            setMood('call');
            var stx = eye.getStatus();
            msg.textContent = stx === 'dark' ? 'へやを あかるくしてね' : stx !== 'ok' ? 'かおが みえないよ' : '';
            // すこし おいてから「ここだよ」。そのあとも ときどき
            if (t - callAt >= CALL_SAY && t - lastNag > (lastNag ? 6000 : 0)) { say('ここだよ', useVoice); lastNag = t; }
            if (pausedMs > CAL_GIVEUP) { giveUp(stx); return; }
          } else {
            if (ok) recMs += dt;
            // ちゃんと みている：よろこんで、キラキラ
            if (ok && goodMs >= 200) {
              setMood('happy');
              if (t - lastKira > 280) { lastKira = t; kira(); }
            } else if (mood === 'call') setMood('');
          }
          var prog = Math.min(1, recMs / total);
          ring.style.strokeDashoffset = String(prog);
          // きろく している あいだに、ゆっくり 小さく する
          setSize(CAL_SIZE0 + (CAL_SIZE1 - CAL_SIZE0) * prog);
          if (recMs >= total) { endPoint(); return; }
          raf = requestAnimationFrame(frame);
        })();
      }

      function giveUp(stx) {
        if (coll) { coll.done(); coll = null; }
        if (stx === 'dark') fail('へやが くらくて、かおが よく みえなかったよ。へやを あかるくしてね。');
        else if (stx !== 'ok') fail('かおが よく みえなかったよ。iPad の まえに すわって、かおが うつるように してね。');
        else fail('まるを みるのが むずかしかったみたい。' +
          (eye.getSource() === 'eye' ? '「かお」や「りょうほう」に すると、わかりやすく なることが あります（せってい）。' : 'かおを すこし むけても いいよ。'));
      }

      function endPoint() {
        var r = coll.done();
        coll = null;
        if (r.n < 8) { giveUp(eye.getStatus()); return; }
        got[P] = r;
        i++;
        // はなまる：キャラクターが よろこんで、すこし やすむ
        ringSvg.classList.add('is-off');
        w.classList.remove('is-pause');
        msg.textContent = '';
        setMood('happy');
        for (var k = 0; k < 4; k++) kira();
        soundKira(useSound);
        setText('はなまる！');
        var was = P;
        later(CAL_REST, function () {
          stamp(was);
          nextPoint();
        });
      }

      function finish() {
        var c = {
          eye: { L: got.L.eye, C: got.C.eye, R: got.R.eye },
          head: { L: got.L.head, C: got.C.head, R: got.R.head },
          date: new Date().toISOString().slice(0, 10)
        };
        var u = usable(c, eye.getSource());
        if (!u.eye && !u.head) {
          fail('ひだり・まんなか・みぎ の ちがいが よく わからなかったよ。' +
            (eye.getSource() === 'eye' ? '「かお」や「りょうほう」に すると、わかりやすく なることが あります（せってい）。' : 'まるを しっかり みてね。かおを すこし むけても いいよ。'));
          return;
        }
        saveCalib(c);
        eye.setCalib(c);
        sayEl.style.display = 'none';
        w.querySelector('.ss-cal-cancel').style.display = 'none';
        // まんなかへ もどって、よろこぶ
        jumpTo('C', function () {
          setMood('happy');
          for (var k = 0; k < 5; k++) kira();
          var d = document.createElement('p');
          d.className = 'ss-cal-done';
          d.setAttribute('role', 'status');
          d.textContent = 'じゅんび できたよ';
          w.insertBefore(d, sayEl);
          say('じゅんび できたよ', useVoice);
          later(2200, function () { close(); if (opt.onDone) opt.onDone(c); });
        });
      }
      function fail(text) {
        close();
        var w2 = el('<div class="ss-wrap ss-dim"><div class="ss-card" role="dialog" aria-modal="true" aria-labelledby="ss-t3">' +
          '<p class="ss-title" id="ss-t3">うまく いかなかったよ</p>' +
          '<p class="ss-text"></p>' +
          '<div class="ss-btns"><button type="button" class="ss-btn ss-btn-go" data-a="again">もういちど</button>' +
          '<button type="button" class="ss-btn" data-a="no">やめる</button></div></div></div>');
        w2.querySelector('.ss-text').textContent = text;
        function close2() { if (w2.parentNode) w2.parentNode.removeChild(w2); }
        w2.querySelector('[data-a="again"]').addEventListener('click', function () { close2(); run(); });
        w2.querySelector('[data-a="no"]').addEventListener('click', function () { close2(); if (opt.onCancel) opt.onCancel(); });
      }
      nextPoint();
    }
  }

  // はなまる
  var HANAMARU_SVG = (function () {
    var petals = '';
    for (var k = 0; k < 10; k++) {
      var a = k / 10 * Math.PI * 2;
      petals += '<circle cx="' + (50 + Math.cos(a) * 34).toFixed(1) + '" cy="' + (50 + Math.sin(a) * 34).toFixed(1) + '" r="12" fill="#fff" stroke="#e0524a" stroke-width="4"/>';
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + petals +
      '<circle cx="50" cy="50" r="34" fill="#fff"/>' +
      '<path d="M50 50 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 0 1 8 -8 a12 12 0 0 1 12 12 a16 16 0 0 1 -16 16 a20 20 0 0 1 -20 -20 a24 24 0 0 1 24 -24" ' +
      'fill="none" stroke="#e0524a" stroke-width="5" stroke-linecap="round"/></svg>';
  })();

  // ---------- せってい：あわせる ときに 1つの まるを みる じかん ----------
  // 教材の せってい 画面に <button data-ss-cal="5|8|12"> を おけば、ここで うごかす
  function renderCalButtons() {
    var v = loadSettings().calSec;
    Array.prototype.forEach.call(document.querySelectorAll('[data-ss-cal]'), function (b) {
      b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-ss-cal')) === v));
    });
  }

  // ---------- せってい：キャラクター・しゃしん・おと・よみあげ ----------
  // 教材の せってい 画面に <div data-ss-look></div> を おけば、ここで ボタンを つくって うごかす
  //   data-ss-h：見出しの class（はじめは set-h）、data-ss-tag：見出しの タグ（はじめは h3）、
  //   data-ss-row：ボタンを ならべる class（はじめは opts）、data-ss-pre：見出しの まえに つける ことば（はじめは「めで：」）
  var CAM_MINI = '<svg class="ss-chip" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.8l1.4-2h6.6l1.4 2h1.8A2.5 2.5 0 0 1 21 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/><circle cx="12" cy="12.5" r="3.6"/></svg>';
  function buildLook(box) {
    addStyle();
    var tag = box.getAttribute('data-ss-tag') || 'h3';
    var hc = box.getAttribute('data-ss-h') || 'set-h';
    var rc = box.getAttribute('data-ss-row') || 'opts';
    var pre = box.getAttribute('data-ss-pre');
    if (pre == null) pre = 'めで：';
    function head(t) { return '<' + tag + ' class="' + hc + '">' + pre + t + '</' + tag + '>'; }
    var charas = '';
    CHARAS.forEach(function (k) {
      charas += '<button type="button" class="btn opt-btn" data-ss-chara="' + k + '" aria-pressed="false">' +
        (k === 'photo' ? '<span class="ss-chip ss-chip-photo">' + CAM_MINI + '</span>' : charaSvg(k).replace('<svg ', '<svg class="ss-chip" ')) +
        CHARA_NAMES[k] + '</button>';
    });
    box.innerHTML =
      head('めの じゅんびと しせんテストの なかま') +
      '<div class="' + rc + '" role="group" aria-label="なかま">' + charas + '</div>' +
      '<div class="' + rc + '" role="group" aria-label="しゃしん">' +
        '<button type="button" class="btn opt-btn" data-ss-photo="take">カメラで とる</button>' +
        '<button type="button" class="btn opt-btn" data-ss-photo="pick">しゃしんから えらぶ</button>' +
        '<button type="button" class="btn opt-btn" data-ss-photo="del">しゃしんを けす</button>' +
        '<input type="file" accept="image/*" capture="environment" class="ss-file" data-ss-file="take" tabindex="-1" aria-hidden="true">' +
        '<input type="file" accept="image/*" class="ss-file" data-ss-file="pick" tabindex="-1" aria-hidden="true">' +
      '</div>' +
      '<p class="ss-look-note">その子の すきな おもちゃ などの しゃしんを、なかまに できます。しゃしんは この iPad の なかだけに ほぞんし、どこにも おくりません。</p>' +
      '<p class="ss-look-warn">ひとの かおが うつった しゃしんは つかわないでください。</p>' +
      head('めの じゅんびと しせんテストの おと・よみあげ') +
      '<div class="' + rc + '" role="group" aria-label="おと・よみあげ">' +
        '<button type="button" class="btn opt-btn" data-ss-sound="1" aria-pressed="false">おと あり</button>' +
        '<button type="button" class="btn opt-btn" data-ss-sound="0" aria-pressed="false">おと なし</button>' +
        '<button type="button" class="btn opt-btn" data-ss-voice="1" aria-pressed="false">よみあげ あり</button>' +
        '<button type="button" class="btn opt-btn" data-ss-voice="0" aria-pressed="false">よみあげ なし</button>' +
      '</div>';
    box.setAttribute('data-ss-built', '1');
  }
  function renderLook() {
    var s = loadSettings(), ph = loadPhoto(), cur = currentChara();
    Array.prototype.forEach.call(document.querySelectorAll('[data-ss-look]'), function (box) {
      if (!box.getAttribute('data-ss-built')) buildLook(box);
      Array.prototype.forEach.call(box.querySelectorAll('[data-ss-chara]'), function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-ss-chara') === cur));
      });
      var chip = box.querySelector('.ss-chip-photo');
      if (chip) chip.innerHTML = ph ? '<img alt="" src="' + ph + '">' : CAM_MINI;
      var del = box.querySelector('[data-ss-photo="del"]');
      if (del) del.hidden = !ph;
      Array.prototype.forEach.call(box.querySelectorAll('[data-ss-sound]'), function (b) {
        b.setAttribute('aria-pressed', String((b.getAttribute('data-ss-sound') === '1') === s.sound));
      });
      Array.prototype.forEach.call(box.querySelectorAll('[data-ss-voice]'), function (b) {
        b.setAttribute('aria-pressed', String((b.getAttribute('data-ss-voice') === '1') === s.voice));
      });
    });
  }
  function pickFile(box, which) {
    var inp = box && box.querySelector('[data-ss-file="' + which + '"]');
    if (inp) inp.click();
  }
  // えらんだ しゃしんを まんなかで 正方形に きりとり、小さく して ほぞん
  function usePhotoFile(file) {
    if (!file) return;
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var S = 256, c = document.createElement('canvas');
      c.width = S; c.height = S;
      var g = c.getContext('2d');
      var wd = img.naturalWidth, ht = img.naturalHeight, m = Math.min(wd, ht);
      g.fillStyle = '#fff';
      g.fillRect(0, 0, S, S);
      g.drawImage(img, (wd - m) / 2, (ht - m) / 2, m, m, 0, 0, S, S);
      URL.revokeObjectURL(url);
      var d;
      try { d = c.toDataURL('image/jpeg', 0.82); } catch (e) { d = null; }
      if (d && savePhoto(d)) saveSettings({ chara: 'photo' });
      else global.alert('しゃしんを ほぞん できませんでした。');
      renderLook();
    };
    img.onerror = function () { URL.revokeObjectURL(url); global.alert('この しゃしんは つかえませんでした。'); };
    img.src = url;
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    var b = t.closest('[data-ss-cal]');
    if (b) { saveSettings({ calSec: Number(b.getAttribute('data-ss-cal')) }); renderCalButtons(); return; }
    var box = t.closest('[data-ss-look]');
    if (!box) return;
    if ((b = t.closest('[data-ss-chara]'))) {
      var k = b.getAttribute('data-ss-chara');
      if (k === 'photo' && !loadPhoto()) { pickFile(box, 'pick'); return; }
      saveSettings({ chara: k });
    } else if ((b = t.closest('[data-ss-photo]'))) {
      var a = b.getAttribute('data-ss-photo');
      if (a === 'del') {
        if (!global.confirm('しゃしんを けしますか？')) return;
        removePhoto();
        if (loadSettings().chara === 'photo') saveSettings({ chara: 'hiyoko' });
      } else { pickFile(box, a); return; }
    } else if ((b = t.closest('[data-ss-sound]'))) {
      saveSettings({ sound: b.getAttribute('data-ss-sound') === '1' });
      if (loadSettings().sound) { audio(); soundPiron(true); }
    } else if ((b = t.closest('[data-ss-voice]'))) {
      saveSettings({ voice: b.getAttribute('data-ss-voice') === '1' });
      if (loadSettings().voice) say('ここだよ', true);
    } else return;
    renderLook();
  });
  document.addEventListener('change', function (e) {
    var inp = e.target;
    if (!inp || !inp.getAttribute || !inp.getAttribute('data-ss-file')) return;
    var f = inp.files && inp.files[0];
    inp.value = '';
    usePhotoFile(f);
  });
  function renderAll() { renderCalButtons(); renderLook(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderAll);
  else renderAll();

  // ---------- しせんテスト ----------
  // opt: { speak, onClose() }
  //   ひだり・まんなか・みぎ に なかまが 3つ。いま はんだん している ほうの なかまが はねて うたい、小さな おとが なる
  function openTest(eye, opt) {
    opt = opt || {};
    audio();
    var labels = { left: 'ひだり', center: 'まんなか', right: 'みぎ' };
    var cells = '';
    ['left', 'center', 'right'].forEach(function (d) {
      cells += '<div class="ss-dir" data-d="' + d + '"><div class="ss-tc">' + charaHTML() + '</div><span class="ss-dir-l">' + labels[d] + '</span></div>';
    });
    var w = el('<div class="ss-wrap"><div class="ss-card" role="dialog" aria-modal="true" aria-labelledby="ss-t4">' +
      '<p class="ss-title" id="ss-t4">しせんテスト</p>' +
      '<p class="ss-sub">ひだり・まんなか・みぎ を みてね。いま はんだん している ほうの なかまが よろこぶよ。</p>' +
      '<div class="ss-dirs">' + cells + '</div>' +
      '<div class="ss-meter" aria-hidden="true"><b style="left:25%"></b><b style="left:75%"></b><i style="left:50%"></i></div>' +
      '<p class="ss-state" role="status" aria-live="polite"></p>' +
      '<div class="ss-prev" hidden></div>' +
      '<div class="ss-btns">' +
        '<button type="button" class="ss-btn" data-a="prev" aria-pressed="false"></button>' +
        '<button type="button" class="ss-btn" data-a="cal">あわせなおす</button>' +
        '<button type="button" class="ss-btn ss-btn-go" data-a="close">おわり</button></div></div></div>');
    var dirs = Array.prototype.slice.call(w.querySelectorAll('.ss-dir'));
    var dotEl = w.querySelector('.ss-meter i');
    var state = w.querySelector('.ss-state');
    var prevBox = w.querySelector('.ss-prev');
    var prevBtn = w.querySelector('[data-a="prev"]');
    var raf = 0, last = '', onDir = null, lastNote = 0, lastPon = 0;
    function renderPrev() {
      var on = loadSettings().preview;
      prevBtn.textContent = on ? 'カメラの えいぞう：だす' : 'カメラの えいぞう：ださない';
      prevBtn.setAttribute('aria-pressed', String(on));
      prevBox.hidden = !on;
      eye.showPreview(on ? prevBox : null);
    }
    prevBtn.addEventListener('click', function () { saveSettings({ preview: !loadSettings().preview }); renderPrev(); });
    // うたっている ♪
    function note(cell) {
      var tc = cell.querySelector('.ss-tc');
      if (!tc || tc.querySelectorAll('.ss-note').length >= 3) return;
      var n = document.createElement('i');
      n.className = 'ss-note';
      n.setAttribute('aria-hidden', 'true');
      n.textContent = Math.random() < 0.5 ? '♪' : '♫';
      n.style.left = (55 + Math.random() * 30).toFixed(0) + '%';
      tc.appendChild(n);
      setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 1500);
    }
    function loop() {
      raf = requestAnimationFrame(loop);
      var st = eye.getStatus(), d = eye.getDir();
      var judge = st === 'ok' && eye.canJudge();
      var text = st === 'loading' ? 'じゅんびしています…'
        : st === 'dark' ? 'へやを あかるくしてね'
        : st === 'noface' ? 'かおが みえないよ'
        : !eye.canJudge() ? '「あわせなおす」で あわせてね'
        : d === 'left' ? 'ひだり' : d === 'right' ? 'みぎ' : 'まんなか';
      var key = st + d + text;
      dotEl.style.left = (50 + clamp(eye.getScore(), -1.5, 1.5) / 1.5 * 50).toFixed(1) + '%';
      var t = now();
      if (onDir && t - lastNote > 600) { lastNote = t; note(onDir); }
      if (key === last) return;
      last = key;
      state.textContent = text;
      state.classList.toggle('is-warn', st === 'dark' || st === 'noface');
      var nd = judge ? d : null, next = null;
      dirs.forEach(function (x) {
        var on = !!nd && x.getAttribute('data-d') === nd;
        x.classList.toggle('is-on', on);
        if (on) next = x;
      });
      if (next && next !== onDir && t - lastPon > 200) { lastPon = t; soundPon(nd, soundOn(opt)); lastNote = t; note(next); }
      onDir = next;
    }
    function close() {
      cancelAnimationFrame(raf);
      eye.showPreview(null);
      if (w.parentNode) w.parentNode.removeChild(w);
      if (opt.onClose) opt.onClose();
    }
    w.querySelector('[data-a="close"]').addEventListener('click', close);
    w.querySelector('[data-a="cal"]').addEventListener('click', function () {
      w.style.display = 'none';
      cancelAnimationFrame(raf);
      calibrate(eye, { speak: opt.speak, askSame: false,
        onDone: function () { w.style.display = ''; last = ''; loop(); },
        onCancel: function () { w.style.display = ''; last = ''; loop(); } });
    });
    renderPrev();
    loop();
    return { close: close };
  }

  global.Shisen = {
    create: create,
    isSupported: isSupported,
    explain: explain,
    calibrate: calibrate,
    openTest: openTest,
    errorMessage: errorMessage,
    loadSettings: loadSettings,
    saveSettings: saveSettings,
    loadCalib: loadCalib,
    renderCalButtons: renderCalButtons,
    renderLook: renderLook,
    CHARAS: CHARAS,
    CAL_SECS: CAL_SECS,
    saveCalib: saveCalib,
    // テスト・ほかの 教材 用
    features: features,
    score: score,
    classify: classify,
    MP_VERSION: MP_VERSION
  };
})(window);
