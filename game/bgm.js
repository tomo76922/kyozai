// ぴよぴよ ラン の BGM（ステージごとの オリジナル曲）
// 曲は ぜんぶ この ファイルの中で 作曲した もの（既存の 曲は つかっていない）。
// 音の ファイルは つかわず、Web Audio で その場で 演奏する（オフラインで 鳴る）。
//
// つかいかた（game.js から）：
//   var bgm = PiyoBgm.create({ ctx: AudioContext, dest: 音量の ノード, extra: function () { return ほしの パワーアップ中か; } });
//   bgm.play(ステージ番号 0〜9。1-1 が 0、2-1 が 5) / bgm.stop() / bgm.reset() / bgm.fanfare(ステージ番号) / bgm.preview()
//
// 曲を 直すとき：SONGS の chords（1小節ごとの コード。「Am D」は 小節の 前半と 後半）と
//   mel（1小節ごとの メロディ。「音:長さ」で 長さは 16分音符の 数。1小節で 合計 16 にする。r は 休み）を かえる。
(function (global) {
  'use strict';

  var PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function midiOf(name) {
    var m = /^([A-G])([#b]?)(\d)$/.exec(name);
    if (!m) return null;
    return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function chordOf(name) {
    var m = /^([A-G])([#b]?)(m?)$/.exec(name);
    var pc = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
    return { pc: pc, minor: m[3] === 'm' };
  }

  // ---------- 曲 ----------
  // ステージが すすむほど すこし テンポが はやく なる（96 → 104 → 112 → 120 → 128）
  var SONGS = [
    // ステージ1（明るく のんびりした 森の 曲・ヘ長調）
    {
      bpm: 96, swing: 0, gate: 0.92, gain: 0.8,
      lead: { wave: 'triangle', vol: 0.15, vib: true },
      comp: 'pad', bass: 'half',
      drum: { k: 'x.......x.......', s: '................', h: '..o...o...o...o.' },
      chords: ['F', 'C', 'Dm', 'Bb', 'F', 'Bb', 'C', 'F',
               'Bb', 'C', 'Am', 'Dm', 'Gm', 'C', 'F', 'C'],
      mel: [
        'A4:4 C5:4 F5:6 E5:2', 'E5:4 D5:2 C5:2 G4:8', 'D5:4 F5:4 A5:4 G5:2 F5:2', 'F5:6 D5:2 Bb4:8',
        'A4:2 Bb4:2 C5:4 F5:4 A5:4', 'G5:4 F5:2 D5:2 Bb4:4 D5:4', 'C5:4 E5:4 G5:4 E5:4', 'F5:12 r:4',
        'D5:4 D5:2 F5:2 G5:8', 'E5:4 E5:2 G5:2 A5:8', 'A5:4 G5:2 E5:2 C5:8', 'D5:4 F5:2 A5:2 F5:8',
        'Bb4:4 D5:4 G5:6 F5:2', 'E5:4 G5:4 C5:4 D5:4', 'A4:4 C5:4 F5:8', 'G4:4 A4:2 Bb4:2 C5:8'
      ]
    },
    // ステージ2（はずむような 草原の 曲・ト長調・はねる リズム）
    {
      bpm: 104, swing: 0.32, gate: 0.6, gain: 1.2,
      lead: { wave: 'square', vol: 0.085, cutoff: 1900 },
      comp: 'bounce', bass: 'bounce',
      drum: { k: 'x.....x.x.......', s: '....x.......x...', h: '..o...o...o...o.' },
      chords: ['G', 'Em', 'C', 'D', 'G', 'Em', 'Am D', 'G',
               'C', 'D', 'Bm', 'Em', 'C', 'D', 'G', 'D'],
      mel: [
        'G5:2 r:2 D5:2 G5:2 B5:4 A5:2 G5:2', 'E5:2 r:2 B4:2 E5:2 G5:6 r:2', 'C5:2 E5:2 G5:2 C6:2 B5:2 A5:2 G5:4', 'F#5:4 A5:2 F#5:2 D5:8',
        'B4:2 D5:2 G5:2 D5:2 B5:4 G5:4', 'E5:2 G5:2 B5:4 A5:2 G5:2 E5:4', 'A5:2 G5:2 E5:2 C5:2 D5:2 F#5:2 A5:4', 'G5:6 r:2 G4:4 r:4',
        'E5:4 E5:2 G5:2 E5:4 C5:4', 'F#5:4 F#5:2 A5:2 F#5:4 D5:4', 'D5:2 F#5:2 B5:4 A5:2 F#5:2 D5:4', 'E5:2 G5:2 B5:4 G5:8',
        'C6:4 B5:2 A5:2 G5:4 E5:4', 'F#5:2 G5:2 A5:2 B5:2 A5:4 D5:4', 'G5:2 B5:2 D6:4 B5:4 G5:4', 'A5:4 F#5:4 D5:2 E5:2 F#5:4'
      ]
    },
    // ステージ3（すこし 元気な 川べりの 曲・ニ長調・ながれる 分散和音）
    {
      bpm: 112, swing: 0, gate: 0.88, gain: 0.9,
      lead: { wave: 'triangle', vol: 0.15 },
      comp: 'arp', bass: 'walk',
      drum: { k: 'x.......x.x.....', s: '....x.......x...', h: 'o.o.o.o.o.o.o.o.' },
      chords: ['D', 'A', 'Bm', 'G', 'D', 'A', 'G', 'A',
               'G', 'A', 'F#m', 'Bm', 'Em', 'A', 'D', 'A'],
      mel: [
        'F#5:3 E5:1 D5:4 A5:6 F#5:2', 'E5:3 F#5:1 E5:4 C#5:8', 'D5:3 E5:1 F#5:4 B5:6 A5:2', 'G5:4 F#5:2 E5:2 D5:8',
        'A4:2 D5:2 F#5:2 A5:2 B5:4 A5:4', 'E5:2 A5:2 C#6:4 B5:4 A5:4', 'B5:4 G5:2 E5:2 G5:4 B5:4', 'A5:8 G5:4 E5:4',
        'D5:4 G5:4 B5:6 A5:2', 'C#6:4 B5:2 A5:2 E5:8', 'F#5:4 A5:4 C#6:4 A5:4', 'B5:6 A5:2 F#5:8',
        'G5:4 E5:2 G5:2 B5:4 G5:4', 'A5:4 C#6:2 B5:2 A5:4 E5:4', 'F#5:4 E5:2 D5:2 A5:4 F#5:4', 'E5:4 F#5:2 G5:2 A5:8'
      ]
    },
    // ステージ4（わくわくする 夕方の 曲・ハ長調と イ短調・シンコペーション）
    {
      bpm: 120, swing: 0, gate: 0.85, gain: 1.1,
      lead: { wave: 'sawtooth', vol: 0.075, cutoff: 1700 },
      comp: 'pulse', bass: 'octave',
      drum: { k: 'x..x..x...x.x...', s: '....x.......x...', h: 'o.o.o.o.o.o.o.o.' },
      chords: ['Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'E',
               'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'G'],
      mel: [
        'A4:2 C5:2 E5:3 A5:3 G5:2 E5:4', 'F5:3 E5:3 C5:2 A4:4 C5:4', 'D5:2 G5:2 B5:3 A5:3 G5:2 D5:4', 'E5:3 G5:3 C6:6 r:4',
        'A5:2 G5:2 E5:3 A5:3 C6:2 B5:4', 'A5:3 F5:3 C5:2 F5:4 A5:4', 'G5:3 B5:3 D6:2 B5:4 G5:4', 'G#5:6 E5:2 B4:4 D5:4',
        'C5:2 F5:2 A5:4 G5:2 F5:2 C5:4', 'D5:2 G5:2 B5:4 A5:2 G5:2 D5:4', 'E5:3 G5:3 B5:4 G5:2 E5:4', 'A5:3 C6:3 B5:2 A5:4 E5:4',
        'F5:2 A5:2 C6:4 A5:2 F5:2 A5:4', 'B5:2 A5:2 G5:4 D5:4 B4:4', 'C5:3 E5:3 G5:2 C6:8', 'B5:4 A5:4 G5:4 D5:4'
      ]
    },
    // ステージ5（もりあがる ゴール前の 曲・変ロ長調・はしる リズム）
    {
      bpm: 128, swing: 0, gate: 0.85, gain: 1,
      lead: { wave: 'square', vol: 0.08, cutoff: 2200, double: true },
      comp: 'drive', bass: 'drive',
      drum: { k: 'x...x...x...x...', s: '....x.......x..o', h: 'oooooooooooooooo' },
      chords: ['Bb', 'F', 'Gm', 'Eb', 'Bb', 'F', 'Eb F', 'Bb',
               'Eb', 'F', 'Dm', 'Gm', 'Cm', 'F', 'Eb', 'F'],
      mel: [
        'D5:4 F5:4 Bb5:6 A5:2', 'C6:4 A5:2 F5:2 C5:8', 'D5:2 G5:2 Bb5:4 A5:2 G5:2 D5:4', 'Eb5:4 G5:4 Bb5:8',
        'F5:2 Bb5:2 D6:4 C6:2 Bb5:2 F5:4', 'A5:2 C6:2 A5:4 F5:4 C5:4', 'G5:2 Eb5:2 G5:4 A5:2 F5:2 C6:4', 'Bb5:12 r:4',
        'G5:4 G5:2 Bb5:2 G5:4 Eb5:4', 'A5:4 A5:2 C6:2 A5:4 F5:4', 'F5:2 A5:2 D6:4 C6:2 A5:2 F5:4', 'G5:4 Bb5:4 D6:8',
        'C6:4 Bb5:2 G5:2 Eb5:4 G5:4', 'F5:2 G5:2 A5:2 Bb5:2 C6:8', 'Bb5:4 G5:4 Eb5:4 G5:4', 'A5:4 C6:4 F5:2 G5:2 A5:4'
      ]
    },
    // ワールド2
    // 2-1 いちごばたけ（あまくて かわいい 曲・イ長調・すこし はねる）
    {
      bpm: 108, swing: 0.2, gate: 0.8, gain: 0.95,
      lead: { wave: 'triangle', vol: 0.15, vib: true },
      comp: 'bounce', bass: 'half',
      drum: { k: 'x.......x.......', s: '....x.......x...', h: '..o...o...o...o.' },
      chords: ['A', 'E', 'D', 'E', 'A', 'D', 'E', 'A',
               'D', 'A', 'Bm', 'E', 'D', 'E', 'A', 'E'],
      mel: [
        'C#5:4 E5:4 A5:6 G#5:2', 'F#5:4 E5:2 C#5:2 A4:8', 'D5:2 F#5:2 A5:4 B5:4 A5:4', 'G#5:4 F#5:2 E5:2 B4:8',
        'A4:2 C#5:2 E5:4 A5:4 C#6:4', 'B5:4 A5:2 F#5:2 D5:4 F#5:4', 'E5:4 G#5:4 B5:4 G#5:4', 'A5:12 r:4',
        'D5:4 D5:2 F#5:2 A5:8', 'C#5:4 C#5:2 E5:2 A5:8', 'B4:4 D5:2 F#5:2 B5:8', 'E5:4 G#5:2 B5:2 E6:8',
        'F#5:4 A5:4 D6:6 C#6:2', 'B5:4 G#5:4 E5:4 F#5:2 G#5:2', 'A5:4 E5:4 C#5:4 E5:4', 'G#5:4 A5:2 B5:2 E5:8'
      ]
    },
    // 2-2 うしの ぼくじょう（ひろびろ のびのびした 曲・ハ長調・ゆれる リズム）
    {
      bpm: 112, swing: 0.28, gate: 0.75, gain: 1.15,
      lead: { wave: 'square', vol: 0.08, cutoff: 1600 },
      comp: 'arp', bass: 'half',
      drum: { k: 'x.....x.x.......', s: '....x.......x...', h: 'o...o...o...o...' },
      chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm G', 'C',
               'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'G'],
      mel: [
        'E5:2 G5:2 C6:4 G5:2 E5:2 C5:4', 'A4:2 C5:2 E5:4 A5:6 r:2', 'F5:2 A5:2 C6:4 A5:2 F5:2 A5:4', 'G5:4 B5:2 D6:2 B5:8',
        'C6:2 B5:2 A5:2 G5:2 E5:4 G5:4', 'A5:2 G5:2 E5:2 C5:2 A4:8', 'D5:2 F5:2 A5:4 B5:2 G5:2 D5:4', 'C5:6 E5:2 G5:4 r:4',
        'A5:4 A5:2 C6:2 A5:4 F5:4', 'B5:4 B5:2 D6:2 B5:4 G5:4', 'G5:2 B5:2 E6:4 D6:2 B5:2 G5:4', 'A5:4 C6:2 B5:2 A5:8',
        'F5:2 A5:2 C6:4 D6:4 C6:4', 'B5:4 A5:2 G5:2 D5:8', 'E5:2 G5:2 C6:4 E6:4 D6:4', 'C6:8 B5:4 G5:4'
      ]
    },
    // 2-3 すぎなみき（しずかで おちついた 曲・ホ短調の 五音の ふし）
    {
      bpm: 116, swing: 0, gate: 0.9, gain: 0.9,
      lead: { wave: 'triangle', vol: 0.15, vib: true },
      comp: 'pad', bass: 'octave',
      drum: { k: 'x.......x.......', s: '................', h: '....o.......o...' },
      chords: ['Em', 'C', 'D', 'G', 'Em', 'C', 'D', 'Em',
               'C', 'D', 'G', 'Em', 'Am', 'D', 'G', 'D'],
      mel: [
        'E5:4 G5:4 A5:4 B5:4', 'A5:4 G5:2 E5:2 G5:8', 'A5:4 B5:2 A5:2 F#5:4 D5:4', 'G5:6 A5:2 B5:8',
        'E6:4 D6:2 B5:2 A5:4 B5:4', 'G5:4 E5:4 G5:8', 'F#5:4 A5:4 D6:4 A5:4', 'B5:12 r:4',
        'G5:4 E5:2 G5:2 C6:8', 'A5:4 F#5:2 A5:2 D6:8', 'B5:4 D6:2 B5:2 G5:8', 'E5:2 G5:2 B5:4 A5:4 G5:4',
        'A5:4 C6:4 E6:6 D6:2', 'D6:4 C6:2 A5:2 F#5:8', 'G5:4 B5:4 D6:4 B5:4', 'A5:4 G5:2 F#5:2 E5:8'
      ]
    },
    // 2-4 いかだくだり（川を くだる いきおいの ある 曲・ニ長調・はずむ ベース）
    {
      bpm: 124, swing: 0, gate: 0.78, gain: 1.05,
      lead: { wave: 'square', vol: 0.08, cutoff: 1800 },
      comp: 'drive', bass: 'bounce',
      drum: { k: 'x.......x.x.....', s: '....x.......x...', h: 'o.o.o.o.o.o.o.o.' },
      chords: ['D', 'A', 'Bm', 'G', 'D', 'G', 'A', 'D',
               'G', 'A', 'F#m', 'Bm', 'G', 'A', 'D', 'A'],
      mel: [
        'F#5:2 A5:2 D6:4 A5:2 F#5:2 A5:4', 'E5:2 A5:2 C#6:4 E6:4 C#6:4', 'D6:4 B5:2 F#5:2 B5:4 D6:4', 'B5:2 G5:2 D5:4 G5:8',
        'A5:2 F#5:2 D5:2 F#5:2 A5:4 D6:4', 'B5:4 D6:2 B5:2 G5:8', 'A5:2 B5:2 C#6:2 D6:2 E6:4 C#6:4', 'D6:8 r:4 A5:4',
        'B5:4 G5:2 B5:2 D6:8', 'C#6:4 A5:2 C#6:2 E6:8', 'C#6:2 A5:2 F#5:4 A5:2 C#6:2 F#6:4', 'D6:4 B5:4 F#5:8',
        'G5:2 B5:2 D6:4 B5:2 G5:2 B5:4', 'A5:2 C#6:2 E6:4 C#6:2 A5:2 E5:4', 'F#5:4 A5:4 D6:4 F#6:4', 'E6:4 C#6:4 A5:8'
      ]
    },
    // 2-5 ほたるの トンネル（よるの しずかで ふしぎな 曲・ヘ長調・きらきら）
    {
      bpm: 104, swing: 0, gate: 0.95, gain: 0.85,
      lead: { wave: 'triangle', vol: 0.16, vib: true },
      comp: 'arp', bass: 'half',
      drum: { k: 'x...............', s: '........x.......', h: '..o...o...o...o.' },
      chords: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb C', 'F',
               'Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'F', 'C'],
      mel: [
        'C5:4 F5:4 A5:6 G5:2', 'F5:4 D5:4 A4:8', 'D5:4 F5:2 Bb5:2 D6:8', 'C6:6 Bb5:2 G5:8',
        'A5:4 C6:4 F6:4 C6:4', 'E5:4 A5:4 C6:6 B5:2', 'Bb5:4 A5:2 G5:2 E5:4 G5:4', 'F5:12 r:4',
        'F5:2 Bb5:2 D6:4 C6:4 Bb5:4', 'G5:2 C6:2 E6:4 D6:4 C6:4', 'A5:4 C6:2 E6:2 C6:8', 'D6:4 A5:4 F5:8',
        'D5:4 F5:4 Bb5:4 D6:4', 'C6:4 E6:4 G6:6 E6:2', 'F6:4 C6:4 A5:4 C6:4', 'Bb5:4 A5:4 G5:8'
      ]
    }
  ];

  // メロディを「何ステップ目に どの音を どれだけ」に なおしておく
  SONGS.forEach(function (song) {
    song.bars = song.chords.length;
    song.notes = {};
    song.chordAt = [];
    song.chords.forEach(function (c, b) {
      var parts = c.split(' ').map(chordOf);
      for (var s = 0; s < 16; s++) song.chordAt.push(parts.length > 1 && s >= 8 ? parts[1] : parts[0]);
    });
    var step = 0;
    song.mel.forEach(function (bar) {
      bar.split(/\s+/).forEach(function (tok) {
        var p = tok.split(':');
        var len = Number(p[1]);
        if (p[0] !== 'r') song.notes[step] = { m: midiOf(p[0]), len: len };
        step += len;
      });
    });
    song.total = song.bars * 16;
  });

  // コードの 音（なか くらいの 高さ G3〜F#4 あたりに あつめる）
  function chordTones(c) {
    var r = 55 + ((c.pc - 7 + 12) % 12);
    return [r, r + (c.minor ? 3 : 4), r + 7];
  }
  function bassRoot(c) { return 40 + ((c.pc - 4 + 12) % 12); }   // E2〜D#3

  // ---------- 楽器 ----------
  function create(opt) {
    var ctx = opt.ctx;
    var dest = opt.dest;
    var extra = opt.extra || function () { return false; };
    var noise = null;
    var bus = null;          // いま 鳴らしている 曲の 出口（とめるときは これを しぼって 切る）
    var timer = 0;
    var idx = -1;
    var step = 0;
    var nextT = 0;
    var playing = false;

    function getNoise() {
      if (noise) return noise;
      var len = Math.floor(ctx.sampleRate * 0.5);
      noise = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noise.getChannelData(0);
      var seed = 12345;
      for (var i = 0; i < len; i++) {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        d[i] = seed / 0x3fffffff - 1;
      }
      return noise;
    }

    function newBus() {
      var g = ctx.createGain();
      g.gain.value = 1;
      g.connect(dest);
      return g;
    }

    // 音を 1つ
    function note(out, t, f, dur, o) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      var atk = o.atk || 0.012;
      var rel = o.rel || 0.08;
      osc.type = o.wave || 'sine';
      osc.frequency.setValueAtTime(f, t);
      var node = osc;
      if (o.cutoff) {
        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = o.cutoff;
        lp.Q.value = 0.4;
        osc.connect(lp);
        node = lp;
      }
      if (o.vib && dur > 0.3) {
        var lfo = ctx.createOscillator();
        var lg = ctx.createGain();
        lfo.frequency.value = 5;
        lg.gain.setValueAtTime(0, t);
        lg.gain.linearRampToValueAtTime(f * 0.006, t + Math.min(0.35, dur));
        lfo.connect(lg);
        lg.connect(osc.frequency);
        lfo.start(t);
        lfo.stop(t + dur + rel + 0.05);
      }
      var hold = Math.max(atk, dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(o.vol, t + atk);
      g.gain.setValueAtTime(o.vol, t + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + hold + rel);
      node.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + hold + rel + 0.05);
    }

    function kick(out, t, v) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.12);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.32 * v, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.25);
    }

    function hiss(out, t, v, type, freq, dur) {
      var src = ctx.createBufferSource();
      src.buffer = getNoise();
      var f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      if (type === 'bandpass') f.Q.value = 0.8;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f);
      f.connect(g);
      g.connect(out);
      src.start(t, Math.random() * 0.3);
      src.stop(t + dur + 0.02);
    }
    function snare(out, t, v) {
      hiss(out, t, 0.11 * v, 'bandpass', 1900, 0.14);
      note(out, t, 210, 0.03, { wave: 'triangle', vol: 0.06 * v, atk: 0.003, rel: 0.06 });
    }
    function hat(out, t, v) { hiss(out, t, 0.035 * v, 'highpass', 7500, 0.045); }

    function vel(ch) { return ch === 'x' ? 1 : ch === 'o' ? 0.55 : 0; }

    // ---------- 1ステップ（16分音符）ぶんを 鳴らす ----------
    function schedule(song, n, t, out, star) {
      var sd = 60 / song.bpm / 4;
      var s = n % 16;
      var bar = Math.floor(n / 16);
      if (song.swing && s % 4 === 2) t += song.swing * sd;   // はねる リズム
      var c = song.chordAt[n];
      var ct = chordTones(c);
      var br = bassRoot(c);
      var lead = song.lead;
      var i;

      // メロディ
      var nt = song.notes[n];
      if (nt) {
        var d = nt.len * sd * song.gate;
        note(out, t, hz(nt.m), d, { wave: lead.wave, vol: lead.vol, cutoff: lead.cutoff, vib: lead.vib });
        if (lead.double) note(out, t, hz(nt.m - 12), d, { wave: 'triangle', vol: 0.06 });
        // ほしの パワーアップ中は、1オクターブ 上で キラキラ かさねる
        if (star) note(out, t, hz(nt.m + 12), Math.min(d, 0.2), { wave: 'sine', vol: 0.055, rel: 0.12 });
      }

      // ばんそう
      var changed = s === 0 || (s === 8 && song.chordAt[n] !== song.chordAt[n - 1]);
      if (song.comp === 'pad') {
        if (changed) {
          var len = (s === 0 && song.chordAt[n + 8] === c) ? 16 : 8;
          for (i = 0; i < 3; i++) note(out, t, hz(ct[i]), len * sd * 0.95, { wave: 'sine', vol: 0.045, atk: 0.12, rel: 0.25 });
        }
      } else if (song.comp === 'bounce') {
        if (s % 4 === 2) for (i = 0; i < 3; i++) note(out, t, hz(ct[i] + 12), 0.09, { wave: 'triangle', vol: 0.028, rel: 0.06 });
      } else if (song.comp === 'arp') {
        if (s % 2 === 0) {
          var ord = [0, 1, 2, 3, 2, 1, 2, 3];
          var k = ord[(s / 2) % 8];
          var m = k === 3 ? ct[0] + 12 : ct[k];
          note(out, t, hz(m + 12), sd * 1.8, { wave: 'sine', vol: 0.05, rel: 0.15 });
        }
      } else if (song.comp === 'pulse') {
        if ('x..x..x...x.x...'.charAt(s) === 'x') for (i = 0; i < 3; i++) note(out, t, hz(ct[i] + 12), sd * 1.4, { wave: 'triangle', vol: 0.03, rel: 0.07 });
      } else if (song.comp === 'drive') {
        if (s % 2 === 0) {
          var acc = s % 4 === 0 ? 1 : 0.7;
          for (i = 0; i < 3; i++) note(out, t, hz(ct[i] + 12), sd * 1.2, { wave: 'sawtooth', vol: 0.016 * acc, cutoff: 1500, rel: 0.06 });
        }
      }

      // ベース
      var bv = 0.17;
      if (song.bass === 'half') {
        if (s === 0) note(out, t, hz(br), sd * 7, { wave: 'triangle', vol: bv, rel: 0.15 });
        if (s === 8) note(out, t, hz(changed ? br : br + 7), sd * 7, { wave: 'triangle', vol: bv, rel: 0.15 });
      } else if (song.bass === 'bounce') {
        var bp = { 0: 0, 4: 7, 8: 0, 12: 7 };
        if (bp[s] !== undefined) note(out, t, hz(br + bp[s]), sd * 1.6, { wave: 'triangle', vol: bv, rel: 0.08 });
        if (s === 14) note(out, t, hz(br + 12), sd * 1.2, { wave: 'triangle', vol: bv * 0.7, rel: 0.06 });
      } else if (song.bass === 'walk') {
        if (s % 2 === 0) {
          var wp = [0, 0, 7, 0, 0, 0, 7, 12][s / 2];
          note(out, t, hz(br + wp), sd * 1.5, { wave: 'triangle', vol: bv, rel: 0.07 });
        }
      } else if (song.bass === 'octave') {
        if (s % 2 === 0) note(out, t, hz(br + (s % 4 === 2 ? 12 : 0)), sd * 1.4, { wave: 'triangle', vol: bv, rel: 0.06 });
      } else if (song.bass === 'drive') {
        if (s % 2 === 0) {
          var dp = s === 12 ? 7 : s === 14 ? 12 : 0;
          note(out, t, hz(br + dp), sd * 1.5, { wave: 'triangle', vol: bv, rel: 0.06 });
        }
      }

      // たいこ
      var dr = song.drum;
      var kv = vel(dr.k.charAt(s)), sv = vel(dr.s.charAt(s)), hv = vel(dr.h.charAt(s));
      // 8小節ごとの おわりに 小だいこの フィル（ステージ2から）
      if (bar % 8 === 7 && dr.s.indexOf('x') >= 0 && s >= 12) sv = Math.max(sv, s % 2 === 0 ? 0.8 : (song.bpm >= 120 ? 0.5 : 0));
      if (kv) kick(out, t, kv);
      if (sv) snare(out, t, sv);
      if (hv) hat(out, t, hv);

      // ほしの パワーアップ中は にぎやかに：キラキラの 分散和音と、こまかい シャカシャカ
      if (star) {
        var sp = [0, 1, 2, 1][s % 4];
        note(out, t, hz(ct[sp] + 24 + (s % 8 >= 4 ? 12 : 0)), 0.08, { wave: 'sine', vol: 0.045, rel: 0.08 });
        hiss(out, t, s % 4 === 0 ? 0.04 : 0.022, 'bandpass', 9000, 0.05);
        if (s === 4 || s === 12) hiss(out, t, 0.06, 'highpass', 5000, 0.18);
      }
    }

    function tick() {
      if (!playing) return;
      var song = SONGS[idx];
      var sd = 60 / song.bpm / 4;
      var star = !!extra();
      while (nextT < ctx.currentTime + 0.15) {
        try { schedule(song, step, nextT, bus, star); } catch (e) {}
        nextT += sd;
        step = (step + 1) % song.total;
      }
    }

    function play(n) {
      n = Math.max(0, Math.min(SONGS.length - 1, n));
      if (playing && idx === n) return;
      if (playing) stop();
      if (idx !== n) step = 0;
      idx = n;
      bus = newBus();
      bus.gain.setValueAtTime(0.0001, ctx.currentTime);
      bus.gain.linearRampToValueAtTime(SONGS[n].gain || 1, ctx.currentTime + 0.25);   // 曲ごとの 大きさを そろえる
      nextT = ctx.currentTime + 0.06;
      // 小節の 頭から つづける（とちゅうで 止めた ときも のりやすく）
      step = step - (step % 16);
      playing = true;
      tick();
      timer = setInterval(tick, 25);
    }

    function fadeOut(b, sec) {
      if (!b) return;
      try {
        var t = ctx.currentTime;
        b.gain.cancelScheduledValues(t);
        b.gain.setValueAtTime(b.gain.value, t);
        b.gain.linearRampToValueAtTime(0.0001, t + sec);
      } catch (e) {}
      setTimeout(function () { try { b.disconnect(); } catch (e) {} }, sec * 1000 + 300);
    }

    function stop() {
      if (!playing) return;
      playing = false;
      clearInterval(timer);
      fadeOut(bus, 0.12);
      bus = null;
    }

    // あたらしい ステージを はじめる ときは 曲の 頭から
    function reset() { step = 0; idx = -1; }

    // ゴールの ファンファーレ（短い・オリジナル）
    function fanfare(n) {
      stop();
      var song = SONGS[Math.max(0, Math.min(SONGS.length - 1, n))];
      var tonic = 60 + ((chordOf(song.chords[0].split(' ')[0]).pc - 0 + 12) % 12);
      if (tonic > 66) tonic -= 12;
      var out = newBus();
      var t0 = ctx.currentTime + 0.05;
      var brass = { wave: 'sawtooth', vol: 0.07, cutoff: 2400, atk: 0.02, rel: 0.12 };
      var seq = [[0, 7, 0.1], [0.13, 7, 0.1], [0.26, 7, 0.1], [0.4, 12, 0.26], [0.7, 9, 0.12], [0.84, 11, 0.12], [1.0, 12, 0.9]];
      seq.forEach(function (q) {
        note(out, t0 + q[0], hz(tonic + q[1]), q[2], brass);
        note(out, t0 + q[0], hz(tonic + q[1] + 12), q[2], { wave: 'triangle', vol: 0.05, rel: 0.12 });
      });
      [0, 4, 7].forEach(function (iv) {
        note(out, t0 + 1.0, hz(tonic + iv - 12), 0.9, { wave: 'triangle', vol: 0.06, atk: 0.03, rel: 0.4 });
      });
      note(out, t0 + 1.0, hz(tonic - 24), 0.9, { wave: 'triangle', vol: 0.16, rel: 0.4 });
      kick(out, t0 + 0.4, 0.8);
      kick(out, t0 + 1.0, 1);
      hiss(out, t0 + 1.0, 0.07, 'highpass', 6000, 1.0);
      setTimeout(function () { try { out.disconnect(); } catch (e) {} }, 3200);
    }

    // せっていで 大きさを かえた ときの ためしの 音
    function preview() {
      if (playing) return;
      var out = newBus();
      var t0 = ctx.currentTime + 0.03;
      [[0, 72], [0.18, 76], [0.36, 79]].forEach(function (q) {
        note(out, t0 + q[0], hz(q[1]), 0.16, { wave: 'triangle', vol: 0.15 });
      });
      [60, 64, 67].forEach(function (m) { note(out, t0, hz(m), 0.5, { wave: 'sine', vol: 0.045, atk: 0.05, rel: 0.2 }); });
      note(out, t0, hz(48), 0.5, { wave: 'triangle', vol: 0.17 });
      setTimeout(function () { try { out.disconnect(); } catch (e) {} }, 1500);
    }

    return {
      play: play,
      stop: stop,
      reset: reset,
      fanfare: fanfare,
      preview: preview,
      isPlaying: function () { return playing; },
      // しらべる用：OfflineAudioContext などで、はじめから steps ステップぶんを まとめて 鳴らす
      _render: function (n, steps, star) {
        var song = SONGS[n];
        var sd = 60 / song.bpm / 4;
        for (var i = 0; i < steps; i++) schedule(song, i % song.total, 0.05 + i * sd, dest, star);
      }
    };
  }

  global.PiyoBgm = { create: create, SONGS: SONGS };
})(window);
