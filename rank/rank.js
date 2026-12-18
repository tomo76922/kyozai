// ランキング（この iPad の みんな）
// ・ゲームごと・むずかしさ（あそびかた）ごと・ステージごとに、ユーザーの いちばん いい きろくを ならべる
// ・ひとを えらぶと、その ひとの てんすうの うつりかわりを グラフで 見せる（「まえより のびたね」）
// ・きろくは ユーザーごとに この iPad の中に ある（shared/kiroku.js）。ゲスト・せんせいの きろくは ない
(function () {
  'use strict';
  var K = window.Kiroku, KU = window.KUser;
  if (!K || !KU) return;
  K.addStyle();
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function md(t) { var d = new Date(t); return (d.getMonth() + 1) + 'がつ' + d.getDate() + 'にち'; }
  function mdShort(t) { var d = new Date(t); return (d.getMonth() + 1) + '/' + d.getDate(); }

  var VIEW_KEY = 'kyozai-rank-view';
  var view = { g: 'piyo', d: '', st: 1 };
  try {
    var v = JSON.parse(KU.store.getItem(VIEW_KEY) || 'null');
    if (v && K.GAMES[v.g]) { view.g = v.g; view.d = v.d || ''; view.st = v.st | 0 || 1; }
  } catch (e) {}
  function saveView() { try { KU.store.setItem(VIEW_KEY, JSON.stringify(view)); } catch (e) {} }

  var users = KU.list();
  var all = {};   // id → きろく
  users.forEach(function (u) { all[u.id] = K.scoresOf(u.id); });
  var sel = KU.menuUser();

  function kindOf(x) { return x.g === view.g && x.d === view.d && (!K.hasStages(view.g) || (x.st | 0) === view.st); }
  function unit(g) { return K.unitOf(g); }

  function tabHtml(attr, val, label, on) {
    return '<button type="button" class="tab" ' + attr + '="' + val + '" aria-pressed="' + on + '">' + esc(label) + '</button>';
  }

  function render() {
    var G = K.GAMES[view.g];
    var mine = [];
    users.forEach(function (u) { all[u.id].forEach(function (x) { if (x.g === view.g) mine.push(x); }); });

    $('games').innerHTML = K.GAME_ORDER.map(function (g) { return tabHtml('data-g', g, K.GAMES[g].name, g === view.g); }).join('');

    var diffs = G.diffs.filter(function (x) { return mine.some(function (r) { return r.d === x[0]; }); });
    if (!diffs.length) diffs = view.g === 'catch' ? G.diffs.slice(0, 1) : G.diffs;
    if (!diffs.some(function (x) { return x[0] === view.d; })) view.d = diffs[0][0];
    $('diffs').innerHTML = diffs.map(function (x) { return tabHtml('data-d', x[0], x[1], x[0] === view.d); }).join('');

    var stagesEl = $('stages');
    var hasSt = K.hasStages(view.g);
    stagesEl.hidden = !hasSt;
    if (hasSt) {
      if (!(view.st >= 1 && view.st <= G.stages)) view.st = 1;
      var has = [];
      for (var s = 1; s <= G.stages; s++) if (mine.some(function (r) { return r.d === view.d && (r.st | 0) === s; })) has.push(s);
      if (has.length && has.indexOf(view.st) < 0) view.st = has[0];
      // コースの なまえが ある ゲーム（うんてんし）は、きろくの ある コースだけ ならべる
      var sts = [];
      if (G.stageNames) sts = has.length ? has : [view.st];
      else for (var n0 = 1; n0 <= G.stages; n0++) sts.push(n0);
      stagesEl.innerHTML = sts.map(function (n) { return tabHtml('data-st', n, K.stageLabel(view.g, n), n === view.st); }).join('');
    }

    var b = K.board(view.g, view.d, view.st);
    $('caption').textContent = G.name + '・' + K.diffLabel(view.g, view.d) + (hasSt ? '・' + K.stageLabel(view.g, view.st) : '');
    if (b.length && !b.some(function (x) { return x.u.id === sel; })) sel = b[0].u.id;
    $('list').innerHTML = b.map(function (x) {
      var r = x.best;
      var sub = (r.g === 'shinkei' ? K.timeWords(r.t) + '・' : '') + md(r.at);
      return '<li><button type="button" class="row rank-' + x.rank + '" data-u="' + x.u.id + '" aria-pressed="' + (x.u.id === sel) + '"' +
        ' aria-label="' + x.rank + 'い ' + esc(KU.sayLabel(x.u)) + ' ' + esc(K.scoreText(r)) + '">' +
        '<span class="rank" aria-hidden="true">' + x.rank + 'い</span>' + KU.markSvg(x.u, 'kr-mark') +
        '<span aria-hidden="true">' + esc(KU.label(x.u)) + '</span>' +
        '<span class="score" aria-hidden="true">' + r.s + '<small>' + unit(r.g) + '</small><span class="sub">' + esc(sub) + '</span></span>' +
        '</button></li>';
    }).join('');
    $('list').hidden = !b.length;
    $('empty').hidden = !!b.length;
    $('empty').innerHTML = users.length ? 'まだ きろくが ないよ' : 'まだ ユーザーが いないよ<br><small>せんせいに とうろく して もらってね</small>';
    renderGraph(b.length ? sel : '');
    saveView();
  }

  // ---------- グラフ ----------
  var W = 760, H = 330, PL = 64, PR = 24, PT = 26, PB = 44;
  function niceMax(v) {
    if (v <= 5) return 5;
    var p = Math.pow(10, Math.floor(Math.log10(v)));
    var steps = [1, 2, 2.5, 5, 10];
    for (var i = 0; i < steps.length; i++) if (steps[i] * p >= v) return steps[i] * p;
    return 10 * p;
  }
  function praise(list, g) {
    if (list.length < 2) return '';
    var last = list[list.length - 1], prev = list[list.length - 2];
    var before = list.slice(0, -1);
    var bestBefore = before.reduce(function (a, x) { return K.better(x, a, g) < 0 ? x : a; }, before[0]);
    if (K.better(last, bestBefore, g) < 0) return 'じこベスト！ まえより のびたね！';
    if (K.better(last, prev, g) < 0) return 'まえより のびたね！';
    return '';
  }
  function renderGraph(id) {
    var el = $('graph');
    if (!id) { el.innerHTML = '<p class="empty">ゲームを すると ここに グラフが でるよ</p>'; return; }
    var u = KU.get(id);
    var list = all[id].filter(kindOf);
    var g = view.g, low = K.GAMES[g].order === 'low';
    var best = list.reduce(function (a, x) { return !a || K.better(x, a, g) < 0 ? x : a; }, null);
    var max = niceMax(Math.max.apply(null, list.map(function (x) { return x.s; }).concat([1])));
    var iw = W - PL - PR, ih = H - PT - PB;
    var x = function (i) { return list.length < 2 ? PL + iw / 2 : PL + iw * i / (list.length - 1); };
    var y = function (v) { return PT + ih * (1 - v / max); };
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + esc(KU.label(u)) + 'の てんすうの うつりかわり">';
    [0, max / 2, max].forEach(function (v) {
      s += '<line class="grid" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>' +
        '<text x="' + (PL - 10) + '" y="' + (y(v) + 7) + '" text-anchor="end">' + Math.round(v) + '</text>';
    });
    if (list.length > 1) s += '<path class="line" d="' + list.map(function (p, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.s).toFixed(1); }).join(' ') + '"/>';
    list.forEach(function (p, i) {
      s += '<circle class="dot' + (p === best ? ' best' : '') + '" cx="' + x(i).toFixed(1) + '" cy="' + y(p.s).toFixed(1) + '" r="' + (p === best ? 9 : 7) + '" data-i="' + i + '"/>';
    });
    var hw = list.length > 1 ? Math.max(10, iw / (list.length - 1) / 2) : 40;
    list.forEach(function (p, i) {
      var tip = mdShort(p.at) + '　' + K.scoreText(p) + (p === best ? '（いちばん）' : '');
      s += '<rect class="hit" x="' + (x(i) - hw).toFixed(1) + '" y="0" width="' + (hw * 2).toFixed(1) + '" height="' + H + '" data-i="' + i + '" data-tip="' + esc(tip) + '"/>';
    });
    s += '<text x="' + PL + '" y="' + (H - 10) + '" text-anchor="start">' + mdShort(list[0].at) + '</text>';
    if (list.length > 1) s += '<text x="' + (W - PR) + '" y="' + (H - 10) + '" text-anchor="end">' + mdShort(list[list.length - 1].at) + '</text>';
    s += '</svg>';
    el.innerHTML = '<p class="g-who">' + KU.markSvg(u, 'kr-mark') + esc(KU.label(u)) + ' の きろく</p>' +
      '<p class="g-praise">' + esc(praise(list, g)) + '</p>' +
      '<div class="g-wrap">' + s + '<div class="tip" hidden></div></div>' +
      '<p class="g-note">' + list.length + 'かい あそんだよ' + (low ? '（めくった かいすうは すくない ほど いい）' : '') + '・オレンジの まるが いちばん</p>';
    bindTip(el);
  }
  function bindTip(el) {
    var svg = el.querySelector('svg'), tip = el.querySelector('.tip'), wrap = el.querySelector('.g-wrap');
    if (!svg) return;
    function show(r) {
      var i = r.getAttribute('data-i');
      var dot = svg.querySelector('.dot[data-i="' + i + '"]');
      Array.prototype.forEach.call(svg.querySelectorAll('.dot.on'), function (d) { d.classList.remove('on'); });
      dot.classList.add('on');
      tip.textContent = r.getAttribute('data-tip');
      tip.hidden = false;
      var sb = svg.getBoundingClientRect(), wb = wrap.getBoundingClientRect();
      var k = Math.min(sb.width / W, sb.height / H);
      var ox = (sb.width - W * k) / 2 + sb.left - wb.left, oy = (sb.height - H * k) / 2 + sb.top - wb.top;
      var left = ox + Number(dot.getAttribute('cx')) * k;
      left = Math.max(tip.offsetWidth / 2, Math.min(wb.width - tip.offsetWidth / 2, left));
      tip.style.left = left + 'px';
      tip.style.top = (oy + Number(dot.getAttribute('cy')) * k) + 'px';
    }
    Array.prototype.forEach.call(svg.querySelectorAll('.hit'), function (r) {
      r.addEventListener('pointerenter', function () { show(r); });
      r.addEventListener('pointerdown', function () { show(r); });
    });
  }

  $('games').addEventListener('click', function (e) {
    var b = e.target.closest('[data-g]');
    if (!b) return;
    if (view.g !== b.dataset.g) { view.g = b.dataset.g; view.d = ''; view.st = 1; }
    render();
  });
  $('diffs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-d]');
    if (b) { view.d = b.dataset.d; render(); }
  });
  $('stages').addEventListener('click', function (e) {
    var b = e.target.closest('[data-st]');
    if (b) { view.st = Number(b.dataset.st); render(); }
  });
  $('list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-u]');
    if (b) { sel = b.dataset.u; render(); }
  });

  render();
})();
