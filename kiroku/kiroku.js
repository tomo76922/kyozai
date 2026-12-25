// きろくを みる（せんせい よう）
// ユーザーごと・きょうざいごとに、この iPad の 中の 学習の きろくを 見る。
// CSV には 名前ではなく イニシャルと しるし（いろ・どうぶつ）だけを 書く。
(function () {
  'use strict';

  var KU = window.KUser;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pad2(n) { return ('0' + n).slice(-2); }
  function md(t) { var d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate(); }
  function ymd(t) { var d = new Date(t); return d.getFullYear() + '/' + pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()); }
  function ymdhm(t) { var d = new Date(t); return ymd(t) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function pct(ok, n) { return n ? Math.round(ok / n * 100) : 0; }

  // ---------- きょうざい ----------
  var HIRA = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'.split('');
  var KATA = HIRA.map(function (c) { return String.fromCharCode(c.charCodeAt(0) + 0x60); });
  var NUMS = '0123456789'.split('');
  var UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  var LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('');
  var EG = window.NAZORI_EIGO || null;   // なぞりがき の えいたんご（学年ごとの たんご）
  // 学年ごとの たんご（先生が 足した もの・出さない ものも ふくめて、いま つかう たんご）
  function eigoGrades() {
    if (!EG) return [];
    var conf = EG.conf();
    return EG.grades.map(function (g) {
      return { id: g.id, name: g.name, short: g.short, words: EG.list(g.id, conf).map(function (x) { return x.w; }) };
    });
  }
  var GRADES = window.KANJI_GRADES || {};
  var STAGE_NAMES = ['なぞる', 'みて かく', 'おぼえて かく'];
  var STAGE_COLORS = ['#9cc3e4', '#6f9fcb', '#3f6fc6'];
  var LV_MAX = { keisan: 6, okane: 7 };
  var GOAL = 5;

  // rounds：10もんごとの けっかが ある 教材
  var MATS = [
    { id: 'nazori', name: 'なぞりがき' },
    { id: 'kanji', name: 'かんじれんしゅう' },
    { id: 'kazu', name: 'かず あそび', rounds: true },
    { id: 'keisan', name: 'けいさん', rounds: true },
    { id: 'tokei', name: 'とけい', rounds: true },
    { id: 'okane', name: 'おかね', rounds: true },
    { id: 'kisetsu', name: 'きせつ クイズ', rounds: true },
    { id: 'dotchi', name: 'どっちかな' },
    { id: 'yotei', name: 'よてい ボード' },
    { id: 'game', name: 'ぴよぴよ ラン' },
    { id: 'catch', name: 'たべもの キャッチ' },
    { id: 'shinkei', name: 'しんけい' },
    { id: 'yonmoku', name: 'よんもく' },
    { id: 'reversi', name: 'リバーシ' },
    { id: 'shogi', name: 'しょうぎ' },
    { id: 'oumu', name: 'おうむがえし' },
    { id: 'sugoroku', name: 'とちぎ たび' },
    { id: 'unten', name: 'うんてんし' },
    { id: 'tsuki', name: 'まいつき' },
    { id: 'nurie', name: 'ぬりえ' },
    { id: 'gakki', name: 'がっき' },
    { id: 'kazari', name: 'かざりつけ' },
    { id: 'ugoku', name: 'うごく おえかき' }
  ];
  var MAT = {};
  MATS.forEach(function (m) { MAT[m.id] = m; });

  // きろくの 保存の なまえ（「きろくを けす」で けす もの。せっていは けさない）
  var RECORD_KEYS = [KU.rec.KEY, 'kyozai-scores-v1', 'nazori-done', 'nazori-eigo-done', 'kanji-done', 'keisan-progress', 'okane-progress', 'dotchi-log-v1'];

  // ---------- ひとりぶんの きろくを あつめる ----------
  function J(st, k, def) {
    try { var v = JSON.parse(st.getItem(k) || 'null'); return v == null ? def : v; } catch (e) { return def; }
  }
  function collect(id) {
    var st = KU.storeFor(id);
    var r = KU.rec.get(id);
    var dlog = J(st, 'dotchi-log-v1', []);
    return {
      id: id,
      rec: r,
      nazori: J(st, 'nazori-done', {}) || {},
      eigo: J(st, 'nazori-eigo-done', {}) || {},
      kanji: J(st, 'kanji-done', {}) || {},
      keisan: J(st, 'keisan-progress', null),
      okane: J(st, 'okane-progress', null),
      dotchi: Array.isArray(dlog) ? dlog : []
    };
  }
  function lastAt(info, m) {
    var t = info.rec.last[m] || 0;
    if (m === 'dotchi' && info.dotchi.length) t = Math.max(t, info.dotchi[info.dotchi.length - 1].t || 0);
    return t;
  }
  function dayCount(info, m) { return Object.keys(info.rec.days[m] || {}).length; }
  function roundsOf(info, m) { return info.rec.rounds.filter(function (r) { return r.m === m && r.n > 0; }); }

  // すすみぐあいの バー：[{ label, n, total, color }]
  function bars(info, m) {
    if (m === 'nazori') {
      var d = info.nazori;
      var f = function (l) { return l.filter(function (c) { return d[c]; }).length; };
      return [
        { label: 'ひらがな', n: f(HIRA), total: HIRA.length, color: '#6fb26a' },
        { label: 'カタカナ', n: f(KATA), total: KATA.length, color: '#6fb26a' },
        { label: 'すうじ', n: f(NUMS), total: NUMS.length, color: '#6fb26a' },
        { label: 'おおもじ', n: f(UPPER), total: UPPER.length, color: '#6f9fcb' },
        { label: 'こもじ', n: f(LOWER), total: LOWER.length, color: '#6f9fcb' }
      ].concat(eigoGrades().map(function (g) {
        return { label: 'たんご ' + g.short, n: g.words.filter(function (w) { return info.eigo[w]; }).length, total: g.words.length, color: '#e3a43b' };
      }));
    }
    if (m === 'kanji') {
      var all = kanjiAll();
      return STAGE_NAMES.map(function (nm, i) {
        return { label: nm, n: all.filter(function (c) { return (info.kanji[c] || 0) & (1 << i); }).length, total: all.length, color: STAGE_COLORS[i] };
      });
    }
    if (m === 'keisan' || m === 'okane') {
      var p = info[m];
      if (!p || !Array.isArray(p.stars)) return [];
      var max = LV_MAX[m], clear = 0;
      for (var i = 1; i <= max; i++) if ((p.stars[i] | 0) >= GOAL) clear++;
      return [{ label: 'クリア', n: clear, total: max, color: '#e3a43b' }];
    }
    return [];
  }
  function kanjiAll() {
    var s = '';
    for (var g = 1; g <= 6; g++) s += GRADES[g] || '';
    return s.split('');
  }
  function barsHtml(list) {
    if (!list.length) return '';
    return '<div class="bars">' + list.map(function (b) {
      var w = b.total ? Math.min(100, b.n / b.total * 100) : 0;
      return '<div class="bar-row"><span class="bar-label">' + esc(b.label) + '</span>' +
        '<span class="bar"><i style="width:' + w.toFixed(1) + '%;background:' + b.color + '"></i></span>' +
        '<span class="bar-num">' + b.n + ' / ' + b.total + '</span></div>';
    }).join('') + '</div>';
  }

  // みじかい まとめ（きょうざいごとの ひょう・CSV で つかう）
  function summary(info, m) {
    var parts = [];
    var b = bars(info, m);
    if (m === 'keisan' || m === 'okane') {
      var p = info[m];
      if (p) parts.push('レベル' + (p.level | 0 || 1) + ' で れんしゅう・' + (p.unlocked | 0 || 1) + ' まで ひらいた');
      if (b.length) parts.push('クリア ' + b[0].n + '/' + b[0].total);
    } else {
      b.forEach(function (x) { if (x.n) parts.push(x.label + ' ' + x.n + '/' + x.total); });
    }
    if (m === 'nazori') {
      var free = (info.rec.cnt.nazori || {}).free | 0;
      if (free) parts.push('もじを いれる ' + free + 'もじ');
    }
    if (m === 'dotchi') {
      var a = dotchiStat(info);
      if (a.n) parts.push('こたえた ' + a.n + 'かい' + (a.judged ? '・せいかい ' + pct(a.ok, a.judged) + '%' : ''));
      if (a.eye) parts.push('めで ' + a.eye + 'かい');
    }
    return parts.join('、');
  }
  function dotchiStat(info) {
    var o = { n: 0, ok: 0, judged: 0, eye: 0 };
    info.dotchi.forEach(function (x) {
      if (x.pick) o.n++;
      if (x.ok === true || x.ok === false) { o.judged++; if (x.ok) o.ok++; }
      if (x.how === 'me') o.eye++;
    });
    return o;
  }
  function latestRound(info, m) {
    var l = roundsOf(info, m);
    return l.length ? l[l.length - 1] : null;
  }
  function used(info, m) {
    return !!(lastAt(info, m) || bars(info, m).some(function (b) { return b.n; }) || info.dotchi.length && m === 'dotchi');
  }

  // ---------- がめんの じょうたい ----------
  var view = 'user';
  var users = KU.list();
  var selUser = users.length ? users[0].id : '';
  var selMat = 'nazori';
  var detail = '';        // ひとりずつ：くわしく 見て いる きょうざい
  var partSel = '';       // グラフの しぼりこみ
  var tableMode = false;  // グラフの かわりに ひょう

  try {
    var q = new URLSearchParams(location.search);
    if (q.get('u') && KU.get(q.get('u'))) selUser = q.get('u');
  } catch (e) {}

  function setView(v) {
    view = v;
    Array.prototype.forEach.call(document.querySelectorAll('.seg-btn'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === v));
    });
    $('users').hidden = v !== 'user';
    $('mats').hidden = v !== 'mat';
    $('clearBtn').hidden = v !== 'user' || !selUser;
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.seg-btn'), function (b) {
    b.addEventListener('click', function () { detail = ''; setView(b.getAttribute('data-view')); });
  });

  function drawUsers() {
    users = KU.list();
    if (selUser && !KU.get(selUser)) selUser = users.length ? users[0].id : '';
    $('users').innerHTML = users.map(function (u) {
      return '<button type="button" class="pbtn" data-u="' + u.id + '" aria-pressed="' + (u.id === selUser) + '" aria-label="' + esc(KU.sayLabel(u)) + '">' +
        KU.markSvg(u, 'kr-mark') + '<span>' + esc(KU.label(u)) + '</span></button>';
    }).join('');
    $('clearBtn').hidden = view !== 'user' || !selUser;
  }
  $('users').addEventListener('click', function (e) {
    var b = e.target.closest('[data-u]');
    if (!b) return;
    selUser = b.getAttribute('data-u');
    detail = '';
    drawUsers();
    render();
  });
  function drawMats() {
    $('mats').innerHTML = MATS.map(function (m) {
      return '<button type="button" class="pbtn" data-m="' + m.id + '" aria-pressed="' + (m.id === selMat) + '">' + esc(m.name) + '</button>';
    }).join('');
  }
  $('mats').addEventListener('click', function (e) {
    var b = e.target.closest('[data-m]');
    if (!b) return;
    selMat = b.getAttribute('data-m');
    drawMats();
    render();
  });

  function render() {
    var board = $('board');
    if (!users.length) {
      board.innerHTML = '<p class="empty">まだ ユーザーが いません。<br>メニューの「せってい」を ながおし して、「ユーザーの かんり」から ふやして ください。</p>';
      return;
    }
    if (view === 'user') {
      if (detail) renderDetail(board);
      else renderUser(board);
    } else {
      renderMat(board);
    }
    board.scrollTop = 0;
  }

  // ---------- ひとりずつ ----------
  function whoLine(u, sub) {
    return '<div class="who-line">' + KU.markSvg(u, 'kr-mark') + '<span>' + esc(KU.label(u)) + '</span>' +
      '<span class="sub">' + esc(KU.markLabel(u)) + (sub ? '　' + esc(sub) : '') + '</span></div>';
  }
  function renderUser(board) {
    var u = KU.get(selUser);
    var info = collect(selUser);
    var cards = [], unused = [];
    MATS.forEach(function (m) {
      if (!used(info, m.id)) { unused.push(m.name); return; }
      var t = lastAt(info, m.id), days = dayCount(info, m.id);
      var h = '<button type="button" class="card" data-d="' + m.id + '">' +
        '<span class="card-head"><span class="card-name">' + esc(m.name) + '</span>' +
        '<span class="card-date">' + (t ? 'さいご ' + md(t) : '') + (days ? '（' + days + 'にち）' : '') + '</span></span>';
      // なぞりがきは バーが おおいので、カードには やった もの だけ（なければ ひらがな・カタカナ・すうじ）
      var cb = bars(info, m.id);
      if (m.id === 'nazori') { var cbn = cb.filter(function (x) { return x.n; }); cb = cbn.length ? cbn : cb.slice(0, 3); }
      h += barsHtml(cb);
      var lines = [];
      if (m.id === 'keisan' || m.id === 'okane') {
        var p = info[m.id];
        if (p) lines.push('レベル' + (p.level | 0 || 1) + ' で れんしゅう（' + (p.unlocked | 0 || 1) + ' まで ひらいた）');
      }
      if (m.rounds) {
        var l = roundsOf(info, m.id);
        if (l.length) {
          var r = l[l.length - 1];
          lines.push('さいきんの 10もん：' + r.ok + '/' + r.n + ' <span class="muted">（' + esc(r.p) + '）</span>');
          lines.push('<span class="muted">ぜんぶで ' + l.length + 'かい・ぜんたいの せいかい ' + pct(sum(l, 'ok'), sum(l, 'n')) + '%</span>');
        }
      }
      if (m.id === 'nazori') {
        var free = (info.rec.cnt.nazori || {}).free | 0;
        if (free) lines.push('もじを いれる：' + free + 'もじ <span class="muted">（もじは ほぞん しない）</span>');
      }
      if (m.id === 'dotchi') {
        var a = dotchiStat(info);
        lines.push('こたえた ' + a.n + 'かい' + (a.judged ? '・せいかい ' + a.ok + '/' + a.judged : '') + (a.eye ? '・めで ' + a.eye + 'かい' : ''));
      }
      h += lines.map(function (x) { return '<span class="card-line">' + x + '</span>'; }).join('');
      if (hasDetail(info, m.id)) h += '<span class="card-more">くわしく ▶</span>';
      h += '</button>';
      cards.push(h);
    });
    board.innerHTML = whoLine(u) +
      (cards.length ? '<div class="cards">' + cards.join('') + '</div>' : '<p class="empty">まだ きろくが ありません。</p>') +
      (unused.length && cards.length ? '<p class="unused">まだ つかって いない：' + esc(unused.join('・')) + '</p>' : '');
  }
  function hasDetail(info, m) {
    return !!(MAT[m].rounds || m === 'kanji' || m === 'nazori' || m === 'dotchi' || m === 'keisan' || m === 'okane');
  }
  function sum(l, k) { return l.reduce(function (a, r) { return a + (r[k] | 0); }, 0); }
  $('board').addEventListener('click', function (e) {
    var c = e.target.closest('[data-d]');
    if (c) {
      var info = collect(selUser);
      if (!hasDetail(info, c.getAttribute('data-d'))) return;
      detail = c.getAttribute('data-d');
      partSel = '';
      tableMode = false;
      render();
      return;
    }
    if (e.target.closest('[data-back]')) { detail = ''; render(); return; }
    var ch = e.target.closest('[data-part]');
    if (ch) { partSel = ch.getAttribute('data-part'); render(); return; }
    if (e.target.closest('[data-table]')) { tableMode = !tableMode; render(); return; }
    var row = e.target.closest('[data-ru]');
    if (row) {
      selUser = row.getAttribute('data-ru');
      detail = hasDetail(collect(selUser), selMat) ? selMat : '';
      partSel = '';
      tableMode = false;
      drawUsers();
      setView('user');
    }
  });

  // ---------- くわしく ----------
  function renderDetail(board) {
    var u = KU.get(selUser), info = collect(selUser), m = detail;
    var h = '<div class="detail-head"><button type="button" class="back-btn" data-back="1">◀ もどる</button>' +
      '<h2 class="detail-title">' + esc(MAT[m].name) + '</h2></div>' + whoLine(u, lastAt(info, m) ? 'さいごに やった 日：' + ymd(lastAt(info, m)) : '');

    var b = bars(info, m);
    if (b.length) h += '<section class="sec"><h3>すすみぐあい</h3>' + barsHtml(b) + '</section>';

    if (m === 'kanji') h += kanjiTable(info);
    if (m === 'nazori') h += eigoTable(info);
    if (m === 'keisan' || m === 'okane') h += levelTable(info, m);

    if (MAT[m].rounds) {
      var all = roundsOf(info, m);
      var parts = [];
      all.forEach(function (r) { if (parts.indexOf(r.p) === -1) parts.push(r.p); });
      if (partSel && parts.indexOf(partSel) === -1) partSel = '';
      var list = partSel ? all.filter(function (r) { return r.p === partSel; }) : all;
      h += '<section class="sec"><h3>せいかいの わりあいの うつりかわり（10もんごと）</h3>';
      if (parts.length > 1) {
        h += '<div class="chips"><button type="button" class="chip" data-part="" aria-pressed="' + (!partSel) + '">ぜんぶ</button>' +
          parts.map(function (p) { return '<button type="button" class="chip" data-part="' + esc(p) + '" aria-pressed="' + (p === partSel) + '">' + esc(p) + '</button>'; }).join('') + '</div>';
      }
      if (!list.length) h += '<p class="muted">まだ 10もん やって いません。</p>';
      else {
        var pts = list.map(function (r) { return { at: r.at, v: r.ok / r.n, tip: md(r.at) + '　' + r.ok + '/' + r.n + (partSel ? '' : '　' + r.p) }; });
        h += '<div class="chips"><button type="button" class="chip" data-table="1" aria-pressed="' + tableMode + '">' + (tableMode ? 'グラフで みる' : 'ひょうで みる') + '</button></div>';
        h += tableMode ? roundTable(list) : chartHtml(pts);
        h += trendNote(list);
      }
      h += '</section>';
      if (parts.length) h += partTable(info, m, parts);
      var miss = KU.rec.missTop(m, 8, selUser);
      if (miss.length) {
        h += '<section class="sec"><h3>まちがえやすい もんだい</h3><ol class="miss-list">' +
          miss.map(function (x) { return '<li>' + esc(x.q) + '　<span class="muted">' + x.n + 'かい</span></li>'; }).join('') + '</ol></section>';
      }
    }
    if (m === 'dotchi') h += dotchiDetail(info);
    if (m === 'nazori') {
      var free = (info.rec.cnt.nazori || {}).free | 0;
      h += '<section class="sec"><h3>もじを いれる</h3><p class="card-line">れんしゅう した もじ：' + free + 'もじ <span class="muted">（いれた もじは ほぞん しません）</span></p></section>';
    }
    board.innerHTML = h;
    bindChart(board);
  }

  // なぞりがき：アルファベットと 学年ごとの えいたんご（できた もの）
  function eigoTable(info) {
    var d = info.nazori;
    var rows = [['おおもじ', UPPER], ['こもじ', LOWER]].map(function (x) {
      var ok = x[1].filter(function (c) { return d[c]; });
      return '<tr><th>' + x[0] + '</th><td>' + ok.length + ' / ' + x[1].length + '</td><td class="eg-done">' + esc(ok.join(' ')) + '</td></tr>';
    });
    eigoGrades().forEach(function (g) {
      var ok = g.words.filter(function (w) { return info.eigo[w]; });
      rows.push('<tr><th>えいたんご ' + esc(g.name) + '</th><td>' + ok.length + ' / ' + g.words.length + '</td><td class="eg-done">' + esc(ok.join(', ')) + '</td></tr>');
    });
    return '<section class="sec"><h3>アルファベット・えいたんご（できた もの）</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>できた</th><th>もじ・たんご</th></tr></thead><tbody>' +
      rows.join('') + '</tbody></table></div><p class="muted">えいたんごの 学年は めやすです（先生用の せっていで 足した たんごも 数えます）。</p></section>';
  }

  function kanjiTable(info) {
    var h = '<section class="sec"><h3>がくねんごと</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>がくねん</th>' +
      STAGE_NAMES.map(function (s) { return '<th>' + s + '</th>'; }).join('') + '</tr></thead><tbody>';
    for (var g = 1; g <= 6; g++) {
      var l = (GRADES[g] || '').split('');
      if (!l.length) continue;
      h += '<tr><td>' + g + 'ねんせい</td>' + STAGE_NAMES.map(function (s, i) {
        var n = l.filter(function (c) { return (info.kanji[c] || 0) & (1 << i); }).length;
        return '<td class="num">' + n + ' / ' + l.length + '</td>';
      }).join('') + '</tr>';
    }
    return h + '</tbody></table></div></section>';
  }
  function levelTable(info, m) {
    var p = info[m];
    if (!p || !Array.isArray(p.stars)) return '';
    var h = '<section class="sec"><h3>レベルごとの ほし（' + GOAL + 'こで クリア）</h3><div class="tbl-wrap"><table class="tbl"><tbody>';
    for (var i = 1; i <= LV_MAX[m]; i++) {
      var s = Math.max(0, Math.min(GOAL, p.stars[i] | 0));
      var open = i <= (p.unlocked | 0 || 1);
      h += '<tr><td>レベル' + i + '</td><td aria-label="ほし ' + s + 'こ">' +
        (open ? '<span style="color:#e3a43b">' + '★'.repeat(s) + '</span><span style="color:#d8d0bf">' + '★'.repeat(GOAL - s) + '</span>' : '<span class="muted">まだ ひらいて いない</span>') +
        '</td></tr>';
    }
    return h + '</tbody></table></div></section>';
  }
  function roundTable(list) {
    return '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>ひにち</th><th>ないよう</th><th>せいかい</th><th>わりあい</th></tr></thead><tbody>' +
      list.slice().reverse().map(function (r) {
        return '<tr><td>' + ymdhm(r.at) + '</td><td>' + esc(r.p) + '</td><td class="num">' + r.ok + ' / ' + r.n + '</td><td class="num">' + pct(r.ok, r.n) + '%</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function partTable(info, m, parts) {
    return '<section class="sec"><h3>ないようごと</h3><div class="tbl-wrap"><table class="tbl"><thead><tr><th>ないよう</th><th>かいすう</th><th>さいご</th><th>いちばん いい</th><th>さいごに やった 日</th></tr></thead><tbody>' +
      parts.map(function (p) {
        var r = KU.rec.result(m, p, info.id);
        if (!r) return '';
        return '<tr><td>' + esc(p) + '</td><td class="num">' + r.times + '</td><td class="num">' + r.last.ok + ' / ' + r.last.n + '</td>' +
          '<td class="num">' + r.best.ok + ' / ' + r.best.n + '</td><td>' + ymd(r.last.at) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }
  function trendNote(list) {
    if (list.length < 4) return '';
    var h = Math.floor(list.length / 2);
    var a = list.slice(0, h), b = list.slice(h);
    var pa = pct(sum(a, 'ok'), sum(a, 'n')), pb = pct(sum(b, 'ok'), sum(b, 'n'));
    var t = pb > pa ? 'まえより のびて います' : pb < pa ? 'まえより すこし さがって います' : 'まえと おなじ くらい です';
    return '<p class="chart-note">まえ はんぶん ' + pa + '% → あと はんぶん ' + pb + '%：' + t + '</p>';
  }
  function dotchiDetail(info) {
    var l = info.dotchi;
    if (!l.length) return '';
    // 日ごとの せいかいの わりあい（せいかいが ある もんだいだけ）
    var byDay = {}, order = [];
    l.forEach(function (x) {
      if (x.ok !== true && x.ok !== false) return;
      var k = KU.rec.dayStr(x.t);
      if (!byDay[k]) { byDay[k] = { at: x.t, ok: 0, n: 0 }; order.push(k); }
      byDay[k].n++;
      if (x.ok) byDay[k].ok++;
    });
    var h = '';
    if (order.length) {
      var pts = order.map(function (k) { var d = byDay[k]; return { at: d.at, v: d.ok / d.n, tip: md(d.at) + '　' + d.ok + '/' + d.n }; });
      h += '<section class="sec"><h3>せいかいの わりあいの うつりかわり（ひごと）</h3>' + chartHtml(pts) + '</section>';
    }
    var last = l.slice(-40).reverse();
    h += '<section class="sec"><h3>さいきんの こたえ（' + last.length + 'けん）</h3><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>ひにち</th><th>もんだい</th><th>ひだり</th><th>みぎ</th><th>えらんだ</th><th>せいかい</th><th>めで ひだり</th><th>めで みぎ</th></tr></thead><tbody>' +
      last.map(function (x) {
        var pick = x.pick === 'L' ? 'ひだり' : x.pick === 'R' ? 'みぎ' : x.pick || '';
        return '<tr><td>' + ymdhm(x.t) + '</td><td>' + esc(x.q) + '</td><td>' + esc(x.L) + '</td><td>' + esc(x.R) + '</td><td>' + esc(pick) + (x.how === 'me' ? '（め）' : '') + '</td>' +
          '<td>' + (x.ok === true ? '○' : x.ok === false ? '×' : '') + '</td>' +
          '<td class="num">' + (x.eL != null ? x.eL + 'びょう' : '') + '</td><td class="num">' + (x.eR != null ? x.eR + 'びょう' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
    return h;
  }

  // ---------- グラフ（せいかいの わりあい） ----------
  var W = 1000, H = 280, PL = 70, PR = 20, PT = 16, PB = 40;
  function chartHtml(pts) {
    var iw = W - PL - PR, ih = H - PT - PB;
    var x = function (i) { return pts.length < 2 ? PL + iw / 2 : PL + iw * i / (pts.length - 1); };
    var y = function (v) { return PT + ih * (1 - v); };
    var s = '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="せいかいの わりあいの グラフ">';
    [0, 0.5, 1].forEach(function (v) {
      s += '<line class="' + (v ? 'grid' : 'base') + '" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>' +
        '<text x="' + (PL - 8) + '" y="' + (y(v) + 5) + '" text-anchor="end">' + Math.round(v * 100) + '%</text>';
    });
    var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.v).toFixed(1); }).join(' ');
    if (pts.length > 1) s += '<path class="line" d="' + path + '"/>';
    pts.forEach(function (p, i) {
      s += '<circle class="dot" cx="' + x(i).toFixed(1) + '" cy="' + y(p.v).toFixed(1) + '" r="7" data-i="' + i + '"/>';
    });
    // さわる ところは 大きめに
    var hw = pts.length > 1 ? Math.max(8, iw / (pts.length - 1) / 2) : 30;
    pts.forEach(function (p, i) {
      s += '<rect class="hit" x="' + (x(i) - hw).toFixed(1) + '" y="' + PT + '" width="' + (hw * 2).toFixed(1) + '" height="' + ih + '" data-i="' + i + '" data-tip="' + esc(p.tip) + '"/>';
    });
    s += '<text x="' + PL + '" y="' + (H - 8) + '" text-anchor="start">' + esc(md(pts[0].at)) + '</text>';
    if (pts.length > 1) s += '<text x="' + (W - PR) + '" y="' + (H - 8) + '" text-anchor="end">' + esc(md(pts[pts.length - 1].at)) + '</text>';
    s += '</svg><div class="tip" hidden></div></div>';
    return s;
  }
  function bindChart(root) {
    Array.prototype.forEach.call(root.querySelectorAll('.chart-wrap'), function (wrap) {
      var svg = wrap.querySelector('svg'), tip = wrap.querySelector('.tip');
      function show(r) {
        var i = r.getAttribute('data-i');
        var dot = svg.querySelector('.dot[data-i="' + i + '"]');
        Array.prototype.forEach.call(svg.querySelectorAll('.dot.on'), function (d) { d.classList.remove('on'); });
        dot.classList.add('on');
        var box = svg.getBoundingClientRect(), k = box.width / W;
        tip.textContent = r.getAttribute('data-tip');
        tip.hidden = false;
        var left = Number(dot.getAttribute('cx')) * k;
        left = Math.max(tip.offsetWidth / 2, Math.min(box.width - tip.offsetWidth / 2, left));
        tip.style.left = left + 'px';
        tip.style.top = Number(dot.getAttribute('cy')) * k + 'px';
      }
      Array.prototype.forEach.call(svg.querySelectorAll('.hit'), function (r) {
        r.addEventListener('pointerenter', function () { show(r); });
        r.addEventListener('pointerdown', function () { show(r); });
      });
      svg.addEventListener('pointerleave', function (e) {
        if (e.pointerType === 'mouse') { tip.hidden = true; }
      });
    });
  }

  // ---------- きょうざいごと ----------
  function renderMat(board) {
    var m = selMat;
    var rows = users.map(function (u) {
      var info = collect(u.id), t = lastAt(info, m);
      var r = MAT[m].rounds ? latestRound(info, m) : null;
      var all = MAT[m].rounds ? roundsOf(info, m) : [];
      return '<tr class="click" data-ru="' + u.id + '"><td><span class="who-cell">' + KU.markSvg(u, 'kr-mark-s') + esc(KU.label(u)) + '</span></td>' +
        '<td>' + (t ? ymd(t) : '<span class="muted">まだ</span>') + '</td>' +
        '<td class="num">' + (dayCount(info, m) || '') + '</td>' +
        '<td>' + esc(summary(info, m)) + '</td>' +
        (MAT[m].rounds ? '<td class="num">' + (r ? r.ok + ' / ' + r.n : '') + '</td><td class="num">' + (all.length ? pct(sum(all, 'ok'), sum(all, 'n')) + '%' : '') + '</td>' : '') +
        '</tr>';
    }).join('');
    board.innerHTML = '<section class="sec"><h3>' + esc(MAT[m].name) + '：みんなの すすみぐあい</h3><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>ユーザー</th><th>さいごに やった 日</th><th>やった 日の かず</th><th>すすみぐあい</th>' +
      (MAT[m].rounds ? '<th>さいきんの 10もん</th><th>ぜんたいの せいかい</th>' : '') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div><p class="chart-note">ひとを タップ すると、その ひとの くわしい きろくを みられます。</p></section>';
  }

  // ---------- CSV ----------
  var COLS = ['イニシャル', 'しるし', 'きょうざい', 'しゅるい', 'にちじ', 'ないよう', 'こたえ', 'かず', 'せいかい', 'わりあい(%)', 'めで ひだり(びょう)', 'めで みぎ(びょう)'];
  function csvCell(v) {
    v = String(v == null ? '' : v);
    return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  function toCsv() {
    var rows = [COLS.join(',')];
    function add(u, a) { rows.push([KU.label(u), KU.markLabel(u)].concat(a).map(csvCell).join(',')); }
    users.forEach(function (u) {
      var info = collect(u.id);
      MATS.forEach(function (m) {
        var t = lastAt(info, m.id);
        if (t) add(u, [m.name, 'さいごに やった 日', ymdhm(t), '', '', dayCount(info, m.id) || '', '', '', '', '']);
        bars(info, m.id).forEach(function (b) { add(u, [m.name, 'すすみぐあい', '', b.label, '', b.total, b.n, pct(b.n, b.total), '', '']); });
        if ((m.id === 'keisan' || m.id === 'okane') && info[m.id] && Array.isArray(info[m.id].stars)) {
          for (var i = 1; i <= LV_MAX[m.id]; i++) add(u, [m.name, 'ほし', '', 'レベル' + i, '', GOAL, info[m.id].stars[i] | 0, '', '', '']);
        }
        if (m.id === 'kanji') {
          for (var g = 1; g <= 6; g++) {
            var l = (GRADES[g] || '').split('');
            STAGE_NAMES.forEach(function (s, k) {
              var n = l.filter(function (c) { return (info.kanji[c] || 0) & (1 << k); }).length;
              if (n) add(u, [m.name, 'がくねんごと', '', g + 'ねんせい ' + s, l.filter(function (c) { return (info.kanji[c] || 0) & (1 << k); }).join(''), l.length, n, pct(n, l.length), '', '']);
            });
          }
        }
        if (m.id === 'nazori') {
          [['おおもじ', UPPER], ['こもじ', LOWER]].forEach(function (x) {
            var ok = x[1].filter(function (c) { return info.nazori[c]; });
            if (ok.length) add(u, [m.name, 'がくねんごと', '', x[0], ok.join(' '), x[1].length, ok.length, pct(ok.length, x[1].length), '', '']);
          });
          eigoGrades().forEach(function (g) {
            var ok = g.words.filter(function (w) { return info.eigo[w]; });
            if (ok.length) add(u, [m.name, 'がくねんごと', '', 'えいたんご ' + g.name, ok.join(' / '), g.words.length, ok.length, pct(ok.length, g.words.length), '', '']);
          });
          var free = (info.rec.cnt.nazori || {}).free | 0;
          if (free) add(u, [m.name, 'もじを いれる', '', 'れんしゅう した もじの かず', '', free, '', '', '', '']);
        }
        roundsOf(info, m.id).forEach(function (r) { add(u, [m.name, '10もん', ymdhm(r.at), r.p, '', r.n, r.ok, pct(r.ok, r.n), '', '']); });
        KU.rec.missTop(m.id, 80, u.id).forEach(function (x) { add(u, [m.name, 'まちがえた もんだい', '', x.q, '', x.n, '', '', '', '']); });
        if (m.id === 'dotchi') {
          info.dotchi.forEach(function (x) {
            var pick = x.pick === 'L' ? 'ひだり' : x.pick === 'R' ? 'みぎ' : x.pick || '';
            add(u, [m.name, x.how === 'me' ? 'こたえ（め）' : 'こたえ', ymdhm(x.t || 0), x.q, 'ひだり：' + (x.L || '') + '／みぎ：' + (x.R || '') + '／えらんだ：' + pick, '',
              x.ok === true ? '○' : x.ok === false ? '×' : '', '', x.eL != null ? x.eL : '', x.eR != null ? x.eR : '']);
          });
        }
      });
    });
    return '﻿' + rows.join('\r\n') + '\r\n';
  }
  $('csvBtn').addEventListener('click', function () {
    if (!users.length) { toast('ユーザーが いません'); return; }
    var t = new Date();
    var name = 'kiroku-' + t.getFullYear() + '-' + pad2(t.getMonth() + 1) + '-' + pad2(t.getDate()) + '.csv';
    var blob = new Blob([toCsv()], { type: 'text/csv' });
    var file = null;
    try { file = new File([blob], name, { type: 'text/csv' }); } catch (e) {}
    // iPad：きょうゆう の がめんから「"ファイル" に ほぞん」
    if (file && navigator.canShare && navigator.share && /iPad|iPhone|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document) {
      try {
        if (navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: name }).then(function () {
            toast('かきだしました');
          }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            download(blob, name);
          });
          return;
        }
      } catch (e) {}
    }
    download(blob, name);
  });
  function download(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    toast(name + ' に かきだしました');
  }

  // ---------- きろくを けす ----------
  function wipeRecords(id) {
    var st = KU.storeFor(id);
    RECORD_KEYS.forEach(function (k) { st.removeItem(k); });
  }
  $('clearBtn').addEventListener('click', function () {
    var u = KU.get(selUser);
    if (!u) return;
    KU.confirm({
      title: KU.label(u) + '（' + KU.markLabel(u) + '）の きろくを けしますか？',
      text: 'がくしゅうの きろくを けします。せっていと ユーザーは のこります。',
      mark: KU.markSvg(u, 'kr-mark-big'),
      yes: 'けす', danger: true,
      onYes: function () {
        KU.confirm({
          title: 'ほんとうに けしますか？',
          text: 'もとに もどせません。',
          yes: 'けす', danger: true,
          onYes: function () { wipeRecords(u.id); detail = ''; render(); toast('きろくを けしました'); }
        });
      }
    });
  });
  $('clearAllBtn').addEventListener('click', function () {
    if (!users.length) return;
    KU.confirm({
      title: 'みんなの きろくを ぜんぶ けしますか？',
      text: 'ねんどの おわりに つかいます。' + users.length + 'にん ぶんの がくしゅうの きろくを けします。せっていと ユーザーは のこります。',
      yes: 'ぜんぶ けす', danger: true,
      onYes: function () {
        KU.confirm({
          title: 'ほんとうに ぜんぶ けしますか？',
          text: 'もとに もどせません。さきに「CSV に かきだす」で のこして おくと あんしん です。',
          yes: 'ぜんぶ けす', danger: true,
          onYes: function () {
            users.forEach(function (u) { wipeRecords(u.id); });
            detail = '';
            render();
            toast('ぜんぶ けしました');
          }
        });
      }
    });
  });

  var toastTimer = 0;
  function toast(t) {
    var el = $('toast');
    el.textContent = t;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  KU.onChange(function () { drawUsers(); render(); });
  drawUsers();
  drawMats();
  setView('user');
})();
