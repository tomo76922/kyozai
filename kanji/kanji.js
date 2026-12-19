(function () {
  'use strict';

  var GRADES = window.KANJI_GRADES || {};
  var SVGNS = 'http://www.w3.org/2000/svg';
  var SET_SIZE = 10;        // 10じで 一区切り（shared/mondai.js と おなじ）
  var MAX_CUSTOM = 20;

  // かんじ → がくねん（1〜6）・中学の きゅう（7＝4きゅう・8＝3きゅう・9＝じゅん2きゅう・10＝2きゅう）
  var GRADE_OF = {};
  Object.keys(GRADES).forEach(function (g) {
    Array.from(GRADES[g]).forEach(function (c) { GRADE_OF[c] = Number(g); });
  });
  function gradeList(g) { return Array.from(GRADES[g] || ''); }

  // ---------- 書き順と 読みの データ（学年ごとに 読みこむ。sw.js が この iPad に 保存する） ----------
  var DATA = {};            // かんじ → { s:[線], n:[[x,y]], y:[読み] }
  var loaded = {};          // がくねん → Promise
  function loadGrade(g) {
    if (!loaded[g]) {
      loaded[g] = fetch('./data/g' + g + '.json').then(function (res) {
        if (!res.ok) throw new Error('http ' + res.status);
        return res.json();
      }).then(function (doc) {
        Object.keys(doc.kanji).forEach(function (c) { DATA[c] = doc.kanji[c]; });
        // この iPad に 保存（すでに あれば なにも しない）
        try {
          var sw = navigator.serviceWorker && navigator.serviceWorker.controller;
          if (sw) sw.postMessage({ type: 'cache-kanji', grade: g });
        } catch (e) {}
        return true;
      });
      loaded[g].catch(function () { delete loaded[g]; });
    }
    return loaded[g];
  }
  function loadFor(chars) {
    var gs = [];
    chars.forEach(function (c) { var g = GRADE_OF[c]; if (g && gs.indexOf(g) < 0) gs.push(g); });
    return Promise.all(gs.map(loadGrade));
  }
  var OFFLINE_MSG = 'この かんじの データが まだ この iPad に ありません。インターネットに つないで もういちど ひらいてください（1ど ひらけば、つぎからは つながって いなくても つかえます）';

  // ---------- 読み上げ（ほかの教材と同じ） ----------
  var notice = document.getElementById('notice');
  var synth = window.speechSynthesis;
  var jaVoice = null;
  var currentU = null;

  function pickVoice() {
    if (!synth) return;
    var voices = synth.getVoices() || [];
    var ja = voices.filter(function (v) { return /^ja(-|_|$)/i.test(v.lang); });
    jaVoice = ja.filter(function (v) { return v.localService; })[0] || ja[0] || null;
  }
  if (synth) {
    pickVoice();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', pickVoice);
    else synth.onvoiceschanged = pickVoice;
  } else {
    notice.textContent = 'この ブラウザでは よみあげが つかえません。';
    notice.hidden = false;
  }

  function speak(text) {
    if (!synth) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    if (jaVoice) u.voice = jaVoice;
    u.rate = 0.8;
    currentU = u;
    synth.cancel();
    synth.speak(u);
  }

  // ---------- 音（その場で 作る） ----------
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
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
      if (ctx.state !== 'running' && ctx.resume) ctx.resume().then(play, play);
      else play();
    } catch (e) {}
  }
  function strokeSound() { playNotes([[0, 660, 0.06]]); }
  function doneSound() { playNotes([[0, 784, 0.15], [0.22, 1047, 0.13], [0.44, 1319, 0.1]]); }
  function endSound() { playNotes([[0, 523, 0.12], [0.2, 659, 0.12], [0.4, 784, 0.13], [0.65, 1047, 0.12]]); }

  // ---------- 読み方の 表示 ----------
  function isOn(y) { return /^[ァ-ヶー]+$/.test(y); }
  function plainYomi(y) { return y.replace('|', ''); }
  function yomiList(c) { return (DATA[c] && DATA[c].y) || []; }
  function sayText(c) { return yomiList(c).map(plainYomi).join('、'); }

  function renderYomi(box, c) {
    box.innerHTML = '';
    var ys = yomiList(c);
    var groups = [['おん', ys.filter(isOn)], ['くん', ys.filter(function (y) { return !isOn(y); })]];
    groups.forEach(function (gp) {
      if (!gp[1].length) return;
      var row = document.createElement('p');
      row.className = 'yomi-row';
      var lab = document.createElement('span');
      lab.className = 'yomi-lab yomi-lab-' + (gp[0] === 'おん' ? 'on' : 'kun');
      lab.textContent = gp[0];
      row.appendChild(lab);
      var list = document.createElement('span');
      list.className = 'yomi-list';
      gp[1].forEach(function (y) {
        var w = document.createElement('span');
        w.className = 'yomi-w';
        var parts = y.split('|');
        w.appendChild(document.createTextNode(parts[0]));
        if (parts[1]) {
          // おくりがなは うすい 色で
          var ok = document.createElement('span');
          ok.className = 'okuri';
          ok.textContent = parts[1];
          w.appendChild(ok);
        }
        list.appendChild(w);
      });
      row.appendChild(list);
      box.appendChild(row);
    });
  }

  // ---------- 線の ふとさ ----------
  var thinBtn = document.getElementById('thinBtn');
  var thickBtn = document.getElementById('thickBtn');
  var thick = false;
  try { thick = kyozaiStore.getItem('kanji-thick') === '1'; } catch (e) {}
  function inkWidth() { return thick ? 7 : 4.5; }
  function guideWidth() { return thick ? 12 : 9; }
  function setThick(on) {
    thick = on;
    thinBtn.setAttribute('aria-pressed', String(!on));
    thickBtn.setAttribute('aria-pressed', String(on));
    try { kyozaiStore.setItem('kanji-thick', on ? '1' : '0'); } catch (e) {}
    applyWidths();
  }
  thinBtn.addEventListener('click', function () { setThick(false); });
  thickBtn.addEventListener('click', function () { setThick(true); });

  // ---------- かけた かんじ（この iPad の中に 保存。だんかいごとに しるし） ----------
  var doneMap = {};
  try { doneMap = JSON.parse(kyozaiStore.getItem('kanji-done') || '{}') || {}; } catch (e) { doneMap = {}; }
  function markDone(c, st) {
    doneMap[c] = (doneMap[c] || 0) | (1 << (st - 1));
    try { kyozaiStore.setItem('kanji-done', JSON.stringify(doneMap)); } catch (e) {}
  }

  // ---------- がめん ----------
  var listView = document.getElementById('listView');
  var customView = document.getElementById('customView');
  var practiceView = document.getElementById('practiceView');
  var endView = document.getElementById('endView');
  var gradeTabsBox = document.getElementById('gradeTabs');
  var stageTabsBox = document.getElementById('stageTabs');
  var gradeTabs = Array.prototype.slice.call(gradeTabsBox.querySelectorAll('.tab'));
  var stageTabs = Array.prototype.slice.call(stageTabsBox.querySelectorAll('.tab'));
  var kanjiList = document.getElementById('kanjiList');
  var listMsg = document.getElementById('listMsg');
  var orderSeq = document.getElementById('orderSeq');
  var orderRnd = document.getElementById('orderRnd');

  var grade = 1;
  try { grade = Number(kyozaiStore.getItem('kanji-grade')) || 1; } catch (e) {}
  if (!GRADES[grade]) grade = 1;
  var order = 'seq';
  try { order = kyozaiStore.getItem('kanji-order') === 'rnd' ? 'rnd' : 'seq'; } catch (e) {}
  var stage = 1;
  try { stage = Number(kyozaiStore.getItem('kanji-stage')) || 1; } catch (e) {}
  if (stage < 1 || stage > 3) stage = 1;

  function setOrder(o) {
    order = o;
    orderSeq.setAttribute('aria-pressed', String(o === 'seq'));
    orderRnd.setAttribute('aria-pressed', String(o === 'rnd'));
    try { kyozaiStore.setItem('kanji-order', o); } catch (e) {}
  }
  orderSeq.addEventListener('click', function () { setOrder('seq'); });
  orderRnd.addEventListener('click', function () { setOrder('rnd'); });

  function hideAll() {
    if (takaraStop) { takaraStop(); takaraStop = null; }
    stopDemo();
    cancelDrawing();
    clearWait();
    clearHint();
    listView.hidden = true;
    customView.hidden = true;
    practiceView.hidden = true;
    endView.hidden = true;
    gradeTabsBox.hidden = false;
    stageTabsBox.hidden = true;
    document.body.classList.remove('is-practice');
  }

  function selectGradeTab(tab) {
    gradeTabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    // ほかの タブに うつったら、いれた かんじは すぐ けす
    endSet();
    clearCustom();
    if (tab.dataset.g === 'custom') { showCustom(); return; }
    grade = Number(tab.dataset.g);
    try { kyozaiStore.setItem('kanji-grade', String(grade)); } catch (e) {}
    listView.setAttribute('aria-labelledby', tab.id);
    showList();
  }
  gradeTabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectGradeTab(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var next = gradeTabs[(i + (e.key === 'ArrowRight' ? 1 : gradeTabs.length - 1)) % gradeTabs.length];
      selectGradeTab(next);
      next.focus();
    });
  });

  function showList() {
    hideAll();
    buildList();
    listView.hidden = false;
    window.scrollTo(0, 0);
    // この がくねんの データを 先に 読みこんで おく（この iPad に 保存される）
    listMsg.hidden = true;
    var g = grade;
    loadGrade(g).catch(function () {
      if (g !== grade || listView.hidden) return;
      listMsg.textContent = OFFLINE_MSG;
      listMsg.hidden = false;
    });
  }

  // すすみぐあい（ユーザーごと）：だんかい ごとに できた かず と「つぎは ここから」
  var progEl = document.createElement('div');
  progEl.className = 'ku-prog';
  kanjiList.parentNode.insertBefore(progEl, kanjiList);
  var STAGE_NAMES = ['なぞる', 'みて かく', 'おぼえて かく'];
  var STAGE_COLORS = ['#9cc3e4', '#6f9fcb', '#3f6fc6'];
  function nextKanji(list) {
    for (var i = 0; i < list.length; i++) if (!((doneMap[list[i]] || 0) & (1 << (stage - 1)))) return list[i];
    return '';
  }
  function renderProg(list) {
    if (!window.KUser) { progEl.hidden = true; return; }
    var any = list.some(function (c) { return doneMap[c]; });
    var bars = STAGE_NAMES.map(function (nm, i) {
      return { label: nm, color: STAGE_COLORS[i], n: list.filter(function (c) { return (doneMap[c] || 0) & (1 << i); }).length };
    });
    var nx = nextKanji(list);
    progEl.innerHTML = KUser.progressHtml(bars, list.length, any && nx ? nx + '（' + STAGE_NAMES[stage - 1] + '）' : '');
    return any ? nx : '';
  }

  function buildList() {
    var nx = renderProg(gradeList(grade));
    kanjiList.innerHTML = '';
    var frag = document.createDocumentFragment();
    gradeList(grade).forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'kanji-btn';
      b.dataset.ch = c;
      var t = document.createElement('span');
      t.className = 'kanji-ch';
      t.textContent = c;
      b.appendChild(t);
      if (c === nx) {
        b.classList.add('is-next');
        var tag = document.createElement('span');
        tag.className = 'ku-next-tag';
        tag.textContent = 'つぎ';
        b.appendChild(tag);
      }
      var m = doneMap[c] || 0;
      if (m) {
        var dots = document.createElement('span');
        dots.className = 'kanji-dots';
        dots.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < 3; i++) {
          var d = document.createElement('span');
          d.className = 'kd' + ((m & (1 << i)) ? ' is-on' : '');
          dots.appendChild(d);
        }
        b.appendChild(dots);
      }
      var lab = c;
      if (m) {
        var names = [];
        if (m & 1) names.push('なぞる');
        if (m & 2) names.push('みて かく');
        if (m & 4) names.push('おぼえて かく');
        lab += '（' + names.join('・') + ' できた）';
      }
      b.setAttribute('aria-label', lab);
      frag.appendChild(b);
    });
    kanjiList.appendChild(frag);
  }

  kanjiList.addEventListener('click', function (e) {
    var b = e.target.closest('.kanji-btn');
    if (!b) return;
    unlockAudio();
    startFromList(b.dataset.ch);
  });

  // ---------- 10じの まとまり ----------
  var set = null;   // { chars, idx, custom, seqNext, grade }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function makeChars(first) {
    var list = gradeList(grade);
    var n = Math.min(SET_SIZE, list.length);
    var i = list.indexOf(first);
    if (i < 0) i = 0;
    if (order === 'rnd') {
      var others = list.filter(function (c) { return c !== list[i]; });
      return { chars: [list[i]].concat(shuffle(others).slice(0, n - 1)), seqNext: null };
    }
    var out = [];
    for (var k = 0; k < n; k++) out.push(list[(i + k) % list.length]);
    return { chars: out, seqNext: (i + n) % list.length };
  }

  function startFromList(c) {
    var m = makeChars(c);
    beginSet(m.chars, false, m.seqNext, grade);
  }

  function beginSet(chars, custom, seqNext, g) {
    set = { chars: chars, idx: 0, custom: custom, seqNext: seqNext, grade: g };
    loadFor(chars).then(function () {
      if (!set || set.chars !== chars) return;
      openAt(0);
    }, function () {
      if (!set || set.chars !== chars) return;
      if (custom) {
        customErr.textContent = OFFLINE_MSG;
        customErr.hidden = false;
        set = null;
      } else {
        set = null;
        listMsg.textContent = OFFLINE_MSG;
        listMsg.hidden = false;
      }
    });
  }

  // れんしゅうを やめる（いれた かんじも けす）
  function endSet() {
    set = null;
    seqDots.innerHTML = '';
    seqCount.textContent = '';
    endList.innerHTML = '';
  }

  // ---------- れんしゅうの がめん ----------
  var board = document.getElementById('board');
  var guideG = document.getElementById('guideG');
  var hintG = document.getElementById('hintG');
  var markG = document.getElementById('markG');
  var inkG = document.getElementById('inkG');
  var demoG = document.getElementById('demoG');
  var hanaG = document.getElementById('hanaG');
  var modelG = document.getElementById('modelG');
  var yomiBox = document.getElementById('yomi');
  var kakusu = document.getElementById('kakusu');
  var sayBtn = document.getElementById('sayBtn');
  var msg = document.getElementById('msg');
  var demoBtn = document.getElementById('demoBtn');
  var hintBtn = document.getElementById('hintBtn');
  var clearBtn = document.getElementById('clearBtn');
  var nextBtn = document.getElementById('nextBtn');
  var backBtn = document.getElementById('backBtn');
  var seqCount = document.getElementById('seqCount');
  var seqDots = document.getElementById('seqDots');

  guideG.setAttribute('class', 'guide');
  hintG.setAttribute('class', 'hint');
  inkG.setAttribute('class', 'ink');
  demoG.setAttribute('class', 'demo');
  hanaG.setAttribute('class', 'hana');

  var ch = null;        // いまの かんじ
  var strokes = [];     // { el, len, pts, mark, d, model }
  var cur = 0;          // いま かく 画（0から）
  var finished = false;
  var pairs = [];       // かけた 画の { t：おてほんの 点, u：かいた 点 }（みて かく・おぼえて かく で 位置と 大きさを 合わせる）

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

  function applyWidths() {
    strokes.forEach(function (s) { s.el.setAttribute('stroke-width', guideWidth()); });
    Array.prototype.forEach.call(inkG.childNodes, function (p) { p.setAttribute('stroke-width', inkWidth()); });
  }

  function openAt(i) {
    if (!set) return;
    set.idx = i;
    openChar(set.chars[i]);
  }

  function openChar(c) {
    ch = c;
    clearWait();
    listView.hidden = true;
    customView.hidden = true;
    endView.hidden = true;
    practiceView.hidden = false;
    gradeTabsBox.hidden = true;
    stageTabsBox.hidden = false;
    document.body.classList.add('is-practice');
    backBtn.textContent = set && set.custom ? 'おわる' : 'いちらん';
    renderYomi(yomiBox, c);
    kakusu.innerHTML = '<span class="kakusu-n">' + DATA[c].s.length + '</span>かく';
    window.scrollTo(0, 0);
    reset();
  }

  function applyStage() {
    practiceView.classList.remove('stage-1', 'stage-2', 'stage-3');
    practiceView.classList.add('stage-' + stage);
    stageTabs.forEach(function (t) { t.setAttribute('aria-pressed', String(Number(t.dataset.stage) === stage)); });
    hintBtn.hidden = stage !== 3;
    board.setAttribute('aria-label', stage === 1 ? 'なぞる ところ' : 'かく ところ');
  }

  stageTabs.forEach(function (t) {
    t.addEventListener('click', function () {
      unlockAudio();
      stage = Number(t.dataset.stage);
      try { kyozaiStore.setItem('kanji-stage', String(stage)); } catch (e) {}
      if (!practiceView.hidden) reset();
    });
  });

  function reset() {
    stopDemo();
    cancelDrawing();
    clearWait();
    clearHint();
    applyStage();
    guideG.innerHTML = '';
    markG.innerHTML = '';
    inkG.innerHTML = '';
    hanaG.innerHTML = '';
    modelG.innerHTML = '';
    strokes = [];
    pairs = [];
    cur = 0;
    finished = false;
    var d = DATA[ch];
    d.s.forEach(function (dStr, i) {
      var p = el('path', { d: dStr, 'stroke-width': guideWidth() });
      guideG.appendChild(p);
      var len = p.getTotalLength();
      var pts = samplePath(p, len, Math.max(24, Math.ceil(len / 1.5)));
      var g = el('g', { 'class': 'mark' });
      g.appendChild(el('circle', { cx: pts[0].x, cy: pts[0].y, r: 2.6 }));
      var t = el('text', { x: d.n[i][0], y: d.n[i][1] });
      t.textContent = String(i + 1);
      g.appendChild(t);
      markG.appendChild(g);
      var mp = el('path', { d: dStr });
      modelG.appendChild(mp);
      strokes.push({ el: p, len: len, pts: pts, mark: g, d: dStr, model: mp });
    });
    updateMarks();
    setMsg(guideText(), '');
    renderSeq();
  }

  function guideText() {
    if (stage === 1) return strokes.length === 1 ? '●から なぞってね' : (cur + 1) + 'ばんを なぞってね';
    return (cur + 1) + 'ばんめを かいてね';
  }

  function updateMarks() {
    strokes.forEach(function (s, i) {
      var cls = i < cur ? 'is-done' : (i === cur && !finished ? 'is-now' : '');
      s.el.setAttribute('class', cls);
      s.mark.setAttribute('class', 'mark ' + cls);
      s.model.setAttribute('class', cls);
    });
    if (strokes[cur] && !finished) markG.appendChild(strokes[cur].mark);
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

  // 上の ならび：いま なんじめか（例：3/10）。かんじは 出さない（おぼえて かく ときの こたえに ならないように）
  function renderSeq() {
    if (!set) return;
    var n = set.chars.length, i = set.idx;
    seqCount.textContent = (i + 1) + '/' + n;
    seqCount.setAttribute('aria-label', n + 'じ の うち ' + (i + 1) + 'じめ');
    seqDots.innerHTML = '';
    for (var k = 0; k < n; k++) {
      var li = document.createElement('li');
      var done = k < i || (k === i && finished);
      li.className = 'seq-dot' + (k === i ? ' is-now' : '') + (done ? ' is-done' : '');
      seqDots.appendChild(li);
    }
  }

  // ---------- ゆびで かく ----------
  var drawing = null;
  var lastPenAt = 0;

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
    if (practiceView.hidden) return;
    if (e.pointerType === 'pen') lastPenAt = Date.now();
    // ペンを つかっている あいだは、手のひら（指）を むしする
    if (e.pointerType === 'touch' && Date.now() - lastPenAt < 4000) return;
    if (drawing) {
      if (e.pointerType === 'pen' && drawing.type !== 'pen') cancelDrawing();
      else return;
    }
    e.preventDefault();
    unlockAudio();
    if (demoRun && running) stopDemo();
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
      if (Math.abs(p.x - last.x) + Math.abs(p.y - last.y) < 0.4) return;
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

  // ---------- はんてい（なぞりがき と おなじ しくみ。やさしめ。とめ・はね・はらいは 見ない） ----------
  function dist(a, b) { var x = a.x - b.x, y = a.y - b.y; return Math.sqrt(x * x + y * y); }
  function polyLen(pts) {
    var L = 0;
    for (var i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]);
    return L;
  }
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
  function centroid(pts) {
    var x = 0, y = 0;
    pts.forEach(function (p) { x += p.x; y += p.y; });
    return { x: x / pts.length, y: y / pts.length };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // おてほんを かいた 字の 位置・大きさに 合わせる 変換 { k：大きさ, dx, dy }。
  // なぞる ときは そのまま。みて かく・おぼえて かく ときは、それまでに かけた 画から もとめる
  // u：大きさの 見つもりの あやふやさ（かけた 画が まだ せまい ところに かたまっている ときは 大きい）。
  // ct：かけた 画の おてほんでの まんなか（そこから 遠い 画ほど、位置の ずれを 多めに ゆるす）
  function fitT() {
    if (stage === 1 || !pairs.length) return { k: 1, dx: 0, dy: 0, u: 0, ct: null, weak: false };
    var T = [], U = [], uL = 0, tL = 0, uL2 = 0, tL2 = 0;
    pairs.forEach(function (p) {
      T = T.concat(p.t); U = U.concat(p.u);
      uL += p.uLen; tL += p.tLen;
      // 点のような 短い 画は、ゆびの ふるえで 長さが かわりやすいので、長い 画が あれば そちらで
      if (p.tLen >= 18) { uL2 += p.uLen; tL2 += p.tLen; }
    });
    var ct = centroid(T), cu = centroid(U);
    var num = 0, den = 0;
    for (var i = 0; i < T.length; i++) {
      var tx = T[i].x - ct.x, ty = T[i].y - ct.y;
      num += tx * (U[i].x - cu.x) + ty * (U[i].y - cu.y);
      den += tx * tx + ty * ty;
    }
    // 大きさは、かいた 線の 長さの ひ から。かけた 画が ひろがって いれば、位置の ずれからの 見つもりも まぜる
    var k = tL2 ? uL2 / tL2 : uL / tL;
    k = clamp(k, 0.5, 1.35);
    var spread = Math.sqrt(den / T.length);
    if (spread > 12) {
      var w = Math.min(0.6, (spread - 12) / 30);
      k = (1 - w) * k + w * clamp(num / den, 0.5, 1.35);
    }
    k = clamp(k, 0.5, 1.35);
    var u = clamp(0.4 - spread / 60, 0.1, 0.4) * (tL2 ? 1 : 1.25);
    return { k: k, dx: cu.x - k * ct.x, dy: cu.y - k * ct.y, u: u, ct: ct, weak: !tL2 };
  }

  // 1つの画と くらべる。{ ok, why（ちがう 理由）, score（小さいほど にている） }
  // free：みて かく・おぼえて かく（すこし ずれても よい）。first：さいしょの 1画（どこに かいても よい）
  function match(user, s, T, free, first) {
    var uLen = polyLen(user);
    var k = T.k;
    if (first) k = clamp(uLen / s.len, 0.6, 1.3);
    var tp = s.pts.map(function (p) { return { x: k * p.x + T.dx, y: k * p.y + T.dy }; });
    var pen = 0;
    if (free) {
      // かいた 線と おてほんの 線の まんなかを そろえる（さいしょの 画は 大きく、そのあとは すこしだけ）
      var cu = centroid(resample(user, 20)), ct = centroid(resample(tp, 20));
      var ox = cu.x - ct.x, oy = cu.y - ct.y;
      pen = Math.sqrt(ox * ox + oy * oy);
      var lim = 42;
      if (!first) {
        // 大きさの 見つもりが あやふやな ときは、かけた 画から 遠い 画ほど 位置の ずれを 多めに ゆるす
        var far = T.ct ? dist(centroid(s.pts), T.ct) : 0;
        lim = 14 * k + T.u * far * k;
      }
      if (pen > lim) return { ok: false, why: 'off', score: 999 + pen };
      tp = tp.map(function (p) { return { x: p.x + ox, y: p.y + oy }; });
    }
    var sLen = s.len * k;
    var kk = Math.max(0.75, k);
    var slack = (thick ? 3 : 0) + (free ? 4 : 0);
    var t0 = tp[0], t1 = tp[tp.length - 1];
    var u0 = user[0], u1 = user[user.length - 1];
    var dS = dist(u0, t0), dE = dist(u1, t1);
    var us = resample(user, 40);
    var uToT = mean(us.map(function (p) { return distToPoly(p, tp); }));
    var tToU = mean(tp.map(function (p) { return distToPoly(p, us); }));
    var r = { ok: false, why: 'off', score: dS + dE + uToT + tToU + pen * 0.7, k: k };

    if (uLen < Math.min(sLen * 0.35, sLen - 6)) { r.why = 'short'; return r; }
    if (sLen > 12 && dist(u0, t1) + dist(u1, t0) < dS + dE - 8) { r.why = 'reverse'; return r; }
    if (dS > (22 + slack) * kk || dE > (26 + slack) * kk) return r;
    if (uToT > (11 + slack) * kk || tToU > (13 + slack) * kk) return r;
    r.ok = true;
    return r;
  }

  function judge(d) {
    if (finished) { if (d.path.parentNode) d.path.parentNode.removeChild(d.path); return; }
    var user = d.pts;
    if (polyLen(user) < 2.5 && strokes[cur].len > 8) {
      if (d.path.parentNode) d.path.parentNode.removeChild(d.path);
      return;
    }
    var free = stage !== 1;
    var first = free && !pairs.length;
    var T = fitT();
    var r = match(user, strokes[cur], T, free, first);

    // ほかの まだの画と くらべる（書き順の まちがい）
    var wrongOrder = false;
    // まだ 点のような 短い 画しか かいて いない ときは 大きさの 見つもりが あやふやなので、
    // ほかの 画の ほうが ずっと よく 合う ときだけ 書き順の まちがいに する
    var rate = T.weak ? 0.4 : 0.6, gap = T.weak ? 12 : 8;
    for (var i = cur + 1; i < strokes.length; i++) {
      var o = match(user, strokes[i], T, free, first);
      if (!o.ok) continue;
      // さいしょの 画は 位置が きまらないので、いまの画に 合っていれば よしとする
      if (!r.ok || (!first && o.score < r.score * rate && o.score < r.score - gap)) { wrongOrder = true; break; }
    }

    if (r.ok && !wrongOrder) {
      if (free) {
        var tq = resample(strokes[cur].pts, 20), uq = resample(user, 20);
        var n = Math.min(tq.length, uq.length);
        pairs.push({ t: tq.slice(0, n), u: uq.slice(0, n), tLen: strokes[cur].len, uLen: polyLen(user) });
      }
      clearHint();
      cur++;
      if (cur >= strokes.length) {
        finish();
      } else {
        strokeSound();
        updateMarks();
        setMsg(guideText(), '');
      }
      return;
    }

    var sub;
    if (wrongOrder) sub = stage === 1 ? (cur + 1) + 'ばんから かこうね' : 'かきじゅんを たしかめよう';
    else if (r.why === 'reverse') sub = stage === 1 ? '●の ほうから かこうね' : 'かく むきが ちがうよ';
    else sub = stage === 1 ? 'うすい せんを なぞってね' : (cur + 1) + 'ばんめの せんを かこうね';

    d.path.setAttribute('class', 'is-ng');
    setTimeout(function () { if (d.path.parentNode) d.path.parentNode.removeChild(d.path); }, 1000);
    setMsg('もういちど', 'retry', sub);
  }

  function finish() {
    finished = true;
    clearHint();
    updateMarks();
    setMsg('よく できました', 'ok');
    // いれた かんじは きろくに のこさない
    if (set && !set.custom) markDone(ch, stage);
    drawHanamaru(hanaG);
    doneSound();
    renderSeq();
    if (autoNext) startWait();
  }

  // ---------- はなまる ----------
  function drawHanamaru(g) {
    g.innerHTML = '';
    var cx = 54.5, cy = 54.5, pts = [], i, a, r;
    for (i = 0; i <= 120; i++) {
      a = -Math.PI / 2 + i / 120 * Math.PI * 4.4;
      r = 4 + i / 120 * 30;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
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

  // ---------- ヒント（おぼえて かく：つぎの 1画だけ うすく 出す） ----------
  function clearHint() {
    hintG.innerHTML = '';
    hintG.removeAttribute('transform');
    hintBtn.classList.remove('is-on');
  }
  function showHint() {
    if (finished || !strokes[cur]) return;
    clearHint();
    var s = strokes[cur];
    var T = fitT();
    // かいた 字に 合わせた ところに 出す（まだ 1画も かいて いなければ おてほんの ところ）
    hintG.setAttribute('transform', 'matrix(' + T.k + ' 0 0 ' + T.k + ' ' + T.dx + ' ' + T.dy + ')');
    hintG.appendChild(el('path', { d: s.d, 'stroke-width': guideWidth() }));
    hintG.appendChild(el('circle', { cx: s.pts[0].x, cy: s.pts[0].y, r: 2.6 }));
    hintBtn.classList.add('is-on');
  }
  hintBtn.addEventListener('click', function () {
    unlockAudio();
    if (hintG.childNodes.length) clearHint(); else showHint();
  });

  // ---------- かきじゅん（1画ずつ 線が かかれていく） ----------
  var demoRun = 0;
  var demoTimer = null;
  var demoRaf = 0;
  var running = false;

  function stopDemo() {
    demoRun++;
    clearTimeout(demoTimer);
    cancelAnimationFrame(demoRaf);
    demoG.innerHTML = '';
    demoG.setAttribute('class', 'demo');
    demoBtn.classList.remove('is-on');
    running = false;
  }

  function startDemo() {
    stopDemo();
    var run = demoRun;
    running = true;
    demoBtn.classList.add('is-on');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var speed = 55;
    var i = 0;
    function nextStroke() {
      if (run !== demoRun) return;
      if (i >= strokes.length) {
        demoTimer = setTimeout(function () {
          if (run !== demoRun) return;
          demoG.setAttribute('class', 'demo is-fade');
          demoTimer = setTimeout(function () { if (run === demoRun) stopDemo(); }, 700);
        }, 1200);
        return;
      }
      var s = strokes[i++];
      var p = el('path', { d: s.d, 'stroke-width': inkWidth() });
      p.style.strokeDasharray = s.len + ' ' + (s.len + 10);
      p.style.strokeDashoffset = String(s.len);
      demoG.appendChild(p);
      // いま かいている 画の 番号
      var t = el('text', { x: DATA[ch].n[i - 1][0], y: DATA[ch].n[i - 1][1] });
      t.textContent = String(i);
      demoG.appendChild(t);
      var dur = reduce ? 0 : Math.max(350, s.len / speed * 1000);
      var start = null;
      function frame(ts) {
        if (run !== demoRun) return;
        if (start === null) start = ts;
        var tt = dur ? Math.min(1, (ts - start) / dur) : 1;
        p.style.strokeDashoffset = String(s.len * (1 - tt));
        if (tt < 1) demoRaf = requestAnimationFrame(frame);
        else demoTimer = setTimeout(nextStroke, 350);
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
  sayBtn.addEventListener('click', function () {
    unlockAudio();
    if (ch) speak(sayText(ch));
  });

  // つぎの かんじへ（さいごまで かけたら おわりの がめん）
  function goNext() {
    clearWait();
    if (!set) return;
    if (set.idx + 1 < set.chars.length) openAt(set.idx + 1);
    else showEnd();
  }
  nextBtn.addEventListener('click', function () { unlockAudio(); goNext(); });
  backBtn.addEventListener('click', function () {
    if (set && set.custom) { finishCustom(); return; }
    endSet();
    showList();
  });

  // ---------- 10じ かけた ----------
  var TAKARA_KEY = 'kanji-takara';   // ごほうびの たからばこ：でる・でない（ユーザーごと）
  var takaraStop = null;
  var endHanaG = document.getElementById('endHanaG');
  var endList = document.getElementById('endList');
  var endPraise = document.getElementById('endPraise');
  var againBtn = document.getElementById('againBtn');
  var moreBtn = document.getElementById('moreBtn');
  var endBtn = document.getElementById('endBtn');
  endHanaG.setAttribute('class', 'hana');

  function showEnd() {
    if (!set) return;
    hideAll();
    gradeTabsBox.hidden = true;
    stageTabsBox.hidden = false;
    endList.innerHTML = '';
    set.chars.forEach(function (c) {
      var li = document.createElement('li');
      li.textContent = c;
      endList.appendChild(li);
    });
    var n = set.chars.length;
    endPraise.textContent = n + 'じ ぜんぶ かけたね！';
    moreBtn.hidden = set.custom;
    moreBtn.textContent = 'つぎの ' + SET_SIZE + 'じ';
    endBtn.textContent = set.custom ? 'おわる' : 'いちらん';
    endView.hidden = false;
    drawHanamaru(endHanaG);
    endSound();
    setTimeout(function () { if (set && !endView.hidden) speak('ぜんぶ かけたね'); }, 900);
    againBtn.focus({ preventScroll: true });
    // ひとまとまり かけたら たからばこ（はなまると「ぜんぶ かけたね」の あと。shared/mondai.js と おなじ しくみ）
    if (window.Mondai && Mondai.takaraOn && Mondai.takaraOn(TAKARA_KEY)) {
      takaraStop = Mondai.takaraLater(function () { return !!set && !endView.hidden; }, function () {
        takaraStop = null;
        if (!endView.hidden) againBtn.focus({ preventScroll: true });
      });
    }
  }

  againBtn.addEventListener('click', function () {
    if (!set) { showList(); return; }
    unlockAudio();
    openAt(0);
  });
  moreBtn.addEventListener('click', function () {
    if (!set || set.custom) return;
    unlockAudio();
    var list = gradeList(set.grade);
    var first = set.seqNext !== null && order === 'seq' ? list[set.seqNext] : list[Math.floor(Math.random() * list.length)];
    startFromList(first);
  });
  endBtn.addEventListener('click', function () {
    if (set && set.custom) { finishCustom(); return; }
    endSet();
    showList();
  });

  // ---------- じどうで つぎへ（なぞりがき と おなじ せってい を つかう） ----------
  var WAIT_MIN = 2, WAIT_MAX = 5, WAIT_DEFAULT = 3;
  var TAP_GUARD_MS = 350;
  var AUTO_KEY = 'nazori-auto', WAIT_KEY = 'nazori-wait';
  var autoNext = true;
  var waitSec = WAIT_DEFAULT;
  function readWaitSettings() {
    try {
      autoNext = kyozaiStore.getItem(AUTO_KEY) !== '0';
      var w = Math.round(Number(kyozaiStore.getItem(WAIT_KEY)) || WAIT_DEFAULT);
      waitSec = (w >= WAIT_MIN && w <= WAIT_MAX) ? w : WAIT_DEFAULT;
    } catch (e) {}
  }
  readWaitSettings();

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
    readWaitSettings();
    waitLayer.hidden = false;
    barFill.style.animationDuration = waitSec + 's';
    void waitLayer.offsetWidth;
    waitLayer.classList.add('is-run');
    waitAt = Date.now();
    waitTimer = setTimeout(goNext, waitSec * 1000);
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

  // ---------- 先生用の せってい（ながおしで ひらく） ----------
  function settingsSection() {
    var sec = document.createElement('section');
    sec.className = 'md-set-sec';
    sec.setAttribute('aria-labelledby', 'kjSetH');
    sec.innerHTML = '<h3 class="md-set-h" id="kjSetH">かけたら じどうで つぎの かんじへ</h3>' +
      '<p class="md-set-note">1じ かけたら、はなまるの あと この じかん まってから 自動で つぎの かんじに なります' +
      '（まっている 間に 画面を タップすると すぐ つぎへ）。「つぎ」ボタンでも すすめます。' +
      'この せっていは「なぞりがき」と おなじです（どちらで かえても、りょうほうが かわります）。</p>' +
      '<div class="md-set-waits" role="group" aria-label="じどうで つぎへ" data-k="auto"></div>' +
      '<h3 class="md-set-h kj-set-h2">つぎの かんじまで まつ じかん</h3>' +
      '<div class="md-set-waits" role="group" aria-label="まつ じかん" data-k="wait"></div>';
    var autoBox = sec.querySelector('[data-k="auto"]');
    var waitBox = sec.querySelector('[data-k="wait"]');
    function render() {
      readWaitSettings();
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
      try { kyozaiStore.setItem(AUTO_KEY, b.dataset.auto === '1' ? '1' : '0'); } catch (err) {}
      render();
    });
    waitBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]');
      if (!b) return;
      try { kyozaiStore.setItem(WAIT_KEY, String(Number(b.dataset.s))); } catch (err) {}
      render();
    });
    render();
    sec.mondaiRender = render;
    return sec;
  }
  if (window.Mondai) {
    Mondai.bindGear(document.getElementById('gearBtn'), document.getElementById('gearHint'),
      function () { stopDemo(); clearWait(); }, null,
      { section: settingsSection(), more: [Mondai.takaraSection(TAKARA_KEY, null, '10じ（「かんじを いれる」の ときは いれた かんじ ぜんぶ）を かけたら、はなまるの あとに たからばこが でて、カードが 1まい もらえます。')] });
  }

  // ---------- かんじを いれる（せんせいが その場で きめる） ----------
  // いれた かんじは この ページの メモリに おく だけ。localStorage・IndexedDB・URL・りれきには かかない
  var customInput = document.getElementById('customInput');
  var customClear = document.getElementById('customClear');
  var customPreview = document.getElementById('customPreview');
  var customErr = document.getElementById('customErr');
  var startBtn = document.getElementById('startBtn');
  var pending = [];

  // いれた ことばを 1じずつに わける（ひらがな・カタカナ・くうはく・きごうは とばす）
  var ALT_FORMS = { '叱': '\uD842\uDF9F', '填': '塡', '剥': '剝', '頬': '頰' };
  function parseInput(text) {
    var t = String(text || '');
    try { t = t.normalize('NFKC'); } catch (e) {}
    // よく つかわれる 形で いれても、常用漢字表の 形（𠮟・塡・剝・頰）として れんしゅう する
    t = t.replace(/[叱填剥頬]/g, function (c) { return ALT_FORMS[c]; });
    return Array.from(t).filter(function (c) {
      return !/[\s　-〿぀-ヿ＀-￯!-~、。・ー]/.test(c);
    });
  }

  function renderInput() {
    var list = parseInput(customInput.value);
    var bad = [];
    customPreview.innerHTML = '';
    list.forEach(function (c) {
      var ok = !!GRADE_OF[c];
      if (!ok && bad.indexOf(c) < 0) bad.push(c);
      var sp = document.createElement('span');
      sp.className = 'custom-chip' + (ok ? '' : ' is-bad');
      sp.textContent = c;
      customPreview.appendChild(sp);
    });
    var msgs = [];
    if (bad.length) {
      msgs.push('つかえない かんじ：' + bad.map(function (c) { return '「' + c + '」'; }).join('') +
        '（じょうよう かんじでは ないので、かきじゅんの データが ありません。けして ください）');
    }
    if (list.length > MAX_CUSTOM) msgs.push(MAX_CUSTOM + 'じ までに してください（いま ' + list.length + 'じ）');
    customErr.textContent = msgs.join(' ');
    customErr.hidden = !msgs.length;
    var ok = list.length > 0 && !bad.length && list.length <= MAX_CUSTOM;
    pending = ok ? list : [];
    startBtn.disabled = !ok;
  }

  // いれた かんじを ぜんぶ けす（メモリからも 画面からも）
  function clearCustom() {
    pending = [];
    customInput.value = '';
    customPreview.innerHTML = '';
    customErr.textContent = '';
    customErr.hidden = true;
    startBtn.disabled = true;
  }

  function showCustom() {
    hideAll();
    clearCustom();
    customView.hidden = false;
    window.scrollTo(0, 0);
  }

  // れんしゅうが おわった：いれた かんじを すぐ けして、からの 入力らんに もどる
  function finishCustom() {
    if (synth) synth.cancel();
    endSet();
    clearCustom();
    showCustom();
  }

  customInput.addEventListener('input', renderInput);
  customInput.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    startCustom();
  });
  customClear.addEventListener('click', function () {
    clearCustom();
    customInput.focus();
  });
  startBtn.addEventListener('click', startCustom);

  function startCustom() {
    renderInput();
    if (!pending.length) return;
    unlockAudio();
    var chars = pending.slice();
    pending = [];
    customInput.value = '';
    customPreview.innerHTML = '';
    startBtn.disabled = true;
    customInput.blur();
    beginSet(chars, true, null, null);
  }

  // もくじに もどるとき・教材を とじるときも すぐ けす
  var homeBtn = document.querySelector('.home-btn');
  if (homeBtn) homeBtn.addEventListener('click', function () { if (set && set.custom) endSet(); clearCustom(); });
  window.addEventListener('pagehide', function () {
    clearWait();
    if (set && set.custom) { endSet(); showCustom(); }
    clearCustom();
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) clearCustom();
  });

  // れんしゅうの とちゅうは、新しい版への 切り替えで 再読み込みしない
  window.kyozaiBusy = function () {
    return !!set || isWaiting();
  };

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { stopDemo(); cancelDrawing(); }
  });

  // ---------- はじめ ----------
  setThick(thick);
  setOrder(order);
  applyStage();
  var firstTab = gradeTabs.filter(function (t) { return t.dataset.g === String(grade); })[0] || gradeTabs[0];
  selectGradeTab(firstTab);
})();
