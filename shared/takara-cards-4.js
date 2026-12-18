// たからばこの カード：★★（15〜23ばん）。絵は すべて オリジナルの SVG。きまりは README の「カードの 絵の きまり」
(function () {
  'use strict';
  var T = window.TAKARA_CARDS;
  if (!T || !T.h.critter) return;
  var H = T.h, f1 = H.f1, lin = H.lin, rad = H.rad, face = H.face, hl = H.hl, sparkle = H.sparkle, shadow = H.shadow, critter = H.critter, paws = H.paws;

  // ======================================================================
  // 15 きぬがわかっぱ（にっこう）
  // ======================================================================
  function artKappa(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#8fd0f2'], [0.6, '#dcf0f0'], [1, '#eef6e8']]) +
      rad(u + 'fur', [[0, '#d6f7b8'], [0.55, '#76c466'], [1, '#3a8a3c']], 0.36, 0.3, 0.8) +
      rad(u + 'shell', [[0, '#d8b278'], [0.6, '#9a6a36'], [1, '#63401c']], 0.4, 0.3, 0.8) +
      rad(u + 'dish', [[0, '#ffffff'], [0.6, '#cdeefa'], [1, '#8fcfe6']], 0.4, 0.3, 0.7) +
      lin(u + 'cliff', [[0, '#9aa090'], [1, '#5f665c']], 0, 0, 1, 1) +
      lin(u + 'water', [[0, '#8fdce8'], [1, '#2f93b4']]) +
      lin(u + 'kyuri', [[0, '#8fd068'], [1, '#2f7a2a']]);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[60, 90], [110, 70], [150, 64], [190, 72], [240, 90]], 130, '#a8b8d2'), 70, 60);
    // 中ほど：きぬがわの けいこく と ふね
    var m = '<path d="M0 30 C30 34 70 46 100 70 L112 150 L0 160 Z" fill="url(#' + u + 'cliff)"/>' +
      '<path d="M300 34 C270 38 230 50 198 72 L188 150 L300 160 Z" fill="url(#' + u + 'cliff)"/>' +
      '<path d="M12 70 L60 78 M8 104 L80 110 M30 132 L96 136 M220 90 L280 84 M206 116 L290 110 M214 140 L288 136" stroke="#4a5048" stroke-width="1.6" opacity="0.5"/>';
    [[10, 36, 14], [40, 44, 12], [72, 58, 10], [290, 40, 14], [260, 46, 12], [228, 60, 10]].forEach(function (t) { m += H.bush(t[0], t[1], t[2], '#5f9a48', '#4a7d3c'); });
    m += '<path d="M100 130 C130 124 170 124 200 130 V160 H100 Z" fill="url(#' + u + 'water)"/>';
    m += '<path d="M134 128 h34 l-4 6 h-26 Z" fill="#8a5a32"/><path d="M140 128 v-6 M162 128 v-6" stroke="#6a4024" stroke-width="1.6"/>';
    b += H.mid(u, m);
    // 手前：かわ と いわ
    b += '<path d="M0 150 C80 144 220 144 300 150 V210 H0 Z" fill="url(#' + u + 'water)"/>';
    b += '<g fill="none" stroke="#ffffff" stroke-linecap="round" opacity="0.75"><path d="M20 160 q12 -6 24 0 t24 0" stroke-width="2.2"/><path d="M220 166 q12 -6 24 0 t24 0" stroke-width="2.2"/><path d="M40 190 q10 -4 20 0 t20 0" stroke-width="1.6"/><path d="M236 196 q10 -4 20 0" stroke-width="1.6"/></g>';
    // かっぱが のる いわ
    b += '<path d="M96 196 C100 178 124 172 150 172 C176 172 200 178 204 196 C190 206 110 206 96 196 Z" fill="url(#' + u + 'cliff)" stroke="#3f4a40" stroke-width="2"/>' +
      '<path d="M104 186 C120 176 140 174 156 176 C140 180 120 184 108 190 Z" fill="#8fc46a"/>';
    // ---- いきもの（かっぱ）----
    var back = '<ellipse cx="150" cy="158" rx="38" ry="26" fill="url(#' + u + 'shell)" stroke="#4a2e12" stroke-width="2.4"/>' +
      '<path d="M116 152 L184 152 M120 166 L180 166 M136 136 L134 180 M164 136 L166 180" stroke="#6a4420" stroke-width="1.6" opacity="0.7"/>';
    var hair = '<path d="M112 112 C110 92 128 80 150 80 C172 80 190 92 188 112 L182 104 L176 112 L170 102 L162 110 L156 100 L150 108 L144 100 L138 110 L130 102 L124 112 L118 104 Z" fill="#2f6a3a" stroke="#1f4a28" stroke-width="2" stroke-linejoin="round"/>' +
      '<ellipse cx="150" cy="86" rx="22" ry="7" fill="url(#' + u + 'dish)" stroke="#5aa8c8" stroke-width="2"/>' +
      '<ellipse cx="143" cy="84" rx="7" ry="2" fill="#ffffff" opacity="0.9"/>';
    var beak = '<path d="M140 136 C144 132 156 132 160 136 C158 144 142 144 140 136 Z" fill="#f6c43a" stroke="#a87a14" stroke-width="1.8"/>';
    var front = '<g transform="translate(150 168) rotate(-20)"><rect x="-22" y="-6" width="44" height="12" rx="6" fill="url(#' + u + 'kyuri)" stroke="#1f5a1c" stroke-width="1.6"/>' +
      '<path d="M-14 -2 h4 M-2 2 h4 M10 -2 h4" stroke="#c6eca0" stroke-width="1.6" stroke-linecap="round"/><path d="M22 -2 l5 -3" stroke="#6a8a2a" stroke-width="2"/></g>' +
      paws(150, 170, 18, u + 'fur', '#2f6a3a');
    b += critter(u, { cx: 150, cy: 122, hrx: 40, hry: 34, brx: 30, bry: 24, bdy: 44, fur: u + 'fur', line: '#2f6a3a', behind: back,
      belly: '#e8f7c8', head2: hair, head3: beak, faceO: { gap: 16, r: 7, mouth: 'none', cdx: 26, cdy: 12 }, fy: -2, front: front, shadowCol: '#1f3a3a' });
    b += sparkle(84, 74, 5.5) + sparkle(214, 70, 6) + sparkle(224, 100, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 16 いしころん（うつのみや・おおや）
  // ======================================================================
  function artIshi(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#a6cfee'], [0.6, '#e6eee8'], [1, '#efe8d6']]) +
      rad(u + 'stone', [[0, '#f0efe0'], [0.55, '#c9c7ae'], [1, '#8e8c74']], 0.36, 0.3, 0.85) +
      lin(u + 'wall', [[0, '#cfcab2'], [1, '#9e9a82']], 0, 0, 1, 0) +
      rad(u + 'cave', [[0, '#fff2c8'], [0.5, '#c9a86a'], [1, '#3a3428']], 0.5, 0.6, 0.7) +
      rad(u + 'moss', [[0, '#b6e07a'], [1, '#5a9a3a']], 0.4, 0.3, 0.8);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[0, 100], [60, 88], [130, 96], [200, 84], [300, 96]], 130, '#aebdd0'), 70, 60);
    // 中ほど：おおやの いしきりば（かべ と ほらあな）
    var m = '<path d="M0 40 L60 36 L70 60 L120 56 L124 80 L180 78 L184 56 L240 52 L246 34 L300 30 V170 H0 Z" fill="url(#' + u + 'wall)"/>';
    for (var y = 50; y < 170; y += 14) m += '<path d="M0 ' + y + ' H300" stroke="#a9a48a" stroke-width="1" opacity="0.6"/>';
    for (var x = 10; x < 300; x += 26) m += '<path d="M' + x + ' 40 V170" stroke="#a9a48a" stroke-width="1" opacity="0.4"/>';
    m += '<path d="M106 170 L106 120 C106 96 194 96 194 120 L194 170 Z" fill="url(#' + u + 'cave)"/>';
    m += '<path d="M20 30 C40 22 60 24 70 30 M230 26 C250 18 280 20 296 26" stroke="#6aa452" stroke-width="8" stroke-linecap="round"/>';
    b += H.mid(u, m);
    // 手前：いしの ブロック
    b += '<path d="M0 166 H300 V210 H0 Z" fill="#b8b49a"/>';
    function block(x, y, w, h) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="url(#' + u + 'stone)" stroke="#6e6c58" stroke-width="1.6"/>' +
        '<circle cx="' + (x + w * 0.3) + '" cy="' + (y + h * 0.4) + '" r="2" fill="#a07a4a" opacity="0.7"/><circle cx="' + (x + w * 0.7) + '" cy="' + (y + h * 0.6) + '" r="1.6" fill="#a07a4a" opacity="0.7"/>';
    }
    b += shadow(u, 46, 204, 40, 5, '#2a2a1c', 0.35) + block(14, 176, 46, 26) + block(40, 156, 40, 22) + block(60, 180, 36, 22);
    b += shadow(u, 260, 204, 34, 5, '#2a2a1c', 0.35) + block(236, 172, 52, 30);
    // ---- いきもの（おおやいしの いきもの）----
    var cx = 150;
    b += shadow(u, cx, 196, 48, 6.5, '#2a2a1c', 0.4) + '<!--C-->';
    // て
    b += '<ellipse cx="104" cy="160" rx="12" ry="10" fill="url(#' + u + 'stone)" stroke="#5e5c48" stroke-width="2.4"/>' +
      '<ellipse cx="196" cy="160" rx="12" ry="10" fill="url(#' + u + 'stone)" stroke="#5e5c48" stroke-width="2.4"/>';
    // からだ（かどの まるい いし）
    b += '<rect x="108" y="92" width="84" height="98" rx="26" fill="url(#' + u + 'stone)" stroke="#5e5c48" stroke-width="2.6"/>';
    [[124, 160, 3], [172, 170, 2.6], [182, 124, 2.2], [120, 110, 2], [160, 180, 2.4], [140, 172, 1.8]].forEach(function (p) {
      b += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#a0784a" opacity="0.75"/>';
    });
    b += '<path d="M112 150 H188" stroke="#a9a48a" stroke-width="1.4" opacity="0.6"/>';
    // こけ と め
    b += '<path d="M116 100 C120 86 180 86 184 100 C176 98 170 104 160 100 C150 104 140 98 130 102 C124 100 120 102 116 100 Z" fill="url(#' + u + 'moss)" stroke="#4a7a2e" stroke-width="1.6"/>' +
      '<path d="M150 92 C150 82 152 76 156 72" stroke="#4a8a2e" stroke-width="2" fill="none"/>' +
      '<ellipse cx="160" cy="72" rx="7" ry="3.6" fill="#7cc25a" transform="rotate(-20 160 72)"/><ellipse cx="148" cy="74" rx="6" ry="3.2" fill="#8fd068" transform="rotate(20 148 74)"/>';
    b += hl(u, 126, 110, 10, 5, -30, 0.8);
    b += face(u, cx, 128, { gap: 17, r: 7, mouth: 'open', my: 16, mc: '#4a4836', cdx: 28, cdy: 12 });
    // あし
    b += '<rect x="122" y="184" width="20" height="10" rx="5" fill="url(#' + u + 'stone)" stroke="#5e5c48" stroke-width="2.2"/>' +
      '<rect x="158" y="184" width="20" height="10" rx="5" fill="url(#' + u + 'stone)" stroke="#5e5c48" stroke-width="2.2"/>';
    b += '<!--/C-->';
    b += sparkle(90, 90, 6) + sparkle(214, 84, 6) + sparkle(150, 52, 3.4);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 17 やしおぎつね（にっこう）
  // ======================================================================
  function artYashio(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#8fcbf2'], [0.6, '#f0eef4'], [1, '#fbe8ec']]) +
      rad(u + 'fur', [[0, '#ffe2bc'], [0.55, '#f2994a'], [1, '#c4621e']], 0.36, 0.3, 0.8) +
      lin(u + 'gnd', [[0, '#a6c98a'], [1, '#5c8a4a']]) +
      lin(u + 'rock', [[0, '#b0aaa0'], [1, '#7a746a']]);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.cloud(60, 36, 0.8, '#ffffff', 0.9) + H.cloud(250, 26, 0.7, '#ffffff', 0.8);
    b += H.far(u, H.ridge([[0, 96], [50, 80], [90, 66], [130, 74], [180, 60], [230, 72], [300, 84]], 140, '#a7b4d4'), 70, 70);
    // 中ほど：やまの おね と ピンクの やしおつつじ
    var m = H.ridge([[0, 120], [60, 108], [130, 114], [200, 104], [300, 112]], 172, '#8fb978');
    for (var k = 0; k < 16; k++) {
      var x = (k * 61) % 300, y = 112 + (k * 23) % 40;
      m += H.bush(x, y, 10 + (k % 3) * 2, '#f7b8cc', '#ee9ab4');
    }
    b += H.mid(u, m);
    // 手前
    b += '<path d="M0 162 C80 154 220 154 300 161 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    b += '<path d="M206 200 C210 186 230 180 254 182 C276 184 290 194 292 210 H206 Z" fill="url(#' + u + 'rock)" stroke="#5a544a" stroke-width="1.6"/>';
    function yashio(x, y, s) {
      var h = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + H.bush(0, 0, 16, '#6a9a52', '#557f45');
      for (var i = 0; i < 7; i++) h += H.flower(f1(Math.cos(i * 0.9) * 12), f1(Math.sin(i * 0.9) * 8 - 2), 1.3, '#fbd0de', '#e8789c', '#e4a2b8');
      return h + '</g>';
    }
    b += yashio(34, 176, 1.1) + yashio(260, 168, 0.9);
    b += H.tufts([[86, 190], [110, 202], [194, 196]]);
    // ---- いきもの（きつね）----
    var tail = '<path d="M178 182 C214 186 236 160 228 130 C224 116 212 112 206 122 C214 136 208 160 182 168 Z" fill="url(#' + u + 'fur)" stroke="#8a3e12" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M228 130 C224 116 212 112 206 122 C210 128 212 134 214 140 C220 136 226 134 228 130 Z" fill="#ffffff" stroke="#8a3e12" stroke-width="2"/>';
    var ears = '<path d="M112 116 L108 76 L140 98 Z" fill="url(#' + u + 'fur)" stroke="#8a3e12" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M116 108 L114 86 L132 98 Z" fill="#3a2418"/>' +
      '<path d="M188 116 L192 76 L160 98 Z" fill="url(#' + u + 'fur)" stroke="#8a3e12" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M184 108 L186 86 L168 98 Z" fill="#3a2418"/>';
    var muzzle = '<path d="M118 136 C126 128 140 132 150 140 C160 132 174 128 182 136 C176 152 164 158 150 158 C136 158 124 152 118 136 Z" fill="#fff6ea"/>' +
      '<ellipse cx="150" cy="143" rx="4.5" ry="3.4" fill="#2a1a12"/>';
    var crown = '';
    [[118, 98, 1.3], [134, 92, 1.5], [150, 90, 1.6], [166, 92, 1.5], [182, 98, 1.3]].forEach(function (f, i) {
      crown += '<ellipse cx="' + (f[0] + 5) + '" cy="' + (f[1] + 5) + '" rx="5" ry="2.4" fill="#5a9a48" transform="rotate(' + (i * 20 - 40) + ' ' + (f[0] + 5) + ' ' + (f[1] + 5) + ')"/>' +
        H.flower(f[0], f[1], f[2], i % 2 ? '#fde0ea' : '#f8b8cc', '#e0608c', '#e4a2b8');
    });
    var front = paws(150, 178, 14, u + 'fur', '#8a3e12');
    b += critter(u, { cx: 150, cy: 128, hrx: 42, hry: 34, brx: 30, bry: 24, bdy: 44, fur: u + 'fur', line: '#8a3e12', behind: tail, ears: ears,
      belly: '#fff3e2', head2: muzzle, head3: crown, faceO: { gap: 17, r: 6.5, mouth: 'w', my: 18, mc: '#6a2a10', cdx: 28, cdy: 8 }, fy: -4, front: front });
    b += sparkle(88, 70, 5.5) + sparkle(214, 64, 6) + sparkle(76, 120, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 18 ちゃうすびこ（なす）
  // ======================================================================
  function artChausu(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#8fc4ec'], [0.6, '#e2eef4'], [1, '#f2eee6']]) +
      rad(u + 'fur', [[0, '#ffffff'], [0.6, '#f2f6fb'], [1, '#c8d6e8']], 0.36, 0.3, 0.8) +
      lin(u + 'volc', [[0, '#a59a90'], [1, '#6f665e']], 0, 0, 1, 1) +
      lin(u + 'onsen', [[0, '#b8ecef'], [1, '#5ab8c8']]) +
      lin(u + 'rock', [[0, '#8f8a82'], [1, '#5a5650']]);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    // 遠く：なすれんざん
    b += H.far(u, H.ridge([[0, 100], [60, 86], [120, 92], [240, 84], [300, 92]], 130, '#aab4d0'), 70, 60);
    // 中ほど：ちゃうすだけ（ごつごつ）と けむり
    var m = '<path d="M30 150 C70 110 96 74 124 60 C138 54 150 50 166 54 C186 60 206 92 250 150 Z" fill="url(#' + u + 'volc)"/>' +
      '<path d="M124 60 C134 72 146 70 152 62 C160 70 170 68 166 54 C150 50 138 54 124 60 Z" fill="#8a8078"/>' +
      '<path d="M90 110 L104 104 M120 130 L140 122 M180 100 L196 110 M200 128 L218 132" stroke="#5a524a" stroke-width="1.6"/>' +
      '<path d="M178 70 C170 56 184 48 176 34 C170 24 180 14 186 8" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.8" stroke-linecap="round"/>' +
      H.ridge([[0, 132], [60, 124], [140, 136], [220, 126], [300, 132]], 172, '#9aa88a');
    b += H.mid(u, m);
    // 手前：おんせん と いわ
    b += '<path d="M0 158 C80 150 220 150 300 158 V210 H0 Z" fill="#8a9a7a"/>';
    b += '<ellipse cx="150" cy="186" rx="96" ry="18" fill="url(#' + u + 'onsen)"/>' +
      '<path d="M90 184 q10 -4 20 0 M180 190 q10 -4 20 0 M130 194 q8 -3 16 0" stroke="#ffffff" stroke-width="1.6" fill="none" opacity="0.7"/>';
    [[52, 184, 18, 12], [72, 198, 16, 10], [236, 180, 20, 12], [258, 196, 18, 11], [150, 204, 22, 8]].forEach(function (r) {
      b += '<ellipse cx="' + r[0] + '" cy="' + r[1] + '" rx="' + r[2] + '" ry="' + r[3] + '" fill="url(#' + u + 'rock)" stroke="#3f3c38" stroke-width="1.4"/>' + hl(u, r[0] - r[2] * 0.3, r[1] - r[3] * 0.4, r[2] * 0.3, r[3] * 0.2, 0, 0.5);
    });
    b += '<g fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.5" filter="url(#' + u + 'fM)"><path d="M100 176 C94 166 106 160 100 150"/><path d="M206 178 C214 168 202 160 210 150"/></g>';
    // ---- いきもの（ゆげの くもの いきもの）----
    var cx = 150, cy = 126;
    b += '<!--C-->';
    var puffs = [[cx - 34, cy + 14, 22], [cx + 34, cy + 14, 22], [cx - 22, cy - 16, 24], [cx + 22, cy - 16, 24], [cx, cy - 26, 24], [cx, cy + 20, 30], [cx - 40, cy - 2, 18], [cx + 40, cy - 2, 18]];
    puffs.forEach(function (p) { b += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] + 1.8) + '" fill="#7f96b8"/>'; });
    puffs.forEach(function (p) { b += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="url(#' + u + 'fur)"/>'; });
    b += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="44" ry="30" fill="url(#' + u + 'fur)"/>';
    // てぬぐい
    b += '<path d="M126 92 C136 84 164 84 174 92 L170 100 C160 94 140 94 130 100 Z" fill="#f6f2e4" stroke="#7a8aa0" stroke-width="1.6"/>' +
      '<path d="M132 92 h36 M134 96 h32" stroke="#4a78c0" stroke-width="1.6"/>';
    b += hl(u, 124, 102, 10, 4, -24, 0.9);
    b += face(u, cx, cy + 4, { gap: 16, r: 7, mouth: 'open', my: 14, mc: '#4a5a78', cdx: 28, cdy: 12 });
    b += '<ellipse cx="106" cy="148" rx="9" ry="7" fill="url(#' + u + 'fur)" stroke="#7f96b8" stroke-width="1.8"/><ellipse cx="194" cy="148" rx="9" ry="7" fill="url(#' + u + 'fur)" stroke="#7f96b8" stroke-width="1.8"/>';
    b += '<path d="M150 170 C142 176 156 180 150 186" stroke="#c8d6e8" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.9"/>';
    b += '<!--/C-->';
    b += sparkle(90, 82, 6) + sparkle(220, 90, 6) + sparkle(232, 120, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 19 あしかがふくろう（あしかが）
  // ======================================================================
  function artFukurou(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#9cc9ee'], [0.6, '#eaeef0'], [1, '#f4ead6']]) +
      rad(u + 'fur', [[0, '#f2e2c8'], [0.55, '#b48a5e'], [1, '#76583a']], 0.36, 0.3, 0.8) +
      rad(u + 'disc', [[0, '#fffaf0'], [1, '#efdcbc']], 0.5, 0.4, 0.6) +
      lin(u + 'roof', [[0, '#4a4a52'], [1, '#2a2a30']]) +
      lin(u + 'gnd', [[0, '#d8cdb4'], [1, '#b0a284']]) +
      lin(u + 'book1', [[0, '#c9443a'], [1, '#8a2a22']]) + lin(u + 'book2', [[0, '#3f6ab8'], [1, '#26467e']]) + lin(u + 'book3', [[0, '#e8b23a'], [1, '#a87a14']]);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[0, 104], [70, 92], [140, 100], [210, 88], [300, 98]], 130, '#aebcd2'), 76, 56);
    // 中ほど：あしかががっこうの もん と まつ
    var m = '<rect x="0" y="130" width="300" height="40" fill="#cfc4aa"/>' +
      '<rect x="0" y="112" width="300" height="22" fill="#f2ede2"/><rect x="0" y="108" width="300" height="5" fill="#4a4a52"/>';
    m += '<g transform="translate(150 0)">' +
      '<rect x="-46" y="80" width="8" height="70" fill="#5a3a26"/><rect x="38" y="80" width="8" height="70" fill="#5a3a26"/>' +
      '<rect x="-50" y="82" width="100" height="8" fill="#6a4630"/>' +
      '<path d="M-74 74 C-54 70 -40 62 -30 54 H30 C40 62 54 70 74 74 C60 80 -60 80 -74 74 Z" fill="url(#' + u + 'roof)"/>' +
      '<path d="M-26 54 C-20 46 20 46 26 54 Z" fill="#3a3a42"/>' +
      '<rect x="-14" y="62" width="28" height="12" fill="#f2e8c8" stroke="#6a4630" stroke-width="1"/></g>';
    [[40, 92], [262, 88]].forEach(function (p) {
      m += '<path d="M' + p[0] + ' 130 C' + (p[0] - 4) + ' 116 ' + (p[0] + 4) + ' 104 ' + p[0] + ' ' + p[1] + '" stroke="#6a4a32" stroke-width="5" fill="none"/>' +
        '<ellipse cx="' + (p[0] - 14) + '" cy="' + (p[1] + 4) + '" rx="22" ry="8" fill="#3f6a3a"/><ellipse cx="' + (p[0] + 12) + '" cy="' + (p[1] - 6) + '" rx="20" ry="7" fill="#4a7a42"/><ellipse cx="' + p[0] + '" cy="' + (p[1] + 16) + '" rx="18" ry="6" fill="#3f6a3a"/>';
    });
    b += H.mid(u, m);
    // 手前
    b += '<path d="M0 162 H300 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    // ほんの やま
    function book(x, y, w, g, rot) {
      return '<g transform="rotate(' + (rot || 0) + ' ' + x + ' ' + y + ')"><rect x="' + (x - w / 2) + '" y="' + y + '" width="' + w + '" height="12" rx="2" fill="url(#' + u + g + ')" stroke="#3a2a1a" stroke-width="1.4"/>' +
        '<rect x="' + (x - w / 2 + 3) + '" y="' + (y + 2) + '" width="' + (w - 8) + '" height="8" fill="#fbf6e8"/></g>';
    }
    b += shadow(u, 150, 202, 56, 6, '#3a2a1a', 0.4) + book(150, 186, 96, 'book1', 0) + book(148, 174, 88, 'book2', -2) + book(152, 162, 80, 'book3', 2);
    // ---- いきもの（ふくろう）----
    var cx = 150, cy = 118;
    b += '<!--C-->';
    b += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="44" ry="46" fill="url(#' + u + 'fur)" stroke="#4a3220" stroke-width="2.6"/>';
    // みみの はね
    b += '<path d="M114 84 L108 62 L128 78 Z" fill="url(#' + u + 'fur)" stroke="#4a3220" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M186 84 L192 62 L172 78 Z" fill="url(#' + u + 'fur)" stroke="#4a3220" stroke-width="2.2" stroke-linejoin="round"/>';
    // はね
    b += '<path d="M108 120 C98 132 100 152 112 160 C118 146 118 132 114 120 Z" fill="#8a6644" stroke="#4a3220" stroke-width="2"/>' +
      '<path d="M192 120 C202 132 200 152 188 160 C182 146 182 132 186 120 Z" fill="#8a6644" stroke="#4a3220" stroke-width="2"/>';
    // おなかの もよう
    b += '<ellipse cx="' + cx + '" cy="142" rx="26" ry="20" fill="#f6ead2"/>' +
      '<path d="M138 136 l4 4 l4 -4 M154 136 l4 4 l4 -4 M146 148 l4 4 l4 -4" stroke="#b48a5e" stroke-width="1.6" fill="none"/>';
    // かおの まる
    b += '<ellipse cx="133" cy="108" rx="17" ry="16" fill="url(#' + u + 'disc)" stroke="#c4a27a" stroke-width="1.4"/><ellipse cx="167" cy="108" rx="17" ry="16" fill="url(#' + u + 'disc)" stroke="#c4a27a" stroke-width="1.4"/>';
    b += H.eye(u, 133, 108, 8.5) + H.eye(u, 167, 108, 8.5);
    // まるい めがね
    b += '<circle cx="133" cy="108" r="14" fill="none" stroke="#c9a23a" stroke-width="2.4"/><circle cx="167" cy="108" r="14" fill="none" stroke="#c9a23a" stroke-width="2.4"/><path d="M147 106 h6" stroke="#c9a23a" stroke-width="2.4"/>';
    b += '<path d="M146 118 L154 118 L150 126 Z" fill="#e8a83a" stroke="#9a6a14" stroke-width="1.4" stroke-linejoin="round"/>';
    b += H.cheek(u, 118, 124, 7, 5, '#ff8fa3', 0.7) + H.cheek(u, 182, 124, 7, 5, '#ff8fa3', 0.7);
    b += hl(u, 124, 84, 10, 4, -30, 0.8);
    // まきもの を もつ
    b += '<g transform="translate(176 150) rotate(-30)"><rect x="-6" y="-16" width="12" height="32" rx="2" fill="#fbf6e2" stroke="#8a6a3a" stroke-width="1.4"/><rect x="-8" y="-18" width="16" height="5" rx="2" fill="#a0522d"/><rect x="-8" y="13" width="16" height="5" rx="2" fill="#a0522d"/></g>';
    // あし
    b += '<path d="M134 160 v6 M140 160 v6 M146 160 v6 M154 160 v6 M160 160 v6 M166 160 v6" stroke="#e8a83a" stroke-width="3" stroke-linecap="round"/>';
    b += '<!--/C-->';
    b += sparkle(88, 64, 5.5) + sparkle(216, 60, 6) + sparkle(222, 92, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 20 まゆっこ（おやま）
  // ======================================================================
  function artMayu(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#a9d6f2'], [0.6, '#f3eff4'], [1, '#f8ece8']]) +
      rad(u + 'fur', [[0, '#ffffff'], [0.6, '#f7f4ec'], [1, '#d6cfbe']], 0.36, 0.3, 0.8) +
      lin(u + 'kasuri', [[0, '#3c5a9a'], [1, '#22386a']], 0, 0, 1, 1) +
      lin(u + 'water', [[0, '#a6dcea'], [1, '#5aa8c8']]) +
      lin(u + 'gnd', [[0, '#b6d892'], [1, '#6aa050']]) +
      lin(u + 'wood', [[0, '#b0845a'], [1, '#7a5432']], 0, 0, 1, 0);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[0, 104], [80, 94], [160, 100], [240, 90], [300, 98]], 130, '#b0bcd6'), 76, 56);
    // 中ほど：おもいがわ と さくら
    var m = H.ridge([[0, 118], [100, 112], [200, 116], [300, 110]], 172, '#9ccb7c') +
      '<path d="M0 132 C80 126 220 126 300 132 V150 C220 144 80 144 0 150 Z" fill="url(#' + u + 'water)"/>';
    [16, 52, 90, 200, 240, 282].forEach(function (x, i) { m += '<path d="M' + x + ' 124 V110" stroke="#7a5a44" stroke-width="3"/>' + H.bush(x, 100 + (i % 2) * 5, 14, '#fbd0de', '#f4b4c8'); });
    b += H.mid(u, m);
    // 手前：はたおりの どうぐ と くわの は
    b += '<path d="M0 160 C80 152 220 152 300 159 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    b += '<g transform="translate(30 0)"><rect x="-22" y="120" width="6" height="86" fill="url(#' + u + 'wood)"/><rect x="26" y="120" width="6" height="86" fill="url(#' + u + 'wood)"/>' +
      '<rect x="-26" y="118" width="62" height="7" rx="2" fill="url(#' + u + 'wood)"/><rect x="-26" y="176" width="62" height="6" rx="2" fill="url(#' + u + 'wood)"/>';
    for (var k = 0; k < 10; k++) b += '<path d="M' + (-14 + k * 4) + ' 125 V176" stroke="' + ['#3c5a9a', '#ffffff', '#c9443a', '#3c5a9a', '#e8c23a'][k % 5] + '" stroke-width="1.4"/>';
    b += '<rect x="-14" y="150" width="40" height="18" fill="url(#' + u + 'kasuri)"/><path d="M-8 156 h4 M4 160 h4 M14 156 h4 M-2 164 h4 M10 166 h4" stroke="#ffffff" stroke-width="1.6"/></g>';
    function kuwa(x, y, s, r) {
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')"><path d="M0 -14 C10 -12 14 -2 10 6 C6 12 2 14 0 16 C-2 14 -6 12 -10 6 C-14 -2 -10 -12 0 -14 Z" fill="#6aae4a" stroke="#3f7a2e" stroke-width="1.2"/><path d="M0 -12 V14 M0 -2 L6 -6 M0 4 L-6 0" stroke="#3f7a2e" stroke-width="0.9"/></g>';
    }
    b += kuwa(252, 186, 1.3, 20) + kuwa(276, 198, 1.1, -30) + kuwa(232, 202, 1, 60);
    // ---- いきもの（ふわふわの かいこの が）----
    var cx = 156, cy = 124;
    b += shadow(u, cx, 196, 46, 6, '#2a3a1c', 0.4) + '<!--C-->';
    // はね
    b += '<path d="M120 130 C96 116 84 126 88 144 C92 156 110 158 124 150 Z" fill="url(#' + u + 'fur)" stroke="#9a8a6a" stroke-width="2"/>' +
      '<path d="M192 130 C216 116 228 126 224 144 C220 156 202 158 188 150 Z" fill="url(#' + u + 'fur)" stroke="#9a8a6a" stroke-width="2"/>' +
      '<path d="M96 136 C102 140 110 142 118 140 M216 136 C210 140 202 142 194 140" stroke="#cfc4a8" stroke-width="1.4" fill="none"/>';
    // からだ（まゆの ように まるい）
    b += '<ellipse cx="' + cx + '" cy="' + (cy + 18) + '" rx="40" ry="44" fill="url(#' + u + 'fur)" stroke="#9a8a6a" stroke-width="2.6"/>';
    // かすりの マント
    b += '<path d="M118 148 C126 140 186 140 194 148 L198 182 C180 192 132 192 114 182 Z" fill="url(#' + u + 'kasuri)" stroke="#1a2a50" stroke-width="2"/>';
    [[128, 156], [144, 164], [160, 156], [176, 164], [136, 176], [152, 178], [170, 178], [186, 172]].forEach(function (p) {
      b += '<path d="M' + (p[0] - 3) + ' ' + p[1] + ' h6 M' + p[0] + ' ' + (p[1] - 3) + ' v6" stroke="#ffffff" stroke-width="1.6" opacity="0.9"/>';
    });
    b += '<path d="M146 150 L156 160 L166 150" fill="#c9443a" stroke="#8a2a22" stroke-width="1.4"/>';
    // しょっかく（はねの ような）
    function ant(sx) {
      var a = '<g transform="translate(' + cx + ' 0) scale(' + sx + ' 1) translate(' + (-cx) + ' 0)"><path d="M144 90 C136 76 128 70 118 70" stroke="#9a8a6a" stroke-width="2" fill="none"/>';
      for (var i = 0; i < 6; i++) a += '<path d="M' + (140 - i * 4) + ' ' + (84 - i * 2.4) + ' l-5 -5" stroke="#9a8a6a" stroke-width="1.4"/>';
      return a + '</g>';
    }
    b += ant(1) + ant(-1);
    b += hl(u, 138, 100, 11, 5, -24, 0.9);
    b += face(u, cx, 120, { gap: 14, r: 6.5, mouth: 'smile', my: 13, mc: '#7a6a4a', cdx: 24, cdy: 10 });
    b += '<!--/C-->';
    b += sparkle(98, 86, 5.5) + sparkle(222, 80, 6) + sparkle(230, 108, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 21 ぴりからいぬ（おおたわら）
  // ======================================================================
  function artPirikara(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#8fcaf2'], [0.6, '#eef2ea'], [1, '#f8ecd2']]) +
      rad(u + 'fur', [[0, '#ffffff'], [0.6, '#fbf2e4'], [1, '#e0c8a8']], 0.36, 0.3, 0.8) +
      lin(u + 'chili', [[0, '#ff6a4a'], [0.6, '#e0281e'], [1, '#9a140e']], 0, 0, 1, 1) +
      lin(u + 'gnd', [[0, '#b9d68a'], [1, '#7a9e4c']]) +
      lin(u + 'wall', [[0, '#ece2cc'], [1, '#c9b894']]) +
      lin(u + 'basket', [[0, '#c9a066'], [1, '#8a6232']]);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[0, 104], [70, 90], [150, 98], [230, 86], [300, 96]], 130, '#aab8d2'), 76, 56);
    // 中ほど：とうがらしを ほす のきした
    var m = H.ridge([[0, 128], [100, 120], [200, 126], [300, 118]], 172, '#a9c97a');
    m += '<rect x="170" y="70" width="130" height="70" fill="url(#' + u + 'wall)"/><path d="M160 74 L230 46 L300 64 V74 Z" fill="#5a4a46"/>';
    for (var k = 0; k < 7; k++) {
      var x = 182 + k * 16;
      m += '<path d="M' + x + ' 76 V' + (124 - (k % 2) * 8) + '" stroke="#8a6a3a" stroke-width="1"/>';
      for (var j = 0; j < 7; j++) m += '<path d="M' + x + ' ' + (80 + j * 6) + ' l-3 6 M' + x + ' ' + (80 + j * 6) + ' l3 6" stroke="#e0281e" stroke-width="3" stroke-linecap="round"/>';
    }
    for (var c = 0; c < 4; c++) m += '<path d="M0 ' + (136 + c * 8) + ' C40 ' + (132 + c * 8) + ' 100 ' + (132 + c * 8) + ' 150 ' + (136 + c * 8) + '" stroke="#5e9a44" stroke-width="5"/>';
    for (var r = 0; r < 18; r++) m += '<ellipse cx="' + ((r * 17) % 150) + '" cy="' + (134 + (r % 4) * 8) + '" rx="1.6" ry="3.4" fill="#e0281e"/>';
    b += H.mid(u, m);
    // 手前
    b += '<path d="M0 160 C80 152 220 152 300 159 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    function chili(x, y, s, r) {
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + s + ')"><path d="M-3 -10 C4 -10 6 -2 4 6 C2 12 0 16 -2 18 C-4 12 -8 4 -8 -2 C-8 -8 -6 -10 -3 -10 Z" fill="url(#' + u + 'chili)" stroke="#7a1410" stroke-width="1"/>' +
        '<path d="M-3 -10 C-3 -13 -1 -15 1 -16" stroke="#4f8a2a" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="-4" cy="-3" rx="1.2" ry="4" fill="#ffffff" opacity="0.5"/></g>';
    }
    b += shadow(u, 52, 204, 36, 5, '#3a2a1a', 0.35) +
      '<path d="M20 180 H84 L78 204 H26 Z" fill="url(#' + u + 'basket)" stroke="#5a3a1a" stroke-width="1.6"/><path d="M24 188 H80 M26 196 H78" stroke="#a07a44" stroke-width="1.2"/>';
    for (var q = 0; q < 8; q++) b += chili(28 + q * 7, 176 - (q % 2) * 4, 1, q * 25 - 80);
    b += H.tufts([[230, 190], [262, 200], [118, 204]]);
    // ---- いきもの（からだが とうがらしの いぬ。よこに ながい）----
    var L = '#7a1410', W = '#9a7a5a';
    b += shadow(u, 168, 190, 84, 6.5, '#2a3a1c', 0.4) + '<!--C-->';
    // あし（4ほん）
    [[152, 180], [174, 182], [206, 180], [228, 176]].forEach(function (f) {
      b += '<ellipse cx="' + f[0] + '" cy="' + f[1] + '" rx="8" ry="10" fill="url(#' + u + 'fur)" stroke="' + W + '" stroke-width="2"/>' +
        '<ellipse cx="' + f[0] + '" cy="' + (f[1] + 7) + '" rx="9" ry="4.6" fill="url(#' + u + 'fur)" stroke="' + W + '" stroke-width="2"/>';
    });
    // とうがらしの からだ（さきは しっぽ）
    b += '<path d="M126 150 C134 124 182 116 214 128 C238 138 252 152 262 132 C266 150 258 172 236 176 C206 180 160 180 138 172 C128 168 124 160 126 150 Z" fill="url(#' + u + 'chili)" stroke="' + L + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M150 134 C180 124 210 126 232 140" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.45"/>' +
      '<path d="M168 162 C190 166 212 166 232 160" stroke="#9a140e" stroke-width="1.6" fill="none" opacity="0.6"/>';
    // へた（みどりの えりまき）
    b += '<path d="M126 128 C134 122 142 124 146 132 C150 140 150 154 146 164 C140 170 130 168 126 160 Z" fill="#5aa03a" stroke="#2f6a1c" stroke-width="2"/>' +
      '<path d="M132 130 l-6 -8 M140 128 l2 -9 M146 136 l8 -5" stroke="#4f8a2a" stroke-width="3" stroke-linecap="round"/>';
    // あたま
    b += '<ellipse cx="110" cy="122" rx="36" ry="31" fill="url(#' + u + 'fur)" stroke="' + W + '" stroke-width="2.6"/>';
    b += '<path d="M76 104 C64 112 62 134 72 146 C80 140 84 128 84 114 Z" fill="#c9844a" stroke="#7a4a20" stroke-width="2.2"/>' +
      '<path d="M144 104 C156 112 158 134 148 146 C140 140 136 128 136 114 Z" fill="#c9844a" stroke="#7a4a20" stroke-width="2.2"/>';
    b += hl(u, 96, 102, 9, 3.6, -24, 0.85);
    b += '<ellipse cx="110" cy="136" rx="15" ry="10" fill="#ffffff"/><ellipse cx="110" cy="130" rx="5" ry="3.6" fill="#2a1a12"/>' + hl(u, 108.4, 128.8, 1.6, 0.9, 0, 1);
    b += face(u, 110, 118, { gap: 14, r: 6.5, mouth: 'w', my: 18, mc: '#6a3a1a', cdx: 24, cdy: 10, cheek: '#ff5a5a', cheekOp: 0.75 });
    b += '<path d="M106 140 C106 148 114 148 114 140 Z" fill="#f2788a" stroke="#b84a5a" stroke-width="1.2"/>';
    // からさで ぽっと でる ゆげ
    b += '<g class="ns" fill="none" stroke="#ff8a6a" stroke-width="2.4" stroke-linecap="round" opacity="0.8"><path d="M76 84 c-4 -6 2 -10 -2 -16"/><path d="M144 82 c4 -6 -2 -10 2 -16"/></g>';
    b += '<!--/C-->';
    b += sparkle(86, 70, 5.5) + sparkle(160, 60, 4) + sparkle(56, 128, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 22 どうざんもぐら（あしお）
  // ======================================================================
  function artMogura(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#9cbfe0'], [0.6, '#e4e6e8'], [1, '#efe2d0']]) +
      rad(u + 'fur', [[0, '#8f8a96'], [0.55, '#5a5462'], [1, '#34303a']], 0.36, 0.3, 0.8) +
      rad(u + 'pink', [[0, '#ffe0e6'], [1, '#f29aae']], 0.4, 0.3, 0.8) +
      rad(u + 'helm', [[0, '#fff6b0'], [0.55, '#f2c22a'], [1, '#b8860e']], 0.35, 0.3, 0.8) +
      rad(u + 'ore', [[0, '#ffd2a0'], [0.5, '#d97a3a'], [1, '#8a3a14']], 0.35, 0.3, 0.8) +
      lin(u + 'beam', [[0, '#fff6c0', 0.8], [1, '#fff6c0', 0]], 0, 0, 1, 0.3) +
      lin(u + 'rock', [[0, '#9a8e82'], [1, '#625a52']]) +
      lin(u + 'wood', [[0, '#9a6a40'], [1, '#6a4428']], 0, 0, 1, 0);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[0, 88], [40, 64], [80, 76], [120, 54], [170, 70], [220, 52], [260, 66], [300, 60]], 130, '#9ea4c0'), 60, 70);
    // 中ほど：こうざんの いりぐち と レール
    var m = H.ridge([[0, 104], [80, 92], [160, 100], [240, 88], [300, 96]], 172, '#8a8478');
    m += '<path d="M60 150 L60 104 C60 84 120 84 120 104 L120 150 Z" fill="#2a2420"/>' +
      '<rect x="52" y="96" width="10" height="56" fill="url(#' + u + 'wood)"/><rect x="118" y="96" width="10" height="56" fill="url(#' + u + 'wood)"/><rect x="48" y="90" width="84" height="10" fill="url(#' + u + 'wood)"/>';
    m += '<path d="M76 150 L40 172 M104 150 L140 172" stroke="#7a6a5a" stroke-width="2.4"/>';
    for (var k = 0; k < 5; k++) m += '<path d="M' + (72 - k * 7) + ' ' + (154 + k * 4) + ' H' + (108 + k * 7) + '" stroke="#6a4a32" stroke-width="2"/>';
    m += '<g transform="translate(206 128)"><path d="M-24 -10 H24 L18 14 H-18 Z" fill="#6a6a72" stroke="#3a3a40" stroke-width="1.6"/>' +
      '<circle cx="-12" cy="16" r="5" fill="#3a3a40"/><circle cx="12" cy="16" r="5" fill="#3a3a40"/>' +
      '<circle cx="-10" cy="-12" r="7" fill="url(#' + u + 'ore)"/><circle cx="4" cy="-14" r="8" fill="url(#' + u + 'ore)"/><circle cx="14" cy="-11" r="6" fill="url(#' + u + 'ore)"/></g>';
    b += H.mid(u, m);
    // 手前：いわと どうの いし
    b += '<path d="M0 160 C80 152 220 152 300 159 V210 H0 Z" fill="url(#' + u + 'rock)"/>';
    [[34, 190, 10], [58, 200, 7], [262, 192, 11], [238, 204, 7]].forEach(function (o) {
      b += '<path d="M' + (o[0] - o[2]) + ' ' + o[1] + ' L' + (o[0] - o[2] * 0.4) + ' ' + (o[1] - o[2]) + ' L' + (o[0] + o[2] * 0.6) + ' ' + (o[1] - o[2] * 0.8) + ' L' + (o[0] + o[2]) + ' ' + o[1] + ' L' + o[0] + ' ' + (o[1] + o[2] * 0.6) + ' Z" fill="url(#' + u + 'ore)" stroke="#6a2a0a" stroke-width="1.2"/>' +
        H.sparkle(o[0] - o[2] * 0.3, o[1] - o[2] * 0.5, o[2] * 0.4, '#fff6d0');
    });
    // ---- いきもの（もぐら）----
    var helmet = '<path d="M110 112 C110 82 190 82 190 112 Z" fill="url(#' + u + 'helm)" stroke="#8a5a0a" stroke-width="2.2"/>' +
      '<rect x="104" y="108" width="92" height="8" rx="4" fill="#e0a81a" stroke="#8a5a0a" stroke-width="1.6"/>' +
      '<path d="M150 82 V108" stroke="#d09a14" stroke-width="3"/>' +
      '<path d="M162 94 L300 60 L300 140 Z" fill="url(#' + u + 'beam)" class="ns"/>' +
      '<circle cx="164" cy="96" r="8" fill="#fffbe0" stroke="#8a5a0a" stroke-width="1.8"/><circle cx="164" cy="96" r="4" fill="#ffffff"/>' + hl(u, 126, 92, 8, 3, -20, 0.8);
    var nose = '<ellipse cx="150" cy="140" rx="9" ry="7" fill="url(#' + u + 'pink)" stroke="#c46a7e" stroke-width="1.6"/><ellipse cx="148" cy="138" rx="2.4" ry="1.4" fill="#ffffff" opacity="0.8"/>';
    var hands = '<g fill="url(#' + u + 'pink)" stroke="#c46a7e" stroke-width="1.8">' +
      '<path d="M118 168 C108 168 104 176 108 182 C112 180 114 184 118 182 C120 186 124 184 126 180 C130 178 128 170 118 168 Z"/>' +
      '<path d="M182 168 C192 168 196 176 192 182 C188 180 186 184 182 182 C180 186 176 184 174 180 C170 178 172 170 182 168 Z"/></g>' +
      '<circle cx="150" cy="176" r="9" fill="url(#' + u + 'ore)" stroke="#6a2a0a" stroke-width="1.4"/>' + H.sparkle(147, 173, 3, '#fff6d0');
    b += critter(u, { cx: 150, cy: 126, hrx: 40, hry: 34, brx: 32, bry: 24, bdy: 44, fur: u + 'fur', line: '#24202a', belly: '#7a7482', head2: helmet,
      head3: nose, noHl: true, faceO: { gap: 16, r: 6, mouth: 'smile', my: 24, mc: '#c4c0cc', cdx: 27, cdy: 12, cheek: '#ff9fb2', cheekOp: 0.65 }, fy: -6, front: hands, feet: u + 'pink', shadowCol: '#2a2420' });
    b += sparkle(84, 70, 5.5) + sparkle(96, 128, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 23 うずまこい（とちぎし）
  // ======================================================================
  function artKoi(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#86c6f2'], [0.6, '#e0f0f4'], [1, '#f2f4e8']]) +
      lin(u + 'koi', [[0, '#ff7a5a'], [0.6, '#e8402a'], [1, '#b0241a']], 0, 0, 1, 1) +
      rad(u + 'white', [[0, '#ffffff'], [1, '#efe6dc']], 0.4, 0.3, 0.8) +
      lin(u + 'water', [[0, '#7cc8d8'], [1, '#2f86a8']]) +
      lin(u + 'kura', [[0, '#fbf8f0'], [1, '#e2dccc']]);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    // こいのぼり（かわの 上に たくさん）
    b += '<path d="M0 34 C100 50 200 50 300 34" stroke="#6a5a4a" stroke-width="1.2" fill="none"/>';
    [[30, 39, '#e8402a'], [70, 43, '#3f78d0'], [110, 45, '#f2b23a'], [150, 46, '#e85a9a'], [190, 45, '#3fae6a'], [230, 43, '#e8402a'], [270, 39, '#3f78d0']].forEach(function (k) {
      b += '<g transform="translate(' + k[0] + ' ' + k[1] + ')"><path d="M-2 0 C4 -4 18 -4 24 0 C26 2 26 6 24 8 L30 12 L22 12 C16 14 4 14 -2 10 Z" fill="' + k[2] + '" stroke="#3a2a2a" stroke-width="0.8"/>' +
        '<circle cx="2" cy="4" r="2.2" fill="#ffffff"/><circle cx="2" cy="4" r="1" fill="#2a2a2a"/><path d="M8 2 q2 4 0 8 M14 2 q2 4 0 8" stroke="#ffffff" stroke-width="0.8" fill="none" opacity="0.8"/></g>';
    });
    // 遠く
    b += H.far(u, H.ridge([[0, 100], [80, 90], [160, 96], [240, 86], [300, 92]], 120, '#aab8d2'), 70, 50);
    // 中ほど：くらの まち と うずまがわ
    var m = '';
    [[0, 70, 40], [44, 74, 36], [196, 72, 40], [240, 70, 60]].forEach(function (k) {
      m += '<rect x="' + k[0] + '" y="' + k[1] + '" width="' + k[2] + '" height="' + (130 - k[1]) + '" fill="url(#' + u + 'kura)"/>' +
        '<rect x="' + k[0] + '" y="112" width="' + k[2] + '" height="18" fill="#2f2a2a"/>' +
        '<path d="M' + (k[0] + 2) + ' 116 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6" stroke="#ffffff" stroke-width="1" fill="none" opacity="0.6"/>' +
        '<path d="M' + (k[0] - 4) + ' ' + (k[1] + 2) + ' L' + (k[0] + k[2] / 2) + ' ' + (k[1] - 12) + ' L' + (k[0] + k[2] + 4) + ' ' + (k[1] + 2) + ' Z" fill="#3a3a42"/>' +
        '<rect x="' + (k[0] + k[2] / 2 - 5) + '" y="' + (k[1] + 12) + '" width="10" height="10" fill="#2f2a2a"/>';
    });
    m += '<path d="M90 130 C92 108 98 94 104 86 M184 130 C182 108 178 96 172 88" stroke="#6a5a3a" stroke-width="3" fill="none"/>' +
      '<path d="M104 86 C96 96 92 110 94 126 M104 86 C112 98 112 110 108 124 M172 88 C166 98 164 112 168 126 M172 88 C180 98 182 112 178 124" stroke="#7cbf5a" stroke-width="3" fill="none" opacity="0.9"/>';
    m += '<path d="M0 128 H300 V170 H0 Z" fill="url(#' + u + 'water)"/>' +
      '<path d="M112 136 h50 l-6 8 h-38 Z" fill="#8a5a32"/>';
    b += H.mid(u, m);
    // 手前：かわ
    b += '<path d="M0 150 C80 146 220 146 300 150 V210 H0 Z" fill="url(#' + u + 'water)"/>';
    b += '<g fill="none" stroke="#ffffff" stroke-linecap="round" opacity="0.6"><path d="M20 170 q10 -4 20 0 t20 0" stroke-width="1.8"/><path d="M236 182 q10 -4 20 0 t20 0" stroke-width="1.8"/><path d="M40 198 h24 M226 200 h30" stroke-width="1.4"/></g>';
    b += '<ellipse cx="150" cy="190" rx="44" ry="7" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.7"/>';
    // ---- いきもの（こい。まえを むいて はねる）----
    b += '<!--C--><g transform="rotate(-8 150 130)">';
    // おびれ
    b += '<path d="M196 134 C214 118 230 114 240 118 C232 130 232 142 240 154 C228 156 212 150 196 140 Z" fill="url(#' + u + 'koi)" stroke="#7a1a10" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M200 136 L234 124 M200 138 L234 148" stroke="#ffd0c0" stroke-width="1.2" opacity="0.8"/>';
    // からだ
    b += '<path d="M96 134 C96 108 126 96 156 98 C182 100 200 116 202 136 C200 156 180 168 154 170 C124 172 96 160 96 134 Z" fill="url(#' + u + 'white)" stroke="#7a1a10" stroke-width="2.6"/>';
    b += '<path d="M134 100 C150 96 176 100 192 116 C186 126 170 130 160 124 C150 118 140 114 130 112 Z" fill="url(#' + u + 'koi)"/>' +
      '<path d="M160 150 C172 144 188 146 196 140 C194 154 180 164 166 166 Z" fill="url(#' + u + 'koi)"/>' +
      '<ellipse cx="116" cy="112" rx="12" ry="8" fill="url(#' + u + 'koi)" transform="rotate(-20 116 112)"/>';
    for (var s = 0; s < 4; s++) b += '<path d="M' + (150 + s * 11) + ' 128 q5 5 0 10" stroke="#e8c8b8" stroke-width="1.2" fill="none"/>';
    // ひれ
    b += '<path d="M150 98 C158 84 176 84 182 100 Z" fill="url(#' + u + 'koi)" stroke="#7a1a10" stroke-width="1.8"/>' +
      '<path d="M128 162 C126 176 136 180 144 168 Z" fill="url(#' + u + 'white)" stroke="#7a1a10" stroke-width="1.8"/>';
    b += hl(u, 120, 118, 16, 5, -15, 0.8);
    // かお
    b += H.eye(u, 118, 130, 7.5) + H.eye(u, 140, 128, 7) + H.cheek(u, 112, 146, 7, 5, '#ff8fa3', 0.7) + H.cheek(u, 148, 144, 6, 4.5, '#ff8fa3', 0.6);
    b += '<ellipse cx="104" cy="146" rx="6" ry="4.5" fill="#f2a0a0" stroke="#7a1a10" stroke-width="1.6"/>';
    b += '<path d="M100 148 C92 152 88 158 90 162 M108 150 C104 156 104 162 108 166" stroke="#7a1a10" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    b += '</g><!--/C-->';
    b += sparkle(78, 86, 5.5) + sparkle(228, 84, 6) + sparkle(244, 112, 3.2);
    return { defs: d, body: b };
  }

  T.add([
    { no: 15, id: 'kinugawakappa', name: 'きぬがわかっぱ', star: 2, type: 'かわ', area: 'にっこう', areaKanji: '日光（鬼怒川）',
      desc: 'きぬがわの けいこくに すむ。ふねを おして あげる やさしい こ。', art: artKappa },
    { no: 16, id: 'ishikoron', name: 'いしころん', star: 2, type: 'まち', area: 'うつのみや', areaKanji: '宇都宮（大谷）',
      desc: 'おおやいしから うまれた。ひんやり かたいけど こころは ぽかぽか。', art: artIshi },
    { no: 17, id: 'yashiogitsune', name: 'やしおぎつね', star: 2, type: 'はな', area: 'にっこう', areaKanji: '日光',
      desc: 'やしおつつじの 花かんむりが じまん。はるの やまを かけまわる。', art: artYashio },
    { no: 18, id: 'chausubiko', name: 'ちゃうすびこ', star: 2, type: 'やま', area: 'なす', areaKanji: '那須（茶臼岳）',
      desc: 'ちゃうすだけの ゆげから うまれた。おんせんが だいすき。', art: artChausu },
    { no: 19, id: 'ashikagafukurou', name: 'あしかがふくろう', star: 2, type: 'まち', area: 'あしかが', areaKanji: '足利（足利学校）',
      desc: 'あしかががっこうで べんきょうした。ものしりで なんでも しっている。', art: artFukurou },
    { no: 20, id: 'mayukko', name: 'まゆっこ', star: 2, type: 'まち', area: 'おやま', areaKanji: '小山（結城紬）',
      desc: 'つむぎの マントを きている。ふわふわの いとを だすのが とくい。', art: artMayu },
    { no: 21, id: 'pirikarainu', name: 'ぴりからいぬ', star: 2, type: 'たべもの', area: 'おおたわら', areaKanji: '大田原（とうがらし）',
      desc: 'からだが とうがらしの いぬ。からい ものを たべると げんき いっぱい。', art: artPirikara },
    { no: 22, id: 'douzanmogura', name: 'どうざんもぐら', star: 2, type: 'やま', area: 'あしお', areaKanji: '足尾',
      desc: 'あしおの やまで あなを ほる。ぴかぴかの どうを みつけるのが とくい。', art: artMogura },
    { no: 23, id: 'uzumakoi', name: 'うずまこい', star: 2, type: 'かわ', area: 'とちぎし', areaKanji: '栃木市（巴波川）',
      desc: 'くらの まちの うずまがわを およぐ。こいのぼりと ともだち。', art: artKoi }
  ]);
})();
