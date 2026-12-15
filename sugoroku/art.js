// とちぎ たびすごろく：名産品と コマの 絵（画像ファイルは 使わず、ここで SVG を 作る）
// ・絵は すべて この ファイルで 描いた オリジナル。実在の お店の 名前・商品の ロゴ・パッケージは 描かない
// ・どの 絵も viewBox は 0 0 100 100
(function (global) {
  'use strict';

  var O = '#3d3a35';
  var S = ' stroke="' + O + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  var S2 = ' stroke="' + O + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';

  // ---------- 名産品 ----------
  var ITEMS = {
    gyoza: { name: 'ぎょうざ', body:
      '<ellipse cx="50" cy="66" rx="44" ry="16" fill="#fffdf7"' + S + '/>' +
      [24, 50, 76].map(function (x) {
        return '<path d="M' + (x - 15) + ' 64 Q' + x + ' 30 ' + (x + 15) + ' 64 Q' + x + ' 70 ' + (x - 15) + ' 64Z" fill="#f6e2b5"' + S + '/>' +
          '<path d="M' + (x - 8) + ' 49 l3 5 M' + x + ' 46 l0 6 M' + (x + 8) + ' 49 l-3 5" fill="none"' + S2 + '/>' +
          '<path d="M' + (x - 13) + ' 64 Q' + x + ' 69 ' + (x + 13) + ' 64" fill="none" stroke="#c9873a" stroke-width="4" stroke-linecap="round"/>';
      }).join('') },

    yuba: { name: 'ゆば', body:
      '<ellipse cx="50" cy="72" rx="40" ry="14" fill="#fffdf7"' + S + '/>' +
      '<path d="M22 66 C22 42 36 30 50 34 C64 30 78 42 78 66 Z" fill="#f4dfa6"' + S + '/>' +
      '<path d="M30 62 C32 48 40 42 50 44 C60 42 68 48 70 62" fill="none" stroke="#d7b56a" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M38 60 C40 54 45 52 50 53 C55 52 60 54 62 60" fill="none" stroke="#d7b56a" stroke-width="3" stroke-linecap="round"/>' },

    yokan: { name: 'ようかん', body:
      '<path d="M14 44 L60 30 L88 40 L42 56Z" fill="#8a4a52"' + S + '/>' +
      '<path d="M14 44 L42 56 L42 80 L14 68Z" fill="#6e3640"' + S + '/>' +
      '<path d="M42 56 L88 40 L88 64 L42 80Z" fill="#7d3f48"' + S + '/>' +
      '<path d="M26 44 L58 35" stroke="#b77a82" stroke-width="3" stroke-linecap="round"/>' },

    manju: { name: 'おんせん まんじゅう', body:
      '<ellipse cx="50" cy="80" rx="40" ry="9" fill="#e2dccf"/>' +
      '<path d="M12 74 C12 44 30 32 50 32 C70 32 88 44 88 74 Z" fill="#a8693d"' + S + '/>' +
      '<path d="M30 46 C38 40 46 38 54 39" fill="none" stroke="#c98b5a" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M38 22 q-5 -7 0 -14 M50 22 q-5 -7 0 -14 M62 22 q-5 -7 0 -14" fill="none" stroke="#b9b2a4" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="50" cy="58" r="9" fill="none" stroke="#7a4524" stroke-width="3"/>' },

    soupyakisoba: { name: 'スープいり やきそば', body:
      '<path d="M8 46 H92 C92 70 74 86 50 86 C26 86 8 70 8 46Z" fill="#e9eef2"' + S + '/>' +
      '<ellipse cx="50" cy="46" rx="42" ry="10" fill="#b76a2c"' + S + '/>' +
      '<path d="M18 46 q6 -6 12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#e7b864" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M24 42 q6 -6 12 0 t12 0 t12 0 t12 0" fill="none" stroke="#e7b864" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="34" cy="40" rx="7" ry="3.5" fill="#8fbf6a"/><ellipse cx="64" cy="41" rx="7" ry="3.5" fill="#8fbf6a"/>' +
      '<path d="M8 56 C20 60 80 60 92 56" fill="none" stroke="#c7d3dc" stroke-width="3"/>' },

    milk: { name: 'ぎゅうにゅう', body:
      '<path d="M30 30 L50 14 L70 30 Z" fill="#fffdf7"' + S + '/>' +
      '<rect x="30" y="30" width="40" height="58" rx="3" fill="#fffdf7"' + S + '/>' +
      '<rect x="30" y="44" width="40" height="28" fill="#7fb0d8" stroke="' + O + '" stroke-width="3"/>' +
      '<path d="M38 56 c3 -4 6 -4 9 0 c3 4 6 4 9 0 c3 -4 5 -4 6 -2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="40" cy="80" r="3" fill="' + O + '"/><circle cx="58" cy="82" r="4" fill="' + O + '"/>' },

    cheese: { name: 'チーズ', body:
      '<path d="M10 64 L72 30 L90 52 L90 76 L10 76 Z" fill="#f7cf55"' + S + '/>' +
      '<path d="M10 64 L90 52" fill="none"' + S + '/>' +
      '<circle cx="30" cy="68" r="4" fill="#e0a92a"/><circle cx="58" cy="66" r="5" fill="#e0a92a"/>' +
      '<circle cx="78" cy="68" r="3.5" fill="#e0a92a"/><circle cx="66" cy="48" r="4" fill="#e0a92a"/>' },

    togarashi: { name: 'とうがらし', body:
      '<path d="M66 24 C40 30 26 52 18 84 C40 70 64 54 74 34 Z" fill="#d9443a"' + S + '/>' +
      '<path d="M66 24 C70 18 76 16 82 18 C80 26 78 32 74 34 Z" fill="#6aa553"' + S + '/>' +
      '<path d="M80 18 C82 12 86 10 90 10" fill="none"' + S + '/>' +
      '<path d="M54 36 C44 44 36 56 32 66" fill="none" stroke="#f08a80" stroke-width="3" stroke-linecap="round"/>' },

    ringo: { name: 'りんご', body:
      '<path d="M50 32 C40 22 14 24 14 52 C14 74 32 90 42 88 C46 87 48 85 50 85 C52 85 54 87 58 88 C68 90 86 74 86 52 C86 24 60 22 50 32Z" fill="#d84a3e"' + S + '/>' +
      '<path d="M50 32 C50 24 52 16 56 12" fill="none"' + S + '/>' +
      '<path d="M54 22 C62 10 76 12 78 16 C72 24 62 26 54 22Z" fill="#6aa553"' + S + '/>' +
      '<path d="M28 46 C30 40 34 37 38 36" fill="none" stroke="#f29a8f" stroke-width="4" stroke-linecap="round"/>' },

    pan: { name: 'おんせん パン', body:
      '<path d="M12 70 C8 46 26 30 50 30 C74 30 92 46 88 70 C86 80 14 80 12 70Z" fill="#e2a95c"' + S + '/>' +
      '<path d="M18 58 C22 44 34 38 50 38 C66 38 78 44 82 58" fill="none" stroke="#c7863b" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M32 50 l6 -4 M48 46 l6 -2 M62 48 l6 4" fill="none" stroke="#f3d39a" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M38 22 q-5 -6 0 -12 M50 22 q-5 -6 0 -12 M62 22 q-5 -6 0 -12" fill="none" stroke="#b9b2a4" stroke-width="3" stroke-linecap="round"/>' },

    ichigo: { name: 'いちご', body:
      '<path d="M50 88 C30 78 14 58 18 40 C22 26 38 26 50 32 C62 26 78 26 82 40 C86 58 70 78 50 88Z" fill="#e0453f"' + S + '/>' +
      '<path d="M50 32 L36 20 L46 26 L50 14 L54 26 L64 20 Z" fill="#6aa553"' + S + '/>' +
      [[34, 44], [50, 46], [66, 44], [40, 60], [58, 60], [50, 74], [30, 54], [70, 54]].map(function (p) {
        return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="1.8" ry="2.8" fill="#f7d77a"/>';
      }).join('') },

    yakimono: { name: 'やきもの', body:
      '<path d="M36 14 H64 V22 C64 26 78 32 80 50 C82 70 70 88 50 88 C30 88 18 70 20 50 C22 32 36 26 36 22Z" fill="#8a6a4f"' + S + '/>' +
      '<path d="M36 22 H64" fill="none"' + S + '/>' +
      '<path d="M21 48 C34 42 66 42 79 48 C80 56 78 62 76 66 C62 60 38 60 24 66 C22 62 20 56 21 48Z" fill="#4f6f86"/>' +
      '<path d="M30 54 c4 -3 8 -3 12 0 c4 3 8 3 12 0 c4 -3 8 -3 12 0" fill="none" stroke="#c9d8e2" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M36 14 H64 V22 C64 26 78 32 80 50 C82 70 70 88 50 88 C30 88 18 70 20 50 C22 32 36 26 36 22Z" fill="none"' + S + '/>' },

    yuzu: { name: 'ゆず', body:
      '<circle cx="50" cy="56" r="32" fill="#f2c230"' + S + '/>' +
      '<path d="M50 24 C50 18 52 14 56 10" fill="none"' + S + '/>' +
      '<path d="M54 18 C62 8 78 10 80 14 C74 22 62 24 54 18Z" fill="#6aa553"' + S + '/>' +
      [[38, 46], [56, 42], [66, 58], [44, 66], [34, 60], [58, 72], [48, 54]].map(function (p) {
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.8" fill="#d39b1a"/>';
      }).join('') +
      '<path d="M30 44 C32 38 36 34 40 32" fill="none" stroke="#f9e08a" stroke-width="4" stroke-linecap="round"/>' },

    hatomugi: { name: 'はとむぎ', body:
      '<path d="M50 90 C50 70 48 46 44 20" fill="none" stroke="#7c9a4a" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M48 66 C34 60 24 50 20 40 C34 42 44 52 48 66Z" fill="#8fbf6a"' + S2 + '/>' +
      '<path d="M50 76 C64 70 74 60 80 50 C66 52 54 62 50 76Z" fill="#8fbf6a"' + S2 + '/>' +
      [[44, 22], [52, 30], [40, 34], [50, 44], [42, 48], [54, 56]].map(function (p) {
        return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="6" ry="7.5" fill="#8a6d58"' + S2 + '/>' +
          '<ellipse cx="' + (p[0] - 1.5) + '" cy="' + (p[1] - 2.5) + '" rx="1.8" ry="2.2" fill="#c7ad96"/>';
      }).join('') },

    kanpyo: { name: 'かんぴょう', body:
      '<path d="M10 30 H90" stroke="#8a6d58" stroke-width="5" stroke-linecap="round"/>' +
      [20, 34, 48, 62, 76].map(function (x, i) {
        var h = 46 + (i % 2) * 8;
        return '<path d="M' + x + ' 30 C' + (x - 4) + ' ' + (30 + h * 0.4) + ' ' + (x + 6) + ' ' + (30 + h * 0.7) + ' ' + (x + 1) + ' ' + (30 + h) + '" fill="none" stroke="' + O + '" stroke-width="9" stroke-linecap="round"/>' +
          '<path d="M' + x + ' 30 C' + (x - 4) + ' ' + (30 + h * 0.4) + ' ' + (x + 6) + ' ' + (30 + h * 0.7) + ' ' + (x + 1) + ' ' + (30 + h) + '" fill="none" stroke="#f6edcf" stroke-width="5" stroke-linecap="round"/>';
      }).join('') },

    ramen: { name: 'ラーメン', body:
      '<path d="M8 44 H92 C92 70 74 86 50 86 C26 86 8 70 8 44Z" fill="#e05a4c"' + S + '/>' +
      '<path d="M14 58 H86" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/>' +
      '<ellipse cx="50" cy="44" rx="42" ry="10" fill="#d99b4a"' + S + '/>' +
      '<path d="M22 44 q5 -5 10 0 t10 0 t10 0 t10 0 t10 0" fill="none" stroke="#f6dc8c" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="34" cy="41" r="6" fill="#fffdf7"' + S2 + '/><circle cx="34" cy="41" r="2.5" fill="#f2b23a"/>' +
      '<rect x="56" y="36" width="14" height="8" rx="2" fill="#b56b4a"' + S2 + '/>' +
      '<path d="M66 30 L84 8 M72 32 L90 12" stroke="#c9a96b" stroke-width="4" stroke-linecap="round"/>' },

    potatoyakisoba: { name: 'ポテトいり やきそば', body:
      '<ellipse cx="50" cy="66" rx="44" ry="18" fill="#fffdf7"' + S + '/>' +
      '<path d="M18 64 C18 46 34 38 50 38 C66 38 82 46 82 64 C70 70 30 70 18 64Z" fill="#9a5426"' + S + '/>' +
      '<path d="M24 58 q6 -6 12 0 t12 0 t12 0 t12 0 M28 50 q6 -6 12 0 t12 0 t12 0" fill="none" stroke="#c77a3c" stroke-width="3" stroke-linecap="round"/>' +
      [[34, 52], [54, 48], [64, 58], [44, 60]].map(function (p) {
        return '<rect x="' + (p[0] - 6) + '" y="' + (p[1] - 5) + '" width="12" height="10" rx="2" fill="#f3d27a"' + S2 + '/>';
      }).join('') },

    satsuki: { name: 'さつき', body:
      '<path d="M50 90 V64" stroke="#7c9a4a" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M50 74 C38 72 30 66 28 58 C40 58 48 64 50 74Z M50 78 C62 76 70 70 72 62 C60 62 52 68 50 78Z" fill="#6aa553"' + S2 + '/>' +
      [0, 72, 144, 216, 288].map(function (a) {
        return '<ellipse cx="50" cy="22" rx="12" ry="18" fill="#ec7fa6"' + S2 + ' transform="rotate(' + a + ' 50 40)"/>';
      }).join('') +
      '<circle cx="50" cy="40" r="7" fill="#f9d3e0"' + S2 + '/>' +
      '<path d="M50 40 l-6 -10 M50 40 l6 -10 M50 40 l0 -12" stroke="#c2456f" stroke-width="2" stroke-linecap="round"/>' },

    ayu: { name: 'あゆ', body:
      '<path d="M8 52 C24 30 56 28 78 44 L92 30 L90 52 L92 74 L78 60 C56 76 24 74 8 52Z" fill="#9fb8b0"' + S + '/>' +
      '<path d="M12 54 C30 66 56 66 76 56" fill="none" stroke="#e9eef0" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M40 40 C46 44 52 44 58 42" fill="none" stroke="#f2c230" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="22" cy="48" r="4" fill="' + O + '"/><circle cx="23" cy="47" r="1.4" fill="#fff"/>' +
      '<path d="M48 36 L54 26 L60 38" fill="#8aa49c"' + S2 + '/>' }
  };

  // ---------- コマ（どうぶつ） ----------
  // 色と どうぶつで 区別する（名前は 入れない）
  function eye(x, y) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="6" fill="#2f2b27"/>' +
      '<circle cx="' + (x + 1.6) + '" cy="' + (y - 2.2) + '" r="2" fill="#fff"/>';
  }
  function cheek(x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="3.2" fill="#f3a0a6" opacity="0.85"/>'; }

  var ANIMALS = [
    { id: 'usagi', name: 'うさぎ', color: 'あか', fill: '#e0716a', light: '#fbe3df', face:
      '<ellipse cx="38" cy="24" rx="8" ry="19" fill="#fbf8f3"' + S + '/><ellipse cx="38" cy="27" rx="3.5" ry="12" fill="#f5bcc3"/>' +
      '<ellipse cx="62" cy="24" rx="8" ry="19" fill="#fbf8f3"' + S + '/><ellipse cx="62" cy="27" rx="3.5" ry="12" fill="#f5bcc3"/>' +
      '<circle cx="50" cy="60" r="26" fill="#fbf8f3"' + S + '/>' + eye(41, 57) + eye(59, 57) + cheek(32, 67) + cheek(68, 67) +
      '<path d="M46.5 64h7l-3.5 3.4z" fill="#e8838f"/>' },
    { id: 'pengin', name: 'ぺんぎん', color: 'あお', fill: '#5f8fc4', light: '#e0ecf6', face:
      '<circle cx="50" cy="54" r="32" fill="#3f4f63"' + S + '/>' +
      '<path d="M50 34 C38 30 26 40 28 56 C30 72 40 80 50 80 C60 80 70 72 72 56 C74 40 62 30 50 34Z" fill="#fbf8f3"/>' +
      eye(41, 52) + eye(59, 52) + cheek(32, 63) + cheek(68, 63) +
      '<path d="M43 60 L57 60 L50 68Z" fill="#f2b23a"' + S2 + '/>' },
    { id: 'hiyoko', name: 'ひよこ', color: 'きいろ', fill: '#e8b730', light: '#fbf0cc', face:
      '<path d="M46 26 C44 16 50 12 52 18 C54 12 60 16 56 26" fill="#f7d44c"' + S2 + '/>' +
      '<circle cx="50" cy="56" r="31" fill="#f7d44c"' + S + '/>' + eye(40, 52) + eye(60, 52) + cheek(30, 63) + cheek(70, 63) +
      '<path d="M43 60 L57 60 L50 67Z" fill="#ef8b3a"' + S2 + '/>' },
    { id: 'kaeru', name: 'かえる', color: 'みどり', fill: '#6fa55f', light: '#e2f0dc', face:
      '<circle cx="34" cy="32" r="13" fill="#8fc77a"' + S + '/><circle cx="66" cy="32" r="13" fill="#8fc77a"' + S + '/>' +
      '<circle cx="34" cy="32" r="7" fill="#fff"/><circle cx="66" cy="32" r="7" fill="#fff"/>' +
      '<circle cx="35" cy="33" r="4" fill="#2f2b27"/><circle cx="67" cy="33" r="4" fill="#2f2b27"/>' +
      '<ellipse cx="50" cy="60" rx="34" ry="24" fill="#8fc77a"' + S + '/>' + cheek(28, 64) + cheek(72, 64) +
      '<path d="M38 64 Q50 74 62 64" fill="none"' + S2 + '/>' }
  ];

  function svg(body, cls) {
    return '<svg viewBox="0 0 100 100"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  global.SugoArt = {
    ITEMS: ITEMS,
    ANIMALS: ANIMALS,
    item: function (id) { return svg(ITEMS[id].body); },
    itemBody: function (id) { return ITEMS[id].body; },
    animal: function (i) { return svg(ANIMALS[i].face); },
    animalBody: function (i) { return ANIMALS[i].face; },
    svg: svg
  };
})(window);
