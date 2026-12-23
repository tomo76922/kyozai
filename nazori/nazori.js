(function () {
  'use strict';

  var DATA = window.NAZORI_STROKES || {};
  var ALPHA = window.NAZORI_ALPHA || {};
  var EG = window.NAZORI_EIGO || null;
  var PICS = window.NAZORI_EIGO_E || {};
  var SVGNS = 'http://www.w3.org/2000/svg';

  // ---------- もじの 一覧（null は空きマス。1行が「あいうえお」） ----------
  var HIRA = [
    ['あ', 'い', 'う', 'え', 'お'],
    ['か', 'き', 'く', 'け', 'こ'],
    ['さ', 'し', 'す', 'せ', 'そ'],
    ['た', 'ち', 'つ', 'て', 'と'],
    ['な', 'に', 'ぬ', 'ね', 'の'],
    ['は', 'ひ', 'ふ', 'へ', 'ほ'],
    ['ま', 'み', 'む', 'め', 'も'],
    ['や', null, 'ゆ', null, 'よ'],
    ['ら', 'り', 'る', 'れ', 'ろ'],
    ['わ', null, null, null, 'を'],
    ['ん', null, null, null, null]
  ];
  var KATA = HIRA.map(function (row) {
    return row.map(function (c) { return c && String.fromCharCode(c.charCodeAt(0) + 0x60); });
  });
  var NUM = [
    ['0', '1', '2', '3', '4'],
    ['5', '6', '7', '8', '9']
  ];
  var UPPER = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];
  var LOWER = ['abcdefghijklmnopqrstuvwxyz'.split('')];
  var SETS = { hira: HIRA, kata: KATA, num: NUM, upper: UPPER, lower: LOWER };

  var NUM_READ = ['ぜろ', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  var PUNCT_READ = { '.': 'ピリオド', ',': 'コンマ', "'": 'アポストロフィ', '-': 'ハイフン', '!': 'びっくりマーク', '?': 'はてなマーク' };

  // 小さい もじ（ぁ → あ のように、1つ あとが 大きい もじ）
  var SMALL = 'ぁぃぅぇぉっゃゅょゎ';

  // アルファベット・記号（4本線で かく もじ）か
  function isAlpha(c) { return typeof c === 'string' && c.length === 1 && !!ALPHA[c] && !!ALPHA[c].s; }
  function isLetter(c) { return /^[A-Za-z]$/.test(c); }
  function hasData(c) { return !!DATA[c] || isAlpha(c); }

  // 読み上げる ことば（カタカナは ひらがなに して読む。「を」は「お」と読む）
  function reading(ch) {
    if (isLetter(ch)) return (ch === ch.toUpperCase() ? 'おおもじの ' : 'こもじの ') + (ALPHA.NAMES_JA || {})[ch.toLowerCase()];
    if (PUNCT_READ[ch]) return PUNCT_READ[ch];
    if (/[0-9]/.test(ch)) return NUM_READ[+ch];
    if (ch === 'ー') return 'のばす ぼう';
    var c = ch.charCodeAt(0);
    if (c >= 0x30a1 && c <= 0x30f6) ch = String.fromCharCode(c - 0x60);
    if (SMALL.indexOf(ch) >= 0) return 'ちいさい ' + String.fromCharCode(ch.charCodeAt(0) + 1);
    return ch === 'を' ? 'お' : ch;
  }

  // ---------- 読み上げ（日本語と えいご。iPad の 中の こえを つかう） ----------
  var notice = document.getElementById('notice');
  var synth = window.speechSynthesis;
  var jaVoice = null;
  var enVoice = null;
  var voicesKnown = false;
  var held = [];   // 途中で消えないように持っておく

  function pickVoice() {
    if (!synth) return;
    var voices = synth.getVoices() || [];
    if (voices.length) voicesKnown = true;
    var ja = voices.filter(function (v) { return /^ja(-|_|$)/i.test(v.lang); });
    // 端末内の音声（オフラインで使える）を優先
    jaVoice = ja.filter(function (v) { return v.localService; })[0] || ja[0] || null;
    var en = voices.filter(function (v) { return /^en(-|_|$)/i.test(v.lang); });
    var local = en.filter(function (v) { return v.localService; });
    var us = function (l) { return l.filter(function (v) { return /^en[-_]US$/i.test(v.lang); })[0]; };
    enVoice = us(local) || local[0] || us(en) || en[0] || null;
    updateVoiceNotice();
  }
  if (synth) {
    pickVoice();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', pickVoice);
    } else {
      synth.onvoiceschanged = pickVoice;
    }
  } else {
    notice.textContent = 'この ブラウザでは よみあげが つかえません。';
    notice.hidden = false;
  }

  // えいごの こえが ない ときの おしらせ（アルファベット・えいたんご の とき だけ）
  function updateVoiceNotice() {
    if (!synth) return;
    var need = setName === 'upper' || setName === 'lower' || setName === 'eigo';
    var show = need && voicesKnown && !enVoice;
    notice.textContent = show ? 'えいごの こえが みつかりません。iPad の「設定」→「アクセシビリティ」→「読み上げコンテンツ」→「声」→「英語」で こえを ダウンロード すると、えいごで よみあげます。' : '';
    notice.hidden = !show;
  }

  function utter(text, en) {
    var u = new SpeechSynthesisUtterance(text);
    if (en) {
      u.lang = enVoice ? enVoice.lang : 'en-US';
      if (enVoice) u.voice = enVoice;
      u.rate = 0.85;
    } else {
      u.lang = 'ja-JP';
      if (jaVoice) u.voice = jaVoice;
      u.rate = 0.8;
    }
    u.pitch = 1;
    u.volume = 1;
    return u;
  }

  // list：[{ t: 'ことば', en: true }]。じゅんばんに よむ
  function sayList(list) {
    if (!synth) return;
    synth.cancel();
    held = [];
    list.forEach(function (x) {
      var u = utter(x.t, x.en);
      held.push(u);
      synth.speak(u);
    });
  }
  function speak(text) { sayList([{ t: text, en: false }]); }

  // もじを よむ ときの ことば（アルファベットは えいごの 名前。えいごの こえが なければ 日本語で「エー」）
  function sayItem(ch) {
    if (isLetter(ch)) {
      if (!enVoice && voicesKnown) return { t: (ALPHA.NAMES_JA || {})[ch.toLowerCase()] || ch, en: false };
      return { t: ch.toUpperCase(), en: true };
    }
    return { t: reading(ch), en: false };
  }
  function sayChar(ch) { sayList([sayItem(ch)]); }
  function sayWord(w) { sayList([{ t: w, en: true }]); }

  // ---------- 音（音のファイルは使わず、その場で作る） ----------
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null;

  // iPad では、さわったときに音の準備をしておかないと、あとで鳴らせない
  function unlockAudio() {
    if (!AC) return;
    try {
      if (!ctx) ctx = new AC();
      if (ctx.state !== 'running' && ctx.resume) ctx.resume();
      var buf = ctx.createBuffer(1, 1, 22050);
      var src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch (e) {}
  }

  // かねのような音を1つ
  function bell(t, freq, vol) {
    [[1, 1], [2, 0.15], [3, 0.04]].forEach(function (p) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq * p[0];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol * p[1], t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2 / p[0] + 0.3);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.6);
    });
  }

  function playNotes(notes) {
    if (!AC) return;
    try {
      if (!ctx) ctx = new AC();
      var play = function () {
        var t = ctx.currentTime + 0.03;
        notes.forEach(function (n) { bell(t + n[0], n[1], n[2]); });
      };
      if (ctx.state !== 'running' && ctx.resume) {
        ctx.resume().then(play, play);
      } else {
        play();
      }
    } catch (e) {}
  }

  // 1画 なぞれた：小さな「ポン」
  function strokeSound() { playNotes([[0, 660, 0.06]]); }
  // たんごの 1もじ なぞれた：すこし 高い「ポン」
  function letterSound() { playNotes([[0, 880, 0.08]]); }
  // ぜんぶ なぞれた：やさしい「ピン・ポン・ピン」（ひかえめな音量）
  function doneSound() { playNotes([[0, 784, 0.15], [0.22, 1047, 0.13], [0.44, 1319, 0.1]]); }
  // さいごまで かけた：ド・ミ・ソ・ド を やさしく
  function endSound() { playNotes([[0, 523, 0.12], [0.2, 659, 0.12], [0.4, 784, 0.13], [0.65, 1047, 0.12]]); }

  // ---------- 線の ふとさ ----------
  var thinBtn = document.getElementById('thinBtn');
  var thickBtn = document.getElementById('thickBtn');
  var thick = false;
  try { thick = kyozaiStore.getItem('nazori-thick') === '1'; } catch (e) {}

  var boardKind = 'kana';   // 'kana'（109の マス）／ 'alpha'（4本線）
  function inkWidth() { return boardKind === 'alpha' ? (thick ? 6.5 : 4.5) : (thick ? 8 : 5); }
  function guideWidth() { return boardKind === 'alpha' ? (thick ? 11 : 8) : (thick ? 14 : 11); }

  function setThick(on) {
    thick = on;
    thinBtn.setAttribute('aria-pressed', String(!on));
    thickBtn.setAttribute('aria-pressed', String(on));
    try { kyozaiStore.setItem('nazori-thick', on ? '1' : '0'); } catch (e) {}
    applyWidths();
  }
  thinBtn.addEventListener('click', function () { setThick(false); });
  thickBtn.addEventListener('click', function () { setThick(true); });

  // ---------- なぞれた もじ・たんご（この iPad の中に保存。ユーザーごと） ----------
  var doneSet = {};
  try { doneSet = JSON.parse(kyozaiStore.getItem('nazori-done') || '{}') || {}; } catch (e) { doneSet = {}; }
  function markDone(ch) {
    doneSet[ch] = 1;
    try { kyozaiStore.setItem('nazori-done', JSON.stringify(doneSet)); } catch (e) {}
  }
  var wordDone = {};
  try { wordDone = JSON.parse(kyozaiStore.getItem('nazori-eigo-done') || '{}') || {}; } catch (e) { wordDone = {}; }
  function markWord(w) {
    wordDone[w] = 1;
    try { kyozaiStore.setItem('nazori-eigo-done', JSON.stringify(wordDone)); } catch (e) {}
  }

  // ---------- アルファベットの 小さな 絵（いちらんの ボタンなど） ----------
  function glyphSvg(ch, cls) {
    var g = ALPHA[ch];
    if (!g) return '';
    // どの もじも 同じ 大きさに 見えるよう、はばを そろえる
    var cx = (g.x0 + g.x1) / 2, x0 = cx - 125, x1 = cx + 125;
    var h = '<svg class="' + (cls || 'glyph') + '" viewBox="' + x0 + ' -20 ' + (x1 - x0) + ' 340" aria-hidden="true" focusable="false">';
    [0, 100, 200, 300].forEach(function (y) {
      h += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y + '" y2="' + y + '" class="gl-line' + (y === 200 ? ' is-base' : '') + '"/>';
    });
    g.s.forEach(function (st, i) {
      if (g.dot[i]) h += '<circle cx="' + st[0][0] + '" cy="' + st[0][1] + '" r="13" class="gl-dot"/>';
      else h += '<polyline points="' + st.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" class="gl-ink"/>';
    });
    return h + '</svg>';
  }

  // ---------- いちらん ----------
  var listView = document.getElementById('listView');
  var customView = document.getElementById('customView');
  var eigoView = document.getElementById('eigoView');
  var traceView = document.getElementById('traceView');
  var endView = document.getElementById('endView');
  var seqBar = document.getElementById('seqBar');
  var wordBar = document.getElementById('wordBar');
  var charsBox = document.getElementById('chars');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var setName = 'hira';

  function flat(name) {
    var out = [];
    SETS[name].forEach(function (row) {
      row.forEach(function (c) { if (c && hasData(c)) out.push(c); });
    });
    return out;
  }

  // すすみぐあい（ユーザーごと）と「つぎは ここから」
  var progEl = document.createElement('div');
  progEl.className = 'ku-prog';
  var listCard = charsBox.parentNode;
  listCard.parentNode.insertBefore(progEl, listCard);
  var SET_NAMES = { hira: 'ひらがな', kata: 'カタカナ', num: 'すうじ', upper: 'おおもじ', lower: 'こもじ' };
  function nextChar() {
    var all = flat(setName);
    for (var i = 0; i < all.length; i++) if (!doneSet[all[i]]) return all[i];
    return '';
  }
  function renderProg() {
    var all = flat(setName);
    var n = all.filter(function (c) { return doneSet[c]; }).length;
    if (!window.KUser) { progEl.hidden = true; return; }
    progEl.innerHTML = KUser.progressHtml([{ label: (SET_NAMES[setName] || '') + ' できた', n: n, color: '#6fb26a' }], all.length, n ? nextChar() : '');
  }

  function buildList() {
    var rows = SETS[setName];
    var nx = nextChar();
    var alpha = setName === 'upper' || setName === 'lower';
    var started = flat(setName).some(function (c) { return doneSet[c]; });
    renderProg();
    charsBox.innerHTML = '';
    charsBox.classList.toggle('is-num', setName === 'num');
    charsBox.classList.toggle('is-alpha', alpha);
    charsBox.style.setProperty('--cols', String(rows.length + 1));
    var frag = document.createDocumentFragment();
    rows.forEach(function (row, g) {
      row.forEach(function (c, d) {
        if (!c || !hasData(c)) return;
        var b = document.createElement('button');
        b.type = 'button';
        var isNext = c === nx && nx !== '' && started;
        b.className = 'char' + (doneSet[c] ? ' is-done' : '') + (isNext ? ' is-next' : '');
        b.innerHTML = (alpha ? glyphSvg(c) : c) + (isNext ? '<span class="ku-next-tag">つぎ</span>' : '');
        b.dataset.ch = c;
        b.style.setProperty('--g', String(g));
        b.style.setProperty('--d', String(d));
        b.setAttribute('aria-label', reading(c) + (doneSet[c] ? '（できた）' : ''));
        frag.appendChild(b);
      });
    });
    charsBox.appendChild(frag);
  }

  charsBox.addEventListener('click', function (e) {
    var b = e.target.closest('.char');
    if (!b) return;
    unlockAudio();
    openChar(b.dataset.ch);
  });

  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    // ほかの タブに うつったら、いれた もじは すぐ けす
    clearSeq();
    wset = null;
    if (tab.dataset.set === 'custom') {
      setName = 'custom';
      updateVoiceNotice();
      showCustom();
      return;
    }
    setName = tab.dataset.set;
    try { kyozaiStore.setItem('nazori-set', setName); } catch (e) {}
    updateVoiceNotice();
    if (setName === 'eigo') { showEigo(); return; }
    listView.setAttribute('aria-labelledby', tab.id);
    showList();
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      selectTab(next);
      next.focus();
    });
  });

  // なぞる がめん・おわりの がめんを とじる
  function closeTrace() {
    stopDemo();
    cancelDrawing();
    clearWait();
    cancelPan();
    traceView.hidden = true;
    endView.hidden = true;
    seqBar.hidden = true;
    wordBar.hidden = true;
    customView.hidden = true;
    eigoView.hidden = true;
    listView.hidden = true;
    document.body.classList.remove('is-trace');
  }

  function showList() {
    closeTrace();
    buildList();
    listView.hidden = false;
    window.scrollTo(0, 0);
  }

  // ---------- なぞる がめん ----------
  var board = document.getElementById('board');
  var boardWrap = document.getElementById('boardWrap');
  var paper = document.getElementById('paper');
  var cross = document.getElementById('cross');
  var linesG = document.getElementById('linesG');
  var hiliteG = document.getElementById('hiliteG');
  var guideG = document.getElementById('guideG');
  var markG = document.getElementById('markG');
  var inkG = document.getElementById('inkG');
  var demoG = document.getElementById('demoG');
  var hanaG = document.getElementById('hanaG');
  var charLabel = document.getElementById('charLabel');
  var msg = document.getElementById('msg');
  var demoBtn = document.getElementById('demoBtn');
  var clearBtn = document.getElementById('clearBtn');
  var nextBtn = document.getElementById('nextBtn');
  var backBtn = document.getElementById('backBtn');

  guideG.setAttribute('class', 'guide');
  inkG.setAttribute('class', 'ink');
  demoG.setAttribute('class', 'demo');
  hanaG.setAttribute('class', 'hana');

  var ch = null;        // いまの もじ（たんごの ときは いま なぞる もじ）
  var unit = null;      // いま なぞる もの { chars:[…], word:'cat' か null }
  var letters = [];     // ならべた もじ { ch, strokes, g, box }
  var li = 0;           // いま なぞる もじ（0から）
  var strokes = [];     // いまの もじの 画 { el, len, pts（線の上の点）, mark, dot }
  var cur = 0;          // いま なぞる 画（0から）
  var tol = 1;          // はんていの ゆるさ（マスの 大きさに あわせる）
  var finished = false;

  function el(name, attrs) {
    var e = document.createElementNS(SVGNS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function samplePath(path, len, n) {
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var p = path.getPointAtLength(len * i / n);
      pts.push({ x: p.x, y: p.y });
    }
    return pts;
  }

  // 「゜」のような 小さな わは、ふとい せんだと つぶれて 見えるので ほそめに
  function isSmallLoop(len, pts) {
    return len < 60 && dist(pts[0], pts[pts.length - 1]) < 4;
  }
  function guideWidthFor(s) {
    if (s.dot) return Math.round(guideWidth() * 1.5);
    return s.loop ? Math.round(guideWidth() * 0.55) : guideWidth();
  }

  function applyWidths() {
    letters.forEach(function (L) {
      L.strokes.forEach(function (s) { s.el.setAttribute('stroke-width', guideWidthFor(s)); });
    });
    Array.prototype.forEach.call(inkG.childNodes, function (p) { p.setAttribute('stroke-width', inkWidth()); });
  }

  // 1もじ（いちらん・もじを いれる）
  function openChar(c) {
    openUnit({ chars: [c], word: null });
  }

  function openUnit(u) {
    unit = u;
    ch = u.chars.filter(function (c) { return c !== ' '; })[0];
    clearWait();
    listView.hidden = true;
    customView.hidden = true;
    eigoView.hidden = true;
    endView.hidden = true;
    traceView.hidden = false;
    document.body.classList.add('is-trace');
    // いれた もじで れんしゅう している ときは「おわる」（いれた もじを けす）
    backBtn.textContent = seq ? 'おわる' : 'いちらん';
    board.setAttribute('aria-label', (u.word || ch) + ' を なぞる ところ');
    window.scrollTo(0, 0);
    reset();
  }

  function setLabel() {
    if (isAlpha(ch)) charLabel.innerHTML = glyphSvg(ch, 'glyph label-glyph');
    else charLabel.textContent = ch;
    charLabel.classList.toggle('is-alpha', isAlpha(ch));
    charLabel.setAttribute('aria-label', reading(ch) + '（よみを きく）');
  }

  function reset() {
    stopDemo();
    cancelDrawing();
    clearWait();
    cancelPan();
    guideG.innerHTML = '';
    markG.innerHTML = '';
    inkG.innerHTML = '';
    hanaG.innerHTML = '';
    linesG.innerHTML = '';
    hiliteG.innerHTML = '';
    letters = [];
    wrote = [];
    li = 0;
    cur = 0;
    finished = false;
    var alpha = unit.chars.some(isAlpha);
    boardKind = alpha ? 'alpha' : 'kana';
    if (alpha) buildAlphaBoard(); else buildKanaBoard();
    strokes = letters[0].strokes;
    ch = letters[0].ch;
    setLabel();
    updateMarks();
    setMsg(guideText(), '');
    if (seq) renderSeq();
    if (wset) renderWordBar();
  }

  // おなじ 線を もどって 書く ところが あるか（b・h・m・n・r の 1画 など）
  function hasBack(pts) {
    for (var i = 2; i < pts.length; i++) {
      var ax = pts[i - 1].x - pts[i - 2].x, ay = pts[i - 1].y - pts[i - 2].y;
      var bx = pts[i].x - pts[i - 1].x, by = pts[i].y - pts[i - 1].y;
      var la = Math.sqrt(ax * ax + ay * ay), lb = Math.sqrt(bx * bx + by * by);
      if (la > 0 && lb > 0 && (ax * bx + ay * by) / (la * lb) < -0.99) return true;
    }
    return false;
  }

  // 1画を 作る（d：線、np：番号の 位置）
  function makeStroke(dStr, np, num, dot, ptsIn) {
    var p = el('path', { d: dStr, 'stroke-width': guideWidth() });
    var len, pts;
    if (ptsIn) {
      pts = ptsIn;
      len = polyLen(pts);
      if (!dot) pts = resample(pts, Math.max(24, Math.ceil(len / 1.5)));
    } else {
      len = p.getTotalLength();
      pts = samplePath(p, len, Math.max(24, Math.ceil(len / 1.5)));
    }
    // 書きはじめの 点と、書き順の 番号
    var g = el('g', { 'class': 'mark' });
    g.appendChild(el('circle', { cx: pts[0].x, cy: pts[0].y, r: 2.6 }));
    var t = el('text', { x: np[0], y: np[1] });
    t.textContent = String(num);
    g.appendChild(t);
    var s = { el: p, len: len, pts: pts, mark: g, d: dStr, dot: !!dot, loop: !dot && isSmallLoop(len, pts),
      back: !dot && !!ptsIn && hasBack(ptsIn) };
    p.setAttribute('stroke-width', guideWidthFor(s));
    return s;
  }

  // ひらがな・カタカナ・すうじ：109の マス（KanjiVG の ざひょう）
  function buildKanaBoard() {
    tol = 1;
    board.setAttribute('viewBox', '0 0 109 109');
    board.style.setProperty('--ar', '1');
    paper.setAttribute('x', 1); paper.setAttribute('y', 1);
    paper.setAttribute('width', 107); paper.setAttribute('height', 107);
    cross.style.display = '';
    view = { x: 0, w: 109, h: 109, full: 109 };
    var c = unit.chars[0];
    var d = DATA[c];
    var lg = el('g', { 'class': 'lt' });
    guideG.appendChild(lg);
    var list = d.s.map(function (dStr, i) {
      var s = makeStroke(dStr, d.n[i], i + 1, false, null);
      lg.appendChild(s.el);
      return s;
    });
    letters = [{ ch: c, strokes: list, g: lg, box: null }];
  }

  // ---------- 4本線（アルファベット・えいたんご） ----------
  // 線の まは 30（1本目〜4本目で 90）。もじの ざひょう（線の ま 100）を 0.3 ばいして おく
  var BAND = 30, KS = BAND / 100;
  var LGAP = 36, WGAP = 95, SIDE = 62;   // もじの あいだ・ことばの あいだ・左右の よはく（もじの ざひょう）
  var TOPM = 14, BOTM = 11, ROWGAP = 10; // うえ・した・行の あいだ（マスの ざひょう）
  var ROWH = BAND * 3 + TOPM + BOTM;
  var MIN_BAND_PX = 72;    // これより 小さく なるなら 横に ずらして 大きく 見せる
  var MAX_BAND_PX = 110;
  var view = { x: 0, w: 109, h: 109, full: 109 };

  function glyphW(c) {
    if (c === ' ') return 0;
    var g = ALPHA[c];
    return g ? g.x1 - g.x0 : 0;
  }
  // ことばを ならべる（行の はばは もじの ざひょう）
  function tokensOf(chars) {
    var toks = [], cur2 = [];
    chars.forEach(function (c) {
      if (c === ' ') { if (cur2.length) toks.push(cur2); cur2 = []; }
      else cur2.push(c);
    });
    if (cur2.length) toks.push(cur2);
    return toks;
  }
  function tokW(t) {
    var w = 0;
    t.forEach(function (c, i) { w += glyphW(c) + (i ? LGAP : 0); });
    return w;
  }
  function rowW(row) {
    var w = 0;
    row.forEach(function (t, i) { w += tokW(t) + (i ? WGAP : 0); });
    return w;
  }

  function chooseLayout(chars) {
    var toks = tokensOf(chars);
    var availW = Math.max(200, boardWrap.clientWidth || 600);
    var availH = Math.max(160, boardWrap.clientHeight || 400);
    var opts = [[toks]];
    // 2行・3行に わける（ことばの さかいめで）
    if (toks.length >= 2) {
      var best2 = null;
      for (var i = 1; i < toks.length; i++) {
        var r = [toks.slice(0, i), toks.slice(i)];
        var m = Math.max(rowW(r[0]), rowW(r[1]));
        if (!best2 || m < best2.m) best2 = { r: r, m: m };
      }
      opts.push(best2.r);
    }
    if (toks.length >= 3) {
      var best3 = null;
      for (var a = 1; a < toks.length - 1; a++) {
        for (var b = a + 1; b < toks.length; b++) {
          var r3 = [toks.slice(0, a), toks.slice(a, b), toks.slice(b)];
          var m3 = Math.max(rowW(r3[0]), rowW(r3[1]), rowW(r3[2]));
          if (!best3 || m3 < best3.m) best3 = { r: r3, m: m3 };
        }
      }
      opts.push(best3.r);
    }
    var single = chars.filter(function (c) { return c !== ' '; }).length === 1;
    var best = null;
    opts.forEach(function (rows) {
      var w = Math.max.apply(null, rows.map(rowW));
      var W = (w + SIDE * 2) * KS;
      var H = rows.length * ROWH + (rows.length - 1) * ROWGAP;
      if (single) W = Math.max(W, H);
      var sc = Math.min(availW / W, availH / H);
      var band = BAND * sc;
      if (!best || band > best.band + 4) best = { rows: rows, W: W, H: H, band: band };
    });
    best.vw = best.W;
    // 小さく なりすぎる ときは、1行に して 横に ずらす
    if (best.band < MIN_BAND_PX) {
      var rows1 = [toks];
      var W1 = (rowW(rows1[0]) + SIDE * 2) * KS, H1 = ROWH;
      var sc1 = Math.min(availH / H1, MAX_BAND_PX / BAND);
      var vw = Math.min(W1, availW / sc1);
      if (vw < W1) best = { rows: rows1, W: W1, H: H1, band: BAND * sc1, vw: vw };
    }
    return best;
  }

  function buildAlphaBoard() {
    var lay = chooseLayout(unit.chars);
    tol = 0.78;
    var W = lay.W, H = lay.H;
    view = { x: 0, w: lay.vw, h: H, full: W };
    applyView();
    board.style.setProperty('--ar', String(lay.vw / H));
    paper.setAttribute('x', 0.5); paper.setAttribute('y', 0.5);
    paper.setAttribute('width', W - 1); paper.setAttribute('height', H - 1);
    cross.style.display = 'none';
    lay.rows.forEach(function (row, r) {
      var y0 = r * (ROWH + ROWGAP) + TOPM;
      [0, 1, 2, 3].forEach(function (k) {
        linesG.appendChild(el('line', { x1: 3, x2: W - 3, y1: y0 + k * BAND, y2: y0 + k * BAND, 'class': k === 2 ? 'is-base' : '' }));
      });
      var x = (W - rowW(row) * KS) / 2;   // 行を まんなかに
      row.forEach(function (tok, ti) {
        if (ti) x += WGAP * KS;
        tok.forEach(function (c, ci) {
          if (ci) x += LGAP * KS;
          var g = ALPHA[c];
          var ox = x - g.x0 * KS;
          var map = function (p) { return { x: ox + p[0] * KS, y: y0 + p[1] * KS }; };
          var lg = el('g', { 'class': 'lt' });
          guideG.appendChild(lg);
          var list = g.s.map(function (st, i) {
            var pts = st.map(map);
            var dStr = g.dot[i] ? 'M' + pts[0].x.toFixed(2) + ' ' + pts[0].y.toFixed(2) + 'l0.01 0' :
              'M' + pts.map(function (p) { return p.x.toFixed(2) + ' ' + p.y.toFixed(2); }).join('L');
            var np = map(g.n[i]);
            var s = makeStroke(dStr, [np.x, np.y], i + 1, g.dot[i], pts);
            lg.appendChild(s.el);
            return s;
          });
          letters.push({
            ch: c, strokes: list, g: lg, ox: ox, y0: y0,
            box: { x0: x - 5, x1: x + glyphW(c) * KS + 5, y0: y0 - 6, y1: y0 + BAND * 3 + 6 }
          });
          x += glyphW(c) * KS;
        });
      });
    });
  }

  // ---------- 見える ところ（ながい たんごは 横に ずらす） ----------
  var panRaf = 0;
  function applyView() {
    board.setAttribute('viewBox', view.x.toFixed(2) + ' 0 ' + view.w.toFixed(2) + ' ' + view.h.toFixed(2));
  }
  function cancelPan() { cancelAnimationFrame(panRaf); panRaf = 0; }
  function panToLetter(animate) {
    if (boardKind !== 'alpha' || view.w >= view.full - 0.5 || !letters[li]) return;
    var b = letters[li].box;
    var c = (b.x0 + b.x1) / 2;
    var to = Math.max(0, Math.min(view.full - view.w, c - view.w / 2));
    cancelPan();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animate || reduce) { view.x = to; applyView(); return; }
    var from = view.x, t0 = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var t = Math.min(1, (ts - t0) / 450);
      var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      view.x = from + (to - from) * e;
      applyView();
      if (t < 1) panRaf = requestAnimationFrame(step); else panRaf = 0;
    }
    panRaf = requestAnimationFrame(step);
  }

  function guideText() {
    if (strokes.length === 1) return strokes[0].dot ? '●を さわってね' : '●から なぞってね';
    if (strokes[cur] && strokes[cur].dot) return (cur + 1) + 'ばんの ●を さわってね';
    return (cur + 1) + 'ばんを なぞってね';
  }

  function updateMarks() {
    var many = letters.length > 1;
    letters.forEach(function (L, i) {
      var cls = 'lt' + (finished || i < li ? ' is-done' : (i === li && many ? ' is-now' : ''));
      L.g.setAttribute('class', cls);
    });
    strokes.forEach(function (s, i) {
      var cls = i < cur || finished ? 'is-done' : (i === cur ? 'is-now' : '');
      s.el.setAttribute('class', cls);
      s.mark.setAttribute('class', 'mark ' + cls);
    });
    // いまの もじの 番号だけ 出す
    if (markG.getAttribute('data-li') !== String(li) || !markG.firstChild) {
      markG.innerHTML = '';
      markG.setAttribute('data-li', String(li));
      strokes.forEach(function (s) { markG.appendChild(s.mark); });
    }
    // いまの 画の 番号を いちばん上に
    if (strokes[cur] && !finished) markG.appendChild(strokes[cur].mark);
    // いま なぞる もじを めだたせる（たんごの とき）
    hiliteG.innerHTML = '';
    if (many && !finished && letters[li].box) {
      var b = letters[li].box;
      hiliteG.appendChild(el('rect', { x: b.x0, y: b.y0, width: b.x1 - b.x0, height: b.y1 - b.y0, rx: 5 }));
    }
  }

  function setMsg(text, kind, sub) {
    msg.className = 'stage-text' + (kind ? ' is-' + kind : '');
    msg.textContent = text;
    if (sub) {
      var s = document.createElement('small');
      s.textContent = sub;
      msg.appendChild(s);
    }
  }

  // ---------- ゆびで かく ----------
  var drawing = null;   // { id, type, pts, path }
  var lastPenAt = 0;    // Apple Pencil を さいごに つかった時間（手のひらを むしするため）

  function toBoard(e) {
    var m = board.getScreenCTM();
    if (!m) return null;
    var p = board.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    p = p.matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  function pathD(pts) {
    var s = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
    if (pts.length === 1) s += 'l0.01 0';
    for (var i = 1; i < pts.length; i++) s += 'L' + pts[i].x.toFixed(1) + ' ' + pts[i].y.toFixed(1);
    return s;
  }

  function cancelDrawing() {
    if (drawing && drawing.path.parentNode) drawing.path.parentNode.removeChild(drawing.path);
    drawing = null;
  }

  board.addEventListener('pointerdown', function (e) {
    if (traceView.hidden) return;
    if (e.pointerType === 'pen') lastPenAt = Date.now();
    // ペンを つかっている あいだは、手のひら（指）を むしする
    if (e.pointerType === 'touch' && Date.now() - lastPenAt < 4000) return;
    if (drawing) {
      if (e.pointerType === 'pen' && drawing.type !== 'pen') cancelDrawing();
      else return;
    }
    e.preventDefault();
    unlockAudio();
    if (demoRun) stopDemo();
    if (finished) return;
    var p = toBoard(e);
    if (!p) return;
    var path = el('path', { 'stroke-width': inkWidth() });
    inkG.appendChild(path);
    drawing = { id: e.pointerId, type: e.pointerType, pts: [p], path: path };
    path.setAttribute('d', pathD(drawing.pts));
    try { board.setPointerCapture(e.pointerId); } catch (err) {}
  });

  board.addEventListener('pointermove', function (e) {
    if (!drawing || e.pointerId !== drawing.id) return;
    e.preventDefault();
    if (e.pointerType === 'pen') lastPenAt = Date.now();
    var list = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    if (!list.length) list = [e];
    list.forEach(function (ev) {
      var p = toBoard(ev);
      if (!p) return;
      var last = drawing.pts[drawing.pts.length - 1];
      if (Math.abs(p.x - last.x) + Math.abs(p.y - last.y) < 0.4 * tol) return;
      drawing.pts.push(p);
    });
    drawing.path.setAttribute('d', pathD(drawing.pts));
  });

  function endStroke(e) {
    if (!drawing || e.pointerId !== drawing.id) return;
    if (e.pointerType === 'pen') lastPenAt = Date.now();
    var d = drawing;
    drawing = null;
    if (e.type === 'pointercancel') {
      if (d.path.parentNode) d.path.parentNode.removeChild(d.path);
      return;
    }
    judge(d);
  }
  board.addEventListener('pointerup', endStroke);
  board.addEventListener('pointercancel', endStroke);

  // ---------- はんてい（やさしめ） ----------
  function dist(a, b) { var x = a.x - b.x, y = a.y - b.y; return Math.sqrt(x * x + y * y); }

  function polyLen(pts) {
    var L = 0;
    for (var i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]);
    return L;
  }

  // 点から 折れ線までの いちばん近い きょり
  function distToPoly(p, pts) {
    var best = Infinity;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i];
      var dx = b.x - a.x, dy = b.y - a.y;
      var l2 = dx * dx + dy * dy;
      var t = l2 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2 : 0;
      t = Math.max(0, Math.min(1, t));
      var x = a.x + t * dx - p.x, y = a.y + t * dy - p.y;
      var d = Math.sqrt(x * x + y * y);
      if (d < best) best = d;
    }
    if (pts.length === 1) best = dist(p, pts[0]);
    return best;
  }

  // 同じ間かくの 点に ならべなおす
  function resample(pts, n) {
    var L = polyLen(pts);
    if (L === 0 || pts.length < 2) return [pts[0]];
    var step = L / n, out = [pts[0]], acc = 0;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], seg = dist(a, b);
      while (acc + seg >= step && seg > 0) {
        var t = (step - acc) / seg;
        a = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        out.push(a);
        seg = dist(a, b);
        acc = 0;
      }
      acc += seg;
    }
    if (out.length <= n) out.push(pts[pts.length - 1]);
    return out;
  }

  function mean(arr) {
    var s = 0;
    arr.forEach(function (v) { s += v; });
    return arr.length ? s / arr.length : 0;
  }

  // 1つの画と くらべる。{ ok, why（ちがう理由）, score（小さいほど にている） }
  // tol は マスの 大きさに あわせた ゆるさ（ひらがなは 1）
  function match(user, s) {
    var tp = s.pts;
    var u0 = user[0], u1 = user[user.length - 1];
    var uLen = polyLen(user);
    // 点（i・j の 点など）：みじかく さわって、点の 近くなら よい
    if (s.dot) {
      var cx = mean(user.map(function (p) { return p.x; })), cy = mean(user.map(function (p) { return p.y; }));
      var dd = dist({ x: cx, y: cy }, tp[0]);
      return { ok: uLen < 16 * tol && dd < 11 * tol, why: 'off', score: dd + uLen };
    }
    var t0 = tp[0], t1 = tp[tp.length - 1];
    // ふとい線のときは すこし ゆるく。もどって 書く 画は、ゆびが ずれやすいので もっと ゆるく
    var slack = (thick ? 3 : 0) + (s.back ? 5 : 0);
    var dS = dist(u0, t0), dE = dist(u1, t1);
    var us = resample(user, 40);
    var uToT = mean(us.map(function (p) { return distToPoly(p, tp); }));
    var tToU = mean(tp.map(function (p) { return distToPoly(p, us); }));
    var r = { ok: false, why: 'off', score: dS + dE + uToT + tToU, uToT: uToT };

    if (uLen < Math.min(s.len * (s.back ? 0.3 : 0.35), s.len - 6 * tol)) { r.why = 'short'; return r; }
    // 反対むきに かいた
    if (s.len > 12 * tol && dist(u0, t1) + dist(u1, t0) < dS + dE - 8 * tol) { r.why = 'reverse'; return r; }
    if (dS > (22 + slack) * tol || dE > (26 + slack) * tol) return r;
    if (uToT > (11 + slack) * tol || tToU > (13 + slack) * tol) return r;
    // もどって 書く 画：ゆるくした かわりに、かいていない ところ（まるや 山の ぬけ）が ないかを 見る
    if (s.back) {
      var far = 0;
      tp.forEach(function (p) { far = Math.max(far, distToPoly(p, us)); });
      if (far > (15 + (thick ? 3 : 0)) * tol) { r.why = 'part'; return r; }
    }
    r.ok = true;
    return r;
  }

  // おおもじと こもじを まちがえて かいたか（いまの もじの ばしょに、もう一方の もじを おいて くらべる）
  function otherCase(c) {
    if (!isLetter(c)) return '';
    var o = c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase();
    return o !== c && ALPHA[o] ? o : '';
  }
  function looksOtherCase(user) {
    var L = letters[li];
    if (!L || L.ox == null) return '';
    var o = otherCase(L.ch);
    if (!o) return '';
    var g = ALPHA[o], ref = ALPHA[L.ch];
    // 左はしを そろえる
    var ox = L.ox + (ref.x0 - g.x0) * KS;
    for (var i = 0; i < g.s.length; i++) {
      if (g.dot[i]) continue;
      var pts = g.s[i].map(function (p) { return { x: ox + p[0] * KS, y: L.y0 + p[1] * KS }; });
      var len = polyLen(pts);
      var r = match(user, { pts: resample(pts, Math.max(24, Math.ceil(len / 1.5))), len: len, dot: false });
      if (r.ok) return o;
    }
    return '';
  }

  function judge(d) {
    if (finished) { if (d.path.parentNode) d.path.parentNode.removeChild(d.path); return; }
    var user = d.pts;
    // ちょんと さわった だけ（ほとんど うごいていない）は なにもしない（点の 画は べつ）
    if (polyLen(user) < 2.5 * tol && !strokes[cur].dot && strokes[cur].len > 8 * tol) {
      if (d.path.parentNode) d.path.parentNode.removeChild(d.path);
      return;
    }
    var r = match(user, strokes[cur]);

    // ほかの まだの画と くらべる（書き順の まちがい）。
    // いまの画にも 合っていても、ほかの画の ほうが ずっと にていれば まちがいとする
    var wrongOrder = false;
    for (var i = cur + 1; i < strokes.length; i++) {
      var o = match(user, strokes[i]);
      if (!o.ok) continue;
      if (!r.ok || (o.score < r.score * 0.6 && o.score < r.score - 8 * tol)) { wrongOrder = true; break; }
    }

    if (r.ok && !wrongOrder) {
      keepStroke(user, strokes[cur]);
      if (strokes[cur].dot) {
        // 点は、かいた 線の かわりに きれいな 点を おく
        d.path.setAttribute('d', pathD([strokes[cur].pts[0]]));
        d.path.setAttribute('stroke-width', inkWidth() * 1.6);
      }
      cur++;
      if (cur >= strokes.length) {
        keepLetter();
        if (li + 1 < letters.length) nextLetter();
        else finish();
      } else {
        strokeSound();
        updateMarks();
        setMsg(guideText(), '');
      }
      return;
    }

    var sub;
    // うすい 線の 上を かいて いるのに たりない ときは、おおもじ・こもじの まちがいとは しない
    var onLine = !strokes[cur].dot && r.uToT < 6 * tol;
    var oc = !wrongOrder && cur === 0 && !onLine ? looksOtherCase(user) : '';
    if (oc) sub = (oc === oc.toUpperCase() ? 'こもじ' : 'おおもじ') + 'で かこうね（' + (oc === oc.toUpperCase() ? 'おおもじ' : 'こもじ') + 'に なって いるよ）';
    else if (wrongOrder) sub = (cur + 1) + 'ばんから かこうね';
    else if (r.why === 'reverse') sub = '●の ほうから かこうね';
    else if (strokes[cur].back && onLine) sub = 'ゆびを はなさずに さいごまで かこうね';
    else sub = strokes[cur].dot ? '●を さわってね' : 'うすい せんを なぞってね';

    // その画を そっと けす
    d.path.setAttribute('class', 'is-ng');
    setTimeout(function () { if (d.path.parentNode) d.path.parentNode.removeChild(d.path); }, 1000);
    setMsg('もういちど', 'retry', sub);
  }

  // ---------- じょうずに かけた もじを のこす（jozu.js） ----------
  // いま かいて いる もじの、かけた 画 [{ pts（109の マスの ざひょう）, err（線からの ずれ）, len }]
  var wrote = [];
  // アルファベットは、もじの ざひょう（4本線）を 109の マスに おさまる 大きさに なおす
  var ABC_K = 0.33 / KS;
  function keepStroke(user, s) {
    var L = letters[li];
    var k = L.box ? ABC_K : 1;
    var toCell = function (p) { return L.box ? { x: (p.x - L.ox) * k, y: (p.y - L.y0) * k + 8 } : { x: p.x, y: p.y }; };
    var err;
    if (s.dot) {
      var c = { x: mean(user.map(function (p) { return p.x; })), y: mean(user.map(function (p) { return p.y; })) };
      wrote.push({ pts: [toCell(c)], err: dist(c, s.pts[0]) * k, len: 5 });
      return;
    }
    var us = resample(user, 60);
    var off = mean(us.map(function (p) { return distToPoly(p, s.pts); }));      // 線から はみだした ぶん
    var miss = mean(s.pts.map(function (p) { return distToPoly(p, us); }));     // かいて いない ぶん
    var ends = dist(user[0], s.pts[0]) + dist(user[user.length - 1], s.pts[s.pts.length - 1]);
    var extra = Math.max(0, polyLen(user) / s.len - 1.1) * 10;                  // ぐにゃぐにゃ した ぶん
    err = ((off + miss) / 2 + ends * 0.1 + extra) * k;
    wrote.push({ pts: user.map(toCell), err: err, len: s.len * k });
  }
  function keepLetter() {
    var w = wrote;
    wrote = [];
    if (!window.NazoriJozu || w.length !== strokes.length) return;
    var sum = 0, len = 0;
    w.forEach(function (x) { sum += x.err * x.len; len += x.len; });
    NazoriJozu.add(kyozaiStore, letters[li].ch, w.map(function (x) { return x.pts; }), sum / len);
  }

  // たんごの つぎの もじへ
  function nextLetter() {
    var done = letters[li].ch;
    letterSound();
    sayChar(done);
    li++;
    cur = 0;
    strokes = letters[li].strokes;
    ch = letters[li].ch;
    setLabel();
    updateMarks();
    setMsg(guideText(), '');
    panToLetter(true);
  }

  function finish() {
    finished = true;
    updateMarks();
    setMsg('よく できました', 'ok');
    var last = letters[letters.length - 1].ch;
    if (wset) markWord(unit.word);
    // いれた もじは きろくに のこさない
    else if (!seq) markDone(ch);
    // いれた もじは もじを のこさず、れんしゅう した かず だけ のこす
    else if (window.KUser && KUser.rec) KUser.rec.count('nazori', 'free', 1);
    drawHanamaru(hanaG);
    placeHana();
    doneSound();
    if (seq) renderSeq();
    if (wset) renderWordBar();
    var u = unit;
    setTimeout(function () {
      if (unit !== u || !finished || traceView.hidden) return;
      if (u.word) sayList([sayItem(last), { t: u.word, en: true }]);
      else sayChar(last);
    }, 700);
    // 1もじずつ れんしゅう して いる ときは、10もじ かけるごとに たからばこ
    var box = false;
    if (!seq && !wset) { takaraRun++; box = takaraRun % SET_SIZE === 0; }
    if (box && takaraOn && window.Takara) {
      setTimeout(function () {
        clearWait();
        Takara.open({ onClose: function () {
          // とじたら、まだ おなじ もじの 画面なら いつもどおり じどうで つぎへ
          if (autoNext && unit === u && finished && !traceView.hidden) startWait();
        } });
      }, 1600);
    } else if (autoNext) startWait();   // じどうで つぎへ
  }

  // はなまるを 見えている ところの まんなかに
  function placeHana() {
    var s = Math.min(view.w, view.h) / 109;
    var x = view.x + view.w / 2 - 54.5 * s, y = view.h / 2 - 54.5 * s;
    hanaG.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + s.toFixed(4) + ')');
  }

  // ---------- はなまる ----------
  function drawHanamaru(g) {
    g.innerHTML = '';
    var cx = 54.5, cy = 54.5, pts = [], i, a, r;
    // まんなかの うずまき
    for (i = 0; i <= 120; i++) {
      a = -Math.PI / 2 + i / 120 * Math.PI * 4.4;
      r = 4 + i / 120 * 30;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    // まわりの 花びら
    var a0 = a;
    for (i = 0; i <= 360; i++) {
      a = a0 + i / 360 * Math.PI * 2;
      r = 38 + 10 * Math.abs(Math.sin((a - a0) * 4));
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    var dStr = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L');
    var p = el('path', { d: dStr });
    g.appendChild(p);
    var len = p.getTotalLength();
    p.style.strokeDasharray = len + ' ' + len;
    p.style.strokeDashoffset = String(len);
    void p.getBoundingClientRect();
    p.style.transition = 'stroke-dashoffset 1.1s ease-out';
    p.style.strokeDashoffset = '0';
  }

  // ---------- おてほん（書き順どおりに 線が かかれていく。たんごは いまの もじ） ----------
  var demoRun = 0;
  var demoTimer = null;
  var demoRaf = 0;

  function stopDemo() {
    demoRun++;
    clearTimeout(demoTimer);
    cancelAnimationFrame(demoRaf);
    demoG.innerHTML = '';
    demoG.setAttribute('class', 'demo');
    demoBtn.classList.remove('is-on');
    running = false;
  }
  var running = false;

  function startDemo() {
    stopDemo();
    var run = demoRun;
    running = true;
    demoBtn.classList.add('is-on');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var speed = boardKind === 'alpha' ? 40 : 55; // 1びょうに すすむ ながさ（マスは 109）
    var list = strokes;
    var i = 0;
    function nextStroke() {
      if (run !== demoRun) return;
      if (i >= list.length) {
        demoTimer = setTimeout(function () {
          if (run !== demoRun) return;
          demoG.setAttribute('class', 'demo is-fade');
          demoTimer = setTimeout(function () { if (run === demoRun) stopDemo(); }, 700);
        }, 1200);
        return;
      }
      var s = list[i++];
      var p = el('path', { d: s.d, 'stroke-width': s.dot ? inkWidth() * 1.6 : inkWidth() });
      p.style.strokeDasharray = s.len + ' ' + (s.len + 10);
      p.style.strokeDashoffset = String(s.len);
      demoG.appendChild(p);
      var dur = reduce ? 0 : Math.max(350, s.len / speed * 1000);
      var start = null;
      function frame(ts) {
        if (run !== demoRun) return;
        if (start === null) start = ts;
        var t = dur ? Math.min(1, (ts - start) / dur) : 1;
        p.style.strokeDashoffset = String(s.len * (1 - t));
        if (t < 1) {
          demoRaf = requestAnimationFrame(frame);
        } else {
          demoTimer = setTimeout(nextStroke, 350);
        }
      }
      demoRaf = requestAnimationFrame(frame);
    }
    nextStroke();
  }

  demoBtn.addEventListener('click', function () {
    unlockAudio();
    if (running) stopDemo(); else startDemo();
  });

  clearBtn.addEventListener('click', function () { reset(); });

  // つぎの もじへ（いれた もじの ときは、さいごまで かけたら おわりの がめん）
  function goNext() {
    clearWait();
    if (seq) {
      if (seqIdx + 1 < seq.length) openSeq(seqIdx + 1);
      else showEnd();
      return;
    }
    if (wset) {
      if (wset.idx + 1 < wset.words.length) openWordAt(wset.idx + 1);
      else showEnd();
      return;
    }
    var list = flat(setName);
    var i = list.indexOf(ch);
    openChar(list[(i + 1) % list.length]);
  }

  nextBtn.addEventListener('click', function () {
    unlockAudio();
    goNext();
  });

  backBtn.addEventListener('click', function () {
    if (seq) { endSeq(); return; }
    if (wset) { wset = null; showEigo(); return; }
    showList();
  });

  charLabel.addEventListener('click', function () {
    unlockAudio();
    sayChar(ch);
  });

  // 画面の 大きさが かわったら（iPad の 向きなど）、4本線の ならべかたを なおす
  var resizeTimer = 0;
  var lastSize = '';
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (traceView.hidden || boardKind !== 'alpha' || !unit) return;
      var sz = boardWrap.clientWidth + 'x' + boardWrap.clientHeight;
      if (sz === lastSize) return;
      lastSize = sz;
      relayout();
    }, 250);
  });
  // すすみぐあいを のこして かきなおす（かいた 線は のこらないが、できた もじは 色で わかる）
  function relayout() {
    var keepLi = li, keepCur = cur, keepFin = finished;
    stopDemo();
    cancelDrawing();
    guideG.innerHTML = '';
    markG.innerHTML = '';
    markG.removeAttribute('data-li');
    inkG.innerHTML = '';
    linesG.innerHTML = '';
    hiliteG.innerHTML = '';
    letters = [];
    buildAlphaBoard();
    li = Math.min(keepLi, letters.length - 1);
    cur = keepCur;
    finished = keepFin;
    strokes = letters[li].strokes;
    updateMarks();
    panToLetter(false);
    if (finished) { drawHanamaru(hanaG); placeHana(); } else hanaG.innerHTML = '';
  }

  // ---------- じどうで つぎへ（せいかいの あと まって すすむ。まっている 間に タップで すぐ つぎへ） ----------
  // まつ 時間は 共通の部品（shared/mondai.js）と おなじく はじめは 3びょう。せっていは なぞりがき だけの もの
  var WAIT_MIN = 2, WAIT_MAX = 5, WAIT_DEFAULT = 3;
  var TAP_GUARD_MS = 350;   // かきおわった ゆびで すぐ すすまないように
  var autoNext = true;
  var waitSec = WAIT_DEFAULT;
  // ごほうびの たからばこ（ユーザーごとに でる・でない）。takaraRun は 1もじずつ かいた かず
  var takaraOn = true;
  var takaraRun = 0;
  try { takaraOn = kyozaiStore.getItem('nazori-takara') !== '0'; } catch (e) {}
  var zukanBtn = document.getElementById('zukanBtn');
  if (zukanBtn) {
    if (!window.Takara || !Takara.zukan) zukanBtn.hidden = true;
    else zukanBtn.addEventListener('click', function () { Takara.zukan(); });
  }
  try {
    autoNext = kyozaiStore.getItem('nazori-auto') !== '0';
    var w = Math.round(Number(kyozaiStore.getItem('nazori-wait')) || WAIT_DEFAULT);
    waitSec = (w >= WAIT_MIN && w <= WAIT_MAX) ? w : WAIT_DEFAULT;
  } catch (e) {}

  var waitLayer = document.createElement('div');
  waitLayer.className = 'md-wait';
  waitLayer.hidden = true;
  waitLayer.innerHTML = '<div class="md-tap"><span class="md-tap-text">タップで つぎへ</span>' +
    '<span class="md-bar"><span></span></span></div>';
  document.body.appendChild(waitLayer);
  var barFill = waitLayer.querySelector('.md-bar span');
  var waitTimer = 0;
  var waitAt = 0;

  function isWaiting() { return !waitLayer.hidden; }

  function startWait() {
    clearWait();
    waitLayer.hidden = false;
    // えいたんごは よみあげが ながいので すこし ながく まつ
    var sec = waitSec + (wset ? 1 : 0);
    barFill.style.animationDuration = sec + 's';
    void waitLayer.offsetWidth;
    waitLayer.classList.add('is-run');
    waitAt = Date.now();
    waitTimer = setTimeout(goNext, sec * 1000);
  }

  function clearWait() {
    clearTimeout(waitTimer);
    waitTimer = 0;
    waitLayer.hidden = true;
    waitLayer.classList.remove('is-run');
  }

  waitLayer.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if (!isWaiting() || Date.now() - waitAt < TAP_GUARD_MS) return;
    unlockAudio();
    goNext();
  });
  waitLayer.addEventListener('click', function (e) { e.preventDefault(); });
  document.addEventListener('keydown', function (e) {
    if (isWaiting() && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      goNext();
    }
  });

  // ---------- 先生用の せってい（ながおしで ひらく）：じどうで つぎへ・まつ じかん ----------
  function settingsSection() {
    var sec = document.createElement('section');
    sec.className = 'md-set-sec';
    sec.setAttribute('aria-labelledby', 'nzSetH');
    sec.innerHTML = '<h3 class="md-set-h" id="nzSetH">かけたら じどうで つぎの もじへ</h3>' +
      '<p class="md-set-note">1もじ（えいたんごは 1ご）かけたら、はなまるの あと この じかん まってから 自動で つぎに なります' +
      '（まっている 間に 画面を タップすると すぐ つぎへ。えいたんごは よみあげの ぶん 1びょう ながく まちます）。「つぎ」ボタンでも すすめます。</p>' +
      '<div class="md-set-waits" role="group" aria-label="じどうで つぎへ" data-k="auto"></div>' +
      '<h3 class="md-set-h nz-set-h2">つぎの もじまで まつ じかん</h3>' +
      '<div class="md-set-waits" role="group" aria-label="まつ じかん" data-k="wait"></div>' +
      (window.Takara ? '<h3 class="md-set-h nz-set-h2">ごほうびの たからばこ</h3>' +
      '<p class="md-set-note">1もじずつ 10もじ・えいたんご 10ご・「もじを いれる」の もじ ぜんぶ を かけたら、はなまるの あとに たからばこが でて、' +
      'カードが 1まい もらえます（ユーザーごと）。「ためしに あける」は きろくに のこりません。</p>' +
      '<div class="md-set-waits" role="group" aria-label="たからばこ" data-k="takara"></div>' : '');
    var autoBox = sec.querySelector('[data-k="auto"]');
    var waitBox = sec.querySelector('[data-k="wait"]');
    var takaraBox = sec.querySelector('[data-k="takara"]');
    function render() {
      if (takaraBox) {
        takaraBox.innerHTML =
          '<button type="button" class="md-set-wait" data-tk="1" aria-pressed="' + takaraOn + '">でる</button>' +
          '<button type="button" class="md-set-wait" data-tk="0" aria-pressed="' + !takaraOn + '">でない</button>' +
          '<button type="button" class="md-set-wait" data-tk="try">ためしに あける</button>';
      }
      autoBox.innerHTML =
        '<button type="button" class="md-set-wait" data-auto="1" aria-pressed="' + autoNext + '">オン</button>' +
        '<button type="button" class="md-set-wait" data-auto="0" aria-pressed="' + !autoNext + '">オフ</button>';
      var html = '';
      for (var n = WAIT_MIN; n <= WAIT_MAX; n++) {
        html += '<button type="button" class="md-set-wait" data-s="' + n + '" aria-pressed="' + (n === waitSec) + '"' +
          (autoNext ? '' : ' disabled') + '>' + n + 'びょう</button>';
      }
      waitBox.innerHTML = html;
    }
    autoBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-auto]');
      if (!b) return;
      autoNext = b.dataset.auto === '1';
      try { kyozaiStore.setItem('nazori-auto', autoNext ? '1' : '0'); } catch (err) {}
      render();
    });
    waitBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]');
      if (!b) return;
      waitSec = Number(b.dataset.s);
      try { kyozaiStore.setItem('nazori-wait', String(waitSec)); } catch (err) {}
      render();
    });
    if (takaraBox) takaraBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tk]');
      if (!b) return;
      if (b.dataset.tk === 'try') { Takara.open({ trial: true }); return; }
      takaraOn = b.dataset.tk === '1';
      try { kyozaiStore.setItem('nazori-takara', takaraOn ? '1' : '0'); } catch (err) {}
      render();
    });
    render();
    sec.mondaiRender = render;
    return sec;
  }

  // ---------- 先生用の せってい：えいたんご（学年ごとに たんごを たす・ださない） ----------
  // この iPad の 中（localStorage）に 保存。ユーザー みんなに 効く
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // いれた えいごを ととのえる（全角は 半角に。あいだの 空白は 1つに）
  function cleanWord(t) {
    t = String(t || '');
    try { t = t.normalize('NFKC'); } catch (e) {}
    return t.replace(/[‘’`´]/g, "'").replace(/\s+/g, ' ').trim();
  }
  var WORD_MAX = 20;   // 1つの たんごの もじの かず（空白を のぞく）

  function eigoSettingsSection() {
    var sec = document.createElement('section');
    sec.className = 'md-set-sec egs';
    sec.setAttribute('aria-labelledby', 'egSetH');
    sec.innerHTML = '<h3 class="md-set-h nz-set-h2" id="egSetH">えいたんご：がくねんごとの たんご</h3>' +
      '<p class="md-set-note">つかっている 教科書に あわせて、たんごを 足したり、出さない ように したり できます。' +
      'この iPad の 中に 保存し、この iPad の ユーザー みんなに 効きます（学年は めやすです）。</p>' +
      '<div class="md-set-waits" role="group" aria-label="がくねん" data-k="grade"></div>' +
      '<div class="egs-add">' +
      '<p class="egs-h">たんごを たす</p>' +
      '<div class="egs-add-row">' +
      '<label class="egs-field"><span>えいご</span><input type="text" class="egs-input" data-k="w" maxlength="30" ' +
      'autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="れい：notebook"></label>' +
      '<label class="egs-field"><span>いみ</span><input type="text" class="egs-input" data-k="ja" maxlength="20" ' +
      'autocomplete="off" placeholder="れい：ノート"></label></div>' +
      '<div class="md-set-waits egs-cats" role="group" aria-label="なかま" data-k="cat"></div>' +
      '<p class="egs-err" data-k="err" role="alert" hidden></p>' +
      '<button type="button" class="md-btn egs-add-btn" data-k="add">たす</button>' +
      '</div>' +
      '<div class="egs-list" data-k="list"></div>' +
      '<button type="button" class="md-btn egs-reset" data-k="reset">この がくねんを ぜんぶ だす</button>';
    var gBox = sec.querySelector('[data-k="grade"]');
    var catBox = sec.querySelector('[data-k="cat"]');
    var listBox = sec.querySelector('[data-k="list"]');
    var inW = sec.querySelector('[data-k="w"]');
    var inJa = sec.querySelector('[data-k="ja"]');
    var errEl = sec.querySelector('[data-k="err"]');
    var g = egGrade;
    var addCat = '';

    function showErr(t) { errEl.textContent = t || ''; errEl.hidden = !t; }

    function render() {
      if (!EG) return;
      var conf = EG.conf();
      gBox.innerHTML = EG.grades.map(function (x) {
        return '<button type="button" class="md-set-wait" data-g="' + x.id + '" aria-pressed="' + (x.id === g) + '">' + esc(x.name) + '</button>';
      }).join('');
      var cats = EG.catsOf(g);
      if (!cats.some(function (c) { return c[0] === addCat; })) addCat = cats[cats.length - 1][0];
      catBox.innerHTML = cats.map(function (c) {
        return '<button type="button" class="md-set-wait" data-c="' + c[0] + '" aria-pressed="' + (c[0] === addCat) + '">' + esc(c[1]) + '</button>';
      }).join('');
      var hide = conf.hide[g] || {};
      var base = EG.base(g);
      var added = EG.list(g, conf).filter(function (x) { return x.added; });
      var h = '';
      cats.forEach(function (c) {
        var rows = base.filter(function (x) { return x.c === c[0]; }).concat(added.filter(function (x) { return x.c === c[0]; }));
        if (!rows.length) return;
        h += '<p class="egs-h">' + esc(c[1]) + '（' + rows.length + '）</p><ul class="egs-rows">';
        rows.forEach(function (x) {
          var off = !x.added && hide[x.w];
          h += '<li class="egs-row' + (off ? ' is-off' : '') + '"><span class="egs-w">' + esc(x.w) + '</span><span class="egs-ja">' + esc(x.ja) + '</span>' +
            (x.added ? '<span class="egs-tag">たした</span><button type="button" class="md-set-wait egs-btn" data-del="' + esc(x.w) + '">けす</button>' :
              '<button type="button" class="md-set-wait egs-btn" data-hide="' + esc(x.w) + '" aria-pressed="' + !off + '">' + (off ? 'ださない' : 'だす') + '</button>') +
            '</li>';
        });
        h += '</ul>';
      });
      listBox.innerHTML = h;
    }

    gBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-g]');
      if (!b) return;
      g = b.dataset.g;
      showErr('');
      render();
    });
    catBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-c]');
      if (!b) return;
      addCat = b.dataset.c;
      render();
    });
    sec.querySelector('[data-k="add"]').addEventListener('click', function () {
      var w = cleanWord(inW.value);
      var ja = String(inJa.value || '').replace(/\s+/g, ' ').trim();
      if (!w) { showErr('えいごを いれて ください'); return; }
      if (!/^[A-Za-z][A-Za-z '\-.,!?]*$/.test(w)) { showErr('えいごの もじ（A〜Z・a〜z）と 空白・\' - . , ! ? だけ つかえます'); return; }
      if (w.replace(/ /g, '').length > WORD_MAX) { showErr(WORD_MAX + 'もじ までに して ください'); return; }
      var conf = EG.conf();
      if (EG.base(g).some(function (x) { return x.w === w; })) {
        // データに ある たんごは「だす」に する
        if (conf.hide[g] && conf.hide[g][w]) {
          delete conf.hide[g][w];
          EG.saveConf(conf);
          showErr('');
          inW.value = ''; inJa.value = '';
          render();
          refreshEigo();
          return;
        }
        showErr('「' + w + '」は もう あります');
        return;
      }
      var list = conf.add[g] = conf.add[g] || [];
      if (list.some(function (x) { return x.w === w; })) { showErr('「' + w + '」は もう あります'); return; }
      list.push({ w: w, ja: ja, c: addCat });
      EG.saveConf(conf);
      inW.value = '';
      inJa.value = '';
      showErr('');
      render();
      refreshEigo();
    });
    listBox.addEventListener('click', function (e) {
      var conf = EG.conf();
      var b = e.target.closest('[data-hide]');
      if (b) {
        var w = b.getAttribute('data-hide');
        var hd = conf.hide[g] = conf.hide[g] || {};
        if (hd[w]) delete hd[w]; else hd[w] = 1;
        EG.saveConf(conf);
        render();
        refreshEigo();
        return;
      }
      b = e.target.closest('[data-del]');
      if (b) {
        var dw = b.getAttribute('data-del');
        conf.add[g] = (conf.add[g] || []).filter(function (x) { return x.w !== dw; });
        EG.saveConf(conf);
        render();
        refreshEigo();
      }
    });
    sec.querySelector('[data-k="reset"]').addEventListener('click', function () {
      var conf = EG.conf();
      delete conf.hide[g];
      EG.saveConf(conf);
      render();
      refreshEigo();
    });
    sec.mondaiRender = function () { g = egGrade; showErr(''); render(); };
    return sec;
  }

  // ---------- 先生用の せってい：アルファベットの かきじゅん いちらん ----------
  // 1かくずつ 色と ばんごうと やじるしで 見せる。書き順が 分かれる 文字は ここで えらぶ（この iPad に 保存）
  var ORD = window.NAZORI_ALPHA_ORDER || null;
  var ORD_COLORS = ['#e0533d', '#2f7fd0', '#2a9d5c', '#b86ad0'];

  // せんの ながさに そって すすんだ 点と むき
  function along(st, d) {
    for (var i = 1; i < st.length; i++) {
      var dx = st[i][0] - st[i - 1][0], dy = st[i][1] - st[i - 1][1], l = Math.sqrt(dx * dx + dy * dy);
      if (l > 0 && d <= l) return { x: st[i - 1][0] + dx * d / l, y: st[i - 1][1] + dy * d / l, ux: dx / l, uy: dy / l, seg: i };
      d -= l;
    }
    return null;
  }
  function strokeLen(st) {
    var t = 0;
    for (var i = 1; i < st.length; i++) t += Math.sqrt(Math.pow(st[i][0] - st[i - 1][0], 2) + Math.pow(st[i][1] - st[i - 1][1], 2));
    return t;
  }
  function arrowAt(a, color) {
    var s = 20, w = 15;
    var bx = a.x - a.ux * s, by = a.y - a.uy * s;
    var pts = [[a.x + a.ux * s * 0.6, a.y + a.uy * s * 0.6], [bx - a.uy * w, by + a.ux * w], [bx + a.uy * w, by - a.ux * w]];
    return '<polygon points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="' + color + '"/>';
  }
  // 1つの 文字の 書き順の 絵（大きめ）
  function orderSvg(g) {
    // ばんごうの まるも はみださないように はばを きめる
    var lo = g.x0 - 30, hi = g.x1 + 30;
    g.n.forEach(function (n) { lo = Math.min(lo, n[0] - 30); hi = Math.max(hi, n[0] + 30); });
    var cx = (lo + hi) / 2, half = Math.max(105, (hi - lo) / 2), x0 = cx - half;
    var h = '<svg class="ord-svg" viewBox="' + x0.toFixed(1) + ' -40 ' + (half * 2).toFixed(1) + ' 370" aria-hidden="true" focusable="false">';
    [0, 100, 200, 300].forEach(function (y) {
      h += '<line x1="' + x0 + '" x2="' + (x0 + half * 2) + '" y1="' + y + '" y2="' + y + '" class="gl-line' + (y === 200 ? ' is-base' : '') + '"/>';
    });
    var marks = '';
    g.s.forEach(function (st, i) {
      var c = ORD_COLORS[i % ORD_COLORS.length];
      if (g.dot[i]) {
        h += '<circle cx="' + st[0][0] + '" cy="' + st[0][1] + '" r="14" fill="' + c + '"/>';
      } else {
        h += '<polyline points="' + st.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" class="ord-ink" stroke="' + c + '"/>';
        // かきはじめの しるし
        marks += '<circle cx="' + st[0][0] + '" cy="' + st[0][1] + '" r="11" fill="#fff" stroke="' + c + '" stroke-width="6"/>';
        // おなじ せんを もどる ところ：文字の そとがわに 点の せんと やじるしを 出す
        var back = {}, OFF = 34, gcx = (g.x0 + g.x1) / 2;
        for (var q = 2; q < st.length; q++) {
          var ax = st[q - 1][0] - st[q - 2][0], ay = st[q - 1][1] - st[q - 2][1];
          var bx2 = st[q][0] - st[q - 1][0], by2 = st[q][1] - st[q - 1][1];
          var la = Math.sqrt(ax * ax + ay * ay), lb = Math.sqrt(bx2 * bx2 + by2 * by2);
          if (!(la > 0 && lb > 0 && (ax * bx2 + ay * by2) / (la * lb) < -0.995)) continue;
          back[q] = 1;
          var ux = bx2 / lb, uy = by2 / lb, px = -uy * OFF, py = ux * OFF;
          var mx = (st[q - 1][0] + st[q][0]) / 2;
          if ((mx + px - gcx) * (mx - gcx) < 0 || Math.abs(mx + px - gcx) < Math.abs(mx - px - gcx)) { px = -px; py = -py; }
          marks += '<line x1="' + (st[q - 1][0] + px) + '" y1="' + (st[q - 1][1] + py) + '" x2="' + (st[q][0] + px) + '" y2="' + (st[q][1] + py) +
            '" stroke="' + c + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 12"/>';
          marks += arrowAt({ x: st[q - 1][0] + bx2 * 0.75 + px, y: st[q - 1][1] + by2 * 0.75 + py, ux: ux, uy: uy }, c);
        }
        // やじるし（ながい せんには いくつか。もどる ところは 上で 出した）
        var len = strokeLen(st), k = Math.max(1, Math.round(len / 150));
        for (var j = 1; j <= k; j++) {
          var a = along(st, len * (j - 0.35) / k);
          if (a && !back[a.seg]) marks += arrowAt(a, c);
        }
      }
      var n = g.n[i];
      marks += '<circle cx="' + n[0] + '" cy="' + n[1] + '" r="24" fill="' + c + '" stroke="#fff" stroke-width="4"/>' +
        '<text x="' + n[0] + '" y="' + (n[1] + 11) + '" class="ord-num">' + (i + 1) + '</text>';
    });
    return h + marks + '</svg>';
  }

  function orderSection() {
    var sec = document.createElement('section');
    sec.className = 'md-set-sec ord';
    sec.setAttribute('aria-labelledby', 'ordSetH');
    sec.innerHTML = '<h3 class="md-set-h" id="ordSetH">アルファベットの かきじゅん いちらん</h3>' +
      '<p class="md-set-note">いろと ばんごうが かく じゅんばん、○が かきはじめ、▶が すすむ むきです。' +
      '学校や 教科書で 書き順が 分かれる 文字は、ならべて 出して います。つかう 書き順を えらんでください' +
      '（この iPad の 中に 保存。ユーザー みんなに 効きます。つぎに その 文字を かく ときから かわります）。</p>' +
      '<div class="ord-tabs" role="group" aria-label="おおもじ・こもじ">' +
      '<button type="button" class="md-set-wait" data-case="u" aria-pressed="true">おおもじ ABC</button>' +
      '<button type="button" class="md-set-wait" data-case="l" aria-pressed="false">こもじ abc</button>' +
      '<button type="button" class="md-set-wait" data-case="v" aria-pressed="false">わかれる 文字だけ</button></div>' +
      '<div class="ord-grid"></div>' +
      '<button type="button" class="md-set-wait ord-reset">ぜんぶ はじめの 書き順に もどす</button>';
    var grid = sec.querySelector('.ord-grid');
    var tabsBox = sec.querySelector('.ord-tabs');
    var mode = 'u';
    var UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), LO = 'abcdefghijklmnopqrstuvwxyz'.split('');
    function render() {
      Array.prototype.forEach.call(tabsBox.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.case === mode)); });
      var chars = mode === 'u' ? UP : mode === 'l' ? LO : UP.concat(LO).filter(function (c) { return ORD.variants[c]; });
      var html = '';
      chars.forEach(function (ch) {
        var vs = ORD.variants[ch];
        if (!vs) {
          var g = ALPHA[ch];
          html += '<div class="ord-card"><div class="ord-ch">' + ch + ' <small>' + g.s.length + 'かく</small></div>' + orderSvg(g) + '</div>';
          return;
        }
        var cur = ORD.current(ch);
        html += '<div class="ord-card is-var" style="--n:' + vs.length + '"><div class="ord-ch">' + ch + ' <small>わかれる 文字</small></div><div class="ord-vars">';
        vs.forEach(function (v, i) {
          var on = v.id === cur;
          html += '<div class="ord-var' + (on ? ' is-on' : '') + '">' + orderSvg(ORD.glyph(ch, v.id)) +
            '<p class="ord-note">' + (i === 0 ? '<b>はじめ</b> ' : '') + esc(v.note) + '</p>' +
            '<button type="button" class="md-set-wait ord-pick" data-ch="' + ch + '" data-id="' + v.id + '" aria-pressed="' + on + '">' +
            (on ? '✓ ' : '') + esc(v.label) + '</button></div>';
        });
        html += '</div></div>';
      });
      grid.innerHTML = html;
    }
    tabsBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-case]');
      if (!b) return;
      mode = b.dataset.case;
      render();
    });
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.ord-pick');
      if (!b) return;
      ORD.set(b.dataset.ch, b.dataset.id);
      render();
      if (setName === 'upper' || setName === 'lower') buildList();
    });
    sec.querySelector('.ord-reset').addEventListener('click', function () {
      Object.keys(ORD.variants).forEach(function (ch) { ORD.set(ch, ORD.variants[ch][0].id); });
      render();
      if (setName === 'upper' || setName === 'lower') buildList();
    });
    render();
    sec.mondaiRender = render;
    return sec;
  }

  var jozuSec = null;
  if (window.Mondai) {
    var setWrap = document.createElement('div');
    jozuSec = window.NazoriJozu ? NazoriJozu.section({ parse: parseInput, hasData: hasData }) : null;
    if (jozuSec) setWrap.appendChild(jozuSec);
    var s1 = settingsSection();
    var s2 = EG ? eigoSettingsSection() : null;
    setWrap.appendChild(s1);
    if (s2) setWrap.appendChild(s2);
    var s3 = ORD ? orderSection() : null;
    if (s3) setWrap.appendChild(s3);
    setWrap.mondaiRender = function () { s1.mondaiRender(); if (s2) s2.mondaiRender(); if (s3) s3.mondaiRender(); };
    Mondai.bindGear(document.getElementById('gearBtn'), document.getElementById('gearHint'),
      function () { stopDemo(); clearWait(); }, null, { section: setWrap });
  }

  // ---------- もじを いれる（せんせいが その場で きめる） ----------
  // いれた もじは この ページの メモリに おく だけ。localStorage・IndexedDB・URL・りれきには かかない
  var customInput = document.getElementById('customInput');
  var customClear = document.getElementById('customClear');
  var customPreview = document.getElementById('customPreview');
  var customErr = document.getElementById('customErr');
  var startBtn = document.getElementById('startBtn');
  var seqCount = document.getElementById('seqCount');
  var seqChars = document.getElementById('seqChars');
  var endWord = document.getElementById('endWord');
  var endPraise = document.getElementById('endPraise');
  var endHanaG = document.getElementById('endHanaG');
  var againBtn = document.getElementById('againBtn');
  var moreBtn = document.getElementById('moreBtn');
  var endBtn = document.getElementById('endBtn');
  endHanaG.setAttribute('class', 'hana');

  var MAX_CHARS = 20;
  var seq = null;       // いま れんしゅう している もじの ならび（なければ null）
  var seqIdx = 0;
  var pending = [];     // いれている とちゅうの もじ（「はじめる」で seq に なる）

  // いれた ことばを 1もじずつに わける（全角の すうじ・英字・半角カナ は ふつうの もじに なおす）
  function parseInput(text) {
    var t = String(text || '');
    try { t = t.normalize('NFKC'); } catch (e) {}
    t = t.replace(/[‐‑‒–—―−ｰ～〜]/g, 'ー').replace(/\s+/g, '');
    // 英字の あいだの「-」は ハイフン、それ いがいは のばす ぼう
    t = t.replace(/-/g, function (m, i, all) {
      return /[A-Za-z]/.test(all.charAt(i - 1) || '') || /[A-Za-z]/.test(all.charAt(i + 1) || '') ? '-' : 'ー';
    });
    return Array.from ? Array.from(t) : t.split('');
  }

  function renderInput() {
    var list = parseInput(customInput.value);
    var bad = [];
    customPreview.innerHTML = '';
    list.forEach(function (c) {
      var ok = hasData(c);
      if (!ok && bad.indexOf(c) < 0) bad.push(c);
      var sp = document.createElement('span');
      sp.className = 'custom-chip' + (ok ? '' : ' is-bad');
      sp.textContent = c;
      customPreview.appendChild(sp);
    });
    var msgs = [];
    if (bad.length) {
      msgs.push('つかえない もじ：' + bad.map(function (c) { return '「' + c + '」'; }).join('') +
        '（かきじゅんの データが ありません。けして ください）');
    }
    if (list.length > MAX_CHARS) msgs.push(MAX_CHARS + 'もじ までに してください（いま ' + list.length + 'もじ）');
    customErr.textContent = msgs.join(' ');
    customErr.hidden = !msgs.length;
    var ok = list.length > 0 && !bad.length && list.length <= MAX_CHARS;
    pending = ok ? list : [];
    startBtn.disabled = !ok;
  }

  // いれた もじを ぜんぶ けす（メモリからも 画面からも）
  function clearSeq() {
    seq = null;
    seqIdx = 0;
    pending = [];
    customInput.value = '';
    customPreview.innerHTML = '';
    customErr.textContent = '';
    customErr.hidden = true;
    startBtn.disabled = true;
    seqChars.innerHTML = '';
    seqCount.textContent = '';
    endWord.textContent = '';
    endHanaG.innerHTML = '';
  }

  function showCustom() {
    closeTrace();
    clearSeq();
    customView.hidden = false;
    window.scrollTo(0, 0);
  }

  customInput.addEventListener('input', renderInput);
  customInput.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    startSeq();
  });
  customClear.addEventListener('click', function () {
    clearSeq();
    customInput.focus();
  });
  startBtn.addEventListener('click', startSeq);

  function startSeq() {
    renderInput();
    if (!pending.length) return;
    unlockAudio();
    seq = pending.slice();
    pending = [];
    customInput.value = '';   // 入力らんには のこさない
    customPreview.innerHTML = '';
    customInput.blur();
    openSeq(0);
  }

  function openSeq(i) {
    seqIdx = i;
    seqBar.hidden = false;
    openChar(seq[i]);
    renderSeq();
  }

  // 上の ならび：いま なんもじめか（例：2/4）と、いれた もじ（いまの もじを めだたせる）
  function renderSeq() {
    if (!seq) return;
    seqCount.textContent = (seqIdx + 1) + '/' + seq.length;
    seqCount.setAttribute('aria-label', seq.length + 'もじ の うち ' + (seqIdx + 1) + 'もじめ');
    seqChars.innerHTML = '';
    seq.forEach(function (c, i) {
      var li2 = document.createElement('li');
      var done = i < seqIdx || (i === seqIdx && finished);
      li2.className = 'seq-char' + (i === seqIdx ? ' is-now' : '') + (done ? ' is-done' : '');
      li2.textContent = c;
      if (i === seqIdx) li2.setAttribute('aria-current', 'step');
      seqChars.appendChild(li2);
    });
  }

  // さいごまで かけた（もじを いれる・えいたんごの 10ご）
  function showEnd() {
    if (!seq && !wset) return;
    closeTrace();
    endWord.classList.toggle('is-words', !!wset);
    if (wset) {
      endWord.textContent = wset.words.map(function (x) { return x.w; }).join('  ');
      endPraise.textContent = wset.words.length + 'ご ぜんぶ かけたね！';
      moreBtn.hidden = false;
      moreBtn.textContent = 'つぎの ' + SET_SIZE + 'ご';
      endBtn.textContent = 'いちらん';
    } else {
      endWord.textContent = seq.join('');
      endPraise.textContent = 'ぜんぶ かけたね！';
      moreBtn.hidden = true;
      endBtn.textContent = 'おわる';
    }
    endView.hidden = false;
    drawHanamaru(endHanaG);
    endSound();
    setTimeout(function () { if ((seq || wset) && !endView.hidden) speak('ぜんぶ かけたね'); }, 900);
    // ひとまとまり かけたら たからばこ（はなまると「ぜんぶ かけたね」の あと）
    if (takaraOn && window.Takara) setTimeout(function () { if (!endView.hidden) Takara.open({}); }, 2400);
    againBtn.focus({ preventScroll: true });
  }

  // もういちど：おなじ もじで はじめから
  againBtn.addEventListener('click', function () {
    unlockAudio();
    if (wset) { endView.hidden = true; openWordAt(0); return; }
    if (!seq) { showCustom(); return; }
    endView.hidden = true;
    openSeq(0);
  });
  moreBtn.addEventListener('click', function () {
    if (!wset) return;
    unlockAudio();
    var list = egList();
    if (!list.length) { wset = null; showEigo(); return; }
    var first = wset.seqNext !== null && egOrder === 'seq' && list[wset.seqNext] ? list[wset.seqNext] : list[Math.floor(Math.random() * list.length)];
    startWordSet(first.w);
  });

  // おわる：いれた もじを すぐ けして、からの 入力らんに もどる
  function endSeq() {
    if (synth) synth.cancel();
    clearSeq();
    showCustom();
  }
  endBtn.addEventListener('click', function () {
    if (wset) { wset = null; showEigo(); return; }
    endSeq();
  });

  // ---------- えいたんご ----------
  var SET_SIZE = 10;   // 10ごで 一区切り（shared/mondai.js と おなじ）
  var egGradesBox = document.getElementById('egGrades');
  var egCatsBox = document.getElementById('egCats');
  var egWordsBox = document.getElementById('egWords');
  var egSeq = document.getElementById('egSeq');
  var egRnd = document.getElementById('egRnd');
  var wordPic = document.getElementById('wordPic');
  var wordJa = document.getElementById('wordJa');
  var wordCount = document.getElementById('wordCount');
  var wordSpell = document.getElementById('wordSpell');
  var wordListen = document.getElementById('wordListen');

  var egGrade = 'e';
  var egCats = {};     // { 学年: なかま }（'all' は ぜんぶ）
  var egOrder = 'seq';
  try {
    egGrade = kyozaiStore.getItem('nazori-eigo-grade') || 'e';
    egCats = JSON.parse(kyozaiStore.getItem('nazori-eigo-cat') || '{}') || {};
    egOrder = kyozaiStore.getItem('nazori-eigo-order') === 'rnd' ? 'rnd' : 'seq';
  } catch (e) {}
  if (!EG || !EG.grades.some(function (x) { return x.id === egGrade; })) egGrade = 'e';

  var wset = null;     // { words:[{ w, ja, c }], idx, seqNext }

  var egProg = document.createElement('div');
  egProg.className = 'ku-prog';
  var egCard = egWordsBox.parentNode;
  egCard.parentNode.insertBefore(egProg, egCard);

  function egCat() { return egCats[egGrade] || 'all'; }
  function egAll() { return EG ? EG.list(egGrade) : []; }
  function egList() {
    var c = egCat(), l = egAll();
    return c === 'all' ? l : l.filter(function (x) { return x.c === c; });
  }
  function picSvg(w, cls) {
    var p = PICS[w] || PICS[w.toLowerCase()];
    if (!p) return '';
    return '<svg class="' + (cls || 'eg-svg') + '" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + p + '</svg>';
  }

  function renderEigo() {
    if (!EG) return;
    egGradesBox.innerHTML = EG.grades.map(function (x) {
      return '<button type="button" class="seg-btn" data-g="' + x.id + '" aria-pressed="' + (x.id === egGrade) + '">' + esc(x.name) + '</button>';
    }).join('');
    egSeq.setAttribute('aria-pressed', String(egOrder === 'seq'));
    egRnd.setAttribute('aria-pressed', String(egOrder === 'rnd'));
    var all = egAll();
    var cats = EG.catsOf(egGrade).filter(function (c) { return all.some(function (x) { return x.c === c[0]; }); });
    var cat = egCat();
    if (cat !== 'all' && !cats.some(function (c) { return c[0] === cat; })) { cat = 'all'; egCats[egGrade] = 'all'; }
    egCatsBox.innerHTML = [['all', 'ぜんぶ']].concat(cats).map(function (c) {
      var n = c[0] === 'all' ? all.length : all.filter(function (x) { return x.c === c[0]; }).length;
      return '<button type="button" class="eg-cat" data-c="' + c[0] + '" aria-pressed="' + (c[0] === cat) + '">' + esc(c[1]) + '<small>' + n + '</small></button>';
    }).join('');
    // すすみぐあい（学年ぜんぶ）
    var n = all.filter(function (x) { return wordDone[x.w]; }).length;
    var list = egList();
    var nx = '';
    for (var i = 0; i < list.length; i++) if (!wordDone[list[i].w]) { nx = list[i].w; break; }
    if (window.KUser) egProg.innerHTML = KUser.progressHtml([{ label: EG.gradeName(egGrade) + ' できた', n: n, color: '#6fb26a' }], all.length, n ? nx : '');
    else egProg.hidden = true;
    var started = list.some(function (x) { return wordDone[x.w]; });
    if (!list.length) {
      egWordsBox.innerHTML = '<p class="eg-empty">この なかまの たんごは ありません。</p>';
      return;
    }
    egWordsBox.innerHTML = list.map(function (x) {
      var isNext = started && x.w === nx;
      var pic = picSvg(x.w);
      return '<button type="button" class="eg-word' + (wordDone[x.w] ? ' is-done' : '') + (isNext ? ' is-next' : '') + (pic ? '' : ' no-pic') + '" data-w="' + esc(x.w) + '"' +
        ' aria-label="' + esc(x.w + ' ' + x.ja + (wordDone[x.w] ? '（できた）' : '')) + '">' +
        (pic ? '<span class="eg-pic">' + pic + '</span>' : '') +
        '<span class="eg-w" lang="en">' + esc(x.w) + '</span><span class="eg-ja">' + esc(x.ja) + '</span>' +
        (isNext ? '<span class="ku-next-tag">つぎ</span>' : '') + '</button>';
    }).join('');
  }

  function showEigo() {
    closeTrace();
    wset = null;
    renderEigo();
    eigoView.hidden = false;
    window.scrollTo(0, 0);
  }
  // 先生の せっていが かわったら いちらんを なおす
  function refreshEigo() { if (!eigoView.hidden) renderEigo(); }

  egGradesBox.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g]');
    if (!b) return;
    egGrade = b.dataset.g;
    try { kyozaiStore.setItem('nazori-eigo-grade', egGrade); } catch (err) {}
    renderEigo();
  });
  egCatsBox.addEventListener('click', function (e) {
    var b = e.target.closest('[data-c]');
    if (!b) return;
    egCats[egGrade] = b.dataset.c;
    try { kyozaiStore.setItem('nazori-eigo-cat', JSON.stringify(egCats)); } catch (err) {}
    renderEigo();
  });
  function setOrder(o) {
    egOrder = o;
    try { kyozaiStore.setItem('nazori-eigo-order', o); } catch (err) {}
    egSeq.setAttribute('aria-pressed', String(o === 'seq'));
    egRnd.setAttribute('aria-pressed', String(o === 'rnd'));
  }
  egSeq.addEventListener('click', function () { setOrder('seq'); });
  egRnd.addEventListener('click', function () { setOrder('rnd'); });
  egWordsBox.addEventListener('click', function (e) {
    var b = e.target.closest('.eg-word');
    if (!b) return;
    unlockAudio();
    startWordSet(b.getAttribute('data-w'));
  });

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // えらんだ たんごから 10ご（じゅんばんに：いちらんの ならび／ランダム：あとは ばらばら）
  function startWordSet(first) {
    var list = egList();
    if (!list.length) return;
    var i = -1;
    list.forEach(function (x, k) { if (x.w === first) i = k; });
    if (i < 0) i = 0;
    var n = Math.min(SET_SIZE, list.length);
    var words, seqNext = null;
    if (egOrder === 'rnd') {
      words = [list[i]].concat(shuffle(list.filter(function (x, k) { return k !== i; })).slice(0, n - 1));
    } else {
      words = [];
      for (var k = 0; k < n; k++) words.push(list[(i + k) % list.length]);
      seqNext = (i + n) % list.length;
    }
    wset = { words: words, idx: 0, seqNext: seqNext };
    openWordAt(0);
  }

  function openWordAt(i) {
    wset.idx = i;
    var x = wset.words[i];
    wordBar.hidden = false;
    var chars = Array.from ? Array.from(x.w) : x.w.split('');
    openUnit({ chars: chars, word: x.w });
    renderWordBar();
    var u = unit;
    setTimeout(function () { if (unit === u && !traceView.hidden && cur === 0 && li === 0) sayWord(x.w); }, 350);
  }

  function renderWordBar() {
    if (!wset) return;
    var x = wset.words[wset.idx];
    var pic = picSvg(x.w, 'wbar-svg');
    wordPic.innerHTML = pic || '<span class="wbar-nopic" lang="en">' + esc(x.w) + '</span>';
    wordPic.classList.toggle('is-text', !pic);
    wordJa.textContent = x.ja;
    // 横に ずらして 見せる ときは、つづり ぜんぶを 小さく 出す
    wordSpell.textContent = pic && view.w < view.full - 0.5 ? x.w : '';
    wordSpell.hidden = !wordSpell.textContent;
    wordCount.textContent = (wset.idx + 1) + '/' + wset.words.length;
    wordCount.setAttribute('aria-label', wset.words.length + 'ご の うち ' + (wset.idx + 1) + 'ごめ');
  }
  wordPic.addEventListener('click', function () { if (wset) { unlockAudio(); sayWord(wset.words[wset.idx].w); } });
  wordListen.addEventListener('click', function () { if (wset) { unlockAudio(); sayWord(wset.words[wset.idx].w); } });

  // もくじに もどるとき・教材を とじるときも すぐ けす
  var homeBtn = document.querySelector('.home-btn');
  if (homeBtn) homeBtn.addEventListener('click', function () { clearSeq(); });
  window.addEventListener('pagehide', function () {
    clearWait();
    // もどる ボタンで もどってきた ときに、とちゅうの 画面が のこらないように
    if (seq || !customView.hidden) showCustom();
    clearSeq();
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) clearSeq();
  });

  // なぞっている とちゅう・いれた もじで れんしゅう している 間は、新しい版への 切り替えで 再読み込みしない
  window.kyozaiBusy = function () {
    return !!seq || (!!jozuSec && jozuSec.isOpen()) || isWaiting() || !!wset || (!traceView.hidden && (cur > 0 || li > 0) && !finished);
  };

  // ほかの画面に切り替えたら、おてほんを止める
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { stopDemo(); cancelDrawing(); }
  });

  // ---------- はじめ ----------
  setThick(thick);
  var savedSet = 'hira';
  try { savedSet = kyozaiStore.getItem('nazori-set') || 'hira'; } catch (e) {}
  if (!SETS[savedSet] && savedSet !== 'eigo') savedSet = 'hira';
  var firstTab = tabs.filter(function (t) { return t.dataset.set === savedSet; })[0] || tabs[0];
  selectTab(firstTab);
})();
