// まいつきの あそび：おとと よみあげ（音は ぜんぶ この ページの 中で 作る）
// ・きゅうに 大きな 音は 出さない（ぜんたいを 小さめに し、出だしを やわらかく する）
// ・busy()：音や よみあげが 鳴って いる 間と すぐ あとは true（「こえ」の ときに 自分の 音へ 反応しない ため）
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var TAIL = 0.45;           // 音が おわって から、声を うけつける まで（びょう）
  var ctx = null, master = null;
  var on = true, slow = false;
  var busyUntil = 0;

  function now() { return performance.now() / 1000; }
  function hold(sec) { busyUntil = Math.max(busyUntil, now() + sec + TAIL); }

  function audio() {
    if (!AC) return null;
    if (!ctx) {
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.5;
        master.connect(ctx.destination);
      } catch (e) { ctx = null; return null; }
    }
    if (ctx.state !== 'running' && ctx.resume) { try { ctx.resume().catch(function () {}); } catch (e) {} }
    return ctx;
  }
  // iPad では、さわった ときに 音の じゅんびを する
  ['touchend', 'click'].forEach(function (t) { document.addEventListener(t, function () { if (on) audio(); }, true); });

  // f：たかさ、at：なんびょう後、d：ながさ、v：大きさ（0〜0.3）、to：とちゅうで かわる たかさ
  function tone(f, at, d, v, type, to) {
    var a = audio();
    if (!a) return;
    var t = a.currentTime + at;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(0.03, d / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + d + 0.05);
    return o;
  }
  function noise(at, d, v, freq) {
    var a = audio();
    if (!a) return;
    var t = a.currentTime + at;
    var len = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, len, a.sampleRate), x = buf.getChannelData(0);
    for (var i = 0; i < len; i++) x[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf;
    f.type = 'bandpass'; f.frequency.value = freq || 1800; f.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + d * 0.25);
    g.gain.linearRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t);
  }
  // 音の 名前 → [ながさ, ならしかた]
  var SOUNDS = {
    kimaru: [0.3, function () { tone(659, 0, 0.14, 0.12); tone(880, 0.09, 0.22, 0.12); }],
    pon: [0.25, function () { tone(420, 0, 0.22, 0.2, 'sine', 210); }],
    pyon: [0.3, function () { tone(330, 0, 0.26, 0.15, 'triangle', 720); }],
    pushu: [1.1, function () { noise(0, 1.1, 0.12, 1500); tone(300, 0, 0.9, 0.05, 'sine', 120); }],
    fuwa: [0.7, function () { noise(0, 0.7, 0.07, 700); }],
    // わっはっは（ひくめで やさしい 笑い声）
    warau: [1.3, function () { [392, 440, 415, 392, 349].forEach(function (f, i) { tone(f, i * 0.23, 0.2, 0.12, 'triangle', f * 0.8); }); }],
    // でんしゃの しゅっぱつ（やさしい チャイム）
    chime: [0.9, function () { [659, 523, 784].forEach(function (f, i) { tone(f, i * 0.2, 0.42, 0.1, 'triangle'); }); }],
    dekita: [1.5, function () {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.17, 0.5, 0.11, 'triangle'); });
      tone(784, 0.72, 0.75, 0.07); tone(1047, 0.72, 0.75, 0.07);
    }]
  };
  function play(name) {
    var s = SOUNDS[name];
    if (!on || !s) return;
    try { s[1](); hold(s[0]); } catch (e) {}
  }

  // ---------- よみあげ ----------
  var synth = window.speechSynthesis || null;
  var voice = null, id = 0, timer = 0, speaking = false, keep = null;
  function pickVoice() {
    var ja = (synth.getVoices() || []).filter(function (v) { return /^ja(-|_|$)/i.test(v.lang); });
    voice = ja.filter(function (v) { return v.localService; })[0] || ja[0] || null;
  }
  if (synth) {
    pickVoice();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice);
    else synth.onvoiceschanged = pickVoice;
  }
  // nagara：true なら 鳴って いる 間も 入力を とめない（「こえ」の ときは つかわない）
  // ふし：[[なんびょう後, 高さ, ながさ, 大きさ, 音色, とちゅうで かわる 高さ], …]
  var narasu = [];
  function fushi(ns, nagara) {
    if (!on || !ns.length) return;
    try {
      narasu = narasu.concat(ns.map(function (n) { return tone(n[1], n[0], n[2], n[3], n[4], n[5]); }).filter(Boolean)).slice(-200);
      if (nagara) return;
      hold(Math.max.apply(null, ns.map(function (n) { return n[0] + n[2]; })));
    } catch (e) {}
  }

  // とちゅうで もどった とき・おとを けした とき に、ふしを とめる
  function tomeru() {
    if (!narasu.length) return;
    narasu.forEach(function (o) { try { o.stop(); } catch (e) {} });
    narasu = [];
    if (!speaking) busyUntil = Math.min(busyUntil, now() + TAIL);
  }

  function say(text) {
    quiet();
    if (!on || !synth || !text) return;
    var me = ++id, tries = 0;
    var est = 1200 + text.length * (slow ? 260 : 180);
    function fin() {
      if (me !== id) return;
      clearTimeout(timer);
      if (speaking) hold(0);
      speaking = false;
    }
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    if (voice) u.voice = voice;
    u.rate = slow ? 0.65 : 0.9;
    u.onend = fin;
    u.onerror = fin;
    keep = u;                // けされると onend が こない ことが ある
    speaking = true;
    synth.speak(u);
    // よみおわりの しらせが こない ときの ため（まだ よんで いたら すこし のばす）
    timer = setTimeout(function wait() {
      if (synth.speaking && tries++ < 4) { timer = setTimeout(wait, 1500); return; }
      fin();
    }, est);
  }
  function quiet() {
    id++;
    clearTimeout(timer);
    if (speaking) hold(0);
    speaking = false;
    if (synth) { try { synth.cancel(); } catch (e) {} }
  }

  window.TsukiOto = {
    play: play,
    fushi: fushi,
    tomeru: tomeru,
    say: say,
    quiet: quiet,
    speaking: function () { return speaking; },
    busy: function () { return speaking || now() < busyUntil; },
    setOn: function (v) { on = !!v; if (!on) { quiet(); tomeru(); } },
    setSlow: function (v) { slow = !!v; },
    unlock: function () {
      if (!on) return;
      audio();
      if (synth && !synth.speaking) {
        try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) {}
      }
    }
  };
})();
