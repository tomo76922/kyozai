(function () {
  'use strict';

  var K = window.Kanji;
  var D = window.KisetsuData;
  var QUESTIONS = 10;  // 1回の 問題の 数

  // 学年：1〜6 は小学校、7 は中学、8 は高校
  var GRADES = [
    { g: 1, name: '[小:しょう]1' }, { g: 2, name: '[小:しょう]2' }, { g: 3, name: '[小:しょう]3' },
    { g: 4, name: '[小:しょう]4' }, { g: 5, name: '[小:しょう]5' }, { g: 6, name: '[小:しょう]6' },
    { g: 7, name: '[中学:ちゅう.がく]' }, { g: 8, name: '[高校:こう.こう]' }
  ];

  var HEAD = {
    grade: '[学年:がく.ねん]を [選:えら]ぼう',
    season: '[季節:き.せつ]を [選:えら]ぼう',
    genre: 'ジャンルを [選:えら]ぼう',
    result: '[結果:けっ.か]'
  };
  var T_SOON = '[準備中:じゅん.び.ちゅう]';
  var T_OK = '[正解:せい.かい]';
  var T_RETRY = 'もう[一:いち][度:ど]';

  function $(id) { return document.getElementById(id); }

  // ---------- 保存（この iPad の中だけ） ----------
  function load(key) { try { return kyozaiStore.getItem('kisetsu-' + key); } catch (e) { return null; } }
  function save(key, v) { try { kyozaiStore.setItem('kisetsu-' + key, v); } catch (e) {} }

  var grade = Number(load('grade')) || 0;     // 0 は まだ選んでいない
  var furi = load('furi') === '1';
  var slow = load('slow') === '1';

  // ---------- 文字（学年に合わせて表示） ----------
  function shownGrade() { return grade || 1; }   // 学年を選ぶ前は ひらがなだけ
  function T(str) { return K.html(str, shownGrade(), furi); }
  function R(str) { return K.reading(str); }

  // data-t の付いた ところを まとめて書きかえる
  function renderStatic() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
      el.innerHTML = T(el.getAttribute('data-t'));
    });
    document.title = K.plain('[季節:き.せつ]クイズ', shownGrade());
  }

  // データの書きまちがいを コンソールに出す（開発用）
  (function checkData() {
    var all = [HEAD.grade, HEAD.season, HEAD.genre, HEAD.result, T_SOON, T_OK, T_RETRY];
    GRADES.forEach(function (x) { all.push(x.name); });
    function checkPic(p) {
      if (p && p.indexOf('svg:') === 0) {
        var id = p.slice(4);
        if (!(window.KE && KE.has(id)) && !D.PICS[id]) console.warn('きせつクイズ：絵がない ' + p);
      }
    }
    D.GENRES.forEach(function (g) { all.push(g.name); checkPic(g.icon); });
    var seen = {};
    D.SEASONS.forEach(function (s) {
      all.push(s.name);
      checkPic(s.icon);
      Object.keys(s.genres).forEach(function (k) {
        s.genres[k].forEach(function (it) {
          all.push(it.name);
          checkPic(it.pic);
          var r = K.reading(it.name);
          if (seen[r]) console.warn('きせつクイズ：同じ 名前が 2つ ' + it.name);
          seen[r] = true;
          (it.mono || []).forEach(function (m) { all.push(m.name, it.name + m.ask); checkPic(m.pic); });
        });
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) {
      all.push(el.getAttribute('data-t'));
    });
    all.forEach(function (s) { K.check(s); });
  })();

  // ---------- 読み上げ（ほかの教材と同じ） ----------
  var notice = $('notice');
  var synth = window.speechSynthesis;
  var jaVoice = null;

  function pickVoice() {
    if (!synth) return;
    var voices = synth.getVoices() || [];
    var ja = voices.filter(function (v) { return /^ja(-|_|$)/i.test(v.lang); });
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

  var current = null; // 読み上げ中の音声（途中で消えないように持っておく）

  function speak(text) {
    if (!synth) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    if (jaVoice) u.voice = jaVoice;
    u.rate = slow ? 0.6 : 0.9;
    u.pitch = 1;
    u.volume = 1;
    current = u;
    synth.cancel();
    synth.speak(u);
  }

  var sayTimer = null;
  function stopSpeech() {
    clearTimeout(sayTimer);
    if (synth) synth.cancel();
  }

  // ---------- 音 ----------
  // せいかい・おわりの 音は 共通の部品（shared/mondai.js）で 鳴らす

  // ---------- ボタン（ふりがな・ゆっくり） ----------
  var furiBtn = $('furiBtn');
  var speedBtn = $('speedBtn');
  furiBtn.setAttribute('aria-pressed', String(furi));
  speedBtn.setAttribute('aria-pressed', String(slow));

  furiBtn.addEventListener('click', function () {
    furi = !furi;
    furiBtn.setAttribute('aria-pressed', String(furi));
    save('furi', furi ? '1' : '0');
    redraw();
  });

  speedBtn.addEventListener('click', function () {
    slow = !slow;
    speedBtn.setAttribute('aria-pressed', String(slow));
    save('slow', slow ? '1' : '0');
  });

  // ---------- 画面の切り替え ----------
  var screen = '';
  var season = null;    // 選んだ季節
  var genre = null;     // 選んだジャンル
  var screens = ['grade', 'season', 'genre', 'quiz'];

  function show(name) {
    stopSpeech();
    if (name !== 'quiz' && quiz) quiz.cancel();
    screen = name;
    screens.forEach(function (s) { $('scr-' + s).hidden = s !== name; });
    redraw();
    window.scrollTo(0, 0);
  }

  // いまの画面を書き直す（学年・ふりがなを変えたときも）
  function redraw() {
    renderStatic();
    var crumb = [];
    if (grade && screen !== 'grade') crumb.push(gradeName(grade));
    if (season && (screen === 'genre' || screen === 'quiz')) crumb.push(season.name);
    if (genre && screen === 'quiz') crumb.push(genre.name);
    $('crumb').innerHTML = crumb.map(T).join(' ・ ');

    if (screen === 'grade') drawGrades();
    if (screen === 'season') drawSeasons();
    if (screen === 'genre') drawGenres();
    if (screen === 'quiz') drawQuiz();
    if (screen !== 'quiz') $('heading').innerHTML = T(HEAD[screen]);
    if (screen === 'quiz' && quiz && quiz.finished()) $('heading').innerHTML = T(HEAD.result);
  }

  function gradeName(g) {
    for (var i = 0; i < GRADES.length; i++) if (GRADES[i].g === g) return GRADES[i].name;
    return '';
  }

  // もどる
  $('backBtn').addEventListener('click', function () {
    if (screen === 'grade') {
      if (grade) show('season');
      else window.location.href = '../';
    } else if (screen === 'season') {
      show('grade');
    } else if (screen === 'genre') {
      show('season');
    } else {
      show('genre');
    }
  });

  function cardHtml(icon, accent, label, note) {
    return (icon ? '<span class="card-icon" aria-hidden="true">' + icon + '</span>' : '') +
      '<span class="card-label">' + label + '</span>' +
      (note ? '<span class="card-note">' + note + '</span>' : '');
  }

  // ---------- 1. 学年 ----------
  function drawGrades() {
    var box = $('gradeList');
    box.innerHTML = '';
    GRADES.forEach(function (x) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'card';
      b.setAttribute('aria-pressed', String(x.g === grade));
      b.innerHTML = cardHtml('', '', T(x.name));
      b.addEventListener('click', function () {
        grade = x.g;
        save('grade', String(grade));
        speak(R(x.name));
        show('season');
      });
      box.appendChild(b);
    });
  }

  // ---------- 2. 季節 ----------
  var MIN_ITEMS = 5;   // この数より 少ない ジャンルは「じゅんびちゅう」
  var ALL_SEASON = { id: 'all', name: 'ぜんぶの [季節:き.せつ]', icon: 'svg:iconAll', color: '#cbbfa8' };
  var ALL_GENRE = { id: 'all', name: 'ぜんぶ', icon: 'svg:iconAll' };

  function picItems(s, gid) {
    return (s.genres[gid] || []).filter(function (it) { return !!it.pic; });
  }
  function readyIn(s, g) { return picItems(s, g.id).length >= MIN_ITEMS; }
  function seasonsOf(sel) { return sel && sel.id === 'all' ? D.SEASONS : [sel]; }
  // 選んだ 季節・ジャンルで 出せる 問題（{ it, s, g } の ならび）
  function pool(sel, gsel) {
    var out = [];
    seasonsOf(sel).forEach(function (s) {
      D.GENRES.forEach(function (g) {
        if (gsel && gsel.id !== 'all' && gsel !== g) return;
        if (!readyIn(s, g)) return;
        picItems(s, g.id).forEach(function (it) { out.push({ it: it, s: s, g: g }); });
      });
    });
    return out;
  }
  function genreReady(sel, g) { return pool(sel, g).length >= MIN_ITEMS; }
  function seasonReady(s) { return D.GENRES.some(function (g) { return readyIn(s, g); }); }

  // カードの 絵
  function iconHtml(icon) {
    if (icon && icon.indexOf('svg:') === 0) {
      var id = icon.slice(4);
      if (window.KE && KE.has(id)) return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + KE.get(id) + '</svg>';
    }
    return icon || '';
  }

  function drawSeasons() {
    var box = $('seasonList');
    box.innerHTML = '';
    D.SEASONS.concat([ALL_SEASON]).forEach(function (s) {
      var ready = s === ALL_SEASON || seasonReady(s);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'card' + (s === ALL_SEASON ? ' card-all' : '');
      b.style.setProperty('--accent', s.color);
      b.disabled = !ready;
      b.innerHTML = cardHtml(iconHtml(s.icon), s.color, T(s.name), ready ? '' : T(T_SOON));
      if (ready) {
        b.addEventListener('click', function () {
          season = s;
          speak(R(s.name));
          show('genre');
        });
      }
      box.appendChild(b);
    });
  }

  // ---------- 3. ジャンル ----------
  // ユーザーの きろく：まえの けっかと「つぎ」（shared/user.js）
  function partName(g) { return gradeName(grade) + '・' + (season ? season.name : '') + '・' + (g ? g.name : ''); }
  function genreResult(g) { return window.KUser && KUser.rec ? KUser.rec.result('kisetsu', partName(g)) : null; }
  function drawGenres() {
    var box = $('genreList');
    box.innerHTML = '';
    var list = D.GENRES.concat([ALL_GENRE]);
    var nextG = null, anyDone = false;
    list.forEach(function (g) {
      if (!genreReady(season, g)) return;
      if (genreResult(g)) anyDone = true;
      else if (!nextG) nextG = g;
    });
    if (window.KUser) KUser.progStyle();
    list.forEach(function (g) {
      var ready = genreReady(season, g);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'card' + (g === ALL_GENRE ? ' card-all' : '');
      b.style.setProperty('--accent', season.color);
      b.disabled = !ready;
      var r = ready ? genreResult(g) : null;
      var note = !ready ? T(T_SOON) : r ? (r.best.ok === r.best.n ? '◎ ' : '') + 'まえ ' + r.last.ok + '/' + r.last.n : '';
      b.innerHTML = cardHtml(iconHtml(g.icon), season.color, T(g.name), note);
      if (anyDone && g === nextG) {
        b.classList.add('is-next');
        b.style.position = 'relative';
        b.insertAdjacentHTML('beforeend', '<span class="ku-next-tag">つぎ</span>');
      }
      if (ready) {
        b.addEventListener('click', function () {
          genre = g;
          startQuiz();
        });
      }
      box.appendChild(b);
    });
  }

  // ---------- 4. クイズ ----------
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  // 学年で かわる こと：小1・小2 は 選択肢 2つ、なかまはずれ・なんがつ は 出さない。なんがつ は 中学・高校だけ
  function isLow() { return grade <= 2; }
  function nChoices() { return isLow() ? 2 : 3; }

  var MONTH_YOMI = ['', 'いちがつ', 'にがつ', 'さんがつ', 'しがつ', 'ごがつ', 'ろくがつ', 'しちがつ', 'はちがつ', 'くがつ', 'じゅうがつ', 'じゅういちがつ', 'じゅうにがつ'];
  function monthName(m) { return m + '[月:がつ]'; }

  var ASK = {
    what: 'これは なに？',
    whatUta: 'これは なんの [歌:うた]？',
    which: 'は どれ？',
    whichUta: 'の [絵:え]は どれ？',
    season: 'これは どの [季節:き.せつ]？',
    odd: 'ひとつだけ ちがう [季節:き.せつ]は どれ？',
    mono: ' ものは どれ？',
    month: 'は [何月:なん.がつ]？'
  };

  function key(it) { return R(it.name); }
  function canSeason(e) { return e.it.ki !== false; }

  // まちがいの 選択肢：同じ ジャンルから。ほかの 季節の ものを かならず 1つ 入れる
  function wrongItems(e, k) {
    var used = {};
    used[key(e.it)] = true;
    function take(list) {
      list = shuffle(list);
      for (var i = 0; i < list.length; i++) {
        var kk = key(list[i].it);
        if (!used[kk]) { used[kk] = true; return list[i]; }
      }
      return null;
    }
    var all = pool(ALL_SEASON, e.g);
    var same = all.filter(function (x) { return x.s === e.s && x.it !== e.it; });
    var other = all.filter(function (x) { return x.s !== e.s; });
    var wrong = [];
    var a = take(other);
    if (a) wrong.push(a);
    while (wrong.length < k) {
      var b = take(same.concat(other));
      if (!b) break;
      wrong.push(b);
    }
    return wrong;
  }

  function picChoice(e) { return { pic: e.it.pic, season: e.s.id, name: e.it.name, e: e }; }
  function textChoice(name, say) { return { text: name, say: say || R(name) }; }

  // 問題を つくる。q：{ type, e, pic, picSeason, ask, say, choices, answer, okSay, label }
  var MAKE = {
    what: function (e) {
      var opts = shuffle([e].concat(wrongItems(e, nChoices() - 1)));
      var ask = e.g.id === 'uta' ? ASK.whatUta : ASK.what;
      return {
        e: e, pic: e.it.pic, picSeason: e.s.id, ask: ask,
        choices: opts.map(function (x) { return textChoice(x.it.name); }),
        answer: opts.indexOf(e), sayChoices: true,
        okSay: R(e.it.name), label: e.it.name
      };
    },
    which: function (e) {
      var opts = shuffle([e].concat(wrongItems(e, nChoices() - 1)));
      var ask = e.it.name + (e.g.id === 'uta' ? ASK.whichUta : ASK.which);
      return {
        e: e, ask: ask,
        choices: opts.map(picChoice),
        answer: opts.indexOf(e),
        okSay: R(e.it.name), label: e.it.name + ' は どれ'
      };
    },
    season: function (e) {
      var list = D.SEASONS.slice();
      if (isLow()) list = shuffle([e.s, pick(list.filter(function (s) { return s !== e.s; }))]);
      return {
        e: e, pic: e.it.pic, picSeason: e.s.id, ask: ASK.season,
        choices: list.map(function (s) { var c = textChoice(s.name); c.color = s.color; return c; }),
        answer: list.indexOf(e.s), sayChoices: true,
        okSay: R(e.it.name) + 'は ' + R(e.s.name), label: e.it.name + ' の きせつ'
      };
    },
    // e：なかまはずれの 1つ（ちがう 季節）。のこりの 3つは base の 季節から
    odd: function (e, base) {
      var same = shuffle(pool(base, e.g).filter(canSeason)).slice(0, 3);
      var opts = shuffle([e].concat(same));
      return {
        e: e, ask: ASK.odd,
        choices: opts.map(picChoice),
        answer: opts.indexOf(e),
        okSay: R(e.it.name) + 'は ' + R(e.s.name), label: 'なかまはずれ（' + e.it.name + '）'
      };
    },
    mono: function (e) {
      var m = pick(e.it.mono);
      var others = [];
      D.SEASONS.forEach(function (s) {
        picItems(s, 'gyoji').forEach(function (it) {
          if (it === e.it || !it.mono) return;
          it.mono.forEach(function (x) { if (x.pic) others.push({ m: x, s: s }); });
        });
      });
      var used = {};
      e.it.mono.forEach(function (x) { used[R(x.name)] = true; });
      var wrong = [];
      shuffle(others).forEach(function (o) {
        if (wrong.length < nChoices() - 1 && !used[R(o.m.name)]) { used[R(o.m.name)] = true; wrong.push(o); }
      });
      var right = { m: m, s: e.s };
      var opts = shuffle([right].concat(wrong));
      return {
        e: e, ask: e.it.name + m.ask + ASK.mono,
        choices: opts.map(function (o) { return { pic: o.m.pic, season: o.s.id, name: o.m.name }; }),
        answer: opts.indexOf(right),
        okSay: R(m.name), label: e.it.name + m.ask + ' もの'
      };
    },
    month: function (e) {
      var list = [e.it.month];
      shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).forEach(function (m) {
        if (list.length < nChoices() && list.indexOf(m) < 0) list.push(m);
      });
      list.sort(function (a, b) { return a - b; });
      return {
        e: e, pic: e.it.pic, picSeason: e.s.id, ask: e.it.name + ASK.month,
        choices: list.map(function (m) { return textChoice(monthName(m), MONTH_YOMI[m]); }),
        answer: list.indexOf(e.it.month), sayChoices: true,
        okSay: R(e.it.name) + 'は ' + MONTH_YOMI[e.it.month], label: e.it.name + ' は なんがつ'
      };
    }
  };

  // その 問題の形で 出せる 問題の ならび
  function candidates(type) {
    var main = pool(season, genre);
    if (type === 'what' || type === 'which') return main;
    if (type === 'season') {
      // 1つの 季節を 選んだ ときも、答えが いつも 同じに ならないように、4つの 季節から 出す
      return pool(ALL_SEASON, genre).filter(canSeason);
    }
    if (type === 'odd') {
      return pool(ALL_SEASON, genre).filter(function (e) {
        return canSeason(e) && oddBase(e).length > 0;
      });
    }
    if (type === 'mono') return main.filter(function (e) { return e.it.mono && e.it.mono.length; });
    if (type === 'month') return main.filter(function (e) { return !!e.it.month; });
    return [];
  }
  // なかまはずれの「3つ」に なれる 季節
  function oddBase(e) {
    var bases = season.id === 'all' ? D.SEASONS : [season];
    return bases.filter(function (s) {
      return s !== e.s && pool(s, e.g).filter(canSeason).length >= 3;
    });
  }

  var WEIGHT = { what: 3, which: 2, season: 2, odd: 1.5, mono: 1.5, month: 1 };
  function typeList() {
    var t = ['what', 'which', 'season', 'mono'];
    if (!isLow()) t.push('odd');
    if (grade >= 7) t.push('month');
    return t.filter(function (x) { return candidates(x).length > 0; });
  }
  // 10問の 形を きめる：どの形も 1回は 出す。のこりは よく出る形を 多めに。同じ形が 3回 つづかない
  function planTypes(total) {
    var types = typeList();
    var list = shuffle(types).slice(0, total);
    var sum = types.reduce(function (a, t) { return a + WEIGHT[t]; }, 0);
    while (list.length < total) {
      var r = Math.random() * sum, k = 0;
      while (r > WEIGHT[types[k]] && k < types.length - 1) { r -= WEIGHT[types[k]]; k++; }
      list.push(types[k]);
    }
    list = shuffle(list);
    for (var i = 2; i < list.length; i++) {
      if (list[i] === list[i - 1] && list[i] === list[i - 2]) {
        for (var j = 0; j < list.length; j++) {
          if (list[j] !== list[i] && (j < i - 2 || j > i)) { var t = list[i]; list[i] = list[j]; list[j] = t; break; }
        }
      }
    }
    return list;
  }

  // せいかいの あとの 自動で つぎへ・おわりの 画面は 共通の部品（shared/mondai.js）
  var round = null;   // { types, used, q, missed, solved, info }
  var quiz = null;

  function makeQuestion(i) {
    var type = round.types[i] || 'what';
    var list = candidates(type);
    if (!list.length) { type = 'what'; list = candidates('what'); }
    var fresh = list.filter(function (e) { return !round.used[key(e.it)]; });
    var e = pick(fresh.length ? fresh : list);
    round.used[key(e.it)] = true;
    var q = type === 'odd' ? MAKE.odd(e, pick(oddBase(e))) : MAKE[type](e);
    q.type = type;
    if (q.choices.length < 2 || q.answer < 0) { q = MAKE.what(e); q.type = 'what'; }
    return q;
  }

  function startQuiz() {
    round = { types: [], used: {} };
    show('quiz');
    quiz.start();
  }

  function showQuestion(q, info) {
    round.q = q;
    round.info = info;
    round.missed = false;
    round.solved = false;
    drawQuiz(true);
    // 少し間をあけて、問題文と答えを読み上げる
    stopSpeech();
    sayTimer = setTimeout(readQuestion, 450);
  }

  function readQuestion() {
    if (!round || !round.q) return;
    var q = round.q;
    var t = R(q.ask);
    if (q.sayChoices) t += '　' + q.choices.map(function (c) { return c.say; }).join('、　');
    speak(t);
  }

  function picHtml(pic, seasonId) {
    if (pic.indexOf('svg:') === 0) {
      var id = pic.slice(4);
      if (window.KE && KE.has(id)) {
        return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + KE.frame(seasonId, KE.get(id)) + '</svg>';
      }
      return '<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + KE.frame(seasonId, D.PICS[id] || '') + '</svg>';
    }
    // 絵文字（まだ 描きなおして いない 季節）：ほかの 絵と 同じ 背景の 上に ならべる
    var list = Array.from(pic.replace(/[\ufe0f\u200d]/g, ''));
    var size = list.length > 1 ? 150 / list.length + 10 : 110;
    var txt = list.map(function (ch, i) {
      var x = 100 + (i - (list.length - 1) / 2) * size * 0.95;
      return '<text x="' + x.toFixed(1) + '" y="104" font-size="' + size.toFixed(1) + '" text-anchor="middle" dominant-baseline="central">' + ch + '</text>';
    }).join('');
    return '<svg class="emoji" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + KE.frame(seasonId, txt) + '</svg>';
  }

  function drawQuiz(fresh) {
    if (!round || !round.q) return;
    var q = round.q;
    var info = round.info;
    $('heading').innerHTML = T('[第:だい]' + (info.index + 1) + '[問:もん]');

    var isPic = !q.pic;
    var pic = $('pic');
    var pbox = $('pchoices');
    pic.hidden = isPic;
    pbox.hidden = !isPic;
    $('choices').hidden = isPic;
    $('scr-quiz').classList.toggle('is-pics', isPic);
    pbox.style.setProperty('--n', String(q.choices.length));
    if (fresh && !isPic) {
      pic.innerHTML = picHtml(q.pic, q.picSeason);
      pic.setAttribute('aria-label', 'え');
      pic.classList.remove('pop');
      void pic.offsetWidth;
      pic.classList.add('pop');
    }
    $('question').innerHTML = T(q.ask);

    var box = isPic ? pbox : $('choices');
    $('choices').classList.toggle('is-done', round.solved && !isPic);
    pbox.classList.toggle('is-done', round.solved && isPic);
    if (fresh || !isPic) {
      box.innerHTML = '';
      box.setAttribute('data-n', String(q.choices.length));
      q.choices.forEach(function (c, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.dataset.i = String(i);
        if (isPic) {
          b.className = 'pchoice' + (fresh ? ' pop' : '');
          b.innerHTML = picHtml(c.pic, c.season);
          b.setAttribute('aria-label', (i + 1) + 'ばんめの え');
        } else {
          b.className = 'choice' + (c.color ? ' is-season' : '');
          if (c.color) b.style.setProperty('--accent', c.color);
          b.innerHTML = T(c.text);
        }
        box.appendChild(b);
      });
    }
    Array.prototype.forEach.call(box.children, function (b, i) {
      b.classList.toggle('is-ok', round.solved && i === q.answer);
      if (round.solved && isPic && i === q.answer && !b.querySelector('.pchoice-name')) {
        b.insertAdjacentHTML('beforeend', '<span class="pchoice-name">' + T(q.choices[i].name) + '</span>');
      }
    });

    var fb = $('feedback');
    if (round.solved) {
      fb.className = 'feedback is-ok';
      fb.innerHTML = T(T_OK);
    } else if (fresh) {
      fb.className = 'feedback';
      fb.innerHTML = '';
    } else if (fb.classList.contains('is-retry')) {
      fb.innerHTML = T(T_RETRY);
    }

    // ●：1回目で せいかい（みどり）・まちがえた（はいいろ）・いま
    var res = quiz.info().results;
    var dots = '';
    for (var d = 0; d < info.total; d++) {
      var cls = 'dot';
      if (res[d] !== undefined) cls += res[d] ? ' is-ok' : ' is-miss';
      else if (d === info.index) cls += ' is-now';
      dots += '<span class="' + cls + '"></span>';
    }
    $('dots').innerHTML = dots;
  }

  function onChoice(e) {
    var b = e.target.closest('.choice, .pchoice');
    if (!b || !round || !round.q || round.solved) return;
    var q = round.q;
    var i = Number(b.dataset.i);
    var fb = $('feedback');
    if (i === q.answer) {
      round.solved = true;
      quiz.correct(b);
      drawQuiz(false);
      // 音と重ならないように、少しあとで読み上げる
      stopSpeech();
      sayTimer = setTimeout(function () { speak(q.okSay + '。　' + R(T_OK)); }, 500);
    } else {
      round.missed = true;
      quiz.wrong();
      // 同じ ボタンを もう一度 おしても 動きが わかるように、いったん外してから つける
      b.classList.remove('is-ng');
      void b.offsetWidth;
      b.classList.add('is-ng');
      fb.className = 'feedback is-retry';
      fb.innerHTML = T(T_RETRY);
      stopSpeech();
      speak(R(T_RETRY));
    }
  }
  $('choices').addEventListener('click', onChoice);
  $('pchoices').addEventListener('click', onChoice);

  $('listenBtn').addEventListener('click', function () {
    readQuestion();
  });

  quiz = Mondai.create({
    area: $('scr-quiz'),
    total: QUESTIONS,
    // 10問の 形（なに？・どれ？・きせつ・なかまはずれ など）を まぜて きめる
    onNewSet: function () { round.types = planTypes(QUESTIONS); round.used = {}; },
    make: makeQuestion,
    show: showQuestion,
    speak: function (t) { speak(t); },
    record: { m: 'kisetsu', part: function () { return partName(genre); },
      label: function (q) { return q && K.plain(q.label, shownGrade()); } },
    onFinish: function () {
      stopSpeech();
      $('heading').innerHTML = T(HEAD.result);
    }
  });

  // 先生用の せってい（ながおしで ひらく）：せいかいの あと まつ じかん
  Mondai.bindGear($('gearBtn'), $('gearHint'),
    function () { stopSpeech(); quiz.hold(); },
    function () { quiz.next(); });

  // クイズの途中は、新しい版への自動の再読み込みをしない
  window.kyozaiBusy = function () { return screen === 'quiz' && !quiz.finished(); };

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') stopSpeech();
  });

  // ---------- はじめ ----------
  // 前に学年を選んでいれば、その学年のまま 季節を選ぶ画面から
  show(grade ? 'season' : 'grade');
})();
