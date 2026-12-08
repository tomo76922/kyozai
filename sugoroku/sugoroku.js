// とちぎ たびすごろく
// ・サイコロを ふって、でんしゃで とちぎけんの 駅を たびしながら ゴールを めざす。お金は 使わない
// ・あそぶ 人は 1〜4人。名前は 入れず、色と どうぶつの コマで 区別する
// ・駅に とまると、その 地域の 名産品を 大きく 出して 読み上げ、スタンプが もらえる（勝ち負けには 関係ない）
// ・地図・駅・マスは map.js、絵は art.js、音は sound.js
// ・記録や せっていは この iPad の中（ブラウザの保存領域）にだけ 保存する
(function () {
  'use strict';

  var A = window.SugoArt, M = window.SugoMap, SND = window.SugoSound;
  var STORE_KEY = 'sugoroku-v1';
  var NUM = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく'];
  var RANK = ['', 'いちばん', 'にばん', 'さんばん', 'よんばん'];

  // ---------- 保存（せってい） ----------
  var pref = { sound: true, bgm: true, players: 2, start: 'utsunomiya', goal: 'nikko' };
  (function () {
    try {
      var d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (!d) return;
      if (typeof d.sound === 'boolean') pref.sound = d.sound;
      if (typeof d.bgm === 'boolean') pref.bgm = d.bgm;
      if (d.players >= 1 && d.players <= 4) pref.players = d.players | 0;
      if (M.STATIONS[d.start]) pref.start = d.start;
      if (M.STATIONS[d.goal] && d.goal !== pref.start) pref.goal = d.goal;
    } catch (e) {}
  })();
  function savePref() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(pref)); } catch (e) {}
  }
  SND.setSound(pref.sound);

  // ---------- べんりな もの ----------
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STOP = { stop: true };
  var G = null;   // いまの ゲーム
  function wait(ms) {
    var g = G;
    return new Promise(function (res, rej) {
      setTimeout(function () { if (G !== g) rej(STOP); else res(); }, ms);
    });
  }
  function live(g) { if (G !== g) throw STOP; }

  // ---------- よみあげ ----------
  var synth = window.speechSynthesis || null;
  var jaVoice = null, speechReady = false;
  function pickVoice() {
    if (!synth) return;
    var ja = (synth.getVoices() || []).filter(function (v) { return /^ja(-|_|$)/i.test(v.lang); });
    jaVoice = ja.filter(function (v) { return v.localService; })[0] || ja[0] || null;
  }
  if (synth) {
    pickVoice();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', pickVoice);
    else synth.onvoiceschanged = pickVoice;
  }
  function utter(text, vol) {
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    if (jaVoice) u.voice = jaVoice;
    u.rate = 0.9;
    u.pitch = 1.1;
    u.volume = vol;
    return u;
  }
  function unlockSpeech() {
    if (speechReady || !synth || !window.SpeechSynthesisUtterance) return;
    speechReady = true;
    try { synth.speak(utter(' ', 0)); } catch (e) {}
  }
  var sayId = 0;
  // 読み上げて、おわったら すすむ（読み上げが ない ときも、文の 長さに あわせて 待つ）
  function say(text) {
    var my = ++sayId;
    var g = G;
    return new Promise(function (res) {
      var done = false;
      function fin() {
        if (done) return;
        done = true;
        if (my === sayId) SND.duck(false);
        res();
      }
      var guess = 900 + text.replace(/\s/g, '').length * 210;
      if (!synth || !window.SpeechSynthesisUtterance) { setTimeout(fin, Math.min(guess, 2500)); return; }
      try {
        synth.cancel();
        var u = utter(text, 1);
        u.onend = fin;
        u.onerror = fin;
        SND.duck(true);
        synth.speak(u);
      } catch (e) { fin(); }
      setTimeout(fin, guess + 2500);   // おわりの しらせが 来ない ときの ため
    }).then(function () { live(g); });
  }
  function hush() {
    sayId++;
    SND.duck(false);
    try { if (synth) synth.cancel(); } catch (e) {}
  }

  // ---------- コマ・人 ----------
  function who(p) { return A.ANIMALS[p.animal]; }
  function whoText(p) { return who(p).color + 'の ' + who(p).name; }
  function token(p, cls) {
    var a = who(p);
    return '<span class="token ' + (cls || '') + '" style="--pc:' + a.fill + ';--pl:' + a.light + '">' + A.animal(p.animal) + '</span>';
  }

  // ---------- はじめの がめん ----------
  var startEl = $('start'), playEl = $('play');
  var whosEl = $('whos');
  function renderCourse() {
    var s = M.STATIONS[pref.start], g = M.STATIONS[pref.goal];
    $('startPic').innerHTML = A.item(s.items[0]);
    $('goalPic').innerHTML = A.item(g.items[0]);
    $('startName').textContent = s.kana;
    $('goalName').textContent = g.kana;
  }
  function renderWhos() {
    var h = '';
    for (var n = 1; n <= 4; n++) {
      var pics = '';
      for (var i = 0; i < n; i++) pics += token({ animal: i }, 'mini');
      h += '<button type="button" class="choice who" data-n="' + n + '" aria-pressed="' + (n === pref.players) + '">' +
        '<span class="who-pics">' + pics + '</span><span class="choice-name">' + n + 'にん</span></button>';
    }
    whosEl.innerHTML = h;
  }
  whosEl.addEventListener('click', function (e) {
    var b = e.target.closest('.who');
    if (!b) return;
    pref.players = Number(b.getAttribute('data-n'));
    savePref();
    renderWhos();
    SND.unlock();
    SND.fx('turn');
  });
  $('goBtn').addEventListener('click', function () {
    SND.unlock();
    unlockSpeech();
    startGame();
  });

  // ---------- 先生用の せってい（スタートと ゴール） ----------
  var setSec = document.createElement('section');
  setSec.className = 'md-set-sec';
  function renderSettings() {
    function group(kind, cur, other) {
      return '<div class="set-stations" data-kind="' + kind + '">' + M.ORDER.map(function (k) {
        var s = M.STATIONS[k];
        return '<button type="button" class="set-st" data-st="' + k + '" aria-pressed="' + (k === cur) + '"' + (k === other ? ' data-other="1"' : '') + '>' +
          '<span class="set-st-pic">' + A.item(s.items[0]) + '</span><span>' + esc(s.kana) + '</span></button>';
      }).join('') + '</div>';
    }
    setSec.innerHTML =
      '<h3 class="md-set-h">スタートの えき</h3>' +
      '<p class="md-set-note">えらぶと、スタートから ゴールまでの せんろと マスが かわります。</p>' +
      group('start', pref.start, pref.goal) +
      '<h3 class="md-set-h set-h2">ゴールの えき</h3>' +
      group('goal', pref.goal, pref.start) +
      '<div class="set-row"><button type="button" class="md-set-wait" id="setReset">はじめに もどす（うつのみや → にっこう）</button></div>';
  }
  setSec.mondaiRender = renderSettings;
  setSec.addEventListener('click', function (e) {
    if (e.target.closest('#setReset')) {
      pref.start = 'utsunomiya'; pref.goal = 'nikko';
    } else {
      var b = e.target.closest('.set-st');
      if (!b) return;
      var kind = b.parentNode.getAttribute('data-kind');
      var k = b.getAttribute('data-st');
      if (kind === 'start') {
        if (k === pref.goal) pref.goal = pref.start;   // 同じ 駅に したら 入れかえる
        pref.start = k;
      } else {
        if (k === pref.start) pref.start = pref.goal;
        pref.goal = k;
      }
    }
    savePref();
    renderSettings();
    renderCourse();
  });
  if (window.Mondai && Mondai.bindGear) {
    Mondai.bindGear($('gearBtn'), $('gearHint'), function () {}, function () {}, { section: setSec });
  }

  // ---------- おと・BGM ボタン ----------
  var SPK_ON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  var SPK_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  var NOTE = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>';
  var soundBtn = $('soundBtn'), bgmBtn = $('bgmBtn');
  function renderSoundBtns() {
    soundBtn.setAttribute('aria-pressed', String(pref.sound));
    soundBtn.setAttribute('aria-label', pref.sound ? 'こうかおん あり（おすと けす）' : 'こうかおん なし（おすと だす）');
    soundBtn.innerHTML = (pref.sound ? SPK_ON : SPK_OFF) + '<span>' + (pref.sound ? 'おと' : 'おと なし') + '</span>';
    bgmBtn.setAttribute('aria-pressed', String(pref.bgm));
    bgmBtn.setAttribute('aria-label', pref.bgm ? 'おんがく あり（おすと けす）' : 'おんがく なし（おすと だす）');
    bgmBtn.innerHTML = NOTE + '<span>' + (pref.bgm ? 'おんがく' : 'おんがく なし') + '</span>';
  }
  soundBtn.addEventListener('click', function () {
    pref.sound = !pref.sound;
    SND.setSound(pref.sound);
    savePref();
    renderSoundBtns();
    SND.unlock();
    SND.fx('turn');
  });
  bgmBtn.addEventListener('click', function () {
    pref.bgm = !pref.bgm;
    savePref();
    renderSoundBtns();
    SND.unlock();
    SND.bgm(pref.bgm && !!G);
  });

  // ---------- 地図を かく ----------
  var mapEl = $('map');
  var NS = 'http://www.w3.org/2000/svg';
  function smoothPath(pts) {
    // とじた なめらかな 線（Catmull-Rom）
    var n = pts.length, d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d + 'Z';
  }
  function curveD(cv) { return 'M' + cv.a.x + ' ' + cv.a.y + ' Q' + cv.c.x.toFixed(1) + ' ' + cv.c.y.toFixed(1) + ' ' + cv.b.x + ' ' + cv.b.y; }
  function kindIcon(kind) {
    var K = M.KINDS[kind];
    if (K.short) return '<text class="sq-t" y="1">' + K.short + '</text>';
    if (kind === 'again') return '<rect x="-8" y="-8" width="16" height="16" rx="4" fill="#fffdf7" stroke="#3d3a35" stroke-width="2.4"/><circle r="2.6" fill="#3d3a35"/>';
    if (kind === 'rest') return '<text class="sq-t sq-z" y="1">zz</text>';
    return '';
  }
  function drawMap(board) {
    var h = '';
    h += '<path class="pref" d="' + smoothPath(M.OUTLINE) + '"/>';
    M.DECOR.mountains.forEach(function (m) {
      var w = 46 * m.s, ht = 34 * m.s;
      h += '<path class="mt" d="M' + (m.x - w) + ' ' + (m.y + ht / 2) + ' L' + m.x + ' ' + (m.y - ht / 2) + ' L' + (m.x + w) + ' ' + (m.y + ht / 2) + 'Z"/>' +
        '<path class="mt-snow" d="M' + (m.x - w * 0.28) + ' ' + (m.y - ht * 0.1) + ' L' + m.x + ' ' + (m.y - ht / 2) + ' L' + (m.x + w * 0.28) + ' ' + (m.y - ht * 0.1) + 'Z"/>';
    });
    var lk = M.DECOR.lake;
    h += '<ellipse class="lake" cx="' + lk.x + '" cy="' + lk.y + '" rx="' + lk.rx + '" ry="' + lk.ry + '"/>';
    // つかわない 線路（うすく）
    var onRoute = {};
    board.lines.forEach(function (l) { onRoute[l.from + '|' + l.to] = onRoute[l.to + '|' + l.from] = true; });
    M.LINES.forEach(function (l) {
      if (onRoute[l[0] + '|' + l[1]]) return;
      h += '<path class="rail-off" d="' + curveD(M.curveOf(l[0], l[1])) + '"/>';
    });
    // つかう 線路
    board.lines.forEach(function (l) {
      var d = curveD(l.curve);
      h += '<path class="rail" d="' + d + '"/><path class="rail-tie" d="' + d + '"/>';
    });
    h += '<g id="hiLayer"></g>';
    // マス
    Object.keys(board.squares).forEach(function (id) {
      var s = board.squares[id];
      if (s.kind === 'station') return;
      h += '<g class="sq k-' + s.kind + '" data-id="' + esc(id) + '" transform="translate(' + s.x + ' ' + s.y + ')">' +
        '<circle r="17"/>' + kindIcon(s.kind) + '</g>';
    });
    // 駅
    M.ORDER.forEach(function (k) {
      var st = M.STATIONS[k];
      var used = !!board.used[k];
      var tag = k === board.start ? 'スタート' : k === board.goal ? 'ゴール' : '';
      var R = used ? 34 : 22;
      var lx = st.lx * (R + 10), ly = st.ly * (R + 26);
      var anchor = st.lx < 0 ? 'end' : st.lx > 0 ? 'start' : 'middle';
      if (st.lx === 0 && st.ly > 0) ly = R + 34;
      if (st.lx === 0 && st.ly < 0) ly = -R - 14;
      if (st.lx !== 0) ly = 10;
      var nameSvg = st.lines
        ? st.lines.map(function (t, i) { return '<tspan x="' + lx + '" dy="' + (i ? 32 : -6) + '">' + esc(t) + '</tspan>'; }).join('')
        : esc(st.kana);
      var tx = st.td === 'l' ? -R - 66 : 0, ty = st.td === 'l' ? 0 : -R - 26;
      h += '<g class="st' + (used ? ' is-used' : ' is-off') + (tag ? ' is-end' : '') + '" data-id="' + k + '" transform="translate(' + st.x + ' ' + st.y + ')">' +
        '<circle class="st-c" r="' + R + '"/>' +
        '<g transform="translate(' + (-R * 0.78) + ' ' + (-R * 0.78) + ') scale(' + (R * 1.56 / 100) + ')">' + A.itemBody(st.items[0]) + '</g>' +
        '<text class="st-name" x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '">' + nameSvg + '</text>' +
        (tag ? '<g class="st-tagg" transform="translate(' + tx + ' ' + ty + ')"><rect class="st-tag' + (k === board.goal ? ' is-goal' : '') + '" x="-58" y="-22" width="116" height="40" rx="20"/>' +
          '<text class="st-tag-t" y="8" text-anchor="middle">' + tag + '</text></g>' : '') +
        '</g>';
    });
    h += '<g id="pieces"></g>';
    mapEl.innerHTML = h;
  }

  // コマを 置く（同じ マスに いる ときは ずらす）
  var OFFS = [[[0, 0]], [[-16, 0], [16, 0]], [[-16, -10], [16, -10], [0, 14]], [[-16, -14], [16, -14], [-16, 14], [16, 14]]];
  function drawPieces() {
    var layer = $('pieces');
    if (!layer || !G) return;
    var bySq = {};
    G.players.forEach(function (p, i) { (bySq[p.pos] = bySq[p.pos] || []).push(i); });
    G.players.forEach(function (p, i) {
      var el = layer.querySelector('[data-p="' + i + '"]');
      if (!el) {
        el = document.createElementNS(NS, 'g');
        el.setAttribute('data-p', i);
        el.setAttribute('class', 'piece');
        var a = who(p);
        el.innerHTML = '<g class="piece-in"><circle class="piece-ring" r="34" fill="none" stroke="' + a.fill + '"/>' +
          '<circle r="27" fill="' + a.light + '" stroke="' + a.fill + '" stroke-width="6"/>' +
          '<g transform="translate(-24 -24) scale(0.48)">' + A.animalBody(p.animal) + '</g></g>';
        layer.appendChild(el);
      }
      var sq = G.board.squares[p.pos];
      var list = bySq[p.pos];
      var off = OFFS[Math.min(list.length, 4) - 1][Math.min(list.indexOf(i), 3)];
      el.style.transform = 'translate(' + (sq.x + off[0]) + 'px,' + (sq.y + off[1]) + 'px)';
      el.classList.toggle('is-turn', i === G.turn && !p.done);
    });
    // いまの 人を いちばん 上に
    var cur = layer.querySelector('[data-p="' + G.turn + '"]');
    if (cur && cur !== layer.lastChild) layer.appendChild(cur);
  }

  // 分かれ道の とき、それぞれの 道を 色で 目立たせる
  function highlightWays(ways) {
    var hl = $('hiLayer');
    if (!hl) return;
    if (!ways) { hl.innerHTML = ''; return; }
    var h = '';
    ways.forEach(function (w) {
      var id = w.first, n = 0;
      while (id && n < 8) {
        var s = G.board.squares[id];
        h += '<circle class="hi hi-' + w.side + '" cx="' + s.x + '" cy="' + s.y + '" r="' + (s.kind === 'station' ? 42 : 25) + '"/>';
        if (s.kind === 'station') break;
        id = s.next[0];
        n++;
      }
    });
    hl.innerHTML = h;
  }

  // ---------- 横の らん（人の 一覧） ----------
  var plistEl = $('plist'), turnEl = $('turnEl');
  function placeText(p) {
    if (p.done) return 'ゴール ' + p.rank + 'ばん';
    var sq = G.board.squares[p.pos];
    if (sq.station) return M.STATIONS[sq.station].kana;
    // つぎの 駅
    var id = p.pos, n = 0;
    while (id && G.board.squares[id].kind !== 'station' && n < 10) { id = G.board.squares[id].next[0]; n++; }
    return id ? M.STATIONS[id].kana + ' へ' : '';
  }
  function renderSide() {
    var p = G.players[G.turn];
    turnEl.innerHTML = G.over ? 'みんな ゴール！' : token(p, 'turn-token') + '<span class="turn-t"><span>' + esc(whoText(p)) + 'の</span><span>ばん</span></span>';
    turnEl.style.setProperty('--pl', who(p).light);
    turnEl.style.setProperty('--pc', who(p).fill);
    plistEl.innerHTML = G.players.map(function (q, i) {
      return '<li class="pl' + (i === G.turn && !G.over ? ' is-turn' : '') + (q.done ? ' is-done' : '') + '" style="--pc:' + who(q).fill + ';--pl:' + who(q).light + '">' +
        token(q) +
        '<span class="pl-main"><b class="pl-name">' + esc(whoText(q)) + '</b>' +
        '<span class="pl-where">' + esc(placeText(q)) + '</span></span>' +
        (q.rest ? '<span class="pl-tag">やすみ</span>' : '') +
        '<span class="pl-stamp" aria-label="スタンプ ' + q.stamps.length + 'こ"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>' + q.stamps.length + '</span>' +
        '</li>';
    }).join('');
  }

  // ---------- 大きな おしらせ ----------
  var msgLayer = $('msgLayer'), msgCard = $('msgCard');
  var msgSkip = null, msgShownAt = 0;
  msgLayer.addEventListener('click', function () {
    if (msgSkip && Date.now() - msgShownAt > 700) { var f = msgSkip; msgSkip = null; hush(); f(); }
  });
  // opts：{ pics: [html], sub, text, say, stamp, tone }
  function showMsg(opts) {
    var g = G;
    $('msgPics').innerHTML = (opts.pics || []).map(function (h) { return '<span class="msg-pic">' + h + '</span>'; }).join('');
    $('msgSub').innerHTML = opts.sub || '';
    $('msgSub').hidden = !opts.sub;
    $('msgText').innerHTML = opts.text;
    var st = $('msgStamp');
    st.hidden = !opts.stamp;
    if (opts.stamp) st.innerHTML = opts.stamp;
    msgCard.className = 'msg-card' + (opts.tone ? ' tone-' + opts.tone : '');
    msgLayer.hidden = false;
    msgShownAt = Date.now();
    return new Promise(function (res) {
      var ended = false;
      function end() {
        if (ended) return;
        ended = true;
        msgSkip = null;
        msgLayer.hidden = true;
        res();
      }
      msgSkip = end;
      var t0 = Date.now();
      say(opts.say || '').then(function () {
        var rest = Math.max(600, (opts.min || 2200) - (Date.now() - t0));
        setTimeout(end, rest);
      }, function () { end(); });
    }).then(function () { live(g); });
  }

  // ---------- サイコロ ----------
  var DOTS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
  function dieSvg(n) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="5" width="90" height="90" rx="20" fill="#fffdf7" stroke="#3d3a35" stroke-width="5"/>' +
      DOTS[n].map(function (d) { return '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="' + (n === 1 ? 13 : 9.5) + '" fill="' + (n === 1 ? '#d9443a' : '#3d3a35') + '"/>'; }).join('') + '</svg>';
  }
  var diceLayer = $('diceLayer'), diceBtn = $('diceBtn'), diceBox = $('diceBox'), diceText = $('diceText');
  var diceWaiter = null;
  diceBtn.addEventListener('click', function () {
    if (!diceWaiter) return;
    var f = diceWaiter; diceWaiter = null;
    SND.unlock(); unlockSpeech();
    f();
  });
  async function rollDice(p) {
    var g = G;
    var a = who(p);
    $('diceWho').innerHTML = token(p, 'dice-token') + '<span>' + esc(whoText(p)) + 'の ばん</span>';
    diceBtn.style.setProperty('--pc', a.fill);
    diceBtn.style.setProperty('--pl', a.light);
    diceBox.innerHTML = dieSvg(5);
    diceBox.className = 'dice-box';
    diceText.textContent = 'タップして サイコロを ふろう';
    diceBtn.classList.remove('is-rolled');
    diceLayer.hidden = false;
    await new Promise(function (res) { diceWaiter = res; });
    live(g);
    hush();
    diceText.textContent = 'コロコロ…';
    diceBox.classList.add('is-rolling');
    SND.fx('dice');
    var n = 1 + Math.floor(Math.random() * 6);
    for (var i = 0; i < 9; i++) {
      var r = 1 + Math.floor(Math.random() * 6);
      if (i === 8) r = n;
      diceBox.innerHTML = dieSvg(r);
      await wait(70 + i * 12);
    }
    diceBox.classList.remove('is-rolling');
    diceBox.innerHTML = dieSvg(n);
    diceBtn.classList.add('is-rolled');
    diceText.innerHTML = '<b class="dice-num">' + n + '</b>';
    SND.fx('roll');
    await say(NUM[n]);
    await wait(500);
    diceLayer.hidden = true;
    return n;
  }

  // ---------- 分かれ道 ----------
  var choiceLayer = $('choiceLayer'), wayL = $('wayL'), wayR = $('wayR');
  var wayWaiter = null;
  [wayL, wayR].forEach(function (b) {
    b.addEventListener('click', function () {
      if (!wayWaiter) return;
      var f = wayWaiter; wayWaiter = null;
      f(b === wayL ? 0 : 1);
    });
  });
  function nextStationOf(id) {
    var n = 0;
    while (id && G.board.squares[id].kind !== 'station' && n < 12) { id = G.board.squares[id].next[0]; n++; }
    return id;
  }
  // 画面の 左に ある 道を「ひだり」、右に ある 道を「みぎ」に する
  function waysOf(sq) {
    var ws = sq.next.map(function (id) {
      var f = G.board.squares[id];
      return { first: id, dx: f.x - sq.x, station: nextStationOf(id) };
    });
    ws.sort(function (a, b) { return a.dx - b.dx; });
    ws[0].side = 'l'; ws[1].side = 'r';
    return ws;
  }
  function wayHtml(w, arrow) {
    var st = M.STATIONS[w.station];
    var arr = arrow === 'l'
      ? '<svg class="way-arrow" viewBox="0 0 60 40" aria-hidden="true"><path d="M56 20H12M24 8 10 20l14 12" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg class="way-arrow" viewBox="0 0 60 40" aria-hidden="true"><path d="M4 20h44M36 8l14 12-14 12" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return arr + '<span class="way-side">' + (arrow === 'l' ? 'ひだり' : 'みぎ') + '</span>' +
      '<span class="way-pic">' + A.item(st.items[0]) + '</span>' +
      '<span class="way-st">' + esc(st.kana) + ' の ほう</span>';
  }
  async function chooseWay(p, sq) {
    var g = G;
    var ws = waysOf(sq);
    wayL.innerHTML = wayHtml(ws[0], 'l');
    wayR.innerHTML = wayHtml(ws[1], 'r');
    highlightWays(ws);
    choiceLayer.hidden = false;
    SND.fx('choose');
    var sayP = say('わかれみち だよ。ひだりは ' + M.STATIONS[ws[0].station].kana + '、みぎは ' + M.STATIONS[ws[1].station].kana + '。どっちに いく？').catch(function () {});
    var pickI = await new Promise(function (res) { wayWaiter = res; });
    live(g);
    hush();
    void sayP;
    choiceLayer.hidden = true;
    highlightWays(null);
    SND.fx('turn');
    return ws[pickI].first;
  }

  // ---------- うごく ----------
  function stepDelay() { return reduced ? 260 : 430; }
  async function moveForward(p, n) {
    var g = G;
    for (var i = 0; i < n; i++) {
      var sq = G.board.squares[p.pos];
      if (p.pos === G.board.goal) break;
      var nx = sq.next[0];
      if (sq.next.length > 1) nx = await chooseWay(p, sq);
      live(g);
      p.pos = nx;
      p.trail.push(nx);
      drawPieces();
      SND.fx('step', p.trail.length);
      await wait(stepDelay());
      if (p.pos === G.board.goal) break;
    }
  }
  async function moveBack(p, n) {
    var g = G;
    for (var i = 0; i < n; i++) {
      if (p.trail.length <= 1) break;
      p.trail.pop();
      p.pos = p.trail[p.trail.length - 1];
      drawPieces();
      SND.fx('step', 12 - p.trail.length % 8);
      await wait(stepDelay());
      live(g);
    }
  }

  // 駅に とまった：名産品を 見せて、スタンプを もらう
  async function atStation(p, stId) {
    var st = M.STATIONS[stId];
    var names = st.items.map(function (k) { return A.ITEMS[k].name; });
    var isNew = p.stamps.indexOf(stId) < 0;
    if (isNew) p.stamps.push(stId);
    renderSide();
    SND.fx('station');
    var opts = {
      pics: st.items.map(function (k) { return A.item(k); }),
      sub: '<ruby>' + esc(st.kanji) + '<rt>' + esc(st.kana) + '</rt></ruby>',
      text: esc(st.kana) + 'の めいさんは<br><b>' + esc(names.join('・')) + '</b> だよ',
      say: st.kana + 'の めいさんは ' + names.join(' と ') + ' だよ',
      tone: 'station',
      min: 2600
    };
    if (isNew) {
      opts.stamp = '<span class="stamp-mini" style="--pc:' + who(p).fill + '">' + A.item(st.items[0]) + '</span>スタンプ ゲット！';
      setTimeout(function () { SND.fx('stamp'); }, 900);
    }
    await showMsg(opts);
  }

  // マスの しじ
  async function doSquare(p) {
    var sq = G.board.squares[p.pos];
    if (sq.kind === 'station') { await atStation(p, sq.station); return null; }
    var K = M.KINDS[sq.kind];
    if (sq.kind === 'normal') return null;
    var icon = sq.kind === 'again' ? dieSvg(6)
      : sq.kind === 'rest' ? '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M22 70 C10 40 40 14 66 22 C48 30 42 56 60 74 C48 82 30 82 22 70Z" fill="#f2c230" stroke="#3d3a35" stroke-width="4" stroke-linejoin="round"/><text x="62" y="46" font-size="26" font-weight="700" fill="#3d3a35">z</text><text x="78" y="28" font-size="20" font-weight="700" fill="#3d3a35">z</text></svg>'
      : '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="' + (K.move > 0 ? '#cfe6c4' : '#f6d2cc') + '" stroke="#3d3a35" stroke-width="5"/><text x="50" y="66" text-anchor="middle" font-size="46" font-weight="800" fill="#3d3a35">' + K.short + '</text></svg>';
    SND.fx(sq.kind === 'again' ? 'again' : sq.kind === 'rest' ? 'rest' : K.move > 0 ? 'up' : 'down');
    await showMsg({ pics: [icon], text: '<b>' + esc(K.label) + '</b>', say: K.say, tone: sq.kind.replace(/\d/, ''), min: 2000 });
    if (K.move > 0) {
      await moveForward(p, K.move);
      if (p.pos === G.board.goal) return 'goal';
      var s2 = G.board.squares[p.pos];
      if (s2.kind === 'station') await atStation(p, s2.station);   // すすんだ 先が 駅なら 名産品（マスの しじは つづけない）
      return null;
    }
    if (K.move < 0) {
      await moveBack(p, -K.move);
      var s3 = G.board.squares[p.pos];
      if (s3.kind === 'station' && p.pos !== G.board.start) await atStation(p, s3.station);
      return null;
    }
    if (sq.kind === 'again') return 'again';
    if (sq.kind === 'rest') { p.rest = true; renderSide(); return null; }
    return null;
  }

  async function reachGoal(p) {
    var st = M.STATIONS[G.board.goal];
    await atStation(p, G.board.goal);
    p.done = true;
    p.rank = ++G.finished;
    renderSide();
    drawPieces();
    SND.fx('goal');
    sparkle();
    var single = G.players.length === 1;
    await showMsg({
      pics: [A.animal(p.animal)],
      sub: esc(st.kana),
      text: '<b>ゴール！</b>' + (single ? '' : '<br>' + RANK[p.rank]),
      say: single ? 'ゴール！ ' + st.kana + 'に ついたよ' : whoText(p) + 'さん、ゴール！ ' + RANK[p.rank] + ' だよ',
      tone: 'goal',
      min: 3000
    });
  }

  // ---------- ゲームの すすみかた ----------
  async function turnLoop() {
    var g = G;
    while (true) {
      live(g);
      var p = G.players[G.turn];
      renderSide();
      drawPieces();
      if (p.rest) {
        p.rest = false;
        SND.fx('rest');
        await showMsg({ pics: [A.animal(p.animal)], text: esc(whoText(p)) + 'は<br><b>おやすみ</b>', say: whoText(p) + 'さんは おやすみ', tone: 'rest', min: 1800 });
      } else {
        var again = true;
        while (again) {
          again = false;
          SND.fx('turn');
          say(whoText(p) + 'さんの ばん だよ').catch(function () {});
          await wait(G.players.length > 1 ? 900 : 300);
          var n = await rollDice(p);
          await moveForward(p, n);
          var res = null;
          if (p.pos === G.board.goal) res = 'goal';
          else res = await doSquare(p);
          if (res === 'goal' || p.pos === G.board.goal) { await reachGoal(p); break; }
          if (res === 'again') again = true;
          renderSide();
        }
      }
      live(g);
      if (G.players.every(function (q) { return q.done; })) { finish(); return; }
      // つぎの 人（ゴールした 人は とばす）
      do { G.turn = (G.turn + 1) % G.players.length; } while (G.players[G.turn].done);
    }
  }

  function startGame() {
    var board = M.build(pref.start, pref.goal);
    var players = [];
    for (var i = 0; i < pref.players; i++) {
      players.push({ animal: i, pos: board.start, trail: [board.start], rest: false, done: false, rank: 0, stamps: [] });
    }
    G = { board: board, players: players, turn: 0, finished: 0, over: false };
    drawMap(board);
    startEl.hidden = true;
    playEl.hidden = false;
    $('gearBtn').hidden = true;
    $('stampBtn').hidden = false;
    document.body.classList.add('is-playing');
    SND.bgm(pref.bgm);
    renderSide();
    drawPieces();
    turnLoop().catch(function (e) { if (e !== STOP) console.error(e); });
  }
  function stopGame() {
    G = null;
    hush();
    diceWaiter = null; wayWaiter = null; msgSkip = null;
    ['diceLayer', 'choiceLayer', 'msgLayer', 'bookLayer', 'resultLayer', 'quitLayer'].forEach(function (id) { $(id).hidden = true; });
    SND.bgm(false);
  }
  function toStart() {
    stopGame();
    playEl.hidden = true;
    startEl.hidden = false;
    $('gearBtn').hidden = false;
    $('stampBtn').hidden = true;
    document.body.classList.remove('is-playing');
    renderCourse();
    renderWhos();
  }
  // ゲームの 途中は、新しい 版への 自動の 再読み込みを しない（pwa.js が 見る）
  window.kyozaiBusy = function () { return !!G && !G.over; };

  // ---------- おわり ----------
  function stampRow(p) {
    return p.stamps.map(function (k) {   // もらった じゅん（たびの じゅん）
      var st = M.STATIONS[k];
      return '<span class="stamp" style="--pc:' + who(p).fill + '" title="' + esc(st.kana) + '">' + A.item(st.items[0]) + '<span class="stamp-name">' + esc(st.kana) + '</span></span>';
    }).join('') || '<span class="stamp-none">スタンプは まだ ないよ</span>';
  }
  function finish() {
    G.over = true;
    renderSide();
    var list = G.players.slice().sort(function (a, b) { return a.rank - b.rank; });
    $('resultTitle').textContent = G.players.length === 1 ? 'ゴール！' : 'みんな ゴール！';
    $('resultList').innerHTML = list.map(function (p) {
      return '<li class="res" style="--pc:' + who(p).fill + ';--pl:' + who(p).light + '">' +
        '<div class="res-head">' + (G.players.length > 1 ? '<span class="res-rank">' + p.rank + '<small>ばん</small></span>' : '') +
        token(p) + '<b class="res-name">' + esc(whoText(p)) + '</b>' +
        '<span class="res-count">スタンプ <b>' + p.stamps.length + '</b>こ</span></div>' +
        '<div class="res-stamps">' + stampRow(p) + '</div></li>';
    }).join('');
    $('resultLayer').hidden = false;
    SND.fx('goal');
    sparkle();
    var first = list[0];
    say(G.players.length === 1
      ? 'おつかれさま。スタンプを ' + first.stamps.length + 'こ あつめたよ'
      : 'みんな ゴール！ いちばんは ' + whoText(first) + 'さん。あつめた スタンプを みてみよう').catch(function () {});
  }
  $('againBtn').addEventListener('click', function () { stopGame(); SND.unlock(); unlockSpeech(); startGame(); });
  $('toStartBtn').addEventListener('click', toStart);

  // ---------- スタンプちょう ----------
  var bookLayer = $('bookLayer'), bookTabs = $('bookTabs'), bookGrid = $('bookGrid');
  var bookWho = 0;
  function renderBook() {
    bookTabs.innerHTML = G.players.map(function (p, i) {
      return '<button type="button" class="book-tab" role="tab" data-i="' + i + '" aria-selected="' + (i === bookWho) + '" style="--pc:' + who(p).fill + ';--pl:' + who(p).light + '">' +
        token(p) + '<span>' + esc(whoText(p)) + '</span><b>' + p.stamps.length + '</b></button>';
    }).join('');
    bookTabs.hidden = G.players.length < 2;
    var p = G.players[bookWho];
    bookGrid.innerHTML = M.ORDER.filter(function (k) { return G.board.used[k]; }).map(function (k) {
      var st = M.STATIONS[k];
      var got = p.stamps.indexOf(k) >= 0;
      return '<div class="bk' + (got ? ' is-got' : '') + '" style="--pc:' + who(p).fill + '">' +
        '<span class="bk-circle">' + (got ? A.item(st.items[0]) : '<span class="bk-q">？</span>') + '</span>' +
        '<span class="bk-name">' + esc(st.kana) + '</span>' +
        '<span class="bk-item">' + (got ? esc(A.ITEMS[st.items[0]].name) : '&nbsp;') + '</span></div>';
    }).join('');
  }
  $('stampBtn').addEventListener('click', function () {
    if (!G) return;
    bookWho = G.over ? 0 : G.turn;
    renderBook();
    bookLayer.hidden = false;
  });
  bookTabs.addEventListener('click', function (e) {
    var b = e.target.closest('.book-tab');
    if (!b) return;
    bookWho = Number(b.getAttribute('data-i'));
    renderBook();
  });
  $('bookClose').addEventListener('click', function () { bookLayer.hidden = true; });

  // ---------- やめる ----------
  $('homeBtn').addEventListener('click', function (e) {
    if (!G || G.over) return;
    e.preventDefault();
    $('quitLayer').hidden = false;
  });
  $('resumeBtn').addEventListener('click', function () { $('quitLayer').hidden = true; });
  $('quitStartBtn').addEventListener('click', toStart);
  $('quitHomeBtn').addEventListener('click', function () { stopGame(); });

  // ---------- キラキラ ----------
  var fxEl = $('fx');
  function sparkle() {
    if (reduced) return;
    var cols = ['#e3b43f', '#e0716a', '#5f8fc4', '#6fa55f'];
    for (var i = 0; i < 26; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      var ang = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260;
      s.style.left = '50%'; s.style.top = '45%';
      s.style.setProperty('--dx', Math.cos(ang) * d + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * d + 'px');
      s.innerHTML = '<svg viewBox="0 0 20 20"><path d="M10 0l2.6 7.4L20 10l-7.4 2.6L10 20l-2.6-7.4L0 10l7.4-2.6z" fill="' + cols[i % 4] + '"/></svg>';
      fxEl.appendChild(s);
      setTimeout(function (el) { el.remove(); }.bind(null, s), 1000);
    }
  }

  // ほかの 画面に 切りかえたら BGM を とめる
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') SND.bgm(false);
    else if (G && pref.bgm) SND.bgm(true);
  });

  // マスの いみ（横の らんに 出す）
  (function () {
    var rows = [['fwd2', 'すすむ'], ['back1', 'もどる'], ['again', 'もういっかい サイコロ'], ['rest', '1かい やすみ']];
    $('legend').innerHTML = '<p class="legend-h">マスの いみ</p>' + rows.map(function (r) {
      return '<span class="lg"><svg viewBox="-20 -20 40 40" aria-hidden="true"><g class="sq k-' + r[0] + '"><circle r="17"/>' +
        (r[0] === 'fwd2' ? '<text class="sq-t" y="1">+2</text>' : r[0] === 'back1' ? '<text class="sq-t" y="1">-1</text>' : kindIcon(r[0])) +
        '</g></svg>' + r[1] + '</span>';
    }).join('') +
      '<span class="lg"><svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="17" fill="#fffdf7" stroke="#3d3a35" stroke-width="3"/><circle r="5" fill="#c9a96b"/></svg>えき（スタンプ）</span>';
  })();

  renderCourse();
  renderWhos();
  renderSoundBtns();

  // テスト用（画面の 確認に つかう）
  window.__sugo = { get: function () { return G; }, draw: function () { drawPieces(); renderSide(); } };
})();
