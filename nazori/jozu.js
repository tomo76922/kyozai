// じょうずに かけた もじ：なぞって かいた もじの うち、うすい 線に いちばん ちかい ものを のこして、
// 先生が 入れた ことばを、本人の かいた もじだけで ならべて 画像に する
//
// ・のこすのは 1もじずつの 線の かたちだけ。ユーザーごとに、この iPad の 中（KUser の 保存）に だけ おく
// ・1もじに つき、線に ちかい じゅんに KEEP こ まで（先生が えらんだ ものは おいだされない）
// ・先生が 入れた ことばは 保存しない（とじると きえる）
// ・いつ・どの じゅんばんで かいたかは のこさない（「もじを いれる」の ことばが わからないように）
//
// 保存の かたち（なまえ 'nazori-jozu'）：
//   { v:1, c:{ 'あ': { n:かいた かず, p:先生が えらんだ 番号（0 は じどう）, t:[[番号, ずれ, '線 線 …'], …] } } }
//   線は 109 の マスの ざひょう。1点を 4もじで あらわす（encode）
(function (global) {
  'use strict';

  var KEY = 'nazori-jozu';
  var KEEP = 4;
  var MAX_CHARS = 60;
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  var OFF = 20, MUL = 25;       // -20〜143 を 0〜4095 に
  var INK = '#26231f';
  var SMALL = 'ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ';

  // ---------- 線を みじかく あらわす ----------
  function enc1(v) {
    var n = Math.max(0, Math.min(4095, Math.round((v + OFF) * MUL)));
    return ABC.charAt(n >> 6) + ABC.charAt(n & 63);
  }
  function encode(pts) {
    return pts.map(function (p) { return enc1(p.x) + enc1(p.y); }).join('');
  }
  function decode(s) {
    var out = [];
    for (var i = 0; i + 3 < s.length; i += 4) {
      var x = ABC.indexOf(s.charAt(i)) * 64 + ABC.indexOf(s.charAt(i + 1));
      var y = ABC.indexOf(s.charAt(i + 2)) * 64 + ABC.indexOf(s.charAt(i + 3));
      out.push({ x: x / MUL - OFF, y: y / MUL - OFF });
    }
    return out;
  }
  // 見た目が かわらない ていどに 点を へらす
  function thin(pts, eps) {
    if (pts.length < 3) return pts.slice();
    var keep = [], stack = [[0, pts.length - 1]];
    keep[0] = keep[pts.length - 1] = true;
    while (stack.length) {
      var r = stack.pop(), a = pts[r[0]], b = pts[r[1]], far = 0, k = -1;
      var dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
      for (var i = r[0] + 1; i < r[1]; i++) {
        var t = l2 ? Math.max(0, Math.min(1, ((pts[i].x - a.x) * dx + (pts[i].y - a.y) * dy) / l2)) : 0;
        var ex = a.x + t * dx - pts[i].x, ey = a.y + t * dy - pts[i].y, d = Math.sqrt(ex * ex + ey * ey);
        if (d > far) { far = d; k = i; }
      }
      if (far > eps) { keep[k] = true; stack.push([r[0], k], [k, r[1]]); }
    }
    return pts.filter(function (p, i) { return keep[i]; });
  }

  // ---------- 保存 ----------
  function load(store) {
    var d = null;
    try { d = JSON.parse(store.getItem(KEY) || 'null'); } catch (e) {}
    return d && d.v === 1 && d.c && typeof d.c === 'object' ? d : { v: 1, c: {} };
  }
  function trim(e, keep) {
    e.t.sort(function (a, b) { return a[1] - b[1]; });
    e.t = e.t.filter(function (x, i) { return i < keep || x[0] === e.p; });
  }
  function save(store, d) {
    // もじの ならびから かいた じゅんばんが わからないように、いつも おなじ じゅんに する
    var c = {};
    Object.keys(d.c).sort().forEach(function (k) { c[k] = d.c[k]; });
    var s = JSON.stringify({ v: 1, c: c });
    try { store.setItem(KEY, s); return store.getItem(KEY) === s; } catch (e) { return false; }
  }
  // かけた 1もじを くわえる。strokes：[[{x,y}…]…]、err：線からの ずれ（小さいほど じょうず）
  function add(store, ch, strokes, err) {
    if (!store || !strokes.length) return false;
    var d = load(store);
    var e = d.c[ch] || (d.c[ch] = { n: 0, p: 0, t: [] });
    e.n++;
    e.t.push([e.n, Math.round(err * 100) / 100, strokes.map(function (s) { return encode(thin(s, 0.12)); }).join(' ')]);
    trim(e, KEEP);
    if (save(store, d)) return true;
    // 保存の 場所が たりない ときは、1もじ 1こに へらして もういちど
    Object.keys(d.c).forEach(function (k) { trim(d.c[k], 1); });
    return save(store, d);
  }
  function picked(e) {
    if (!e || !e.t.length) return null;
    return (e.p && e.t.filter(function (x) { return x[0] === e.p; })[0]) || e.t[0];
  }
  function strokesOf(t) { return t[2].split(' ').map(decode); }

  // ---------- ならべる ----------
  function isAbc(c) { return /^[A-Za-z'\-.,!?]$/.test(c); }
  // 1もじの 線を、マスの 中の どこに おくか（小さい もじ・たてがきの のばす ぼう）
  function place(ch, strokes, tate) {
    var f = null;
    if (SMALL.indexOf(ch) >= 0) {
      f = tate ? function (p) { return { x: p.x * 0.8 + 27, y: (p.y - 34) * 0.8 + 8 }; }
        : function (p) { return { x: 30 + (p.x - 30) * 0.8, y: 98 + (p.y - 98) * 0.8 }; };
    } else if (ch === 'ー' && tate) f = function (p) { return { x: 109 - p.y, y: p.x }; };
    return f ? strokes.map(function (s) { return s.map(f); }) : strokes;
  }
  // lines：[['お','め',' ','で'], …] → { W, H, cells:[{ ch, x, y, w, h, s }] }（s が null は まだ ない もじ）
  function layout(lines, d, tate) {
    var PITCH = 104, GAP = 16, M = 12, SP = 50;
    var cells = [], long = 0;
    lines.forEach(function (line, li) {
      var at = 0;
      line.forEach(function (ch) {
        if (ch === ' ') { at += SP; return; }
        var t = picked(d.c[ch]);
        var s = t ? place(ch, strokesOf(t), tate) : null;
        var w = 109, dx = 0;
        if (s && isAbc(ch) && !tate) {
          var lo = Infinity, hi = -Infinity;
          s.forEach(function (st) { st.forEach(function (p) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x); }); });
          w = hi - lo + 24; dx = 12 - lo;
        }
        cells.push({ ch: ch, li: li, at: at, w: w, h: 109,
          s: s && s.map(function (st) { return st.map(function (p) { return { x: p.x + dx, y: p.y }; }); }) });
        at += w === 109 ? PITCH : w;
      });
      long = Math.max(long, at + 5);
    });
    var cross = lines.length * 109 + (lines.length - 1) * GAP;
    var W = (tate ? cross : long) + M * 2, H = (tate ? long : cross) + M * 2;
    cells.forEach(function (c) {
      if (tate) { c.x = W - M - 109 - c.li * (109 + GAP); c.y = M + c.at; }
      else { c.x = M + c.at; c.y = M + c.li * (109 + GAP); }
    });
    return { W: W, H: H, cells: cells };
  }
  function dOf(s) {
    var h = 'M' + s[0].x.toFixed(2) + ' ' + s[0].y.toFixed(2);
    if (s.length === 1) return h + 'l0.01 0';
    for (var i = 1; i < s.length; i++) h += 'L' + s[i].x.toFixed(2) + ' ' + s[i].y.toFixed(2);
    return h;
  }
  function inkSvg(strokes, w) {
    return '<g fill="none" stroke="' + INK + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round">' +
      strokes.map(function (s) { return '<path d="' + dOf(s) + '"/>'; }).join('') + '</g>';
  }
  function toCanvas(L, w, white) {
    var k = Math.min(4, 4096 / L.W, 4096 / L.H, Math.sqrt(12e6 / (L.W * L.H)));
    var cv = document.createElement('canvas');
    cv.width = Math.round(L.W * k);
    cv.height = Math.round(L.H * k);
    var g = cv.getContext('2d');
    if (white) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, cv.width, cv.height); }
    g.scale(k, k);
    g.strokeStyle = INK;
    g.lineWidth = w;
    g.lineCap = g.lineJoin = 'round';
    L.cells.forEach(function (c) {
      (c.s || []).forEach(function (s) {
        g.beginPath();
        g.moveTo(c.x + s[0].x, c.y + s[0].y);
        if (s.length === 1) g.lineTo(c.x + s[0].x + 0.01, c.y + s[0].y);
        for (var i = 1; i < s.length; i++) g.lineTo(c.x + s[i].x, c.y + s[i].y);
        g.stroke();
      });
    });
    return cv;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- 先生用の 画面 ----------
  // parse：入れた ことばを 1もじずつに わける（nazori.js の「もじを いれる」と おなじ）
  // hasData：なぞりがきに ある もじか
  function section(opt) {
    var sec = document.createElement('section');
    sec.className = 'md-set-sec';
    sec.setAttribute('aria-labelledby', 'jzSetH');
    sec.innerHTML = '<h3 class="md-set-h" id="jzSetH">じょうずに かけた もじで ことばを つくる</h3>' +
      '<p class="md-set-note">なぞって かいた もじの うち、うすい 線に いちばん ちかい ものを、1もじずつ じどうで のこして います（ユーザーごと）。' +
      'ことばを 入れると、本人の かいた もじだけで ならべて、がぞうに できます。</p>' +
      '<button type="button" class="md-btn" data-k="open">ことばを つくる</button>';

    var ov = document.createElement('div');
    ov.className = 'jz';
    ov.hidden = true;
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'じょうずに かけた もじで ことばを つくる');
    function seg(k, label, list) {
      return '<div class="seg" role="group" aria-label="' + label + '" data-seg="' + k + '">' + list.map(function (x) {
        return '<button type="button" class="seg-btn" data-v="' + x[0] + '">' + x[1] + '</button>';
      }).join('') + '</div>';
    }
    ov.innerHTML = '<div class="jz-in">' +
      '<div class="md-set-head"><h2 class="md-set-title">じょうずに かけた もじ</h2>' +
      '<button type="button" class="md-btn" data-k="close">とじる</button></div>' +
      '<div class="jz-users" data-k="users" role="group" aria-label="だれの もじ"></div>' +
      '<label class="jz-label" for="jzInput">ことばを いれてください（かいぎょうも できます）</label>' +
      '<textarea class="custom-input jz-input" id="jzInput" rows="2" maxlength="120" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"></textarea>' +
      '<p class="custom-err" data-k="err" role="alert" hidden></p>' +
      '<div class="jz-opts">' +
      seg('dir', 'むき', [['yoko', 'よこがき'], ['tate', 'たてがき']]) +
      seg('w', 'せんの ふとさ', [['5', 'ふつう'], ['8', 'ふとい'], ['11', 'もっと ふとい']]) +
      seg('bg', 'うしろ', [['white', 'うしろ しろ'], ['none', 'うしろ とうめい']]) + '</div>' +
      '<div class="jz-view" data-k="view"></div>' +
      '<div class="jz-pick" data-k="pick" hidden></div>' +
      '<button type="button" class="md-btn jz-save" data-k="save" disabled>がぞうに ほぞん</button>' +
      '<p class="jz-label">のこって いる もじ（おすと えらびなおせます）</p>' +
      '<div class="jz-have" data-k="have"></div>' +
      '</div>' +
      '<div class="jz-out" data-k="out" hidden><div class="jz-out-in"><p>がぞうを ながおしして「写真に追加」か、したの ボタンで ほぞん できます</p>' +
      '<img alt="つくった がぞう"><div class="jz-opts"><a class="md-btn" download="moji.png">ダウンロード</a>' +
      '<button type="button" class="md-btn" data-k="outClose">とじる</button></div></div></div>';
    document.body.appendChild(ov);

    function q(k) { return ov.querySelector('[data-k="' + k + '"]'); }
    var input = ov.querySelector('.jz-input');
    var set = { dir: 'yoko', w: '8', bg: 'white' };
    var uid = '', data = { v: 1, c: {} }, L = null, pickCh = '';

    function store() { return global.KUser ? KUser.storeFor(uid) : global.kyozaiStore; }
    function users() {
      if (!global.KUser) return [];
      var l = KUser.list(), cur = KUser.current();
      // ゲスト・せんせいの もじは、ページを とじるまでの あいだだけ ある
      if (cur && !cur.rec && Object.keys(load(KUser.storeFor(cur.id)).c).length) l = l.concat([cur]);
      return l;
    }
    function renderUsers() {
      var l = users();
      q('users').innerHTML = l.map(function (u) {
        return '<button type="button" class="jz-user" data-u="' + u.id + '" aria-pressed="' + (u.id === uid) + '" aria-label="' + esc(KUser.sayLabel(u)) + '">' +
          KUser.markSvg(u) + '<span>' + esc(KUser.label(u)) + '</span></button>';
      }).join('');
    }
    function lines() {
      return input.value.replace(/\s+$/, '').split('\n').map(function (ln) {
        var out = [];
        ln.split(/[ \u3000\t]+/).forEach(function (w, i) {
          if (i) out.push(' ');
          out = out.concat(opt.parse(w));
        });
        return out;
      });
    }
    function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
    function render() {
      Array.prototype.forEach.call(ov.querySelectorAll('[data-seg]'), function (g) {
        Array.prototype.forEach.call(g.children, function (b) { b.setAttribute('aria-pressed', String(set[g.dataset.seg] === b.dataset.v)); });
      });
      var ls = lines();
      var all = [].concat.apply([], ls).filter(function (c) { return c !== ' '; });
      var bad = uniq(all.filter(function (c) { return !opt.hasData(c); }));
      var none = uniq(all.filter(function (c) { return opt.hasData(c) && !data.c[c]; }));
      var over = all.length > MAX_CHARS;
      var m = [];
      if (over) m.push(MAX_CHARS + 'もじ までに してください（いま ' + all.length + 'もじ）');
      if (none.length) m.push('まだ かいて いない もじ：' + none.join('・') + '（なぞりがきで かくと、でて きます）');
      if (bad.length) m.push('なぞりがきに ない もじ：' + bad.join('・'));
      if (!over && m.length && all.some(function (c) { return data.c[c]; })) m.push('この まま ほぞん すると、その ところは あきます。');
      q('err').textContent = m.join('　');
      q('err').hidden = !m.length;
      L = all.length && !over ? layout(ls, data, set.dir === 'tate') : null;
      var can = !!L && L.cells.some(function (c) { return c.s; });
      q('save').disabled = !can;
      q('view').classList.toggle('is-clear', set.bg === 'none');
      q('view').classList.toggle('is-tate', set.dir === 'tate');
      q('view').innerHTML = !L ? '<p class="jz-empty">ここに 本人の かいた もじが ならびます</p>' :
        '<svg viewBox="0 0 ' + L.W + ' ' + L.H + '" style="--w:' + L.W + ';--h:' + L.H + '">' + L.cells.map(function (c) {
          var h = '<g transform="translate(' + c.x + ' ' + c.y + ')"' + (c.s ? ' class="jz-cell" data-ch="' + esc(c.ch) + '" role="button" tabindex="0" aria-label="' + esc(c.ch) + ' を えらびなおす"' : '') + '>' +
            '<rect width="' + c.w + '" height="' + c.h + '" fill="transparent"/>';
          if (c.s) h += inkSvg(c.s, set.w);
          else h += '<rect class="jz-none" x="12" y="12" width="85" height="85" rx="10"/><text class="jz-none-t" x="54.5" y="70">' + esc(c.ch) + '</text>';
          return h + '</g>';
        }).join('') + '</svg>';
      var have = Object.keys(data.c);
      q('have').innerHTML = have.length ? have.map(function (c) {
        return '<button type="button" class="custom-chip jz-chip" data-ch="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('') : '<p class="jz-empty">まだ ありません。なぞりがきで さいごまで かけると、ここに ふえます。</p>';
      renderPick();
    }
    function renderPick() {
      var e = data.c[pickCh], box = q('pick');
      box.hidden = !e;
      if (!e) { box.innerHTML = ''; return; }
      var now = picked(e);
      box.innerHTML = '<div class="jz-pick-h"><b>「' + esc(pickCh) + '」 どれを つかう？</b><button type="button" class="md-btn" data-pick-close>きめる</button></div>' +
        '<div class="jz-cands">' + e.t.map(function (t, i) {
          return '<button type="button" class="jz-cand" data-id="' + (i ? t[0] : 0) + '" aria-pressed="' + (t === now) + '" aria-label="' + (i + 1) + 'ばんめに せんに ちかい もじ">' +
            '<svg viewBox="-4 -4 117 117" aria-hidden="true">' + inkSvg(strokesOf(t), set.w) + '</svg>' +
            '<span>' + (i ? (i + 1) + 'ばんめ' : 'じどう（いちばん）') + '</span></button>';
        }).join('') + '</div>';
    }
    function pick(ch) {
      pickCh = ch;
      renderPick();
      if (q('pick').scrollIntoView) q('pick').scrollIntoView({ block: 'nearest' });
    }
    function setUser(id) {
      uid = id;
      data = load(store());
      pickCh = '';
      renderUsers();
      render();
    }
    function open() {
      var l = users(), cur = global.KUser && KUser.current();
      var hit = cur && l.filter(function (u) { return u.id === cur.id; })[0];
      input.value = '';
      setUser(hit ? hit.id : l.length ? l[0].id : cur ? cur.id : '');
      ov.hidden = false;
      ov.scrollTop = 0;
      q('close').focus({ preventScroll: true });
    }
    function closeOut() { q('out').hidden = true; q('out').querySelector('img').removeAttribute('src'); q('out').querySelector('a').removeAttribute('href'); }
    function close() {
      closeOut();
      input.value = '';
      L = null;
      q('view').innerHTML = '';
      ov.hidden = true;
      sec.querySelector('[data-k="open"]').focus({ preventScroll: true });
    }

    function saveImage() {
      if (!L) return;
      var url;
      try { url = toCanvas(L, Number(set.w), set.bg === 'white').toDataURL('image/png'); } catch (e) { return; }
      var file = null;
      try {
        var bin = atob(url.split(',')[1]), arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        file = new File([arr], 'moji.png', { type: 'image/png' });
      } catch (e) {}
      function fallback() {
        q('out').querySelector('img').src = url;
        q('out').querySelector('a').href = url;
        q('out').hidden = false;
      }
      // iPad：「共有」が ひらくので「画像を保存」を えらぶと 写真に 入る
      var ok = false;
      try { ok = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) {}
      if (!ok) { fallback(); return; }
      navigator.share({ files: [file] }).catch(function (err) { if (!err || err.name !== 'AbortError') fallback(); });
    }

    sec.querySelector('[data-k="open"]').addEventListener('click', open);
    input.addEventListener('input', render);
    ov.addEventListener('click', function (e) {
      var t = e.target;
      var b = t.closest('[data-u]');
      if (b) { setUser(b.dataset.u); return; }
      b = t.closest('[data-v]');
      if (b) { set[b.parentNode.dataset.seg] = b.dataset.v; render(); return; }
      b = t.closest('[data-ch]');
      if (b) { pick(b.getAttribute('data-ch')); return; }
      b = t.closest('[data-id]');
      if (b) {
        data = load(store());
        if (data.c[pickCh]) { data.c[pickCh].p = Number(b.dataset.id); save(store(), data); }
        render();
        return;
      }
      if (t.closest('[data-pick-close]')) { pickCh = ''; renderPick(); return; }
      b = t.closest('[data-k]');
      if (!b) return;
      if (b.dataset.k === 'close') close();
      else if (b.dataset.k === 'save') saveImage();
      else if (b.dataset.k === 'outClose') closeOut();
    });
    // うしろの「せってい」まで いっしょに とじないように
    document.addEventListener('keydown', function (e) {
      if (ov.hidden) return;
      if (e.key === 'Escape') { e.stopPropagation(); if (!q('out').hidden) closeOut(); else close(); }
      else if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('jz-cell')) { e.preventDefault(); pick(e.target.getAttribute('data-ch')); }
    }, true);
    window.addEventListener('pagehide', function () { if (!ov.hidden) close(); });

    sec.isOpen = function () { return !ov.hidden; };
    return sec;
  }

  global.NazoriJozu = { KEY: KEY, add: add, load: load, section: section };
})(window);
