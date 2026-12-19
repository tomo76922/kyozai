// きろく（共通の部品）：ゲームの きろくを ユーザーごとに のこし、QRコードで おくる
//
// ・なまえは「だれが やる？」で えらんだ ユーザーの イニシャルと しるし（いろ・どうぶつ）を そのまま つかう（shared/user.js）。
//   ゲスト・せんせいの ときは きろくを のこさない（QRコードも 出ない）。
// ・ゲームが おわったら、その ユーザーの きろくとして この iPad の中に 保存し、
//   「この iPad で 〇い」「じこベスト こうしん」を 出す（メニューの「ランキング」でも 見られる）。
// ・きろくを QRコードに して 大きく 見せる（ネットは つかわない）。
//   あつめる 係の iPad（メニューの「せってい」→「ランキングを あつめる」）で 読みとる。
// ・QRコードを 作る プログラムは shared/qr/qrcode.js（さきに 読みこんで おく）。
//
// つかいかた（くわしくは README の「ランキング」）:
//   <script src="../shared/user.js" data-page="game" data-who="one"></script>
//   <script src="../shared/qr/qrcode.js"></script>
//   <script src="../shared/kiroku.js"></script>
//   Kiroku.mountChip(el)                … 「T.K（しるし） ひとを かえる」の ボタンを el に 入れる
//   var r = Kiroku.makeRecord({ g: 'piyo', d: 'normal', st: 3, s: 12 })   … おわった とき（ユーザーの きろくに 保存する）
//   Kiroku.showPlace(sendBtn, r)        … 「この iPad で 〇い」「じこベスト こうしん」を sendBtn の まえに 出す
//   Kiroku.showSend(r)                  … QRコードを 大きく 見せる
(function (global) {
  'use strict';

  var PREFIX = 'KYZ1';    // まえの かたち（いろの マーク 8しゅるい）
  var PREFIX2 = 'KYZ2';   // いまの かたち（いろ 10 × どうぶつ 10）
  var N_COLOR = 10, N_ANIMAL = 10;
  var INK = '#3d3a35';

  // いろの マーク（いろと かたちの 両方で 見わけられるように）
  var COLORS = [
    { name: 'あか',     shape: 'まる',     fill: '#e0524a' },
    { name: 'オレンジ', shape: 'さんかく', fill: '#f08a2e' },
    { name: 'きいろ',   shape: 'ほし',     fill: '#f3c93a' },
    { name: 'みどり',   shape: 'しかく',   fill: '#4f9d5d' },
    { name: 'みずいろ', shape: 'ひしがた', fill: '#58b8de' },
    { name: 'あお',     shape: 'ハート',   fill: '#3f6fc6' },
    { name: 'むらさき', shape: 'じゅうじ', fill: '#9563c4' },
    { name: 'ピンク',   shape: 'しずく',   fill: '#f08cb8' }
  ];

  function starPath() {
    var d = '';
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? 19 : 44;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      d += (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (53 + Math.sin(a) * r).toFixed(1);
    }
    return d + 'Z';
  }
  var SHAPES = [
    '<circle cx="50" cy="50" r="40"/>',
    '<path d="M50 9L91 85H9Z"/>',
    '<path d="' + starPath() + '"/>',
    '<rect x="13" y="13" width="74" height="74" rx="8"/>',
    '<path d="M50 5L93 50L50 95L7 50Z"/>',
    '<path d="M50 89C21 68 8 52 8 34C8 20 19 10 32 10C41 10 47 15 50 22C53 15 59 10 68 10C81 10 92 20 92 34C92 52 79 68 50 89Z"/>',
    '<path d="M35 8H65V35H92V65H65V92H35V65H8V35H35Z"/>',
    '<path d="M50 5C50 5 85 45 85 63A35 35 0 0 1 15 63C15 45 50 5 50 5Z"/>'
  ];

  function markSvg(c, a) {
    if (a != null && a !== '' && a >= 0 && global.KUser && global.KUser.ANIMALS[a] && global.KUser.COLORS[c]) return global.KUser.artSvg(c, a, 'kr-mark');
    c = Number(c);
    if (!(c >= 0 && c < COLORS.length)) c = 0;
    return '<svg class="kr-mark" viewBox="0 0 100 100" aria-hidden="true">' +
      '<g fill="' + COLORS[c].fill + '" stroke="' + INK + '" stroke-width="6" stroke-linejoin="round">' + SHAPES[c] + '</g></svg>';
  }
  function colorLabel(c, a) {
    var KU = global.KUser;
    if (a != null && a !== '' && a >= 0 && KU && KU.ANIMALS[a] && KU.COLORS[c]) return KU.COLORS[c].adj + ' ' + KU.ANIMALS[a].name;
    var x = COLORS[c];
    return x ? x.name + 'の ' + x.shape : '';
  }

  // うんてんしの コース（ばんごう 1〜。unten/routes.js の no と おなじ じゅん。ふやす ときは うしろに 足す）
  var UNTEN_COURSES = [
    'うつのみやせん：おやま → いしばし',
    'うつのみやせん：うつのみや → うじいえ',
    'うつのみやせん：やいた → くろいそ',
    'にっこうせん：うつのみや → かぬま',
    'にっこうせん：かぬま → にっこう',
    'からすやません：ほうしゃくじ → こうのやま',
    'からすやません：おおがね → からすやま',
    'もおか てつどう：くげた → もおか',
    'もおか てつどう：もおか → ましこ',
    'もおか てつどう：いちはな → もてぎ',
    'LRT：うつのみやえき ひがしぐち → ようとう 3ちょうめ',
    'LRT：ひらいし → せいりょう こうこうまえ',
    'LRT：ゆいのもり ひがし → はが・たかねざわ こうぎょうだんち',
    'わたらせ けいこく：ごうど → はらむこう',
    'わたらせ けいこく：はらむこう → まとう',
    'とうぶせん：とちぎ → とうぶにっこう',
    'とうぶせん：しんかぬま → きぬがわおんせん',
    'しんかんせん：おおみや → しんしらかわ',
    'まちの バス：えきまえ → がっこうまえ',
    'まちの バス：えきまえ → タワーまえ',
    'コミュニティ バス：しやくしょまえ → ほいくえんまえ',
    'コミュニティ バス：ゆうびんきょくまえ → おまつり ひろばまえ',
    'こうそく バス：バスターミナルまえ → おんせんまえ',
    'こうそく バス：バスターミナルまえ → ゆうえんちまえ',
    'ボンネット バス：えきまえ → いしの くらまえ'
  ];

  // ゲームと むずかしさ（ランキングの 画面でも つかう）
  //   stages：ステージ（コース）の かず。stageNames が あれば その なまえ（なければ「ステージ〇」）
  //   unit：てんすうの たんい（ランキングの 画面）
  //   order：'high' は 大きいほど 上、'low' は 小さいほど 上（めくった かいすう → じかん）
  var GAMES = {
    piyo: {
      name: 'ぴよぴよ ラン', order: 'high', stages: 10, unit: 'こ',   // 1〜5：1-1〜1-5・6〜：2-1〜
      diffs: [['easy', 'やさしい'], ['normal', 'ふつう'], ['hard', 'むずかしい']]
    },
    catch: {
      name: 'たべもの キャッチ', order: 'high', unit: 'てん',
      // 「あそびかた」と「せいげん じかん」ごと（「じかん なし」は ランキングに いれない）
      diffs: [
        ['yubi-60', 'ゆび・60びょう'], ['yubi-90', 'ゆび・90びょう'], ['yubi-120', 'ゆび・120びょう'],
        ['koe-60', 'こえ・60びょう'], ['koe-90', 'こえ・90びょう'], ['koe-120', 'こえ・120びょう'],
        ['me-60', 'め（iPad）・60びょう'], ['me-90', 'め（iPad）・90びょう'], ['me-120', 'め（iPad）・120びょう'],
        ['cam-60', 'め（カメラ）・60びょう'], ['cam-90', 'め（カメラ）・90びょう'], ['cam-120', 'め（カメラ）・120びょう'],
        // せいげん じかんが できる まえの きろく（あつめた ものが あるときだけ タブに でる）
        ['yubi-normal', 'ゆび・ふつう（まえの きろく）'], ['yubi-slow', 'ゆび・ゆっくり（まえの きろく）'],
        ['koe-normal', 'こえ・すこし ゆっくり（まえの きろく）'], ['koe-slow', 'こえ・ゆっくり（まえの きろく）'], ['koe-vslow', 'こえ・とても ゆっくり（まえの きろく）'],
        ['me-normal', 'め（iPad）・すこし ゆっくり（まえの きろく）'], ['me-slow', 'め（iPad）・ゆっくり（まえの きろく）'], ['me-vslow', 'め（iPad）・とても ゆっくり（まえの きろく）'],
        ['cam-normal', 'め（カメラ）・すこし ゆっくり（まえの きろく）'], ['cam-slow', 'め（カメラ）・ゆっくり（まえの きろく）'], ['cam-vslow', 'め（カメラ）・とても ゆっくり（まえの きろく）']
      ]
    },
    shinkei: {
      name: 'しんけいすいじゃく', order: 'low', unit: 'かい',
      diffs: [['easy', 'やさしい'], ['normal', 'ふつう'], ['hard', 'むずかしい']]
    },
    unten: {
      name: 'うんてんし', order: 'high', unit: 'ポイント',
      stages: UNTEN_COURSES.length, stageNames: UNTEN_COURSES,
      // むずかしさ と あそびかた（ゆびで／こえで）ごと。むずかしい は ゆびだけ
      diffs: [['easy-yubi', 'やさしい・ゆび'], ['normal-yubi', 'ふつう・ゆび'], ['hard-yubi', 'むずかしい・ゆび'],
        ['easy-koe', 'やさしい・こえ'], ['normal-koe', 'ふつう・こえ']]
    }
  };
  var GAME_ORDER = ['piyo', 'catch', 'shinkei', 'unten'];

  // ステージ（コース）ごとに ランキングを わける ゲームか
  function hasStages(g) { return !!(GAMES[g] && GAMES[g].stages); }
  function stageLabel(g, st) {
    var G = GAMES[g];
    if (!G || !G.stages) return '';
    // ぴよぴよ ラン は「ステージ 1-1」（1〜5 → 1-1〜1-5、6〜10 → 2-1〜2-5）
    if (g === 'piyo') { st = st | 0; return 'ステージ ' + Math.ceil(st / 5) + '-' + ((st - 1) % 5 + 1); }
    return (G.stageNames && G.stageNames[st - 1]) || 'ステージ' + st;
  }
  function unitOf(g) { return (GAMES[g] && GAMES[g].unit) || ''; }

  function diffLabel(g, d) {
    var G = GAMES[g];
    if (!G) return '';
    for (var i = 0; i < G.diffs.length; i++) if (G.diffs[i][0] === d) return G.diffs[i][1];
    return '';
  }

  function timeWords(ms) {
    var s = Math.max(0, Math.round((ms || 0) / 1000));
    var m = Math.floor(s / 60);
    s %= 60;
    return m ? m + 'ふん ' + s + 'びょう' : s + 'びょう';
  }
  // てんすうの 書きかた
  function scoreText(r) {
    if (r.g === 'piyo') return (r.st === 6 ? 'いちご ' : 'どんぐり ') + r.s + 'こ';   // 2-1 は いちご
    if (r.g === 'catch') return r.s + 'てん';
    if (r.g === 'unten') return r.s + 'ポイント';
    if (r.g === 'shinkei') return r.s + 'かい・' + timeWords(r.t);
    return String(r.s);
  }
  function initialsText(n) { return n ? n.charAt(0) + '.' + n.charAt(1) : ''; }

  // ---------- なまえ（いま つかって いる ユーザー） ----------
  // ユーザーの イニシャル・いろ・どうぶつを そのまま つかう（shared/user.js）。ゲスト・せんせいは きろくを のこさない
  function getName() {
    var KU = global.KUser;
    var u = KU && KU.current();
    if (!u || u.guest || u.sensei || !/^[A-Z]{2}$/.test(u.i)) return null;
    return { id: u.id, i: u.i, c: u.c, a: u.a };
  }

  // ---------- きろく（QRコードの 中身） ----------
  // KYZ2|ゲーム|むずかしさ|ステージ|てん|じかん(ms)|イニシャル|いろ|どうぶつ|日時(ms)|しるし
  // （まえの KYZ1 は どうぶつ なし・いろの マーク 8しゅるい。よみとりは これからも できる）
  function makeRecord(o) {
    var n = getName();
    if (!n || !GAMES[o.g]) return null;
    var id = '';
    for (var k = 0; k < 8; k++) id += 'abcdefghijkmnpqrstuvwxyz23456789'.charAt(Math.floor(Math.random() * 32));
    var r = {
      id: id, g: o.g, d: o.d, st: o.st | 0, s: Math.max(0, Math.round(o.s || 0)), t: Math.max(0, Math.round(o.t || 0)),
      n: n.i, c: n.c, a: n.a, at: Date.now()
    };
    r.place = addScore(n.id, r);
    return r;
  }
  function encode(r) {
    if (r.a >= 0) return [PREFIX2, r.g, r.d, r.st || 0, r.s, r.t || 0, r.n, r.c, r.a, r.at.toString(36), r.id].join('|');
    return [PREFIX, r.g, r.d, r.st || 0, r.s, r.t || 0, r.n, r.c, r.at.toString(36), r.id].join('|');
  }
  // 読みとった もじから もどす（ちがう ものなら null）
  function decode(text) {
    if (typeof text !== 'string') return null;
    var p = text.trim().split('|');
    var r;
    if (p.length === 11 && p[0] === PREFIX2) {
      r = {
        g: p[1], d: p[2], st: parseInt(p[3], 10) || 0, s: parseInt(p[4], 10), t: parseInt(p[5], 10) || 0,
        n: p[6], c: parseInt(p[7], 10), a: parseInt(p[8], 10), at: parseInt(p[9], 36), id: p[10]
      };
    } else if (p.length === 10 && p[0] === PREFIX) {
      r = {
        g: p[1], d: p[2], st: parseInt(p[3], 10) || 0, s: parseInt(p[4], 10), t: parseInt(p[5], 10) || 0,
        n: p[6], c: parseInt(p[7], 10), at: parseInt(p[8], 36), id: p[9]
      };
    } else return null;
    return valid(r) ? r : null;
  }
  // a（どうぶつ）が ある：あたらしい しるし（いろ 10 × どうぶつ 10）。ない：まえの いろの マーク（8）
  function hasAnimal(r) { return r.a != null && r.a !== '' && !isNaN(r.a) && r.a >= 0; }
  function valid(r) {
    var G = r && GAMES[r.g];
    if (!G || !diffLabel(r.g, r.d)) return false;
    if (!/^[A-Z]{2}$/.test(r.n)) return false;
    if (hasAnimal(r)) {
      if (!(r.a >= 0 && r.a < N_ANIMAL && r.c >= 0 && r.c < N_COLOR && (r.a | 0) === r.a && (r.c | 0) === r.c)) return false;
    } else if (!(r.c >= 0 && r.c < COLORS.length)) return false;
    if (!(r.s >= 0 && r.s < 1e7) || !(r.t >= 0 && r.t < 1e9)) return false;
    if (!(r.at > 1.5e12 && r.at < 4e12)) return false;
    if (!/^[a-z0-9]{6,16}$/.test(r.id)) return false;
    if (G.stages ? !(r.st >= 1 && r.st <= G.stages && (r.st | 0) === r.st) : r.st !== 0) return false;
    return true;
  }

  // ---------- この iPad の ユーザーの きろく（ユーザーごとに 保存） ----------
  // [{ g, d, st, s, t, at }]（あたらしい ものが うしろ）
  var SCORE_KEY = 'kyozai-scores-v1';
  var SCORE_MAX = 600;
  function scoresOf(id) {
    var KU = global.KUser;
    if (!KU) return [];
    var a = null;
    try { a = JSON.parse(KU.storeFor(id).getItem(SCORE_KEY) || '[]'); } catch (e) {}
    return Array.isArray(a) ? a.filter(function (x) { return x && GAMES[x.g] && x.s >= 0; }) : [];
  }
  function sameKind(x, g, d, st) { return x.g === g && x.d === d && (!hasStages(g) || (x.st | 0) === (st | 0)); }
  // a が b より いい とき 負
  function better(a, b, g) {
    if (GAMES[g].order === 'low') return (a.s - b.s) || ((a.t | 0) - (b.t | 0));
    return b.s - a.s;
  }
  function bestOf(list, g) {
    var b = null;
    list.forEach(function (x) { if (!b || better(x, b, g) < 0) b = x; });
    return b;
  }
  // この iPad の ユーザーの なかで、いちばん いい きろく（ひとり 1つ）の じゅんい
  function board(g, d, st) {
    var KU = global.KUser;
    if (!KU) return [];
    var out = [];
    KU.list().forEach(function (u) {
      var b = bestOf(scoresOf(u.id).filter(function (x) { return sameKind(x, g, d, st); }), g);
      if (b) out.push({ u: u, best: b });
    });
    out.sort(function (p, q) { return better(p.best, q.best, g) || (p.best.at - q.best.at); });
    out.forEach(function (x, k) {
      x.rank = k > 0 && better(x.best, out[k - 1].best, g) === 0 ? out[k - 1].rank : k + 1;
    });
    return out;
  }
  // 保存して、じゅんいと じこベストを かえす
  function addScore(uid, r) {
    var KU = global.KUser;
    if (!KU) return null;
    var list = scoresOf(uid);
    var prev = bestOf(list.filter(function (x) { return sameKind(x, r.g, r.d, r.st); }), r.g);
    list.push({ g: r.g, d: r.d, st: r.st | 0, s: r.s, t: r.t | 0, at: r.at });
    if (list.length > SCORE_MAX) list = list.slice(list.length - SCORE_MAX);
    try { KU.storeFor(uid).setItem(SCORE_KEY, JSON.stringify(list)); } catch (e) {}
    var b = board(r.g, r.d, r.st);
    var me = null;
    b.forEach(function (x) { if (x.u.id === uid) me = x; });
    return {
      first: !prev,
      newBest: !!prev && better(r, prev, r.g) < 0,
      prev: prev,
      rank: me ? me.rank : 0,
      of: b.length
    };
  }
  // ゲームの おわりの がめんに「この iPad で 〇い」「じこベスト こうしん」を 出す（el の まえに 入れる）
  function showPlace(el, r) {
    if (!el || !el.parentNode) return;
    addStyle();
    var box = el.parentNode.querySelector('.kr-place');
    if (!r || !r.place) { if (box) box.hidden = true; return; }
    if (!box) {
      box = document.createElement('div');
      box.className = 'kr-place';
      box.setAttribute('role', 'status');
      el.parentNode.insertBefore(box, el);
    }
    var p = r.place;
    var h = '';
    if (p.newBest) h += '<span class="kr-best">じこベスト こうしん！</span>';
    else if (p.first) h += '<span class="kr-best kr-first">はじめての きろく！</span>';
    if (p.rank) {
      h += '<span class="kr-rank">' + markSvg(r.c, r.a) + 'この iPad で <b>' + p.rank + 'い</b>' +
        (p.of > 1 ? '<small>（' + p.of + 'にん ちゅう）</small>' : '') + '</span>';
    }
    if (!p.first && !p.newBest && p.prev) h += '<span class="kr-prev">じこベスト：' + scoreText({ g: r.g, s: p.prev.s, t: p.prev.t }) + '</span>';
    box.innerHTML = h;
    box.hidden = false;
  }

  // ---------- 見た目（いちどだけ 入れる） ----------
  var CSS = [
    '.kr-wrap{position:fixed;inset:0;z-index:110;display:flex;align-items:center;justify-content:center;padding:10px;',
    'background:rgba(243,239,230,.88);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow-y:auto;',
    'font-family:"Hiragino Maru Gothic ProN","Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo",system-ui,sans-serif}',
    '.kr-card{display:flex;flex-direction:column;align-items:center;gap:clamp(6px,1.4vh,14px);margin:auto;max-width:100%;',
    'padding:clamp(12px,2.4vh,26px) clamp(14px,3vw,36px);background:var(--card,#fffdf7);border:3px solid var(--card-border,#e2dccf);',
    'border-radius:32px;box-shadow:0 6px 0 #d9d2c3;color:var(--text,#3d3a35);animation:kr-rise .25s ease;outline:none}',
    '.kr-title{margin:0;font-size:clamp(22px,3.4vw,32px);font-weight:700;text-align:center;letter-spacing:.04em}',
    '.kr-sub{margin:0;font-size:clamp(16px,2vw,20px);color:var(--muted,#7a746a);text-align:center}',
    '.kr-mark{display:block;width:1em;height:1em;flex:none}',
    '.kr-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:64px;padding:6px 28px;font:inherit;',
    'font-size:clamp(20px,2.6vw,26px);font-weight:700;color:var(--text,#3d3a35);background:var(--card,#fffdf7);',
    'border:3px solid var(--card-border,#e2dccf);border-radius:999px;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none}',
    '.kr-btn:active{background:var(--active,#f6e7c8)}',
    '.kr-btn-go{background:var(--btn,#e6efe9);border-color:var(--btn-border,#a9c2b3);box-shadow:0 4px 0 #c9d6cd}',
    '.kr-btn-go:active{background:var(--btn-on,#b9d3c4)}',
    '.kr-btn:disabled{opacity:.4;cursor:default}',
    '.kr-btn:focus-visible,.kr-key:focus-visible,.kr-col:focus-visible,.kr-slot:focus-visible,.kr-chip:focus-visible{outline:4px solid var(--active-border,#c9a96b);outline-offset:3px}',
    '.kr-row{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}',
    // なまえを えらぶ
    '.kr-name{display:flex;align-items:center;gap:clamp(10px,1.6vw,18px);font-size:clamp(48px,9vmin,76px);font-weight:700;line-height:1}',
    '.kr-slot{width:1.3em;height:1.3em;display:flex;align-items:center;justify-content:center;padding:0;font:inherit;color:inherit;',
    'background:var(--card,#fffdf7);border:4px solid var(--card-border,#e2dccf);border-radius:16px;cursor:pointer}',
    '.kr-slot.is-on{border-color:var(--active-border,#c9a96b);background:var(--active,#f6e7c8)}',
    '.kr-dot{font-size:.8em}',
    '.kr-name .kr-mark{width:1em;height:1em;margin-left:.15em}',
    '.kr-name .kr-nomark{width:1em;height:1em;border:4px dashed var(--card-border,#e2dccf);border-radius:50%;margin-left:.15em}',
    '.kr-keys{display:grid;grid-template-columns:repeat(9,var(--kr-k));gap:clamp(5px,.9vmin,9px);--kr-k:clamp(46px,min(9vw,8.6vh),74px)}',
    '.kr-key{width:var(--kr-k);height:var(--kr-k);padding:0;font:inherit;font-size:calc(var(--kr-k)*.5);font-weight:700;color:var(--text,#3d3a35);',
    'background:var(--btn,#e6efe9);border:3px solid var(--btn-border,#a9c2b3);border-radius:14px;box-shadow:0 3px 0 #c9d6cd;cursor:pointer;touch-action:manipulation}',
    '.kr-key:active,.kr-key.is-down{background:var(--btn-on,#b9d3c4);transform:translateY(2px);box-shadow:0 1px 0 #c9d6cd}',
    '.kr-key-del{grid-column:span 1;font-size:calc(var(--kr-k)*.3);background:var(--card,#fffdf7);border-color:var(--card-border,#e2dccf);box-shadow:0 3px 0 #d9d2c3}',
    '.kr-h{margin:0;font-size:clamp(17px,2.1vw,21px);font-weight:700}',
    '.kr-cols{display:flex;flex-wrap:wrap;gap:clamp(6px,1.2vmin,12px);justify-content:center}',
    '.kr-col{width:clamp(56px,min(9vw,9vh),78px);height:clamp(56px,min(9vw,9vh),78px);padding:8px;font-size:0;background:var(--card,#fffdf7);',
    'border:4px solid var(--card-border,#e2dccf);border-radius:18px;cursor:pointer;touch-action:manipulation}',
    '.kr-col .kr-mark{width:100%;height:100%}',
    '.kr-col[aria-pressed="true"]{border-color:var(--text,#3d3a35);background:var(--active,#f6e7c8);box-shadow:0 0 0 3px var(--active-border,#c9a96b)}',
    // ゲームの はじめの がめんの なまえ ボタン
    '.kr-chip{display:inline-flex;align-items:center;gap:10px;min-height:56px;padding:4px 18px 4px 12px;font:inherit;font-size:clamp(17px,2vw,20px);font-weight:700;',
    'color:var(--text,#3d3a35);background:var(--card,#fffdf7);border:3px solid var(--card-border,#e2dccf);border-radius:999px;cursor:pointer;touch-action:manipulation;white-space:nowrap}',
    '.kr-chip:active{background:var(--active,#f6e7c8)}',
    '.kr-chip-name{display:inline-flex;align-items:center;gap:6px;font-size:1.5em;line-height:1}',
    '.kr-chip-act{color:var(--muted,#7a746a)}',
    // QRコード
    '.kr-qr{width:min(64vmin,440px);height:min(64vmin,440px);padding:0;background:#fff;border:3px solid var(--card-border,#e2dccf);border-radius:16px}',
    '.kr-qr svg{display:block;width:100%;height:100%}',
    '.kr-who{display:flex;align-items:center;gap:10px;margin:0;font-size:clamp(24px,3.6vw,34px);font-weight:700}',
    '.kr-what{margin:0;font-size:clamp(17px,2.2vw,22px);text-align:center}',
    '.kr-send{flex-direction:row;flex-wrap:wrap;justify-content:center;max-width:min(96vw,900px)}',
    '.kr-send-info{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:340px}',
    '@media (orientation:portrait){.kr-send{flex-direction:column}.kr-qr{width:min(76vw,52vh);height:min(76vw,52vh)}}',
    // おわりの がめんの じゅんい
    '.kr-place{display:flex;flex-direction:column;align-items:center;gap:4px;margin:2px 0;color:var(--text,#3d3a35);font-weight:700;text-align:center}',
    '.kr-best{padding:2px 16px;border-radius:999px;background:#fbe3a6;font-size:clamp(18px,2.4vw,24px)}',
    '.kr-first{background:#e6efe9}',
    '.kr-rank{display:inline-flex;align-items:center;gap:8px;font-size:clamp(18px,2.4vw,24px)}',
    '.kr-rank .kr-mark{width:1.5em;height:1.5em}',
    '.kr-rank b{font-size:1.3em}',
    '.kr-rank small{font-size:.75em;color:var(--muted,#7a746a)}',
    '.kr-prev{font-size:clamp(15px,1.9vw,18px);color:var(--muted,#7a746a)}',
    '@keyframes kr-rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}',
    '@media (prefers-reduced-motion:reduce){.kr-card{animation:none}}'
  ].join('');

  function addStyle() {
    if (document.getElementById('kr-style')) return;
    var st = document.createElement('style');
    st.id = 'kr-style';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  // ---------- 画面の 上に 出す まど（共通） ----------
  var openCount = 0;
  function isOpen() { return openCount > 0; }

  function overlay(html, label, onEsc, onKeyMore) {
    addStyle();
    var prevFocus = document.activeElement;
    var wrap = document.createElement('div');
    wrap.className = 'kr-wrap';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);
    var card = wrap.firstChild;
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-label', label);
    card.setAttribute('tabindex', '-1');
    openCount++;
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (onEsc) onEsc(); return; }
      if (onKeyMore && onKeyMore(e)) { e.preventDefault(); e.stopPropagation(); return; }
      // ゲームの ほうに キーが とどかないように（ボタンの 上なら ボタンを おす）
      e.stopPropagation();
    }
    document.addEventListener('keydown', onKey, true);
    // うしろの ゲームに タッチが とどかないように
    wrap.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (e.target === wrap) e.preventDefault(); });
    try { card.focus({ preventScroll: true }); } catch (e) {}
    var closed = false;
    return {
      el: wrap,
      close: function () {
        if (closed) return;
        closed = true;
        openCount--;
        document.removeEventListener('keydown', onKey, true);
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        if (prevFocus && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }
      }
    };
  }

  // ---------- はじめの がめんの なまえ ボタン（いまの ユーザー。おすと ひとを かえる） ----------
  function ensureName(fn) { fn(); }
  function mountChip(el) {
    if (!el) return;
    addStyle();
    var n = getName();
    var KU = global.KUser;
    el.innerHTML = '<button type="button" class="kr-chip"></button>';
    var b = el.querySelector('.kr-chip');
    if (n) {
      b.innerHTML = '<span class="kr-chip-name">' + markSvg(n.c, n.a) + initialsText(n.i) + '</span><span class="kr-chip-act">ひとを かえる</span>';
      b.setAttribute('aria-label', initialsText(n.i) + '、' + colorLabel(n.c, n.a) + '。おすと ひとを かえられる');
    } else {
      b.innerHTML = '<span class="kr-chip-name">' + (KU ? KU.markSvg(KU.current(), 'kr-mark') : '') + (KU ? KU.label(KU.current()) : '') + '</span><span class="kr-chip-act">きろくは のこらないよ</span>';
      b.setAttribute('aria-label', 'きろくは のこらない。おすと ひとを かえられる');
    }
    b.addEventListener('click', function () { if (KU && KU.switchUser) KU.switchUser(); });
  }

  // ---------- QRコードを 見せる ----------
  function qrSvg(text) {
    var qr = global.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    var n = qr.getModuleCount();
    var q = 4;   // まわりの しろい ふち
    var d = '';
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        if (qr.isDark(y, x)) d += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z';
      }
    }
    var w = n + q * 2;
    return '<svg viewBox="0 0 ' + w + ' ' + w + '" shape-rendering="crispEdges" role="img" aria-label="きろくの QRコード">' +
      '<rect width="' + w + '" height="' + w + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }

  // opt: { onClose }
  function showSend(r, opt) {
    opt = opt || {};
    if (!r) return;
    var svg = '';
    try { svg = qrSvg(encode(r)); } catch (e) { svg = ''; }
    var what = GAMES[r.g].name + '（' + diffLabel(r.g, r.d) + (hasStages(r.g) ? '・' + stageLabel(r.g, r.st) : '') + '）';
    var ov = overlay(
      '<div class="kr-card kr-send">' +
        '<div class="kr-qr">' + (svg || '<p class="kr-sub">QRコードを つくれませんでした</p>') + '</div>' +
        '<div class="kr-send-info">' +
          '<p class="kr-title">きろくを おくる</p>' +
          '<p class="kr-who">' + markSvg(r.c, r.a) + initialsText(r.n) + ' さん</p>' +
          '<p class="kr-what">' + what + '<br><b>' + scoreText(r) + '</b></p>' +
          '<p class="kr-sub">せんせいの iPad の カメラで よみとって もらってね</p>' +
          '<button type="button" class="kr-btn kr-btn-go" data-act="close">とじる</button>' +
        '</div>' +
      '</div>', 'きろくを おくる', close);
    ov.el.querySelector('[data-act="close"]').addEventListener('click', close);
    function close() { ov.close(); if (opt.onClose) opt.onClose(); }
    return { close: close };
  }

  global.Kiroku = {
    COLORS: COLORS,
    GAMES: GAMES,
    GAME_ORDER: GAME_ORDER,
    markSvg: markSvg,
    colorLabel: colorLabel,
    diffLabel: diffLabel,
    hasStages: hasStages,
    stageLabel: stageLabel,
    unitOf: unitOf,
    scoreText: scoreText,
    timeWords: timeWords,
    initialsText: initialsText,
    getName: getName,
    scoresOf: scoresOf,
    board: board,
    better: better,
    showPlace: showPlace,
    hasAnimal: hasAnimal,
    SCORE_KEY: SCORE_KEY,
    ensureName: ensureName,
    mountChip: mountChip,
    makeRecord: makeRecord,
    encode: encode,
    decode: decode,
    valid: valid,
    showSend: showSend,
    isOpen: isOpen,
    addStyle: addStyle
  };
})(window);
