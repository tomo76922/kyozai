// たからばこの カード：★（9〜14ばん）。絵は すべて オリジナルの SVG。きまりは README の「カードの 絵の きまり」
(function () {
  'use strict';
  var T = window.TAKARA_CARDS;
  if (!T || !T.h.critter) return;
  var H = T.h, f1 = H.f1, lin = H.lin, rad = H.rad, face = H.face, hl = H.hl, sparkle = H.sparkle, shadow = H.shadow, critter = H.critter, paws = H.paws;

  // ======================================================================
  // 9 らーめんこぶた（さの）
  // ======================================================================
  function artRamen(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#9dcdf0'], [0.6, '#f1e9dc'], [1, '#f8dcb6']]) +
      rad(u + 'fur', [[0, '#fff0f2'], [0.55, '#f8bccb'], [1, '#e58aa2']], 0.36, 0.3, 0.8) +
      rad(u + 'bowl', [[0, '#ff7a6a'], [0.6, '#d9352a'], [1, '#8f1a14']], 0.4, 0.2, 0.9) +
      lin(u + 'soup', [[0, '#e8b06a'], [1, '#b8742e']]) +
      lin(u + 'noodle', [[0, '#fff6c8'], [1, '#f0d27a']]) +
      lin(u + 'wood', [[0, '#c48a52'], [1, '#86542a']]) +
      lin(u + 'noren', [[0, '#3c5a9a'], [1, '#23386a']]);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[0, 104], [60, 92], [120, 100], [180, 88], [240, 98], [300, 92]], 140, '#adbcd0'), 80, 60);
    // 中ほど：さのの まちの らーめんや
    var m = '<rect x="0" y="80" width="300" height="90" fill="#d8c4a4"/>' +
      '<path d="M-6 84 L150 60 L306 84 Z" fill="#5a4a46"/><rect x="0" y="84" width="300" height="8" fill="#47393a"/>';
    for (var i = 0; i < 5; i++) {
      var x = 14 + i * 58;
      m += '<path d="M' + x + ' 96 h46 v30 c-4 3 -8 3 -12 0 c-4 3 -8 3 -12 0 c-4 3 -8 3 -12 0 c-4 3 -8 3 -10 0 Z" fill="url(#' + u + 'noren)"/>' +
        '<circle cx="' + (x + 23) + '" cy="110" r="7" fill="none" stroke="#ffffff" stroke-width="2.4" opacity="0.9"/>';
    }
    [40, 260].forEach(function (x) {
      m += '<circle cx="' + x + '" cy="140" r="14" fill="#ffb36b" opacity="0.5"/><ellipse cx="' + x + '" cy="140" rx="8" ry="10" fill="#e8453c"/>';
    });
    m += '<rect x="0" y="150" width="300" height="20" fill="#a89070"/>';
    b += H.mid(u, m);
    // 手前：カウンター
    b += '<rect y="164" width="300" height="46" fill="url(#' + u + 'wood)"/><path d="M0 165 H300" stroke="#e2aa70" stroke-width="2"/>';
    // らーめんの どんぶり
    var bx = 222, by = 176;
    b += shadow(u, bx, by + 22, 54, 6, '#3a1d0c', 0.45);
    b += '<path d="M' + (bx - 50) + ' ' + by + ' C' + (bx - 48) + ' ' + (by + 26) + ' ' + (bx - 24) + ' ' + (by + 30) + ' ' + bx + ' ' + (by + 30) + ' C' + (bx + 24) + ' ' + (by + 30) + ' ' + (bx + 48) + ' ' + (by + 26) + ' ' + (bx + 50) + ' ' + by + ' Z" fill="url(#' + u + 'bowl)" stroke="#6a120e" stroke-width="2"/>' +
      '<path d="M' + (bx - 42) + ' ' + (by + 8) + ' h8 v6 h-8 M' + (bx - 26) + ' ' + (by + 12) + ' h8 v6 h-8 M' + (bx - 10) + ' ' + (by + 14) + ' h8 v6 h-8 M' + (bx + 6) + ' ' + (by + 14) + ' h8 v6 h-8 M' + (bx + 22) + ' ' + (by + 12) + ' h8 v6 h-8" stroke="#fff2c8" stroke-width="1.6" fill="none"/>' +
      '<ellipse cx="' + bx + '" cy="' + by + '" rx="50" ry="11" fill="url(#' + u + 'soup)" stroke="#6a120e" stroke-width="2"/>';
    for (var k = -4; k <= 4; k++) b += '<path d="M' + (bx + k * 9 - 6) + ' ' + (by + 2) + ' q3 -5 6 0 t6 0" stroke="url(#' + u + 'noodle)" stroke-width="3" fill="none" stroke-linecap="round"/>';
    b += '<circle cx="' + (bx + 22) + '" cy="' + (by - 2) + '" r="8" fill="#fff6f0" stroke="#e0c8c0" stroke-width="1"/><path d="M' + (bx + 18) + ' ' + (by - 2) + ' q4 -4 8 0 q-4 4 -6 0" stroke="#f06a8a" stroke-width="1.8" fill="none"/>' +
      '<path d="M' + (bx - 34) + ' ' + (by - 6) + ' l14 -12 l8 10 l-14 12 Z" fill="#1f3020"/>' +
      '<ellipse cx="' + (bx + 2) + '" cy="' + (by - 1) + '" rx="10" ry="5" fill="#c9845a" stroke="#8a4a2a" stroke-width="1"/>' +
      '<circle cx="' + (bx - 12) + '" cy="' + (by + 3) + '" r="2" fill="#7fc25a"/><circle cx="' + (bx - 6) + '" cy="' + (by + 5) + '" r="2" fill="#7fc25a"/><circle cx="' + (bx + 34) + '" cy="' + (by + 3) + '" r="2" fill="#7fc25a"/>';
    b += '<g fill="none" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round" opacity="0.55" filter="url(#' + u + 'fM)">' +
      '<path d="M206 158 C198 148 212 140 204 130 C198 122 208 116 204 108"/><path d="M236 158 C244 148 230 140 240 130 C246 122 236 114 242 106"/></g>';
    // ---- いきもの（こぶた）----
    var tail = '<path d="M146 178 C160 176 164 166 156 164 C150 164 152 172 158 170" stroke="#c96a86" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M146 178 C160 176 164 166 156 164 C150 164 152 172 158 170" stroke="url(#' + u + 'noodle)" stroke-width="4" fill="none" stroke-linecap="round"/>';
    var ears = '<path d="M84 104 L80 82 L104 96 Z" fill="url(#' + u + 'fur)" stroke="#b85a76" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M136 104 L140 82 L116 96 Z" fill="url(#' + u + 'fur)" stroke="#b85a76" stroke-width="2.4" stroke-linejoin="round"/>';
    var snout = '<ellipse cx="110" cy="138" rx="14" ry="10" fill="#f9a8bc" stroke="#b85a76" stroke-width="2"/>' +
      '<ellipse cx="105" cy="138" rx="2.6" ry="3.6" fill="#a8445e"/><ellipse cx="115" cy="138" rx="2.6" ry="3.6" fill="#a8445e"/>';
    // はしで めんを もちあげる
    var front = '<path d="M98 172 L150 116 M104 174 L156 120" stroke="#c9884a" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M150 118 C146 132 152 146 146 160 M153 121 C150 134 157 148 152 160 M147 117 C142 130 146 146 140 158" stroke="url(#' + u + 'noodle)" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      paws(110, 172, 14, u + 'fur', '#b85a76');
    b += critter(u, { cx: 110, cy: 126, hrx: 38, hry: 32, brx: 30, bry: 23, bdy: 44, fur: u + 'fur', line: '#b85a76', behind: tail, ears: ears,
      head3: snout, faceO: { gap: 15, r: 6.5, mouth: 'smile', my: 22, mc: '#9a3a56', cdx: 26, cdy: 8, cheek: '#ff6f9a', cheekOp: 0.7 }, fy: -6, front: front, shadowCol: '#3a1d0c' });
    b += sparkle(60, 60, 5.5) + sparkle(170, 70, 6) + sparkle(178, 96, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 10 にっこりひよこ（うつのみや）
  // ======================================================================
  function artNikkori(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#8fcdf2'], [0.6, '#e6f3ee'], [1, '#f7f1d6']]) +
      rad(u + 'fur', [[0, '#fffbe0'], [0.55, '#ffe274'], [1, '#f2b72e']], 0.36, 0.3, 0.8) +
      rad(u + 'pear', [[0, '#f7e3a0'], [0.55, '#d9a65a'], [1, '#9a6a2e']], 0.35, 0.3, 0.8) +
      rad(u + 'flesh', [[0, '#ffffff'], [1, '#f6efcf']], 0.5, 0.3, 0.7) +
      lin(u + 'gnd', [[0, '#a6d680'], [1, '#5c9c43']]);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[0, 110], [70, 98], [140, 106], [210, 94], [300, 104]], 150, '#a9c0d6'), 84, 66);
    // 中ほど：なしだな
    var m = '<path d="M0 134 C80 126 220 126 300 134 V172 H0 Z" fill="#9cc97a"/>';
    m += '<path d="M0 62 H300 M0 74 H300 M30 56 V80 M100 56 V80 M170 56 V80 M240 56 V80" stroke="#8a7a62" stroke-width="1.2" opacity="0.7"/>';
    for (var k = 0; k < 32; k++) m += '<ellipse cx="' + ((k * 41) % 310) + '" cy="' + (60 + (k * 7) % 20) + '" rx="12" ry="6" fill="' + (k % 2 ? '#5f9a48' : '#71ad55') + '"/>';
    [[40, 90], [86, 96], [130, 88], [196, 94], [244, 90], [282, 98], [66, 104], [222, 106]].forEach(function (p) {
      m += '<path d="M' + p[0] + ' 74 V' + (p[1] - 7) + '" stroke="#6a5a42" stroke-width="1"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="url(#' + u + 'pear)"/>';
    });
    [30, 100, 170, 240].forEach(function (x) { m += '<path d="M' + x + ' 76 C' + (x - 2) + ' 100 ' + (x + 3) + ' 120 ' + x + ' 140" stroke="#6a4e36" stroke-width="5" fill="none"/>'; });
    b += H.mid(u, m);
    // 手前
    b += '<path d="M0 160 C80 152 220 152 300 159 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    b += H.tufts([[30, 186], [60, 200], [240, 190], [270, 178], [210, 204]]);
    function pear(x, y, s) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + shadow(u, 0, 14, 16, 3.5, '#2a3a1c', 0.35) +
        '<path d="M0 -16 C8 -16 14 -8 14 2 C14 10 8 15 0 15 C-8 15 -14 10 -14 2 C-14 -8 -8 -16 0 -16 Z" fill="url(#' + u + 'pear)" stroke="#7a5222" stroke-width="1.4"/>' +
        '<path d="M0 -15 C0 -19 2 -22 4 -23" stroke="#5a3a1a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="-5" cy="-6" rx="3" ry="5" fill="#ffffff" opacity="0.45"/>' +
        '<circle cx="5" cy="2" r="0.8" fill="#8a6a3a"/><circle cx="-3" cy="6" r="0.8" fill="#8a6a3a"/><circle cx="7" cy="-6" r="0.8" fill="#8a6a3a"/></g>';
    }
    b += pear(38, 186, 1.1) + pear(262, 190, 1);
    // ---- いきもの（なしの からに すわる ひよこ）----
    var cx = 150;
    b += shadow(u, cx, 198, 52, 6.5, '#2a3a1c', 0.4) + '<!--C-->';
    // なしの した はんぶん（うしろがわ）
    b += '<path d="M100 150 C100 186 124 200 150 200 C176 200 200 186 200 150 Z" fill="url(#' + u + 'pear)" stroke="#7a5222" stroke-width="2.4"/>';
    b += '<ellipse cx="' + cx + '" cy="150" rx="50" ry="10" fill="url(#' + u + 'flesh)" stroke="#c9a86a" stroke-width="1.6"/>';
    // ひよこ
    b += '<ellipse cx="' + cx + '" cy="122" rx="40" ry="38" fill="url(#' + u + 'fur)" stroke="#c98a1a" stroke-width="2.6"/>';
    b += '<path d="M146 86 C142 76 148 70 152 72 C150 78 156 80 158 76 C160 82 156 88 152 86" fill="url(#' + u + 'fur)" stroke="#c98a1a" stroke-width="2" stroke-linejoin="round"/>';
    b += hl(u, 132, 100, 12, 5, -24, 0.9);
    b += face(u, cx, 118, { gap: 15, r: 7, mouth: 'none', cdx: 26, cdy: 12, cheek: '#ff8f7a', cheekOp: 0.7 });
    b += '<path d="M143 128 L157 128 L150 136 Z" fill="#f28c2a" stroke="#b85a14" stroke-width="1.5" stroke-linejoin="round"/>';
    b += '<path d="M112 128 C104 130 102 140 108 144 C114 142 116 136 116 130 Z" fill="url(#' + u + 'fur)" stroke="#c98a1a" stroke-width="2"/>' +
      '<path d="M188 128 C196 130 198 140 192 144 C186 142 184 136 184 130 Z" fill="url(#' + u + 'fur)" stroke="#c98a1a" stroke-width="2"/>';
    // なしの まえがわ（ふちだけ）
    b += '<path d="M100 150 C100 158 124 162 150 162 C176 162 200 158 200 150 C200 186 176 200 150 200 C124 200 100 186 100 150 Z" fill="url(#' + u + 'pear)" stroke="#7a5222" stroke-width="2.4"/>' +
      '<path d="M112 172 C118 186 130 192 142 194" stroke="#ffffff" stroke-width="2.6" fill="none" opacity="0.5" stroke-linecap="round"/>';
    [[128, 178], [166, 184], [180, 170], [146, 190], [116, 166]].forEach(function (p) { b += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.1" fill="#8a6a3a"/>'; });
    b += '<!--/C-->';
    b += sparkle(92, 84, 6) + sparkle(212, 92, 5.5) + sparkle(220, 64, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 11 なかがわあゆ（おおたわら）
  // ======================================================================
  function artAyu(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#7cc6f2'], [0.6, '#d9f0f4'], [1, '#eef7ea']]) +
      lin(u + 'fish', [[0, '#5f8a7a'], [0.35, '#a9c7b8'], [0.6, '#eef5f2'], [1, '#ffffff']]) +
      lin(u + 'water', [[0, '#7fd0e0'], [1, '#2f8fb0']]) +
      lin(u + 'far', [[0, '#8fc2d8'], [1, '#6aaac8']]) +
      lin(u + 'bamboo', [[0, '#d8c48a'], [1, '#a88e52']], 0, 0, 1, 0);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.cloud(70, 30, 0.9, '#ffffff', 0.9) + H.cloud(220, 44, 0.7, '#ffffff', 0.8);
    // 遠く：やみぞの 山
    b += H.far(u, H.ridge([[0, 110], [60, 94], [120, 104], [180, 90], [240, 100], [300, 94]], 140, '#a3b9d2'), 84, 56);
    // 中ほど：かわぎしの 木 と やな
    var m = H.ridge([[0, 120], [70, 112], [150, 118], [230, 110], [300, 116]], 150, '#6aa452');
    [20, 50, 84, 236, 270].forEach(function (x, i) { m += H.bush(x, 108 + (i % 2) * 4, 13, '#5a9548', '#4a7d3c'); });
    m += '<path d="M0 132 C80 128 220 128 300 132 V160 H0 Z" fill="url(#' + u + 'far)"/>';
    // やな（たけの すのこ）
    m += '<path d="M188 146 L262 124 L292 136 L218 160 Z" fill="url(#' + u + 'bamboo)"/>';
    for (var k = 0; k < 9; k++) m += '<path d="M' + (192 + k * 8) + ' ' + (147 - k * 2.4) + ' L' + (222 + k * 8) + ' ' + (159 - k * 2.4) + '" stroke="#8a7240" stroke-width="1"/>';
    m += '<path d="M200 140 V160 M240 128 V150 M280 120 V140" stroke="#7a5a32" stroke-width="2.4"/>';
    b += H.mid(u, m);
    // 手前：かわ と いわ
    b += '<path d="M0 150 C80 146 220 146 300 150 V210 H0 Z" fill="url(#' + u + 'water)"/>';
    b += '<g fill="none" stroke="#ffffff" stroke-linecap="round" opacity="0.6"><path d="M20 168 q10 -4 20 0 t20 0" stroke-width="1.6"/><path d="M220 190 q10 -4 20 0 t20 0" stroke-width="1.6"/><path d="M60 196 q8 -3 16 0" stroke-width="1.4"/><path d="M250 162 q8 -3 16 0" stroke-width="1.4"/></g>';
    b += '<path d="M0 186 C14 176 34 176 46 186 C52 194 50 204 44 210 H0 Z" fill="#7d8a86" stroke="#4a5552" stroke-width="1.6"/><path d="M4 184 C16 176 32 176 42 184 C30 184 16 186 4 190 Z" fill="#8fc46a"/>';
    // しぶき
    var splash = '<g fill="#ffffff" stroke="#8fd8ea" stroke-width="1">';
    [[96, 160, 5], [110, 150, 3.5], [84, 150, 3], [104, 170, 4], [76, 166, 3], [118, 162, 2.6]].forEach(function (p) {
      splash += '<path d="M' + p[0] + ' ' + (p[1] - p[2] * 1.6) + ' C' + (p[0] + p[2]) + ' ' + (p[1] - p[2] * 0.4) + ' ' + (p[0] + p[2]) + ' ' + (p[1] + p[2]) + ' ' + p[0] + ' ' + (p[1] + p[2]) + ' C' + (p[0] - p[2]) + ' ' + (p[1] + p[2]) + ' ' + (p[0] - p[2]) + ' ' + (p[1] - p[2] * 0.4) + ' ' + p[0] + ' ' + (p[1] - p[2] * 1.6) + ' Z"/>';
    });
    b += splash + '</g>';
    b += '<ellipse cx="98" cy="176" rx="30" ry="6" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.8"/>';
    // ---- いきもの（はねる あゆ）----
    b += '<!--C--><g transform="rotate(-18 160 110)">';
    // せびれ・しりびれ・おびれ
    b += '<path d="M150 82 C156 70 172 70 178 82 Z" fill="#7aa595" stroke="#3f6a5c" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M196 106 C214 92 226 88 236 90 C230 104 230 116 236 130 C226 132 214 128 196 114 Z" fill="#8fb8a8" stroke="#3f6a5c" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M200 110 L230 98 M200 110 L230 122" stroke="#d6e8e0" stroke-width="1.4"/>' +
      '<path d="M156 132 C160 142 170 144 176 132 Z" fill="#8fb8a8" stroke="#3f6a5c" stroke-width="1.8"/>';
    // からだ
    b += '<path d="M96 110 C100 88 130 80 160 82 C182 84 198 96 202 110 C198 124 182 136 160 138 C130 140 100 132 96 110 Z" fill="url(#' + u + 'fish)" stroke="#3f6a5c" stroke-width="2.6"/>';
    b += '<ellipse cx="148" cy="96" rx="9" ry="5" fill="#f5c842" opacity="0.95"/>';
    b += '<path d="M134 88 C132 100 132 120 136 134" stroke="#3f6a5c" stroke-width="1.8" fill="none" opacity="0.7"/>';
    for (var r = 0; r < 4; r++) b += '<path d="M' + (152 + r * 10) + ' 108 q4 4 0 8" stroke="#b9d2c8" stroke-width="1.2" fill="none"/>';
    b += hl(u, 140, 90, 22, 4, -6, 0.8);
    b += '<path d="M116 124 C122 130 130 132 138 132" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.7"/>';
    // かお
    b += H.eye(u, 116, 104, 7) + H.cheek(u, 120, 118, 8, 5, '#ff9fb2', 0.7);
    b += '<path d="M98 112 Q102 116 106 114" stroke="#3f6a5c" stroke-width="2" fill="none" stroke-linecap="round"/>';
    b += '<path d="M146 124 C150 132 158 134 162 128" fill="#8fb8a8" stroke="#3f6a5c" stroke-width="1.8"/>';
    b += '</g><!--/C-->';
    b += sparkle(70, 90, 6) + sparkle(230, 70, 6) + sparkle(56, 130, 3.4) + sparkle(250, 120, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 12 えすえるねこ（もおか）
  // ======================================================================
  function artSL(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#8fcbf2'], [0.6, '#e8f2f2'], [1, '#fbf4dc']]) +
      rad(u + 'fur', [[0, '#fff0d8'], [0.55, '#f6b45e'], [1, '#d4782a']], 0.36, 0.3, 0.8) +
      lin(u + 'cap', [[0, '#5a7ab8'], [1, '#2a3e72']]) +
      lin(u + 'gnd', [[0, '#a7d07c'], [1, '#5f9a44']]) +
      lin(u + 'loco', [[0, '#4a4a54'], [1, '#18181e']]);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[0, 108], [60, 96], [140, 104], [200, 92], [300, 102]], 140, '#a8bdd4'), 84, 56);
    // 中ほど：さくら と SL
    var m = '<path d="M0 120 C80 114 220 114 300 120 V170 H0 Z" fill="#9bcf72"/>';
    [10, 50, 92, 210, 250, 290].forEach(function (x, i) { m += '<path d="M' + x + ' 116 V100" stroke="#7a5a44" stroke-width="3"/>' + H.bush(x, 92 + (i % 2) * 4, 14, '#f7c4d4', '#f0a8c0'); });
    m += '<rect x="0" y="118" width="300" height="5" fill="#a08870"/><path d="M0 117 H300" stroke="#7a6a5a" stroke-width="1.4"/>';
    // SL（くろい きかんしゃ）
    m += '<g transform="translate(22 88)">' +
      '<rect x="0" y="8" width="50" height="22" rx="4" fill="url(#' + u + 'loco)"/><rect x="38" y="0" width="22" height="30" rx="2" fill="url(#' + u + 'loco)"/>' +
      '<rect x="42" y="4" width="14" height="10" fill="#ffd77a"/><rect x="8" y="-2" width="8" height="12" fill="#2a2a30"/>' +
      '<circle cx="2" cy="19" r="5" fill="#ffe27a"/><rect x="-4" y="26" width="66" height="4" fill="#c9302c"/>' +
      '<circle cx="12" cy="32" r="6" fill="#2a2a30" stroke="#c9302c" stroke-width="1.6"/><circle cx="30" cy="32" r="6" fill="#2a2a30" stroke="#c9302c" stroke-width="1.6"/><circle cx="48" cy="32" r="6" fill="#2a2a30" stroke="#c9302c" stroke-width="1.6"/></g>';
    m += '<path d="M34 84 C26 70 38 62 30 50 C24 40 36 30 48 28 C60 26 74 34 82 30" stroke="#ffffff" stroke-width="12" fill="none" opacity="0.85" stroke-linecap="round"/>';
    b += H.mid(u, m);
    // 手前：なのはな
    b += '<path d="M0 150 C80 142 220 142 300 150 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    function nanohana(x, y, s) {
      var h = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 0 V-22" stroke="#4f8a3a" stroke-width="1.8"/>' +
        '<ellipse cx="-5" cy="-8" rx="6" ry="2.4" fill="#5aa043" transform="rotate(-30 -5 -8)"/>';
      [[0, -26], [-5, -23], [5, -23], [-3, -29], [3, -30], [0, -33]].forEach(function (p) { h += H.flower(p[0], p[1], 0.6, '#ffe03a', '#f0b020'); });
      return h + '</g>';
    }
    for (var k = 0; k < 26; k++) b += nanohana((k * 47) % 300 + (k % 3) * 4, 164 + (k * 17) % 44, 0.8 + (k % 4) * 0.12);
    // ---- いきもの（うんてんしの ねこ）----
    var ears = '<path d="M114 108 L110 78 L138 96 Z" fill="url(#' + u + 'fur)" stroke="#8a4a1a" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M118 102 L116 86 L130 96 Z" fill="#ffc4b6"/>' +
      '<path d="M186 108 L190 78 L162 96 Z" fill="url(#' + u + 'fur)" stroke="#8a4a1a" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M182 102 L184 86 L170 96 Z" fill="#ffc4b6"/>';
    var stripes = '<path d="M150 92 v12 M140 94 l2 10 M160 94 l-2 10 M110 124 h10 M110 132 h8 M190 124 h-10 M190 132 h-8" stroke="#c96a22" stroke-width="3" stroke-linecap="round"/>';
    var cap = '<path d="M118 100 C118 80 182 80 182 100 Z" fill="url(#' + u + 'cap)" stroke="#1f2e58" stroke-width="2"/>' +
      '<path d="M120 96 C132 92 168 92 180 96" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.7"/>' +
      '<path d="M114 100 C130 96 170 96 186 100 C176 108 124 108 114 100 Z" fill="#1f2e58"/>' +
      '<circle cx="150" cy="88" r="4.5" fill="#f2c33a" stroke="#8a5a10" stroke-width="1"/>' + hl(u, 132, 86, 7, 2.6, -15, 0.7);
    var scarf = '<path d="M122 158 Q150 168 178 158 L176 166 Q150 176 124 166 Z" fill="#e2433a" stroke="#9a2a22" stroke-width="1.6"/>' +
      '<path d="M164 166 L174 182 L162 180 Z" fill="#e2433a" stroke="#9a2a22" stroke-width="1.4"/>';
    var tail = '<path d="M178 186 C204 186 210 164 200 150" stroke="#8a4a1a" stroke-width="13" fill="none" stroke-linecap="round"/>' +
      '<path d="M178 186 C204 186 210 164 200 150" stroke="#f0a24e" stroke-width="8.5" fill="none" stroke-linecap="round"/>';
    var front = '<path d="M146 134 L154 134 L150 138 Z" fill="#d46a6a"/>' +
      '<path d="M132 138 L114 136 M132 142 L114 144 M168 138 L186 136 M168 142 L186 144" stroke="#8a4a1a" stroke-width="1.2"/>' + scarf;
    b += critter(u, { cx: 150, cy: 128, hrx: 40, hry: 33, brx: 30, bry: 22, bdy: 44, fur: u + 'fur', line: '#8a4a1a', ears: ears, behind: tail,
      belly: '#fff1dc', head2: stripes, head3: cap, noHl: true, faceO: { gap: 16, r: 7, mouth: 'w', my: 12, mc: '#8a4a1a', cdx: 28, cdy: 10 }, fy: 2, front: front });
    b += sparkle(84, 70, 5.5) + sparkle(222, 64, 6) + sparkle(226, 92, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 13 わたらせがも（とちぎし）
  // ======================================================================
  function artKamo(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#9fb7e0'], [0.45, '#f2c9c2'], [0.8, '#fbdcae'], [1, '#fde8c2']]) +
      rad(u + 'sun', [[0, '#fff7d8'], [0.4, '#ffe0a0', 0.8], [1, '#ffd08a', 0]]) +
      rad(u + 'head', [[0, '#9be6b0'], [0.55, '#2f9a6a'], [1, '#14603e']], 0.36, 0.3, 0.8) +
      rad(u + 'body', [[0, '#ffffff'], [0.55, '#e8e2d8'], [1, '#b8ae9e']], 0.36, 0.3, 0.8) +
      lin(u + 'water', [[0, '#c9c2d8'], [0.5, '#9ab0cc'], [1, '#6a86aa']]) +
      lin(u + 'reed', [[0, '#e2c27a'], [1, '#9a7a3e']]);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/><circle cx="220" cy="100" r="60" fill="url(#' + u + 'sun)"/>';
    // 遠く：にっこうの 山なみ（むらさき）
    b += H.far(u, H.ridge([[0, 108], [40, 98], [80, 84], [100, 78], [124, 88], [170, 96], [220, 90], [260, 96], [300, 100]], 130, '#a796bc'), 80, 50);
    // 中ほど：ひろい ゆうすいち と よし
    var m = '<rect x="0" y="118" width="300" height="60" fill="url(#' + u + 'water)"/>' +
      '<path d="M190 120 h60 M200 126 h40 M206 132 h28" stroke="#fff3d0" stroke-width="2" opacity="0.7"/>';
    [[0, 70], [230, 300]].forEach(function (r) {
      for (var x = r[0]; x < r[1]; x += 3) m += '<path d="M' + x + ' 128 L' + (x + ((x * 7) % 5) - 2) + ' ' + (96 + (x * 13) % 18) + '" stroke="url(#' + u + 'reed)" stroke-width="2"/>';
    });
    b += H.mid(u, m);
    // 手前：みず と よし
    b += '<path d="M0 150 H300 V210 H0 Z" fill="url(#' + u + 'water)"/>';
    b += '<g stroke="#ffffff" stroke-linecap="round" fill="none" opacity="0.55"><path d="M20 176 h30 M240 168 h40 M60 198 h24 M226 196 h28" stroke-width="1.6"/></g>';
    function reeds(x0, x1, y) {
      var h = '';
      for (var x = x0; x < x1; x += 5) {
        var tip = y - 50 - ((x * 7) % 22);
        h += '<path d="M' + x + ' ' + y + ' Q' + (x + 2) + ' ' + (y - 30) + ' ' + (x + ((x * 3) % 9) - 4) + ' ' + tip + '" stroke="url(#' + u + 'reed)" stroke-width="2.4" fill="none"/>' +
          '<ellipse cx="' + (x + ((x * 3) % 9) - 4) + '" cy="' + (tip + 4) + '" rx="2.4" ry="7" fill="#c49a58"/>';
      }
      return h;
    }
    b += reeds(0, 50, 210) + reeds(254, 300, 210);
    // ---- いきもの（かも）----
    var cx = 150;
    b += '<!--C-->';
    b += '<ellipse cx="' + cx + '" cy="182" rx="60" ry="8" fill="#5a6e8e" opacity="0.4" class="ns"/>';
    // しっぽ（くるん）
    b += '<path d="M196 150 C210 142 214 132 206 128 C200 128 200 136 206 136" stroke="#2a2a2a" stroke-width="3" fill="none" stroke-linecap="round"/>';
    // からだ
    b += '<path d="M96 160 C96 138 120 128 150 128 C178 128 206 136 206 156 C206 174 182 184 150 184 C118 184 96 176 96 160 Z" fill="url(#' + u + 'body)" stroke="#5a5040" stroke-width="2.6"/>';
    b += '<path d="M112 140 C128 134 150 134 160 142 C150 152 128 156 112 150 Z" fill="#8a6a4a" opacity="0.85"/>';
    b += '<path d="M150 150 C164 142 188 142 196 152 C186 166 164 168 150 160 Z" fill="#a8b4c8" stroke="#5a5040" stroke-width="1.8"/>' +
      '<path d="M170 152 l12 4" stroke="#3f6ad0" stroke-width="3" stroke-linecap="round"/>';
    // あたま と くび
    b += '<path d="M112 142 C104 124 104 104 120 92 C136 80 160 84 166 102 C170 116 162 132 150 140 Z" fill="url(#' + u + 'head)" stroke="#0f4a2e" stroke-width="2.6"/>';
    b += '<path d="M114 138 Q132 146 150 140" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>';
    b += hl(u, 124, 96, 9, 4, -24, 0.85);
    // くちばし
    b += '<path d="M104 112 C90 110 82 116 84 122 C88 126 100 124 110 120 Z" fill="#f6c43a" stroke="#a87a14" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M86 118 Q96 120 108 117" stroke="#a87a14" stroke-width="1.2" fill="none"/>';
    b += H.eye(u, 128, 108, 6.5) + H.eye(u, 150, 106, 6) + H.cheek(u, 120, 122, 7, 5, '#ff9fb2', 0.75) + H.cheek(u, 156, 120, 6, 4.5, '#ff9fb2', 0.65);
    b += '<!--/C-->';
    b += sparkle(84, 70, 5.5) + sparkle(200, 60, 6) + sparkle(250, 86, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 14 いろはざる（にっこう）
  // ======================================================================
  function artIroha(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#86c4ee'], [0.6, '#e2eff2'], [1, '#f6ecd6']]) +
      rad(u + 'fur', [[0, '#e9dccc'], [0.55, '#b49a7c'], [1, '#7c644c']], 0.36, 0.3, 0.8) +
      rad(u + 'face', [[0, '#ffd2c6'], [1, '#f08a7a']], 0.4, 0.3, 0.8) +
      lin(u + 'rock', [[0, '#a29a90'], [1, '#6a625a']]) +
      lin(u + 'slope', [[0, '#d9883a'], [0.5, '#c25a2e'], [1, '#8a3a22']], 0, 0, 1, 1);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.cloud(240, 30, 0.8, '#ffffff', 0.85);
    // 遠く：山
    b += H.far(u, H.ridge([[0, 90], [60, 70], [110, 60], [160, 74], [220, 64], [300, 80]], 140, '#a6aed0'), 70, 70);
    // 中ほど：いろはざかの くねくね みち と こうよう
    var m = H.ridge([[0, 100], [70, 86], [150, 92], [230, 82], [300, 90]], 170, 'url(#' + u + 'slope)');
    m += '<path d="M40 166 L250 146 L70 132 L240 118 L90 106 L220 96" stroke="#e8dccb" stroke-width="5" fill="none" stroke-linejoin="round" opacity="0.9"/>';
    for (var k = 0; k < 26; k++) {
      var x = (k * 53) % 300, y = 98 + (k * 19) % 64;
      m += H.bush(x, y, 8 + (k % 3) * 2, ['#e8862f', '#d9483b', '#f2b23a', '#c9402f'][k % 4], ['#b85a1c', '#a3302a', '#c47e1c', '#8f2a20'][k % 4]);
    }
    b += H.mid(u, m);
    // 手前：いわ
    b += '<path d="M0 166 C40 156 90 154 150 156 C210 154 260 156 300 166 V210 H0 Z" fill="url(#' + u + 'rock)"/>' +
      '<path d="M20 180 L60 176 M200 188 L250 184 M110 196 L140 194" stroke="#5a524a" stroke-width="1.4" opacity="0.6"/>';
    b += H.momiji(30, 150, 1.4, -20, '#e0412f') + H.momiji(272, 156, 1.3, 30, '#f2a53a', '#9a5a14') + H.momiji(250, 190, 1.1, 60, '#d93a2b') + H.momiji(46, 196, 1, -40, '#f07a2a');
    // ---- いきもの（にほんざるの こども）----
    var ears = '<ellipse cx="110" cy="128" rx="10" ry="11" fill="url(#' + u + 'face)" stroke="#6a4a36" stroke-width="2.2"/>' +
      '<ellipse cx="190" cy="128" rx="10" ry="11" fill="url(#' + u + 'face)" stroke="#6a4a36" stroke-width="2.2"/>';
    var faceArea = '<path d="M150 110 C160 102 176 106 178 120 C182 136 170 152 150 154 C130 152 118 136 122 120 C124 106 140 102 150 110 Z" fill="url(#' + u + 'face)" stroke="#c46a5a" stroke-width="1.6"/>';
    var tuft = '<path d="M140 98 C142 90 148 88 150 92 C152 86 160 88 160 96" fill="url(#' + u + 'fur)" stroke="#6a4a36" stroke-width="2"/>';
    var front = '<path d="M146 136 h8" stroke="#a04a3a" stroke-width="1.6" stroke-linecap="round"/>' +
      // もみじを もつ
      '<g transform="translate(184 160) rotate(20)"><path d="M0 14 L0 30" stroke="#8a3a22" stroke-width="2"/>' + H.momiji(0, 4, 1.6, 0, '#e0412f') + '</g>' +
      paws(150, 172, 22, u + 'fur', '#6a4a36');
    var tail = '<path d="M176 186 C188 184 192 176 188 170" stroke="#6a4a36" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      '<path d="M176 186 C188 184 192 176 188 170" stroke="#a8907a" stroke-width="5" fill="none" stroke-linecap="round"/>';
    b += critter(u, { cx: 150, cy: 128, hrx: 40, hry: 34, brx: 31, bry: 24, bdy: 44, fur: u + 'fur', line: '#6a4a36', ears: ears, behind: tail,
      belly: '#efe0cc', head2: faceArea + tuft + hl(u, 128, 104, 8, 3.5, -30, 0.7), noHl: true, faceO: { gap: 13, r: 6.5, mouth: 'smile', my: 16, mc: '#8a3a2a', cdx: 20, cdy: 13, cheek: '#ff6f6f', cheekOp: 0.55 }, fy: -6, front: front, shadowCol: '#3a2a1a' });
    b += sparkle(92, 70, 5.5) + sparkle(214, 62, 6) + sparkle(220, 94, 3.2);
    return { defs: d, body: b };
  }

  T.add([
    { no: 9, id: 'ramenkobuta', name: 'らーめんこぶた', star: 1, type: 'たべもの', area: 'さの', areaKanji: '佐野',
      desc: 'さのの らーめんやさんで うまれた。しっぽが ちぢれめん。', art: artRamen },
    { no: 10, id: 'nikkorihiyoko', name: 'にっこりひよこ', star: 1, type: 'たべもの', area: 'うつのみや', areaKanji: '宇都宮',
      desc: 'おおきな なしの からで ねむる。いつも にっこり わらって いる。', art: artNikkori },
    { no: 11, id: 'nakagawaayu', name: 'なかがわあゆ', star: 1, type: 'かわ', area: 'おおたわら', areaKanji: '大田原',
      desc: 'なかがわの きれいな みずで そだった。ぴょんと はねるのが とくい。', art: artAyu },
    { no: 12, id: 'slneko', name: 'えすえるねこ', star: 1, type: 'まち', area: 'もおか', areaKanji: '真岡',
      desc: 'SLの うんてんしさんに なりたい。しゅっぽ しゅっぽと うたう。', art: artSL },
    { no: 13, id: 'watarasegamo', name: 'わたらせがも', star: 1, type: 'かわ', area: 'とちぎし', areaKanji: '栃木市（渡良瀬）',
      desc: 'わたらせの ひろい みずべに すむ。ゆうやけを みるのが すき。', art: artKamo },
    { no: 14, id: 'irohazaru', name: 'いろはざる', star: 1, type: 'やま', area: 'にっこう', areaKanji: '日光',
      desc: 'いろはざかの こうようが だいすき。もみじの うちわで あおぐ。', art: artIroha }
  ]);
})();
