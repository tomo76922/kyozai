// とちぎ たびすごろく
// ・サイコロを ふって、でんしゃで とちぎけんの 駅を たびしながら ゴールを めざす。お金は 使わない
// ・あそぶ 人は 1〜4人。名前は 入れず、色と どうぶつの コマで 区別する。たりない ときは コンピュータの コマを 入れられる
// ・サイコロは ゆびの ほかに こえ（shared/koe-switch.js）でも ふれる。分かれ道は め（shared/shisen.js）でも えらべる
// ・とちゅうで やめても、この iPad に 保存して つづきから あそべる
// ・駅に とまると、その 地域の 名産品を 大きく 出して 読み上げ、スタンプが もらえる（勝ち負けには 関係ない）
// ・地図・駅・マスは map.js、絵は art.js、音は sound.js
// ・記録や せっていは この iPad の中（ブラウザの保存領域）にだけ 保存する
(function () {
  'use strict';

  var A = window.SugoArt, M = window.SugoMap, SND = window.SugoSound;
  var STORE_KEY = 'sugoroku-v1';
  var SAVE_KEY = 'sugoroku-save-v1';   // とちゅうの ゲーム
  var NUM = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく'];
  var SUMS = ['', '', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう', 'じゅう', 'じゅういち', 'じゅうに'];
  var RANK = ['', 'いちばん', 'にばん', 'さんばん', 'よんばん'];

  // ---------- 保存（せってい） ----------
  // players：あそぶ 人の 数／cpus：コンピュータの 数／koe：こえで サイコロ／me：めで 分かれ道
  // meSec：めで えらぶ ときに はかる 秒数／meShow：見ている ほうを 光らせる
  // view：ちずの ひょうじ（2d へいめん／3d たいけい）／q：3D の がしつ（kirei／futsu／karui）
  // zoom：かくだい（l おおきく／m ふつう／s ひろく）／scene：けしき（few すくない／some ふつう）
  // turnSec：「〇〇の ばん」を 出す 秒数／stopSec：サイコロが じどうで とまる 秒数／meDwell：めで「サイコロを ふる」を おす 秒数
  var pref = { sound: true, bgm: true, players: 2, cpus: 0, koe: false, me: false, meSec: 5, meShow: true, turnSec: 3, stopSec: 5, meDwell: 2, view: '2d', q: 'futsu', zoom: 'm', scene: 'few', start: 'utsunomiya', goal: 'nikko' };
  (function () {
    try {
      var d = JSON.parse(kyozaiStore.getItem(STORE_KEY) || 'null');
      if (!d) return;
      if (typeof d.sound === 'boolean') pref.sound = d.sound;
      if (typeof d.bgm === 'boolean') pref.bgm = d.bgm;
      if (d.players >= 1 && d.players <= 4) pref.players = d.players | 0;
      if (d.cpus >= 0 && d.cpus <= 3) pref.cpus = Math.min(d.cpus | 0, 4 - pref.players);
      pref.koe = d.koe === true;
      pref.me = d.me === true;
      if ([3, 5, 8].indexOf(d.meSec) >= 0) pref.meSec = d.meSec;
      if (typeof d.meShow === 'boolean') pref.meShow = d.meShow;
      if (d.turnSec >= 1 && d.turnSec <= 5) pref.turnSec = d.turnSec | 0;
      if (d.stopSec >= 3 && d.stopSec <= 10) pref.stopSec = d.stopSec | 0;
      if ([1, 2, 3, 4].indexOf(d.meDwell) >= 0) pref.meDwell = d.meDwell;
      if (d.view === '3d' || d.view === '2d') pref.view = d.view;
      if (['kirei', 'futsu', 'karui'].indexOf(d.q) >= 0) pref.q = d.q;
      if (['l', 'm', 's'].indexOf(d.zoom) >= 0) pref.zoom = d.zoom;
      if (d.scene === 'few' || d.scene === 'some') pref.scene = d.scene;
      if (M.STATIONS[d.start]) pref.start = d.start;
      if (M.STATIONS[d.goal] && d.goal !== pref.start) pref.goal = d.goal;
    } catch (e) {}
  })();
  function savePref() {
    try { kyozaiStore.setItem(STORE_KEY, JSON.stringify(pref)); } catch (e) {}
  }
  // あそぶ 人（shared/user.js の「だれが あそぶ？」で えらんだ じゅんばん）。えらんで いれば 人数は それに あわせる
  var KP = window.KUser ? KUser.players() : [];
  if (KP.length) {
    pref.players = Math.min(4, KP.length);
    pref.cpus = Math.min(pref.cpus, 4 - pref.players);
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
        SND.wake();   // iPad：読み上げの あとに 音が とまって いたら うごかす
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
  // ---------- でんしゃ（ユーザーごとに おぼえる） ----------
  var TR = window.SugoTrains;
  var TRAIN_KEY = 'sugoroku-train';
  function defTrain(i) { return TR.LIST[[0, 5, 3, 7, 1, 6, 4, 2][i % 8]].id; }
  function trainOf(p) { return TR.get(p.shin || p.train || defTrain(p.animal)); }
  function baseTrainOf(p) { return TR.get(p.train || defTrain(p.animal)); }
  // 運転士：ユーザーの どうぶつ（いない ときは コマの どうぶつ）
  function drvBody(p) {
    var u = p.uid && window.KUser ? KUser.get(p.uid) : null;
    if (u && !u.guest && !u.sensei && KUser.ANIMALS[u.a]) return KUser.ANIMALS[u.a].draw(KUser.COLORS[u.c].fill);
    return A.animalBody(p.animal);
  }
  function trainSvg(p, cls) { return TR.side(trainOf(p).id, drvBody(p), who(p).fill, cls || 'tr-side'); }
  // はしりだす ときの 音（SL は ポッポー、路面電車は チンチン、ほかは ガタンゴトン）
  function trainFx(p, first) { SND.fx(first ? trainOf(p).sound : p.shin ? 'shinStep' : 'gatan'); }
  function whoText(p) { return p.uid && window.KUser && KUser.get(p.uid) ? KUser.label(p.uid) : who(p).color + 'の ' + who(p).name; }
  // その人の しるし（ユーザーの いろと どうぶつ）
  function umark(p) { return p.uid && window.KUser && KUser.get(p.uid) ? KUser.markSvg(p.uid, 'umark') : ''; }
  var CPU_MARK = '<svg class="cpu-mark" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2" fill="#fffdf7" stroke="#3d3a35" stroke-width="2.2"/><path d="M9 20h6M12 16v4" stroke="#3d3a35" stroke-width="2.2" stroke-linecap="round"/><circle cx="9" cy="10" r="1.6" fill="#3d3a35"/><circle cx="15" cy="10" r="1.6" fill="#3d3a35"/></svg>';
  function token(p, cls) {
    var a = who(p);
    return '<span class="token ' + (cls || '') + (p.cpu ? ' is-cpu' : '') + '" style="--pc:' + a.fill + ';--pl:' + a.light + '">' + A.svg(drvBody(p)) + (p.cpu ? CPU_MARK : '') + '</span>';
  }
  function cpuTag(p) { return p.cpu ? '<span class="cpu-tag">コンピュータ</span>' : ''; }
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.hidden = true; }, 3500);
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
  var cpusEl = $('cpus');
  function renderWhos() {
    var h = '';
    if (KP.length) {
      // 「だれが あそぶ？」で えらんだ 人を ならべる（かえる ときは 左下の しるしを ながおし）
      whosEl.innerHTML = KP.slice(0, 4).map(function (u, i) {
        return '<span class="choice who who-user" aria-label="' + (i + 1) + 'ばん ' + esc(KUser.sayLabel(u.id)) + '">' +
          '<span class="who-pics">' + KUser.markSvg(u.id, 'umark-big') + token({ animal: i }, 'mini') + '</span>' +
          '<span class="choice-name">' + (i + 1) + '. ' + esc(KUser.label(u.id)) + '</span></span>';
      }).join('') + '<p class="who-note">ひとを かえる ときは、ひだりしたの しるしを ながく おしてね</p>';
    } else {
    for (var n = 1; n <= 4; n++) {
      var pics = '';
      for (var i = 0; i < n; i++) pics += token({ animal: i }, 'mini');
      h += '<button type="button" class="choice who" data-n="' + n + '" aria-pressed="' + (n === pref.players) + '">' +
        '<span class="who-pics">' + pics + '</span><span class="choice-name">' + n + 'にん</span></button>';
    }
    whosEl.innerHTML = h;
    }
    // コンピュータ（あわせて 4つまで）
    h = '';
    for (var c = 0; c <= 3; c++) {
      var ok = pref.players + c <= 4;
      var cp = '';
      for (var j = 0; j < c; j++) cp += token({ animal: (pref.players + j) % 4, cpu: true }, 'mini');   // えらべない ときも 絵は 出す
      h += '<button type="button" class="choice who cpu" data-c="' + c + '" aria-pressed="' + (c === pref.cpus) + '"' + (ok ? '' : ' disabled') + '>' +
        '<span class="who-pics">' + (c ? cp : '<span class="who-none">―</span>') + '</span><span class="choice-name">' + (c ? c + 'こ' : 'なし') + '</span></button>';
    }
    cpusEl.innerHTML = h;
    $('howKoe').setAttribute('aria-pressed', String(pref.koe));
    $('howMe').setAttribute('aria-pressed', String(pref.me));
  }
  whosEl.addEventListener('click', function (e) {
    var b = e.target.closest('button.who');
    if (!b) return;
    pref.players = Number(b.getAttribute('data-n'));
    pref.cpus = Math.min(pref.cpus, 4 - pref.players);
    savePref();
    renderWhos();
    SND.unlock();
    SND.fx('turn');
  });
  cpusEl.addEventListener('click', function (e) {
    var b = e.target.closest('.cpu');
    if (!b || b.disabled) return;
    pref.cpus = Number(b.getAttribute('data-c'));
    savePref();
    renderWhos();
    SND.unlock();
    SND.fx('turn');
  });
  $('howKoe').addEventListener('click', function () {
    if (!pref.koe && !(window.KoeSwitch && KoeSwitch.isSupported())) { toast('この ブラウザでは マイクが つかえません'); return; }
    pref.koe = !pref.koe; savePref(); renderWhos(); SND.unlock(); SND.fx('turn');
  });
  $('howMe').addEventListener('click', function () {
    if (!pref.me && !(window.Shisen && Shisen.isSupported())) { toast('この ブラウザでは カメラが つかえません'); return; }
    pref.me = !pref.me; savePref(); renderWhos(); SND.unlock(); SND.fx('turn');
  });
  $('goBtn').addEventListener('click', function () {
    SND.unlock();
    unlockSpeech();
    pickTrains(function () { prepareInputs(function () { startGame(null); }); });
  });

  // ---------- でんしゃを えらぶ（あそぶ ひとごとに。ユーザーごとに おぼえる） ----------
  var chosenTrains = [];
  function trainStore(i) { return KP[i] && window.KUser ? KUser.storeFor(KP[i].id) : kyozaiStore; }
  function trainKey(i) { return KP[i] ? TRAIN_KEY : TRAIN_KEY + '-' + i; }
  function savedTrain(i) {
    var id = null;
    try { id = trainStore(i).getItem(trainKey(i)); } catch (e) {}
    return id && TR.get(id).id === id ? id : defTrain(i);
  }
  function cpuTrain(i) {
    // ひとが えらんで いない でんしゃから
    var used = chosenTrains.slice(0, pref.players);
    for (var k = 0; k < TR.LIST.length; k++) {
      var id = TR.LIST[(i * 3 + k) % TR.LIST.length].id;
      if (used.indexOf(id) < 0) return id;
    }
    return defTrain(i);
  }
  function pickTrains(done) {
    chosenTrains = [];
    var n = pref.players;
    var ov = document.createElement('div');
    ov.className = 'tr-pick';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'でんしゃを えらぶ');
    document.body.appendChild(ov);
    var i = 0, sel = '';
    function show() {
      var pl = { animal: i, uid: KP[i] ? KP[i].id : null };
      var name = KP[i] ? KUser.label(KP[i].id) : (n > 1 ? (i + 1) + 'ばんの ひと' : '');
      var sayName = KP[i] ? KUser.sayLabel(KP[i].id) : name;
      sel = savedTrain(i);
      ov.innerHTML = '<div class="tr-card">' +
        '<p class="tr-title">' + token(pl, 'tr-who') +
          '<span>' + (name ? esc(name) + ' の<br>' : '') + 'でんしゃを えらんでね</span>' + (n > 1 ? '<small>' + (i + 1) + ' / ' + n + '</small>' : '') + '</p>' +
        '<div class="tr-list">' + TR.LIST.map(function (t) {
          return '<button type="button" class="tr-btn" data-t="' + t.id + '" aria-pressed="' + (t.id === sel) + '">' +
            TR.side(t.id, drvBody(pl), who(pl).fill, 'tr-pic') + '<span class="tr-name">' + esc(t.name).replace('・', '・<br>').replace('（', '<br>（') + '</span></button>';
        }).join('') + '</div>' +
        '<div class="tr-row"><button type="button" class="btn tr-back" data-act="back">' + (i ? 'まえの ひと' : 'もどる') + '</button>' +
          '<button type="button" class="btn go-btn tr-go" data-act="go">' + (i < n - 1 ? 'つぎの ひと' : 'しゅっぱつ！') + '</button></div>' +
        '</div>';
      var b = ov.querySelector('[aria-pressed="true"]');
      if (b) { try { b.scrollIntoView({ block: 'nearest' }); } catch (e) {} }
      say((sayName ? sayName + 'さんの ' : '') + 'でんしゃを えらんでね').catch(function () {});
    }
    ov.addEventListener('click', function (e) {
      var t = e.target.closest('[data-t]');
      if (t) {
        sel = t.getAttribute('data-t');
        Array.prototype.forEach.call(ov.querySelectorAll('[data-t]'), function (x) { x.setAttribute('aria-pressed', String(x === t)); });
        var tr = TR.get(sel);
        SND.fx(tr.sound);
        say(tr.say).catch(function () {});
        return;
      }
      var a = e.target.closest('[data-act]');
      if (!a) return;
      if (a.getAttribute('data-act') === 'back') {
        hush();
        if (i === 0) { ov.remove(); return; }
        i--; show();
        return;
      }
      chosenTrains[i] = sel;
      try { trainStore(i).setItem(trainKey(i), sel); } catch (e2) {}
      if (i < n - 1) { i++; show(); return; }
      hush();
      ov.remove();
      done();
    });
    show();
  }
  $('contBtn').addEventListener('click', function () {
    SND.unlock();
    unlockSpeech();
    var sv = loadSave();
    if (!sv) { renderResume(); toast('つづきが よみこめませんでした'); return; }
    prepareInputs(function () { startGame(sv); });
  });

  // ---------- とちゅうの ゲームの 保存（この iPad の中だけ） ----------
  // 保存するのは 駅・コマの 位置・スタンプ・じゅんばん だけ（名前などは ない）
  function saveGame() {
    if (!G || G.over) return;
    var d = {
      v: 1, start: G.board.start, goal: G.board.goal, turn: G.turn, finished: G.finished, koe: G.koe, me: G.me,
      players: G.players.map(function (p) {
        return { animal: p.animal, train: baseTrainOf(p).id, shin: p.shin || null, shinLeft: p.shin ? p.shinLeft | 0 : 0, shinLog: (p.shinLog || []).slice(), cpu: !!p.cpu, uid: p.uid || null, trail: p.trail.slice(), rest: p.rest, done: p.done, rank: p.rank, stamps: p.stamps.slice() };
      }),
      shin: Object.keys(G.board.squares).filter(function (id) { return G.board.squares[id].kind === 'shin'; })
    };
    try { kyozaiStore.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) {}
  }
  function clearSave() { try { kyozaiStore.removeItem(SAVE_KEY); } catch (e) {} }
  // 読みこんで、いまの ばんで つかえるか たしかめる（教材が 新しく なって マスが かわった ときは つかわない）
  function loadSave() {
    try {
      var d = JSON.parse(kyozaiStore.getItem(SAVE_KEY) || 'null');
      if (!d || d.v !== 1 || !M.STATIONS[d.start] || !M.STATIONS[d.goal] || !Array.isArray(d.players) || !d.players.length || d.players.length > 4) return null;
      var board = M.build(d.start, d.goal);
      if (board.start !== d.start || board.goal !== d.goal) return null;
      var ok = d.players.every(function (p) {
        if (!Array.isArray(p.trail) || !p.trail.length || p.trail[0] !== board.start) return false;
        for (var i = 0; i < p.trail.length; i++) {
          if (!board.squares[p.trail[i]]) return false;
          if (i && board.squares[p.trail[i - 1]].next.indexOf(p.trail[i]) < 0) return false;
        }
        return A.ANIMALS[p.animal] && Array.isArray(p.stamps) && p.stamps.every(function (k) { return !!M.STATIONS[k]; });
      });
      // えらんだ 人が ちがう ときは つづきに しない
      var humans = d.players.filter(function (p) { return !p.cpu; }).map(function (p) { return p.uid || ''; }).join(',');
      if (KP.length && humans !== KP.slice(0, 4).map(function (u) { return u.id; }).join(',')) return null;
      if (!ok || !(d.turn >= 0 && d.turn < d.players.length) || d.players.every(function (p) { return p.done; })) return null;
      // しんかんせん マスを もどす
      // （分かれ道の 道が みじかい ときは「ふつう」いがいの マスも しんかんせん マスに なるので、駅いがいなら もどす）
      (Array.isArray(d.shin) ? d.shin : []).forEach(function (id) { var q = board.squares[id]; if (q && q.kind !== 'station') q.kind = 'shin'; });
      d.board = board;
      return d;
    } catch (e) { return null; }
  }
  function renderResume() {
    var sv = loadSave();
    $('resumeCard').hidden = !sv;
    $('newNote').hidden = !sv;
    if (!sv) { clearSave(); return; }
    $('resumeWho').innerHTML =
      '<p class="resume-course">' + esc(M.STATIONS[sv.start].kana) + ' → ' + esc(M.STATIONS[sv.goal].kana) + '</p>' +
      sv.players.map(function (p) {
        var at = p.done ? 'ゴール' : (function () {
          var id = p.trail[p.trail.length - 1], sq = sv.board.squares[id], n = 0;
          while (sq.kind !== 'station' && n < 12) { id = sq.next[0]; sq = sv.board.squares[id]; n++; }
          return (sq.station === id && p.trail[p.trail.length - 1] === id ? '' : '→ ') + M.STATIONS[sq.station].kana;
        })();
        return '<span class="resume-p">' + token(p, 'mini') + '<span>' + esc(at) + '</span></span>';
      }).join('');
  }

  // ---------- こえで サイコロ（shared/koe-switch.js） ----------
  // マイクは 声の 大きさだけを はかる（録音も 保存も しない）
  var KS = window.KoeSwitch || null;
  var koe = null;
  var koeWaiter = null;      // こえを まっている ときの つづき
  if (KS && KS.isSupported()) {
    koe = KS.create({
      threshold: KS.loadSettings().threshold,
      cooldown: KS.loadSettings().cooldown,
      onTrigger: function () { if (koeWaiter) { var f = koeWaiter; koeWaiter = null; f(); } },
      onLevel: showLevel,
      onStop: function () { showLevel(0, koe.getThreshold()); }
    });
    koe.enabled = false;
  }
  var meterLast = -1;
  function showLevel(level, th) {
    var v = Math.round(level * 50) / 50;
    if (v === meterLast) return;
    meterLast = v;
    $('koeFill').style.transform = 'scaleX(' + v + ')';
    $('koeMeter').classList.toggle('is-over', level >= th);
  }
  function placeLine() {
    if (koe) $('koeLine').style.left = (koe.getThreshold() * 100).toFixed(1) + '%';
  }
  var micExplained = false, micNext = null;
  function askMic(next, errMsg) {
    micNext = next;
    $('micErr').hidden = !errMsg;
    $('micErr').textContent = errMsg || '';
    $('micOkBtn').textContent = errMsg ? 'もういちど ためす' : 'マイクを つかう';
    $('micAsk').hidden = false;
  }
  $('micNoBtn').addEventListener('click', function () { $('micAsk').hidden = true; micNext = null; });
  $('micOkBtn').addEventListener('click', function () {
    micExplained = true;
    var fn = micNext;
    SND.unlock();
    koe.start().then(function () {
      $('micAsk').hidden = true;
      micNext = null;
      placeLine();
      if (fn) fn();
    }, function (err) { askMic(fn, KS.errorMessage(err)); });
  });

  // ---------- めで 分かれ道（shared/shisen.js） ----------
  // カメラの 映像は ページの 中だけで つかい、保存も 送信も しない
  var eye = window.Shisen && Shisen.isSupported() ? Shisen.create({}) : null;
  var calibrated = false;
  function useCam(next) {
    eye.setSource(Shisen.loadSettings().source);
    Shisen.explain({
      eye: eye,
      purpose: 'わかれみちを えらぶ',
      onOk: function () {
        if (calibrated && eye.canJudge()) { next(); return; }
        Shisen.calibrate(eye, {
          speak: true,
          onDone: function () { calibrated = true; next(); },
          onCancel: function () { if (eye.isRunning() && !G) eye.stop(); }
        });
      }
    });
  }

  // はじめる まえに マイク・カメラの じゅんびを する（タップの 中で よぶ）
  function prepareInputs(next) {
    function afterKoe() {
      if (pref.me && eye) useCam(next);
      else next();
    }
    if (pref.koe && koe) {
      if (koe.isRunning()) { afterKoe(); return; }
      if (!micExplained) { askMic(afterKoe); return; }
      koe.start().then(function () { placeLine(); afterKoe(); }, function (err) { askMic(afterKoe, KS.errorMessage(err)); });
      return;
    }
    afterKoe();
  }
  function stopInputs() {
    koeWaiter = null;
    if (koe) { koe.enabled = false; if (koe.isRunning()) koe.stop(); }
    if (eye) { eye.showPreview(null); if (eye.isRunning()) eye.stop(); }
  }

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
      '<div class="set-row"><button type="button" class="md-set-wait" id="setReset">はじめに もどす（うつのみや → にっこう）</button></div>' +
      // ちずの ひょうじ
      '<h3 class="md-set-h set-h2">ちずの ひょうじ</h3>' +
      '<p class="md-set-note">たいけい（3D）に すると、ななめ上から 見た 立体の 地図で、でんしゃに のって すすみます。' +
      (has3d ? '' : '<b>この iPad では 3D が つかえないので、へいめんで ひょうじします。</b>') + '</p>' +
      '<div class="md-set-waits"><button type="button" class="md-set-wait" data-view="2d" aria-pressed="' + (pref.view === '2d') + '">へいめん（2D）</button>' +
      '<button type="button" class="md-set-wait" data-view="3d" aria-pressed="' + (pref.view === '3d') + '"' + (has3d ? '' : ' disabled') + '>たいけい（3D）</button></div>' +
      '<p class="md-set-note set-gap">3D の がしつ（うごきが カクカク する ときは「かるい」に して ください）：</p>' +
      '<div class="md-set-waits">' + [['kirei', 'きれい'], ['futsu', 'ふつう'], ['karui', 'かるい']].map(function (v) {
        return '<button type="button" class="md-set-wait" data-q="' + v[0] + '" aria-pressed="' + (pref.q === v[0]) + '">' + v[1] + '</button>';
      }).join('') + '</div>' +
      '<p class="md-set-note set-gap">かくだい（いまの 番の 人に 近づく 大きさ）：</p>' +
      '<div class="md-set-waits">' + [['l', 'おおきく'], ['m', 'ふつう'], ['s', 'ひろく']].map(function (v) {
        return '<button type="button" class="md-set-wait" data-zoom="' + v[0] + '" aria-pressed="' + (pref.zoom === v[0]) + '">' + v[1] + '</button>';
      }).join('') + '</div>' +
      '<p class="md-set-note set-gap">けしき（すくない：おもな 目印と 川だけ／ふつう：線路から はなれた ところに 木や 山も 少し）：</p>' +
      '<div class="md-set-waits">' + [['few', 'すくない'], ['some', 'ふつう']].map(function (v) {
        return '<button type="button" class="md-set-wait" data-scene="' + v[0] + '" aria-pressed="' + (pref.scene === v[0]) + '">' + v[1] + '</button>';
      }).join('') + '</div>' +
      // ばんの すすみかた
      '<h3 class="md-set-h set-h2">ばんの すすみかた</h3>' +
      '<p class="md-set-note">「〇〇の ばん」を 画面の まんなかに 出しておく じかん：</p>' +
      secRow('tsec', [1, 2, 3, 4, 5], pref.turnSec) +
      '<p class="md-set-note set-gap">まわっている サイコロが、タップ しなくても じどうで とまる までの じかん：</p>' +
      secRow('ssec', [3, 4, 5, 6, 7, 8, 9, 10], pref.stopSec) +
      // こえ
      '<h3 class="md-set-h set-h2">こえで サイコロ</h3>' +
      '<p class="md-set-note">この 大きさを こえた こえで サイコロを ふったり、とめたり します（ほかの 教材と 共通の せってい）。数が 小さい ほど 小さな こえで ふれます。まわりの 音で かってに ふれる ときは 大きく して ください。</p>' +
      '<div class="md-set-waits set-th"><button type="button" class="md-set-wait" data-th="-1">ちいさい こえでも</button>' +
      '<b class="set-th-v">' + Math.round((koe ? koe.getThreshold() : (KS ? KS.loadSettings().threshold : 0.5)) * 100) + '</b>' +
      '<button type="button" class="md-set-wait" data-th="1">おおきい こえだけ</button></div>' +
      // め
      '<h3 class="md-set-h set-h2">めで あそぶ</h3>' +
      '<p class="md-set-note">「サイコロを ふる」ボタン（がめんの みぎ）を みつづけると おせます。おすまでに みる じかん：</p>' +
      secRow('mdw', [1, 2, 3, 4], pref.meDwell) +
      '<p class="md-set-note set-gap">わかれみちで、ひだりと みぎを みていた じかんを はかり、ながく みていた ほうに すすみます。はかる じかん：</p>' +
      '<div class="md-set-waits">' + [3, 5, 8].map(function (v) {
        return '<button type="button" class="md-set-wait" data-mesec="' + v + '" aria-pressed="' + (pref.meSec === v) + '">' + v + 'びょう</button>';
      }).join('') + '</div>' +
      '<p class="md-set-note set-gap">みている ほうの ボタンを ひからせる：</p>' +
      '<div class="md-set-waits"><button type="button" class="md-set-wait" data-meshow="1" aria-pressed="' + pref.meShow + '">ひからせる</button>' +
      '<button type="button" class="md-set-wait" data-meshow="0" aria-pressed="' + !pref.meShow + '">ひからせない</button></div>' +
      (window.Shisen ? '<p class="md-set-note set-gap">「あわせる」で 1つの まるを みる じかん：</p><div class="md-set-waits" data-ss-row>' +
        Shisen.CAL_SECS.map(function (v) { return '<button type="button" class="md-set-wait" data-ss-cal="' + v + '">' + v + 'びょう</button>'; }).join('') + '</div>' +
        '<div class="set-row"><button type="button" class="md-set-wait" id="setEyeTest">しせんテスト</button></div>' : '');
    if (window.Shisen && Shisen.renderCalButtons) Shisen.renderCalButtons();
  }
  var has3d = !!(window.SugoMap3D && SugoMap3D.supported());
  function secRow(key, list, cur) {
    return '<div class="md-set-waits">' + list.map(function (v) {
      return '<button type="button" class="md-set-wait" data-' + key + '="' + v + '" aria-pressed="' + (cur === v) + '">' + v + 'びょう</button>';
    }).join('') + '</div>';
  }
  setSec.mondaiRender = renderSettings;
  setSec.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('[data-ss-cal]')) return;   // shisen.js が 保存する
    var th = t.closest('[data-th]');
    if (th) {
      if (!KS) return;
      var cur = koe ? koe.getThreshold() : KS.loadSettings().threshold;
      var v = Math.min(0.9, Math.max(0.1, Math.round((cur + 0.05 * Number(th.getAttribute('data-th'))) * 100) / 100));
      if (koe) koe.setThreshold(v);
      KS.saveSettings({ threshold: v });
      renderSettings();
      return;
    }
    var ms = t.closest('[data-mesec]');
    if (ms) { pref.meSec = Number(ms.getAttribute('data-mesec')); savePref(); renderSettings(); return; }
    var vw = t.closest('[data-view]');
    if (vw) { pref.view = vw.getAttribute('data-view'); savePref(); renderSettings(); return; }
    var qq = t.closest('[data-q]');
    if (qq) { pref.q = qq.getAttribute('data-q'); savePref(); renderSettings(); return; }
    var zz = t.closest('[data-zoom]');
    if (zz) { pref.zoom = zz.getAttribute('data-zoom'); savePref(); renderSettings(); return; }
    var sc = t.closest('[data-scene]');
    if (sc) { pref.scene = sc.getAttribute('data-scene'); savePref(); renderSettings(); return; }
    var ts = t.closest('[data-tsec]');
    if (ts) { pref.turnSec = Number(ts.getAttribute('data-tsec')); savePref(); renderSettings(); return; }
    var ss = t.closest('[data-ssec]');
    if (ss) { pref.stopSec = Number(ss.getAttribute('data-ssec')); savePref(); renderSettings(); return; }
    var dw = t.closest('[data-mdw]');
    if (dw) { pref.meDwell = Number(dw.getAttribute('data-mdw')); savePref(); renderSettings(); return; }
    var sh = t.closest('[data-meshow]');
    if (sh) { pref.meShow = sh.getAttribute('data-meshow') === '1'; savePref(); renderSettings(); return; }
    if (t.closest('#setEyeTest')) {
      if (!eye) { toast('この ブラウザでは カメラが つかえません'); return; }
      useCam(function () {
        Shisen.openTest(eye, { speak: true, onClose: function () { if (!G && eye.isRunning()) eye.stop(); } });
      });
      return;
    }
    if (t.closest('#setReset')) {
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
  // 2本の レールと まくら木（2D）
  var GAUGE = 5.5, TIE = 11, TIE_GAP = 13;
  function qAt(cv, t) {
    var u = 1 - t;
    return {
      x: u * u * cv.a.x + 2 * u * t * cv.c.x + t * t * cv.b.x,
      y: u * u * cv.a.y + 2 * u * t * cv.c.y + t * t * cv.b.y,
      dx: 2 * u * (cv.c.x - cv.a.x) + 2 * t * (cv.b.x - cv.c.x),
      dy: 2 * u * (cv.c.y - cv.a.y) + 2 * t * (cv.b.y - cv.c.y)
    };
  }
  function f1(v) { return Math.round(v * 10) / 10; }
  function trackOf(cv) {
    var len = Math.hypot(cv.c.x - cv.a.x, cv.c.y - cv.a.y) + Math.hypot(cv.b.x - cv.c.x, cv.b.y - cv.c.y);
    var n = Math.max(8, Math.ceil(len / 8)), L = '', R = '', ties = '';
    for (var i = 0; i <= n; i++) {
      var q = qAt(cv, i / n), m = Math.hypot(q.dx, q.dy) || 1;
      var nx = -q.dy / m, ny = q.dx / m;
      L += (i ? 'L' : 'M') + f1(q.x + nx * GAUGE) + ' ' + f1(q.y + ny * GAUGE);
      R += (i ? 'L' : 'M') + f1(q.x - nx * GAUGE) + ' ' + f1(q.y - ny * GAUGE);
    }
    var nt = Math.max(2, Math.round(len / TIE_GAP));
    for (var k = 0; k <= nt; k++) {
      var p = qAt(cv, k / nt), mm = Math.hypot(p.dx, p.dy) || 1;
      var tx = -p.dy / mm * TIE, ty = p.dx / mm * TIE;
      ties += 'M' + f1(p.x + tx) + ' ' + f1(p.y + ty) + 'L' + f1(p.x - tx) + ' ' + f1(p.y - ty);
    }
    return { rails: L + R, ties: ties };
  }
  // 分かれ道・合流の 駅に ポイント（てんてつき）の しるし
  var pointSpots = [];
  function pointsSvg(board) {
    var outs = {}, ins = {};
    pointSpots = [];
    board.lines.forEach(function (l) {
      var cv = l.curve;
      (outs[l.from] = outs[l.from] || []).push({ x: cv.c.x - cv.a.x, y: cv.c.y - cv.a.y });
      (ins[l.to] = ins[l.to] || []).push({ x: cv.c.x - cv.b.x, y: cv.c.y - cv.b.y });
    });
    var h = '';
    [outs, ins].forEach(function (grp) {
      Object.keys(grp).forEach(function (k) {
        var ds = grp[k];
        if (ds.length < 2 || !M.STATIONS[k]) return;
        var st = M.STATIONS[k];
        var u = ds.slice(0, 2).map(function (d) { var m = Math.hypot(d.x, d.y) || 1; return { x: d.x / m, y: d.y / m }; });
        var bx = u[0].x + u[1].x, by = u[0].y + u[1].y, bm = Math.hypot(bx, by);
        if (bm < 0.2) { bx = -u[0].y; by = u[0].x; bm = 1; }
        bx /= bm; by /= bm;
        // 駅の ふちに ポイントの マーク（まっすぐの 線路から 1本 分かれる 形）
        // マスや ほかの しるしに かさならない むきを さがす（分かれる むきから すこしずつ ずらす）
        var R = 34, base = Math.atan2(by, bx), px = 0, py = 0, a0 = base;
        var tries = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4];
        for (var ti = 0; ti < tries.length; ti++) {
          a0 = base + tries[ti];
          px = st.x + Math.cos(a0) * (R + 18); py = st.y + Math.sin(a0) * (R + 18);
          var clear = Object.keys(board.squares).every(function (id) {
            var q = board.squares[id];
            return q.kind === 'station' || Math.hypot(q.x - px, q.y - py) > (q.kind === 'shin' ? 27 : 18) + 15;
          }) && pointSpots.every(function (c) { return Math.hypot(c.x - px, c.y - py) > 32; });
          if (clear) break;
          if (ti === tries.length - 1) { a0 = base; px = st.x + Math.cos(a0) * (R + 18); py = st.y + Math.sin(a0) * (R + 18); }
        }
        var ang = a0 * 180 / Math.PI + 90;
        pointSpots.push({ x: px, y: py, r: 16 });
        h += '<g class="pt-sign" transform="translate(' + f1(px) + ' ' + f1(py) + ') rotate(' + f1(ang) + ')">' +
          '<circle r="14" class="pt-bg"/>' +
          '<path d="M-9 6h12M-9 0h13M-9 -6h16" class="pt-tie"/>' +
          '<path d="M-6 9V-10M0 9V-10M-6 4Q-5 -5 6 -10M0 4Q1 -2 9 -6" class="pt-rail"/></g>';
      });
    });
    return h;
  }
  function kindIcon(kind) {
    var K = M.KINDS[kind];
    if (K.short) return '<text class="sq-t" y="1">' + K.short + '</text>';
    if (kind === 'again') return '<rect x="-8" y="-8" width="16" height="16" rx="4" fill="#fffdf7" stroke="#3d3a35" stroke-width="2.4"/><circle r="2.6" fill="#3d3a35"/>';
    if (kind === 'rest') return '<text class="sq-t sq-z" y="1">zz</text>';
    if (kind === 'shin') return SHIN_ICON;
    return '';
  }
  // しんかんせん マスの しるし（よこから 見た しんかんせんの はな）
  var SHIN_ICON = '<g class="shin-ic"><path d="M-15 8 V-2 Q-15 -6 -11 -6 H-1 C7 -6 12 0 15 8 Z" fill="#fbfbf8" stroke="#3d3a35" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M-14.5 -1 H11.5 L13 2.5 H-14.5 Z" fill="#2f9bd6"/><path d="M-14.5 2.5 H13 L13.8 4.5 H-14.5 Z" fill="#f2c230"/>' +
    '<path d="M0 -4.5 Q6 -4 8.5 -0.5 H0 Z" fill="#2c3440"/><path d="M-16 11 H16" stroke="#7a746a" stroke-width="2.4" stroke-linecap="round"/></g>';
  // ひらいた なめらかな 線（川）
  function openPath(pts) {
    var n = pts.length, d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < n - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      d += ' C' + f1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d;
  }
  // おもな 目印の 絵（形の ふんいきだけ。ロゴや 看板は 入れない）。足もとが y=18 くらい
  var INK2 = ' stroke="#6b665d" stroke-width="2" stroke-linejoin="round"';
  function lmIcon(id) {
    if (id === 'tower') return '<path d="M0 -40V-30" stroke="#6b665d" stroke-width="2"/><path d="M-7 18L-2 -30H2L7 18Z" fill="#f2c4bc"' + INK2 + '/>' +
      '<path d="M-5 0H5M-3.6 -12H3.6" stroke="#fffdf7" stroke-width="3"/><ellipse cx="0" cy="-17" rx="8" ry="3.5" fill="#fffdf7"' + INK2 + '/>';
    if (id === 'pagoda') {
      var s = '<path d="M0 -36V-26" stroke="#6b665d" stroke-width="2"/>';
      for (var i = 0; i < 5; i++) {
        var y = 14 - i * 9, w = 16 - i * 1.8;
        s += '<rect x="' + f1(-w + 5) + '" y="' + (y - 1) + '" width="' + f1((w - 5) * 2) + '" height="6" fill="#e3b8a5"/>' +
          '<path d="M' + f1(-w) + ' ' + y + 'H' + f1(w) + 'L' + f1(w - 4) + ' ' + (y - 4) + 'H' + f1(-w + 4) + 'Z" fill="#a8857a"' + INK2 + '/>';
      }
      return s + '<rect x="-8" y="13" width="16" height="5" fill="#e3b8a5"' + INK2 + '/>';
    }
    if (id === 'falls') return '<path d="M-16 18V-14Q-16 -18 -12 -18H12Q16 -18 16 -14V18Z" fill="#cbbfae"' + INK2 + '/>' +
      '<rect x="-5" y="-18" width="10" height="34" fill="#e4f2fa"/><path d="M-2 -14V12M2 -10V14" stroke="#a9d1ea" stroke-width="1.6"/>' +
      '<ellipse cx="0" cy="17" rx="11" ry="3.5" fill="#e4f2fa"' + INK2 + '/>';
    if (id === 'nantai') return '<path d="M-38 18L-6 -26Q0 -31 6 -26L38 18Z" fill="#c8d6b6"' + INK2 + '/><path d="M-12 -14L-6 -26Q0 -31 6 -26L12 -14L4 -18L0 -13L-5 -18Z" fill="#eef0e8"/>';
    if (id === 'nasudake') return '<path d="M-30 18L-8 -16H8L30 18Z" fill="#d1cab6"' + INK2 + '/>' +
      '<circle cx="3" cy="-24" r="5" fill="#f4f3ee"/><circle cx="9" cy="-31" r="6" fill="#f4f3ee"/><circle cx="16" cy="-37" r="5" fill="#f4f3ee"/>';
    if (id === 'gakko') return '<path d="M-20 -10Q0 -20 20 -10L18 -5H-18Z" fill="#a8857a"' + INK2 + '/><rect x="-14" y="-5" width="28" height="4" fill="#c9a48a"' + INK2 + '/>' +
      '<rect x="-13" y="-1" width="5" height="19" fill="#d8bfa6"' + INK2 + '/><rect x="8" y="-1" width="5" height="19" fill="#d8bfa6"' + INK2 + '/>';
    if (id === 'kiln') {
      var k = '';
      for (var j = 0; j < 4; j++) {
        var x0 = -26 + j * 13, yb = 18 - j * 5;
        k += '<path d="M' + x0 + ' ' + yb + 'V' + (yb - 6) + 'Q' + (x0 + 7) + ' ' + (yb - 18) + ' ' + (x0 + 14) + ' ' + (yb - 6) + 'V' + yb + 'Z" fill="#d6ad8c"' + INK2 + '/>' +
          '<path d="M' + (x0 + 4) + ' ' + yb + 'Q' + (x0 + 7) + ' ' + (yb - 6) + ' ' + (x0 + 10) + ' ' + yb + 'Z" fill="#8a6a55"/>';
      }
      return k;
    }
    return '';
  }
  // けしき：川・湖・おもな 目印（「ふつう」の ときは 線路から はなれた ところに 山と 木も 少し）
  function sceneSvg(board, lm, mini) {
    var h = '';
    if (!mini && pref.scene === 'some') h += extrasSvg(board, lm);
    M.DECOR.rivers.forEach(function (r) { h += '<path class="river" d="' + openPath(r.pts) + '"/>'; });
    var lk = M.DECOR.lake;
    h += '<ellipse class="lake" cx="' + lk.x + '" cy="' + lk.y + '" rx="' + lk.rx + '" ry="' + lk.ry + '"/>';
    M.DECOR.landmarks.forEach(function (m) {
      var at = lm[m.id];
      h += '<g class="lm" transform="translate(' + at.x + ' ' + at.y + ')' + (mini ? ' scale(1.6)' : '') + '">' + lmIcon(m.id) + '</g>';
    });
    if (mini) return h;
    // 名前（小さく ひかえめに）
    M.DECOR.landmarks.forEach(function (m) {
      var at = lm[m.id];
      if (m.id === 'falls') return;   // たきの 名前は 湖と いっしょに
      h += '<text class="lm-name" x="' + at.x + '" y="' + (m.up ? at.y - 36 : at.y + 38) + '" text-anchor="middle">' + esc(m.name) + '</text>';
    });
    h += '<text class="lm-name" x="' + lk.x + '" y="' + (lk.y + lk.ry + 20) + '" text-anchor="middle"><tspan x="' + lk.x + '">けごんの たき</tspan><tspan x="' + lk.x + '" dy="19">' + esc(lk.name) + '</tspan></text>';
    M.DECOR.rivers.forEach(function (r, i) {
      var at = lm.rivers[i];
      if (at) h += '<text class="lm-name lm-river" x="' + at.x + '" y="' + (at.y + 6) + '" text-anchor="middle">' + esc(r.name) + '</text>';
    });
    return h;
  }
  // けしき「ふつう」：線路・駅・マスから はなれた ところだけに、うすい 山と 木を 少し
  function extrasSvg(board, lm) {
    var ex = M.sceneExtras(board, lm), h = '';
    ex.mountains.forEach(function (m) {
      var w = 40 * m.s, ht = 28 * m.s;
      h += '<path class="mt" d="M' + f1(m.x - w) + ' ' + f1(m.y + ht / 2) + ' L' + m.x + ' ' + f1(m.y - ht / 2) + ' L' + f1(m.x + w) + ' ' + f1(m.y + ht / 2) + 'Z"/>';
    });
    ex.trees.forEach(function (t) {
      h += '<g class="tree" transform="translate(' + t.x + ' ' + t.y + ')"><path d="M0 -16L10 4H-10Z"/><path d="M0 -6L12 12H-12Z"/></g>';
    });
    return h;
  }
  function drawMap(board) {
    var h = '';
    // 駅の 名前 → 目印 の じゅんに 置き場所を きめる（駅の 名前が だいじ）
    var pointsH = pointsSvg(board);
    var place = placeNames(board);
    var lm = M.placeLandmarks(board, place.rects.concat(pointSpots.map(function (c) { return { x0: c.x - c.r, x1: c.x + c.r, y0: c.y - c.r, y1: c.y + c.r }; })));
    G.lm = lm;
    G.nameDir = {};
    M.ORDER.forEach(function (k) { G.nameDir[k] = place[k].d; });
    h += '<path class="pref" d="' + smoothPath(M.OUTLINE) + '"/>';
    h += sceneSvg(board, lm, false);
    // つかわない 線路（うすく）
    var onRoute = {};
    board.lines.forEach(function (l) { onRoute[l.from + '|' + l.to] = onRoute[l.to + '|' + l.from] = true; });
    M.LINES.forEach(function (l) {
      if (onRoute[l[0] + '|' + l[1]]) return;
      h += '<path class="rail-off" d="' + curveD(M.curveOf(l[0], l[1])) + '"/>';
    });
    // つかう 線路（じゃり・まくら木・2本の レール）
    var tr = board.lines.map(function (l) { return trackOf(l.curve); });
    h += '<g class="track">' +
      board.lines.map(function (l) { return '<path class="rail-bed" d="' + curveD(l.curve) + '"/>'; }).join('') +
      '<path class="rail-tie" d="' + tr.map(function (t) { return t.ties; }).join('') + '"/>' +
      '<path class="rail" d="' + tr.map(function (t) { return t.rails; }).join('') + '"/></g>';
    h += '<g id="hiLayer"></g>';
    // マス
    Object.keys(board.squares).forEach(function (id) {
      var s = board.squares[id];
      if (s.kind === 'station') return;
      if (s.kind === 'shin') {
        // しんかんせん マス：大きめで、水色の 光る わ
        h += '<g class="sq k-shin" data-id="' + esc(id) + '" transform="translate(' + s.x + ' ' + s.y + ')">' +
          '<circle class="shin-halo" r="27"/><circle r="21"/><g transform="scale(1.1)">' + SHIN_ICON + '</g></g>';
        return;
      }
      h += '<g class="sq k-' + s.kind + '" data-id="' + esc(id) + '" transform="translate(' + s.x + ' ' + s.y + ')">' +
        '<circle r="17"/>' + kindIcon(s.kind) + '</g>';
    });
    // ゴールの 駅の しるし（ゆっくり 光る わ）
    var gs = M.STATIONS[board.goal];
    h += '<g class="goal-mark" transform="translate(' + gs.x + ' ' + gs.y + ')"><circle class="goal-halo" r="62"/><circle class="goal-ring" r="50"/></g>';
    // 駅（名前は マス・駅・ポイントの しるしに かさならない ところに 置く）
    M.ORDER.forEach(function (k) {
      var st = M.STATIONS[k];
      var used = !!board.used[k];
      var tag = k === board.start ? 'スタート' : k === board.goal ? 'ゴール' : '';
      var R = used ? 34 : 22;
      var pl = place[k], lx = pl.lx, ly = pl.ly, anchor = pl.anchor;
      var nameSvg = st.lines
        ? st.lines.map(function (t, i) { return '<tspan x="' + lx + '" dy="' + (i ? Math.round(pl.fs * 1.07) : 0) + '">' + esc(t) + '</tspan>'; }).join('')
        : esc(st.kana);
      var tg = place['tag:' + k] || { x: 0, y: -R - 26 }, tx = tg.x, ty = tg.y;
      h += '<g class="st' + (used ? ' is-used' : ' is-off') + (tag ? ' is-end' : '') + '" data-id="' + k + '" transform="translate(' + st.x + ' ' + st.y + ')">' +
        '<circle class="st-c" r="' + R + '"/>' +
        '<g transform="translate(' + (-R * 0.78) + ' ' + (-R * 0.78) + ') scale(' + (R * 1.56 / 100) + ')">' + A.itemBody(st.items[0]) + '</g>' +
        '<text class="st-name" x="' + lx + '" y="' + ly + '" text-anchor="' + anchor + '">' + nameSvg + '</text>' +
        (tag ? '<g class="st-tagg" transform="translate(' + tx + ' ' + ty + ')"><rect class="st-tag' + (k === board.goal ? ' is-goal' : '') + '" x="-58" y="-22" width="116" height="40" rx="20"/>' +
          '<text class="st-tag-t" y="8" text-anchor="middle">' + tag + '</text></g>' : '') +
        '</g>';
    });
    h += '<g class="points">' + pointsH + '</g>';
    h += '<g id="pieces"></g>';
    mapEl.innerHTML = h;
    drawMini(board);
  }

  // ---------- 左上の 小さい 全体マップ ----------
  // すべての 人の いる ところと ゴールを しるしで 出す。タップすると 少しの あいだ 大きく なる
  var miniEl = $('miniMap'), miniSvg = $('miniSvg'), miniTimer = 0;
  function drawMini(board) {
    var h = '<path class="mini-pref" d="' + smoothPath(M.OUTLINE) + '"/>';
    h += '<g class="mini-scene">' + sceneSvg(board, G.lm || M.placeLandmarks(board), true) + '</g>';
    h += '<g class="mini-rail">' + board.lines.map(function (l) { return '<path d="' + curveD(l.curve) + '"/>'; }).join('') + '</g>';
    M.ORDER.forEach(function (k) {
      if (!board.used[k]) return;
      var st = M.STATIONS[k];
      h += '<circle class="mini-st" cx="' + st.x + '" cy="' + st.y + '" r="16"/>';
    });
    Object.keys(board.squares).forEach(function (id) {
      var q = board.squares[id];
      if (q.kind === 'shin') h += '<circle class="mini-shin" cx="' + q.x + '" cy="' + q.y + '" r="15"/>';
    });
    var gs = M.STATIONS[board.goal];
    h += '<g class="mini-goal" transform="translate(' + gs.x + ' ' + gs.y + ')"><circle r="44"/><path d="M-4 -30 V-92 L46 -78 L-4 -64" class="mini-flag"/></g>';
    h += '<g id="miniP"></g>';
    miniSvg.innerHTML = h;
  }
  function drawMiniPieces() {
    var lay = $('miniP');
    if (!lay || !G) return;
    var bySq = {};
    G.players.forEach(function (p, i) { (bySq[p.pos] = bySq[p.pos] || []).push(i); });
    var order = G.players.map(function (p, i) { return i; }).filter(function (i) { return i !== G.turn; }).concat([G.turn]);
    lay.innerHTML = order.map(function (i) {
      var p = G.players[i], sq = G.board.squares[p.pos], list = bySq[p.pos];
      var off = OFFS[Math.min(list.length, 4) - 1][Math.min(list.indexOf(i), 3)];
      var me = i === G.turn && !G.over && !p.done;
      return '<g class="mini-p' + (me ? ' is-turn' : '') + '" transform="translate(' + (sq.x + off[0] * 1.6) + ' ' + (sq.y + off[1] * 1.6) + ')">' +
        (me ? '<circle class="mini-p-halo" r="58" fill="' + who(p).fill + '"/>' : '') +
        '<circle r="' + (me ? 34 : 24) + '" fill="' + who(p).fill + '" stroke="#fffdf7" stroke-width="' + (me ? 9 : 6) + '"/></g>';
    }).join('');
  }
  miniEl.addEventListener('click', function () {
    clearTimeout(miniTimer);
    var big = !miniEl.classList.contains('is-big');
    miniEl.classList.toggle('is-big', big);
    miniEl.setAttribute('aria-expanded', String(big));
    if (big) { SND.fx('press'); miniTimer = setTimeout(function () { miniEl.classList.remove('is-big'); miniEl.setAttribute('aria-expanded', 'false'); }, 5000); }
  });

  // 駅の 名前の 置き場所を きめる：もとの むき → みぎ・ひだり・した・うえ（すこしずつ はなす）の じゅんに ためして、
  // マス・駅の まる・ポイントの しるし・ほかの 名前に かさならない ところに する
  function placeNames(board) {
    var circles = [], rects = [], out = {};
    Object.keys(board.squares).forEach(function (id) {
      var q = board.squares[id];
      if (q.kind !== 'station') circles.push({ x: q.x, y: q.y, r: q.kind === 'shin' ? 28 : 20 });
    });
    M.ORDER.forEach(function (k) { var st = M.STATIONS[k]; circles.push({ x: st.x, y: st.y, r: (board.used[k] ? 34 : 22) + 4 }); });
    pointSpots.forEach(function (c) { circles.push(c); });
    // 目印のうち 場所が きまって いる もの（湖の まわり）
    M.DECOR.landmarks.forEach(function (m) { if (m.fixed) { circles.push({ x: m.x, y: m.y, r: 26 }); rects.push(M.lmLabelRect(m, m.x, m.y)); } });
    // 湖と その 名前
    var lk = M.DECOR.lake;
    circles.push({ x: lk.x, y: lk.y, r: lk.ry + 4 }, { x: lk.x - lk.rx * 0.6, y: lk.y, r: lk.ry }, { x: lk.x + lk.rx * 0.6, y: lk.y, r: lk.ry });
    rects.push({ x0: lk.x - 62, x1: lk.x + 62, y0: lk.y + lk.ry + 4, y1: lk.y + lk.ry + 46 });
    function hitAll(r) { return circles.filter(function (c) { return hitC(r, c); }).length + rects.filter(function (q) { return hitR(r, q); }).length * 2; }
    // スタート・ゴールの ふだ（うえ・ひだり・みぎ・した の うち、かさならない ところ）
    [board.start, board.goal].forEach(function (k) {
      var st = M.STATIONS[k], best = null;
      [[0, -34 - 26], [-34 - 66, 0], [34 + 66, 0], [0, 34 + 30]].forEach(function (o, i) {
        var r = { x0: st.x + o[0] - 60, x1: st.x + o[0] + 60, y0: st.y + o[1] - 24, y1: st.y + o[1] + 20 };
        var sc = hitAll(r) * 10 + i;
        if (!best || sc < best.sc) best = { sc: sc, r: r, o: o };
      });
      rects.push(best.r);
      out['tag:' + k] = { x: best.o[0], y: best.o[1] };
    });
    function hitC(r, c) {
      var nx = Math.max(r.x0, Math.min(c.x, r.x1)), ny = Math.max(r.y0, Math.min(c.y, r.y1));
      return Math.hypot(nx - c.x, ny - c.y) < c.r;
    }
    function hitR(a, b) { return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1; }
    var order = M.ORDER.filter(function (k) { return board.used[k]; }).concat(M.ORDER.filter(function (k) { return !board.used[k]; }));
    order.forEach(function (k) {
      var st = M.STATIONS[k], used = !!board.used[k], R = used ? 34 : 22, fs = used ? 30 : 23;
      var lines = st.lines || [st.kana], nl = lines.length;
      var tw = Math.max.apply(null, lines.map(function (t) { return t.length; })) * fs + 8, th = nl * fs * 1.07 + 6;
      var pref = st.lx < 0 ? 'l' : st.lx > 0 ? 'r' : st.ly < 0 ? 't' : 'b';
      var sides = [pref].concat(['r', 'l', 'b', 't', 'tr', 'br', 'tl', 'bl'].filter(function (d) { return d !== pref; }));
      var best = null;
      [0, 14, 28, 46].forEach(function (gap) {
        sides.forEach(function (d) {
          var cx = 0, cy = 0;   // 名前の まんなか
          var hx = R * 0.75 + 6 + gap + tw / 2, hy = R * 0.75 + 4 + gap + th / 2;
          if (d === 'r') cx = R + 8 + gap + tw / 2;
          else if (d === 'l') cx = -(R + 8 + gap + tw / 2);
          else if (d === 'b') cy = R + 6 + gap + th / 2;
          else if (d === 't') cy = -(R + 6 + gap + th / 2);
          else { cx = d[1] === 'r' ? hx : -hx; cy = d[0] === 'b' ? hy : -hy; }
          var r = { x0: st.x + cx - tw / 2, x1: st.x + cx + tw / 2, y0: st.y + cy - th / 2, y1: st.y + cy + th / 2 };
          // かさなる 数（少ない ほど よい。とおい ほど、もとの むきから はなれる ほど すこし わるい）
          var bad = circles.filter(function (c) { return hitC(r, c); }).length + rects.filter(function (q) { return hitR(r, q); }).length * 2;
          var score = bad * 100 + gap + (d === pref ? 0 : d.length === 1 ? 6 : 12);
          if (!best || score < best.score) best = { d: d, cx: cx, cy: cy, r: r, score: score };
        });
      });
      rects.push(best.r);
      var anchor = 'middle', lx = best.cx;
      // 1行め の ベースライン
      var ly = best.cy - th / 2 + fs * 0.9 + 3;
      out[k] = { lx: lx, ly: ly, anchor: anchor, fs: fs, nl: nl, d: best.d };
    });
    out.rects = rects;
    return out;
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
      var vk = trainOf(p).id;
      if (el && el.getAttribute('data-v') !== vk) { el.remove(); el = null; }
      if (!el) {
        el = document.createElementNS(NS, 'g');
        el.setAttribute('data-p', i);
        el.setAttribute('class', 'piece');
        el.setAttribute('data-v', vk);
        var a = who(p);
        // でんしゃ（よこから 見た 絵）と 運転士。下の まるい 台の 色で だれの コマか わかる
        el.innerHTML = '<g class="piece-in"><circle class="piece-glow" r="48" fill="' + a.fill + '"/><circle class="piece-ring" r="38" fill="none" stroke="' + a.fill + '"/>' +
          '<circle r="30" fill="' + a.light + '" stroke="' + a.fill + '" stroke-width="5"/>' +
          '<g transform="translate(-37 -22) scale(0.37)">' + TR.sideBody(trainOf(p).id, drvBody(p), a.fill) + '</g></g>';
        layer.insertBefore(el, layer.firstChild);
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
    drawMiniPieces();
    if (V3) V3.layout(G.players, G.turn);
  }

  // 分かれ道の とき、それぞれの 道を 色で 目立たせる
  function highlightWays(ways) {
    if (V3) V3.highlight(ways);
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
        '<span class="pl-main"><b class="pl-name">' + umark(q) + esc(whoText(q)) + cpuTag(q) + '</b>' +
        '<span class="pl-where">' + esc(placeText(q)) + '</span>' +
        (q.shin && !q.done ? '<span class="pl-shin">しんかんせん あと ' + (q.shinLeft | 0) + 'かい</span>' : '') + '</span>' +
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
        var rest = G && G.fast ? 500 : Math.max(600, (opts.min || 2200) - (Date.now() - t0));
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
  // ---------- 1かいの ばんの ながれ ----------
  // 1 だれの ばん（まんなかに 大きく）→ 2 地図で いまの ばしょ → 3「サイコロを ふる」ボタン →
  // 4 みぎしたで サイコロが まわる → 5 まんなかへ ころがる → 6 でた め
  function noop() {}
  var bannerLayer = $('bannerLayer'), bannerEl = $('banner');
  var bannerSkip = null, bannerAt = 0;
  bannerLayer.addEventListener('click', function () {
    if (bannerSkip && Date.now() - bannerAt > 600) { var f = bannerSkip; bannerSkip = null; f(); }
  });
  // 1 だれの ばん：よみあげの Promise を かえす（おわってから こえを きく ため）
  async function showBanner(p) {
    var g = G;
    var a = who(p);
    bannerEl.innerHTML = trainSvg(p, 'tr-side banner-train') + '<span class="banner-t">' + umark(p) + esc(whoText(p)) + 'の ばん</span>' + cpuTag(p);
    bannerEl.style.setProperty('--pc', a.fill);
    bannerEl.style.setProperty('--pl', a.light);
    bannerLayer.classList.remove('is-out');
    bannerLayer.hidden = false;
    bannerAt = Date.now();
    SND.fx('turn');
    var spoken = say(whoText(p) + 'さんの ばん だよ' + (p.cpu ? '。コンピュータが ふるよ' : ''));
    spoken.catch(noop);
    var ms = G.fast ? 900 : pref.turnSec * 1000;
    await new Promise(function (res) {
      bannerSkip = res;
      setTimeout(function () { if (bannerSkip === res) { bannerSkip = null; res(); } }, ms);
    });
    bannerSkip = null;
    live(g);
    bannerLayer.classList.add('is-out');   // しずかに きえる
    await wait(350);
    bannerLayer.hidden = true;
    return spoken;
  }

  // 3「サイコロを ふる」ボタン
  var rollArea = $('rollArea'), rollBtn = $('rollBtn'), rollNote = $('rollNote'), rollRing = $('rollRing');
  var rollWaiter = null;
  rollBtn.addEventListener('click', function () {
    if (!rollWaiter || rollArea.classList.contains('is-cpu')) return;
    var f = rollWaiter; rollWaiter = null;
    SND.unlock(); unlockSpeech();
    f();
  });
  // めで おす：みぎ（ボタンの ある ほう）を みつづけると、ボタンの まわりの わが たまる
  var GZ = { raf: 0 };
  function gazeDwell(onDone) {
    var need = pref.meDwell, acc = 0, last = performance.now(), msg = '';
    function setMsg(m) { if (m !== msg) { msg = m; rollNote.textContent = m; } }
    function tick(t) {
      GZ.raf = requestAnimationFrame(tick);
      var dt = Math.min(0.1, Math.max(0, (t - last) / 1000));
      last = t;
      if (!eye || !eye.isRunning()) { setMsg('カメラが とまったよ。ゆびで おしてね'); return; }
      var st = eye.getStatus();
      if (st === 'loading') { setMsg('じゅんびしています…'); return; }
      var d = st === 'ok' ? eye.getDir() : null;
      if (d === 'right') acc += dt; else acc = Math.max(0, acc - dt * 1.5);   // めを はなすと すこしずつ へる
      rollArea.classList.toggle('is-look', d === 'right' && pref.meShow);
      rollRing.style.strokeDashoffset = (100 - Math.min(1, acc / need) * 100).toFixed(1);
      setMsg(st === 'dark' ? 'へやを あかるく してね' : st === 'noface' ? 'かおが みえないよ' : 'ボタンを みつづけると ふれるよ');
      if (acc >= need) { stopGaze(); onDone(); }
    }
    GZ.raf = requestAnimationFrame(tick);
  }
  function stopGaze() {
    cancelAnimationFrame(GZ.raf);
    GZ.raf = 0;
    rollArea.classList.remove('is-look');
  }
  // 横の らんに 出す ことばと こえの メーター
  function setRollSide(p, text, meter) {
    rollNote.textContent = text;
    $('koeMeter').hidden = !meter;
    $('rollSide').style.setProperty('--pc', who(p).fill);
    $('rollSide').hidden = !text && !meter;
  }
  async function waitRollPress(p, spoken) {
    var g = G;
    var useKoe = !p.cpu && G.koe && koe && koe.isRunning();
    var useEye = !p.cpu && G.me && eye && eye.isRunning();
    rollArea.style.setProperty('--pc', who(p).fill);
    rollArea.classList.toggle('is-cpu', !!p.cpu);
    rollArea.classList.toggle('is-eye', !!useEye);
    rollArea.classList.remove('is-press', 'is-look');
    rollRing.style.strokeDashoffset = '100';
    setRollSide(p, p.cpu ? 'コンピュータが サイコロを ふるよ' : useKoe && useEye ? 'こえ か、ボタンを みつづけて ふろう' : useKoe ? 'こえ でも サイコロを ふれるよ' : useEye ? 'ボタンを みつづけると ふれるよ' : '', useKoe);
    mapEl.classList.add('is-wait');   // いまの コマを はずませる
    if (V3) V3.setWait(true);
    // 大きな マップが いまの 人の ところへ ゆっくり うごいて 近づく
    await zoomIn(p, 1400);
    rollArea.hidden = false;
    await new Promise(function (res) {
      rollWaiter = res;
      var press = function () { if (rollWaiter === res) { rollWaiter = null; res(); } };
      var go = function () {
        if (G !== g || rollWaiter !== res) return;
        if (p.cpu) {
          setTimeout(function () {
            if (rollWaiter !== res) return;
            rollArea.classList.add('is-press');
            setTimeout(press, 250);
          }, G.fast ? 300 : 1200);
        } else {
          if (useKoe) {
            // 読み上げが おわってから きく（iPad の 声を ひろわない ように）
            koe.ignoreFor(500);
            koe.enabled = true;
            SND.duck(true);
            koeWaiter = press;
          }
          if (useEye) gazeDwell(press);
        }
      };
      Promise.resolve(spoken).then(go, go);
    });
    koeWaiter = null;
    if (koe) koe.enabled = false;
    stopGaze();
    live(g);
    hush();
    SND.fx('press');
    mapEl.classList.remove('is-wait');
    if (V3) V3.setWait(false);
    rollArea.hidden = true;
    $('rollSide').hidden = true;
  }

  // 4〜6 サイコロ
  var dieLayer = $('dieLayer'), dieEl = $('die'), dieSpin = $('dieSpin'), dieFace = $('dieFace'), dieHint = $('dieHint'), dieNum = $('dieNum');
  var die2El = $('die2'), die2Spin = $('die2Spin'), die2Face = $('die2Face');   // しんかんせんの ときの 2こめ
  var stopWaiter = null, dieAt = 0;
  var dieTimers = [];
  function clearDieTimers() { dieTimers.forEach(function (t) { clearInterval(t); clearTimeout(t); }); dieTimers = []; }
  dieLayer.addEventListener('click', function () {
    if (stopWaiter && Date.now() - dieAt > 400) { var f = stopWaiter; stopWaiter = null; SND.unlock(); f(); }
  });
  function hideDie() {
    clearDieTimers();
    stopWaiter = null;
    [dieEl, die2El].forEach(function (el) { if (el.getAnimations) el.getAnimations().forEach(function (an) { an.cancel(); }); });
    dieLayer.hidden = true;
  }
  async function spinAndRoll(p, count) {
    var two = count === 2;
    var g = G;
    var useKoe = !p.cpu && G.koe && koe && koe.isRunning();
    var fast = G.fast;
    // みぎした（ボタンの あった ところ）に 出す
    var r = rollBtn.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (!r.width) { var w = mapEl.getBoundingClientRect(); cx = w.right - 110; cy = w.bottom - 110; }
    var dsz = dieEl.getBoundingClientRect().width || 150;
    var c2x = cx - dsz * 1.05;   // 2こめは ひだりどなり
    dieEl.style.left = cx + 'px';
    dieEl.style.top = cy + 'px';
    dieEl.style.setProperty('--pc', who(p).fill);
    die2El.style.left = c2x + 'px';
    die2El.style.top = cy + 'px';
    die2El.hidden = !two;
    [dieEl, die2El].forEach(function (el) { if (el.getAnimations) el.getAnimations().forEach(function (an) { an.cancel(); }); el.style.transform = ''; });
    dieLayer.classList.remove('is-out', 'is-done');
    dieLayer.classList.toggle('is-two', two);
    dieHint.hidden = false;
    dieHint.style.left = cx + 'px';
    dieHint.style.top = cy + 'px';
    dieNum.hidden = true;
    var face = 1 + Math.floor(Math.random() * 6), face2 = 1 + Math.floor(Math.random() * 6);
    dieFace.innerHTML = dieSvg(face);
    die2Face.innerHTML = dieSvg(face2);
    dieSpin.classList.add('is-spin');
    die2Spin.classList.toggle('is-spin', two);
    dieLayer.hidden = false;
    dieAt = Date.now();
    function nextFace() {
      var f = 1 + Math.floor(Math.random() * 5);
      face = f >= face ? f + 1 : f;   // ちがう 目に かえる
      dieFace.innerHTML = dieSvg(face);
      if (two) { var f2 = 1 + Math.floor(Math.random() * 5); face2 = f2 >= face2 ? f2 + 1 : f2; die2Face.innerHTML = dieSvg(face2); }
    }
    try {
      setRollSide(p, useKoe ? 'こえ でも とめられるよ' : '', useKoe);
      dieTimers.push(setInterval(nextFace, 120));
      dieTimers.push(setInterval(function () { SND.fx('karakara'); }, 300));
      SND.fx('karakara');
      // 5 タップ・こえ・じどうで とめる
      await new Promise(function (res) {
        stopWaiter = res;
        var fire = function () { if (stopWaiter === res) { stopWaiter = null; res(); } };
        var ms = p.cpu ? (fast ? 600 : 1600) : pref.stopSec * 1000;
        dieTimers.push(setTimeout(fire, ms));
        if (useKoe) {
          koe.ignoreFor(700);
          koe.enabled = true;
          SND.duck(true);
          koeWaiter = fire;
        }
      });
      koeWaiter = null;
      if (koe) koe.enabled = false;
      live(g);
      $('rollSide').hidden = true;
      dieHint.hidden = true;
      // ころがって いる あいだに 出る目を きめる
      var n = 1 + Math.floor(Math.random() * 6);
      var n2 = two ? 1 + Math.floor(Math.random() * 6) : 0;
      var sep = two ? dsz * 0.95 : 0;   // 2こ ならべる
      var tx = window.innerWidth / 2 + sep - cx, ty = window.innerHeight / 2 - cy;
      var tx2 = window.innerWidth / 2 - sep - c2x;
      var D = fast ? 700 : reduced ? 500 : 1700;
      var HOPS = 3;
      var frames = [], frames2 = [];
      for (var i = 0; i <= 30; i++) {
        var t = i / 30;
        var k = 1 - Math.pow(1 - t, 2);   // だんだん ゆっくり
        var hop = reduced ? 0 : Math.abs(Math.sin(Math.PI * HOPS * t)) * (1 - t) * Math.min(160, window.innerHeight * 0.18);
        var hop2 = reduced ? 0 : Math.abs(Math.sin(Math.PI * HOPS * t + 0.6)) * (1 - t) * Math.min(130, window.innerHeight * 0.15);
        frames.push({ transform: 'translate(' + (tx * k).toFixed(1) + 'px,' + (ty * k - hop).toFixed(1) + 'px)' });
        frames2.push({ transform: 'translate(' + (tx2 * k).toFixed(1) + 'px,' + (ty * k - hop2).toFixed(1) + 'px)' });
      }
      if (dieEl.animate) {
        dieEl.animate(frames, { duration: D, easing: 'linear', fill: 'forwards' });
        if (two) die2El.animate(frames2, { duration: D, easing: 'linear', fill: 'forwards' });
      } else {
        dieEl.style.transform = frames[frames.length - 1].transform;
        die2El.style.transform = frames2[frames2.length - 1].transform;
      }
      // はずむ 音（地面に つく とき）
      if (!reduced && !fast) {
        for (var h = 1; h <= HOPS; h++) {
          (function (v) { dieTimers.push(setTimeout(function () { SND.fx('bounce', v); }, D * h / HOPS - 20)); })(h);
        }
      }
      await wait(D);
      clearDieTimers();
      // 6 でた め：すこし 大きく なって 見せる
      dieSpin.classList.remove('is-spin');
      die2Spin.classList.remove('is-spin');
      face = n;
      dieFace.innerHTML = dieSvg(n);
      if (two) die2Face.innerHTML = dieSvg(n2);
      dieLayer.classList.add('is-done');
      var sum = n + n2;
      // 2こ：「3 ＋ 5 ＝ 8」（ひだりの サイコロが さき）
      dieNum.innerHTML = two ? '<small>' + n2 + ' ＋ ' + n + ' ＝ </small>' + sum : String(n);
      dieNum.style.setProperty('--pc', who(p).fill);
      dieNum.hidden = false;
      SND.fx('roll');
      await Promise.all([say(two ? NUM[n2] + ' と ' + NUM[n] + ' で、' + SUMS[sum] + '！' : NUM[n] + '！'), wait(fast ? 600 : two ? 2000 : 1500)]);
      dieLayer.classList.add('is-out');
      await wait(300);
      return sum;
    } finally {
      clearDieTimers();
      koeWaiter = null;
      if (G === g) hideDie();
    }
  }

  // ---------- 地図の カメラ（すすむ ときに 近づいて おいかける） ----------
  var FULL = { x: 0, y: 0, w: 960, h: 1100 };
  var cam = { x: 0, y: 0, w: 960, h: 1100 }, camRaf = 0, camDone = null;
  function setView(v) {
    cam = v;
    mapEl.setAttribute('viewBox', v.x.toFixed(1) + ' ' + v.y.toFixed(1) + ' ' + v.w.toFixed(1) + ' ' + v.h.toFixed(1));
  }
  // すすむ むき（3マス 先までの むき。分かれ道では 2つの 道の あいだ）
  function aheadOf(p) {
    var s0 = G.board.squares[p.pos], x = 0, y = 0;
    if (!p.done) s0.next.forEach(function (n) {
      var id = n, k = 0;
      while (id && k < 3) { var q = G.board.squares[id]; x += q.x - s0.x; y += q.y - s0.y; if (!q.next.length) break; id = q.next[0]; k++; }
    });
    var m = Math.hypot(x, y);
    return m > 0.5 ? { x: x / m, y: y / m } : { x: 0, y: 0 };
  }
  // 大きな マップ：いまの 人を 中心に 近づく。すすむ ほうの 先が 見える ように、コマは まんなかより すこし 手前
  var ZOOMS = { l: 2.4, m: 1.9, s: 1.5 };
  function camOnP(p) {
    var s = G.board.squares[p.pos], a = aheadOf(p);
    var Z = ZOOMS[pref.zoom] || ZOOMS.m;
    var w = FULL.w / Z, h = FULL.h / Z;
    var cx = s.x + a.x * w * 0.13, cy = s.y + a.y * h * 0.13;
    return { x: Math.max(-w * 0.2, Math.min(FULL.w - w * 0.8, cx - w / 2)), y: Math.max(-h * 0.2, Math.min(FULL.h - h * 0.8, cy - h / 2)), w: w, h: h };
  }
  // うごかす 時間（うごきを へらす 設定の ときは すぐ、はやく すすむ ときは みじかく）
  function camMs(ms) { return reduced ? 0 : G && G.fast ? Math.min(ms, 300) : ms; }
  function camTo(to, ms) {
    cancelAnimationFrame(camRaf);
    if (camDone) { camDone(); camDone = null; }
    var from = cam;
    if (!ms) { setView(to); return Promise.resolve(); }
    return new Promise(function (res) {
      var t0 = performance.now(), done = false;
      function fin() { if (done) return; done = true; if (camDone === fin) camDone = null; res(); }
      camDone = fin;
      function f(now) {
        var k = Math.min(1, (now - t0) / ms);
        var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        setView({ x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e });
        if (k < 1) camRaf = requestAnimationFrame(f); else { camRaf = 0; fin(); }
      }
      camRaf = requestAnimationFrame(f);
      setTimeout(function () { if (!done) { cancelAnimationFrame(camRaf); setView(to); fin(); } }, ms + 400);   // かくれて いる ときも すすむ
    });
  }
  function camFollow() { return !!G && !V3; }

  // ---------- 立体（3D）の 地図（map3d.js） ----------
  var V3 = null;
  function v3Follow() { return !!V3 && !!G && !G.fast && !reduced; }
  // 3D を つかう ときは、three.js を 読みこんで 地図を 作る（だめな ときは へいめんの まま）
  function begin3d(g) {
    if (pref.view !== '3d') return Promise.resolve();
    var S3 = window.SugoMap3D;
    if (!S3 || !S3.supported()) { toast('この iPad では 3D が つかえないので、へいめんで ひょうじします'); return Promise.resolve(); }
    return S3.load().then(function (ok) {
      if (G !== g) return;
      try { V3 = ok ? S3.create($('mapWrap'), G.board, { quality: pref.q, driver: drvBody, zoom: pref.zoom, scene: pref.scene, lm: G.lm, nameDir: G.nameDir }) : null; } catch (e) { console.error(e); V3 = null; }
      if (!V3) { toast('3D が ひょうじ できないので、へいめんで ひょうじします'); return; }
      document.body.classList.add('is-3d');
      drawPieces();
    });
  }
  function end3d() {
    if (V3) { V3.destroy(); V3 = null; }
    document.body.classList.remove('is-3d');
  }
  function stepMs(p) { var b = G && G.fast ? 380 : reduced ? 500 : 800; return p && p.shin ? Math.round(b * 0.6) : b; }

  // ---------- 分かれ道 ----------
  var choiceLayer = $('choiceLayer'), wayL = $('wayL'), wayR = $('wayR');
  var wayWaiter = null;
  [wayL, wayR].forEach(function (b) {
    b.addEventListener('click', function () {
      if (!wayWaiter || choiceLayer.classList.contains('is-cpu')) return;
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
  // めで えらぶ：ひだり・みぎを 見ていた 時間を たして、ながく 見ていた ほうに きめる（どっちかな と 同じ かんがえかた）
  var EM = { raf: 0 };
  function eyeMeasure(onPick) {
    var T = pref.meSec, el = 0, L = 0, R = 0, last = performance.now(), msg = '';
    var fill = $('eyeFill'), txt = $('eyeText');
    $('eyeState').hidden = false;
    function setMsg(m) { if (m !== msg) { msg = m; txt.textContent = m; } }
    function tick(t) {
      EM.raf = requestAnimationFrame(tick);
      var dt = Math.min(0.1, Math.max(0, (t - last) / 1000));
      last = t;
      if (!eye || !eye.isRunning()) { setMsg('カメラが とまったよ。ゆびで えらんでね'); return; }
      var st = eye.getStatus();
      if (st === 'loading') { setMsg('じゅんびしています…'); return; }
      el += dt;
      var d = st === 'ok' ? eye.getDir() : null;
      if (d === 'left') L += dt; else if (d === 'right') R += dt;
      if (pref.meShow) { wayL.classList.toggle('is-look', d === 'left'); wayR.classList.toggle('is-look', d === 'right'); }
      setMsg(st === 'dark' ? 'へやを あかるく してね' : st === 'noface' ? 'かおが みえないよ' : 'いきたい ほうを みてね  ' + Math.max(0, Math.ceil(T - el)));
      fill.style.transform = 'scaleX(' + Math.min(1, el / T) + ')';
      if (el >= T) {
        // どちらも みじかい・ちがいが すくない ときは きめずに もういちど
        var min = Math.min(1.2, T * 0.3);
        if (Math.max(L, R) >= min && Math.abs(L - R) >= Math.min(0.8, T * 0.15)) {
          stopEye();
          onPick(L > R ? 0 : 1);
        } else {
          el = 0; L = 0; R = 0;
          say('もういちど みてね').catch(function () {});
        }
      }
    }
    EM.raf = requestAnimationFrame(tick);
  }
  function stopEye() {
    cancelAnimationFrame(EM.raf);
    EM.raf = 0;
    $('eyeState').hidden = true;
    wayL.classList.remove('is-look');
    wayR.classList.remove('is-look');
  }
  async function chooseWay(p, sq) {
    var g = G;
    var ws = waysOf(sq);
    var useEye = !p.cpu && G.me && eye && eye.isRunning();
    wayL.innerHTML = wayHtml(ws[0], 'l');
    wayR.innerHTML = wayHtml(ws[1], 'r');
    wayL.classList.remove('is-picked'); wayR.classList.remove('is-picked');
    highlightWays(ws);
    choiceLayer.classList.toggle('is-eye', !!useEye);
    choiceLayer.classList.toggle('is-cpu', !!p.cpu);
    $('choiceTitle').textContent = p.cpu ? 'コンピュータが えらぶよ' : useEye ? 'どっちに いく？ みて えらんでね' : 'どっちに いく？';
    choiceLayer.hidden = false;
    SND.fx('choose');
    var sayP = say('わかれみち だよ。ひだりは ' + M.STATIONS[ws[0].station].kana + '、みぎは ' + M.STATIONS[ws[1].station].kana + '。どっちに いく？');
    var pickI = await new Promise(function (res) {
      wayWaiter = res;
      var go = function () {
        if (G !== g || wayWaiter !== res) return;
        if (p.cpu) {
          setTimeout(function () { if (wayWaiter === res) { wayWaiter = null; res(Math.random() < 0.5 ? 0 : 1); } }, 700);
        } else if (useEye) {
          eyeMeasure(function (i) { if (wayWaiter === res) { wayWaiter = null; res(i); } });
        }
      };
      sayP.then(go, go);
    });
    stopEye();
    live(g);
    hush();
    (pickI === 0 ? wayL : wayR).classList.add('is-picked');
    SND.fx('turn');
    say((pickI === 0 ? 'ひだり' : 'みぎ') + '。' + M.STATIONS[ws[pickI].station].kana + 'の ほうに いくよ').catch(function () {});
    await wait(1100);
    choiceLayer.hidden = true;
    highlightWays(null);
    return ws[pickI].first;
  }

  // ---------- うごく ----------
  function stepDelay(p) { var b = G && G.fast ? 200 : reduced ? 260 : 480; return p && p.shin ? Math.round(b * 0.6) : b; }
  // 大きな マップを その人の ところへ（ぜんたいは 左上の 小さい マップで 見る）
  async function zoomIn(p, ms) {
    var g = G;
    if (V3) { await V3.follow(G.players.indexOf(p), camMs(ms || 700)); live(g); return; }
    await camTo(camOnP(p), camMs(ms || 700));
    live(g);
  }
  async function zoomOut() {}
  async function moveForward(p, n) {
    var g = G;
    await zoomIn(p);
    if (!V3 && n > 0) SND.fx(trainOf(p).sound);
    for (var i = 0; i < n; i++) {
      var sq = G.board.squares[p.pos];
      if (p.pos === G.board.goal) break;
      var nx = sq.next[0];
      if (sq.next.length > 1) {
        // 分かれ道：2つの 道の 先が 見える ところで えらぶ
        await zoomIn(p, 500);
        nx = await chooseWay(p, sq);
      }
      live(g);
      var from = p.pos;
      p.pos = nx;
      p.trail.push(nx);
      if (V3) {
        // でんしゃが 線路の 上を 走る（ガタンゴトン）
        trainFx(p, i === 0);
        await V3.step(G.players.indexOf(p), from, nx, stepMs(p));
        live(g);
        drawPieces();
        if (p.pos === G.board.goal) break;
        continue;
      }
      drawPieces();
      if (camFollow()) camTo(camOnP(p), camMs(460));
      SND.fx(p.shin ? 'shinStep' : 'step', p.trail.length);
      await wait(stepDelay(p));
      if (p.pos === G.board.goal) break;
    }
    await zoomOut();
  }
  async function moveBack(p, n) {
    var g = G;
    await zoomIn(p);
    for (var i = 0; i < n; i++) {
      if (p.trail.length <= 1) break;
      var from2 = p.trail.pop();
      p.pos = p.trail[p.trail.length - 1];
      if (V3) {
        trainFx(p, i === 0);
        await V3.step(G.players.indexOf(p), from2, p.pos, stepMs(p));
        live(g);
        drawPieces();
        continue;
      }
      drawPieces();
      if (camFollow()) camTo(camOnP(p), camMs(460));
      SND.fx('step', 12 - p.trail.length % 8);
      await wait(stepDelay(p));
      live(g);
    }
    await zoomOut();
  }

  // 駅に とまった：名産品を 見せて、スタンプを もらう
  async function atStation(p, stId) {
    var st = M.STATIONS[stId];
    var names = st.items.map(function (k) { return A.ITEMS[k].name; });
    var isNew = p.stamps.indexOf(stId) < 0;
    if (isNew) p.stamps.push(stId);
    renderSide();
    SND.fx('station');
    // 3D：駅と 名産品の 看板に すこし 近づいて 見せる
    var looked = false;
    if (V3 && V3.lookStation && G && !G.fast && !reduced) {
      var g = G;
      looked = true;
      await V3.lookStation(stId, 1400); live(g);
      await wait(900); live(g);
    }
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
    if (looked && V3) V3.follow(G.players.indexOf(p), 600);
  }

  // ---------- しんかんせん ----------
  var SHIN_KEY = 'sugoroku-shin';   // のった しんかんせん（ユーザーごと）：{ e5: 2, ... }
  function shinStore(p) { return p.uid && window.KUser && KUser.get(p.uid) ? KUser.storeFor(p.uid) : null; }
  function shinRecord(p) {
    var st = shinStore(p), d = {};
    if (st) { try { d = JSON.parse(st.getItem(SHIN_KEY) || '{}') || {}; } catch (e) { d = {}; } }
    return d;
  }
  function addShinRecord(p, id) {
    var st = shinStore(p);
    if (!st) return;
    var d = shinRecord(p);
    d[id] = (d[id] | 0) + 1;
    try { st.setItem(SHIN_KEY, JSON.stringify(d)); } catch (e) {}
  }
  var SHIN_TURNS = 3;   // しんかんせんで いられる 自分の ばんの 数
  // しんかんせん マスに とまった：でんしゃが しんかんせんに かわる（つぎの 自分の ばんから 3かい、サイコロ 2こ）
  // しんかんせんの ときに また とまったら、のこりを 3かいに もどして、しんかんせんを えらびなおす
  async function becomeShin(p) {
    var again = !!p.shin;
    var id = TR.pickShin();
    var t = TR.get(id);
    p.shin = id;
    p.shinLeft = SHIN_TURNS;
    p.shinFresh = true;   // この ばんは かぞえない
    p.shinLog = p.shinLog || [];
    p.shinLog.push(id);
    addShinRecord(p, id);
    drawPieces();
    renderSide();
    SND.song('shin');
    SND.fx('shinUp');
    if (t.rare) setTimeout(function () { SND.fx('fanfare'); sparkle(); }, 700);
    await showMsg({
      pics: [trainSvg(p, 'tr-side msg-shin')],
      sub: (t.rare ? '<span class="rare-badge">レア！</span>' : '') + '<span class="shin-name">' + esc(t.name) + '</span>',
      text: '<b>' + (again ? 'あたらしい しんかんせんに なった！' : 'しんかんせんに なった！') + '</b><br>つぎから ' + SHIN_TURNS + 'かい、サイコロ 2こで すすむよ',
      say: (t.rare ? 'レア！ ' : '') + (again ? 'あたらしい しんかんせんに なった！ ' : 'しんかんせんに なった！ ') + t.yomi + '。' + t.say + '。つぎから ' + SHIN_TURNS + 'かい、サイコロを 2こ ふれるよ',
      tone: t.rare ? 'shin is-rare' : 'shin',
      min: t.rare ? 3600 : 2600
    });
  }
  // 3かい つかったら もとの でんしゃに もどる
  async function endShin(p, quiet) {
    if (!p.shin) return;
    p.shin = null;
    p.shinLeft = 0;
    drawPieces();
    renderSide();
    if (quiet) return;
    SND.fx('shinDown');
    await showMsg({ pics: [trainSvg(p)], text: 'もとの でんしゃに もどったよ', say: 'もとの でんしゃに もどったよ', tone: 'shin', min: 1500 });
  }

  // マスの しじ
  async function doSquare(p) {
    var sq = G.board.squares[p.pos];
    if (sq.kind === 'station') { await atStation(p, sq.station); return null; }
    if (sq.kind === 'shin') { await becomeShin(p); return null; }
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
      return landedAfterMove(p, false);
    }
    if (K.move < 0) {
      await moveBack(p, -K.move);
      return landedAfterMove(p, true);
    }
    if (sq.kind === 'again') return 'again';
    if (sq.kind === 'rest') { p.rest = true; renderSide(); return null; }
    return null;
  }

  // 「すすむ」「もどる」で 着いた 先：駅なら 名産品、しんかんせん マスなら しんかんせんに なる
  // （ほかの すすむ・もどる マスの しじは つづけない。ぐるぐる まわらない ように）
  async function landedAfterMove(p, back) {
    var s2 = G.board.squares[p.pos];
    if (s2.kind === 'station') { if (!(back && p.pos === G.board.start)) await atStation(p, s2.station); return null; }
    if (s2.kind === 'shin') await becomeShin(p);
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
      pics: [trainSvg(p)],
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
      saveGame();   // ばんの はじめに 保存（とちゅうで やめても ここから つづけられる）
      keepBgm();
      var p = G.players[G.turn];
      p.shinFresh = false;
      var shinAtStart = !!p.shin;
      SND.song(p.shin ? 'shin' : 'normal');   // しんかんせんの 人の ばんは はやい 曲
      renderSide();
      drawPieces();
      if (p.rest) {
        p.rest = false;
        await showBanner(p);
        SND.fx('rest');
        await showMsg({ pics: [trainSvg(p)], text: esc(whoText(p)) + 'は<br><b>おやすみ</b>', say: whoText(p) + 'さんは おやすみ', tone: 'rest', min: 1800 });
      } else {
        var again = true, first = true;
        while (again) {
          again = false;
          // 1 だれの ばん（もういっかい の ときは 出さない）
          var spoken = first ? await showBanner(p) : null;
          first = false;
          // 2・3 地図を 見ながら「サイコロを ふる」を まつ
          await waitRollPress(p, spoken);
          // 4〜6 サイコロ（しんかんせんの ときは 2こ ふって 合計で すすむ）
          var useShin = !!p.shin;
          var n = await spinAndRoll(p, useShin ? 2 : 1);
          await moveForward(p, n);
          var res = null;
          if (p.pos === G.board.goal) res = 'goal';
          else res = await doSquare(p);
          if (res === 'goal' || p.pos === G.board.goal) { await reachGoal(p); break; }
          if (res === 'again') again = true;
          renderSide();
        }
        // しんかんせん：ばんの はじめから しんかんせん だった ときだけ 1かい へらす（この ばんに なった・のりかえた ときは へらさない）
        if (p.shin && shinAtStart && !p.shinFresh && !p.done) {
          p.shinLeft = (p.shinLeft | 0) - 1;
          renderSide();
          if (p.shinLeft <= 0) await endShin(p);
        }
        if (p.done) await endShin(p, true);
      }
      live(g);
      if (G.players.every(function (q) { return q.done; })) { finish(); return; }
      // 人が みんな ゴールして コンピュータだけ のこった ときも さいごまで つづける（はやく すすむ）
      G.fast = G.players.every(function (q) { return q.done || q.cpu; });
      // つぎの 人（ゴールした 人は とばす）
      do { G.turn = (G.turn + 1) % G.players.length; } while (G.players[G.turn].done);
    }
  }

  // sv：つづきから の とき（loadSave の 結果）
  function startGame(sv) {
    var board, players, turn = 0, finished = 0;
    if (sv) {
      board = sv.board;
      players = sv.players.map(function (q) {
        return { animal: q.animal, train: baseTrainOf(q).id, shin: q.shin && TR.get(q.shin).kind === 'shin' ? q.shin : null, shinLeft: Math.max(1, Math.min(SHIN_TURNS, (q.shinLeft | 0) || 1)), shinLog: (q.shinLog || []).filter(function (id) { return TR.get(id).kind === 'shin'; }), cpu: !!q.cpu, uid: q.uid || null, pos: q.trail[q.trail.length - 1], trail: q.trail.slice(), rest: !!q.rest, done: !!q.done, rank: q.rank | 0, stamps: q.stamps.slice() };
      });
      turn = sv.turn; finished = sv.finished | 0;
    } else {
      board = M.build(pref.start, pref.goal);
      M.addShin(board);   // しんかんせん マス（はじめる たびに かわる）
      players = [];
      for (var i = 0; i < pref.players + pref.cpus; i++) {
        var human = i < pref.players;
        players.push({ animal: i, train: human ? (chosenTrains[i] || savedTrain(i)) : cpuTrain(i), shin: null, shinLog: [], cpu: !human, uid: human && KP[i] ? KP[i].id : null, pos: board.start, trail: [board.start], rest: false, done: false, rank: 0, stamps: [], shinLeft: 0 });
      }
    }
    G = { board: board, players: players, turn: turn, finished: finished, over: false, koe: pref.koe && !!koe && koe.isRunning(), me: pref.me && !!eye && eye.isRunning() };
    drawMap(board);
    camTo(FULL, 0);
    startEl.hidden = true;
    playEl.hidden = false;
    $('gearBtn').hidden = true;
    $('stampBtn').hidden = false;
    document.body.classList.add('is-playing');
    SND.bgm(pref.bgm);
    renderSide();
    drawPieces();
    if (sv) say('つづきから はじめるよ').catch(function () {});
    var g0 = G;
    begin3d(g0).then(function () {
      if (G !== g0) return;
      keepBgm();   // 3D の 読みこみの あとも BGM を つづける
      turnLoop().catch(function (e) { if (e !== STOP) console.error(e); });
    });
  }
  function stopGame() {
    G = null;
    hush();
    stopEye();
    stopInputs();
    rollWaiter = null; wayWaiter = null; msgSkip = null; bannerSkip = null;
    stopGaze();
    hideDie();
    camTo(FULL, 0);
    mapEl.classList.remove('is-wait');
    end3d();
    rollArea.hidden = true;
    $('rollSide').hidden = true;
    ['bannerLayer', 'choiceLayer', 'msgLayer', 'bookLayer', 'resultLayer', 'quitLayer'].forEach(function (id) { $(id).hidden = true; });
    SND.bgm(false);
    SND.song('normal');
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
    renderResume();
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
    SND.song('normal');
    clearSave();
    stopEye();
    stopInputs();
    renderSide();
    var list = G.players.slice().sort(function (a, b) { return a.rank - b.rank; });
    $('resultTitle').textContent = G.players.length === 1 ? 'ゴール！' : 'みんな ゴール！';
    $('resultList').innerHTML = list.map(function (p) {
      return '<li class="res" style="--pc:' + who(p).fill + ';--pl:' + who(p).light + '">' +
        '<div class="res-head">' + (G.players.length > 1 ? '<span class="res-rank">' + p.rank + '<small>ばん</small></span>' : '') +
        token(p) + '<b class="res-name">' + esc(whoText(p)) + cpuTag(p) + '</b>' +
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
  $('againBtn').addEventListener('click', function () {
    stopGame(); SND.unlock(); unlockSpeech();
    prepareInputs(function () { startGame(null); });
  });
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
    // のった しんかんせん（ユーザーは これまでの ぶん。ゲスト・コンピュータは この ゲームの ぶん）
    var rec = shinRecord(p);
    (p.shinLog || []).forEach(function (id) { if (!shinStore(p)) rec[id] = (rec[id] | 0) + 1; });
    $('bookShin').innerHTML = TR.SHIN.map(function (t) {
      var c = rec[t.id] | 0;
      return '<div class="bs' + (c ? ' is-got' : '') + (t.rare ? ' is-rare' : '') + '">' +
        '<span class="bs-pic">' + (c ? TR.side(t.id, '', '', 'tr-side') : '<span class="bk-q">？</span>') + '</span>' +
        '<span class="bs-name">' + (t.rare ? '<span class="rare-badge">レア</span>' : '') + (c ? esc(t.name) : '？？？') + '</span>' +
        '<span class="bs-count">' + (c ? c + 'かい' : '&nbsp;') + '</span></div>';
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

  // BGM を ゲームの さいごまで 鳴らしつづける：止まって いたら また うごかす
  function keepBgm() {
    if (G && pref.bgm) SND.bgm(true);
    SND.wake();
  }
  // iPad では、タップの 中で うごかすのが いちばん たしか
  ['pointerdown', 'touchend', 'click'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (G) keepBgm(); }, true);
  });
  // ほかの 画面に 切りかえたら BGM を とめる
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') SND.bgm(false);
    else keepBgm();
    if (V3) V3.pause(document.visibilityState === 'hidden');
  });

  // マスの いみ（横の らんに 出す）
  (function () {
    var rows = [['fwd2', 'すすむ'], ['back1', 'もどる'], ['again', 'もういっかい サイコロ'], ['rest', '1かい やすみ'], ['shin', 'しんかんせん']];
    $('legend').innerHTML = '<p class="legend-h">マスの いみ</p>' + rows.map(function (r) {
      return '<span class="lg"><svg viewBox="-20 -20 40 40" aria-hidden="true"><g class="sq k-' + r[0] + '"><circle r="17"/>' +
        (r[0] === 'fwd2' ? '<text class="sq-t" y="1">+2</text>' : r[0] === 'back1' ? '<text class="sq-t" y="1">-1</text>' : kindIcon(r[0])) +
        '</g></svg>' + r[1] + '</span>';
    }).join('') +
      '<span class="lg"><svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="17" fill="#fffdf7" stroke="#3d3a35" stroke-width="3"/><circle r="5" fill="#c9a96b"/></svg>えき（スタンプ）</span>';
  })();

  renderCourse();
  renderWhos();
  renderResume();
  renderSoundBtns();

  // テスト用（画面の 確認に つかう）
  window.__sugo = { v3: function () { return V3; }, get: function () { return G; }, draw: function () { drawPieces(); renderSide(); } };
})();
