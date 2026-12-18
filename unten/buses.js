// うんてんし：バスの しゅるいと 絵
// ・この教材の ために 作った オリジナルの 絵（会社の ロゴ・マーク・愛称は 描かない・書かない）
// ・横から 見た 絵は viewBox 0 0 200 100（まえが 右）。sugoroku/trains.js の でんしゃと 同じ ふんいき・同じ 大きさ
// ・タイヤの 下が y=88 くらい（でんしゃの レールの 高さと そろえる）
(function (global) {
  'use strict';

  var O = '#3d3a35';
  var S = ' stroke="' + O + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  var S2 = ' stroke="' + O + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';

  // kind：city（まちの バス）・highway（こうそく バス）・mini（コミュニティ バス）・retro（ボンネット バス）
  var BUSES = [
    { id: 'machibus', name: 'まちの バス', kind: 'city',
      say: 'まちの バス。しろと みずいろに、オレンジの せんの バス',
      body: '#fbfaf5', low: '#8fc6e0', line: '#f08a2e', win: '#cfe7f2' },
    { id: 'kosoku', name: 'こうそく バス', kind: 'highway',
      say: 'こうそく バス。せが たかくて、とおくまで はしる バス',
      body: '#f7f7f4', low: '#3f6fc6', line: '#58b8de', win: '#56657a' },
    { id: 'community', name: 'コミュニティ バス', kind: 'mini',
      say: 'コミュニティ バス。ちいさくて、まちの ほそい みちも はしる バス',
      body: '#e6f3d8', low: '#8cc97a', line: '#f3c93a', win: '#cfe7f2' },
    { id: 'retro', name: 'ボンネット バス', kind: 'retro',
      say: 'ボンネット バス。まえに はなが ある、むかしの かたちの バス',
      body: '#f6eedb', low: '#c9463d', line: '#c9463d', win: '#cfe7f2' }
  ];
  var BY = {};
  BUSES.forEach(function (b) { BY[b.id] = b; });
  function get(id) { return BY[id] || BUSES[0]; }

  function tire(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#4a4744"' + S2 + '/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.45) + '" fill="#d8d2c4"' + S2 + '/>';
  }
  function arch(x, y, r) {   // タイヤの まわりの くぼみ
    return '<path d="M' + (x - r - 3) + ' ' + (y + 2) + ' a' + (r + 3) + ' ' + (r + 3) + ' 0 0 1 ' + (2 * r + 6) + ' 0 Z" fill="#6b6762"/>';
  }
  function driver(cx, cy, r, drv, ring) {
    if (!drv) return '';
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fffdf7" stroke="' + (ring || O) + '" stroke-width="4"/>' +
      '<g transform="translate(' + (cx - r * 0.95) + ' ' + (cy - r * 0.95) + ') scale(' + (r * 1.9 / 100) + ')">' + drv + '</g>';
  }
  function winRow(x0, x1, y, h, w, gap, fill) {
    var s = '';
    for (var x = x0; x + w <= x1; x += w + gap) s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + fill + '"' + S2 + '/>';
    return s;
  }
  // ゆくさきの 表示（字は 書かない。だいだいいろの 光る 帯）
  function sign(x, y, w) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="7" rx="2" fill="#3d3a35"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (w - 4) + '" height="3" rx="1" fill="#f6b84a"/>'; }

  function sideBody(id, drv, ring) {
    var b = get(id), s = '';
    var D = function (x, y, r) { return driver(x, y, r || 17, drv, ring); };
    if (b.kind === 'highway') {
      var clip = 'bc' + Math.floor(Math.random() * 1e6);
      var body = 'M10 20 Q10 8 22 8 H178 Q192 8 194 22 L196 76 Q196 80 192 80 H12 Q8 80 8 76 Z';
      s += '<clipPath id="' + clip + '"><path d="' + body + '"/></clipPath>';
      s += '<g clip-path="url(#' + clip + ')"><rect x="0" y="0" width="200" height="100" fill="' + b.body + '"/>' +
        '<path d="M0 66 C60 66 90 46 200 40 V100 H0 Z" fill="' + b.low + '"/>' +
        '<path d="M0 60 C60 60 90 40 200 34 V40 C90 46 60 66 0 66 Z" fill="' + b.line + '"/></g>';
      s += '<path d="' + body + '" fill="none"' + S + '/>';
      s += '<rect x="16" y="15" width="148" height="26" rx="5" fill="' + b.win + '"' + S2 + '/>';
      s += '<path d="M60 15 V41 M100 15 V41 M140 15 V41" stroke="#3d4656" stroke-width="2"/>';
      s += '<path d="M170 13 H186 Q192 13 193 24 L194 46 H170 Z" fill="' + b.win + '"' + S2 + '/>';
      s += '<path d="M40 62 H90 M40 70 H90 M104 58 H150 M104 66 H150" stroke="rgba(61,58,53,0.35)" stroke-width="2"/>';   // にもついれ
      s += '<rect x="152" y="46" width="14" height="30" rx="2" fill="#cfe7f2"' + S2 + '/>';
      s += arch(42, 78, 10) + arch(160, 78, 10) + tire(42, 78, 10) + tire(160, 78, 10);
      s += '<circle cx="192" cy="68" r="3" fill="#fff3b0"' + S2 + '/>';
      s += D(180, 28, 15);
      return s;
    }
    if (b.kind === 'mini') {
      s += '<path d="M40 34 Q40 18 58 18 H176 Q194 18 194 36 L194 74 Q194 80 188 80 H44 Q40 80 40 74 Z" fill="' + b.body + '"' + S + '/>';
      s += '<rect x="40" y="58" width="154" height="12" fill="' + b.low + '"/>';
      s += '<rect x="40" y="56" width="154" height="3" fill="' + b.line + '"/>';
      s += '<path d="M40 58 H194 M40 70 H194" fill="none"' + S2 + '/>';
      s += sign(62, 21, 60);
      [56, 84, 112].forEach(function (x) { s += '<rect x="' + x + '" y="31" width="22" height="20" rx="8" fill="' + b.win + '"' + S2 + '/>'; });
      s += '<rect x="140" y="30" width="18" height="44" rx="3" fill="#cfe7f2"' + S2 + '/>';
      s += '<path d="M149 30 V74" stroke="' + O + '" stroke-width="1.5"/>';
      s += '<path d="M166 28 H182 Q192 28 192 40 V54 H166 Z" fill="' + b.win + '"' + S2 + '/>';
      // はっぱの もよう（ロゴでは ない かざり）
      s += '<path d="M92 66 q8 -10 16 0 q-8 6 -16 0 Z" fill="#fffdf7" opacity="0.8"/>';
      s += arch(66, 78, 10) + arch(168, 78, 10) + tire(66, 78, 10) + tire(168, 78, 10);
      s += '<circle cx="190" cy="66" r="3" fill="#fff3b0"' + S2 + '/>';
      s += D(176, 32, 15);
      return s;
    }
    if (b.kind === 'retro') {
      s += '<path d="M10 34 Q10 18 26 18 H150 Q160 18 160 30 V78 H10 Z" fill="' + b.body + '"' + S + '/>';
      s += '<path d="M10 54 H160 V78 H10 Z" fill="' + b.low + '"' + S2 + '/>';
      s += '<path d="M158 44 H180 Q194 46 194 62 V76 H158 Z" fill="' + b.low + '"' + S + '/>';   // ボンネット
      s += '<path d="M166 50 H186" stroke="#e7c27a" stroke-width="3" stroke-linecap="round"/>';
      s += '<rect x="186" y="60" width="8" height="14" rx="2" fill="#d8d2c4"' + S2 + '/>';          // まえの かざり
      s += winRow(18, 132, 26, 20, 20, 5, b.win);
      s += '<rect x="136" y="26" width="20" height="46" rx="3" fill="#cfe7f2"' + S2 + '/>';
      s += '<path d="M10 54 H158" stroke="#e7c27a" stroke-width="3"/>';
      s += '<rect x="20" y="13" width="120" height="6" rx="3" fill="#c9c1ad"' + S2 + '/>';
      s += arch(40, 78, 10) + arch(170, 78, 10) + tire(40, 78, 10) + tire(170, 78, 10);
      s += '<circle cx="190" cy="54" r="4" fill="#fff3b0"' + S2 + '/>';
      s += D(146, 30, 15);
      return s;
    }
    // まちの バス
    s += '<path d="M8 28 Q8 18 20 18 H182 Q194 18 194 30 L195 76 Q195 80 191 80 H12 Q8 80 8 76 Z" fill="' + b.body + '"' + S + '/>';
    s += '<rect x="8" y="58" width="187" height="20" fill="' + b.low + '"/>';
    s += '<rect x="8" y="55" width="187" height="4" fill="' + b.line + '"/>';
    s += '<path d="M8 58 H195" fill="none"' + S2 + '/>';
    s += sign(24, 21, 70);
    s += winRow(16, 84, 31, 20, 20, 4, b.win) + winRow(110, 148, 31, 20, 18, 4, b.win);
    s += '<rect x="88" y="30" width="18" height="46" rx="2" fill="#cfe7f2"' + S2 + '/><path d="M97 30 V76" stroke="' + O + '" stroke-width="1.5"/>';   // なかの ドア
    s += '<rect x="152" y="30" width="18" height="46" rx="2" fill="#cfe7f2"' + S2 + '/><path d="M161 30 V76" stroke="' + O + '" stroke-width="1.5"/>';  // まえの ドア
    s += '<path d="M174 28 H186 Q193 28 193 38 V56 H174 Z" fill="' + b.win + '"' + S2 + '/>';
    s += arch(42, 78, 10) + arch(166, 78, 10) + tire(42, 78, 10) + tire(166, 78, 10);
    s += '<circle cx="192" cy="68" r="3" fill="#fff3b0"' + S2 + '/>';
    s += D(181, 34, 14);
    return s;
  }
  function side(id, drv, ring, cls) {
    return '<svg viewBox="0 0 200 100"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true" focusable="false">' + sideBody(id, drv, ring) + '</svg>';
  }

  global.UntenBuses = { LIST: BUSES, get: get, has: function (id) { return !!BY[id]; }, side: side, sideBody: sideBody };
})(window);
