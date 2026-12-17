(function () {
  'use strict';

  // ---------- カードの もじ ----------
  // 五十音表（null は空きマス）。わ行は「わ・を・ん」を うえから つめて ならべる
  // r は行の色の番号（style.css の --r0〜--r11）
  var SEION = [
    ['あ', 'い', 'う', 'え', 'お'],
    ['か', 'き', 'く', 'け', 'こ'],
    ['さ', 'し', 'す', 'せ', 'そ'],
    ['た', 'ち', 'つ', 'て', 'と'],
    ['な', 'に', 'ぬ', 'ね', 'の'],
    ['は', 'ひ', 'ふ', 'へ', 'ほ'],
    ['ま', 'み', 'む', 'め', 'も'],
    ['や', null, 'ゆ', null, 'よ'],
    ['ら', 'り', 'る', 'れ', 'ろ'],
    ['わ', 'を', 'ん', null, null]
  ];

  // 濁音・半濁音（色は元の行と同じ。ぱ行だけは ば行と並ぶので別の色）
  var DAKUON = [
    ['が', 'ぎ', 'ぐ', 'げ', 'ご'],
    ['ざ', 'じ', 'ず', 'ぜ', 'ぞ'],
    ['だ', 'ぢ', 'づ', 'で', 'ど'],
    ['ば', 'び', 'ぶ', 'べ', 'ぼ'],
    ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ']
  ];
  var DAKUON_COLORS = [1, 2, 3, 5, 11];

  // ちいさい もじ・のばす ぼう・きごう・スペース
  var SPACE = '\u3000';   // メッセージの なかの スペース（ぜんかく）
  var KIGOU = [
    ['ゃ', 'ゅ', 'ょ', 'っ', 'ー'],
    ['ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ'],
    ['、', '。', '？', '！', SPACE]
  ];
  var KIGOU_COLORS = [7, 0, 9];

  // 1もじ だけ よむと わかりにくい もじの よみかた
  var SPEAK_AS = {
    'を': 'お',
    'ゃ': 'ちいさい や', 'ゅ': 'ちいさい ゆ', 'ょ': 'ちいさい よ', 'っ': 'ちいさい つ',
    'ぁ': 'ちいさい あ', 'ぃ': 'ちいさい い', 'ぅ': 'ちいさい う', 'ぇ': 'ちいさい え', 'ぉ': 'ちいさい お',
    'ー': 'のばす', '、': 'てん', '。': 'まる', '？': 'はてな', '！': 'びっくり'
  };
  SPEAK_AS[SPACE] = 'スペース';
  // カードに だす なまえ（ふつうは その もじ）
  var LABEL_AS = {};
  LABEL_AS[SPACE] = 'スペース';

  // よく つかう ことば（はじめの もの）
  var DEFAULT_WORDS = ['おはよう', 'ありがとう', 'トイレ', 'いたい', 'のどが\u3000かわいた', 'つかれた', 'たのしい', 'もういちど', 'おわり'];
  var WORDS_MAX = 40;
  var WORD_LEN = 20;
  var MSG_MAX = 200;      // メッセージの もじの かず の うえ
  var CLEAR_HOLD_MS = 800;
  var GEAR_HOLD_MS = 1000;
  var SEP = /^[\u3000 、。？！,.?!]$/;   // ことばの くぎり

  var $ = function (id) { return document.getElementById(id); };
  var main = document.querySelector('main');
  var notice = $('notice');
  var speedBtn = $('speedBtn');
  var msgBox = $('msgBox');
  var msgText = $('msgText');
  var msgEmpty = $('msgEmpty');
  var readBtn = $('readBtn');
  var backBtn = $('backBtn');
  var clearBtn = $('clearBtn');
  var clearHint = $('clearHint');
  var bigBtn = $('bigBtn');
  var bigView = $('bigView');
  var bigText = $('bigText');

  // ---------- ほぞん（ユーザーごと） ----------
  var store = (window.KUser && KUser.store) || window.kyozaiStore || null;
  function load(k) {
    try { return store ? store.getItem(k) : localStorage.getItem(k); } catch (e) { return null; }
  }
  function save(k, v) {
    try { if (store) store.setItem(k, v); else localStorage.setItem(k, v); } catch (e) {}
  }
  // これまで iPad ぜんたいで おぼえていた「ゆっくり」「タブ」（まえの 名前）。
  // 1人目は ユーザーの しくみが ひきついで 読む（ほかの 人は はじめから）
  function legacy(k) { return load(k); }

  var slow = false;
  var savedSlow = load('hiragana-slow');
  if (savedSlow === null) savedSlow = legacy('slow');
  slow = savedSlow === '1';
  speedBtn.setAttribute('aria-pressed', String(slow));

  // ---------- よみあげ ----------
  var synth = window.speechSynthesis;
  var jaVoice = null;

  function pickVoice() {
    if (!synth) return;
    var voices = synth.getVoices() || [];
    var ja = voices.filter(function (v) {
      return /^ja(-|_|$)/i.test(v.lang);
    });
    // 端末内の音声（オフラインで使える）を優先
    jaVoice = ja.filter(function (v) { return v.localService; })[0] || ja[0] || null;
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

  function makeUtter(text) {
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    if (jaVoice) u.voice = jaVoice;
    u.rate = slow ? 0.6 : 0.9;
    u.pitch = 1;
    u.volume = 1;
    return u;
  }

  function speak(text) {
    stopReading();
    if (!synth || !text) return;
    synth.cancel();
    synth.speak(makeUtter(text));
  }

  // ---------- メッセージ ----------
  // 1もじずつ はいれつに もつ（ページを とじると きえる。ほぞん しない）
  var msg = [];

  function chars(s) { return Array.from ? Array.from(s) : s.split(''); }

  function renderMsg() {
    var frag = document.createDocumentFragment();
    msg.forEach(function (ch, i) {
      var s = document.createElement('span');
      s.className = 'mch' + (ch === SPACE ? ' mch-sp' : '');
      s.setAttribute('data-ku-fs', '');   // もじの おおきさの せっていで 大きさを かえない（ここは じぶんで あわせる）
      s.dataset.i = i;
      s.textContent = ch;
      frag.appendChild(s);
    });
    var caret = document.createElement('span');
    caret.className = 'caret';
    caret.setAttribute('aria-hidden', 'true');
    caret.setAttribute('data-ku-fs', '');
    frag.appendChild(caret);
    msgText.replaceChildren(frag);
    msgText.setAttribute('aria-label', msg.length ? msg.join('') : 'メッセージは からです');

    var empty = msg.length === 0;
    msgEmpty.hidden = !empty;
    [readBtn, backBtn, clearBtn, bigBtn].forEach(function (b) { b.disabled = empty; });
    fitMsg();
  }

  // ながく なったら もじを すこしずつ ちいさく して、ぜんぶ みえるように する
  var MSG_FS = [1, 0.86, 0.74, 0.64, 0.56, 0.5];
  function fitMsg() {
    var k = 0;
    msgBox.style.setProperty('--fit', MSG_FS[0]);
    while (k < MSG_FS.length - 1 && msgBox.scrollHeight > msgBox.clientHeight + 1) {
      k++;
      msgBox.style.setProperty('--fit', MSG_FS[k]);
    }
    msgBox.scrollTop = msgBox.scrollHeight;
  }

  function addChars(list) {
    var room = MSG_MAX - msg.length;
    if (room <= 0) return false;
    msg = msg.concat(list.slice(0, room));
    renderMsg();
    return true;
  }

  function addWord(word) {
    var list = chars(word);
    // まえに もじが あれば、ことばの あいだを あける
    if (msg.length && !SEP.test(msg[msg.length - 1])) list.unshift(SPACE);
    return addChars(list);
  }

  backBtn.addEventListener('click', function () {
    stopReading();
    if (synth) synth.cancel();
    if (!msg.length) return;
    msg.pop();
    renderMsg();
  });

  function clearAll() {
    stopReading();
    if (synth) synth.cancel();
    msg = [];
    renderMsg();
  }

  // ---------- まとめて よみあげる ----------
  // よんでいる ところを めだたせる。iPad が「いま どこ」を おしえて くれる ときは それに あわせ、
  // おしえて くれない ときは はやさから みつもる
  var R = null;   // { u, offs, base, baseAt, upto, timer }

  function readOut() {
    stopReading();
    if (!synth || !msg.length) return;
    // スペースは「、」に して、ことばの あいだで すこし まを とる（もじの いちは かわらない）
    var text = msg.map(function (ch) { return ch === SPACE ? '、' : ch; }).join('');
    if (!/[^\s、。？！]/.test(text)) return;
    // もじれつの いち → なんもじめ
    var offs = [];
    msg.forEach(function (ch, i) { for (var j = 0; j < ch.length; j++) offs.push(i); });

    var u = makeUtter(text);
    var r = { u: u, offs: offs, base: 0, baseAt: 0, upto: -1, timer: 0, rate: 1 };
    R = r;
    u.onstart = function () { if (R === r) { r.base = 0; r.baseAt = Date.now(); } };
    u.onboundary = function (e) {
      if (R !== r || typeof e.charIndex !== 'number') return;
      var start = offs[e.charIndex] !== undefined ? offs[e.charIndex] : msg.length - 1;
      r.base = start;
      r.baseAt = Date.now();
      // ことばの ながさが わかる ときは、その ことばを まるごと めだたせる
      r.upto = e.charLength > 0 && offs[e.charIndex + e.charLength - 1] !== undefined ? offs[e.charIndex + e.charLength - 1] : -1;
      r.gotBoundary = true;
      mark(start, r.upto >= start ? r.upto : start);
    };
    u.onend = u.onerror = function () { if (R === r) stopReading(); };

    synth.cancel();
    synth.speak(u);
    // ユーザーの「よみあげの はやさ」も かかった あとの はやさ
    r.rate = u.rate || 1;
    r.baseAt = Date.now() + 150;
    r.startAt = Date.now();
    readBtn.classList.add('is-reading');
    msgBox.classList.add('is-reading');
    mark(0, 0);
    r.timer = setInterval(function () { tick(r); }, 60);
  }

  // 1もじ あたりの じかん（ミリびょう）。ちいさい もじ・きごうは みじかく
  function charMs(ch, rate) {
    var base = 165 / Math.max(0.2, rate);
    if (ch === SPACE || /[、。？！]/.test(ch)) return base * 1.6;
    if (/[ゃゅょぁぃぅぇぉャュョァィゥェォ]/.test(ch)) return base * 0.4;
    return base;
  }

  function tick(r) {
    if (R !== r) return;
    // 「おわった」の しらせが こない ときも、よみおわったら もとに もどす
    if (synth.speaking === false && Date.now() - r.startAt > 1500) { stopReading(); return; }
    if (r.upto >= 0) return;   // ことばごとに おしえて もらって いる とき
    var t = Date.now() - r.baseAt;
    if (t < 0) return;
    var i = r.base;
    while (i < msg.length - 1) {
      var d = charMs(msg[i], r.rate);
      if (t < d) break;
      t -= d;
      i++;
    }
    mark(i, i);
  }

  function mark(from, to) {
    var spans = msgText.querySelectorAll('.mch');
    for (var i = 0; i < spans.length; i++) {
      spans[i].classList.toggle('is-now', i >= from && i <= to);
      spans[i].classList.toggle('is-read', i < from);
    }
    var cur = spans[from];
    if (cur) {
      var b = msgBox.getBoundingClientRect(), c = cur.getBoundingClientRect();
      if (c.top < b.top || c.bottom > b.bottom) msgBox.scrollTop += c.top - b.top - 8;
    }
  }

  function stopReading() {
    if (!R) return;
    clearInterval(R.timer);
    R.u.onstart = R.u.onboundary = R.u.onend = R.u.onerror = null;
    R = null;
    readBtn.classList.remove('is-reading');
    msgBox.classList.remove('is-reading');
    Array.prototype.forEach.call(msgText.querySelectorAll('.is-now, .is-read'), function (s) {
      s.classList.remove('is-now', 'is-read');
    });
  }

  readBtn.addEventListener('click', readOut);

  // ---------- ぜんぶ けす（すこし ながおし） ----------
  clearBtn.style.setProperty('--hold', CLEAR_HOLD_MS + 'ms');
  makeHold(clearBtn, CLEAR_HOLD_MS, clearAll, clearHint);

  // ながおしで うごく ボタン（みじかく おしたら ヒントを だす）
  function makeHold(btn, ms, onDone, hint) {
    var timer = 0, done = false, hintTimer = 0;
    function start() {
      if (btn.disabled) return;
      clearTimeout(timer);
      done = false;
      if (hint) hint.hidden = true;
      btn.classList.add('is-pressing');
      timer = setTimeout(function () {
        timer = 0;
        done = true;
        btn.classList.remove('is-pressing');
        onDone();
      }, ms);
    }
    function end() {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      btn.classList.remove('is-pressing');
      if (!done && hint) {
        hint.hidden = false;
        clearTimeout(hintTimer);
        hintTimer = setTimeout(function () { hint.hidden = true; }, 1800);
      }
    }
    btn.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      start();
    });
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('lostpointercapture', end);
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    btn.addEventListener('click', function (e) { e.preventDefault(); });
    // キーボードでは、Enter か スペースを ながおし
    btn.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); start(); }
    });
    btn.addEventListener('keyup', function (e) {
      if (e.key === 'Enter' || e.key === ' ') end();
    });
  }

  // ---------- おおきく みせる ----------
  var bigFrom = null;
  function openBig() {
    if (!msg.length) return;
    stopReading();
    if (synth) synth.cancel();
    fillBig();
    bigFrom = document.activeElement;
    bigView.hidden = false;
    document.body.classList.add('is-big');
    fitBig();
    try { bigView.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeBig() {
    if (bigView.hidden) return;
    bigView.hidden = true;
    document.body.classList.remove('is-big');
    if (bigFrom && bigFrom.focus) bigFrom.focus({ preventScroll: true });
  }
  // がめんに おさまる いちばん 大きな もじに する。ことばの とちゅうでは できるだけ おりかえさない
  function fillBig() {
    var inner = document.createElement('div');
    inner.className = 'big-inner';
    inner.setAttribute('data-ku-fs', '');
    msg.join('').split(SPACE).forEach(function (w, i) {
      if (i) inner.appendChild(document.createTextNode(' '));
      if (!w) return;
      var sp = document.createElement('span');
      sp.className = 'bw';
      sp.setAttribute('data-ku-fs', '');
      sp.textContent = w;
      inner.appendChild(sp);
    });
    bigText.replaceChildren(inner);
  }
  function fitBig() {
    if (bigView.hidden) return;
    var inner = bigText.firstChild;
    if (!inner) return;
    var bws = inner.querySelectorAll('.bw');
    var top = Math.max(24, Math.min(window.innerWidth * 0.5, window.innerHeight * 0.6));
    function fits(wrap) {
      if (inner.offsetHeight > bigText.clientHeight + 1) return false;
      if (!wrap) for (var i = 0; i < bws.length; i++) if (bws[i].offsetWidth > inner.clientWidth + 1) return false;
      return true;
    }
    // おさまる いちばん 大きな もじの 大きさを さがす
    function best(wrap) {
      inner.classList.toggle('is-wrap', wrap);
      var lo = 24, hi = top;
      for (var n = 0; n < 12; n++) {
        var mid = (lo + hi) / 2;
        bigText.style.fontSize = mid + 'px';
        if (fits(wrap)) lo = mid; else hi = mid;
      }
      return Math.floor(lo);
    }
    var keep = best(false);
    var wrap = best(true);
    // ことばを まとめた まま でも あまり ちいさく ならない ときは、ことばの とちゅうで おりかえさない
    var useWrap = keep < wrap * 0.75;
    inner.classList.toggle('is-wrap', useWrap);
    bigText.style.fontSize = (useWrap ? wrap : keep) + 'px';
  }
  bigView.tabIndex = -1;
  bigBtn.addEventListener('click', openBig);
  bigView.addEventListener('click', closeBig);
  window.addEventListener('resize', function () { fitMsg(); fitBig(); });

  // ---------- カード ----------
  var activeTimer = null;
  function flash(card) {
    var prev = main.querySelector('.is-active');
    if (prev) prev.classList.remove('is-active');
    card.classList.add('is-active');
    clearTimeout(activeTimer);
    activeTimer = setTimeout(function () {
      card.classList.remove('is-active');
    }, 600);
  }

  function build(grid, rows, colors) {
    var frag = document.createDocumentFragment();
    rows.forEach(function (row, r) {
      var color = colors ? colors[r] : r;
      row.forEach(function (ch) {
        if (ch === null) {
          var blank = document.createElement('div');
          blank.className = 'blank';
          blank.setAttribute('aria-hidden', 'true');
          frag.appendChild(blank);
          return;
        }
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'card';
        btn.dataset.ch = ch;
        var label = document.createElement('span');
        label.className = 'card-label';
        if (LABEL_AS[ch]) {
          btn.classList.add('card-word');
          label.textContent = LABEL_AS[ch];
        } else {
          label.textContent = ch;
        }
        btn.appendChild(label);
        // ちいさい もじは「ちいさい」と そえて、ふつうの もじと みわけやすく する
        if (/^[ぁぃぅぇぉゃゅょっ]$/.test(ch)) {
          btn.classList.add('card-small');
          var cap = document.createElement('span');
          cap.className = 'card-cap';
          cap.setAttribute('aria-hidden', 'true');
          cap.textContent = 'ちいさい';
          btn.appendChild(cap);
        }
        btn.setAttribute('aria-label', ch === 'を' ? ch : (SPEAK_AS[ch] || ch));
        btn.style.setProperty('--row-color', 'var(--r' + color + ')');
        frag.appendChild(btn);
      });
    });
    grid.appendChild(frag);
  }

  build($('grid-seion'), SEION);
  build($('grid-dakuon'), DAKUON, DAKUON_COLORS);
  build($('grid-kigou'), KIGOU, KIGOU_COLORS);

  main.addEventListener('click', function (e) {
    var card = e.target.closest('.card');
    if (card) {
      var ch = card.dataset.ch;
      flash(card);
      speak(SPEAK_AS[ch] || ch);
      addChars([ch]);
      return;
    }
    var w = e.target.closest('.word');
    if (w) {
      flash(w);
      speak(w.dataset.word);
      addWord(w.dataset.word);
    }
  });

  // ---------- よく つかう ことば ----------
  var words = loadWords();

  function cleanWord(s) {
    return String(s == null ? '' : s).replace(/[\s\u3000]+/g, SPACE).replace(/^\u3000+|\u3000+$/g, '').slice(0, WORD_LEN);
  }
  function loadWords() {
    var raw = load('hiragana-words');
    if (raw === null) return DEFAULT_WORDS.slice();
    var list = null;
    try { list = JSON.parse(raw); } catch (e) {}
    if (!Array.isArray(list)) return DEFAULT_WORDS.slice();
    var out = [];
    list.forEach(function (w) {
      w = cleanWord(w);
      if (w && out.indexOf(w) < 0 && out.length < WORDS_MAX) out.push(w);
    });
    return out;
  }
  function saveWords() { save('hiragana-words', JSON.stringify(words)); }

  // ことばの なかの スペースは、カードでは ふつうの あきに する
  function shown(w) { return w.replace(/\u3000/g, ' '); }

  function renderWords() {
    var grid = $('wordsGrid');
    var frag = document.createDocumentFragment();
    words.forEach(function (w, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'word';
      b.dataset.word = w;
      b.style.setProperty('--row-color', 'var(--r' + (i % 12) + ')');
      var s = document.createElement('span');
      s.className = 'word-label';
      s.textContent = shown(w);
      b.appendChild(s);
      frag.appendChild(b);
    });
    grid.replaceChildren(frag);
    $('wordsEmpty').hidden = words.length > 0;
  }
  renderWords();

  // ---------- タブ ----------
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));

  function selectTab(tab, keep) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (!keep) {
      stopReading();
      if (synth) synth.cancel();
    }
    save('hiragana-tab', tab.id);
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

  (function () {
    var id = load('hiragana-tab');
    if (id === null) id = legacy('tab');
    var saved = id ? document.getElementById(id) : null;
    if (saved && saved.classList.contains('tab')) selectTab(saved, true);
  })();

  speedBtn.addEventListener('click', function () {
    slow = !slow;
    speedBtn.setAttribute('aria-pressed', String(slow));
    save('hiragana-slow', slow ? '1' : '0');
  });

  // ---------- せってい（先生用・ながおしで ひらく） ----------
  var gearBtn = $('gearBtn');
  var settings = $('settings');
  var editList = $('editList');
  var addForm = $('addForm');
  var addWordInput = $('addWord');
  var addStatus = $('addStatus');
  var resetStatus = $('resetStatus');
  var statusTimers = {};

  gearBtn.style.setProperty('--hold', GEAR_HOLD_MS + 'ms');
  makeHold(gearBtn, GEAR_HOLD_MS, openSettings, $('gearHint'));

  function status(el, text) {
    el.textContent = text;
    clearTimeout(statusTimers[el.id]);
    statusTimers[el.id] = setTimeout(function () { el.textContent = ''; }, 2500);
  }

  function openSettings() {
    stopReading();
    if (synth) synth.cancel();
    var saved = !store || store.saved !== false;
    $('saveWarn').hidden = saved;
    if (window.KUser && KUser.current) {
      var who = KUser.current();
      var name = who ? KUser.label(who) : '';
      $('setWho').textContent = (name ? name + ' の ' : '') + '「よく つかう ことば」の タブに、うえから じゅんに ならびます。';
    }
    renderEdit();
    settings.hidden = false;
    settings.scrollTop = 0;
    document.body.classList.add('is-settings');
    $('closeBtn').focus({ preventScroll: true });
  }

  function closeSettings() {
    if (settings.hidden) return;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    settings.hidden = true;
    document.body.classList.remove('is-settings');
    renderWords();
    gearBtn.focus({ preventScroll: true });
  }

  $('closeBtn').addEventListener('click', closeSettings);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!bigView.hidden) closeBig();
    else closeSettings();
  });

  // せっていや おおきく みせる を ひらいている間は、新しい版への 自動の 再読み込みを しない
  window.kyozaiBusy = function () { return !settings.hidden || !bigView.hidden || msg.length > 0; };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function renderEdit() {
    var frag = document.createDocumentFragment();
    words.forEach(function (w, i) {
      var li = document.createElement('li');
      li.className = 'edit-row';
      li.dataset.i = i;
      var t = esc(shown(w));
      li.innerHTML =
        '<span class="edit-num">' + (i + 1) + '</span>' +
        '<span class="edit-word">' + t + '</span>' +
        '<span class="edit-tools">' +
          '<button type="button" class="sbtn" data-act="up" aria-label="' + t + ' を うえへ"' + (i === 0 ? ' disabled' : '') + '>▲</button>' +
          '<button type="button" class="sbtn" data-act="down" aria-label="' + t + ' を したへ"' + (i === words.length - 1 ? ' disabled' : '') + '>▼</button>' +
          '<button type="button" class="sbtn sbtn-del" data-act="del" aria-label="' + t + ' を けす">けす</button>' +
        '</span>';
      frag.appendChild(li);
    });
    editList.replaceChildren(frag);
    $('editEmpty').hidden = words.length > 0;
  }

  editList.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-act]');
    if (!b) return;
    var i = Number(b.closest('.edit-row').dataset.i);
    var act = b.dataset.act;
    var to = i;
    if (act === 'up' && i > 0) to = i - 1;
    else if (act === 'down' && i < words.length - 1) to = i + 1;
    else if (act !== 'del') return;
    if (act === 'del') words.splice(i, 1);
    else words.splice(to, 0, words.splice(i, 1)[0]);
    saveWords();
    renderEdit();
    renderWords();
    // うごかした あとも、おなじ ことばの ボタンに フォーカスを のこす
    if (act !== 'del') {
      var row = editList.querySelector('.edit-row[data-i="' + to + '"]');
      if (row) {
        var f = row.querySelector('[data-act="' + act + '"]:not(:disabled)') ||
                row.querySelector('[data-act="up"]:not(:disabled), [data-act="down"]:not(:disabled)');
        if (f) f.focus({ preventScroll: true });
        row.scrollIntoView({ block: 'nearest' });
      }
    }
  });

  addForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var w = cleanWord(addWordInput.value);
    if (!w) { status(addStatus, 'ことばを いれてください'); return; }
    if (words.indexOf(w) >= 0) { status(addStatus, '「' + shown(w) + '」は もう あります'); return; }
    if (words.length >= WORDS_MAX) { status(addStatus, 'ことばは ' + WORDS_MAX + 'こ までです'); return; }
    words.push(w);
    saveWords();
    renderEdit();
    renderWords();
    addWordInput.value = '';
    status(addStatus, '「' + shown(w) + '」を たしました');
  });

  $('resetBtn').addEventListener('click', function () {
    function doReset() {
      words = DEFAULT_WORDS.slice();
      saveWords();
      renderEdit();
      renderWords();
      status(resetStatus, 'もとに もどしました');
    }
    if (window.KUser && KUser.confirm) {
      KUser.confirm({ title: 'はじめの ことばに もどしますか？', text: 'たした ことばは きえます。', yes: 'もどす', danger: true, onYes: doReset });
    } else {
      doReset();
    }
  });

  renderMsg();
})();
