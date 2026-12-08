// おうむがえし
// こえを きいて、こえが おわったら すぐ おなじ こえで かえす。
// ・こえの はじまり・おわりの はんだんは 共通の 部品（shared/koe-switch.js）の しきい値を つかう
// ・はなしはじめが きれないように、マイクの 音を いつも 直前の 1びょう ぶん（せっていで 0.5〜2びょう）だけ
//   メモリに ためておき、こえが はじまったら 録音の さいしょに くっつける。ためた 音は どんどん すてる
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
    { id: 'robot', label: 'ロボット' },
    { id: 'dog', label: 'いぬご' },
    { id: 'cat', label: 'ねこご' }
  ];
  // いぬご・ねこご の なきごえ（animal.js）
  var SUBS = {
    dog: { key: 'dog', items: [['puppy', 'こいぬ'], ['bigdog', 'おおきい いぬ']] },
    cat: { key: 'cat', items: [['kitten', 'こねこ'], ['adultcat', 'おとな ねこ']] }
  };
  var CHARAS = { inko: 'インコ', enaga: 'シマエナガ' };
  var LISTENS = ['always', 'button'];            // ずっと きく ／ ボタンを おしたら きく
  var WAITS = [500, 800, 1000, 1500, 2000];      // こえが とまってから かえすまで（ミリびょう）
  var MAXES = [3, 5, 7, 10];                     // 録音の いちばん ながい じかん（びょう）
  var PRES = [500, 1000, 1500, 2000];            // こえの まえを ためておく ながさ（ミリびょう）
  var MINS = [100, 200, 300, 500];               // これより みじかい 音は かえさない（ミリびょう）
  var CALLS = [0, 1, 2, 3, 4, 5];                // こえを かける までの ふん（0 は しない）
  var REST_MS = 500;                             // かえしおわってから つぎを きくまで
  var BUTTON_LISTEN_MS = 10000;                  // ボタンを おしてから きく じかん
  var TAIL_KEEP = 0.2;                           // こえの おわりの あとに のこす（びょう）
  var LEAD_KEEP = 0.3;                           // こえの はじまりの まえに のこす（びょう）
  var SMALL_DOWN = 0.12;                         // 「ちいさい こえも ひろう」で さげる ぶん
  var AUTO_RANGE = 0.1;                          // 自動で かえる はば（上にも 下にも）
  var AUTO_MARGIN = 0.22;                        // まわりの 音より これだけ 大きいと こえと みる

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function $(id) { return document.getElementById(id); }
  function now() { return performance.now(); }
  function pick(list, v, d) { return list.indexOf(v) >= 0 ? v : d; }

  // ---------- ほぞん（この iPad の中だけ） ----------
  var conf = { mode: 'normal', listen: 'always', wait: 800, maxSec: 10, pre: 1000, minVoice: 200,
               small: false, auto: false, call: 0, chara: 'inko', dog: 'puppy', cat: 'kitten' };
  try {
    var d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (d) {
      if (MODES.some(function (m) { return m.id === d.mode; })) conf.mode = d.mode;
      conf.listen = pick(LISTENS, d.listen, conf.listen);
      conf.wait = pick(WAITS, d.wait, conf.wait);
      conf.maxSec = pick(MAXES, d.maxSec, conf.maxSec);
      conf.pre = pick(PRES, d.pre, conf.pre);
      conf.minVoice = pick(MINS, d.minVoice, conf.minVoice);
      conf.small = d.small === true;
      conf.auto = d.auto === true;
      conf.call = pick(CALLS, d.call, conf.call);
      if (CHARAS[d.chara]) conf.chara = d.chara;
      conf.dog = pick(['puppy', 'bigdog'], d.dog, conf.dog);
      conf.cat = pick(['kitten', 'adultcat'], d.cat, conf.cat);
    }
  } catch (e) {}
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(conf)); return true; } catch (e) { return false; }
  }

  // ---------- がめん ----------
  var bird = null, bodyG = null, beakG = null;
  var statusEl = $('status');
  var stopBtn = $('stopBtn');
  var stopText = $('stopText');
  var listenBtn = $('listenBtn');
  var listenText = $('listenText');
  var micAsk = $('micAsk');
  var micErr = $('micErr');
  var settingsEl = $('settings');

  var STATUS_TEXT = {
    off: 'はじめる を おしてね',
    wait: 'まってるよ',
    listen: 'おはなし してね',
    record: 'きいてるよ',
    play: 'まねっこ するよ',
    rest: 'まねっこ するよ',
    call: 'おはなし してね',
    paused: 'とまってるよ',
    setting: 'せってい ちゅう'
  };
  var LOOK = { rest: 'play', call: 'play', setting: 'paused' };
  var state = 'off';
  var birdCls = '';
  function setState(s) {
    state = s;
    var cls = LOOK[s] || s;
    birdCls = 'bird ' + conf.chara + ' is-' + cls;
    bird.setAttribute('class', birdCls);
    statusEl.className = 'status is-' + cls;
    statusEl.textContent = STATUS_TEXT[s];
    if (s !== 'play' && s !== 'rest' && s !== 'call') { bodyG.style.transform = ''; beakG.style.transform = ''; }
    if (koe) koe.enabled = (s === 'listen');
    if (s !== 'listen') listenUntil = 0;
    renderListenBtn();
    keepAwake(micOn() && s !== 'paused' && s !== 'off');
  }
  function micOn() { return !!(koe && koe.isRunning() && ctx); }

  // ---------- なかま（キャラクター） ----------
  var charaBtns = Array.prototype.slice.call(document.querySelectorAll('.chara-btn'));
  function setChara(id) {
    conf.chara = CHARAS[id] ? id : 'inko';
    var el = conf.chara === 'enaga' ? $('birdEnaga') : $('birdInko');
    if (bird && bird !== el) { bodyG.style.transform = ''; beakG.style.transform = ''; }
    [$('birdInko'), $('birdEnaga')].forEach(function (b) { if (b !== el) b.setAttribute('hidden', ''); });
    bird = el;
    bird.removeAttribute('hidden');
    bodyG = bird.querySelector('.body-g');
    beakG = bird.querySelector('.beak-low-g');
    bird.setAttribute('class', 'bird ' + conf.chara + ' is-' + (LOOK[state] || state));
    charaBtns.forEach(function (b) {
      var on = b.dataset.chara === conf.chara;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    Array.prototype.forEach.call(document.querySelectorAll('.chara-name'), function (n) { n.textContent = CHARAS[conf.chara]; });
  }
  charaBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { setChara(b.dataset.chara); save(); });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var nb = charaBtns[(i + 1) % charaBtns.length];
      setChara(nb.dataset.chara); save(); nb.focus();
    });
  });
  setChara(conf.chara);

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
    renderSubs();
  }
  // いぬご・ねこご を えらんだ ときだけ、どんな いぬ・ねこ かの ボタンを 出す
  var subsEl = $('subs');
  var subsFor = '';
  function renderSubs() {
    var sub = SUBS[conf.mode];
    subsEl.hidden = !sub;
    if (!sub) { subsFor = ''; return; }
    if (subsFor !== conf.mode) {
      subsFor = conf.mode;
      subsEl.innerHTML = '';
      sub.items.forEach(function (it) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn sub';
        b.setAttribute('role', 'radio');
        b.dataset.v = it[0];
        b.textContent = it[1];
        b.addEventListener('click', function () { conf[sub.key] = it[0]; save(); renderSubs(); });
        subsEl.appendChild(b);
      });
    }
    Array.prototype.forEach.call(subsEl.children, function (b) {
      var on = b.dataset.v === conf[sub.key];
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
  }
  subsEl.addEventListener('keydown', function (e) {
    var sub = SUBS[conf.mode];
    if (!sub || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    var i = sub.items.findIndex(function (it) { return it[0] === conf[sub.key]; });
    i = (i + 1) % sub.items.length;
    conf[sub.key] = sub.items[i][0];
    save();
    renderSubs();
    subsEl.children[i].focus();
  });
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

  // ---------- 画面を くらく しない（きいている あいだ） ----------
  var wakeLock = null, wakePending = false, wakeWant = false;
  function keepAwake(on) {
    wakeWant = on;
    if (!('wakeLock' in navigator)) return;
    if (on) {
      if (wakeLock || wakePending) return;
      wakePending = true;
      navigator.wakeLock.request('screen').then(function (lock) {
        wakePending = false;
        if (!wakeWant) { lock.release().catch(function () {}); return; }
        wakeLock = lock;
        lock.addEventListener('release', function () { if (wakeLock === lock) wakeLock = null; });
      }).catch(function () { wakePending = false; });
    } else if (wakeLock) {
      var l = wakeLock;
      wakeLock = null;
      l.release().catch(function () {});
    }
  }
  // マイクを つかっている あいだは、新しい版への 自動の 再読み込みを しない（pwa.js が 見る）
  window.kyozaiBusy = function () { return micOn(); };

  // ---------- よみあげ（「おはなし してね」と こえを かける） ----------
  var synth = window.speechSynthesis || null;
  var jaVoice = null, speechReady = false;
  function pickVoice() {
    if (!synth) return;
    var ja = (synth.getVoices() || []).filter(function (v) { return /^ja(-|_|$)/i.test(v.lang); });
    jaVoice = ja.filter(function (v) { return v.localService; })[0] || ja[0] || null;   // 端末内の 声を 優先
  }
  if (synth) {
    pickVoice();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', pickVoice);
    else synth.onvoiceschanged = pickVoice;
  }
  function makeUtter(text, volume) {
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    if (jaVoice) u.voice = jaVoice;
    u.rate = 1;
    u.pitch = 1.3;
    u.volume = volume;
    return u;
  }
  // iPad では、さいしょの よみあげを タップの 中で しておく
  function unlockSpeech() {
    if (speechReady || !synth || !window.SpeechSynthesisUtterance) return;
    speechReady = true;
    try { synth.speak(makeUtter(' ', 0)); } catch (e) {}
  }

  // ---------- マイク ----------
  var koe = null;
  var ctx = null;
  var proc = null, procSink = null;
  var pre = [];          // こえの まえの 音（メモリの 中だけ。ふるい ものから すてる）
  var preLv = [];        // pre の かたまりごとの 大きさ
  var preLen = 0;
  var rec = null;        // 録音ちゅうの 音の かたまり
  var recLv = null;
  var recLen = 0;
  var recPre = 0;        // rec の うち、ためておいた ぶんの ながさ
  var lastLoud = 0;      // さいごに こえが あった ところ（rec の なかの ばしょ）
  var loudLen = 0;       // こえが あった ながさ
  var quietSince = 0;
  var restTimer = 0;
  var playing = null;    // かえしている 音
  var calling = null;    // こえかけ ちゅう
  var lastVoiceAt = 0;   // さいごに こえを かえした（または きはじめた）とき
  var listenUntil = 0;   // 「ボタンを おしたら きく」で きく おわりの とき
  var lastAudioAt = 0;   // さいごに マイクの 音が とどいた とき
  var autoRestartAt = 0;
  var floor = -1;        // まわりの 音の 大きさ（自動で かえる とき）
  var wantMic = false;   // マイクを つかいたい（とめていない）

  var base = KS ? KS.loadSettings().threshold : 0.5;   // こえテストで きめた しきい値（ほかの 教材と 共通）
  function baseTh() { return base; }
  // いま つかう しきい値（ちいさい こえも ひろう・自動で かえる を くわえた もの）
  function effTh() {
    var th = baseTh();
    if (conf.small) th -= SMALL_DOWN;
    if (conf.auto && floor >= 0) th += clamp(floor + AUTO_MARGIN - th, -AUTO_RANGE, AUTO_RANGE);
    return clamp(th, 0.06, 0.95);
  }
  function applyTh() {
    if (koe) koe.setThreshold(effTh());
  }

  function makeKoe() {
    koe = KS.create({
      threshold: effTh(),
      cooldown: 0,
      minDuration: conf.minVoice,
      needQuiet: true,
      onTrigger: function () { if (state === 'listen') startRecord(); },
      onLevel: onLevel,
      onStop: onMicLost
    });
  }

  function startMic(auto) {
    if (!KS || !KS.isSupported()) {
      showMicErr(KS ? KS.errorMessage({ name: 'NotSupportedError' }) : 'この ページでは マイクが つかえません。');
      return;
    }
    if (!koe) makeKoe();
    koe.setMinDuration(conf.minVoice);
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
      lastAudioAt = now();
      wantMic = true;
      micAsk.hidden = true;
      stopBtn.hidden = false;
      applyTh();
      if (!settingsEl.hidden) { setState('setting'); placeLine(); return; }
      setPaused(false);
    }, function (err) {
      $('micOkBtn').disabled = false;
      if (auto) { askAgain(); return; }
      showMicErr(KS.errorMessage(err));
    });
  }
  function showMicErr(msg) {
    micErr.textContent = msg;
    micErr.hidden = false;
  }
  // じどうで マイクを つなぎなおせなかった とき
  function askAgain() {
    stopMic();
    setState('off');
    stopBtn.hidden = true;
    micErr.hidden = true;
    micAsk.hidden = false;
  }
  // マイクが とちゅうで とまった（ほかの アプリが つかった など）：いちど だけ じどうで つなぎなおす
  function onMicLost() {
    cleanupAudio();
    if (wantMic && document.visibilityState === 'visible' && now() - autoRestartAt > 10000) {
      autoRestartAt = now();
      setTimeout(function () { startMic(true); }, 1000);
    } else {
      askAgain();
    }
  }

  function cleanupAudio() {
    clearTimeout(restTimer);
    stopPlaying();
    stopCalling();
    if (proc) { proc.onaudioprocess = null; try { proc.disconnect(); } catch (e) {} }
    if (procSink) { try { procSink.disconnect(); } catch (e) {} }
    proc = procSink = null;
    ctx = null;
    forget();
  }
  function stopMic() {
    cleanupAudio();
    if (koe && koe.isRunning()) koe.stop();
    keepAwake(false);
  }

  // ためた 音・録音した 声を けす
  function forget() {
    pre = []; preLv = []; preLen = 0;
    rec = null; recLv = null; recLen = 0; recPre = 0;
    lastLoud = 0; loudLen = 0;
  }

  // マイクの 音（すこしずつ とどく）
  function onAudio(e) {
    lastAudioAt = now();
    var input = e.inputBuffer.getChannelData(0);
    var sr = e.inputBuffer.sampleRate;
    if (state === 'listen' || state === 'wait') {
      var chunk = new Float32Array(input);
      var lv = KS.levelOf(chunk);
      // まわりの 音の 大きさを みる（さがる ときは はやく、あがる ときは ゆっくり）
      if (floor < 0) floor = lv;
      else if (lv < floor) floor += (lv - floor) * 0.3;
      else floor += (lv - floor) * 0.003;
      if (state === 'listen') {
        // はなしはじめを のがさないように、直前の 音だけ ためておく（ふるい ものから すてる）
        pre.push(chunk);
        preLv.push(lv);
        preLen += chunk.length;
        while (pre.length > 1 && preLen - pre[0].length >= conf.pre / 1000 * sr) {
          preLen -= pre.shift().length;
          preLv.shift();
        }
      }
    } else if (state === 'record' && rec) {
      var c = new Float32Array(input);
      var l = KS.levelOf(c);
      if (l >= effTh() * 0.92) {
        lastLoud = recLen + c.length;
        loudLen += c.length;
      }
      rec.push(c);
      recLv.push(l);
      recLen += c.length;
      if (recLen - recPre >= conf.maxSec * sr) finishRecord();
    }
    if (state !== 'listen' && preLen) { pre = []; preLv = []; preLen = 0; }
  }

  function startRecord() {
    rec = pre;
    recLv = preLv;
    recLen = recPre = preLen;
    lastLoud = recLen;
    // こえと はんだん された ぶん（minDuration）は もう ためた 音の 中に ある
    loudLen = Math.round(koe.getMinDuration() / 1000 * (ctx ? ctx.sampleRate : 44100));
    pre = []; preLv = []; preLen = 0;
    quietSince = 0;
    stopTilt();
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

  function afterTurn() {
    // つぎは どう まつか
    if (state === 'paused' || state === 'setting' || state === 'off') return;
    if (conf.listen === 'button') setState('wait');
    else { lastVoiceAt = now(); setState('listen'); }
  }

  function finishRecord() {
    if (state !== 'record') return;
    var sr = ctx ? ctx.sampleRate : 44100;
    var chunks = rec || [];
    var lvs = recLv || [];
    var total = recLen;
    rec = null; recLv = null; recLen = 0;
    if (!ctx || loudLen < conf.minVoice / 1000 * sr) {   // みじかい ものおと だけ だった
      chunks = lvs = null;
      forget();
      if (conf.listen === 'button' && listenUntilSaved > now()) { setState('listen'); listenUntil = listenUntilSaved; }
      else if (conf.listen === 'button') setState('wait');
      else setState('listen');
      return;
    }
    // ためておいた 音の うち、こえの まえの しずかな ところは みじかく する（かえすのが おそく ならないように）
    var quiet = Math.max(effTh() * 0.55, floor >= 0 ? floor + 0.06 : 0);
    var startAt = 0, pos0 = 0;
    for (var k = 0; k < lvs.length; k++) {
      if (lvs[k] >= quiet) { startAt = Math.max(0, pos0 - Math.round(LEAD_KEEP * sr)); break; }
      pos0 += chunks[k].length;
    }
    var end = Math.min(total, lastLoud + Math.round(TAIL_KEEP * sr));
    if (startAt >= end) startAt = 0;
    var data = new Float32Array(end - startAt);
    var pos = 0, src = 0;
    for (var i = 0; i < chunks.length && src < end; i++) {
      var c = chunks[i];
      var a = Math.max(0, startAt - src), b = Math.min(c.length, end - src);
      if (b > a) { data.set(c.subarray(a, b), pos); pos += b - a; }
      src += c.length;
    }
    chunks = lvs = null;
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
    else if ((mode === 'dog' || mode === 'cat') && window.OumuAnimal) {
      // こえの くぎり・高さ・大きさ だけを よみとって、なきごえを つくる（もとの こえは すぐ すてる）
      var made = OumuAnimal.synth(data, sr, mode === 'dog' ? conf.dog : conf.cat);
      data = made.data;
    }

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
      animate(p, ts, readLevel(p));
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

  function readLevel(p) {
    var data = p.buf;
    if (p.an.getFloatTimeDomainData) p.an.getFloatTimeDomainData(data);
    else {
      var b = new Uint8Array(data.length);
      p.an.getByteTimeDomainData(b);
      for (var i = 0; i < b.length; i++) data[i] = (b[i] - 128) / 128;
    }
    return clamp((KS.levelOf(data) - 0.25) / 0.6, 0, 1);
  }

  // くちばしと からだを こえの 大きさに あわせて うごかす
  function animate(p, ts, lv) {
    var dt = p.lastTs ? Math.min((ts - p.lastTs) / 1000, 0.1) : 0;
    p.lastTs = ts;
    p.bounce += dt * (4 + lv * 8);
    beakG.style.transform = 'translateY(' + (lv * (conf.chara === 'enaga' ? 7 : 16)).toFixed(1) + 'px)';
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
    restThen(afterTurn);
  }
  // かえした 音を マイクが ひろわないように、すこし まってから つぎへ
  function restThen(fn, text) {
    setState('rest');
    if (text) statusEl.textContent = text;
    clearTimeout(restTimer);
    restTimer = setTimeout(function () { if (state === 'rest') fn(); }, REST_MS);
  }

  // ---------- しばらく こえが ないとき「おはなし してね」 ----------
  function startCall() {
    setState('call');
    stopTilt();
    var c = { raf: 0, timer: 0, bounce: 0, lastTs: 0, t0: now() };
    calling = c;
    var done = function () {
      if (calling !== c) return;
      stopCalling();
      restThen(function () { lastVoiceAt = now(); setState('listen'); }, STATUS_TEXT.call);
    };
    var spoke = false;
    if (synth && window.SpeechSynthesisUtterance) {
      try {
        synth.cancel();
        var u = makeUtter('おはなし してね', 1);
        u.onend = done;
        u.onerror = done;
        synth.speak(u);
        spoke = true;
      } catch (e) {}
    }
    if (!spoke) chime();
    c.timer = setTimeout(done, spoke ? 4000 : 1200);    // よみあげが おわらない とき の ための よび
    c.raf = requestAnimationFrame(function step(ts) {
      if (calling !== c) return;
      c.raf = requestAnimationFrame(step);
      var t = (ts - c.t0) / 1000;
      animate(c, ts, t < 1.6 ? 0.5 + 0.5 * Math.sin(t * 18) : 0);
    });
  }
  function stopCalling() {
    var c = calling;
    if (!c) return;
    calling = null;
    cancelAnimationFrame(c.raf);
    clearTimeout(c.timer);
    try { if (synth) synth.cancel(); } catch (e) {}
  }
  // よみあげが つかえない とき：やさしい 音（その場で つくる）
  function chime() {
    if (!ctx) return;
    [660, 880].forEach(function (f, i) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      var t = ctx.currentTime + i * 0.22;
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.55);
    });
  }

  // ---------- ときどき くびを かしげる・まばたき ----------
  var tiltTimer = 0, tiltEnd = 0, blinkTimer = 0;
  function stopTilt() {
    clearTimeout(tiltEnd);
    bird.classList.remove('do-tilt', 'tilt-left');
  }
  function scheduleTilt() {
    clearTimeout(tiltTimer);
    tiltTimer = setTimeout(function () {
      if (state === 'listen' && !bird.classList.contains('do-tilt')) {
        if (Math.random() < 0.35) bird.classList.add('tilt-left');
        bird.classList.add('do-tilt');
        tiltEnd = setTimeout(stopTilt, 1900);
      }
      scheduleTilt();
    }, 3500 + Math.random() * 4500);
  }
  function scheduleBlink() {
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(function () {
      if (state !== 'paused' && state !== 'setting') {
        bird.classList.add('do-blink');
        setTimeout(function () {
          bird.classList.remove('do-blink');
          // ときどき 2かい つづけて
          if (Math.random() < 0.3) setTimeout(function () {
            bird.classList.add('do-blink');
            setTimeout(function () { bird.classList.remove('do-blink'); }, 140);
          }, 180);
        }, 150);
      }
      scheduleBlink();
    }, 2200 + Math.random() * 4300);
  }
  scheduleTilt();
  scheduleBlink();

  // ---------- 「ボタンを おしたら きく」 ----------
  var listenUntilSaved = 0;
  function renderListenBtn() {
    var show = conf.listen === 'button' && micOn() && state !== 'paused' && state !== 'off' && state !== 'setting';
    listenBtn.hidden = !show;
    if (!show) return;
    var on = state === 'listen';
    listenBtn.disabled = !(state === 'wait' || state === 'listen');
    listenBtn.classList.toggle('is-on', on);
    if (on && listenUntil) {
      listenText.textContent = 'きいてるよ（のこり ' + Math.max(0, Math.ceil((listenUntil - now()) / 1000)) + '）';
    } else {
      listenText.textContent = 'きいて';
    }
  }
  listenBtn.addEventListener('click', function () {
    if (!micOn() || !(state === 'wait' || state === 'listen')) return;
    setState('listen');
    listenUntil = listenUntilSaved = now() + BUTTON_LISTEN_MS;
    renderListenBtn();
  });

  // ---------- 1びょう ごとの みまわり（ずっと まっていても とまらないように） ----------
  setInterval(function () {
    if (!micOn()) return;
    var t = now();
    // iPad が 音の しくみを 止めていたら うごかしなおす
    if (ctx.state !== 'running' && ctx.resume) { try { ctx.resume(); } catch (e) {} }
    // マイクの 音が とどかなく なったら つなぎなおす
    if (t - lastAudioAt > 4000 && document.visibilityState === 'visible') {
      if (t - autoRestartAt > 10000) {
        autoRestartAt = t;
        stopMic();
        startMic(true);
      } else {
        askAgain();
      }
      return;
    }
    if (conf.auto) applyTh();
    if (wakeWant && !wakeLock) keepAwake(true);
    if (state === 'listen' && conf.listen === 'button') {
      if (listenUntil && t >= listenUntil) { listenUntil = listenUntilSaved = 0; setState('wait'); return; }
      renderListenBtn();
    }
    // しばらく こえが ないとき
    if (state === 'listen' && conf.listen === 'always' && conf.call > 0 && t - lastVoiceAt >= conf.call * 60000) {
      startCall();
    }
  }, 1000);

  // ---------- とめる ----------
  function setPaused(on) {
    clearTimeout(restTimer);
    stopPlaying();
    stopCalling();
    stopTilt();
    forget();
    stopBtn.setAttribute('aria-pressed', String(on));
    stopText.textContent = on ? 'はじめる' : 'とめる';
    stopBtn.querySelector('svg').innerHTML = on
      ? '<path d="M7 4.5v15l13-7.5z"/>'
      : '<rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/>';
    if (on) setState('paused');
    else if (conf.listen === 'button') setState('wait');
    else { lastVoiceAt = now(); setState('listen'); }
  }
  stopBtn.addEventListener('click', function () {
    if (!micOn()) { micAsk.hidden = false; return; }
    setPaused(state !== 'paused');
  });

  $('micOkBtn').addEventListener('click', function () {
    micErr.hidden = true;
    unlockSpeech();
    startMic(false);
  });

  // ほかの 画面に かわったら マイクを とめる。もどったら じどうで つなぎなおす（だめなら「はじめる」から）
  var resumeAfterShow = false;
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      if (micOn()) {
        resumeAfterShow = state !== 'paused';
        stopMic();
        setState('off');
        stopBtn.hidden = true;
      }
    } else if (resumeAfterShow && wantMic) {
      resumeAfterShow = false;
      autoRestartAt = now();
      startMic(true);
    }
  });
  window.addEventListener('pagehide', function () { wantMic = false; stopMic(); });

  // ---------- 先生用 せってい（ながおし） ----------
  var gearBtn = $('gearBtn');
  var gearHint = $('gearHint');
  var holdTimer = 0, hintTimer = 0, opened = false;
  var stateBeforeSet = 'listen';
  var optGroups = [];

  function secLabel(ms) { return String(ms / 1000) + 'びょう'; }
  function makeOpts(id, key, items, after) {
    var el = $(id);
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn opt';
      b.textContent = it[1];
      b.addEventListener('click', function () {
        conf[key] = it[0];
        if (!save()) {
          $('setErr').textContent = 'この iPad では せっていを ほぞん できません。ページを とじると もとに もどります。';
          $('setErr').hidden = false;
        }
        renderOpts();
        if (after) after();
      });
      el.appendChild(b);
    });
    optGroups.push({ el: el, key: key, items: items });
  }
  makeOpts('listenOpts', 'listen', [['always', 'ずっと きく'], ['button', 'ボタンを おしたら きく']]);
  makeOpts('waitOpts', 'wait', WAITS.map(function (v) { return [v, secLabel(v)]; }));
  makeOpts('maxOpts', 'maxSec', MAXES.map(function (v) { return [v, v + 'びょう']; }));
  makeOpts('preOpts', 'pre', PRES.map(function (v) { return [v, secLabel(v)]; }));
  makeOpts('minOpts', 'minVoice', MINS.map(function (v) { return [v, secLabel(v)]; }),
    function () { if (koe) koe.setMinDuration(conf.minVoice); });
  makeOpts('smallOpts', 'small', [[false, 'ひろわない'], [true, 'ひろう']], function () { applyTh(); placeLine(); });
  makeOpts('autoOpts', 'auto', [[false, 'かえない'], [true, 'かえる']], function () { applyTh(); placeLine(); });
  makeOpts('callOpts', 'call', CALLS.map(function (v) { return [v, v ? v + 'ふん ごと' : 'かけない']; }));
  function renderOpts() {
    optGroups.forEach(function (g) {
      Array.prototype.forEach.call(g.el.children, function (b, i) {
        b.setAttribute('aria-pressed', String(g.items[i][0] === conf[g.key]));
      });
    });
  }

  function openSettings() {
    renderOpts();
    $('setErr').hidden = true;
    stateBeforeSet = state;
    if (state !== 'off') {
      clearTimeout(restTimer);
      stopPlaying();
      stopCalling();
      stopTilt();
      forget();
      setState('setting');
    }
    lampCount = 0;
    $('lampText').textContent = micOn() ? 'まってるよ' : 'マイクを はじめると うごくよ';
    placeLine();
    settingsEl.hidden = false;
    $('setCloseBtn').focus({ preventScroll: true });
  }
  function closeSettings() {
    if (settingsEl.hidden) return;
    settingsEl.hidden = true;
    if (state === 'setting') setPaused(stateBeforeSet === 'paused');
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
  function placeLine() {
    var th = effTh();
    meterLine.style.left = (th * 100) + '%';
    $('thValue').textContent = Math.round(baseTh() * 100);
    var note = '';
    if (conf.small || conf.auto) {
      note = 'いま はんのう する おおきさ：' + Math.round(th * 100) +
        '（' + [conf.small ? 'ちいさい こえも ひろう' : '', conf.auto ? 'じどうで かえる' : ''].filter(Boolean).join('・') + ' を くわえた もの）';
    }
    $('thNow').textContent = note;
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
    if (conf.auto) placeLine();
  }
  function stepThreshold(dv) {
    var th = clamp(Math.round((baseTh() + dv) * 100) / 100, 0.1, 0.9);
    base = th;
    // ほかの こえの 教材と おなじ ところに ほぞん
    if (!KS.saveSettings({ threshold: th })) {
      $('setErr').textContent = 'この iPad では せっていを ほぞん できません。ページを とじると もとに もどります。';
      $('setErr').hidden = false;
    }
    applyTh();
    placeLine();
  }
  $('thUpBtn').addEventListener('click', function () { stepThreshold(0.05); });
  $('thDownBtn').addEventListener('click', function () { stepThreshold(-0.05); });

  setState('off');
  if (!KS) showMicErr('マイクの しくみを よみこめませんでした。ページを よみこみ なおしてください。');
})();
