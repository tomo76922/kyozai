// ユーザー（共通の部品）：1台の iPad を いろいろな 人で つかう ための しくみ
//
// ・1台の iPad に 10人まで ユーザーを とうろく できる。名前は 入れず、イニシャル（アルファベット 2もじ）と
//   いろ（10しょく）× どうぶつ（10しゅるい）の しるしで 区別する（れい：T.K あおい うさぎ）
// ・「ゲスト」と「せんせい」も えらべる。この 2つは きろくを のこさない（その ときの あいだだけ）
// ・教材を はじめる ときに「だれが やる？」と きく（メニューで 教材を おした とき）。
//   何人かで あそぶ 教材は、あそぶ 人を 何人か えらべる（えらんだ じゅんばんに 番が まわる）
// ・前に えらんだ 人を おぼえておき、すぐ 同じ 人・同じ メンバーで はじめられる
// ・教材の ページでは、画面の すみに いまの 人の しるしを 小さく 出す。ながおしで かえられる
// ・せっていや きろくは「ku.<ユーザー>.<名前>」の 形で、この iPad の 中（ブラウザの 保存領域）に だけ 保存する。
//   外には 送らない。ゲスト・せんせいの ぶんは、ページを とじると きえる 場所（sessionStorage）に おく
// ・これまでの せっていや きろくは、さいしょに とうろく した 1人目に そのまま ひきつぐ
//   （1人目の ぶんが まだ ない ときは、まえの 名前で 保存した ものを 読む）
//
// つかいかた（くわしくは README の「ユーザー」）:
//   教材の ページ：<head> の さいごに
//     <script src="../shared/user.js" data-page="nazori" data-who="one"></script>
//       data-who：one（1人）／multi（何人か。data-max で 上限）
//       data-corner：すみの しるしの ばしょ（bl 左下・br 右下・tl 左上・tr 右上。はじめは bl）
//   保存：localStorage の かわりに KUser.store.getItem / setItem / removeItem を つかう
//   いまの 人：KUser.current()（1人目）、KUser.players()（何人か）、KUser.isGuest()
(function (global) {
  'use strict';

  var DATA_KEY = 'kyozai-users-v1';     // とうろく した ユーザーの 一覧（iPad ぜんたい）
  var SESS_KEY = 'kyozai-who-v1';       // いま つかって いる 人（ページを とじると きえる）
  var GUEST_PRE = 'kg.';                // ゲスト・せんせいの 一時的な 保存
  var MAX = 10;
  var INK = '#3d3a35';
  var WHITE = '#fffaf0';
  // iPad ぜんたいで 1つの もの（ユーザーごとに しない もの）。1人目を けす ときに のこす
  // iPad ぜんたいの 保存（ユーザーの ものでは ない。1人目の ひきつぎ・けす・うつす で さわらない）
  var DEVICE_KEYS = [DATA_KEY, 'kyozai-lock-v1', 'kyozai-unlocked', 'kyozai-ranking-v1', 'kyozai-ranking-view', 'kyozai-ranking-cam',
    'kyozai-name-v1', 'kimochi-slow', 'kimochi-tab', 'slow', 'tab', 'timer-minutes'];

  // ---------- いろと どうぶつ ----------
  var COLORS = [
    { name: 'あか', adj: 'あかい', fill: '#e0524a' },
    { name: 'オレンジ', adj: 'オレンジの', fill: '#f08a2e' },
    { name: 'きいろ', adj: 'きいろい', fill: '#f3c93a' },
    { name: 'きみどり', adj: 'きみどりの', fill: '#a6d05a' },
    { name: 'みどり', adj: 'みどりの', fill: '#3f9a5a' },
    { name: 'みずいろ', adj: 'みずいろの', fill: '#62c0e4' },
    { name: 'あお', adj: 'あおい', fill: '#3f6fc6' },
    { name: 'むらさき', adj: 'むらさきの', fill: '#9563c4' },
    { name: 'ピンク', adj: 'ピンクの', fill: '#f39cc2' },
    { name: 'ちゃいろ', adj: 'ちゃいろの', fill: '#a0714a' }
  ];

  function eye(x, y, r) {
    r = r || 6.5;
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + WHITE + '" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="' + x + '" cy="' + (y + r * 0.08) + '" r="' + (r * 0.5).toFixed(1) + '" fill="' + INK + '"/>';
  }
  function eyes(y, dx, r) { return eye(50 - dx, y, r) + eye(50 + dx, y, r); }
  function body(fill, d) { return '<g fill="' + fill + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round">' + d + '</g>'; }
  var SHADE = ' fill="#000" fill-opacity=".16" stroke="none"';
  var LIGHT = ' fill="#fff" fill-opacity=".5" stroke="none"';
  function muzzle(y, rx, ry) {
    return '<ellipse cx="50" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + WHITE + '" stroke="' + INK + '" stroke-width="2.5"/>';
  }
  function nose(y) { return '<ellipse cx="50" cy="' + y + '" rx="5" ry="3.6" fill="' + INK + '"/>'; }
  function maneStar() {
    var d = '';
    for (var i = 0; i < 28; i++) {
      var r = i % 2 ? 37 : 45;
      var a = -Math.PI / 2 + i * Math.PI / 14;
      d += (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (53 + Math.sin(a) * r).toFixed(1);
    }
    return d + 'Z';
  }
  var MANE = maneStar();

  var ANIMALS = [
    { name: 'うさぎ', draw: function (f) {
      return body(f, '<ellipse cx="37" cy="26" rx="8.5" ry="21"/><ellipse cx="63" cy="26" rx="8.5" ry="21"/>') +
        '<ellipse cx="37" cy="28" rx="3.5" ry="13" fill="#f7b6c8"/><ellipse cx="63" cy="28" rx="3.5" ry="13" fill="#f7b6c8"/>' +
        body(f, '<circle cx="50" cy="63" r="28"/>') + eyes(58, 11) + muzzle(75, 9, 6.5) +
        '<path d="M46.5 71h7l-3.5 3.6z" fill="#e57a96"/>';
    } },
    { name: 'ねこ', draw: function (f) {
      return body(f, '<path d="M23 50L26 13L48 33Z"/><path d="M77 50L74 13L52 33Z"/><circle cx="50" cy="59" r="31"/>') +
        '<path d="M29 37L30 22L40 31Z" fill="#f7b6c8"/><path d="M71 37L70 22L60 31Z" fill="#f7b6c8"/>' +
        eyes(55, 12) + muzzle(70, 10, 7) + '<path d="M46.5 66h7l-3.5 3.6z" fill="#e57a96"/>' +
        '<path d="M14 64l18 3M14 73l18-2M86 64l-18 3M86 73l-18-2" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>';
    } },
    { name: 'いぬ', draw: function (f) {
      return body(f, '<circle cx="50" cy="57" r="29"/>') +
        body(f, '<path d="M30 30C14 30 9 58 16 70C24 78 31 62 34 46Z"/><path d="M70 30C86 30 91 58 84 70C76 78 69 62 66 46Z"/>') +
        '<path d="M30 30C14 30 9 58 16 70C24 78 31 62 34 46Z"' + SHADE + '/><path d="M70 30C86 30 91 58 84 70C76 78 69 62 66 46Z"' + SHADE + '/>' +
        eyes(53, 11) + muzzle(71, 13, 10) + nose(66) +
        '<path d="M50 70v5M44 76q6 4 12 0" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>';
    } },
    { name: 'くま', draw: function (f) {
      return body(f, '<circle cx="26" cy="30" r="13"/><circle cx="74" cy="30" r="13"/>') +
        '<circle cx="26" cy="30" r="6"' + SHADE + '/><circle cx="74" cy="30" r="6"' + SHADE + '/>' +
        body(f, '<circle cx="50" cy="59" r="31"/>') + eyes(53, 13) + muzzle(71, 13, 10) + nose(66);
    } },
    { name: 'ぞう', draw: function (f) {
      return body(f, '<ellipse cx="20" cy="50" rx="18" ry="25"/><ellipse cx="80" cy="50" rx="18" ry="25"/>') +
        '<ellipse cx="22" cy="51" rx="10" ry="16"' + SHADE + '/><ellipse cx="78" cy="51" rx="10" ry="16"' + SHADE + '/>' +
        body(f, '<circle cx="50" cy="47" r="25"/><path d="M41 60C41 76 44 90 56 93C63 94 67 86 60 85C53 84 57 72 59 60Z"/>') +
        eyes(44, 10, 6);
    } },
    { name: 'ライオン', draw: function (f) {
      return body(f, '<path d="' + MANE + '"/>') +
        body(f, '<circle cx="32" cy="32" r="7"/><circle cx="68" cy="32" r="7"/><circle cx="50" cy="54" r="26"/>') +
        '<circle cx="50" cy="54" r="24"' + LIGHT + '/>' + eyes(50, 10, 6) + muzzle(64, 11, 8) + nose(60);
    } },
    { name: 'ペンギン', draw: function (f) {
      return body(f, '<path d="M50 9C76 9 87 35 87 59C87 82 71 94 50 94C29 94 13 82 13 59C13 35 24 9 50 9Z"/>') +
        '<path d="M50 30C58 21 75 27 73 46C73 63 62 77 50 80C38 77 27 63 27 46C25 27 42 21 50 30Z" fill="' + WHITE + '" stroke="' + INK + '" stroke-width="3"/>' +
        eyes(47, 10, 6) + '<path d="M42 57H58L50 68Z" fill="#f3a531" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
    } },
    { name: 'かえる', draw: function (f) {
      return body(f, '<circle cx="30" cy="36" r="15"/><circle cx="70" cy="36" r="15"/><ellipse cx="50" cy="63" rx="39" ry="27"/>') +
        eye(30, 35, 8.5) + eye(70, 35, 8.5) +
        '<circle cx="25" cy="66" r="5" fill="#f39cc2" fill-opacity=".8"/><circle cx="75" cy="66" r="5" fill="#f39cc2" fill-opacity=".8"/>' +
        '<path d="M33 67Q50 81 67 67" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>';
    } },
    { name: 'とり', draw: function (f) {
      return body(f, '<path d="M45 30C40 14 49 7 52 15C56 7 66 11 58 29Z"/><circle cx="50" cy="59" r="32"/>') +
        '<ellipse cx="25" cy="68" rx="7" ry="12"' + SHADE + '/><ellipse cx="75" cy="68" rx="7" ry="12"' + SHADE + '/>' +
        eyes(54, 12) + '<path d="M41 64L50 58L59 64L50 71Z" fill="#f3a531" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
    } },
    { name: 'きつね', draw: function (f) {
      return body(f, '<path d="M19 52L22 9L46 33Z"/><path d="M81 52L78 9L54 33Z"/>') +
        '<path d="M25 38L26 21L37 31Z"' + SHADE + '/><path d="M75 38L74 21L63 31Z"' + SHADE + '/>' +
        body(f, '<path d="M13 45C13 31 31 25 50 25C69 25 87 31 87 45C87 63 67 86 50 92C33 86 13 63 13 45Z"/>') +
        '<path d="M17 51C29 53 41 63 50 91C37 85 21 68 17 51Z" fill="' + WHITE + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M83 51C71 53 59 63 50 91C63 85 79 68 83 51Z" fill="' + WHITE + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        eyes(52, 13) + '<circle cx="50" cy="86" r="4.5" fill="' + INK + '"/>';
    } }
  ];

  // ゲスト・せんせいの しるし
  function guestArt() {
    return '<circle cx="50" cy="50" r="44" fill="#ece6d8" stroke="' + INK + '" stroke-width="4" stroke-dasharray="9 6"/>' +
      '<circle cx="50" cy="39" r="14" fill="#b9ae99"/><path d="M24 80C24 63 36 57 50 57C64 57 76 63 76 80Z" fill="#b9ae99"/>' +
      '<text x="50" y="46" text-anchor="middle" font-size="20" font-weight="700" fill="' + WHITE + '" font-family="system-ui,sans-serif">?</text>';
  }
  function senseiArt() {
    return '<circle cx="50" cy="50" r="44" fill="#dce9de" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M22 86C22 66 35 59 50 59C65 59 78 66 78 86Z" fill="#4f7a5f" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M44 60L50 72L56 60" fill="' + WHITE + '" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<circle cx="50" cy="40" r="15" fill="#f6d7b8" stroke="' + INK + '" stroke-width="3.5"/>' +
      '<path d="M35 38C35 26 43 22 50 22C59 22 66 27 65 38C60 33 50 31 40 34Z" fill="#5a4a3c"/>' +
      '<path d="M78 14l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2-6.5-3.4-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z" fill="#f3c93a" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
  }

  // ---------- 保存の 道具（つかえない ときは メモリに おく） ----------
  var memLocal = {}, memSess = {};
  var LS = {
    get: function (k) { try { var v = localStorage.getItem(k); return v; } catch (e) { return k in memLocal ? memLocal[k] : null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { memLocal[k] = String(v); } },
    remove: function (k) { try { localStorage.removeItem(k); } catch (e) {} delete memLocal[k]; },
    keys: function () { var out = []; try { for (var i = 0; i < localStorage.length; i++) out.push(localStorage.key(i)); } catch (e) { out = Object.keys(memLocal); } return out; }
  };
  var SS = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return k in memSess ? memSess[k] : null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { memSess[k] = String(v); } },
    remove: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} delete memSess[k]; },
    keys: function () { var out = []; try { for (var i = 0; i < sessionStorage.length; i++) out.push(sessionStorage.key(i)); } catch (e) { out = Object.keys(memSess); } return out; }
  };

  // ---------- ユーザーの 一覧 ----------
  // { v:1, list:[{ id, i:'TK', c:いろ, a:どうぶつ, legacy:true }], seq, made:1人目を つくった, legacyGone, last:{ 教材:[id] }, lastOne }
  var data = loadData();
  function loadData() {
    var d = null;
    try { d = JSON.parse(LS.get(DATA_KEY) || 'null'); } catch (e) {}
    var out = { v: 1, list: [], seq: 0, made: false, legacyGone: false, last: {}, lastOne: '' };
    if (!d || typeof d !== 'object') return out;
    if (Array.isArray(d.list)) {
      d.list.forEach(function (u) {
        if (!u || typeof u.id !== 'string' || !/^u\d+$/.test(u.id)) return;
        if (!/^[A-Z]{2}$/.test(u.i) || !(u.c >= 0 && u.c < COLORS.length) || !(u.a >= 0 && u.a < ANIMALS.length)) return;
        if (out.list.length >= MAX) return;
        out.list.push({ id: u.id, i: u.i, c: u.c | 0, a: u.a | 0, legacy: u.legacy === true });
      });
    }
    out.seq = d.seq > 0 ? d.seq | 0 : 0;
    out.made = d.made === true || out.list.length > 0;
    out.legacyGone = d.legacyGone === true;
    if (d.last && typeof d.last === 'object') {
      Object.keys(d.last).forEach(function (k) {
        if (Array.isArray(d.last[k])) out.last[k] = d.last[k].filter(function (x) { return typeof x === 'string'; }).slice(0, 8);
      });
    }
    if (typeof d.lastOne === 'string') out.lastOne = d.lastOne;
    return out;
  }
  function saveData() { LS.set(DATA_KEY, JSON.stringify(data)); }

  function findUser(id) {
    for (var i = 0; i < data.list.length; i++) if (data.list[i].id === id) return data.list[i];
    return null;
  }
  function isGuestId(id) { return /^g[1-9]$/.test(id); }
  function isSpecialId(id) { return id === 'sensei' || isGuestId(id); }
  function validId(id) { return typeof id === 'string' && (isSpecialId(id) || !!findUser(id)); }

  // ユーザーの ようす（画面に 出す ための もの）
  function get(id) {
    var u = findUser(id);
    if (u) return { id: u.id, i: u.i, c: u.c, a: u.a, legacy: u.legacy, guest: false, sensei: false, rec: true };
    if (id === 'sensei') return { id: 'sensei', guest: false, sensei: true, rec: false };
    if (isGuestId(id)) return { id: id, n: Number(id.slice(1)), guest: true, sensei: false, rec: false };
    return null;
  }
  function asUser(x) { return typeof x === 'string' ? get(x) : x; }
  function initials(i) { return i ? i.charAt(0) + '.' + i.charAt(1) : ''; }
  // 「T.K」「ゲスト」「せんせい」
  function label(x) {
    var u = asUser(x);
    if (!u) return '';
    if (u.sensei) return 'せんせい';
    if (u.guest) return u.n > 1 ? 'ゲスト' + u.n : 'ゲスト';
    return initials(u.i);
  }
  // 「あおい うさぎ」
  function markLabel(x) {
    var u = asUser(x);
    if (!u || u.guest || u.sensei) return '';
    return COLORS[u.c].adj + ' ' + ANIMALS[u.a].name;
  }
  // 読みあげ・aria 用
  function sayLabel(x) {
    var u = asUser(x);
    if (!u) return '';
    if (u.guest || u.sensei) return label(u);
    return initials(u.i) + '、' + markLabel(u);
  }
  function artSvg(c, a, cls) {
    return '<svg class="' + (cls || 'ku-mark') + '" viewBox="0 0 100 100" aria-hidden="true">' + ANIMALS[a].draw(COLORS[c].fill) + '</svg>';
  }
  function markSvg(x, cls) {
    var u = asUser(x);
    var inner = !u ? guestArt() : u.sensei ? senseiArt() : u.guest ? guestArt() : ANIMALS[u.a].draw(COLORS[u.c].fill);
    return '<svg class="' + (cls || 'ku-mark') + '" viewBox="0 0 100 100" aria-hidden="true">' + inner + '</svg>';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- ユーザーごとの 保存 ----------
  var storeCache = {};
  function storeFor(id) {
    if (storeCache[id]) return storeCache[id];
    var s;
    if (findUser(id)) {
      var pre = 'ku.' + id + '.';
      s = {
        getItem: function (k) {
          var v = LS.get(pre + k);
          if (v === null) {
            // 1人目は、まえの 名前で 保存した ものも 読む（これまでの データを ひきつぐ）
            var u = findUser(id);
            if (u && u.legacy && !data.legacyGone) v = LS.get(k);
          }
          return v;
        },
        setItem: function (k, v) { LS.set(pre + k, String(v)); },
        removeItem: function (k) {
          LS.remove(pre + k);
          var u = findUser(id);
          if (u && u.legacy) LS.remove(k);
        },
        saved: true
      };
    } else {
      // ゲスト・せんせい：きろくを のこさない（ページを とじると きえる 場所に おく）
      s = {
        getItem: function (k) { return SS.get(GUEST_PRE + k); },
        setItem: function (k, v) { SS.set(GUEST_PRE + k, String(v)); },
        removeItem: function (k) { SS.remove(GUEST_PRE + k); },
        saved: false
      };
    }
    storeCache[id] = s;
    return s;
  }
  function clearGuestStore() {
    SS.keys().forEach(function (k) { if (k && k.indexOf(GUEST_PRE) === 0) SS.remove(k); });
  }
  // そのユーザーの 保存を ぜんぶ けす
  function wipeUser(id) {
    var u = findUser(id);
    var pre = 'ku.' + id + '.';
    LS.keys().forEach(function (k) {
      if (!k) return;
      if (k.indexOf(pre) === 0) LS.remove(k);
      else if (u && u.legacy && !data.legacyGone && k.indexOf('ku.') !== 0 && DEVICE_KEYS.indexOf(k) === -1) LS.remove(k);
    });
  }

  // ---------- いま つかって いる 人 ----------
  // sessionStorage に { ids:[...], page:'nazori' }。page は どの 教材の ために えらんだか（メニューは ''）
  function readSess() {
    var s = null;
    try { s = JSON.parse(SS.get(SESS_KEY) || 'null'); } catch (e) {}
    if (!s || !Array.isArray(s.ids) || !s.ids.length) return null;
    var ids = s.ids.filter(validId);
    if (!ids.length) return null;
    return { ids: ids, page: typeof s.page === 'string' ? s.page : '' };
  }
  function writeSess(ids, page) {
    SS.set(SESS_KEY, JSON.stringify({ ids: ids, page: page || '', at: Date.now() }));
  }
  function remember(ids, page) {
    if (page) data.last[page] = ids.slice();
    for (var i = 0; i < ids.length; i++) if (findUser(ids[i])) { data.lastOne = ids[i]; break; }
    saveData();
  }
  function lastFor(page) {
    var l = (page && data.last[page]) || [];
    l = l.filter(validId);
    return l;
  }
  function defaultOne() {
    if (findUser(data.lastOne)) return data.lastOne;
    return data.list.length ? data.list[0].id : 'g1';
  }
  // えらんだ 人を きめる（あたらしく えらんだ ときに よぶ）
  function commit(ids, page) {
    var prev = readSess();
    var changed = !prev || prev.ids.join(',') !== ids.join(',');
    writeSess(ids, page);
    remember(ids, page);
    if (changed && isSpecialId(ids[0])) clearGuestStore();
  }

  // ---------- 見た目（いちどだけ 入れる） ----------
  var CSS = [
    '.ku-wrap{position:fixed;inset:0;z-index:130;display:flex;align-items:center;justify-content:center;padding:10px;',
    'background:rgba(243,239,230,.9);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow-y:auto;',
    'font-family:"Hiragino Maru Gothic ProN","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",system-ui,sans-serif;',
    '-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}',
    '.ku-panel{display:flex;flex-direction:column;align-items:center;gap:clamp(8px,1.6vh,16px);margin:auto;width:min(1000px,100%);',
    'padding:clamp(14px,2.6vh,28px) clamp(14px,3vw,36px);background:var(--card,#fffdf7);border:3px solid var(--card-border,#e2dccf);',
    'border-radius:32px;box-shadow:0 6px 0 #d9d2c3;color:var(--text,#3d3a35);animation:ku-rise .25s ease;outline:none}',
    '.ku-narrow{width:min(640px,100%)}',
    '.ku-title{margin:0;font-size:clamp(26px,4vw,40px);font-weight:700;text-align:center;letter-spacing:.06em}',
    '.ku-sub{margin:0;font-size:clamp(17px,2.2vw,22px);color:var(--muted,#7a746a);text-align:center;line-height:1.5}',
    '.ku-mark{display:block;width:1em;height:1em;flex:none}',
    '.ku-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:66px;padding:6px 28px;font:inherit;',
    'font-size:clamp(20px,2.6vw,26px);font-weight:700;color:var(--text,#3d3a35);background:var(--card,#fffdf7);',
    'border:3px solid var(--card-border,#e2dccf);border-radius:999px;cursor:pointer;touch-action:manipulation}',
    '.ku-btn:active{background:var(--active,#f6e7c8)}',
    '.ku-go{background:var(--btn,#e6efe9);border-color:var(--btn-border,#a9c2b3);box-shadow:0 4px 0 #c9d6cd}',
    '.ku-go:active{background:var(--btn-on,#b9d3c4)}',
    '.ku-warn{background:#fbe3df;border-color:#d98a7f;box-shadow:0 4px 0 #e5b5ad}',
    '.ku-btn:disabled{opacity:.4;cursor:default}',
    '.ku-btn:focus-visible,.ku-card:focus-visible,.ku-key:focus-visible,.ku-sw:focus-visible,.ku-ani:focus-visible,.ku-slot:focus-visible,.ku-sm:focus-visible,.ku-corner:focus-visible{outline:4px solid var(--active-border,#c9a96b);outline-offset:3px}',
    '.ku-row{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center}',
    // えらぶ
    '.ku-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(130px,17vw,170px),1fr));gap:clamp(10px,1.6vw,16px);width:100%}',
    '.ku-card{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px 10px;font:inherit;color:var(--text,#3d3a35);',
    'background:var(--card,#fffdf7);border:4px solid var(--card-border,#e2dccf);border-radius:24px;cursor:pointer;touch-action:manipulation;box-shadow:0 4px 0 #d9d2c3}',
    '.ku-card:active{transform:translateY(2px);box-shadow:0 2px 0 #d9d2c3}',
    '.ku-card .ku-mark{width:clamp(78px,11vw,108px);height:clamp(78px,11vw,108px)}',
    '.ku-card-name{font-size:clamp(28px,4vw,38px);font-weight:700;line-height:1.1;letter-spacing:.04em}',
    '.ku-card-sub{font-size:clamp(14px,1.7vw,17px);color:var(--muted,#7a746a);line-height:1.2;min-height:1.2em}',
    '.ku-card.is-on{border-color:var(--text,#3d3a35);background:var(--active,#f6e7c8);box-shadow:0 0 0 4px var(--active-border,#c9a96b)}',
    '.ku-card-sp{border-style:dashed}',
    '.ku-card-sp .ku-card-name{font-size:clamp(22px,3vw,30px);white-space:nowrap;min-height:1.27em;display:flex;align-items:center}',
    '.ku-card-sub{white-space:nowrap;font-size:clamp(12px,1.5vw,16px)}',
    '.ku-badge{position:absolute;top:-12px;left:-10px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;',
    'font-size:26px;font-weight:700;color:#fff;background:var(--text,#3d3a35);border:3px solid #fff;border-radius:50%}',
    '.ku-again{display:flex;align-items:center;gap:14px;min-height:92px;padding:8px 32px 8px 18px;font:inherit;font-size:clamp(22px,3vw,30px);font-weight:700;',
    'color:var(--text,#3d3a35);background:var(--btn,#e6efe9);border:4px solid var(--btn-border,#a9c2b3);border-radius:999px;box-shadow:0 5px 0 #c9d6cd;cursor:pointer;touch-action:manipulation}',
    '.ku-again:active{background:var(--btn-on,#b9d3c4);transform:translateY(2px);box-shadow:0 3px 0 #c9d6cd}',
    '.ku-again .ku-mark{width:72px;height:72px}',
    '.ku-again-marks{display:flex}.ku-again-marks .ku-mark+.ku-mark{margin-left:-14px}',
    '.ku-picked{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;min-height:64px;font-size:20px;color:var(--muted,#7a746a)}',
    '.ku-sm{display:inline-flex;align-items:center;gap:6px;min-height:60px;padding:4px 14px 4px 6px;font:inherit;font-size:22px;font-weight:700;color:var(--text,#3d3a35);',
    'background:var(--active,#f6e7c8);border:3px solid var(--active-border,#c9a96b);border-radius:999px;cursor:pointer}',
    '.ku-sm .ku-mark{width:48px;height:48px}.ku-sm b{font-size:18px;min-width:1.4em;text-align:center}.ku-sm i{font-style:normal;color:var(--muted,#7a746a);font-size:18px}',
    '.ku-empty{margin:0;font-size:18px;color:var(--muted,#7a746a);text-align:center}',
    // かんり
    '.ku-list{display:flex;flex-direction:column;gap:10px;width:100%}',
    '.ku-item{display:flex;align-items:center;gap:12px;padding:8px 10px;background:var(--bg,#f3efe6);border:3px solid var(--card-border,#e2dccf);border-radius:20px}',
    '.ku-item .ku-mark{width:64px;height:64px}',
    '.ku-item-name{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2}',
    '.ku-item-name b{font-size:28px}.ku-item-name span{font-size:16px;color:var(--muted,#7a746a)}',
    '.ku-item-name em{font-style:normal;font-size:14px;color:#7a6a3a}',
    '.ku-ibtn{min-width:60px;min-height:56px;padding:4px 12px;font:inherit;font-size:18px;font-weight:700;color:var(--text,#3d3a35);',
    'background:var(--card,#fffdf7);border:3px solid var(--card-border,#e2dccf);border-radius:16px;cursor:pointer}',
    '.ku-ibtn:active{background:var(--active,#f6e7c8)}.ku-ibtn:disabled{opacity:.3}',
    '.ku-ibtn-del{color:#a8413a}',
    // へんしゅう
    '.ku-preview{display:flex;align-items:center;gap:clamp(10px,1.6vw,18px);font-size:clamp(44px,8vmin,64px);font-weight:700;line-height:1}',
    '.ku-preview .ku-mark{width:1.4em;height:1.4em}',
    '.ku-slot{width:1.3em;height:1.3em;display:flex;align-items:center;justify-content:center;padding:0;font:inherit;color:inherit;',
    'background:var(--card,#fffdf7);border:4px solid var(--card-border,#e2dccf);border-radius:16px;cursor:pointer}',
    '.ku-slot.is-on{border-color:var(--active-border,#c9a96b);background:var(--active,#f6e7c8)}',
    '.ku-dot{font-size:.8em}',
    '.ku-prevlabel{margin:0;font-size:20px;font-weight:700;min-height:1.3em}',
    '.ku-keys{display:grid;grid-template-columns:repeat(9,var(--ku-k));gap:clamp(5px,.9vmin,8px);--ku-k:clamp(42px,min(8.4vw,7vh),66px)}',
    '.ku-key{width:var(--ku-k);height:var(--ku-k);padding:0;font:inherit;font-size:calc(var(--ku-k)*.5);font-weight:700;color:var(--text,#3d3a35);',
    'background:var(--btn,#e6efe9);border:3px solid var(--btn-border,#a9c2b3);border-radius:14px;box-shadow:0 3px 0 #c9d6cd;cursor:pointer;touch-action:manipulation}',
    '.ku-key:active,.ku-key.is-down{background:var(--btn-on,#b9d3c4);transform:translateY(2px);box-shadow:0 1px 0 #c9d6cd}',
    '.ku-key-del{font-size:calc(var(--ku-k)*.3);background:var(--card,#fffdf7);border-color:var(--card-border,#e2dccf);box-shadow:0 3px 0 #d9d2c3}',
    '.ku-h{margin:4px 0 0;font-size:clamp(17px,2.1vw,21px);font-weight:700}',
    '.ku-sws,.ku-anis{display:flex;flex-wrap:wrap;gap:clamp(6px,1vmin,10px);justify-content:center}',
    '.ku-sw{width:clamp(48px,7vmin,60px);height:clamp(48px,7vmin,60px);padding:0;border:4px solid var(--card-border,#e2dccf);border-radius:50%;cursor:pointer}',
    '.ku-sw[aria-pressed="true"]{border-color:var(--text,#3d3a35);box-shadow:0 0 0 4px var(--active-border,#c9a96b)}',
    '.ku-ani{position:relative;width:clamp(50px,7.4vmin,64px);height:clamp(50px,7.4vmin,64px);padding:4px;background:var(--card,#fffdf7);',
    'border:4px solid var(--card-border,#e2dccf);border-radius:18px;cursor:pointer}',
    '.ku-ani .ku-mark{width:100%;height:100%}',
    '.ku-ani[aria-pressed="true"]{border-color:var(--text,#3d3a35);background:var(--active,#f6e7c8);box-shadow:0 0 0 4px var(--active-border,#c9a96b)}',
    '.ku-ani:disabled{opacity:.3;cursor:default}',
    '.ku-ani:disabled::after{content:"";position:absolute;inset:8px;background:linear-gradient(45deg,transparent 46%,#a8413a 46%,#a8413a 54%,transparent 54%)}',
    '.ku-opt{min-width:120px}',
    '.ku-opt[aria-pressed="true"]{background:var(--active,#f6e7c8);border-color:var(--text,#3d3a35);box-shadow:0 0 0 3px var(--active-border,#c9a96b)}',
    '.ku-msg{margin:0;min-height:1.4em;font-size:18px;font-weight:700;color:#a8413a;text-align:center}',
    // すみの しるし
    '.ku-corner{position:fixed;z-index:60;display:flex;align-items:center;gap:4px;padding:4px 10px 4px 4px;font:inherit;font-size:16px;font-weight:700;',
    'color:var(--text,#3d3a35);background:rgba(255,253,247,.88);border:2px solid var(--card-border,#e2dccf);border-radius:999px;cursor:pointer;',
    'touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;opacity:.9}',
    '.ku-corner .ku-mark{width:40px;height:40px}.ku-corner .ku-mark+.ku-mark{margin-left:-14px}',
    '.ku-corner-bl,.ku-corner-br,.ku-corner-tl,.ku-corner-tr{padding:2px;gap:0}',
    '.ku-corner-bl .ku-mark,.ku-corner-br .ku-mark,.ku-corner-tl .ku-mark,.ku-corner-tr .ku-mark{width:34px;height:34px}',
    '.ku-corner-in{position:relative;z-index:auto;opacity:1;min-height:56px;font-size:18px}',
    '.ku-corner-bl{left:calc(4px + env(safe-area-inset-left));bottom:calc(4px + env(safe-area-inset-bottom))}',
    '.ku-corner-br{right:calc(4px + env(safe-area-inset-right));bottom:calc(4px + env(safe-area-inset-bottom))}',
    '.ku-corner-tl{left:calc(8px + env(safe-area-inset-left));top:calc(8px + env(safe-area-inset-top))}',
    '.ku-corner-tr{right:calc(8px + env(safe-area-inset-right));top:calc(8px + env(safe-area-inset-top))}',
    '.ku-corner::before{content:"";position:absolute;inset:-4px;border-radius:999px;border:4px solid var(--active-border,#c9a96b);opacity:0;',
    'clip-path:inset(0 100% 0 0);transition:none}',
    '.ku-corner.is-pressing::before{opacity:1;clip-path:inset(0 0 0 0);transition:clip-path var(--hold,800ms) linear}',
    '.ku-tip{position:fixed;z-index:61;margin:0;padding:6px 12px;font-size:16px;color:var(--muted,#7a746a);background:var(--card,#fffdf7);',
    'border:2px solid var(--card-border,#e2dccf);border-radius:10px;font-family:inherit}',
    '@keyframes ku-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){.ku-panel{animation:none}}'
  ].join('');

  function addStyle() {
    if (document.getElementById('ku-style')) return;
    var st = document.createElement('style');
    st.id = 'ku-style';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  // ---------- 画面の 上に 出す まど ----------
  var openCount = 0;
  function overlay(html, aria, onEsc) {
    addStyle();
    var prevFocus = document.activeElement;
    var wrap = document.createElement('div');
    wrap.className = 'ku-wrap';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);
    var card = wrap.firstChild;
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-label', aria);
    card.setAttribute('tabindex', '-1');
    openCount++;
    function onKey(e) {
      if (e.key === 'Escape' && onEsc) { e.preventDefault(); e.stopPropagation(); onEsc(); return; }
      if (ov.onKey && ov.onKey(e)) { e.preventDefault(); e.stopPropagation(); return; }
      e.stopPropagation();
    }
    document.addEventListener('keydown', onKey, true);
    wrap.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (e.target === wrap) e.preventDefault(); });
    try { card.focus({ preventScroll: true }); } catch (e) {}
    var closed = false;
    var ov = {
      el: wrap,
      card: card,
      onKey: null,
      close: function () {
        if (closed) return;
        closed = true;
        openCount--;
        document.removeEventListener('keydown', onKey, true);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (prevFocus && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }
      }
    };
    return ov;
  }

  // ---------- よみあげ（えらんだ 人の 名前） ----------
  function speak(text) {
    var sy = global.speechSynthesis;
    if (!sy || !global.SpeechSynthesisUtterance) return;
    try {
      sy.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      var ja = (sy.getVoices() || []).filter(function (v) { return /^ja(-|_|$)/i.test(v.lang); });
      if (ja.length) u.voice = ja.filter(function (v) { return v.localService; })[0] || ja[0];
      sy.speak(u);
    } catch (e) {}
  }

  // ---------- だれが やる？ ----------
  // opt: { mode:'one'|'multi', max, min, title, sub, preset:[ids], onDone(ids), onCancel(), cancelText }
  function cardHtml(id, extraCls) {
    var u = get(id);
    return '<button type="button" class="ku-card' + (extraCls || '') + (u.rec ? '' : ' ku-card-sp') + '" data-id="' + id + '" aria-label="' + esc(sayLabel(u)) + '">' +
      markSvg(u) + '<span class="ku-card-name">' + esc(label(u)) + '</span><span class="ku-card-sub">' +
      esc(u.rec ? markLabel(u) : u.sensei ? 'きろくは のこらない' : 'きろくは のこらない') + '</span></button>';
  }
  function choose(opt) {
    opt = opt || {};
    var multi = opt.mode === 'multi';
    var max = multi ? Math.max(1, Math.min(opt.max || 4, 8)) : 1;
    var min = multi ? Math.max(1, opt.min || 1) : 1;
    var preset = (opt.preset || []).filter(validId).slice(0, max);
    var picked = [];

    var grid = '';
    data.list.forEach(function (u) { grid += cardHtml(u.id); });
    grid += cardHtml('g1', ' ku-card-guest');
    grid += cardHtml('sensei');

    var again = '';
    if (preset.length && preset.length >= min) {
      var marks = preset.map(function (id) { return markSvg(id); }).join('');
      var names = preset.map(function (id) { return label(id); }).join('・');
      again = '<button type="button" class="ku-again" data-act="again">' +
        '<span class="ku-again-marks">' + marks + '</span><span>' + esc(names) + (multi && preset.length > 1 ? ' で はじめる' : ' で はじめる') + '</span></button>' +
        '<p class="ku-sub">' + (multi ? 'まえと おなじ メンバー' : 'まえと おなじ ひと') + '</p>';
    }
    var title = opt.title || (multi ? 'だれが あそぶ？' : 'だれが やる？');
    var sub = opt.sub ? '<p class="ku-sub">' + esc(opt.sub) + '</p>' : '';
    var note = multi ? '<p class="ku-sub">' + (max > 1 ? 'えらんだ じゅんばんに ばんが まわります（' + max + 'にん まで）' : '') + '</p>' +
      '<div class="ku-picked" aria-live="polite"></div>' : '';
    var none = data.list.length ? '' : '<p class="ku-empty">ユーザーが まだ いません。せんせいの「せってい」で とうろく できます。</p>';

    var ov = overlay(
      '<div class="ku-panel">' +
        '<p class="ku-title">' + esc(title) + '</p>' + sub + again + note +
        '<div class="ku-grid">' + grid + '</div>' + none +
        '<div class="ku-row">' +
          (multi ? '<button type="button" class="ku-btn ku-go" data-act="ok" disabled>この メンバーで はじめる</button>' : '') +
          (opt.noCancel ? '' : '<button type="button" class="ku-btn" data-act="cancel">' + esc(opt.cancelText || 'やめる') + '</button>') +
        '</div>' +
      '</div>', title, opt.noCancel ? null : cancel);
    var root = ov.el;
    var pickedEl = root.querySelector('.ku-picked');
    var okBtn = root.querySelector('[data-act="ok"]');

    function nextGuest() {
      for (var n = 1; n <= 9; n++) if (picked.indexOf('g' + n) === -1) return 'g' + n;
      return null;
    }
    function render() {
      if (!multi) return;
      Array.prototype.forEach.call(root.querySelectorAll('.ku-grid .ku-card'), function (b) {
        var id = b.getAttribute('data-id');
        var old = b.querySelector('.ku-badge');
        if (old) old.remove();
        var k = id === 'g1' ? -1 : picked.indexOf(id);
        b.classList.toggle('is-on', k >= 0);
        if (k >= 0) {
          var s = document.createElement('span');
          s.className = 'ku-badge';
          s.textContent = k + 1;
          b.appendChild(s);
        }
      });
      if (picked.length) {
        pickedEl.innerHTML = picked.map(function (id, k) {
          return '<button type="button" class="ku-sm" data-rm="' + id + '" aria-label="' + (k + 1) + 'ばん ' + esc(sayLabel(id)) + '。おすと はずす">' +
            '<b>' + (k + 1) + '</b>' + markSvg(id) + esc(label(id)) + '<i>×</i></button>';
        }).join('');
      } else {
        pickedEl.innerHTML = '<span>あそぶ ひとを おしてね</span>';
      }
      okBtn.disabled = picked.length < min;
    }
    function done(ids) {
      ov.close();
      speak(ids.map(function (id) { return label(id) === 'ゲスト' ? 'ゲスト' : label(id).replace('.', ' '); }).join('、') + (multi && ids.length > 1 ? '、で はじめるよ' : '、はじめるよ'));
      if (opt.onDone) opt.onDone(ids);
    }
    function cancel() { ov.close(); if (opt.onCancel) opt.onCancel(); }

    root.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.act === 'cancel') { cancel(); return; }
      if (t.dataset.act === 'again') { done(preset.map(function (id) { return id; })); return; }
      if (t.dataset.act === 'ok') { if (picked.length >= min) done(picked.slice()); return; }
      if (t.dataset.rm) { picked.splice(picked.indexOf(t.dataset.rm), 1); render(); return; }
      var id = t.getAttribute('data-id');
      if (!id) return;
      if (!multi) {
        t.classList.add('is-on');
        done([id === 'g1' ? 'g1' : id]);
        return;
      }
      if (id === 'g1') {
        var g = nextGuest();
        if (g && picked.length < max) picked.push(g);
      } else {
        var k = picked.indexOf(id);
        if (k >= 0) picked.splice(k, 1);
        else if (picked.length < max) picked.push(id);
      }
      render();
    });
    render();
    return ov;
  }

  // ---------- イニシャルと しるしを えらぶ（ふやす・かえる） ----------
  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function taken(c, a, exceptId) {
    return data.list.some(function (u) { return u.id !== exceptId && u.c === c && u.a === a; });
  }
  function freeMark() {
    // まだ だれも つかって いない いろと どうぶつを さがす
    var usedC = data.list.map(function (u) { return u.c; });
    var usedA = data.list.map(function (u) { return u.a; });
    for (var c = 0; c < COLORS.length; c++) {
      if (usedC.indexOf(c) !== -1) continue;
      for (var a = 0; a < ANIMALS.length; a++) if (usedA.indexOf(a) === -1) return { c: c, a: a };
    }
    for (c = 0; c < COLORS.length; c++) for (a = 0; a < ANIMALS.length; a++) if (!taken(c, a)) return { c: c, a: a };
    return { c: 0, a: 0 };
  }
  // opt: { user, title, presetI, presetC, onDone(u), onCancel }
  function edit(opt) {
    opt = opt || {};
    var u = opt.user ? findUser(opt.user) : null;
    var fm = freeMark();
    var letters = u ? [u.i.charAt(0), u.i.charAt(1)] : (opt.presetI && /^[A-Z]{2}$/.test(opt.presetI) ? [opt.presetI.charAt(0), opt.presetI.charAt(1)] : ['', '']);
    var color = u ? u.c : (opt.presetC >= 0 ? opt.presetC : fm.c);
    var animal = u ? u.a : fm.a;
    if (!u && taken(color, animal)) {
      for (var a0 = 0; a0 < ANIMALS.length; a0++) if (!taken(color, a0)) { animal = a0; break; }
    }
    var slot = letters[0] ? 1 : 0;

    var keys = '';
    for (var i = 0; i < LETTERS.length; i++) keys += '<button type="button" class="ku-key" data-k="' + LETTERS[i] + '">' + LETTERS[i] + '</button>';
    keys += '<button type="button" class="ku-key ku-key-del" data-k="del" aria-label="1もじ けす">けす</button>';
    var sws = '';
    COLORS.forEach(function (c, k) {
      sws += '<button type="button" class="ku-sw" data-c="' + k + '" style="background:' + c.fill + '" aria-label="' + c.name + '" aria-pressed="false"></button>';
    });
    var anis = '';
    ANIMALS.forEach(function (x, k) { anis += '<button type="button" class="ku-ani" data-a="' + k + '" aria-label="' + x.name + '" aria-pressed="false"></button>'; });

    var title = opt.title || (u ? 'ユーザーを かえる' : 'ユーザーを ふやす');
    var ov = overlay(
      '<div class="ku-panel ku-narrow" style="width:min(820px,100%)">' +
        '<p class="ku-title">' + esc(title) + '</p>' +
        (opt.note ? '<p class="ku-sub">' + esc(opt.note) + '</p>' : '') +
        '<div class="ku-preview" aria-live="polite">' +
          '<span class="ku-prevmark"></span>' +
          '<button type="button" class="ku-slot" data-slot="0" aria-label="1もじめ"></button>' +
          '<span class="ku-dot">.</span>' +
          '<button type="button" class="ku-slot" data-slot="1" aria-label="2もじめ"></button>' +
        '</div>' +
        '<p class="ku-prevlabel"></p>' +
        '<p class="ku-h">イニシャル（アルファベット 2もじ。なまえは いれません）</p>' +
        '<div class="ku-keys" role="group" aria-label="アルファベット">' + keys + '</div>' +
        '<p class="ku-h">いろ</p><div class="ku-sws" role="group" aria-label="いろ">' + sws + '</div>' +
        '<p class="ku-h">どうぶつ</p><div class="ku-anis" role="group" aria-label="どうぶつ">' + anis + '</div>' +
        '<p class="ku-msg" aria-live="polite"></p>' +
        '<div class="ku-row">' +
          '<button type="button" class="ku-btn ku-go" data-act="ok">これで いい</button>' +
          '<button type="button" class="ku-btn" data-act="cancel">やめる</button>' +
        '</div>' +
      '</div>', title, cancel);
    var root = ov.el;
    var slots = root.querySelectorAll('.ku-slot');
    var okBtn = root.querySelector('[data-act="ok"]');
    var msg = root.querySelector('.ku-msg');
    ov.onKey = function (e) {
      var k = (e.key || '').toUpperCase();
      if (/^[A-Z]$/.test(k) && !e.metaKey && !e.ctrlKey) { press(k); return true; }
      if (e.key === 'Backspace') { press('del'); return true; }
      return false;
    };

    function render() {
      for (var s = 0; s < 2; s++) {
        slots[s].textContent = letters[s] || '';
        slots[s].classList.toggle('is-on', s === slot);
      }
      root.querySelector('.ku-prevmark').innerHTML = artSvg(color, animal);
      root.querySelector('.ku-prevlabel').textContent = COLORS[color].adj + ' ' + ANIMALS[animal].name;
      Array.prototype.forEach.call(root.querySelectorAll('.ku-sw'), function (b) {
        b.setAttribute('aria-pressed', String(Number(b.dataset.c) === color));
      });
      Array.prototype.forEach.call(root.querySelectorAll('.ku-ani'), function (b) {
        var a = Number(b.dataset.a);
        b.innerHTML = artSvg(color, a);
        b.setAttribute('aria-pressed', String(a === animal));
        b.disabled = taken(color, a, u && u.id);
        b.setAttribute('aria-label', COLORS[color].adj + ' ' + ANIMALS[a].name + (b.disabled ? '（ほかの ひとが つかって います）' : ''));
      });
      var dup = taken(color, animal, u && u.id);
      msg.textContent = dup ? 'この しるしは ほかの ひとが つかって います' : '';
      okBtn.disabled = !(letters[0] && letters[1]) || dup;
    }
    function press(k) {
      if (k === 'del') {
        if (letters[slot]) letters[slot] = '';
        else if (slot > 0) { slot--; letters[slot] = ''; }
      } else {
        letters[slot] = k;
        if (slot === 0) slot = 1;
      }
      render();
    }
    function cancel() { ov.close(); if (opt.onCancel) opt.onCancel(); }

    var keysEl = root.querySelector('.ku-keys');
    keysEl.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('.ku-key');
      if (!b) return;
      e.preventDefault();
      b.classList.add('is-down');
      setTimeout(function () { b.classList.remove('is-down'); }, 120);
      press(b.dataset.k);
    });
    keysEl.addEventListener('click', function (e) {
      var b = e.target.closest('.ku-key');
      if (b && e.detail === 0) press(b.dataset.k);
    });
    root.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t || t.classList.contains('ku-key')) return;
      if (t.classList.contains('ku-slot')) { slot = Number(t.dataset.slot); render(); return; }
      if (t.classList.contains('ku-sw')) {
        color = Number(t.dataset.c);
        if (taken(color, animal, u && u.id)) {
          for (var a = 0; a < ANIMALS.length; a++) if (!taken(color, a, u && u.id)) { animal = a; break; }
        }
        render();
        return;
      }
      if (t.classList.contains('ku-ani')) { if (!t.disabled) { animal = Number(t.dataset.a); render(); } return; }
      if (t.dataset.act === 'cancel') { cancel(); return; }
      if (t.dataset.act === 'ok' && !okBtn.disabled) {
        var ini = letters[0] + letters[1];
        var res;
        if (u) {
          u.i = ini; u.c = color; u.a = animal;
          res = u;
        } else {
          if (data.list.length >= MAX) { msg.textContent = MAX + 'にん まで です'; return; }
          data.seq++;
          res = { id: 'u' + data.seq, i: ini, c: color, a: animal, legacy: !data.made };
          data.made = true;
          data.list.push(res);
        }
        saveData();
        storeCache = {};
        ov.close();
        notify();
        if (opt.onDone) opt.onDone(get(res.id));
      }
    });
    render();
    return ov;
  }

  // ---------- ユーザーを うつす（べつの iPad へ） ----------
  // そのユーザーの 設定と 記録を ぜんぶ とりだす：{ u:{ i, c, a }, d:{ 保存の なまえ: 中身 } }
  function exportUser(id) {
    var u = findUser(id);
    if (!u) return null;
    var pre = 'ku.' + id + '.';
    var d = {};
    LS.keys().forEach(function (k) {
      if (k && k.indexOf(pre) === 0) { var v = LS.get(k); if (v !== null) d[k.slice(pre.length)] = v; }
    });
    // 1人目は、まえの 名前で 保存した ものも（まだ ひきついで いる とき）
    if (u.legacy && !data.legacyGone) {
      LS.keys().forEach(function (k) {
        if (!k || k.indexOf('ku.') === 0 || DEVICE_KEYS.indexOf(k) !== -1 || d.hasOwnProperty(k)) return;
        var v = LS.get(k);
        if (v !== null) d[k] = v;
      });
    }
    return { u: { i: u.i, c: u.c, a: u.a }, d: d };
  }
  function validPack(p) {
    return !!(p && p.u && /^[A-Z]{2}$/.test(p.u.i) && p.u.c >= 0 && p.u.c < COLORS.length && p.u.a >= 0 && p.u.a < ANIMALS.length &&
      p.d && typeof p.d === 'object');
  }
  // おなじ ひと（イニシャル・いろ・どうぶつが おなじ）
  function findSame(pu) {
    for (var i = 0; i < data.list.length; i++) {
      var u = data.list[i];
      if (u.i === pu.i && u.c === pu.c && u.a === pu.a) return u.id;
    }
    return '';
  }
  // うけとった ものを 入れる。opt.into：うわがき する ユーザー（なければ あたらしく ふやす。しるしが つかわれて いたら しっぱい）
  function importUser(p, opt) {
    opt = opt || {};
    if (!validPack(p)) return { ok: false, why: 'bad' };
    var id = opt.into;
    if (id) {
      if (!findUser(id)) return { ok: false, why: 'bad' };
      wipeUser(id);
      var t = findUser(id);
      if (t.legacy) data.legacyGone = true;   // まえの 名前の 保存は けしたので、もう ひきつがない
    } else {
      if (data.list.length >= MAX) return { ok: false, why: 'full' };
      if (taken(p.u.c, p.u.a)) return { ok: false, why: 'mark' };
      data.seq++;
      id = 'u' + data.seq;
      data.list.push({ id: id, i: p.u.i, c: p.u.c, a: p.u.a, legacy: false });
      data.made = true;
    }
    var pre = 'ku.' + id + '.';
    var bad = 0;
    Object.keys(p.d).forEach(function (k) {
      if (typeof p.d[k] !== 'string' || !k || DEVICE_KEYS.indexOf(k) !== -1 || k.indexOf('ku.') === 0) return;
      try { localStorage.setItem(pre + k, p.d[k]); } catch (e) { bad++; }
    });
    saveData();
    storeCache = {};
    notify();
    return { ok: true, id: id, full: bad > 0 };
  }

  // ---------- たしかめる（はい／いいえ） ----------
  function confirmBox(opt) {
    var ov = overlay(
      '<div class="ku-panel ku-narrow">' +
        '<p class="ku-title" style="font-size:clamp(22px,3vw,30px)">' + esc(opt.title) + '</p>' +
        (opt.text ? '<p class="ku-sub">' + esc(opt.text) + '</p>' : '') +
        (opt.mark ? '<div style="font-size:96px">' + opt.mark + '</div>' : '') +
        '<div class="ku-row">' +
          '<button type="button" class="ku-btn ' + (opt.danger ? 'ku-warn' : 'ku-go') + '" data-act="yes">' + esc(opt.yes || 'はい') + '</button>' +
          '<button type="button" class="ku-btn" data-act="no">' + esc(opt.no || 'やめる') + '</button>' +
        '</div>' +
      '</div>', opt.title, no);
    function no() { ov.close(); if (opt.onNo) opt.onNo(); }
    ov.el.querySelector('[data-act="no"]').addEventListener('click', no);
    ov.el.querySelector('[data-act="yes"]').addEventListener('click', function () { ov.close(); if (opt.onYes) opt.onYes(); });
    try { ov.el.querySelector('[data-act="no"]').focus({ preventScroll: true }); } catch (e) {}
    return ov;
  }

  // ---------- ユーザーの かんり（先生用） ----------
  function removeUser(id) {
    var u = findUser(id);
    if (!u) return;
    wipeUser(id);
    if (u.legacy) data.legacyGone = true;
    data.list = data.list.filter(function (x) { return x.id !== id; });
    Object.keys(data.last).forEach(function (k) {
      data.last[k] = data.last[k].filter(function (x) { return x !== id; });
      if (!data.last[k].length) delete data.last[k];
    });
    if (data.lastOne === id) data.lastOne = '';
    saveData();
    storeCache = {};
    var s = readSess();
    if (s && s.ids.indexOf(id) !== -1) SS.remove(SESS_KEY);
    notify();
  }
  function move(id, d) {
    var k = -1;
    data.list.forEach(function (u, i) { if (u.id === id) k = i; });
    var j = k + d;
    if (k < 0 || j < 0 || j >= data.list.length) return;
    var t = data.list[k];
    data.list[k] = data.list[j];
    data.list[j] = t;
    saveData();
    notify();
  }

  // opt: { onClose }
  function manage(opt) {
    opt = opt || {};
    var ov = overlay(
      '<div class="ku-panel ku-narrow" style="width:min(760px,100%)">' +
        '<p class="ku-title">ユーザーの かんり</p>' +
        '<p class="ku-sub">この iPad を つかう ひとを ' + MAX + 'にん まで とうろく できます。なまえは いれず、イニシャルと しるしで くべつします。</p>' +
        '<div class="ku-list"></div>' +
        '<div class="ku-row">' +
          '<button type="button" class="ku-btn ku-go" data-act="add">＋ ユーザーを ふやす</button>' +
          '<button type="button" class="ku-btn" data-act="close">とじる</button>' +
        '</div>' +
        '<p class="ku-sub" style="font-size:15px">ゲストと せんせいは いつでも えらべます（きろくは のこりません）。<br>' +
          'ユーザーの せってい・きろくは この iPad の なかに だけ ほぞんします。</p>' +
      '</div>', 'ユーザーの かんり', close);
    var root = ov.el;
    var listEl = root.querySelector('.ku-list');
    var addBtn = root.querySelector('[data-act="add"]');

    function render() {
      if (!data.list.length) {
        listEl.innerHTML = '<p class="ku-empty">まだ だれも いません。「ユーザーを ふやす」で とうろく します。</p>';
      } else {
        listEl.innerHTML = data.list.map(function (u, k) {
          return '<div class="ku-item">' + markSvg(u.id) +
            '<span class="ku-item-name"><b>' + esc(initials(u.i)) + '</b><span>' + esc(markLabel(u.id)) + '</span>' +
            (u.legacy && !data.legacyGone ? '<em>いままでの せっていと きろくを ひきついだ ひと</em>' : '') + '</span>' +
            '<button type="button" class="ku-ibtn" data-up="' + u.id + '" aria-label="' + esc(initials(u.i)) + 'を うえへ"' + (k === 0 ? ' disabled' : '') + '>▲</button>' +
            '<button type="button" class="ku-ibtn" data-down="' + u.id + '" aria-label="' + esc(initials(u.i)) + 'を したへ"' + (k === data.list.length - 1 ? ' disabled' : '') + '>▼</button>' +
            '<button type="button" class="ku-ibtn" data-edit="' + u.id + '">かえる</button>' +
            '<button type="button" class="ku-ibtn" data-pref="' + u.id + '">せってい</button>' +
            '<button type="button" class="ku-ibtn ku-ibtn-del" data-del="' + u.id + '">けす</button>' +
          '</div>';
        }).join('');
      }
      addBtn.disabled = data.list.length >= MAX;
      addBtn.textContent = data.list.length >= MAX ? MAX + 'にん います' : '＋ ユーザーを ふやす';
    }
    function close() { ov.close(); if (opt.onClose) opt.onClose(); }

    root.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.act === 'close') { close(); return; }
      if (t.dataset.act === 'add') {
        if (!data.made) { setup({ onDone: render }); return; }
        edit({ onDone: render });
        return;
      }
      if (t.dataset.up) { move(t.dataset.up, -1); render(); return; }
      if (t.dataset.down) { move(t.dataset.down, 1); render(); return; }
      if (t.dataset.edit) { edit({ user: t.dataset.edit, onDone: render }); return; }
      if (t.dataset.pref) { editPref({ user: t.dataset.pref }); return; }
      if (t.dataset.del) {
        var id = t.dataset.del;
        confirmBox({
          title: label(id) + '（' + markLabel(id) + '）を けしますか？',
          text: 'この ひとの せっていと きろくも ぜんぶ きえます。',
          mark: markSvg(id),
          yes: 'けす', danger: true,
          onYes: function () {
            confirmBox({
              title: 'ほんとうに けしますか？',
              text: 'けすと もとに もどせません。',
              mark: markSvg(id),
              yes: 'ほんとうに けす', danger: true,
              onYes: function () { removeUser(id); render(); }
            });
          }
        });
      }
    });
    render();
    return ov;
  }

  // ---------- さいしょの 1人目（これまでの データを ひきつぐ） ----------
  function needsSetup() { return !data.made; }
  // まえの ランキングの なまえ（kiroku.js）が あれば、イニシャルと いろを つかう
  var OLD_COLOR = [0, 1, 2, 4, 5, 6, 7, 8];
  function oldName() {
    try {
      var d = JSON.parse(LS.get('kyozai-name-v1') || 'null');
      if (d && /^[A-Z]{2}$/.test(d.i) && d.c >= 0 && d.c < 8) return { i: d.i, c: OLD_COLOR[d.c | 0] };
    } catch (e) {}
    return null;
  }
  // opt: { onDone(u), onLater() }
  function setup(opt) {
    opt = opt || {};
    var ov = overlay(
      '<div class="ku-panel ku-narrow">' +
        '<p class="ku-title">ユーザーを とうろく しましょう</p>' +
        '<div class="ku-row" style="font-size:72px">' + artSvg(6, 0) + artSvg(0, 3) + artSvg(4, 7) + '</div>' +
        '<p class="ku-sub" style="text-align:left">1だいの iPad を いろいろな ひとで つかえるように なりました。' +
          'ひとりずつ、せっていと「どこまで やったか」を おぼえます。<br>' +
          'まず <b>1にんめ</b> の イニシャルと しるしを いれて ください。<b>いままでの せっていと きろくは、この ひとに ひきつぎます。</b></p>' +
        '<div class="ku-row">' +
          '<button type="button" class="ku-btn ku-go" data-act="go">1にんめを とうろく する</button>' +
          '<button type="button" class="ku-btn" data-act="later">あとで</button>' +
        '</div>' +
      '</div>', 'ユーザーの とうろく', later);
    function later() { ov.close(); if (opt.onLater) opt.onLater(); }
    ov.el.querySelector('[data-act="later"]').addEventListener('click', later);
    ov.el.querySelector('[data-act="go"]').addEventListener('click', function () {
      ov.close();
      var on = oldName();
      edit({
        title: '1にんめを とうろく する',
        note: on ? 'ランキングで つかっていた イニシャルを いれて あります。' : '',
        presetI: on && on.i, presetC: on ? on.c : -1,
        onDone: function (u) { if (opt.onDone) opt.onDone(u); },
        onCancel: function () { if (opt.onLater) opt.onLater(); }
      });
    });
    return ov;
  }

  // ---------- ユーザーごとの せってい（よみあげの はやさ・おとの おおきさ・もじの おおきさ） ----------
  var PREF_KEY = 'kyozai-user-pref-v1';
  var PREF_OPTS = {
    rate: { name: 'よみあげの はやさ', list: [['slow', 'ゆっくり', 0.8], ['normal', 'ふつう', 1], ['fast', 'はやい', 1.2]] },
    vol: { name: 'おとの おおきさ', list: [['small', 'ちいさい', 0.35], ['normal', 'ふつう', 1], ['big', 'おおきい', 1.7]] },
    text: { name: 'もじの おおきさ', list: [['normal', 'ふつう', 1], ['big', 'おおきい', 1.18]] }
  };
  function readPref(id) {
    var p = { rate: 'normal', vol: 'normal', text: 'normal' };
    var d = null;
    try { d = JSON.parse(storeFor(id).getItem(PREF_KEY) || 'null'); } catch (e) {}
    if (d) Object.keys(PREF_OPTS).forEach(function (k) {
      if (PREF_OPTS[k].list.some(function (o) { return o[0] === d[k]; })) p[k] = d[k];
    });
    return p;
  }
  function writePref(id, p) { storeFor(id).setItem(PREF_KEY, JSON.stringify(p)); }
  function prefValue(p, k) {
    var l = PREF_OPTS[k].list;
    for (var i = 0; i < l.length; i++) if (l[i][0] === p[k]) return l[i][2];
    return 1;
  }
  // opt: { user, onClose }
  function editPref(opt) {
    var id = opt.user;
    var p = readPref(id);
    var rows = Object.keys(PREF_OPTS).map(function (k) {
      return '<p class="ku-h">' + PREF_OPTS[k].name + '</p><div class="ku-row" role="group" aria-label="' + PREF_OPTS[k].name + '">' +
        PREF_OPTS[k].list.map(function (o) {
          return '<button type="button" class="ku-btn ku-opt" data-k="' + k + '" data-v="' + o[0] + '">' + o[1] + '</button>';
        }).join('') + '</div>';
    }).join('');
    var ov = overlay(
      '<div class="ku-panel ku-narrow">' +
        '<p class="ku-title"><span style="display:inline-flex;align-items:center;gap:10px">' + markSvg(id).replace('class="ku-mark"', 'class="ku-mark" style="width:1.5em;height:1.5em"') + esc(label(id)) + ' の せってい</span></p>' +
        rows +
        '<p class="ku-sub" style="font-size:15px">きょうざいの なかの せってい（こえ・め の せってい、「ゆっくり」など）も、ひとりずつ べつに おぼえます。</p>' +
        '<div class="ku-row"><button type="button" class="ku-btn ku-go" data-act="close">とじる</button>' +
        '<button type="button" class="ku-btn" data-act="try">ためしに よみあげる</button></div>' +
      '</div>', label(id) + ' の せってい', close);
    function render() {
      Array.prototype.forEach.call(ov.el.querySelectorAll('.ku-opt'), function (b) {
        b.setAttribute('aria-pressed', String(p[b.dataset.k] === b.dataset.v));
      });
    }
    function close() { ov.close(); if (opt.onClose) opt.onClose(); }
    ov.el.addEventListener('click', function (e) {
      var t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.act === 'close') { close(); return; }
      if (t.dataset.act === 'try') {
        var sy = global.speechSynthesis;
        if (!sy || !global.SpeechSynthesisUtterance) return;
        try {
          sy.cancel();
          var u = new SpeechSynthesisUtterance('こんにちは。この はやさで よみあげます');
          u.lang = 'ja-JP';
          u.rate = prefValue(p, 'rate');
          u.volume = Math.min(1, prefValue(p, 'vol'));
          origSpeak ? origSpeak.call(sy, u) : sy.speak(u);
        } catch (err) {}
        return;
      }
      if (t.dataset.k) {
        p[t.dataset.k] = t.dataset.v;
        writePref(id, p);
        render();
      }
    });
    render();
    return ov;
  }

  // 教材の ページで、いまの 人の せっていを つかう
  var origSpeak = null;
  function applyPref(id) {
    var p = readPref(id);
    var rate = prefValue(p, 'rate'), vol = prefValue(p, 'vol'), text = prefValue(p, 'text');
    // よみあげ：はやさと おおきさを かける
    var sy = global.speechSynthesis;
    if (sy && (rate !== 1 || vol !== 1) && !origSpeak) {
      origSpeak = sy.speak;
      try {
        sy.speak = function (u) {
          try {
            if (u && !u.__ku) {
              u.__ku = true;
              u.rate = Math.max(0.1, Math.min(10, (u.rate || 1) * rate));
              u.volume = Math.max(0, Math.min(1, (u.volume === undefined ? 1 : u.volume) * vol));
            }
          } catch (e) {}
          return origSpeak.call(sy, u);
        };
      } catch (e) {}
    }
    // こうかおん・おんがく（Web Audio）：スピーカーの てまえに おおきさの つまみを いれる
    if (vol !== 1 && global.AudioNode && global.AudioNode.prototype && !AudioNode.prototype.__kuConnect) {
      var orig = AudioNode.prototype.connect;
      AudioNode.prototype.__kuConnect = orig;
      var masters = typeof WeakMap === 'function' ? new WeakMap() : null;
      AudioNode.prototype.connect = function (dest) {
        try {
          var ctx = this.context;
          if (masters && ctx && dest === ctx.destination && !this.__kuMaster) {
            var m = masters.get(ctx);
            if (!m) {
              m = ctx.createGain();
              m.__kuMaster = true;
              m.gain.value = vol;
              orig.call(m, ctx.destination);
              masters.set(ctx, m);
            }
            var args = Array.prototype.slice.call(arguments);
            args[0] = m;
            return orig.apply(this, args);
          }
        } catch (e) {}
        return orig.apply(this, arguments);
      };
    }
    // もじの おおきさ：もじの ある ところだけ すこし 大きく する（わくの 大きさは かえない）
    if (text !== 1) {
      var scaleTree = function (root) {
        var els = [];
        var walk = function (el) {
          if (!el || el.nodeType !== 1) return;
          var tag = el.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'svg' || tag === 'SVG' || tag === 'CANVAS' || tag === 'svg:svg') return;
          if (el.closest && (el.closest('svg') || el.closest('.ku-wrap') || el.closest('.ku-corner'))) return;
          if (!el.hasAttribute('data-ku-fs')) {
            for (var n = el.firstChild; n; n = n.nextSibling) {
              if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { els.push(el); break; }
            }
          }
          for (var c = el.firstElementChild; c; c = c.nextElementSibling) walk(c);
        };
        walk(root);
        // さきに ぜんぶ はかって から かえる（2かい 大きく ならないように）
        var sizes = els.map(function (el) {
          var cs = global.getComputedStyle(el);
          var par = el.parentElement;
          var inherited = par && par.hasAttribute('data-ku-fs') && global.getComputedStyle(par).fontSize === cs.fontSize;
          return inherited ? 0 : parseFloat(cs.fontSize);
        });
        els.forEach(function (el, i) {
          el.setAttribute('data-ku-fs', '');
          if (sizes[i]) el.style.fontSize = (sizes[i] * text).toFixed(1) + 'px';
        });
      };
      var startScale = function () {
        scaleTree(document.body);
        if (global.MutationObserver) {
          var pend = [], timer = 0;
          new MutationObserver(function (list) {
            list.forEach(function (m) {
              for (var i = 0; i < m.addedNodes.length; i++) {
                var n = m.addedNodes[i];
                if (n.nodeType === 1) pend.push(n);
                else if (n.nodeType === 3 && m.target && m.target.nodeType === 1 && !m.target.hasAttribute('data-ku-fs')) pend.push(m.target);
              }
            });
            if (!timer) timer = setTimeout(function () {
              timer = 0;
              var l = pend; pend = [];
              l.forEach(function (n) { if (n.isConnected) scaleTree(n); });
            }, 0);
          }).observe(document.body, { childList: true, subtree: true });
        }
      };
      if (document.readyState === 'complete') startScale();
      else global.addEventListener('load', startScale);
    }
  }

  // ---------- がくしゅうの きろく（ユーザーごと） ----------
  // 'kyozai-kiroku-v1'：{ v:1, last:{ 教材:日時 }, days:{ 教材:{ 'YYYY-MM-DD':1 } },
  //   rounds:[{ at, m:教材, p:くわしく（レベルなど）, n:もんだいの かず, ok:せいかい }],
  //   miss:{ 教材:{ もんだい:まちがえた かず } }, cnt:{ 教材:{ なまえ:かず } } }
  // ゲスト・せんせいの ときは のこらない（ページを とじると きえる 場所）
  var REC_KEY = 'kyozai-kiroku-v1';
  var ROUND_MAX = 1500;
  function plain(t) { return String(t == null ? '' : t).replace(/\[([^:\]]+):[^\]]*\]/g, '$1').replace(/<[^>]*>/g, '').slice(0, 60); }
  function dayStr(t) {
    var d = new Date(t);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function recLoad(id) {
    var d = null;
    try { d = JSON.parse(storeFor(id).getItem(REC_KEY) || 'null'); } catch (e) {}
    if (!d || typeof d !== 'object') d = {};
    return {
      v: 1,
      last: d.last && typeof d.last === 'object' ? d.last : {},
      days: d.days && typeof d.days === 'object' ? d.days : {},
      rounds: Array.isArray(d.rounds) ? d.rounds : [],
      miss: d.miss && typeof d.miss === 'object' ? d.miss : {},
      cnt: d.cnt && typeof d.cnt === 'object' ? d.cnt : {}
    };
  }
  function recSave(id, d) {
    if (d.rounds.length > ROUND_MAX) d.rounds = d.rounds.slice(d.rounds.length - ROUND_MAX);
    try { storeFor(id).setItem(REC_KEY, JSON.stringify(d)); } catch (e) {}
  }
  function recId() { return currentIds()[0]; }
  var rec = {
    // その 教材を つかった（さいごに やった 日）
    touch: function (m) {
      if (!m) return;
      var id = recId(), d = recLoad(id), now = Date.now();
      d.last[m] = now;
      (d.days[m] = d.days[m] || {})[dayStr(now)] = 1;
      recSave(id, d);
    },
    // 10もんごとの けっか
    round: function (m, o) {
      var id = recId(), d = recLoad(id);
      d.rounds.push({ at: Date.now(), m: m, p: plain(o.p || ''), n: o.n | 0, ok: o.ok | 0 });
      d.last[m] = Date.now();
      recSave(id, d);
    },
    // まちがえた もんだい（まちがえやすい もんだいを しらべる ため）
    miss: function (m, label) {
      label = plain(label);
      if (!label) return;
      var id = recId(), d = recLoad(id);
      var t = d.miss[m] = d.miss[m] || {};
      t[label] = (t[label] || 0) + 1;
      var ks = Object.keys(t);
      if (ks.length > 80) {   // おおすぎる ときは すくない ものから けす
        ks.sort(function (a, b) { return t[a] - t[b]; });
        ks.slice(0, ks.length - 80).forEach(function (k) { delete t[k]; });
      }
      recSave(id, d);
    },
    // かずを ふやす（れい：もじを いれる で れんしゅう した もじの かず）
    count: function (m, name, add) {
      var id = recId(), d = recLoad(id);
      var t = d.cnt[m] = d.cnt[m] || {};
      t[name] = (t[name] || 0) + (add === undefined ? 1 : add);
      recSave(id, d);
    },
    get: function (id) { return recLoad(id || recId()); },
    // まちがえやすい もんだい（おおい じゅん）
    missTop: function (m, k, id) {
      var t = recLoad(id || recId()).miss[m] || {};
      return Object.keys(t).sort(function (a, b) { return t[b] - t[a]; }).slice(0, k || 5).map(function (x) { return { q: x, n: t[x] }; });
    },
    // その 教材の さいきんの 10もん
    rounds: function (m, id) { return recLoad(id || recId()).rounds.filter(function (r) { return r.m === m; }); },
    // くわしく（p）が おなじ 10もんの、さいごと いちばん いい けっか
    result: function (m, p, id) {
      p = plain(p);
      var l = recLoad(id || recId()).rounds.filter(function (r) { return r.m === m && r.p === p; });
      if (!l.length) return null;
      var best = l.reduce(function (a, r) { return r.ok / r.n > a.ok / a.n ? r : a; }, l[0]);
      return { last: l[l.length - 1], best: best, times: l.length };
    },
    clear: function (id) { storeFor(id || recId()).removeItem(REC_KEY); },
    KEY: REC_KEY,
    plain: plain,
    dayStr: dayStr
  };

  // ---------- すすみぐあいの バー（教材の 一覧で つかう） ----------
  // bars：[{ label:'なぞる', n:12, color:'#6f9fcb' }]、total：ぜんぶの かず、next：「つぎは ここから」の もじ
  var PCSS = '.ku-prog{display:flex;flex-direction:column;gap:6px;margin:0 0 12px;padding:10px 14px;background:var(--card,#fffdf7);' +
    'border:3px solid var(--card-border,#e2dccf);border-radius:18px;color:var(--text,#3d3a35)}' +
    '.ku-prog-row{display:flex;align-items:center;gap:10px;font-size:clamp(15px,1.8vw,18px);font-weight:700}' +
    '.ku-prog-label{flex:none;min-width:6.5em}' +
    '.ku-prog-bar{position:relative;flex:1;height:18px;background:#ece6d8;border-radius:999px;overflow:hidden}' +
    '.ku-prog-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:var(--c,#6fb26a)}' +
    '.ku-prog-n{flex:none;min-width:4.5em;text-align:right}' +
    '.ku-prog-next{margin:0;font-size:clamp(15px,1.8vw,18px);color:var(--muted,#7a746a)}' +
    '.ku-prog-next b{color:var(--text,#3d3a35);font-size:1.3em}' +
    '.ku-next-tag{position:absolute;top:-10px;left:50%;transform:translateX(-50%);padding:0 8px;font-size:13px;font-weight:700;line-height:1.5;' +
    'color:#fff;background:#d9614f;border-radius:999px;white-space:nowrap;pointer-events:none;z-index:1}' +
    '.is-next{box-shadow:0 0 0 4px #f0b6aa !important}';
  function progStyle() {
    if (document.getElementById('ku-prog-style')) return;
    var st = document.createElement('style');
    st.id = 'ku-prog-style';
    st.textContent = PCSS;
    (document.head || document.documentElement).appendChild(st);
  }
  function progressHtml(bars, total, next) {
    progStyle();
    return bars.map(function (b) {
      var pct = total ? Math.round(100 * b.n / total) : 0;
      return '<div class="ku-prog-row"><span class="ku-prog-label">' + esc(b.label) + '</span>' +
        '<span class="ku-prog-bar" role="img" aria-label="' + esc(b.label) + ' ' + total + 'の うち ' + b.n + '"><i style="width:' + pct + '%;--c:' + (b.color || '#6fb26a') + '"></i></span>' +
        '<span class="ku-prog-n">' + b.n + ' / ' + total + '</span></div>';
    }).join('') + (next ? '<p class="ku-prog-next">つぎは ここから：<b>' + esc(next) + '</b></p>' :
      (bars.length && bars[bars.length - 1].n >= total && total ? '<p class="ku-prog-next"><b>ぜんぶ できたね！</b></p>' : ''));
  }

  // ---------- かわった ときに しらせる ----------
  var listeners = [];
  function onChange(fn) { listeners.push(fn); }
  function notify() { listeners.forEach(function (fn) { try { fn(); } catch (e) {} }); }

  // ---------- メニューで 教材を はじめる ----------
  // opt: { page, name, who:'one'|'multi'|'none', max, href }
  function start(opt) {
    if (!opt.who || opt.who === 'none') { global.location.href = opt.href; return; }
    var preset = lastFor(opt.page);
    if (!preset.length && opt.who !== 'multi') {
      var s = readSess();
      preset = s ? [s.ids[0]] : (data.list.length ? [defaultOne()] : []);
    }
    choose({
      mode: opt.who, max: opt.max, sub: opt.name ? '「' + opt.name + '」を はじめます' : '',
      preset: preset,
      onDone: function (ids) {
        commit(ids, opt.page);
        setTimeout(function () { global.location.href = opt.href; }, 350);
      }
    });
  }

  // メニューで つかう 人（★や だす 教材）
  function menuUser() {
    var s = readSess();
    if (s) return s.ids[0];
    return data.list.length ? defaultOne() : 'g1';
  }
  function setMenuUser(id) {
    commit([id], '');
  }

  // ---------- 教材の ページ ----------
  var me = document.currentScript;
  var page = me ? me.getAttribute('data-page') || '' : '';
  var who = me ? me.getAttribute('data-who') || 'none' : 'none';
  var pageMax = me ? Number(me.getAttribute('data-max')) || 4 : 4;
  var corner = me ? me.getAttribute('data-corner') || 'bl' : 'bl';
  var curIds = null;
  var needAsk = false;

  if (page && who !== 'none') {
    var s0 = readSess();
    if (s0 && s0.page === page) {
      curIds = s0.ids;
    } else {
      // メニューを とおらずに ひらいた とき：まえの 人で ひらいて おき、上に「だれが やる？」を 出す
      curIds = lastFor(page);
      if (!curIds.length) curIds = [s0 ? s0.ids[0] : defaultOne()];
      if (who === 'one') curIds = curIds.slice(0, 1);
      writeSess(curIds, page);
      needAsk = true;
    }
  }
  function currentIds() {
    if (curIds) return curIds;
    var s = readSess();
    return s ? s.ids : [data.list.length ? defaultOne() : 'g1'];
  }

  // すみの しるし（ながおしで かえる）
  // opt: { el:入れる ところ（なければ 画面の すみ）, ids():いまの 人, onHold() }
  function mountChip(opt) {
    addStyle();
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ku-corner' + (opt.el ? ' ku-corner-in' : ' ku-corner-' + (/^(bl|br|tl|tr)$/.test(opt.corner) ? opt.corner : 'bl'));
    if (opt.el) opt.el.appendChild(b); else document.body.appendChild(b);
    function render() {
      var ids = opt.ids();
      b.innerHTML = ids.slice(0, 4).map(function (id) { return markSvg(id); }).join('') +
        (opt.el ? '<span>' + esc(ids.length === 1 ? label(ids[0]) : ids.length + 'にん') + '</span>' : '');
      b.setAttribute('aria-label', 'いま つかって いる ひと：' + ids.map(sayLabel).join('、') + '。ながおしで かえる');
    }
    render();
    var HOLD = 800, timer = 0, tipEl = null, tipTimer = 0;
    b.style.setProperty('--hold', HOLD + 'ms');
    function tip() {
      if (!tipEl) {
        tipEl = document.createElement('p');
        tipEl.className = 'ku-tip';
        tipEl.textContent = 'ながく おすと ひとを かえられます';
        document.body.appendChild(tipEl);
      }
      var r = b.getBoundingClientRect();
      tipEl.style.left = Math.max(8, Math.min(r.left, global.innerWidth - 300)) + 'px';
      tipEl.style.top = (r.top > 80 ? r.top - 44 : r.bottom + 8) + 'px';
      tipEl.hidden = false;
      clearTimeout(tipTimer);
      tipTimer = setTimeout(function () { tipEl.hidden = true; }, 1800);
    }
    function down(e) {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      try { b.setPointerCapture(e.pointerId); } catch (err) {}
      b.classList.add('is-pressing');
      clearTimeout(timer);
      timer = setTimeout(function () {
        timer = 0;
        b.classList.remove('is-pressing');
        opt.onHold();
      }, HOLD);
    }
    function up() {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      b.classList.remove('is-pressing');
      tip();
    }
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('lostpointercapture', up);
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); opt.onHold(); }
    });
    return { el: b, render: render };
  }

  function askSwitch(first) {
    choose({
      mode: who, max: pageMax,
      title: who === 'multi' ? 'だれが あそぶ？' : 'だれが やる？',
      preset: currentIds(),
      cancelText: first ? 'この まま つかう' : 'やめる',
      onDone: function (ids) {
        var same = ids.join(',') === currentIds().join(',');
        commit(ids, page);
        if (!same) setTimeout(function () { global.location.reload(); }, 300);
        else if (first) rec.touch(page);
      },
      onCancel: function () { if (first) rec.touch(page); }
    });
  }
  if (page && who !== 'none') {
    applyPref(curIds[0]);
    if (!needAsk) rec.touch(page);
    var boot = function () {
      mountChip({ corner: corner, ids: currentIds, onHold: function () { askSwitch(false); } });
      if (needAsk) askSwitch(true);
    };
    if (document.body && document.readyState !== 'loading') boot();
    else document.addEventListener('DOMContentLoaded', boot);
  }

  // ---------- そとに 出す もの ----------
  var api = {
    MAX: MAX,
    COLORS: COLORS,
    ANIMALS: ANIMALS,
    list: function () { return data.list.map(function (u) { return get(u.id); }); },
    get: get,
    label: label,
    markLabel: markLabel,
    sayLabel: sayLabel,
    markSvg: markSvg,
    artSvg: artSvg,
    initials: initials,
    storeFor: storeFor,
    current: function () { return get(currentIds()[0]); },
    players: function () { return currentIds().map(get); },
    isGuest: function () { return !findUser(currentIds()[0]); },
    page: page,
    choose: choose,
    start: start,
    edit: edit,
    manage: manage,
    setup: setup,
    needsSetup: needsSetup,
    menuUser: menuUser,
    setMenuUser: setMenuUser,
    mountChip: mountChip,
    lastFor: lastFor,
    remember: remember,
    onChange: onChange,
    isOpen: function () { return openCount > 0; },
    confirm: confirmBox,
    addStyle: addStyle
  };
  // いまの 人の 保存（教材は これを localStorage の かわりに つかう）
  Object.defineProperty(api, 'store', { get: function () { return storeFor(currentIds()[0]); } });
  api.editPref = editPref;
  api.rec = rec;
  api.exportUser = exportUser;
  api.importUser = importUser;
  api.validPack = validPack;
  api.findSame = findSame;
  api.markTaken = function (c, a) { return taken(c, a); };
  // 教材の ページで「だれが やる？」を ひらく（ひとを かえる）
  api.switchUser = function () { if (page && who !== 'none') askSwitch(false); };
  // いまの 人の まま、ほかの 教材の ページへ うつる（このあと すぐ その ページを ひらく）
  api.passTo = function (to) { commit(currentIds().slice(0, 1), to); };
  api.progressHtml = progressHtml;
  api.progStyle = progStyle;
  api.readPref = readPref;
  global.KUser = api;
  // 教材の プログラムは localStorage の かわりに これを つかう（いまの 人の 保存）
  global.kyozaiStore = storeFor(currentIds()[0]);
})(window);
