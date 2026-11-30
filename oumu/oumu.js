// おうむがえし
// こえを きいて、こえが おわったら すぐ おなじ こえで かえす。
// ・こえの はじまり・おわりの はんだんは 共通の 部品（shared/koe-switch.js）の しきい値を つかう
// ・録音は この ページの 中の 一時的な ところに だけ おき、かえしおわったら すぐ けす。保存も 送信も しない
// ・音の ファイルは つかわない（オフラインで うごく）
(function () {
  'use strict';

  var KS = window.KoeSwitch;
  var STORE_KEY = 'oumu-v1';

  var MODES = [
    { id: 'normal', label: 'そのまま' },
    { id: 'high', label: 'たかい こえ' },
    { id: 'low', label: 'ひくい こえ' },
    { id: 'slow', label: 'ゆっくり' },
    { id: 'fast', label: 'はやい' },
    { id: 'echo', label: 'やまびこ' },
    { id: 'robot', label: 'ロボット' }
  ];
  var WAITS = [500, 800, 1000, 1500, 2000];      // こえが とまってから かえすまで（ミリびょう）
  var MAXES = [3, 5, 7, 10];                     // 録音の いちばん ながい じかん（びょう）
  var REST_MS = 500;                             // かえしおわってから つぎを きくまで
  var PRE_ROLL = 0.35;                           // こえの はじまりの すこし まえも いれる（びょう）
  var TAIL_KEEP = 0.2;                           // こえの おわりの あとに のこす（びょう）
  var MIN_VOICE = 0.12;                          // これより みじかい 音は かえさない（びょう）

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function $(id) { return document.getElementById(id); }

  // ---------- ほぞん（この iPad の中だけ） ----------
  var conf = { mode: 'normal', wait: 800, maxSec: 10 };
  try {
    var d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (d) {
      if (MODES.some(function (m) { return m.id === d.mode; })) conf.mode = d.mode;
      if (WAITS.indexOf(d.wait) >= 0) conf.wait = d.wait;
      if (MAXES.indexOf(d.maxSec) >= 0) conf.maxSec = d.maxSec;
    }
  } catch (e) {}
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(conf)); return true; } catch (e) { return false; }
  }

  // ---------- がめん ----------
  var bird = $('bird');
  var statusEl = $('status');
  var stopBtn = $('stopBtn');
  var stopText = $('stopText');
  var micAsk = $('micAsk');
  var micErr = $('micErr');
  var settingsEl = $('settings');
  var bodyG = bird.querySelector('.body-g');
  var beakG = bird.querySelector('.beak-low-g');

  var STATUS_TEXT = {
    off: 'はじめる を おしてね',
    listen: 'おはなし してね',
    record: 'きいてるよ',
    play: 'まねっこ するよ',
    rest: 'まねっこ するよ',
    paused: 'とまってるよ',
    setting: 'せってい ちゅう'
  };
  var state = 'off';
  function setState(s) {
    state = s;
    var cls = s === 'rest' ? 'play' : s === 'setting' ? 'paused' : s;
    bird.setAttribute('class', 'bird is-' + cls);
    statusEl.className = 'status is-' + cls;
    statusEl.textContent = STATUS_TEXT[s];
    if (s !== 'play' && s !== 'rest') { bodyG.style.transform = ''; beakG.style.transform = ''; }
    if (koe) koe.enabled = (s === 'listen');
  }

  // かえしかたの ボタン
  var modesEl = $('modes');
  MODES.forEach(function (m) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn mode';
    b.setAttribute('role', 'radio');
    b.dataset.mode = m.id;
    b.textContent = m.label;
    b.addEventListener('click', function () {
      conf.mode = m.id;
      save();
      renderModes();
    });
    modesEl.appendChild(b);
  });
  function renderModes() {
    Array.prototype.forEach.call(modesEl.children, function (b) {
      var on = b.dataset.mode === conf.mode;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
  }
  renderModes();
  modesEl.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var i = MODES.findIndex(function (m) { return m.id === conf.mode; });
    i = (i + (e.key === 'ArrowRight' ? 1 : MODES.length - 1)) % MODES.length;
    conf.mode = MODES[i].id;
    save();
    renderModes();
    modesEl.children[i].focus();
  });

  // ---------- マイク ----------
  var koe = null;
  var ctx = null;
  var proc = null, procSink = null;
  var pre = [];          // こえの まえの 音（すこしだけ）
  var preLen = 0;
  var rec = null;        // 録音ちゅうの 音の かたまり
  var recLen = 0;
  var lastLoud = 0;      // さいごに こえが あった ところ（rec の なかの ばしょ）
  var loudLen = 0;       // こえが あった ながさ
  var quietSince = 0;
  var restTimer = 0;
  var playing = null;    // かえしている 音

  function now() { return performance.now(); }

  function makeKoe() {
    var ks = KS.loadSettings();
    koe = KS.create({
      threshold: ks.threshold,
      cooldown: 0,
      minDuration: 80,
      needQuiet: true,
      onTrigger: function () { if (state === 'listen') startRecord(); },
      onLevel: onLevel,
      onStop: function () { cleanupAudio(); setState('off'); micAsk.hidden = false; }
    });
  }

  function startMic() {
    if (!KS || !KS.isSupported()) {
      showMicErr(KS ? KS.errorMessage({ name: 'NotSupportedError' }) : 'この ページでは マイクが つかえません。');
      return;
    }
    if (!koe) makeKoe();
    $('micOkBtn').disabled = true;
    koe.start().then(function () {
      $('micOkBtn').disabled = false;
      ctx = koe.getContext();
      var src = koe.getSource();
      if (!ctx || !src) return;
      // 音を うけとる しくみ（スピーカーには ならさない）
      proc = ctx.createScriptProcessor(2048, 1, 1);
      procSink = ctx.createGain();
      procSink.gain.value = 0;
      src.connect(proc);
      proc.connect(procSink);
      procSink.connect(ctx.destination);
      proc.onaudioprocess = onAudio;
      micAsk.hidden = true;
      stopBtn.hidden = false;
      setPaused(false);
    }, function (err) {
      $('micOkBtn').disabled = false;
      showMicErr(KS.errorMessage(err));
    });
  }
  function showMicErr(msg) {
    micErr.textContent = msg;
    micErr.hidden = false;
  }

  function cleanupAudio() {
    clearTimeout(restTimer);
    stopPlaying();
    if (proc) { proc.onaudioprocess = null; try { proc.disconnect(); } catch (e) {} }
    if (procSink) { try { procSink.disconnect(); } catch (e) {} }
    proc = procSink = null;
    ctx = null;
    forget();
  }
  function stopMic() {
    cleanupAudio();
    if (koe && koe.isRunning()) koe.stop();
  }

  // 録音した 声を けす
  function forget() {
    pre = []; preLen = 0;
    rec = null; recLen = 0;
    lastLoud = 0; loudLen = 0;
  }

  // マイクの 音（すこしずつ とどく）
  function onAudio(e) {
    var input = e.inputBuffer.getChannelData(0);
    var sr = e.inputBuffer.sampleRate;
    if (state === 'listen') {
      // こえの はじまりを のがさないように、すこし まえの 音だけ とっておく
      pre.push(new Float32Array(input));
      preLen += input.length;
      while (pre.length > 1 && preLen - pre[0].length >= PRE_ROLL * sr) preLen -= pre.shift().length;
    } else if (state === 'record' && rec) {
      var chunk = new Float32Array(input);
      var th = koe.getThreshold();
      if (KS.levelOf(chunk) >= th * 0.92) {
        lastLoud = recLen + chunk.length;
        loudLen += chunk.length;
      }
      rec.push(chunk);
      recLen += chunk.length;
      if (recLen >= conf.maxSec * sr) finishRecord();
    } else if (preLen) {
      pre = []; preLen = 0;
    }
  }

  function startRecord() {
    rec = pre;
    recLen = preLen;
    lastLoud = recLen;
    loudLen = 0;
    pre = []; preLen = 0;
    quietSince = 0;
    setState('record');
  }

  // 毎こま：こえの おわりを みる・メーター
  function onLevel(shown, th) {
    if (state === 'record' && koe) {
      var raw = koe.getRawLevel();
      var t = now();
      if (raw >= th * 0.92) quietSince = 0;
      else if (!quietSince) quietSince = t;
      else if (t - quietSince >= conf.wait) finishRecord();
    }
    if (!settingsEl.hidden) drawMeter(shown, th);
  }

  function finishRecord() {
    if (state !== 'record') return;
    var sr = ctx ? ctx.sampleRate : 44100;
    var chunks = rec || [];
    var total = recLen;
    rec = null; recLen = 0;
    if (!ctx || loudLen < MIN_VOICE * sr) {   // ものおとだけ だった
      chunks = null;
      forget();
      setState('listen');
      return;
    }
    var end = Math.min(total, lastLoud + Math.round(TAIL_KEEP * sr));
    var data = new Float32Array(end);
    var pos = 0;
    for (var i = 0; i < chunks.length && pos < end; i++) {
      var c = chunks[i];
      var n = Math.min(c.length, end - pos);
      data.set(n === c.length ? c : c.subarray(0, n), pos);
      pos += n;
    }
    chunks = null;
    forget();
    play(data, sr);
  }

  // ---------- かえす ----------
  function play(data, sr) {
    setState('play');
    prepare(data, sr);
    var mode = conf.mode;
    if (mode === 'slow') data = stretch(data, sr, 0.65);
    else if (mode === 'fast') data = stretch(data, sr, 1.5);

    var buf = ctx.createBuffer(1, data.length, sr);
    buf.getChannelData(0).set(data);
    data = null;

    var src = ctx.createBufferSource();
    src.buffer = buf;
    if (mode === 'high') src.playbackRate.value = 1.5;
    else if (mode === 'low') src.playbackRate.value = 0.7;

    var out = ctx.createGain();
    out.gain.value = 1;
    var an = ctx.createAnalyser();
    an.fftSize = 1024;
    an.smoothingTimeConstant = 0.3;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 4;
    out.connect(an);
    an.connect(comp);
    comp.connect(ctx.destination);

    var nodes = [src, out, an, comp];
    var tail = 0.15;
    if (mode === 'echo') {
      // やまびこ：おくれて なんども 小さく かえってくる
      var delay = ctx.createDelay(1.5);
      delay.delayTime.value = 0.38;
      var fb = ctx.createGain();
      fb.gain.value = 0.45;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      var wet = ctx.createGain();
      wet.gain.value = 0.8;
      src.connect(out);
      src.connect(delay);
      delay.connect(lp);
      lp.connect(fb);
      fb.connect(delay);
      lp.connect(wet);
      wet.connect(out);
      nodes.push(delay, fb, lp, wet);
      tail = 2.4;
    } else if (mode === 'robot') {
      // ロボット：ひくい 音で こえを ゆらす ＋ みじかい ひびき
      var ring = ctx.createGain();
      ring.gain.value = 0;
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = 55;
      var depth = ctx.createGain();
      depth.gain.value = 1.4;
      osc.connect(depth);
      depth.connect(ring.gain);
      var comb = ctx.createDelay(0.1);
      comb.delayTime.value = 0.011;
      var cfb = ctx.createGain();
      cfb.gain.value = 0.5;
      src.connect(ring);
      ring.connect(out);
      ring.connect(comb);
      comb.connect(cfb);
      cfb.connect(comb);
      cfb.connect(out);
      osc.start();
      nodes.push(ring, osc, depth, comb, cfb);
      tail = 0.4;
    } else {
      src.connect(out);
    }

    var dur = buf.duration / src.playbackRate.value + tail;
    var p = { nodes: nodes, an: an, buf: new Float32Array(an.fftSize), raf: 0, timer: 0, bounce: 0, lastTs: 0 };
    playing = p;
    src.start();
    p.timer = setTimeout(function () { endPlay(p); }, dur * 1000);
    p.raf = requestAnimationFrame(function step(ts) {
      if (playing !== p) return;
      p.raf = requestAnimationFrame(step);
      animate(p, ts);
    });
  }

  // 小さい こえも ききやすい 大きさに そろえる
  function prepare(data, sr) {
    var peak = 0;
    for (var i = 0; i < data.length; i++) { var a = Math.abs(data[i]); if (a > peak) peak = a; }
    var g = peak > 0 ? Math.min(4, 0.9 / peak) : 1;
    var fade = Math.min(data.length >> 1, Math.round(0.01 * sr));
    for (var j = 0; j < data.length; j++) {
      var f = 1;
      if (j < fade) f = j / fade;
      else if (j >= data.length - fade) f = (data.length - 1 - j) / fade;
      data[j] *= g * f;
    }
  }

  // こえの 高さは そのままで、はやさだけ かえる（speed が 1 より 小さいと ゆっくり）
  function stretch(input, sr, speed) {
    var N = Math.round(0.05 * sr) & ~1;
    var H = N >> 1;
    var tol = Math.round(0.012 * sr);
    var win = new Float32Array(N);
    for (var i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
    var outLen = Math.floor(input.length / speed) + N;
    var out = new Float32Array(outLen);
    var norm = new Float32Array(outLen);
    var prev = 0;
    for (var k = 0; ; k++) {
      var op = k * H;
      if (op + N > outLen) break;
      var nominal = Math.round(op * speed);
      if (nominal + N + tol >= input.length) break;
      var pos = nominal;
      if (k > 0) {
        // まえの かたまりと いちばん つながりの よい ところを さがす
        var target = prev + H;
        var best = -Infinity;
        for (var dd = -tol; dd <= tol; dd += 4) {
          var c = nominal + dd;
          if (c < 0) continue;
          var s = 0;
          for (var m = 0; m < N; m += 4) s += input[c + m] * input[target + m];
          if (s > best) { best = s; pos = c; }
        }
      }
      for (var j = 0; j < N; j++) {
        out[op + j] += input[pos + j] * win[j];
        norm[op + j] += win[j];
      }
      prev = pos;
    }
    var used = 0;
    for (var q = 0; q < outLen; q++) {
      if (norm[q] > 1e-3) { out[q] /= norm[q]; used = q + 1; }
    }
    return used < input.length / 4 ? input : out.subarray(0, used);
  }

  // くちばしと からだを こえの 大きさに あわせて うごかす
  function animate(p, ts) {
    var dt = p.lastTs ? Math.min((ts - p.lastTs) / 1000, 0.1) : 0;
    p.lastTs = ts;
    var data = p.buf;
    if (p.an.getFloatTimeDomainData) p.an.getFloatTimeDomainData(data);
    else {
      var b = new Uint8Array(data.length);
      p.an.getByteTimeDomainData(b);
      for (var i = 0; i < b.length; i++) data[i] = (b[i] - 128) / 128;
    }
    var lv = clamp((KS.levelOf(data) - 0.25) / 0.6, 0, 1);
    p.bounce += dt * (4 + lv * 8);
    beakG.style.transform = 'translateY(' + (lv * 16).toFixed(1) + 'px)';
    var y = -Math.abs(Math.sin(p.bounce * Math.PI)) * (6 + lv * 16);
    var sq = 1 + lv * 0.04;
    bodyG.style.transform = 'translateY(' + y.toFixed(1) + 'px) scale(' + (1 / sq).toFixed(3) + ',' + sq.toFixed(3) + ')';
  }

  function stopPlaying() {
    var p = playing;
    if (!p) return;
    playing = null;
    cancelAnimationFrame(p.raf);
    clearTimeout(p.timer);
    p.nodes.forEach(function (n) {
      try { if (n.stop) n.stop(); } catch (e) {}
      try { n.disconnect(); } catch (e) {}
      if (n.buffer) { try { n.buffer = null; } catch (e) {} }
    });
    p.nodes = null;
  }

  function endPlay(p) {
    if (playing !== p) return;
    stopPlaying();       // かえした こえは ここで けす
    setState('rest');
    clearTimeout(restTimer);
    restTimer = setTimeout(function () {
      if (state === 'rest') setState('listen');
    }, REST_MS);
  }

  // ---------- とめる ----------
  function setPaused(on) {
    clearTimeout(restTimer);
    if (on) {
      if (state === 'record') { rec = null; recLen = 0; }
      stopPlaying();
      forget();
      setState('paused');
    } else {
      setState('listen');
    }
    stopBtn.setAttribute('aria-pressed', String(on));
    stopText.textContent = on ? 'はじめる' : 'とめる';
    stopBtn.querySelector('svg').innerHTML = on
      ? '<path d="M7 4.5v15l13-7.5z"/>'
      : '<rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/>';
  }
  stopBtn.addEventListener('click', function () {
    if (!koe || !koe.isRunning()) { micAsk.hidden = false; return; }
    setPaused(state !== 'paused');
  });

  $('micOkBtn').addEventListener('click', function () {
    micErr.hidden = true;
    startMic();
  });

  // ほかの 画面に かわったら マイクを とめる（もどったら「はじめる」から）
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && koe && koe.isRunning()) {
      stopMic();
      setState('off');
      stopBtn.hidden = true;
      settingsEl.hidden = true;
      micAsk.hidden = false;
    }
  });
  window.addEventListener('pagehide', stopMic);

  // ---------- 先生用 せってい（ながおし） ----------
  var gearBtn = $('gearBtn');
  var gearHint = $('gearHint');
  var holdTimer = 0, hintTimer = 0, opened = false;
  var stateBeforeSet = 'listen';

  function makeOpts(el, list, key, label) {
    list.forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn opt';
      b.textContent = label(v);
      b.dataset.v = v;
      b.addEventListener('click', function () {
        conf[key] = v;
        if (!save()) {
          $('setErr').textContent = 'この iPad では せっていを ほぞん できません。ページを とじると もとに もどります。';
          $('setErr').hidden = false;
        }
        renderOpts();
      });
      el.appendChild(b);
    });
  }
  function secLabel(ms) { return String(ms / 1000) + 'びょう'; }
  makeOpts($('waitOpts'), WAITS, 'wait', secLabel);
  makeOpts($('maxOpts'), MAXES, 'maxSec', function (s) { return s + 'びょう'; });
  function renderOpts() {
    [['waitOpts', 'wait'], ['maxOpts', 'maxSec']].forEach(function (a) {
      Array.prototype.forEach.call($(a[0]).children, function (b) {
        b.setAttribute('aria-pressed', String(Number(b.dataset.v) === conf[a[1]]));
      });
    });
  }

  function openSettings() {
    renderOpts();
    $('setErr').hidden = true;
    stateBeforeSet = state === 'paused' ? 'paused' : state === 'off' ? 'off' : 'listen';
    if (state !== 'off') {
      clearTimeout(restTimer);
      if (state === 'record') { rec = null; recLen = 0; }
      stopPlaying();
      forget();
      setState('setting');
    }
    lampCount = 0;
    $('lampText').textContent = koe && koe.isRunning() ? 'まってるよ' : 'マイクを はじめると うごくよ';
    placeLine();
    settingsEl.hidden = false;
    $('setCloseBtn').focus({ preventScroll: true });
  }
  function closeSettings() {
    if (settingsEl.hidden) return;
    settingsEl.hidden = true;
    if (state === 'setting') {
      if (stateBeforeSet === 'paused') setState('paused');
      else setState('listen');
    }
    gearBtn.focus({ preventScroll: true });
  }
  $('setCloseBtn').addEventListener('click', closeSettings);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSettings(); });

  function startHold() {
    clearTimeout(holdTimer);
    opened = false;
    gearHint.hidden = true;
    gearBtn.classList.add('is-pressing');
    holdTimer = setTimeout(function () {
      opened = true;
      gearBtn.classList.remove('is-pressing');
      openSettings();
    }, 1000);
  }
  function endHold() {
    if (!holdTimer) return;
    clearTimeout(holdTimer);
    holdTimer = 0;
    gearBtn.classList.remove('is-pressing');
    if (!opened) {
      gearHint.hidden = false;
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () { gearHint.hidden = true; }, 1800);
    }
  }
  gearBtn.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    try { gearBtn.setPointerCapture(e.pointerId); } catch (err) {}
    startHold();
  });
  gearBtn.addEventListener('pointerup', endHold);
  gearBtn.addEventListener('pointercancel', endHold);
  gearBtn.addEventListener('lostpointercapture', endHold);
  gearBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  gearBtn.addEventListener('click', function (e) { e.preventDefault(); });
  gearBtn.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); startHold(); }
  });
  gearBtn.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') endHold(); });

  // こえテスト（せっていの 中）
  var meterFill = $('meterFill');
  var meterLine = $('meterLine');
  var meterEl = meterFill.parentNode;
  var lamp = $('lamp');
  var lampCount = 0, lampTimer = 0, wasOver = false;
  function currentTh() { return koe ? koe.getThreshold() : KS.loadSettings().threshold; }
  function placeLine() {
    var th = currentTh();
    meterLine.style.left = (th * 100) + '%';
    $('thValue').textContent = Math.round(th * 100);
  }
  function drawMeter(lv, th) {
    meterFill.style.width = (lv * 100).toFixed(1) + '%';
    var over = koe && koe.getRawLevel() >= th;
    meterEl.classList.toggle('is-over', !!over);
    if (over && !wasOver) {
      lampCount++;
      lamp.classList.add('is-on');
      $('lampText').textContent = 'はんのう！（' + lampCount + '）';
      clearTimeout(lampTimer);
      lampTimer = setTimeout(function () { lamp.classList.remove('is-on'); }, 500);
    }
    wasOver = !!over;
  }
  function stepThreshold(dv) {
    var th = clamp(Math.round((currentTh() + dv) * 100) / 100, 0.1, 0.9);
    if (koe) koe.setThreshold(th);
    // ほかの こえの 教材と おなじ ところに ほぞん
    if (!KS.saveSettings({ threshold: th })) {
      $('setErr').textContent = 'この iPad では せっていを ほぞん できません。ページを とじると もとに もどります。';
      $('setErr').hidden = false;
    }
    placeLine();
  }
  $('thUpBtn').addEventListener('click', function () { stepThreshold(0.05); });
  $('thDownBtn').addEventListener('click', function () { stepThreshold(-0.05); });

  setState('off');
  if (!KS) showMicErr('マイクの しくみを よみこめませんでした。ページを よみこみ なおしてください。');
})();
