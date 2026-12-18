// たからばこの カード：★★★（25〜28ばん）と ★★★★（30ばん）。絵は すべて オリジナルの SVG
(function () {
  'use strict';
  var T = window.TAKARA_CARDS;
  if (!T || !T.h.critter) return;
  var H = T.h, f1 = H.f1, lin = H.lin, rad = H.rad, face = H.face, hl = H.hl, sparkle = H.sparkle, shadow = H.shadow, critter = H.critter, paws = H.paws;

  // うしろの ひかり（シルエットでは かくす）
  function aura(u, x, y, rx, ry, id) {
    return '<ellipse class="ns" cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + u + (id || 'aura') + ')"/>';
  }
  function auraDef(u, c1, c2, id) {
    return '<radialGradient id="' + u + (id || 'aura') + '" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="' + c1 + '" stop-opacity="0.95"/>' +
      '<stop offset="0.5" stop-color="' + c2 + '" stop-opacity="0.5"/><stop offset="1" stop-color="' + c2 + '" stop-opacity="0"/></radialGradient>';
  }
  function stars(list, col) { return list.map(function (s) { return sparkle(s[0], s[1], s[2], col || s[3], s[4]); }).join(''); }

  // ======================================================================
  // 25 ねむりにゃん（にっこう）
  // ======================================================================
  function artNemuri(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#7fc0ee'], [0.6, '#e6eef0'], [1, '#f4ead8']]) +
      rad(u + 'fur', [[0, '#ffffff'], [0.6, '#f6f0e6'], [1, '#d2c6b2']], 0.36, 0.3, 0.8) +
      rad(u + 'patch', [[0, '#5a4a44'], [1, '#2e2420']], 0.4, 0.3, 0.8) +
      lin(u + 'beam', [[0, '#e8b23a'], [0.5, '#fff0a8'], [1, '#c48a14']]) +
      lin(u + 'red', [[0, '#e0483a'], [1, '#9a2418']]) +
      lin(u + 'pagoda', [[0, '#d84a36'], [1, '#9a2a1c']], 0, 0, 1, 0) +
      lin(u + 'roof', [[0, '#3f4a4a'], [1, '#232a2a']]) +
      rad(u + 'botan', [[0, '#ffffff'], [0.5, '#ffc6d6'], [1, '#e06a92']], 0.5, 0.5, 0.6) +
      auraDef(u, '#fff6c8', '#ffd86a');
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    // 遠く：すぎの もり
    var far = '';
    for (var k = 0; k < 16; k++) far += H.cedar(k * 20 - 4, 120 + (k % 3) * 4, 56 + (k % 4) * 8, '#5f8a68', '#4a3a2a');
    b += H.far(u, far, 70, 60);
    // 中ほど：ごじゅうのとう
    var m = '<g transform="translate(232 0)">';
    for (var i = 0; i < 5; i++) {
      var y = 150 - i * 22, w = 36 - i * 3;
      m += '<rect x="' + (-w * 0.55) + '" y="' + (y - 12) + '" width="' + (w * 1.1) + '" height="12" fill="url(#' + u + 'pagoda)"/>' +
        '<rect x="' + (-w * 0.55) + '" y="' + (y - 12) + '" width="' + (w * 1.1) + '" height="3" fill="#f2d07a"/>' +
        '<path d="M' + (-w - 8) + ' ' + (y - 10) + ' C' + (-w) + ' ' + (y - 16) + ' ' + (-w * 0.6) + ' ' + (y - 20) + ' 0 ' + (y - 22) + ' C' + (w * 0.6) + ' ' + (y - 20) + ' ' + w + ' ' + (y - 16) + ' ' + (w + 8) + ' ' + (y - 10) + ' Z" fill="url(#' + u + 'roof)"/>';
    }
    m += '<path d="M0 38 V10" stroke="#c9a23a" stroke-width="2.4"/>';
    for (var r = 0; r < 6; r++) m += '<circle cx="0" cy="' + (34 - r * 4.4) + '" r="2.4" fill="#e0b84a"/>';
    m += '</g>';
    m += H.cedar(178, 170, 90, '#4f7a58', '#4a3a2a') + H.cedar(286, 172, 80, '#4f7a58', '#4a3a2a');
    b += H.mid(u, m);
    // 手前：きんの はり と ぼたんの ほりもの
    b += '<rect x="0" y="150" width="300" height="60" fill="url(#' + u + 'red)"/>' +
      '<rect x="0" y="150" width="300" height="12" fill="url(#' + u + 'beam)"/><rect x="0" y="196" width="300" height="14" fill="url(#' + u + 'beam)"/>';
    for (var q = 0; q < 10; q++) b += '<circle cx="' + (15 + q * 30) + '" cy="156" r="3" fill="#fff6c8" stroke="#a8760e" stroke-width="0.8"/>';
    function botan(x, y, s) {
      var h = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><ellipse cx="-14" cy="6" rx="10" ry="5" fill="#4f9a4a" transform="rotate(-20 -14 6)"/><ellipse cx="14" cy="6" rx="10" ry="5" fill="#4f9a4a" transform="rotate(20 14 6)"/>';
      for (var p = 0; p < 8; p++) h += '<ellipse cx="0" cy="-8" rx="7" ry="9" fill="url(#' + u + 'botan)" stroke="#c84a78" stroke-width="0.8" transform="rotate(' + (p * 45) + ')"/>';
      return h + '<circle r="5" fill="#f6d04a"/></g>';
    }
    b += botan(38, 178, 1) + botan(262, 180, 0.9);
    // ---- いきもの（ねむる ねこ）----
    var cx = 150;
    b += aura(u, cx, 126, 92, 64) + shadow(u, cx, 162, 62, 6, '#4a1a10', 0.5) + '<!--C-->';
    // しっぽ
    b += '<path d="M196 150 C226 150 236 128 222 114 C216 108 208 112 212 120 C220 130 212 142 194 140 Z" fill="url(#' + u + 'fur)" stroke="#7a6a5a" stroke-width="2.4"/>' +
      '<path d="M222 114 C216 108 208 112 212 120 C214 124 216 126 216 130 C222 126 226 120 222 114 Z" fill="url(#' + u + 'patch)"/>';
    // からだ（まるくなって ねる）
    b += '<ellipse cx="' + (cx + 18) + '" cy="138" rx="56" ry="24" fill="url(#' + u + 'fur)" stroke="#7a6a5a" stroke-width="2.6"/>' +
      '<path d="M168 116 C186 114 204 120 210 132 C196 128 184 128 172 130 Z" fill="url(#' + u + 'patch)"/>';
    // あたま
    b += '<path d="M102 110 L98 78 L126 96 Z" fill="url(#' + u + 'fur)" stroke="#7a6a5a" stroke-width="2.4" stroke-linejoin="round"/><path d="M106 102 L104 86 L120 96 Z" fill="#ffc6d0"/>' +
      '<path d="M162 104 L172 76 L144 92 Z" fill="url(#' + u + 'patch)" stroke="#3a2a24" stroke-width="2.4" stroke-linejoin="round"/>';
    b += '<ellipse cx="132" cy="124" rx="38" ry="30" fill="url(#' + u + 'fur)" stroke="#7a6a5a" stroke-width="2.6"/>' +
      '<path d="M146 96 C160 98 168 110 168 120 C160 116 150 112 142 104 Z" fill="url(#' + u + 'patch)"/>';
    b += hl(u, 116, 104, 10, 4, -24, 0.85);
    b += H.sleepEyes(132, 124, 14, '#4a3a30');
    b += H.cheek(u, 108, 134, 8, 5, '#ff8fa3', 0.7) + H.cheek(u, 156, 134, 8, 5, '#ff8fa3', 0.7);
    b += '<path d="M129 132 L135 132 L132 135 Z" fill="#e88a9a"/><path d="M126 138 Q129 141 132 137 Q135 141 138 138" stroke="#7a5a4a" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    b += '<path d="M96 128 h-12 M96 134 h-12 M168 128 h12 M168 134 h12" stroke="#b8a898" stroke-width="1.2"/>';
    // まえあし
    b += '<ellipse cx="124" cy="152" rx="11" ry="6" fill="url(#' + u + 'fur)" stroke="#7a6a5a" stroke-width="2"/><ellipse cx="146" cy="153" rx="11" ry="6" fill="url(#' + u + 'fur)" stroke="#7a6a5a" stroke-width="2"/>';
    // くびの すず
    b += '<path d="M112 146 Q132 152 152 146" stroke="#d84a3a" stroke-width="3.6" fill="none"/><circle cx="132" cy="150" r="4.6" fill="#f6c84a" stroke="#a8760e" stroke-width="1.2"/>';
    b += '<!--/C-->';
    // Zzz
    b += '<g fill="#ffffff" stroke="#6a7ab0" stroke-width="1.2" font-family="sans-serif" font-weight="bold"><text x="182" y="98" font-size="15">z</text><text x="198" y="80" font-size="19">z</text><text x="216" y="58" font-size="24">Z</text></g>';
    b += stars([[70, 70, 6], [90, 106, 3.4], [222, 96, 5], [120, 56, 4], [254, 132, 3.2]], '#fff6c8');
    return { defs: d, body: b };
  }

  // ======================================================================
  // 26 らいじゅうっこ（うつのみや）
  // ======================================================================
  function artRaiju(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#3a3a78'], [0.5, '#7a6aa8'], [1, '#e6c8b8']]) +
      rad(u + 'fur', [[0, '#ffffff'], [0.55, '#e4e0fa'], [1, '#a8a4d8']], 0.36, 0.3, 0.8) +
      lin(u + 'bolt', [[0, '#ffffff'], [0.5, '#fff27a'], [1, '#ffc414']]) +
      lin(u + 'cl', [[0, '#8e88b8'], [1, '#5a5488']]) +
      lin(u + 'field', [[0, '#7aa65a'], [1, '#3f6a3a']]) +
      lin(u + 'gnd', [[0, '#6a8a4a'], [1, '#3a5a30']]) +
      auraDef(u, '#fffbd0', '#ffe066');
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    // 遠く：なんたいさんの かげ と いなずま
    b += H.far(u, H.ridge([[0, 110], [50, 96], [100, 70], [140, 92], [200, 84], [260, 98], [300, 92]], 140, '#4a4a7a') +
      '<path d="M54 20 L46 48 L56 48 L44 80" stroke="#fff6a0" stroke-width="3" fill="none" stroke-linejoin="round"/>', 80, 60);
    // かみなり ぐも
    b += H.cloud(60, 24, 1.6, '#5a5488', 0.95) + H.cloud(244, 20, 1.8, '#5a5488', 0.95) + H.cloud(150, 10, 1.4, '#6a6498', 0.9);
    b += '<path d="M236 36 L226 62 L238 62 L224 96" stroke="url(#' + u + 'bolt)" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
    // 中ほど：たんぼ と みや
    var m = H.ridge([[0, 128], [100, 120], [200, 126], [300, 118]], 172, '#5f8a4a');
    for (var k = 0; k < 6; k++) m += '<path d="M0 ' + (136 + k * 6) + ' C100 ' + (132 + k * 6) + ' 200 ' + (132 + k * 6) + ' 300 ' + (136 + k * 6) + '" stroke="#86b064" stroke-width="2"/>';
    m += '<g transform="translate(46 126)"><rect x="-16" y="-12" width="3" height="16" fill="#c03a2a"/><rect x="13" y="-12" width="3" height="16" fill="#c03a2a"/><path d="M-22 -14 H22 L20 -10 H-20 Z" fill="#c03a2a"/><rect x="-18" y="-8" width="36" height="2.4" fill="#c03a2a"/></g>';
    b += H.mid(u, m);
    // 手前
    b += '<path d="M0 162 C80 154 220 154 300 161 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    b += H.tufts([[30, 196], [60, 204], [242, 194], [274, 202]], '#8ac060');
    // ---- いきもの（かみなりの こ）----
    var cx = 150;
    b += aura(u, cx, 124, 90, 70);
    var tail = '<g>' + H.cloud(206, 150, 1.1, '#6a6aa8') + H.cloud(206, 148, 1.0, '#e8e6fa') + H.cloud(220, 128, 0.8, '#6a6aa8') + H.cloud(220, 127, 0.72, '#f6f4ff') + '</g>';
    var ears = '<ellipse cx="114" cy="98" rx="13" ry="11" fill="url(#' + u + 'fur)" stroke="#5a5a98" stroke-width="2.4"/><ellipse cx="114" cy="99" rx="7" ry="5.5" fill="#ffc6dc"/>' +
      '<ellipse cx="186" cy="98" rx="13" ry="11" fill="url(#' + u + 'fur)" stroke="#5a5a98" stroke-width="2.4"/><ellipse cx="186" cy="99" rx="7" ry="5.5" fill="#ffc6dc"/>';
    var head2 = '<path d="M150 74 L140 96 L150 94 L144 108 L162 86 L152 88 L158 74 Z" fill="url(#' + u + 'bolt)" stroke="#b87a0a" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M128 96 C134 90 140 92 142 96 M158 96 C162 90 170 90 174 96" stroke="#ffffff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>';
    // たいこ（いかずちの たいこ）
    var front = '<g transform="translate(150 174)"><ellipse cx="0" cy="0" rx="20" ry="8" fill="#f2e2b8" stroke="#6a3a1a" stroke-width="1.8"/><path d="M-20 0 V8 C-20 14 20 14 20 8 V0" fill="#c03a2a" stroke="#6a3a1a" stroke-width="1.8"/>' +
      '<circle cx="-12" cy="8" r="1.4" fill="#f6d04a"/><circle cx="0" cy="10" r="1.4" fill="#f6d04a"/><circle cx="12" cy="8" r="1.4" fill="#f6d04a"/>' +
      '<path d="M-4 -3 a4 4 0 1 1 4 4" stroke="#c03a2a" stroke-width="1.6" fill="none"/></g>' + paws(150, 166, 22, u + 'fur', '#5a5a98');
    b += critter(u, { cx: cx, cy: 124, hrx: 42, hry: 34, brx: 30, bry: 24, bdy: 44, fur: u + 'fur', line: '#5a5a98', behind: tail, ears: ears,
      belly: '#ffffff', head2: head2, faceO: { gap: 17, r: 7.5, mouth: 'open', my: 15, mc: '#4a4a7a', cdx: 29, cdy: 11 }, fy: -2, front: front, shadowCol: '#1a2a1a' });
    b += stars([[84, 92, 6], [214, 140, 4], [96, 150, 3.4], [118, 66, 4.4], [252, 74, 3.4]], '#fff6a0');
    return { defs: d, body: b };
  }

  // ======================================================================
  // 27 みずうみはくちょう（にっこう・ちゅうぜんじこ）
  // ======================================================================
  function artHakucho(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#7cc0ee'], [0.6, '#dff0f6'], [1, '#f6f0e2']]) +
      rad(u + 'fur', [[0, '#ffffff'], [0.6, '#f4f8fc'], [1, '#c6d4e6']], 0.36, 0.3, 0.8) +
      lin(u + 'lake', [[0, '#7ac4e0'], [0.5, '#3f9ac4'], [1, '#2a6a9a']]) +
      lin(u + 'beak', [[0, '#ffb04a'], [1, '#e0701a']]) +
      lin(u + 'mtn', [[0, '#7a8ac4'], [1, '#9aaad4']]) +
      rad(u + 'crown', [[0, '#e8fbff'], [1, '#8fd8f2']], 0.4, 0.3, 0.8) +
      auraDef(u, '#ffffff', '#bfe8ff');
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.cloud(54, 30, 0.9, '#ffffff', 0.9) + H.cloud(262, 22, 0.7, '#ffffff', 0.8);
    // 遠く：なんたいさん
    b += H.far(u, '<path d="M50 116 C80 100 110 72 140 56 C150 50 166 50 176 58 C200 76 230 100 270 116 Z" fill="url(#' + u + 'mtn)"/>' +
      '<path d="M240 104 C254 96 270 96 290 104 L300 116 H232 Z" fill="#8a9ac8"/>', 80, 50);
    // 中ほど：こうようの きし
    var m = H.ridge([[0, 104], [50, 96], [100, 112], [200, 114], [250, 98], [300, 104]], 128, '#8aa66a');
    [[10, 100, '#e86a3a'], [36, 96, '#f2b23a'], [62, 104, '#d84a2a'], [86, 110, '#f29a3a'], [214, 110, '#f2b23a'], [240, 100, '#e86a3a'], [266, 96, '#d84a2a'], [292, 102, '#f29a3a']].forEach(function (t) { m += H.bush(t[0], t[1], 12, t[2], t[2]); });
    m += '<rect x="0" y="122" width="300" height="50" fill="url(#' + u + 'lake)"/>';
    m += '<path d="M50 122 C100 130 130 146 158 152 C190 146 222 130 270 122 Z" fill="#9aaad4" opacity="0.3"/>';
    b += H.mid(u, m);
    // 手前：みずうみ と ひかり
    b += '<path d="M0 150 H300 V210 H0 Z" fill="url(#' + u + 'lake)"/>';
    b += '<g stroke="#ffffff" stroke-linecap="round" opacity="0.7"><path d="M20 168 h30 M240 172 h40 M30 194 h20 M250 198 h26" stroke-width="2"/></g>';
    b += '<g transform="translate(44 176)"><path d="M-18 0 H18 L14 8 H-14 Z" fill="#8a5a32"/><path d="M-6 0 V-20 L10 -4 Z" fill="#fbf6e8" stroke="#8a7a5a" stroke-width="0.8"/></g>';
    // ---- いきもの（はくちょう）----
    var cx = 150;
    b += aura(u, cx, 130, 92, 64);
    b += '<ellipse cx="' + cx + '" cy="178" rx="70" ry="8" fill="none" stroke="#ffffff" stroke-width="2.4" opacity="0.7"/>';
    b += '<!--C-->';
    // はね（うしろ）
    b += '<path d="M150 150 C120 140 96 118 92 92 C106 104 120 108 128 108 C116 98 112 88 112 78 C126 96 140 104 150 120 Z" fill="url(#' + u + 'fur)" stroke="#8aa0bc" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M150 150 C180 140 204 118 208 92 C194 104 180 108 172 108 C184 98 188 88 188 78 C174 96 160 104 150 120 Z" fill="url(#' + u + 'fur)" stroke="#8aa0bc" stroke-width="2.2" stroke-linejoin="round"/>';
    // からだ
    b += '<path d="M96 160 C96 140 120 128 150 128 C186 128 208 142 212 158 C200 176 120 178 96 160 Z" fill="url(#' + u + 'fur)" stroke="#8aa0bc" stroke-width="2.6"/>';
    b += '<path d="M120 152 q10 -6 20 0 M150 156 q10 -6 20 0 M176 150 q8 -5 16 0" stroke="#c6d4e6" stroke-width="1.6" fill="none"/>';
    // くび と あたま
    b += '<path d="M142 140 C136 122 140 108 145 100 L157 100 C154 110 154 124 158 140 Z" fill="url(#' + u + 'fur)" stroke="#8aa0bc" stroke-width="2.4"/>';
    b += '<ellipse cx="150" cy="94" rx="24" ry="20" fill="url(#' + u + 'fur)" stroke="#8aa0bc" stroke-width="2.4"/>';
    b += '<path d="M144 101 C148 98 152 98 156 101 C155 106 152 108 150 108 C148 108 145 106 144 101 Z" fill="url(#' + u + 'beak)" stroke="#9a4a0a" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="150" cy="99.5" rx="4" ry="2" fill="#3a3a3a"/>';
    // ティアラ（みずの しずく）
    b += '<path d="M134 76 L138 68 L144 74 L150 64 L156 74 L162 68 L166 76 Z" fill="url(#' + u + 'crown)" stroke="#4aa0c8" stroke-width="1.6" stroke-linejoin="round"/><circle cx="150" cy="70" r="2.6" fill="#ffffff"/>';
    b += hl(u, 140, 82, 8, 3.4, -24, 0.9);
    b += H.eye(u, 140, 92, 5.5) + H.eye(u, 160, 92, 5.5) + H.cheek(u, 132, 102, 6, 4, '#ff8fa3', 0.7) + H.cheek(u, 168, 102, 6, 4, '#ff8fa3', 0.7);
    b += '<!--/C-->';
    b += stars([[86, 70, 6], [216, 64, 6], [232, 104, 3.4], [70, 120, 3.6], [180, 44, 4]], '#ffffff');
    return { defs: d, body: b };
  }

  // ======================================================================
  // 28 ふじあかり（あしかが）
  // ======================================================================
  function artFuji(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#1a1f4a'], [0.55, '#3a2f6e'], [1, '#6a4a8a']]) +
      rad(u + 'fur', [[0, '#ffffff'], [0.55, '#f0e2ff'], [1, '#bfa2e6']], 0.36, 0.3, 0.8) +
      rad(u + 'glow', [[0, '#fbf0ff'], [0.5, '#c9a2f2'], [1, '#8a5ac8']], 0.4, 0.3, 0.8) +
      rad(u + 'lant', [[0, '#fff6c8'], [0.6, '#ffc24a'], [1, '#e07a1a']], 0.5, 0.4, 0.7) +
      lin(u + 'gnd', [[0, '#3a2f5a'], [1, '#1a1530']]) +
      lin(u + 'pond', [[0, '#5a4a9a'], [1, '#2a2050']]) +
      auraDef(u, '#ffffff', '#d6b4ff');
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    // 遠く：ほし と つき
    for (var s = 0; s < 22; s++) b += '<circle cx="' + ((s * 47) % 300) + '" cy="' + (8 + (s * 29) % 60) + '" r="' + (0.8 + (s % 3) * 0.5) + '" fill="#ffffff" opacity="' + (0.5 + (s % 3) * 0.2) + '"/>';
    b += '<circle cx="250" cy="34" r="16" fill="#fff6d6"/><circle cx="256" cy="30" r="14" fill="#2a2a5a" opacity="0.25"/>';
    b += H.far(u, H.ridge([[0, 108], [80, 96], [160, 104], [240, 94], [300, 100]], 130, '#2a2550'), 80, 40);
    // 中ほど：ふじだなの はしら と ひかる ふじ
    var m = '<path d="M0 60 H300" stroke="#4a3a2a" stroke-width="5"/><path d="M30 60 V160 M270 60 V160" stroke="#4a3a2a" stroke-width="5"/>';
    function fuji(x, y, len, c) {
      var h = '';
      for (var i = 0; i < len; i++) {
        var r = 4.4 - i * 0.18;
        h += '<circle cx="' + f1(x + Math.sin(i * 1.3) * 2.4) + '" cy="' + (y + i * 6) + '" r="' + f1(r) + '" fill="' + c + '"/>';
      }
      return h;
    }
    for (var k = 0; k < 14; k++) m += fuji(8 + k * 22, 62, 9 + (k * 5) % 7, ['#c9a2f2', '#e0c8ff', '#a87ae0', '#f0e2ff'][k % 4]);
    m += '<path d="M0 60 C40 70 80 54 120 66 C160 74 200 56 240 66 C270 72 290 62 300 64" stroke="#5a8a4a" stroke-width="7" fill="none" opacity="0.8"/>';
    b += H.mid(u, '<g opacity="0.95">' + m + '</g>');
    // 手前：いけ と ちょうちん
    b += '<path d="M0 160 C80 154 220 154 300 160 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    b += '<ellipse cx="150" cy="190" rx="110" ry="14" fill="url(#' + u + 'pond)"/>';
    for (var q = 0; q < 8; q++) b += '<ellipse cx="' + (60 + q * 26) + '" cy="' + (188 + (q % 2) * 4) + '" rx="8" ry="1.6" fill="#d6b4ff" opacity="0.6"/>';
    function lant(x, y) {
      return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 -26 V-14" stroke="#2a2018" stroke-width="2"/><circle r="22" fill="#ffc24a" opacity="0.25" filter="url(#' + u + 'fG)"/>' +
        '<ellipse rx="10" ry="13" fill="url(#' + u + 'lant)" stroke="#8a3a0a" stroke-width="1.4"/><path d="M-10 -4 H10 M-10 4 H10" stroke="#c4600a" stroke-width="0.8"/>' +
        '<rect x="-5" y="-16" width="10" height="4" fill="#2a2018"/><rect x="-5" y="12" width="10" height="4" fill="#2a2018"/></g>';
    }
    b += lant(30, 176) + lant(270, 176);
    // ---- いきもの（ふじの せい）----
    var cx = 150;
    b += aura(u, cx, 118, 96, 76);
    b += shadow(u, cx, 186, 40, 5, '#0a0820', 0.5) + '<!--C-->';
    // はね（すけた ちょう）
    b += '<g opacity="0.85"><path d="M128 118 C100 90 78 96 82 118 C84 134 106 140 126 130 Z" fill="url(#' + u + 'glow)" stroke="#e0c8ff" stroke-width="1.6"/>' +
      '<path d="M172 118 C200 90 222 96 218 118 C216 134 194 140 174 130 Z" fill="url(#' + u + 'glow)" stroke="#e0c8ff" stroke-width="1.6"/>' +
      '<path d="M130 134 C110 144 104 162 118 166 C130 168 134 152 134 140 Z" fill="url(#' + u + 'glow)" stroke="#e0c8ff" stroke-width="1.4"/>' +
      '<path d="M170 134 C190 144 196 162 182 166 C170 168 166 152 166 140 Z" fill="url(#' + u + 'glow)" stroke="#e0c8ff" stroke-width="1.4"/></g>';
    // ドレス（ふじの 花ぶさ）
    var dress = '';
    for (var r = 0; r < 5; r++) for (var c = 0; c <= r + 1; c++) {
      var dx = (c - (r + 1) / 2) * 11;
      dress += '<circle cx="' + f1(cx + dx) + '" cy="' + (136 + r * 9) + '" r="' + (7 - r * 0.2) + '" fill="url(#' + u + 'glow)" stroke="#8a5ac8" stroke-width="1.2"/>';
    }
    b += dress;
    b += '<ellipse cx="' + cx + '" cy="104" rx="30" ry="27" fill="url(#' + u + 'fur)" stroke="#8a5ac8" stroke-width="2.4"/>';
    // かみかざりの ふじと は
    b += '<path d="M122 92 C126 72 174 72 178 92 C170 84 160 82 150 84 C140 82 130 84 122 92 Z" fill="#a87ae0" stroke="#6a3aa8" stroke-width="1.6"/>' +
      '<ellipse cx="128" cy="80" rx="9" ry="4" fill="#5a9a4a" transform="rotate(-30 128 80)"/><ellipse cx="172" cy="80" rx="9" ry="4" fill="#5a9a4a" transform="rotate(30 172 80)"/>' +
      fuji(124, 92, 5, '#e0c8ff') + fuji(176, 92, 5, '#e0c8ff');
    b += hl(u, 138, 92, 8, 3.2, -24, 0.85);
    b += face(u, cx, 106, { gap: 12, r: 6, mouth: 'smile', my: 11, mc: '#6a3aa8', cdx: 20, cdy: 9 });
    b += '<!--/C-->';
    b += stars([[76, 82, 5], [224, 84, 5], [200, 150, 3.6], [96, 150, 3.4], [150, 52, 4.4]], '#fbf0ff');
    return { defs: d, body: b };
  }

  // ======================================================================
  // 30 ほうおうのひな（にっこう）★★★★
  // ======================================================================
  function artHouou(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#4a6ac8'], [0.35, '#f29a8a'], [0.65, '#ffd27a'], [1, '#fff2c8']]) +
      rad(u + 'fur', [[0, '#fff2dc'], [0.5, '#ff9a5a'], [1, '#d8401a']], 0.36, 0.3, 0.8) +
      rad(u + 'sun', [[0, '#ffffff'], [0.4, '#fff2a8'], [1, '#ffb84a']], 0.5, 0.5, 0.5) +
      lin(u + 'mtn', [[0, '#7a5a8a'], [1, '#c48a8a']]) +
      lin(u + 'roof', [[0, '#3a3a42'], [1, '#1a1a22']]) +
      lin(u + 'red', [[0, '#e0483a'], [1, '#9a2418']]) +
      lin(u + 't1', [[0, '#ff6a8a'], [1, '#ffb84a']], 0, 0, 1, 1) + lin(u + 't2', [[0, '#5ad0a0'], [1, '#4a8ae0']], 0, 0, 1, 1) + lin(u + 't3', [[0, '#a87ae0'], [1, '#ff6a8a']], 0, 0, 1, 1) +
      rad(u + 'crest', [[0, '#fffbe0'], [1, '#f2b21c']], 0.4, 0.3, 0.8) +
      auraDef(u, '#ffffff', '#ffe08a');
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    // あさひの ひかり
    var rays = '<g class="ns" opacity="0.35">';
    for (var k = 0; k < 18; k++) {
      var a = k * 20 * Math.PI / 180;
      rays += '<path d="M150 70 L' + f1(150 + Math.cos(a - 0.08) * 260) + ' ' + f1(70 + Math.sin(a - 0.08) * 260) + ' L' + f1(150 + Math.cos(a + 0.08) * 260) + ' ' + f1(70 + Math.sin(a + 0.08) * 260) + ' Z" fill="#fff6c8"/>';
    }
    b += rays + '</g>';
    // 遠く：なんたいさん と あさひ
    b += '<circle cx="150" cy="70" r="34" fill="url(#' + u + 'sun)"/>';
    b += H.far(u, '<path d="M20 120 C70 94 112 66 150 56 C188 66 230 94 280 120 Z" fill="url(#' + u + 'mtn)"/>', 86, 50);
    // くも（金いろの ふち）
    b += H.cloud(54, 64, 1.3, '#fff0e0', 0.95) + H.cloud(250, 54, 1.2, '#fff0e0', 0.95);
    // 中ほど：とうしょうぐうの もん（ようめいもん ふう の 金と 赤）
    var m = H.ridge([[0, 130], [100, 124], [200, 128], [300, 122]], 172, '#7a8a5a');
    [20, 280].forEach(function (x) {
      m += '<g transform="translate(' + x + ' 0)"><rect x="-22" y="104" width="44" height="40" fill="url(#' + u + 'red)"/><rect x="-22" y="104" width="44" height="6" fill="#f2c84a"/>' +
        '<path d="M-34 104 C-24 98 -12 92 0 90 C12 92 24 98 34 104 Z" fill="url(#' + u + 'roof)"/><rect x="-6" y="118" width="12" height="26" fill="#2a1a12"/>' +
        '<path d="M-20 112 h40" stroke="#ffffff" stroke-width="1.4" stroke-dasharray="3 2"/></g>';
    });
    b += H.mid(u, m);
    // 手前：くもの うみ
    b += '<g filter="url(#' + u + 'fM)"><ellipse cx="40" cy="186" rx="70" ry="22" fill="#ffffff"/><ellipse cx="150" cy="196" rx="90" ry="22" fill="#fff6ec"/><ellipse cx="262" cy="186" rx="70" ry="22" fill="#ffffff"/></g>';
    b += '<path d="M0 194 C60 180 100 190 150 186 C200 182 240 190 300 180 V210 H0 Z" fill="#fff8f0"/>';
    // ---- いきもの（ほうおうの ひな）----
    var cx = 150;
    b += aura(u, cx, 116, 110, 80);
    b += '<!--C-->';
    // にじいろの おばね
    function plume(dir, g, ang, len) {
      return '<g transform="translate(' + cx + ' 150) rotate(' + ang + ')"><path d="M0 0 C' + (dir * 10) + ' -20 ' + (dir * 16) + ' -' + (len - 20) + ' ' + (dir * 4) + ' -' + len + ' C' + (dir * 20) + ' -' + (len - 14) + ' ' + (dir * 28) + ' -' + (len - 30) + ' ' + (dir * 20) + ' -8 Z" fill="url(#' + u + g + ')" stroke="#a8500a" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<circle cx="' + (dir * 10) + '" cy="-' + (len - 14) + '" r="4.4" fill="#ffffff" opacity="0.85"/><circle cx="' + (dir * 10) + '" cy="-' + (len - 14) + '" r="2.4" fill="#4a8ae0"/></g>';
    }
    b += plume(1, 't1', 70, 96) + plume(-1, 't2', -70, 96) + plume(1, 't3', 48, 104) + plume(-1, 't1', -48, 104) + plume(1, 't2', 100, 80) + plume(-1, 't3', -100, 80);
    // つばさ
    b += '<path d="M118 132 C92 120 76 98 80 80 C92 92 102 96 112 96 C102 88 100 78 102 70 C114 86 124 96 132 116 Z" fill="url(#' + u + 'fur)" stroke="#a8500a" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M182 132 C208 120 224 98 220 80 C208 92 198 96 188 96 C198 88 200 78 198 70 C186 86 176 96 168 116 Z" fill="url(#' + u + 'fur)" stroke="#a8500a" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M86 84 C98 96 108 100 118 104 M196 104 C206 100 214 92 214 84" stroke="#ff8a4a" stroke-width="2" fill="none"/>';
    // からだ と あたま
    b += '<ellipse cx="' + cx + '" cy="152" rx="30" ry="26" fill="url(#' + u + 'fur)" stroke="#a8500a" stroke-width="2.6"/><ellipse cx="' + cx + '" cy="156" rx="18" ry="16" fill="#ffe6b8"/>';
    // とさか
    b += '<path d="M150 82 C144 66 150 54 160 50 C156 60 158 66 164 70 C164 60 172 54 180 56 C172 62 170 72 166 84 Z" fill="url(#' + u + 'crest)" stroke="#c4500a" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<path d="M146 84 C138 72 128 70 120 72 C128 76 132 82 134 88 Z" fill="url(#' + u + 'crest)" stroke="#c4500a" stroke-width="1.8"/>';
    b += '<ellipse cx="' + cx + '" cy="112" rx="36" ry="32" fill="url(#' + u + 'fur)" stroke="#a8500a" stroke-width="2.6"/>';
    b += hl(u, 134, 94, 11, 4.4, -24, 0.9);
    b += face(u, cx, 112, { gap: 15, r: 7, mouth: 'none', cdx: 25, cdy: 11 });
    b += '<path d="M144 122 L156 122 L150 130 Z" fill="#f6c43a" stroke="#a8500a" stroke-width="1.4" stroke-linejoin="round"/>';
    // ひたいの たま
    b += '<circle cx="150" cy="92" r="4.4" fill="#4ac0e0" stroke="#ffffff" stroke-width="1.4"/>';
    b += '<path d="M136 176 v6 M142 176 v6 M158 176 v6 M164 176 v6" stroke="#e07a1a" stroke-width="3" stroke-linecap="round"/>';
    b += '<!--/C-->';
    b += stars([[70, 100, 6], [230, 104, 6], [104, 40, 4.4], [200, 36, 4.4], [56, 150, 3.6], [246, 150, 3.6], [150, 24, 3.4]], '#ffffff');
    return { defs: d, body: b };
  }

  T.add([
    { no: 25, id: 'nemurinyan', name: 'ねむりにゃん', star: 3, type: 'まち', area: 'にっこう', areaKanji: '日光（東照宮）',
      desc: 'きんの はりの うえで いつも すやすや。ねがおを みると しあわせに なれる。', art: artNemuri },
    { no: 26, id: 'raijuukko', name: 'らいじゅうっこ', star: 3, type: 'やま', area: 'うつのみや', areaKanji: '宇都宮',
      desc: 'かみなりぐもに のって やってくる。たいこを たたくと ぴかっと ひかる。', art: artRaiju },
    { no: 27, id: 'mizuumihakuchou', name: 'みずうみはくちょう', star: 3, type: 'かわ', area: 'にっこう', areaKanji: '日光（中禅寺湖）',
      desc: 'ちゅうぜんじこの おひめさま。みずの ティアラが きらきら ひかる。', art: artHakucho },
    { no: 28, id: 'fujiakari', name: 'ふじあかり', star: 3, type: 'はな', area: 'あしかが', areaKanji: '足利',
      desc: 'よるの ふじだなで ひかる ようせい。むらさきの ひかりで みちを てらす。', art: artFuji },
    { no: 30, id: 'houounohina', name: 'ほうおうのひな', star: 4, type: 'やま', area: 'にっこう', areaKanji: '日光',
      desc: 'あさひと いっしょに うまれた。にじいろの はねで しあわせを はこぶ。', art: artHouou }
  ]);
})();
