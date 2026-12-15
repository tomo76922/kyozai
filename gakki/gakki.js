// がっき：ゆびや めで がっきを ならして、みんなで えんそうかいを する
// ・音は oto.js（Web Audio で その場で 作る。音の ファイルは つかわない）
// ・めで は ../shared/shisen.js（カメラの 映像は この iPad の 中だけで つかい、ほぞんも 送信も しない）
// ・せっていは この iPad の 中（ユーザーごと。shared/user.js）にだけ ほぞんする
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- がっき ----------
  var KEY_COLORS = ['#ef7f78', '#f4a45c', '#f1cf48', '#86c873', '#62bddb', '#7f9de6', '#ae8ade', '#ef7f78'];
  // group：けんばん（kenban）・ふく（fuku）・げん（gen）・たたく（tataku）
  // keys：音の 高さが ある（けんばんで ひく）。look：けんばんの 見た目（piano／bars＝木や 金ぞくの 板）
  // 音の 高さが ない がっき：sounds＝2つの 音、jiyu＝めで じゆうで 見つづけた ときの かわりかた（alt：ドン→ドン→カッ／rate：高さ／dyn：大きい・小さい）、
  // twoLane：おとゲームで 2本の レーン
  var GROUPS = [['kenban', 'けんばん'], ['fuku', 'ふく'], ['gen', 'げん'], ['tataku', 'たたく']];
  var INSTS = [
    { id: 'piano', name: 'ピアノ', group: 'kenban', keys: true, look: 'piano', color: '#8fb4d6' },
    { id: 'organ', name: 'オルガン', group: 'kenban', keys: true, look: 'piano', color: '#b39ad8' },
    { id: 'mokkin', name: 'もっきん', group: 'kenban', keys: true, look: 'bars', color: '#e0a24f' },
    { id: 'tekkin', name: 'てっきん', group: 'kenban', keys: true, look: 'bars', color: '#a9b4c2' },
    { id: 'marimba', name: 'マリンバ', group: 'kenban', keys: true, look: 'bars', color: '#c98f5f' },
    { id: 'recorder', name: 'リコーダー', group: 'fuku', keys: true, look: 'piano', color: '#d9c08a' },
    { id: 'harmonica', name: 'ハーモニカ', group: 'fuku', keys: true, look: 'piano', color: '#9fc0d8' },
    { id: 'flute', name: 'フルート', group: 'fuku', keys: true, look: 'piano', color: '#a8c7c0' },
    { id: 'guitar', name: 'ギター', group: 'gen', keys: true, look: 'piano', color: '#e0a24f' },
    { id: 'harp', name: 'ハープ', group: 'gen', keys: true, look: 'piano', color: '#e3c06a' },
    { id: 'violin', name: 'バイオリン', group: 'gen', keys: true, look: 'piano', color: '#c97a5a' },
    { id: 'koto', name: 'こと', group: 'gen', keys: true, look: 'piano', color: '#b9a07a' },
    { id: 'taiko', name: 'たいこ', group: 'tataku', color: '#e07a6a', sounds: ['ドン', 'カッ'], jiyu: 'alt', twoLane: true },
    { id: 'wadaiko', name: 'わだいこ', group: 'tataku', color: '#c8553d', sounds: ['ドーン', 'カッ'], jiyu: 'alt', twoLane: true },
    { id: 'suzu', name: 'すず', group: 'tataku', color: '#e3c06a', sounds: ['シャン', 'シャラシャラ'], jiyu: 'rate' },
    { id: 'castanet', name: 'カスタネット', group: 'tataku', color: '#d98aa0', sounds: ['タン', 'タタン'], jiyu: 'dyn' },
    { id: 'triangle', name: 'トライアングル', group: 'tataku', color: '#9fc0d8', sounds: ['チーン', 'チリリリ'], jiyu: 'rate' },
    { id: 'tambourine', name: 'タンバリン', group: 'tataku', color: '#e7a6b8', sounds: ['パン', 'シャラシャラ'], jiyu: 'dyn' },
    { id: 'maracas', name: 'マラカス', group: 'tataku', color: '#86c873', sounds: ['シャッ', 'シャカシャカ'], jiyu: 'dyn' },
    { id: 'cymbal', name: 'シンバル', group: 'tataku', color: '#d9b45a', sounds: ['ジャーン', 'チッ'], jiyu: 'rate' },
    { id: 'handbell', name: 'ハンドベル', group: 'tataku', keys: true, look: 'bars', color: '#e0c36a' }
  ];
  // うすい 色（ピアノの けんばん）
  function pastel(hex) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function m(c) { return Math.round(c + (255 - c) * 0.45); }
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  }
  function inst(id) { for (var i = 0; i < INSTS.length; i++) if (INSTS[i].id === id) return INSTS[i]; return null; }
  // めで えんそう：がっきごとの 2つの 音（ひだり・みぎ）
  function pairOf(it) {
    if (it.keys) return [{ label: 'ド', sound: 0, color: KEY_COLORS[0] }, { label: 'ソ', sound: 4, color: KEY_COLORS[4] }];
    return [{ label: it.sounds[0], sound: 0 }, { label: it.sounds[1], sound: 1 }];
  }

  // めで じゆう：見つづけた ときに 順番に 鳴らす 音（i 番目）
  var BOUNCE = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1];   // ド→上のド→ド… と 行ったり来たり
  var RATES = [0.84, 0.92, 1, 1.09, 1.19, 1.09, 1, 0.92];     // すず・トライアングルの 高さ（少しずつ 上がって 下がる）
  var LEVELS = [1, 2, 3, 4, 5, 4, 3, 2];
  function jiyuStep(it, i) {
    if (it.keys) {
      var deg = BOUNCE[i % BOUNCE.length];
      return { sound: deg, label: Oto.NOTE_NAMES[deg], color: KEY_COLORS[deg], key: deg };
    }
    if (it.jiyu === 'rate') {
      var r = i % RATES.length;
      return { sound: 0, rate: RATES[r], label: it.sounds[0], level: LEVELS[r] };
    }
    if (it.jiyu === 'alt') {
      var t = i % 3;
      return { sound: t === 2 ? 1 : 0, label: it.sounds[t === 2 ? 1 : 0] };
    }
    // カスタネット など：大きい 音と 小さい 音を 順番に
    return i % 2 === 0 ? { sound: 0, scale: 1, label: it.sounds[0], size: 'big' } : { sound: 0, scale: 0.4, label: it.sounds[0], size: 'small' };
  }

  var ART = {
    piano: '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<rect x="6" y="24" width="88" height="56" rx="8" fill="#6b5442" stroke="#3d3a35" stroke-width="3"/>' +
      '<rect x="12" y="38" width="76" height="36" rx="2" fill="#fffdf7" stroke="#3d3a35" stroke-width="2.5"/>' +
      '<path d="M22.9 38v36M33.7 38v36M44.6 38v36M55.4 38v36M66.3 38v36M77.1 38v36" stroke="#3d3a35" stroke-width="2"/>' +
      '<g fill="#3d3a35"><rect x="19.4" y="38" width="7" height="21" rx="1"/><rect x="30.2" y="38" width="7" height="21" rx="1"/>' +
      '<rect x="51.9" y="38" width="7" height="21" rx="1"/><rect x="62.8" y="38" width="7" height="21" rx="1"/><rect x="73.6" y="38" width="7" height="21" rx="1"/></g>' +
      '<rect x="12" y="29" width="76" height="5" rx="2" fill="#8a6f58"/></svg>',
    mokkin: '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<path d="M8 40 92 46M8 66 92 60" stroke="#8a6f58" stroke-width="5" stroke-linecap="round"/>' +
      [0, 1, 2, 3, 4, 5].map(function (i) {
        var h = 50 - i * 5, x = 11 + i * 13.5, y = 53 - h / 2;
        return '<rect x="' + x + '" y="' + y + '" width="10.5" height="' + h + '" rx="2.5" fill="' + KEY_COLORS[i] + '" stroke="#3d3a35" stroke-width="2.5"/>';
      }).join('') +
      '<path d="M60 14 84 86" stroke="#c99b6a" stroke-width="3.5" stroke-linecap="round"/><circle cx="58" cy="10" r="6" fill="#e86a5e" stroke="#3d3a35" stroke-width="2.5"/>' +
      '</svg>',
    taiko: '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<path d="M18 36q-6 22 2 44h60q8-22 2-44z" fill="#c8553d" stroke="#3d3a35" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M20 80q30 10 60 0" fill="none" stroke="#3d3a35" stroke-width="3"/>' +
      '<ellipse cx="50" cy="36" rx="32" ry="10" fill="#f3e3c3" stroke="#3d3a35" stroke-width="3.5"/>' +
      '<g fill="#3d3a35"><circle cx="24" cy="44" r="2"/><circle cx="37" cy="47" r="2"/><circle cx="50" cy="48" r="2"/><circle cx="63" cy="47" r="2"/><circle cx="76" cy="44" r="2"/></g>' +
      '<path d="M30 8l20 24M70 8 52 30" stroke="#c99b6a" stroke-width="5" stroke-linecap="round"/>' +
      '</svg>',
    suzu: '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<rect x="44" y="62" width="12" height="32" rx="5" fill="#c99b6a" stroke="#3d3a35" stroke-width="3"/>' +
      '<circle cx="50" cy="40" r="25" fill="none" stroke="#e07a6a" stroke-width="7"/>' +
      [0, 1, 2, 3, 4, 5, 6].map(function (i) {
        var a = -Math.PI / 2 + i * Math.PI * 2 / 7;
        var x = (50 + Math.cos(a) * 25).toFixed(1), y = (40 + Math.sin(a) * 25).toFixed(1);
        return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#f1cf48" stroke="#3d3a35" stroke-width="2.5"/>' +
          '<path d="M' + (x - 4) + ' ' + y + 'h8" stroke="#3d3a35" stroke-width="2" stroke-linecap="round"/>';
      }).join('') + '</svg>',
    castanet: '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<ellipse cx="52" cy="63" rx="36" ry="17" fill="#3f7fc4" stroke="#3d3a35" stroke-width="3.5"/>' +
      '<ellipse cx="52" cy="41" rx="36" ry="17" fill="#e2463f" stroke="#3d3a35" stroke-width="3.5"/>' +
      '<ellipse cx="52" cy="38" rx="20" ry="7" fill="#f07a72"/>' +
      '<path d="M17 45q-10 7 0 14" fill="none" stroke="#3d3a35" stroke-width="4" stroke-linecap="round"/>' +
      '</svg>',
    triangle: '<svg viewBox="0 0 100 100" aria-hidden="true">' +
      '<path d="M44 26 18 80h64L54 24" fill="none" stroke="#8d98a5" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M49 22V8" stroke="#3d3a35" stroke-width="3" stroke-linecap="round"/><circle cx="49" cy="22" r="4" fill="none" stroke="#3d3a35" stroke-width="3"/>' +
      '<path d="M64 52 92 34" stroke="#8d98a5" stroke-width="4.5" stroke-linecap="round"/>' +
      '</svg>'
  };
  // ふえた がっきの 絵（オリジナル。ページの 中で かく）
  var S = ' stroke="#3d3a35" stroke-width="3" stroke-linejoin="round"';
  function svg(inner) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + inner + '</svg>'; }
  ART.organ = svg(
    '<rect x="14" y="10" width="72" height="44" rx="6" fill="#8a6f58"' + S + '/>' +
    [24, 34, 44, 56, 66, 76].map(function (x, i) { var h = [26, 32, 36, 36, 32, 26][i]; return '<rect x="' + (x - 3) + '" y="' + (50 - h) + '" width="6" height="' + h + '" rx="3" fill="#d9c08a" stroke="#3d3a35" stroke-width="2"/>'; }).join('') +
    '<rect x="8" y="54" width="84" height="34" rx="5" fill="#6b5442"' + S + '/>' +
    '<rect x="14" y="60" width="72" height="20" fill="#fffdf7" stroke="#3d3a35" stroke-width="2"/>' +
    '<path d="M24.3 60v20M34.6 60v20M44.9 60v20M55.1 60v20M65.4 60v20M75.7 60v20" stroke="#3d3a35" stroke-width="1.6"/>' +
    '<g fill="#3d3a35"><rect x="21" y="60" width="6" height="11"/><rect x="31.5" y="60" width="6" height="11"/><rect x="52" y="60" width="6" height="11"/><rect x="62.3" y="60" width="6" height="11"/><rect x="72.6" y="60" width="6" height="11"/></g>');
  ART.tekkin = svg(
    '<path d="M8 40 92 46M8 66 92 60" stroke="#6b7480" stroke-width="5" stroke-linecap="round"/>' +
    [0, 1, 2, 3, 4, 5].map(function (i) { var h = 48 - i * 5, x = 11 + i * 13.5, y = 53 - h / 2; return '<rect x="' + x + '" y="' + y + '" width="10.5" height="' + h + '" rx="2" fill="' + (i % 2 ? '#c9d2dc' : '#dfe6ee') + '" stroke="#3d3a35" stroke-width="2.5"/><circle cx="' + (x + 5.25) + '" cy="' + (y + 5) + '" r="1.6" fill="#3d3a35"/>'; }).join('') +
    '<path d="M62 14 84 86" stroke="#c99b6a" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="10" r="6" fill="#fffdf7" stroke="#3d3a35" stroke-width="2.5"/>');
  ART.marimba = svg(
    [0, 1, 2, 3, 4, 5].map(function (i) { var x = 12 + i * 13.5, h = 30 - i * 2; return '<rect x="' + (x + 2.5) + '" y="52" width="5.5" height="' + (36 - i * 4) + '" rx="2.5" fill="#b8bcc4" stroke="#3d3a35" stroke-width="2"/>' + '<rect x="' + x + '" y="' + (38 - h / 2 + 8) + '" width="10.5" height="' + h + '" rx="2.5" fill="' + ['#a8673e', '#b5744a', '#a8673e', '#b5744a', '#a8673e', '#b5744a'][i] + '" stroke="#3d3a35" stroke-width="2.5"/>'; }).join('') +
    '<path d="M10 48h82" stroke="#6b5442" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M70 6 52 30" stroke="#c99b6a" stroke-width="3" stroke-linecap="round"/><circle cx="72" cy="5" r="5" fill="#e3c06a" stroke="#3d3a35" stroke-width="2.5"/>');
  ART.recorder = svg(
    '<g transform="rotate(35 50 50)">' +
    '<path d="M44 6h12l-1 10h-10z" fill="#e8dcc0"' + S + '/>' +
    '<rect x="44" y="16" width="12" height="70" rx="5" fill="#f1e4c4"' + S + '/>' +
    '<path d="M45 86h10l3 8H42z" fill="#e8dcc0"' + S + '/>' +
    '<rect x="47" y="20" width="6" height="4" rx="1" fill="#3d3a35"/>' +
    [34, 42, 50, 58, 66, 74].map(function (y) { return '<circle cx="50" cy="' + y + '" r="2.6" fill="#3d3a35"/>'; }).join('') + '</g>');
  ART.harmonica = svg(
    '<rect x="8" y="34" width="84" height="32" rx="6" fill="#dfe6ee"' + S + '/>' +
    '<rect x="8" y="34" width="84" height="10" rx="5" fill="#b8c2ce" stroke="#3d3a35" stroke-width="2.5"/>' +
    '<rect x="8" y="56" width="84" height="10" rx="5" fill="#b8c2ce" stroke="#3d3a35" stroke-width="2.5"/>' +
    [16, 24, 32, 40, 48, 56, 64, 72, 80].map(function (x) { return '<rect x="' + (x - 2) + '" y="46" width="4" height="8" rx="1.5" fill="#3d3a35"/>'; }).join(''));
  ART.flute = svg(
    '<g transform="rotate(-18 50 50)">' +
    '<rect x="4" y="45" width="92" height="10" rx="5" fill="#dfe6ee"' + S + '/>' +
    '<ellipse cx="18" cy="45" rx="4" ry="2.5" fill="#3d3a35"/>' +
    [40, 50, 60, 70, 80].map(function (x) { return '<circle cx="' + x + '" cy="50" r="3.4" fill="#b8c2ce" stroke="#3d3a35" stroke-width="2"/>'; }).join('') +
    '<path d="M34 50h52" stroke="#9aa6b4" stroke-width="1.5"/></g>');
  ART.guitar = svg(
    '<g transform="rotate(-35 50 50)">' +
    '<rect x="45" y="4" width="10" height="44" rx="2" fill="#8a6f58"' + S + '/>' +
    '<path d="M50 44c-14 0-18 8-14 16-8 4-8 20 4 26 6 3 14 3 20 0 12-6 12-22 4-26 4-8 0-16-14-16z" fill="#e0a24f"' + S + '/>' +
    '<circle cx="50" cy="62" r="6" fill="#5a4636" stroke="#3d3a35" stroke-width="2"/>' +
    '<rect x="42" y="76" width="16" height="4" rx="1.5" fill="#5a4636"/>' +
    '<path d="M48 8v70M52 8v70" stroke="#fffdf7" stroke-width="0.9"/></g>');
  ART.harp = svg(
    '<path d="M24 88 22 14c18 0 30 8 40 18 10 10 18 12 22 10L80 88z" fill="#e3c06a"' + S + '/>' +
    '<path d="M28 84 27 22c14 2 24 9 32 17 9 9 15 12 18 12l-3 33z" fill="#fffdf7" stroke="#3d3a35" stroke-width="2"/>' +
    [36, 44, 52, 60, 68].map(function (x, i) { return '<path d="M' + x + ' ' + (26 + i * 5) + 'V84" stroke="#c97a5a" stroke-width="1.6"/>'; }).join('') +
    '<rect x="18" y="84" width="66" height="8" rx="3" fill="#b5744a"' + S + '/>');
  ART.violin = svg(
    '<g transform="rotate(-25 50 50)">' +
    '<rect x="46" y="4" width="8" height="30" rx="2" fill="#5a4636"' + S + '/>' +
    '<path d="M50 30c-12 0-16 6-13 13-6 3-7 9-5 14-6 4-6 14 2 20 8 6 24 6 32 0 8-6 8-16 2-20 2-5 1-11-5-14 3-7-1-13-13-13z" fill="#c97a5a"' + S + '/>' +
    '<path d="M42 54c0-4 2-6 2-8M58 54c0-4-2-6-2-8" fill="none" stroke="#3d3a35" stroke-width="2.4" stroke-linecap="round"/>' +
    '<rect x="44" y="64" width="12" height="3" rx="1" fill="#3d3a35"/></g>' +
    '<path d="M14 90 90 30" stroke="#8a6f58" stroke-width="3" stroke-linecap="round"/><path d="M17 87 88 31" stroke="#fffdf7" stroke-width="1"/>');
  ART.koto = svg(
    '<g transform="rotate(-20 50 50)">' +
    '<rect x="4" y="38" width="92" height="24" rx="8" fill="#b9a07a"' + S + '/>' +
    [42, 46, 50, 54, 58].map(function (y) { return '<path d="M8 ' + y + 'H92" stroke="#fffdf7" stroke-width="1.2"/>'; }).join('') +
    [[26, 42], [38, 46], [50, 50], [62, 54], [74, 58]].map(function (p) { return '<path d="M' + (p[0] - 3) + ' ' + (p[1] + 3) + 'l3-6 3 6z" fill="#fffdf7" stroke="#3d3a35" stroke-width="1.6"/>'; }).join('') + '</g>');
  ART.wadaiko = svg(
    '<path d="M22 88 30 70M78 88 70 70" stroke="#6b5442" stroke-width="5" stroke-linecap="round"/>' +
    '<ellipse cx="50" cy="50" rx="32" ry="28" fill="#8a4a2e"' + S + '/>' +
    '<ellipse cx="42" cy="50" rx="18" ry="25" fill="#f3e3c3" stroke="#3d3a35" stroke-width="3"/>' +
    [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = i / 8 * Math.PI * 2; return '<circle cx="' + (42 + Math.cos(a) * 19.5).toFixed(1) + '" cy="' + (50 + Math.sin(a) * 26.5).toFixed(1) + '" r="1.8" fill="#3d3a35"/>'; }).join('') +
    '<path d="M70 10 50 40M86 16 58 44" stroke="#c99b6a" stroke-width="5" stroke-linecap="round"/>');
  ART.tambourine = svg(
    '<circle cx="50" cy="50" r="34" fill="#fffdf7" stroke="#3d3a35" stroke-width="3"/>' +
    '<circle cx="50" cy="50" r="34" fill="none" stroke="#e7a6b8" stroke-width="9"/>' +
    '<circle cx="50" cy="50" r="38.5" fill="none" stroke="#3d3a35" stroke-width="2.5"/><circle cx="50" cy="50" r="29.5" fill="none" stroke="#3d3a35" stroke-width="2.5"/>' +
    [0, 1, 2, 3, 4, 5].map(function (i) { var a = i / 6 * Math.PI * 2 + 0.3; var x = (50 + Math.cos(a) * 34).toFixed(1), y = (50 + Math.sin(a) * 34).toFixed(1); return '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="3.4" fill="#e3c06a" stroke="#3d3a35" stroke-width="2" transform="rotate(' + (i * 60 + 17 + 90) + ' ' + x + ' ' + y + ')"/>'; }).join(''));
  ART.maracas = svg(
    '<path d="M40 56 30 90" stroke="#c99b6a" stroke-width="7" stroke-linecap="round"/><path d="M62 56 72 90" stroke="#c99b6a" stroke-width="7" stroke-linecap="round"/>' +
    '<ellipse cx="38" cy="36" rx="18" ry="22" fill="#e07a6a"' + S + ' transform="rotate(-15 38 36)"/>' +
    '<ellipse cx="64" cy="36" rx="18" ry="22" fill="#86c873"' + S + ' transform="rotate(15 64 36)"/>' +
    '<path d="M28 30q10-6 18 2M54 32q8-8 18-2" fill="none" stroke="#fffdf7" stroke-width="3" stroke-linecap="round"/>');
  ART.cymbal = svg(
    '<path d="M50 54V92M38 92h24" stroke="#6b7480" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M10 46q40-22 80 0q-40 12-80 0z" fill="#e3c06a"' + S + '/>' +
    '<ellipse cx="50" cy="38" rx="7" ry="4" fill="#d9b45a" stroke="#3d3a35" stroke-width="2.5"/>' +
    '<path d="M22 45q28-10 56 0" fill="none" stroke="#fff3c9" stroke-width="2.5"/>' +
    '<path d="M76 14 60 30" stroke="#c99b6a" stroke-width="4" stroke-linecap="round"/><path d="M10 20l8 6M86 26l8-4M50 8v8" stroke="#e0a92a" stroke-width="3" stroke-linecap="round"/>');
  ART.handbell = svg(
    '<rect x="44" y="6" width="12" height="28" rx="5" fill="#5a4636"' + S + '/>' +
    '<path d="M50 32c-16 0-22 12-22 28 0 10-4 16-10 20h64c-6-4-10-10-10-20 0-16-6-28-22-28z" fill="#e0c36a"' + S + '/>' +
    '<path d="M40 46c-2 6-2 16-4 26" fill="none" stroke="#fff3c9" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="50" cy="86" r="5" fill="#8a6f58" stroke="#3d3a35" stroke-width="2.5"/>');

  // ---------- ほぞん（この iPad の 中だけ） ----------
  var STORE_KEY = 'gakki-v1';
  var VOLS = [{ t: 'ちいさい', v: 0.22 }, { t: 'ふつう', v: 0.4 }, { t: 'おおきい', v: 0.7 }];
  var rec = { vol: 1, speed: 2, kyoku: false, song: 'kirakira', beats: 4, reps: 1, dwellPlay: 0.3, pickSpeed: 3, dwellPick: 0.5, insts: [],
              eyeMode: 'rhythm', stepSec: 1, resume: false,
              fingerMode: 'free', gSong: 'kirakira', level: 'yasashii', gameTempo: 100,
              jMove: 'step', jSide: 'same', jSongL: 'kirakira', jSongR: 'kaeru', jBpm: 80 };
  (function load() {
    try {
      var d = JSON.parse(kyozaiStore.getItem(STORE_KEY) || 'null');
      if (!d) return;
      if (d.vol === 0 || d.vol === 1 || d.vol === 2) rec.vol = d.vol;
      if (isFinite(d.speed)) rec.speed = clamp(Math.round(d.speed * 2) / 2, 1.5, 8);
      rec.kyoku = !!d.kyoku;
      if (Oto.SONGS.some(function (s) { return s.id === d.song; })) rec.song = d.song;
      if (d.beats === 2 || d.beats === 4) rec.beats = d.beats;
      if ([0, 1, 2, 3].indexOf(d.reps) >= 0) rec.reps = d.reps;
      if (isFinite(d.dwellPlay)) rec.dwellPlay = clamp(Number(d.dwellPlay), 0.1, 1);
      if (isFinite(d.pickSpeed)) rec.pickSpeed = clamp(Number(d.pickSpeed), 1, 10);
      if (isFinite(d.dwellPick)) rec.dwellPick = clamp(Number(d.dwellPick), 0.2, 2);
      if (Array.isArray(d.insts)) rec.insts = d.insts.filter(inst).slice(0, 2);
      if (d.eyeMode === 'jiyu' || d.eyeMode === 'rhythm') rec.eyeMode = d.eyeMode;
      if ([0.5, 1, 2].indexOf(d.stepSec) >= 0) rec.stepSec = d.stepSec;
      rec.resume = !!d.resume;
      if (d.fingerMode === 'free' || d.fingerMode === 'game') rec.fingerMode = d.fingerMode;
      if (Oto.SONGS.some(function (x) { return x.id === d.gSong; })) rec.gSong = d.gSong;
      if (d.level === 'renshu' || d.level === 'yasashii' || d.level === 'futsuu') rec.level = d.level;
      if (d.jMove === 'step' || d.jMove === 'song') rec.jMove = d.jMove;
      if (['accomp', 'diff', 'same'].indexOf(d.jSide) >= 0) rec.jSide = d.jSide;
      if (Oto.SONGS.some(function (x) { return x.id === d.jSongL; })) rec.jSongL = d.jSongL;
      if (Oto.SONGS.some(function (x) { return x.id === d.jSongR; })) rec.jSongR = d.jSongR;
      if ([60, 80, 100].indexOf(d.jBpm) >= 0) rec.jBpm = d.jBpm;
      if (isFinite(d.gameTempo)) rec.gameTempo = clamp(Math.round(d.gameTempo / 10) * 10, 50, 150);
    } catch (e) {}
  })();
  function save() { try { kyozaiStore.setItem(STORE_KEY, JSON.stringify(rec)); } catch (e) {} }

  // ---------- 音量 ----------
  function renderVol() {
    var v = VOLS[rec.vol];
    $('volText').textContent = 'おと：' + v.t;
    $('volBtn').setAttribute('data-level', String(rec.vol));
    Oto.setVolume(v.v);
  }
  $('volBtn').addEventListener('click', function () {
    Oto.unlock();
    rec.vol = (rec.vol + 1) % VOLS.length;
    save();
    renderVol();
    Oto.play('triangle', 0, null, 0.6);   // どのくらいの 大きさか きいて わかるように
  });

  // iPad は、さいしょに さわった ときに 音の じゅんびを する
  document.addEventListener('pointerdown', function () { Oto.unlock(); }, true);

  // ---------- ダイアログ・おしらせ ----------
  var overlays = [];
  function openOverlay(el) {
    el.hidden = false;
    if (overlays.indexOf(el) < 0) overlays.push(el);
    var b = el.querySelector('.btn-main, button');
    if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeOverlay(el) {
    el.hidden = true;
    overlays = overlays.filter(function (x) { return x !== el; });
  }
  function anyOverlay() { return overlays.length > 0 || !!document.querySelector('.ss-wrap, .ss-cal'); }

  var askYesFn = null;
  function ask(o) {
    $('askTitle').textContent = o.title;
    $('askSub').textContent = o.sub || '';
    $('askSub').hidden = !o.sub;
    $('askYes').textContent = o.yes;
    $('askNo').textContent = o.no;
    askYesFn = o.onYes;
    openOverlay($('askEl'));
    try { $('askNo').focus({ preventScroll: true }); } catch (e) {}
  }
  $('askNo').addEventListener('click', function () { closeOverlay($('askEl')); askYesFn = null; });
  $('askYes').addEventListener('click', function () {
    closeOverlay($('askEl'));
    var f = askYesFn; askYesFn = null;
    if (f) f();
  });

  var toastTimer = 0;
  function toast(text) {
    var t = $('toast');
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  // ---------- がめんの きりかえ ----------
  var mode = 'start';
  var how = 'finger';
  var sel = rec.insts.slice();
  var screens = { start: $('startEl'), pick: $('pickEl'), prep: $('prepEl'), play: $('playEl'), otprep: $('otPrepEl') };
  var TITLES = { start: 'がっき', pick: 'がっきを えらぶ', prep: 'じゅんび', play: 'えんそう', otprep: 'ワンタッチ えんそう' };
  function show(m) {
    mode = m;
    Object.keys(screens).forEach(function (k) { screens[k].hidden = k !== m; });
    $('title').textContent = TITLES[m];
    $('backBtn').hidden = m === 'start';
    document.body.setAttribute('data-mode', m);
  }

  // ---------- めで（カメラ） ----------
  var eye = window.Shisen ? Shisen.create({}) : null;
  var calibrated = false;
  // なぜ つかうかを せつめい → きょか → めの じゅんび
  function useCam(next, onCancel, forceCalib) {
    if (!eye) { toast('この ブラウザでは めで は つかえません'); if (onCancel) onCancel(); return; }
    eye.setSource(Shisen.loadSettings().source);
    Shisen.explain({
      eye: eye,
      purpose: 'がっきを ならす',
      onOk: function () {
        if (!forceCalib && calibrated && eye.canJudge()) { next(); return; }
        Shisen.calibrate(eye, {
          onDone: function () { calibrated = true; next(); },
          onCancel: function () { if (onCancel) onCancel(); }
        });
      },
      onCancel: function () { if (onCancel) onCancel(); }
    });
  }
  function stopCam() { if (eye && eye.isRunning()) eye.stop(); }
  function camMsg(el) {
    var st = eye && eye.isRunning() ? eye.getStatus() : 'loading';
    var msg = st === 'ok' ? '' : st === 'dark' ? 'へやを あかるくしてね' : st === 'noface' ? 'かおが みえないよ' : 'じゅんびしています…';
    if (el.textContent !== msg) el.textContent = msg;
    el.hidden = !msg;
    return st === 'ok';
  }
  function setPreview(box, on) {
    var p = !!(on && eye && Shisen.loadSettings().preview);
    box.hidden = !p;
    if (eye) eye.showPreview(p ? box : null);
  }
  function setRing(el, a) {
    a = clamp(a, 0, 1);
    el.style.strokeDashoffset = String(1 - a);
    el.style.opacity = a > 0.001 ? '1' : '0';   // 0 のときに 丸い はしが 点に 見えないように
  }

  // ---------- はじめ ----------
  each('.how', function (b) {
    b.addEventListener('click', function () {
      Oto.unlock();
      if (b.getAttribute('data-how') === 'onetouch') {
        // ワンタッチ えんそう（onetouch.js）
        stopCam();
        show('otprep');
        OneTouch.render();
        return;
      }
      how = b.getAttribute('data-how');
      if (how === 'eye') {
        useCam(function () { openPick(); }, function () { stopCam(); toast('ゆびで えんそう する ことも できるよ'); });
      } else {
        stopCam();
        openPick();
      }
    });
  });

  // ---------- がっきを えらぶ ----------
  // 「けんばん」「ふく」「げん」「たたく」の タブに わける。
  // めで：まず タブが じゅんばんに ひかり（みぎ＝その タブへ）、つぎに その タブの がっきと「もどる」が ひかる（みぎ＝えらぶ／もどる）。ひだり＝けってい
  var pickTab = (inst(sel[0]) || INSTS[0]).group;
  var tiles = [], tabBtns = [];
  (function buildTabs() {
    var box = $('pickTabs');
    GROUPS.forEach(function (g) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pick-tab';
      b.setAttribute('role', 'tab');
      b.textContent = g[1];
      b.addEventListener('click', function () { pickTab = g[0]; if (P.on) { P.stage = 'inst'; P.lit = -1; P.litT0 = performance.now() - rec.pickSpeed * 1000 + 600; } renderPick(); });
      box.appendChild(b);
      tabBtns.push(b);
    });
  })();
  function groupInsts(g) { return INSTS.filter(function (it) { return it.group === g; }); }
  // いま 見せる タブの がっき（めで の ときは さいごに「もどる」）
  function renderTiles() {
    var box = $('insts');
    box.innerHTML = '';
    tiles = [];
    var list = groupInsts(pickTab);
    var withBack = P.on && P.stage === 'inst';
    var n = list.length + (withBack ? 1 : 0);
    var cols = n <= 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 5;
    if (window.matchMedia && matchMedia('(max-aspect-ratio: 1/1)').matches) cols = Math.min(cols, n <= 6 ? 2 : 3);
    box.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    box.style.gridTemplateRows = 'repeat(' + Math.ceil(n / cols) + ', 1fr)';
    list.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'inst';
      b.style.setProperty('--accent', it.color);
      b.innerHTML = '<span class="inst-art">' + ART[it.id] + '</span><span class="inst-name">' + it.name + '</span><b class="inst-badge" aria-hidden="true"></b>';
      b.addEventListener('click', function () { toggleInst(it.id); });
      b.dataset.id = it.id;
      box.appendChild(b);
      tiles.push(b);
    });
    if (withBack) {
      var bk = document.createElement('button');
      bk.type = 'button';
      bk.className = 'inst inst-back';
      bk.innerHTML = '<span class="inst-art"><svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M30 10 16 24l14 14"/></svg></span><span class="inst-name">もどる</span>';
      bk.addEventListener('click', function () { pickBackToTabs(performance.now()); });
      box.appendChild(bk);
      tiles.push(bk);
    }
  }
  function renderPick() {
    tabBtns.forEach(function (b, i) {
      b.setAttribute('aria-selected', String(GROUPS[i][0] === pickTab));
      var cnt = sel.filter(function (id) { return inst(id).group === GROUPS[i][0]; }).length;
      b.classList.toggle('has-sel', cnt > 0);
    });
    renderTiles();
    tiles.forEach(function (b) {
      if (!b.dataset.id) return;
      var k = sel.indexOf(b.dataset.id);
      b.classList.toggle('is-sel', k >= 0);
      b.setAttribute('aria-pressed', String(k >= 0));
      b.querySelector('.inst-badge').textContent = k >= 0 ? String(k + 1) : '';
    });
    $('pickOk').disabled = sel.length === 0;
    var names = sel.map(function (id) { return inst(id).name; }).join('・');
    $('pickHint').textContent = sel.length === 0 ? 'がっきを 1つか 2つ えらんでね'
      : 'えらんだ がっき：' + names + (how === 'eye' ? '（きめたら ひだりを みてね）' : '');
    if (P.on) markPickLit();
  }
  function toggleInst(id) {
    var k = sel.indexOf(id);
    if (k >= 0) sel.splice(k, 1);
    else if (sel.length >= 2) { toast('2つ まで だよ。やめる がっきを もういちど えらんでね'); return; }
    else { sel.push(id); Oto.play(id, 0); }
    rec.insts = sel.slice();
    save();
    renderPick();
  }
  $('pickOk').addEventListener('click', function () { if (sel.length) openPrep(); });

  var P = { on: false, stage: 'tab', lit: -1, litT0: 0, held: null, heldT: 0, fired: false, last: 0, raf: 0 };
  function openPick() {
    // めで：カメラが とまっていたら、もういちど つかう
    if (how === 'eye' && !(eye && eye.isRunning())) {
      useCam(openPickNow, function () { stopCam(); show('start'); });
      return;
    }
    openPickNow();
  }
  function openPickNow() {
    show('pick');
    var on = how === 'eye';
    $('pickSideL').hidden = !on;
    $('pickSideR').hidden = !on;
    $('pickEl').classList.toggle('is-eye', on);
    setPreview($('pickPrev'), on);
    stopPickEye();
    if (on) {
      P.on = true;
      P.stage = 'tab';
      P.lit = -1;
      P.litT0 = performance.now() - rec.pickSpeed * 1000 + 600;   // すこし まってから ひかりはじめる
      P.held = null; P.heldT = 0; P.fired = false;
      P.last = performance.now();
      P.raf = requestAnimationFrame(pickTick);
    } else {
      $('pickCamMsg').hidden = true;
    }
    renderPick();
  }
  function stopPickEye() {
    cancelAnimationFrame(P.raf);
    P.on = false;
    P.lit = -1;
    tiles.forEach(function (b) { b.classList.remove('is-lit'); });
    tabBtns.forEach(function (b) { b.classList.remove('is-lit'); });
    setRing($('pickRingL'), 0);
    setRing($('pickRingR'), 0);
  }
  function markPickLit() {
    tabBtns.forEach(function (b, k) { b.classList.toggle('is-lit', P.stage === 'tab' && k === P.lit); });
    tiles.forEach(function (b, k) { b.classList.toggle('is-lit', P.stage === 'inst' && k === P.lit); });
    $('pickSideR').querySelector('.side-say').textContent = P.stage === 'tab' ? 'ひかっている なかまを みる' : 'ひかっている がっきを えらぶ';
  }
  function setPickLit(i, now) {
    P.lit = i;
    P.litT0 = now;
    if (P.stage === 'tab') {
      pickTab = GROUPS[i][0];   // ひかった なかまの がっきを 見せる
      renderPick();
    } else {
      markPickLit();
      var b = tiles[i];
      if (b && b.dataset.id) Oto.play(b.dataset.id, 0, null, 0.45);   // どの がっきか 音でも わかるように
    }
  }
  function pickBackToTabs(now) {
    P.stage = 'tab';
    P.lit = GROUPS.map(function (g) { return g[0]; }).indexOf(pickTab);
    P.litT0 = now;
    renderPick();
  }
  function pickTick(now) {
    P.raf = requestAnimationFrame(pickTick);
    var dt = Math.min(0.1, (now - P.last) / 1000);
    P.last = now;
    if (!P.on || mode !== 'pick') return;
    var paused = anyOverlay();
    var ok = camMsg($('pickCamMsg'));
    var d = paused || !ok ? null : eye.getDir();
    if (d === 'left' || d === 'right') {
      if (d !== P.held) { P.held = d; P.heldT = 0; P.fired = false; }
      if (!P.fired) {
        P.heldT += dt;
        if (P.heldT >= rec.dwellPick) { P.fired = true; pickAct(d, now); }
      }
    } else {
      P.held = null; P.heldT = 0; P.fired = false;
    }
    setRing($('pickRingL'), P.held === 'left' && !P.fired ? P.heldT / rec.dwellPick : 0);
    setRing($('pickRingR'), P.held === 'right' && !P.fired ? P.heldT / rec.dwellPick : 0);
    $('pickSideL').classList.toggle('is-look', P.held === 'left');
    $('pickSideR').classList.toggle('is-look', P.held === 'right');
    // 見ている 間・とまっている 間は、つぎへ すすめない
    if (paused || !ok || (P.held && !P.fired)) P.litT0 += dt * 1000;
    var count = P.stage === 'tab' ? GROUPS.length : tiles.length;
    if (now - P.litT0 >= rec.pickSpeed * 1000) setPickLit((P.lit + 1) % count, now);
  }
  function pickAct(d, now) {
    if (d === 'left') {
      if (sel.length) { openPrep(); return; }
      toast('さきに みぎを みて、がっきを えらんでね');
      return;
    }
    if (P.lit < 0) return;
    if (P.stage === 'tab') {
      // その なかまへ：がっきが じゅんばんに ひかる
      pickTab = GROUPS[P.lit][0];
      P.stage = 'inst';
      P.lit = -1;
      P.litT0 = now - rec.pickSpeed * 1000 + 500;
      renderPick();
      return;
    }
    var b = tiles[P.lit];
    if (!b) return;
    if (!b.dataset.id) { pickBackToTabs(now); return; }
    toggleInst(b.dataset.id);
    P.litT0 = now;   // えらんだ がっきは もう すこし ひからせておく
  }

  // ---------- じゅんび（せんせいが えらぶ） ----------
  var MIN_BPM = 45, MAX_BPM = 132;
  function bpmOf(beats) { return 60 * beats / rec.speed; }
  function beatsOk(beats) { var b = bpmOf(beats); return b >= MIN_BPM - 0.01 && b <= MAX_BPM + 0.01; }
  function kyokuOk() { return beatsOk(2) || beatsOk(4); }
  function fmtSec(s) { return String(s).replace(/\.0$/, ''); }
  function songOf(id) { for (var i = 0; i < Oto.SONGS.length; i++) if (Oto.SONGS[i].id === id) return Oto.SONGS[i]; return Oto.SONGS[0]; }

  // 曲を えらぶ ところ（songpick.js：なかまの タブと ★）
  var picks = {
    game: SongPick.mount($('gSongOpts'), { get: function () { return rec.gSong; }, set: function (id) { rec.gSong = id; save(); renderPrep(); } }),
    kyoku: SongPick.mount($('songOpts'), { get: function () { return rec.song; }, set: function (id) { rec.song = id; save(); renderPrep(); } }),
    jL: SongPick.mount($('jSongLOpts'), { get: function () { return rec.jSongL; }, set: function (id) { rec.jSongL = id; save(); renderPrep(); } }),
    jR: SongPick.mount($('jSongROpts'), { get: function () { return rec.jSongR; }, set: function (id) { rec.jSongR = id; save(); renderPrep(); } })
  };
  function isGame() { return how === 'finger' && rec.fingerMode === 'game'; }


  function openPrep() {
    stopPickEye();
    if (eye) eye.showPreview(null);
    show('prep');
    renderPrep();
  }
  function renderPrep() {
    $('prepInsts').innerHTML = sel.map(function (id) {
      var it = inst(id);
      return '<span class="prep-inst" style="--accent:' + it.color + '">' + ART[id] + it.name + '</span>';
    }).join('<span class="prep-and">と</span>') + '<span class="prep-how">（' + (how === 'eye' ? 'めで' : 'ゆびで') + '）</span>';

    if (rec.kyoku && !kyokuOk()) rec.kyoku = false;
    if (rec.kyoku && !beatsOk(rec.beats)) rec.beats = beatsOk(4) ? 4 : 2;

    var std = [2, 3, 4].indexOf(rec.speed) >= 0;
    var rhythm = how === 'eye' && rec.eyeMode === 'rhythm';
    $('eyeModeSec').hidden = how !== 'eye';
    each('[data-eye-mode]', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-eye-mode') === rec.eyeMode)); });
    var jiyuOn = how === 'eye' && rec.eyeMode === 'jiyu';
    $('jMoveSec').hidden = !jiyuOn;
    each('[data-jmove]', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-jmove') === rec.jMove)); });
    $('jSongBox').hidden = !(jiyuOn && rec.jMove === 'song');
    each('[data-jside]', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-jside') === rec.jSide)); });
    $('jSongLHead').textContent = rec.jSide === 'diff' ? 'ひだりの きょく' : 'きょく';
    $('jSongRSec').hidden = rec.jSide !== 'diff';
    picks.jL.refresh();
    picks.jR.refresh();
    each('[data-jbpm]', function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-jbpm')) === rec.jBpm)); });
    $('stepSec').hidden = !(jiyuOn && rec.jMove === 'step');
    each('[data-step]', function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-step')) === rec.stepSec)); });
    var game = isGame();
    $('fingerModeSec').hidden = how !== 'finger';
    each('[data-finger-mode]', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-finger-mode') === rec.fingerMode)); });
    $('gameBox').hidden = !game;
    $('gameInstNote').hidden = !(game && sel.length > 1);
    if (sel.length) $('gameInstNote').textContent = 'おとゲームは さいしょに えらんだ「' + inst(sel[0]).name + '」で あそぶよ';
    picks.game.refresh();
    each('[data-level]', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-level') === rec.level)); });
    $('kyokuSec').hidden = game;
    $('speedSec').hidden = game || !(rhythm || rec.kyoku);
    $('speedNote').textContent = rhythm ? '' : '（めで「リズム」で えんそう する 子の iPad と おなじに してね）';
    each('[data-speed]', function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-speed')) === rec.speed)); });
    var cu = $('speedCustom');
    cu.hidden = std;
    cu.innerHTML = 'せってい<small>' + fmtSec(rec.speed) + 'びょうに 1かい</small>';

    each('[data-kyoku]', function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-kyoku') === '1') === rec.kyoku)); });
    $('kyokuBox').hidden = game || !rec.kyoku;
    var kn = '';
    if (!kyokuOk()) kn = 'いまの はやさ（' + fmtSec(rec.speed) + 'びょうに 1かい）では、きょくを ながせません。2〜5びょうに してね。';
    else if (rec.kyoku) kn = 'きょくは せんせいの iPad 1だいだけで ながしてね。こどもの iPad は「きょく なし」で、おなじ はやさに してね。';
    $('kyokuNote').textContent = kn;
    $('kyokuNote').hidden = !kn;
    $('kyokuBtnOn').disabled = !kyokuOk();

    picks.kyoku.refresh();
    each('[data-beats]', function (b) {
      var n = Number(b.getAttribute('data-beats'));
      b.disabled = !beatsOk(n);
      b.setAttribute('aria-pressed', String(n === rec.beats));
    });
    each('[data-reps]', function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-reps')) === rec.reps)); });
    var bpm = Math.round(bpmOf(rec.beats));
    $('tempoNote').textContent = 'きょくの はやさ：1ぷんに ' + bpm + 'はく（' + (bpm < 66 ? 'ゆっくり' : bpm <= 96 ? 'ふつう' : 'はやめ') + '）。' +
      fmtSec(rec.speed) + 'びょうに 1かい、' + rec.beats + 'はくめごとに ひかります';
  }
  each('[data-speed]', function (b) {
    b.addEventListener('click', function () { rec.speed = Number(b.getAttribute('data-speed')); save(); renderPrep(); });
  });
  $('speedCustom').addEventListener('click', function () { openSettings(); });
  each('[data-kyoku]', function (b) {
    b.addEventListener('click', function () { rec.kyoku = b.getAttribute('data-kyoku') === '1'; save(); renderPrep(); });
  });
  each('[data-beats]', function (b) {
    b.addEventListener('click', function () { rec.beats = Number(b.getAttribute('data-beats')); save(); renderPrep(); });
  });
  each('[data-finger-mode]', function (b) {
    b.addEventListener('click', function () { rec.fingerMode = b.getAttribute('data-finger-mode'); save(); renderPrep(); });
  });
  each('[data-level]', function (b) {
    b.addEventListener('click', function () { rec.level = b.getAttribute('data-level'); save(); renderPrep(); });
  });
  each('[data-eye-mode]', function (b) {
    b.addEventListener('click', function () { rec.eyeMode = b.getAttribute('data-eye-mode'); save(); renderPrep(); });
  });
  each('[data-jmove]', function (b) {
    b.addEventListener('click', function () { rec.jMove = b.getAttribute('data-jmove'); save(); renderPrep(); });
  });
  each('[data-jside]', function (b) {
    b.addEventListener('click', function () { rec.jSide = b.getAttribute('data-jside'); save(); renderPrep(); });
  });
  each('[data-jbpm]', function (b) {
    b.addEventListener('click', function () { rec.jBpm = Number(b.getAttribute('data-jbpm')); save(); renderPrep(); });
  });
  each('[data-step]', function (b) {
    b.addEventListener('click', function () { rec.stepSec = Number(b.getAttribute('data-step')); save(); renderPrep(); });
  });
  each('[data-reps]', function (b) {
    b.addEventListener('click', function () { rec.reps = Number(b.getAttribute('data-reps')); save(); renderPrep(); });
  });
  $('prepGo').addEventListener('click', function () {
    Oto.unlock();
    if (how === 'eye' && !(eye && eye.isRunning())) {
      useCam(openPlay, function () { stopCam(); });
      return;
    }
    openPlay();
  });

  // ---------- えんそう ----------
  // state：free（ゆびで・きょく なし）/ ready / count / run / end
  var G = { state: 'free', timed: false, jiyu: false, j: { held: null, heldT: 0, fired: false, stepT: 0, pos: { left: -1, right: -1 } }, cStart: 0, t0: 0, ms: 2000, total: Infinity, lastCount: 0, k: -1, lit: null,
            held: null, heldT: 0, fired: false, song: null, raf: 0, last: 0, halves: null, sides: null };

  function hitFx(el, color) {
    el.classList.remove('is-hit');
    void el.offsetWidth;
    el.classList.add('is-hit');
    var n = document.createElement('span');
    n.className = 'fx-note';
    n.textContent = Math.random() < 0.5 ? '♪' : '♫';
    n.style.left = (30 + Math.random() * 40) + '%';
    if (color) n.style.color = color;
    el.appendChild(n);
    setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 1100);
  }
  function bindHit(el, id, sound, color) {
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      Oto.unlock();
      Oto.play(id, sound);
      hitFx(el, color);
    });
    el.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); Oto.play(id, sound); hitFx(el, color); }
    });
  }

  function buildFinger(stage) {
    sel.forEach(function (id) {
      var it = inst(id);
      var p = document.createElement('section');
      p.className = 'panel panel-' + id;
      p.style.setProperty('--accent', it.color);
      p.innerHTML = '<h2 class="panel-name">' + it.name + '</h2>';
      if (it.keys) {
        var keys = document.createElement('div');
        keys.className = 'keys keys-' + (it.look === 'bars' ? 'mokkin' : 'piano') + ' keys-' + id;
        Oto.NOTE_NAMES.forEach(function (nm, i) {
          var k = document.createElement('button');
          k.type = 'button';
          k.className = 'key';
          k.style.setProperty('--c', KEY_COLORS[i]);
          k.style.setProperty('--cp', pastel(KEY_COLORS[i]));
          k.style.setProperty('--i', String(i));
          k.setAttribute('aria-label', it.name + ' ' + nm);
          k.innerHTML = '<span class="key-name">' + nm + '</span>';
          bindHit(k, id, i, KEY_COLORS[i]);
          keys.appendChild(k);
        });
        p.appendChild(keys);
      } else {
        var main = document.createElement('button');
        main.type = 'button';
        main.className = 'hit-main';
        main.innerHTML = '<span class="hit-art">' + ART[id] + '</span><span class="hit-say">' + it.sounds[0] + '</span>';
        main.setAttribute('aria-label', it.name + ' ' + it.sounds[0]);
        bindHit(main, id, 0);
        var sub = document.createElement('button');
        sub.type = 'button';
        sub.className = 'hit-sub';
        sub.textContent = it.sounds[1];
        sub.setAttribute('aria-label', it.name + ' ' + it.sounds[1]);
        bindHit(sub, id, 1);
        p.appendChild(main);
        p.appendChild(sub);
      }
      stage.appendChild(p);
    });
  }

  // めで じゆう：左は 1つめ、右は 2つめの がっき（1つの ときは 左右とも おなじ がっき）
  function buildJiyu(stage) {
    var a = inst(sel[0]), b = sel[1] ? inst(sel[1]) : a;
    G.sides = { left: { it: a }, right: { it: b } };
    G.halves = {};
    [['left', a, 'ひだり'], ['right', b, 'みぎ']].forEach(function (x) {
      var side = x[0], it = x[1];
      var h = document.createElement('button');
      h.type = 'button';
      h.className = 'half half-' + side;
      h.style.setProperty('--accent', it.color);
      h.setAttribute('aria-label', x[2] + '：' + it.name);
      var chordSide = isSongMove() && rec.jSide === 'accomp' && side === 'right';
      var extra = '';
      if (chordSide) {
        extra = '';
      } else if (it.keys) {
        extra = '<span class="half-keys" aria-hidden="true">' + KEY_COLORS.map(function (c, i) {
          return '<i style="--c:' + c + '" data-k="' + i + '"></i>';
        }).join('') + '</span>';
      } else if (it.jiyu === 'rate' && !isSongMove()) {
        extra = '<span class="half-meter" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
      }
      h.innerHTML = '<span class="half-tag">' + x[2] + '</span>' +
        '<span class="half-ring">' +
          '<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" class="ring-bg"/><circle cx="50" cy="50" r="46" class="ring-fg" pathLength="1"/></svg>' +
          '<span class="half-art">' + ART[it.id] + '</span></span>' +
        '<span class="half-name">' + (chordSide ? 'わおん（ばんそう）' : it.name) + '</span>' +
        '<span class="half-say" aria-live="polite"></span>' + extra;
      // 先生が 指で タップしたときも、つぎの 音を 鳴らす
      h.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        Oto.unlock();
        if (isSongMove()) jsTap(side);
        else jiyuSound(side, G.j.pos[side] + 1);
      });
      stage.appendChild(h);
      G.halves[side] = h;
    });
    jiyuReset();
  }
  function jiyuShow(side, st) {
    var h = G.halves[side];
    var say = h.querySelector('.half-say');
    say.textContent = st.label;
    say.classList.toggle('is-small', st.size === 'small');
    say.classList.toggle('is-big', st.size === 'big');
    if (st.color) h.style.setProperty('--say', st.color); else h.style.removeProperty('--say');
    Array.prototype.forEach.call(h.querySelectorAll('.half-keys i'), function (k) { k.classList.toggle('is-on', st.key != null && Number(k.getAttribute('data-k')) === st.key); });
    Array.prototype.forEach.call(h.querySelectorAll('.half-meter i'), function (m, i) { m.classList.toggle('is-on', st.level != null && i < st.level); });
  }
  function jiyuReset() {
    G.j = { held: null, heldT: 0, fired: false, stepT: 0, away: 0, pos: { left: -1, right: -1 } };
    if (!G.halves || !G.jiyu) return;
    if (isSongMove()) { jsReset(); return; }
    ['left', 'right'].forEach(function (side) {
      var st = jiyuStep(G.sides[side].it, 0);
      jiyuShow(side, st);
      Array.prototype.forEach.call(G.halves[side].querySelectorAll('.half-keys i, .half-meter i'), function (k) { k.classList.remove('is-on'); });
    });
  }
  // i 番目の 音を 鳴らして、画面に 大きく 出す
  function jiyuSound(side, i) {
    if (i < 0) i = 0;
    G.j.pos[side] = i;
    var it = G.sides[side].it, st = jiyuStep(it, i);
    Oto.play(it.id, st.sound, null, st.scale, st.rate);
    jiyuShow(side, st);
    hitFx(G.halves[side], st.color);
  }
  function jiyuEnd(side) {
    var h = G.halves[side];
    h.classList.remove('is-lit');
    setRing(h.querySelector('.ring-fg'), 0);
  }
  // 左か 右を 見た 瞬間（見つめ時間の あと）に 1つめの 音。見つづけると 一定の 間かくで つぎの 音へ
  function jiyuTick(d, dt) {
    var J = G.j;
    if (d === 'left' || d === 'right') {
      if (d !== J.held) {
        if (J.held) jiyuEnd(J.held);
        J.held = d; J.heldT = 0; J.fired = false; J.stepT = 0;
      }
      var h = G.halves[d], ring = h.querySelector('.ring-fg');
      if (!J.fired) {
        J.heldT += dt;
        setRing(ring, J.heldT / rec.dwellPlay);
        if (J.heldT >= rec.dwellPlay) {
          J.fired = true;
          J.stepT = 0;
          h.classList.add('is-lit');
          // まんなかを 見てから もどったときは はじめの 音から（せっていで「つづきから」も）
          jiyuSound(d, rec.resume && J.pos[d] >= 0 ? J.pos[d] + 1 : 0);
        }
      } else {
        J.stepT += dt;
        if (J.stepT >= rec.stepSec) {
          J.stepT -= rec.stepSec;
          jiyuSound(d, J.pos[d] + 1);
        }
        setRing(ring, J.stepT / rec.stepSec);
      }
    } else if (J.held) {
      jiyuEnd(J.held);
      J.held = null; J.heldT = 0; J.fired = false; J.stepT = 0;
    }
  }

  // ---------- めで じゆう「きょくを ひく」 ----------
  // 見つづけている 間、曲の メロディが 正しい リズムで すすむ。目を はなすと その音で 止まり、また 見ると つづきから。
  // 左右の つかいかた：accomp（左＝メロディ・右＝いまの メロディに あう 和音）/ diff（左右で べつの 曲）/ same（左右とも おなじ 曲）
  var JS_GRACE = 0.25;   // カメラの はんていが 一瞬 ゆれても 止めない（びょう）
  var CHORD_NAMES = { 'ド': 'ド・ミ・ソ', 'ファ': 'ファ・ラ・ド', 'ソ': 'ソ・シ・レ' };
  function isSongMove() { return G.jiyu && rec.jMove === 'song'; }
  function jsSongOf(side) { return songOf(rec.jSide === 'diff' && side === 'right' ? rec.jSongR : rec.jSongL); }
  function jsTrack(song) { return { song: song, beat: 0, idx: 0, cur: null, done: false }; }
  function jsReset() {
    jsStop();
    var L = jsTrack(jsSongOf('left'));
    G.js = { tracks: { left: L, right: rec.jSide === 'diff' ? jsTrack(jsSongOf('right')) : L }, play: null, chord: null };
    ['left', 'right'].forEach(function (side) {
      var accompR = rec.jSide === 'accomp' && side === 'right';
      jiyuShow(side, { label: accompR ? 'わおん' : '♪', size: 'small' });
      // けんばんの ならびを、その 曲で つかう 高さに あわせる（ドから 上の ドは いつも 出す）
      var strip = G.halves[side].querySelector('.half-keys');
      if (strip) {
        var sg = G.js.tracks[side].song, lo = Math.min(0, sg.lo), hi = Math.max(7, sg.hi), html = '';
        for (var k = lo; k <= hi; k++) html += '<i style="--c:' + KEY_COLORS[((k % 7) + 7) % 7] + '" data-k="' + k + '"' + (k < 0 ? ' class="is-low"' : k > 7 ? ' class="is-high"' : '') + '></i>';
        strip.innerHTML = html;
      }
      G.halves[side].querySelector('.half-name').textContent = accompR ? 'わおん（ばんそう）' : G.sides[side].it.name + '・' + G.js.tracks[side].song.name;
    });
  }
  function jsRoot(tr) { return Oto.rootAt(tr.song, tr.beat); }
  // 1つの 音を 鳴らす（のばす 音は release で 消す）
  function jsSound(side, n) {
    var it = G.sides[side].it, parts = [], st;
    if (it.keys) {
      parts.push(Oto.hold(it.id, Oto.noteFreq(it.id, n.step), null, it.id === 'mokkin' ? 0.45 : 0.42));
      st = { label: Oto.stepName(n.step), color: KEY_COLORS[((n.step % 7) + 7) % 7], key: n.step };
    } else {
      // 音の 高さが ない がっき：曲の リズムで 鳴らし、メロディも やさしく 小さく
      var snd = it.twoLane ? ((n.beat % 1 === 0 && Math.floor(n.beat) % 2 === 0) ? 0 : 1) : 0;
      Oto.play(it.id, snd);
      parts.push(Oto.hold('soft', n.freq, null, 0.12));
      st = { label: it.sounds[snd] };
    }
    jiyuShow(side, st);
    hitFx(G.halves[side], st.color);
    return { release: function () { parts.forEach(function (p) { p.release(); }); } };
  }
  function jsStart(side) {
    var js = G.js;
    if (rec.jSide === 'accomp' && side === 'right') {
      // 右：いまの メロディに あう 和音を、見ている あいだ のばして 鳴らす
      var root = jsRoot(js.tracks.left);
      js.chord = Oto.holdChord(root, null, 2.6);
      jiyuShow('right', { label: CHORD_NAMES[root] || root, color: '#e0a92a', size: 'small' });
      hitFx(G.halves.right, '#e0a92a');
      return;
    }
    var tr = js.tracks[side];
    if (tr.done) { tr.beat = 0; tr.idx = 0; tr.done = false; tr.cur = null; }   // さいごまで いったら、さいしょから
    if (tr.cur && !tr.cur.released) {
      // とちゅうで 止まった 音：半分も 鳴っていなければ その音から、あとは つぎの 音から
      var n = tr.cur.n, frac = (tr.beat - n.beat) / n.len;
      if (frac < 0.5) { tr.idx = tr.cur.i; tr.beat = n.beat; } else { tr.beat = n.beat + n.len; }
    }
    tr.cur = null;
    js.play = { side: side, tr: tr };
  }
  function jsStop() {
    var js = G.js;
    if (!js) return;
    if (js.play) {
      var cur = js.play.tr.cur;
      if (cur && !cur.released) cur.hold.release();   // その音で 止まる（released は つけない＝とちゅう）
      js.play = null;
    }
    if (js.chord) { js.chord.release(); js.chord = null; }
  }
  function jsAdvance(dt) {
    var js = G.js, p = js.play;
    if (!p) return;
    var tr = p.tr, notes = tr.song.notes;
    tr.beat += dt * rec.jBpm / 60;
    if (tr.cur && !tr.cur.released && tr.beat >= tr.cur.n.beat + tr.cur.n.len * 0.92) { tr.cur.hold.release(); tr.cur.released = true; }
    while (tr.idx < notes.length && tr.beat >= notes[tr.idx].beat) {
      if (tr.cur && !tr.cur.released) tr.cur.hold.release();
      var n = notes[tr.idx];
      tr.cur = { i: tr.idx, n: n, hold: jsSound(p.side, n), released: false };
      tr.idx++;
    }
    var last = notes[notes.length - 1];
    if (tr.idx >= notes.length && tr.beat >= last.beat + last.len) {
      // さいごまで ひけた
      if (tr.cur && !tr.cur.released) tr.cur.hold.release();
      tr.cur = null;
      tr.done = true;
      js.play = null;
      jiyuShow(p.side, { label: 'できた！', color: '#e0a92a', size: 'small' });
      Oto.applause();
      setTimeout(function () { speak('さいごまで ひけたね'); }, 900);
    }
  }
  function jsTick(d, dt) {
    var J = G.j;
    // 一瞬 ほかを 見ても（カメラの ゆれ）、すぐ もどれば 止めない
    if (J.held && J.fired && d !== J.held) {
      J.away += dt;
      if (J.away < JS_GRACE) d = J.held;
    } else J.away = 0;
    if (d === 'left' || d === 'right') {
      if (d !== J.held) {
        if (J.held) { jsStop(); jiyuEnd(J.held); }
        J.held = d; J.heldT = 0; J.fired = false; J.away = 0;
      }
      var h = G.halves[d], ring = h.querySelector('.ring-fg');
      if (!J.fired) {
        J.heldT += dt;
        setRing(ring, J.heldT / rec.dwellPlay);
        if (J.heldT >= rec.dwellPlay) {
          J.fired = true;
          h.classList.add('is-lit');
          jsStart(d);
        }
      } else {
        jsAdvance(dt);
        var tr = G.js.tracks[d];
        // わ：曲の すすみぐあい（和音の ときは いっぱい）
        setRing(ring, G.js.chord ? 1 : G.js.play ? tr.beat / tr.song.beats : tr.done ? 1 : 0);
      }
    } else if (J.held) {
      jsStop();
      jiyuEnd(J.held);
      J.held = null; J.heldT = 0; J.fired = false; J.away = 0;
    }
  }
  // 先生が 指で タップしたとき：つぎの 1音（和音の がわは 和音を すこし）
  function jsTap(side) {
    if (G.j.held) return;   // 見ている あいだは 目の ほうを 優先
    var js = G.js;
    if (rec.jSide === 'accomp' && side === 'right') {
      var root = jsRoot(js.tracks.left), c = Oto.holdChord(root, null, 2.6);
      jiyuShow('right', { label: CHORD_NAMES[root] || root, color: '#e0a92a', size: 'small' });
      setTimeout(function () { c.release(); }, 900);
      return;
    }
    var tr = js.tracks[side], notes = tr.song.notes;
    if (tr.done || tr.idx >= notes.length) { tr.beat = 0; tr.idx = 0; tr.done = false; }
    var n = notes[tr.idx], h = jsSound(side, n);
    tr.idx++;
    tr.beat = n.beat + n.len;
    tr.cur = null;
    setTimeout(function () { h.release(); }, Math.max(200, n.len * 60000 / rec.jBpm * 0.9));
  }

  // よみあげ（iPad の 中の 日本語の 声）
  function speak(text) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      u.rate = 0.9;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  function buildEye(stage) {
    var a = inst(sel[0]), b = sel[1] ? inst(sel[1]) : null;
    var L, R;
    if (b) {
      var pa = pairOf(a)[0], pb = pairOf(b)[0];
      L = { it: a, sound: pa.sound, label: pa.label, color: pa.color };
      R = { it: b, sound: pb.sound, label: pb.label, color: pb.color };
    } else {
      var pp = pairOf(a);
      L = { it: a, sound: pp[0].sound, label: pp[0].label, color: pp[0].color };
      R = { it: a, sound: pp[1].sound, label: pp[1].label, color: pp[1].color };
    }
    G.sides = { left: L, right: R };
    G.halves = {};
    [['left', L, 'ひだり'], ['right', R, 'みぎ']].forEach(function (x) {
      var side = x[0], s = x[1];
      var h = document.createElement('button');
      h.type = 'button';
      h.className = 'half half-' + side;
      h.style.setProperty('--accent', s.it.color);
      if (s.color) h.style.setProperty('--say', s.color);
      h.setAttribute('aria-label', x[2] + '：' + s.it.name + ' ' + s.label);
      h.innerHTML = '<span class="half-tag">' + x[2] + '</span>' +
        '<span class="half-mite" aria-hidden="true">みて！</span>' +
        '<span class="half-ring">' +
          '<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" class="ring-bg"/><circle cx="50" cy="50" r="46" class="ring-fg" pathLength="1"/></svg>' +
          '<span class="half-art">' + ART[s.it.id] + '</span></span>' +
        '<span class="half-name">' + s.it.name + '</span>' +
        '<span class="half-say">' + s.label + '</span>';
      bindHit(h, s.it.id, s.sound, s.color);
      stage.appendChild(h);
      G.halves[side] = h;
    });
  }

  function openPlay() {
    show('play');
    var stage = $('stage');
    stage.innerHTML = '';
    G.halves = null;
    G.game = null;
    G.jiyu = how === 'eye' && rec.eyeMode === 'jiyu';
    stage.className = 'stage stage-' + how + ' n' + sel.length + (G.jiyu ? ' stage-jiyu' : '');
    if (isGame()) buildGame(stage);
    else if (G.jiyu) buildJiyu(stage); else if (how === 'eye') buildEye(stage); else buildFinger(stage);
    G.timed = (how === 'eye' && !G.jiyu) || rec.kyoku || !!G.game;
    setPreview($('playPrev'), how === 'eye');
    $('playCamMsg').hidden = true;
    toReady();
    cancelAnimationFrame(G.raf);
    G.last = performance.now();
    G.raf = requestAnimationFrame(playTick);
  }

  // おとゲーム（otogame.js）：さいしょに えらんだ がっきで あそぶ
  function buildGame(stage) {
    var it = inst(sel[0]);
    stage.className = 'stage stage-game';
    var box = document.createElement('div');
    stage.appendChild(box);
    G.game = OtoGame.create({
      box: box,
      inst: it,
      song: songOf(rec.gSong),
      level: rec.level,
      tempo: rec.gameTempo,
      keyColors: KEY_COLORS,
      noteNames: Oto.NOTE_NAMES,
      art: ART[it.id],
      play: function (id, sound) { Oto.unlock(); Oto.play(id, sound); },
      onEnd: gameEnd
    });
  }
  function gameEnd(r) {
    $('cntPit').textContent = String(r.pit);
    $('cntIi').textContent = String(r.ii);
    $('cntOs').textContent = String(r.os);
    $('hanamaru').innerHTML = hanamaruSvg();
    setState('end');
    Oto.play('triangle', 0, null, 0.5);
  }
  // はなまる（ぬりえ と おなじ かきかた）
  function hanamaruSvg() {
    var d = '', k = 9, R = 40, i;
    for (i = 0; i <= k; i++) {
      var a = i / k * Math.PI * 2 - Math.PI / 2;
      d += (i === 0 ? 'M' : 'A11 11 0 0 1 ') + (50 + Math.cos(a) * R).toFixed(1) + ' ' + (50 + Math.sin(a) * R).toFixed(1) + ' ';
    }
    var sp = '';
    for (i = 0; i <= 80; i++) {
      var t = i / 80;
      var ang = t * Math.PI * 2 * 2.4 - Math.PI / 2;
      var rr = 4 + t * 26;
      sp += (i === 0 ? 'M' : 'L') + (50 + Math.cos(ang) * rr).toFixed(1) + ' ' + (50 + Math.sin(ang) * rr).toFixed(1) + ' ';
    }
    return '<svg viewBox="-4 -4 108 108">' +
      '<path class="hm-line" pathLength="1" d="' + sp + '" fill="none" stroke="#e0524a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="hm-line" pathLength="1" d="' + d + '" fill="none" stroke="#e0524a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';
  }

  function infoText() {
    var t = [];
    if (G.game) {
      return '♪ ' + songOf(rec.gSong).name + '・' + G.game.levelName + '（1ぷんに ' + G.game.bpm + 'はく）';
    }
    if (rec.kyoku) {
      var s = songOf(rec.song);
      t.push('♪ ' + s.name + '（' + (rec.reps ? rec.reps + 'かい' : 'ずっと') + '）');
    }
    if (how === 'eye' && G.jiyu && rec.jMove === 'song') {
      t.push(rec.jSide === 'accomp' ? 'ひだりを みると きょく、みぎを みると わおんが なるよ'
        : rec.jSide === 'diff' ? 'みた ほうの きょくが すすむよ' : 'みつづけると きょくが すすむよ');
    } else if (how === 'eye' && G.jiyu) t.push('みた ほうが なるよ。みつづけると おとが かわるよ');
    else if (how === 'eye') t.push(fmtSec(rec.speed) + 'びょうに 1かい ひかるよ');
    else if (!rec.kyoku) t.push('すきな ように ならしてね');
    return t.join('　');
  }

  function setState(s) {
    G.state = s;
    document.body.setAttribute('data-play', s);
    $('readyEl').hidden = s !== 'ready';
    $('countEl').hidden = s !== 'count';
    $('endEl').hidden = s !== 'end';
    $('endResult').hidden = !(s === 'end' && G.game);
    $('ctrl').hidden = !(s === 'count' || s === 'run');
    keepAwake(s === 'count' || s === 'run');
  }
  function toReady() {
    stopSong();
    unlight();
    if (G.game) G.game.reset();
    $('playInfo').textContent = infoText();
    setState(G.timed ? 'ready' : 'free');
  }
  function stopSong() { if (G.song) { G.song.stop(); G.song = null; } }

  function beginCount() {
    Oto.unlock();
    stopSong();
    unlight();
    var now = performance.now();
    G.cStart = now;
    G.t0 = now + 3000;
    G.ms = rec.speed * 1000;
    G.total = Infinity;
    G.k = -1;
    G.lastCount = 0;
    if (G.game) {
      G.game.start(G.t0);   // 「スタート」の ピッ で 曲の 1はくめ（丸は カウントダウンの あいだから おりてくる）
    } else if (rec.kyoku) {
      var s = songOf(rec.song);
      var bpm = bpmOf(rec.beats);
      G.song = Oto.Song(s, bpm, rec.reps, G.t0);
      G.ms = G.song.spb * rec.beats;
      G.total = G.song.totalMs;
    }
    $('playInfo').textContent = infoText();
    setState('count');
  }
  $('startBtn').addEventListener('click', beginCount);
  $('againBtn').addEventListener('click', beginCount);
  $('endAgain').addEventListener('click', beginCount);
  $('stopBtn').addEventListener('click', toReady);
  $('endClose').addEventListener('click', toReady);

  function unlight() {
    G.lit = null;
    G.held = null; G.heldT = 0; G.fired = false;
    if (!G.halves) return;
    if (G.jiyu) {
      ['left', 'right'].forEach(function (s) { jiyuEnd(s); G.halves[s].classList.remove('is-look'); });
      jiyuReset();
      return;
    }
    ['left', 'right'].forEach(function (s) {
      var h = G.halves[s];
      h.classList.remove('is-lit', 'is-look', 'is-done');
      setRing(h.querySelector('.ring-fg'), 0);
    });
  }
  function setLit(side) {
    G.lit = side;
    G.heldT = 0;
    G.fired = false;
    ['left', 'right'].forEach(function (s) {
      var h = G.halves[s];
      h.classList.toggle('is-lit', s === side);
      h.classList.remove('is-done');
      setRing(h.querySelector('.ring-fg'), 0);
    });
  }

  function playTick(now) {
    G.raf = requestAnimationFrame(playTick);
    var dt = Math.min(0.1, (now - G.last) / 1000);
    G.last = now;
    if (mode !== 'play') return;
    if (G.song) G.song.update();
    if (G.game && (G.state === 'count' || G.state === 'run')) G.game.tick(now);

    if (G.state === 'count') {
      var n = 3 - Math.floor((now - G.cStart) / 1000);
      if (now >= G.t0) {
        Oto.beep(true);
        setState('run');
      } else if (n !== G.lastCount && n >= 1) {
        G.lastCount = n;
        $('countNum').textContent = String(n);
        $('countNum').classList.remove('pop');
        void $('countNum').offsetWidth;
        $('countNum').classList.add('pop');
        Oto.beep(false);
      }
    }

    if (G.state === 'run') {
      var el = now - G.t0;
      if (el >= G.total) { stopSong(); unlight(); setState('end'); return; }
      if (G.halves && !G.jiyu) {
        var k = Math.floor(el / G.ms);
        if (k !== G.k) { G.k = k; setLit(k % 2 === 0 ? 'left' : 'right'); }
      }
    }

    if (how !== 'eye' || !G.halves) return;
    var ok = camMsg($('playCamMsg'));
    var d = ok && !anyOverlay() ? eye.getDir() : null;
    G.halves.left.classList.toggle('is-look', d === 'left');
    G.halves.right.classList.toggle('is-look', d === 'right');
    if (G.jiyu) {
      // じゆう：スタートの まえ・カウントダウン・おしまい の ときは 鳴らさない
      var dd = G.state === 'free' || G.state === 'run' ? d : null;
      if (isSongMove()) jsTick(dd, dt); else jiyuTick(dd, dt);
      return;
    }
    if (G.state !== 'run' || !G.lit) return;
    // ひかっている ほうを 見つづけたら、その 音を 1かい ならす（つぎが ひかるまでの 間なら おくれても いい）
    var h = G.halves[G.lit];
    if (!G.fired) {
      if (d === G.lit) {
        G.heldT += dt;
        if (G.heldT >= rec.dwellPlay) {
          G.fired = true;
          var s = G.sides[G.lit];
          Oto.play(s.it.id, s.sound);
          hitFx(h, s.color);
          h.classList.add('is-done');
        }
      } else {
        G.heldT = 0;
      }
      setRing(h.querySelector('.ring-fg'), G.heldT / rec.dwellPlay);
    }
  }

  // 画面が 暗く ならないように（対応している iPad だけ）
  var wake = null, wantWake = false;
  function keepAwake(on) {
    wantWake = on;
    try {
      if (on && !wake && navigator.wakeLock) {
        navigator.wakeLock.request('screen').then(function (w) {
          if (!wantWake) { w.release(); return; }
          wake = w;
          w.addEventListener('release', function () { wake = null; });
        }).catch(function () {});
      } else if (!on && wake) { wake.release(); wake = null; }
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && wantWake) keepAwake(true);
  });

  function leavePlay() {
    stopSong();
    unlight();
    if (G.game) G.game.reset();
    setState('free');
    keepAwake(false);
    cancelAnimationFrame(G.raf);
    if (eye) eye.showPreview(null);
  }
  function playing() { return mode === 'play' && (G.state === 'count' || G.state === 'run'); }

  // ---------- もどる・もくじ ----------
  $('backBtn').addEventListener('click', function () {
    if (mode === 'pick') { stopPickEye(); stopCam(); if (eye) eye.showPreview(null); show('start'); }
    else if (mode === 'otprep') { show('start'); }
    else if (mode === 'prep') { openPick(); }
    else if (mode === 'play') {
      if (playing()) ask({ title: 'やめる？', sub: 'えんそうを やめて、じゅんびに もどります。', yes: 'やめる', no: 'つづける', onYes: function () { leavePlay(); openPrep(); } });
      else { leavePlay(); openPrep(); }
    }
  });
  $('homeBtn').addEventListener('click', function (e) {
    if (mode !== 'play') return;
    e.preventDefault();
    ask({
      title: 'やめる？',
      sub: 'えんそうを やめて、もくじに もどります。',
      yes: 'やめる',
      no: 'つづける',
      onYes: function () { leavePlay(); stopCam(); location.href = $('homeBtn').href; }
    });
  });

  // ---------- せってい（ながおしで ひらく） ----------
  var gearBtn = $('gearBtn');
  var gearHint = $('gearHint');
  var HOLD_MS = 1000;
  var holdTimer = 0, hintTimer = 0, opened = false;
  function startHold() {
    clearTimeout(holdTimer);
    opened = false;
    gearHint.hidden = true;
    gearBtn.classList.add('is-pressing');
    holdTimer = setTimeout(function () {
      opened = true;
      gearBtn.classList.remove('is-pressing');
      openSettings();
    }, HOLD_MS);
  }
  function endHold() {
    if (!holdTimer) return;
    clearTimeout(holdTimer);
    holdTimer = 0;
    gearBtn.classList.remove('is-pressing');
    if (!opened) {
      gearHint.hidden = false;
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () { gearHint.hidden = true; }, 1800);
    }
  }
  gearBtn.addEventListener('pointerdown', function (e) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    try { gearBtn.setPointerCapture(e.pointerId); } catch (err) {}
    startHold();
  });
  gearBtn.addEventListener('pointerup', endHold);
  gearBtn.addEventListener('pointercancel', endHold);
  gearBtn.addEventListener('lostpointercapture', endHold);
  gearBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  gearBtn.addEventListener('click', function (e) { e.preventDefault(); });
  gearBtn.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); startHold(); }
  });
  gearBtn.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') endHold(); });

  function openSettings() { renderSettings(); openOverlay($('setEl')); }
  function renderSettings() {
    var c = window.Shisen ? Shisen.loadSettings() : { source: 'both' };
    $('spVal').textContent = fmtSec(rec.speed) + 'びょうに 1かい';
    $('gtVal').textContent = 'いつもの ' + rec.gameTempo + '%';
    $('gtMinus').disabled = rec.gameTempo <= 50;
    $('gtPlus').disabled = rec.gameTempo >= 150;
    $('spMinus').disabled = rec.speed <= 1.5;
    $('spPlus').disabled = rec.speed >= 8;
    each('[data-dwell-play]', function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-dwell-play')) === rec.dwellPlay)); });
    each('[data-pick-speed]', function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-pick-speed')) === rec.pickSpeed)); });
    each('[data-dwell-pick]', function (b) { b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-dwell-pick')) === rec.dwellPick)); });
    each('[data-cam-src]', function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cam-src') === c.source)); });
    each('[data-resume]', function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-resume') === '1') === rec.resume)); });
  }
  function afterSetting() {
    save();
    renderSettings();
    if (mode === 'prep') renderPrep();
    if (mode === 'play' && !playing()) {
      if (G.game) openPlay();   // おとゲームの はやさを かえたら 作りなおす
      else $('playInfo').textContent = infoText();
    }
  }
  $('spMinus').addEventListener('click', function () { rec.speed = clamp(rec.speed - 0.5, 1.5, 8); afterSetting(); });
  $('spPlus').addEventListener('click', function () { rec.speed = clamp(rec.speed + 0.5, 1.5, 8); afterSetting(); });
  $('gtMinus').addEventListener('click', function () { rec.gameTempo = clamp(rec.gameTempo - 10, 50, 150); afterSetting(); });
  $('gtPlus').addEventListener('click', function () { rec.gameTempo = clamp(rec.gameTempo + 10, 50, 150); afterSetting(); });
  each('[data-resume]', function (b) { b.addEventListener('click', function () { rec.resume = b.getAttribute('data-resume') === '1'; afterSetting(); }); });
  each('[data-dwell-play]', function (b) { b.addEventListener('click', function () { rec.dwellPlay = Number(b.getAttribute('data-dwell-play')); afterSetting(); }); });
  each('[data-pick-speed]', function (b) { b.addEventListener('click', function () { rec.pickSpeed = Number(b.getAttribute('data-pick-speed')); afterSetting(); }); });
  each('[data-dwell-pick]', function (b) { b.addEventListener('click', function () { rec.dwellPick = Number(b.getAttribute('data-dwell-pick')); afterSetting(); }); });
  each('[data-cam-src]', function (b) {
    b.addEventListener('click', function () {
      if (!window.Shisen) return;
      Shisen.saveSettings({ source: b.getAttribute('data-cam-src') });
      if (eye) eye.setSource(b.getAttribute('data-cam-src'));
      renderSettings();
    });
  });
  $('setClose').addEventListener('click', function () { closeOverlay($('setEl')); });
  $('setTestBtn').addEventListener('click', function () {
    closeOverlay($('setEl'));
    var wasOn = eye && eye.isRunning();
    function after() {
      if (wasOn || how === 'eye' && mode !== 'start') {
        // えんそう・えらぶ 画面の 小さい えいぞうを もどす
        if (mode === 'pick') setPreview($('pickPrev'), how === 'eye');
        if (mode === 'play') setPreview($('playPrev'), how === 'eye');
      } else stopCam();
    }
    useCam(function () { Shisen.openTest(eye, { onClose: after }); }, after, !Shisen.loadCalib());
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlays.length) {
      var top = overlays[overlays.length - 1];
      if (top === $('askEl')) $('askNo').click();
      else if (top === $('setEl')) $('setClose').click();
    }
  });

  // えんそうの とちゅうで ページを 読みなおさない
  window.kyozaiBusy = function () { return playing() || mode === 'pick' && P.on || mode === 'play' && how === 'eye' || OneTouch.isPlaying(); };
  window.addEventListener('pagehide', function () { stopCam(); keepAwake(false); });

  // ---------- はじめ ----------
  renderVol();
  OneTouch.init({
    INSTS: INSTS,
    GROUPS: GROUPS,
    ART: ART,
    KEY_COLORS: KEY_COLORS,
    NOTE_NAMES: Oto.NOTE_NAMES,
    inst: inst,
    onBack: function () { show('otprep'); OneTouch.render(); }
  });
  show('start');
})();
