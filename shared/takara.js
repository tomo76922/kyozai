// ごほうびの たからばこ（共通の 部品）
// つかいかた：Takara.open({ onClose: function () {...}, trial: false })
//   trial が true のときは きろくに のこさない（先生が ためしに あける とき）
// あつめた カードは ユーザーごとに 保存（kyozaiStore の 'takara-cards'。{ カードの id: まいすう }）
// 音は ページの 中で 作る。外部には なにも 送らない。
(function () {
  'use strict';

  var DATA = window.TAKARA_CARDS || { list: [], artSvg: function () { return ''; } };
  var CARDS = DATA.list;
  var KEY = 'takara-cards';
  var RATE = { 1: 60, 2: 28, 3: 10, 4: 2 };          // 出やすさ（%）
  var TYPE_COLOR = { 'たべもの': '#e07a3a', 'やま': '#5f9650', 'かわ': '#3b93c9', 'まち': '#9271c2', 'はな': '#de6c9c', 'どうぶつ': '#a8814f' };

  function store() { return window.kyozaiStore || window.localStorage; }
  function owned() {
    var d = null;
    try { d = JSON.parse(store().getItem(KEY) || 'null'); } catch (e) {}
    return d && typeof d === 'object' ? d : {};
  }
  function saveOwned(d) { try { store().setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- カードを えらぶ ----------
  // まず ★の かずを 出やすさで きめる（その ★の カードが ない ときは のぞいて 計算）。
  // おなじ ★の 中では、まだ もって いない カードを 2ばい 出やすく する
  function pick() {
    var have = owned();
    var byStar = {};
    CARDS.forEach(function (c) { (byStar[c.star] = byStar[c.star] || []).push(c); });
    var stars = Object.keys(byStar), sum = 0;
    stars.forEach(function (s) { sum += RATE[s] || 1; });
    var r = Math.random() * sum, star = stars[0];
    for (var i = 0; i < stars.length; i++) { r -= RATE[stars[i]] || 1; if (r < 0) { star = stars[i]; break; } }
    var list = byStar[star], ws = list.map(function (c) { return have[c.id] ? 1 : 2; }), tot = 0;
    ws.forEach(function (w) { tot += w; });
    r = Math.random() * tot;
    for (var j = 0; j < list.length; j++) { r -= ws[j]; if (r < 0) return list[j]; }
    return list[list.length - 1];
  }

  // ---------- カード（HTML）----------
  var PIN = '<svg class="tk-pin" viewBox="0 0 12 16" aria-hidden="true" focusable="false"><path d="M6 15.5 C2 10 0.5 7.6 0.5 5.6 A5.5 5.5 0 0 1 11.5 5.6 C11.5 7.6 10 10 6 15.5 Z" fill="#d9473b"/><circle cx="6" cy="5.6" r="2.1" fill="#ffffff"/></svg>';
  function stars(n) { var h = ''; for (var i = 0; i < 4; i++) h += '<span class="' + (i < n ? 'on' : 'off') + '">★</span>'; return h; }
  function cardHtml(card, w) {
    w = w || 300;
    return '<div class="tk-card r' + card.star + '" style="font-size:' + (w / 300 * 16).toFixed(2) + 'px;width:' + w + 'px">' +
      '<div class="tk-in">' +
      '<div class="tk-top"><span class="tk-name' + (card.name.length >= 8 ? ' is-long' : '') + '">' + esc(card.name) + '</span><span class="tk-stars" aria-label="ほし ' + card.star + '">' + stars(card.star) + '</span></div>' +
      '<div class="tk-art">' + DATA.artSvg(card) + '<span class="tk-sheen" aria-hidden="true"></span></div>' +
      '<div class="tk-tags"><span class="tk-type" style="background:' + (TYPE_COLOR[card.type] || '#8a8070') + '">' + esc(card.type) + '</span>' +
      '<span class="tk-area">' + PIN + esc(card.area) + '</span></div>' +
      '<p class="tk-desc">' + esc(card.desc) + '</p>' +
      '</div></div>';
  }
  // カードの うら
  function backHtml(w) {
    return '<div class="tk-cback" style="width:' + w + 'px;font-size:' + (w / 300 * 16).toFixed(2) + 'px">' +
      '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><radialGradient id="tkBk" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#fff6c9"/><stop offset="0.5" stop-color="#f3c74c"/><stop offset="1" stop-color="#b9821b"/></radialGradient></defs>' +
      '<circle cx="50" cy="50" r="34" fill="none" stroke="#f3d27a" stroke-width="2" opacity="0.8"/>' +
      '<path d="M50 20 L58 41 L80 42 L63 56 L69 78 L50 65 L31 78 L37 56 L20 42 L42 41 Z" fill="url(#tkBk)" stroke="#8f5f10" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<ellipse cx="44" cy="38" rx="5" ry="2.4" fill="#ffffff" opacity="0.7" transform="rotate(-30 44 38)"/></svg></div>';
  }

  // ---------- たからばこ（SVG）----------
  var BOX = '<svg class="tk-chest" viewBox="0 0 240 210" aria-hidden="true" focusable="false">' +
    '<defs>' +
    '<linearGradient id="tkWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4793a"/><stop offset="0.5" stop-color="#a35a24"/><stop offset="1" stop-color="#7a3f17"/></linearGradient>' +
    '<linearGradient id="tkWoodL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d88c48"/><stop offset="1" stop-color="#a0561f"/></linearGradient>' +
    '<linearGradient id="tkGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="0.35" stop-color="#f2c444"/><stop offset="0.7" stop-color="#c8901d"/><stop offset="1" stop-color="#fbe08a"/></linearGradient>' +
    '<radialGradient id="tkGem" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffd0e0"/><stop offset="0.4" stop-color="#ff4f7b"/><stop offset="1" stop-color="#a3123d"/></radialGradient>' +
    '<radialGradient id="tkIn" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#fff2b8"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>' +
    '<filter id="tkSh" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>' +
    '<clipPath id="tkLidC"><path d="M24 102 L24 72 C24 30 216 30 216 72 L216 102 Z"/></clipPath>' +
    '</defs>' +
    '<ellipse cx="120" cy="196" rx="96" ry="10" fill="#2a1608" opacity="0.4" filter="url(#tkSh)"/>' +
    // からだ
    '<rect x="28" y="98" width="184" height="92" rx="8" fill="url(#tkWood)" stroke="#5a2c0e" stroke-width="3"/>' +
    '<path d="M30 128 H210 M30 158 H210" stroke="#6e3614" stroke-width="2" opacity="0.6"/>' +
    '<path d="M36 112 C60 110 80 116 100 113 M140 143 C160 140 180 146 204 142 M40 172 C70 170 90 176 120 172" stroke="#d68f52" stroke-width="1.4" opacity="0.5" fill="none"/>' +
    '<rect x="50" y="98" width="16" height="92" fill="url(#tkGold)" stroke="#8a5a10" stroke-width="1.5"/>' +
    '<rect x="174" y="98" width="16" height="92" fill="url(#tkGold)" stroke="#8a5a10" stroke-width="1.5"/>' +
    '<rect x="26" y="180" width="188" height="12" rx="4" fill="url(#tkGold)" stroke="#8a5a10" stroke-width="1.5"/>' +
    '<g fill="#8a5a10"><circle cx="58" cy="110" r="2"/><circle cx="58" cy="170" r="2"/><circle cx="182" cy="110" r="2"/><circle cx="182" cy="170" r="2"/></g>' +
    // あいた ときの 中の 光
    '<ellipse class="tk-glow" cx="120" cy="100" rx="96" ry="26" fill="url(#tkIn)"/>' +
    // じょうまえ
    '<g class="tk-lock"><rect x="102" y="96" width="36" height="38" rx="8" fill="url(#tkGold)" stroke="#8a5a10" stroke-width="2"/>' +
    '<circle cx="120" cy="112" r="9" fill="url(#tkGem)" stroke="#7a0f2e" stroke-width="1.5"/>' +
    '<ellipse cx="116.5" cy="108.5" rx="3" ry="2" fill="#ffffff" opacity="0.85"/>' +
    '<path d="M118 124 h4 v6 h-4 Z" fill="#6b4210"/></g>' +
    // ふた
    '<g class="tk-lid">' +
    '<path d="M24 102 L24 72 C24 30 216 30 216 72 L216 102 Z" fill="url(#tkWoodL)" stroke="#5a2c0e" stroke-width="3" stroke-linejoin="round"/>' +
    '<g clip-path="url(#tkLidC)"><rect x="50" y="20" width="16" height="84" fill="url(#tkGold)" stroke="#8a5a10" stroke-width="1.5"/>' +
    '<rect x="174" y="20" width="16" height="84" fill="url(#tkGold)" stroke="#8a5a10" stroke-width="1.5"/>' +
    '<path d="M30 70 C40 46 80 38 120 38 C160 38 200 46 210 70" stroke="#e8a364" stroke-width="2" fill="none" opacity="0.6"/></g>' +
    '<rect x="20" y="92" width="200" height="12" rx="4" fill="url(#tkGold)" stroke="#8a5a10" stroke-width="1.5"/>' +
    '<ellipse cx="70" cy="56" rx="30" ry="9" fill="#ffffff" opacity="0.3" transform="rotate(-12 70 56)"/>' +
    '</g></svg>';

  // ---------- 音（ページの 中で 作る）----------
  var ac = null;
  function audio() {
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
    return ac;
  }
  function tone(f, t, dur, type, vol, f2) {
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + t;
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function knock(t) {   // 木の 箱が ガタッと なる 音
    var a = audio(); if (!a) return;
    var n = Math.floor(a.sampleRate * 0.08), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t0 = a.currentTime + t;
    s.buffer = buf; f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 3; g.gain.value = 0.5;
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t0);
    tone(180, t, 0.08, 'triangle', 0.12, 120);
  }
  var SND = {
    shake: function () { for (var i = 0; i < 6; i++) knock(i * 0.11); },
    open: function () { tone(330, 0, 0.25, 'triangle', 0.18, 990); tone(660, 0.08, 0.3, 'sine', 0.12, 1320); },
    card: function () { [1047, 1319, 1568, 2093].forEach(function (f, i) { tone(f, i * 0.07, 0.4, 'sine', 0.09); }); },
    rare: function (star) {
      var seq = star >= 4 ? [523, 659, 784, 1047, 1319, 1568, 2093] : [523, 659, 784, 1047];
      seq.forEach(function (f, i) { tone(f, 0.1 + i * 0.09, 0.35, 'triangle', 0.12); });
      var end = 0.1 + seq.length * 0.09;
      [1047, 1319, 1568].forEach(function (f) { tone(f, end, 0.9, 'sine', 0.08); });
      if (star >= 4) for (var k = 0; k < 8; k++) tone(2500 + Math.random() * 1500, end + 0.2 + k * 0.06, 0.25, 'sine', 0.04);
    }
  };

  // ---------- よみあげ ----------
  function speak(text) {
    var sy = window.speechSynthesis;
    if (!sy || !window.SpeechSynthesisUtterance) return;
    try {
      sy.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP'; u.rate = 0.95;
      var vs = sy.getVoices().filter(function (v) { return /^ja/i.test(v.lang); });
      var v = vs.filter(function (x) { return x.localService; })[0] || vs[0];
      if (v) u.voice = v;
      sy.speak(u);
    } catch (e) {}
  }
  function sayCard(card, n) {
    speak(card.name + '。' + card.desc.replace(/。$/, '') + '。' + (n <= 1 ? 'はじめて の カード だよ' : n + 'まいめ だよ'));
  }

  // ---------- たからばこを あける 画面 ----------
  var ov = null;
  function cardWidth() {
    var w = Math.min(window.innerWidth * 0.84, (window.innerHeight - 240) * 300 / 435, 540);
    return Math.max(220, Math.round(w));
  }

  function open(opts) {
    opts = opts || {};
    if (ov || !CARDS.length) { if (!CARDS.length && opts.onClose) opts.onClose(); return; }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var card = pick();
    var w = cardWidth();
    ov = document.createElement('div');
    ov.className = 'tk-ov is-wait r' + card.star + (reduce ? ' is-calm' : '');
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'たからばこ');
    ov.innerHTML =
      '<div class="tk-rays" aria-hidden="true"></div>' +
      '<div class="tk-flash" aria-hidden="true"></div>' +
      '<p class="tk-say" role="status">たからばこが でたよ！<br><b>タップして あけてね</b></p>' +
      '<button type="button" class="tk-box" aria-label="たからばこを あける">' + BOX + '</button>' +
      '<div class="tk-stage" aria-hidden="true"><div class="tk-flip">' +
      '<div class="tk-face tk-front">' + cardHtml(card, w) + '</div>' +
      '<div class="tk-face tk-back">' + backHtml(w) + '</div></div></div>' +
      '<p class="tk-rare" aria-hidden="true">' + (card.star >= 4 ? 'すごく レア！' : 'レア！') + '</p>' +
      '<div class="tk-foot"><p class="tk-count"></p>' +
      '<div class="tk-btns"><button type="button" class="tk-btn tk-again">もういちど きく</button>' +
      '<button type="button" class="tk-btn tk-close">やったね！</button></div></div>';
    document.body.appendChild(ov);
    var boxBtn = ov.querySelector('.tk-box');
    var stage = ov.querySelector('.tk-stage');
    var count = 0;
    var timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, reduce ? Math.min(ms, 300) : ms)); }
    setTimeout(function () { boxBtn.focus({ preventScroll: true }); }, 50);

    function start() {
      if (!ov.classList.contains('is-wait')) return;
      audio();
      if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (e) {}
      ov.classList.remove('is-wait');
      ov.classList.add('is-shake');
      ov.querySelector('.tk-say').innerHTML = '<b>なにが でるかな？</b>';
      SND.shake();
      later(function () {
        ov.classList.remove('is-shake');
        ov.classList.add('is-open');
        SND.open();
        // ほぞん（ためしの ときは のこさない）
        var have = owned();
        count = (have[card.id] || 0) + 1;
        if (!opts.trial) { have[card.id] = count; saveOwned(have); }
      }, 800);
      later(function () {
        ov.classList.add('is-card');
        stage.setAttribute('aria-hidden', 'false');
        SND.card();
        if (card.star >= 3) SND.rare(card.star);
      }, 1250);
      later(function () {
        ov.classList.add('is-done');
        ov.querySelector('.tk-say').innerHTML = '<b>' + esc(card.name) + '</b> が でたよ！';
        ov.querySelector('.tk-count').textContent = (count <= 1 ? 'はじめて！ ' : count + 'まいめ！ ') + (opts.trial ? '（ためし：きろくに のこりません）' : '');
        ov.querySelector('.tk-close').focus({ preventScroll: true });
        sayCard(card, count);
      }, 2700);
    }
    boxBtn.addEventListener('click', start);
    ov.addEventListener('click', function (e) {
      if (e.target.closest('.tk-again')) { sayCard(card, count); return; }
      if (e.target.closest('.tk-close')) { close(); return; }
      if (e.target.closest('.tk-stage') && ov.classList.contains('is-done')) { sayCard(card, count); return; }
      if (ov.classList.contains('is-wait') && !e.target.closest('.tk-box')) start();
    });
    function onKey(e) { if (e.key === 'Escape' && ov && ov.classList.contains('is-done')) close(); }
    document.addEventListener('keydown', onKey);
    function close() {
      timers.forEach(clearTimeout);
      document.removeEventListener('keydown', onKey);
      if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (e) {}
      if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
      ov = null;
      if (opts.onClose) opts.onClose(card);
    }
  }

  // ---------- カードずかん ----------
  // Takara.zukan()            … 画面の 上に ひらく（「とじる」で もどる）
  // Takara.zukan({ mount: el }) … el の 中に そのまま 出す（ずかんの ページ用）
  var TYPE_ORDER = ['たべもの', 'やま', 'かわ', 'まち', 'はな', 'どうぶつ'];
  var zk = null;
  function zukan(opts) {
    opts = opts || {};
    if (zk && !opts.mount) return;
    var have = owned();
    var total = CARDS.length, got = CARDS.filter(function (c) { return have[c.id]; }).length;
    var root = document.createElement('div');
    root.className = 'tz' + (opts.mount ? ' tz-page' : ' tz-ov');
    if (!opts.mount) { root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); }
    root.setAttribute('aria-label', 'カードずかん');
    root.innerHTML =
      '<div class="tz-head">' +
      '<h2 class="tz-title">カードずかん</h2>' +
      '<p class="tz-count"><b>' + got + '</b>しゅるい / ' + total + 'しゅるい</p>' +
      '<div class="tz-sort" role="group" aria-label="ならべかた">' +
      '<button type="button" class="tz-sb is-on" data-sort="no">ばんごう</button>' +
      '<button type="button" class="tz-sb" data-sort="type">タイプ</button>' +
      '<button type="button" class="tz-sb" data-sort="star">★の かず</button></div>' +
      (opts.mount ? '' : '<button type="button" class="tz-close">とじる</button>') +
      '</div>' +
      '<div class="tz-bar" aria-hidden="true"><span style="width:' + (total ? got / total * 100 : 0).toFixed(1) + '%"></span></div>' +
      '<div class="tz-grid"></div>' +
      '<div class="tz-big" hidden><div class="tz-bigin"></div></div>';
    (opts.mount || document.body).appendChild(root);
    if (!opts.mount) zk = root;
    var grid = root.querySelector('.tz-grid'), big = root.querySelector('.tz-big'), bigIn = root.querySelector('.tz-bigin');

    // マスを 作る（絵は すこしずつ 入れて 画面が かたまらないように する）
    var cells = {};
    CARDS.forEach(function (c) {
      var n = have[c.id] || 0, b = document.createElement('button');
      b.type = 'button';
      b.className = 'tz-cell r' + c.star + (n ? ' is-have' : ' is-none');
      b.setAttribute('data-id', c.id);
      b.setAttribute('aria-label', n ? c.name + '、ほし ' + c.star + '、' + n + 'まい' : 'ばんごう ' + c.no + '、まだ でて いない カード');
      b.innerHTML = '<span class="tz-art"></span>' +
        '<span class="tz-no">' + (c.no < 10 ? '0' : '') + c.no + '</span>' +
        (n ? '' : '<span class="tz-q" aria-hidden="true">？</span>') +
        '<span class="tz-name">' + (n ? esc(c.name) : '？？？') + '</span>' +
        '<span class="tz-st" aria-hidden="true">' + stars(c.star) + '</span>' +
        (n > 1 ? '<span class="tz-n">×' + n + '</span>' : '');
      cells[c.id] = b;
    });
    var queue = CARDS.slice(), alive = true;
    function fill() {
      if (!alive) return;
      var t0 = Date.now();
      while (queue.length && Date.now() - t0 < 24) {
        var c = queue.shift();
        cells[c.id].querySelector('.tz-art').innerHTML = DATA.artSvg(c, 'tz-svg', !have[c.id]);
      }
      if (queue.length) requestAnimationFrame(fill);
    }
    function order(kind) {
      var list = CARDS.slice(), head = null;
      if (kind === 'type') list.sort(function (a, b) { return (TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type)) || a.no - b.no; });
      if (kind === 'star') list.sort(function (a, b) { return (b.star - a.star) || a.no - b.no; });
      grid.innerHTML = '';
      list.forEach(function (c) {
        var key = kind === 'type' ? c.type : kind === 'star' ? c.star : null;
        if (key !== null && key !== head) {
          head = key;
          var h = document.createElement('h3');
          h.className = 'tz-group';
          if (kind === 'type') { h.innerHTML = '<span style="background:' + (TYPE_COLOR[key] || '#8a8070') + '">' + esc(key) + '</span>'; }
          else h.innerHTML = '<span class="tz-gst">' + stars(key) + '</span>';
          grid.appendChild(h);
        }
        grid.appendChild(cells[c.id]);
      });
    }
    order('no');
    requestAnimationFrame(fill);

    function bigWidth() {
      var w = Math.min(window.innerWidth * 0.86, (window.innerHeight - 200) * 300 / 435, 520);
      return Math.max(220, Math.round(w));
    }
    var cur = null;
    function sayHave(c) {
      var n = owned()[c.id] || 0;
      speak(c.name + '。' + c.desc.replace(/。$/, '') + '。' + n + 'まい もって いるよ');
    }
    function showBig(c) {
      var n = have[c.id] || 0;
      cur = c;
      if (n) {
        bigIn.innerHTML = '<div class="tz-bcard">' + cardHtml(c, bigWidth()) + '</div>' +
          '<p class="tz-bmsg"><b>' + n + 'まい</b> もって いるよ</p>' +
          '<div class="tk-btns"><button type="button" class="tk-btn tk-again tz-say">よみあげ</button><button type="button" class="tk-btn tz-back">もどる</button></div>';
        sayHave(c);
      } else {
        var w = Math.min(bigWidth(), 420);
        bigIn.innerHTML = '<div class="tz-bsil" style="width:' + w + 'px">' + DATA.artSvg(c, 'tz-svg', true) + '<span class="tz-q">？</span></div>' +
          '<p class="tz-bmsg">まだ でて いないよ。<br>たからばこで さがそう！</p>' +
          '<div class="tk-btns"><button type="button" class="tk-btn tz-back">もどる</button></div>';
        speak('まだ でて いないよ。たからばこで さがそう');
      }
      big.hidden = false;
      var bk = bigIn.querySelector('.tz-back'); if (bk) bk.focus({ preventScroll: true });
    }
    function hideBig() {
      big.hidden = true; bigIn.innerHTML = '';
      if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (e) {}
      if (cur && cells[cur.id]) cells[cur.id].focus({ preventScroll: true });
      cur = null;
    }
    root.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('.tz-close')) { close(); return; }
      var sb = t.closest('.tz-sb');
      if (sb) {
        root.querySelectorAll('.tz-sb').forEach(function (x) { x.classList.toggle('is-on', x === sb); });
        order(sb.getAttribute('data-sort'));
        return;
      }
      if (t.closest('.tz-say')) { if (cur) sayHave(cur); return; }
      if (t.closest('.tz-back')) { hideBig(); return; }
      if (!big.hidden) {
        if (t.closest('.tz-bcard')) { if (cur) sayHave(cur); return; }
        if (!t.closest('.tz-bigin')) hideBig();
        return;
      }
      var cell = t.closest('.tz-cell');
      if (cell) { audio(); showBig(CARDS.filter(function (c) { return c.id === cell.getAttribute('data-id'); })[0]); }
    });
    function onKey(e) {
      if (e.key !== 'Escape') return;
      if (!big.hidden) hideBig(); else if (!opts.mount) close();
    }
    document.addEventListener('keydown', onKey);
    if (!opts.mount) setTimeout(function () { var c = root.querySelector('.tz-close'); if (c) c.focus({ preventScroll: true }); }, 50);
    function close() {
      alive = false;
      document.removeEventListener('keydown', onKey);
      if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (e) {}
      if (root.parentNode) root.parentNode.removeChild(root);
      if (zk === root) zk = null;
      if (opts.onClose) opts.onClose();
    }
    return { close: close };
  }

  window.Takara = {
    KEY: KEY,
    cards: CARDS,
    open: open,
    isOpen: function () { return !!ov; },
    owned: owned,
    cardHtml: cardHtml,
    zukan: zukan,
    rate: RATE
  };
})();
