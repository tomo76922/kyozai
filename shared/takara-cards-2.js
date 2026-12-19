// たからばこの カード：★（2〜8ばん）。絵は すべて オリジナルの SVG。きまりは README の「カードの 絵の きまり」
(function () {
  'use strict';
  var T = window.TAKARA_CARDS;
  if (!T) return;
  var H = T.h, f1 = H.f1, lin = H.lin, rad = H.rad, face = H.face, hl = H.hl, sparkle = H.sparkle, shadow = H.shadow;

  // ---------- どうぶつの 形の 下じき ----------
  // あたまが 大きく、からだが 小さい かわいい 形。o の 中身：
  //   cx, cy：あたまの まんなか / hrx, hry：あたまの 大きさ / brx, bry, bdy：からだの 大きさと あたまからの きょり
  //   fur：毛の グラデーションの id / line：りんかくの 色 / behind：からだの うしろ（しっぽ・はね）
  //   ears：あたまの うしろ（みみ） / feet：あしの 色（false で なし） / belly：おなかの 色
  //   head2：あたまの 上（もよう・ぼうし） / faceO：かおの せってい / front：まえ（手・もちもの）
  function critter(u, o) {
    var cx = o.cx, cy = o.cy, hrx = o.hrx || 42, hry = o.hry || 36, brx = o.brx || 32, bry = o.bry || 25;
    var by = cy + (o.bdy || hry + 6), lw = o.lw || 2.6, line = o.line, fur = 'url(#' + o.fur + ')';
    var h = shadow(u, cx, by + bry + 2, brx + 18, 6.5, o.shadowCol || '#2a3a1c', 0.4);
    h += '<!--C-->';
    h += o.behind || '';
    h += '<ellipse cx="' + cx + '" cy="' + by + '" rx="' + brx + '" ry="' + bry + '" fill="' + fur + '" stroke="' + line + '" stroke-width="' + lw + '"/>';
    if (o.belly) h += '<ellipse cx="' + cx + '" cy="' + f1(by + 3) + '" rx="' + f1(brx * 0.58) + '" ry="' + f1(bry * 0.7) + '" fill="' + o.belly + '"/>';
    if (o.feet !== false) {
      var fc = o.feet ? 'url(#' + o.feet + ')' : fur;
      h += '<ellipse cx="' + f1(cx - brx * 0.55) + '" cy="' + f1(by + bry - 2) + '" rx="11" ry="6" fill="' + fc + '" stroke="' + line + '" stroke-width="2.2"/>' +
        '<ellipse cx="' + f1(cx + brx * 0.55) + '" cy="' + f1(by + bry - 2) + '" rx="11" ry="6" fill="' + fc + '" stroke="' + line + '" stroke-width="2.2"/>';
    }
    h += o.ears || '';
    h += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + hrx + '" ry="' + hry + '" fill="' + fur + '" stroke="' + line + '" stroke-width="' + lw + '"/>';
    h += o.head2 || '';
    if (!o.noHl) h += hl(u, f1(cx - hrx * 0.45), f1(cy - hry * 0.55), f1(hrx * 0.34), f1(hry * 0.18), -24, 0.85);
    h += o.head3 || '';
    h += face(u, cx, cy + (o.fy || 2), o.faceO);
    h += o.front || '';
    h += '<!--/C-->';
    return h;
  }
  H.critter = critter;

  // 手（からだの まえで もつ）
  function paws(cx, y, dx, fur, line) {
    return '<ellipse cx="' + (cx - dx) + '" cy="' + y + '" rx="7.5" ry="6" fill="url(#' + fur + ')" stroke="' + line + '" stroke-width="2"/>' +
      '<ellipse cx="' + (cx + dx) + '" cy="' + y + '" rx="7.5" ry="6" fill="url(#' + fur + ')" stroke="' + line + '" stroke-width="2"/>';
  }
  H.paws = paws;

  // ======================================================================
  // 2 かんぴょうりす（しもつけ）
  // ======================================================================
  function artKanpyo(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#8ccff3'], [0.62, '#ddf0f3'], [1, '#fbf2d6']]) +
      rad(u + 'sun', [[0, '#fffbe6'], [0.4, '#fff1bf', 0.8], [1, '#fff1bf', 0]]) +
      rad(u + 'fur', [[0, '#fbe0b8'], [0.55, '#dd9a56'], [1, '#a5602b']], 0.36, 0.3, 0.8) +
      lin(u + 'rib', [[0, '#fffdf2'], [1, '#efdcab']], 0, 0, 1, 1) +
      lin(u + 'gnd', [[0, '#a2d57c'], [1, '#5c9c43']]) +
      rad(u + 'gourd', [[0, '#f8fdec'], [0.55, '#c6e3a8'], [1, '#6f9f55']], 0.35, 0.3, 0.8);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/><circle cx="262" cy="26" r="64" fill="url(#' + u + 'sun)"/>';
    b += H.cloud(70, 40, 0.9, '#ffffff', 0.85) + H.cloud(190, 26, 0.6, '#ffffff', 0.7);
    b += H.far(u, H.ridge([[0, 118], [50, 104], [110, 112], [170, 98], [230, 110], [300, 102]], 150, '#b0c8dc') +
      H.ridge([[0, 128], [70, 116], [150, 124], [220, 114], [300, 122]], 150, '#a3c9a6'), 90, 60);
    // 中ほど：かんぴょう ほし
    var m = '<path d="M0 136 C80 128 220 128 300 134 V170 H0 Z" fill="#a9d483"/>';
    [[8, 112], [120, 232]].forEach(function (r) {
      var x0 = r[0], x1 = r[1];
      m += '<path d="M' + x0 + ' 100 H' + x1 + '" stroke="#8a6a4a" stroke-width="2.4"/>';
      for (var x = x0; x <= x1; x += (x1 - x0) / 2) m += '<path d="M' + x + ' 96 V146" stroke="#7c5c3e" stroke-width="2.6"/>';
      for (var k = x0 + 5; k < x1 - 2; k += 6.5) {
        var len = 30 + ((k * 7) % 11);
        m += '<path d="M' + f1(k) + ' 101 C' + f1(k + 2) + ' ' + (110) + ' ' + f1(k - 2) + ' ' + (118) + ' ' + f1(k + 1) + ' ' + (101 + len) + '" stroke="#fffaf0" stroke-width="3.6" fill="none" stroke-linecap="round"/>';
      }
    });
    m += H.bush(268, 124, 13, '#6aa257', '#55894a');
    b += H.mid(u, m);
    // 手前
    b += '<path d="M0 158 C80 150 220 150 300 157 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    b += H.tufts([[86, 178], [104, 196], [214, 186], [276, 200], [250, 172]]);
    // ふくべ（かんぴょうの もとに なる 大きな うり）
    b += shadow(u, 46, 200, 34, 6, '#2a3a1c', 0.35);
    b += '<ellipse cx="44" cy="182" rx="30" ry="22" fill="url(#' + u + 'gourd)" stroke="#557d42" stroke-width="2"/>' +
      '<path d="M24 172 C32 178 34 190 28 198 M44 160 C48 172 48 192 44 204 M64 172 C58 180 58 192 62 198" stroke="#8fbf72" stroke-width="2" fill="none" opacity="0.8"/>' +
      '<path d="M44 160 C42 154 46 150 50 151" stroke="#6b5a2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>' + hl(u, 32, 170, 9, 4, -25, 0.8);
    // しっぽ（かんぴょうの リボン）
    var tail = '';
    [['M178 186 C214 188 236 164 226 132 C218 106 192 104 194 126 C196 140 214 138 212 126', 12],
      ['M176 178 C206 176 224 156 216 130', 9],
      ['M182 190 C222 196 246 168 238 134 C232 108 210 96 202 104', 8]].forEach(function (t) {
      tail += '<path d="' + t[0] + '" fill="none" stroke="#c9a86a" stroke-width="' + (t[1] + 3) + '" stroke-linecap="round"/>' +
        '<path d="' + t[0] + '" fill="none" stroke="url(#' + u + 'rib)" stroke-width="' + t[1] + '" stroke-linecap="round"/>';
    });
    tail += '<path d="M184 186 C214 186 232 162 222 136" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.8" stroke-linecap="round"/>';
    var ears = '<path d="M128 108 C122 88 126 72 134 66 C142 78 148 92 148 104 Z" fill="url(#' + u + 'fur)" stroke="#7a4420" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M134 70 L131 60 L138 68 Z" fill="#7a4420"/>' +
      '<path d="M182 108 C188 88 184 72 176 66 C168 78 162 92 162 104 Z" fill="url(#' + u + 'fur)" stroke="#7a4420" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M176 70 L179 60 L172 68 Z" fill="#7a4420"/>' +
      '<path d="M134 100 C132 90 134 80 136 76" stroke="#f6c9a0" stroke-width="3" fill="none" stroke-linecap="round"/>';
    var muzzle = '<ellipse cx="155" cy="143" rx="15" ry="9" fill="#fff1dc" opacity="0.9"/>' +
      '<path d="M151 137 L159 137 L155 141.5 Z" fill="#5a3218"/>';
    var front = 
      // ちいさな ふくべを もつ
      '<ellipse cx="155" cy="176" rx="12" ry="10" fill="url(#' + u + 'gourd)" stroke="#557d42" stroke-width="1.6"/>' +
      '<path d="M155 166 C154 162 157 160 159 161" stroke="#6b5a2e" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      paws(155, 178, 14, u + 'fur', '#7a4420');
    b += critter(u, { cx: 155, cy: 126, hrx: 40, hry: 34, brx: 30, bry: 23, bdy: 44, fur: u + 'fur', line: '#7a4420', behind: tail, ears: ears,
      belly: '#fbe7c8', head2: muzzle, front: front, faceO: { gap: 15, r: 7, mouth: 'w', my: 18, mc: '#6b3a1c', cdx: 28, cdy: 12 } });
    b += sparkle(110, 66, 6) + sparkle(252, 76, 5) + sparkle(98, 120, 3.5);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 3 ゆばすずめ（にっこう）
  // ======================================================================
  function artYuba(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#bde0f0'], [0.6, '#f2efd9'], [1, '#fbe8c2']]) +
      rad(u + 'fur', [[0, '#f7e2c2'], [0.55, '#c88c58'], [1, '#8c5830']], 0.36, 0.3, 0.8) +
      lin(u + 'cap', [[0, '#b8693a'], [1, '#7e4320']]) +
      lin(u + 'yuba', [[0, '#fffbe4'], [0.5, '#f6e3a4'], [1, '#e3c26c']], 0, 0, 1, 1) +
      lin(u + 'road', [[0, '#d9ccb0'], [1, '#b39d78']]) +
      lin(u + 'moss', [[0, '#8dbd5e'], [1, '#4c7f34']]) +
      lin(u + 'ray', [[0, '#ffffff', 0.55], [1, '#ffffff', 0]], 0, 0, 1, 1);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[60, 120], [110, 100], [150, 94], [190, 102], [240, 120]], 140, '#b5c3d6'), 90, 50);
    // 中ほど：すぎなみき（おくへ つづく）
    var m = '<path d="M0 130 L130 118 L170 118 L300 130 V170 H0 Z" fill="#8fb36c"/>';
    m += '<path d="M120 170 L144 118 L156 118 L180 170 Z" fill="url(#' + u + 'road)"/>';
    var trees = [[10, 34, 12], [46, 54, 10], [76, 70, 8], [98, 82, 6.5], [116, 92, 5], [128, 100, 4]];
    trees.forEach(function (t) {
      [t[0], 300 - t[0]].forEach(function (x) {
        m += '<rect x="' + f1(x - t[2] / 2) + '" y="' + t[1] + '" width="' + t[2] + '" height="' + f1(132 - t[1] + t[2]) + '" fill="#6b4a32"/>' +
          '<rect x="' + f1(x - t[2] / 2) + '" y="' + t[1] + '" width="' + f1(t[2] * 0.3) + '" height="' + f1(132 - t[1] + t[2]) + '" fill="#8e6a4c"/>';
      });
    });
    trees.forEach(function (t, i) {
      [t[0], 300 - t[0]].forEach(function (x) {
        var hh = 70 - i * 9;
        m += H.cedar(x, t[1] + 10, hh, i % 2 ? '#3f6b3a' : '#4a7a40', '#3f6b3a');
      });
    });
    b += H.mid(u, m);
    // ひかりの すじ
    b += '<path d="M40 0 L90 0 L170 170 L140 170 Z" fill="url(#' + u + 'ray)" opacity="0.6"/>' +
      '<path d="M110 0 L130 0 L190 170 L176 170 Z" fill="url(#' + u + 'ray)" opacity="0.45"/>';
    // 手前：いしだたみの みち と こけ
    b += '<path d="M0 160 C40 154 90 152 110 152 L190 152 C210 152 260 154 300 160 V210 H0 Z" fill="url(#' + u + 'moss)"/>' +
      '<path d="M96 210 L124 152 L176 152 L204 210 Z" fill="url(#' + u + 'road)"/>' +
      '<path d="M112 180 H188 M104 196 H196 M118 166 H182 M140 152 L134 210 M160 152 L166 210" stroke="#a08a66" stroke-width="1.2" opacity="0.7"/>';
    b += H.tufts([[30, 186], [62, 200], [246, 190], [276, 176], [80, 170]], '#3f7a2e');
    // しだ
    [[24, 204, -20], [280, 204, 20]].forEach(function (f) {
      var h = '<g transform="translate(' + f[0] + ' ' + f[1] + ') rotate(' + f[2] + ')"><path d="M0 0 Q2 -18 -2 -34" stroke="#3c7a2c" stroke-width="1.6" fill="none"/>';
      for (var i = 0; i < 6; i++) h += '<ellipse cx="' + (i % 2 ? 4 : -4) + '" cy="' + (-6 - i * 5) + '" rx="5" ry="2" fill="#5aa043" transform="rotate(' + (i % 2 ? -20 : 20) + ' ' + (i % 2 ? 4 : -4) + ' ' + (-6 - i * 5) + ')"/>';
      b += h + '</g>';
    });
    // ---- いきもの（まるい すずめ）----
    var cx = 150, cy = 146;
    b += shadow(u, cx, 194, 44, 6, '#2a3a1c', 0.4) + '<!--C-->';
    // しっぽ
    b += '<path d="M184 160 L206 150 L204 162 L210 168 L186 172 Z" fill="url(#' + u + 'cap)" stroke="#5a3016" stroke-width="2" stroke-linejoin="round"/>';
    // からだ（まる）
    b += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="44" ry="42" fill="url(#' + u + 'fur)" stroke="#5a3016" stroke-width="2.6"/>';
    b += '<path d="M112 128 C116 100 134 102 150 104 C168 104 186 102 188 128 C176 118 164 116 150 116 C136 116 124 118 112 128 Z" fill="url(#' + u + 'cap)"/>';
    b += '<ellipse cx="' + cx + '" cy="158" rx="28" ry="24" fill="#fbf1de"/>';
    // ゆばの はね
    function wing(sx) {
      var w = '<g transform="translate(' + cx + ' 0) scale(' + sx + ' 1) translate(' + (-cx) + ' 0)">' +
        '<path d="M112 140 C92 140 84 156 90 168 C96 178 108 180 118 176 C112 170 114 164 120 162 C112 158 112 150 118 146 Z" fill="url(#' + u + 'yuba)" stroke="#c9a24e" stroke-width="2" stroke-linejoin="round" opacity="0.97"/>' +
        '<path d="M96 156 C100 160 106 160 110 158 M94 166 C100 170 106 170 112 168 M102 148 C104 150 108 150 112 149" stroke="#d6b35e" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
        '<path d="M100 146 C96 150 94 156 96 160" stroke="#ffffff" stroke-width="1.8" fill="none" opacity="0.8" stroke-linecap="round"/></g>';
      return w;
    }
    b += wing(1) + wing(-1);
    b += hl(u, 128, 116, 12, 5, -24, 0.7);
    b += face(u, cx, 134, { gap: 15, r: 6.5, mouth: 'none', cdx: 27, cdy: 9 });
    b += '<path d="M144 142 L156 142 L150 150 Z" fill="#e8b04a" stroke="#9a6a1c" stroke-width="1.4" stroke-linejoin="round"/>';
    b += '<path d="M140 190 v6 M146 190 v6 M154 190 v6 M160 190 v6" stroke="#d9806a" stroke-width="2.6" stroke-linecap="round"/>';
    b += '<!--/C-->';
    b += sparkle(96, 104, 5.5) + sparkle(210, 112, 6) + sparkle(204, 86, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 4 なすのこうし（なす）
  // ======================================================================
  function artNasu(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#7cc4f0'], [0.6, '#d6eef6'], [1, '#f2f6e2']]) +
      rad(u + 'fur', [[0, '#ffffff'], [0.6, '#f6f3ee'], [1, '#d6d0c8']], 0.36, 0.3, 0.8) +
      rad(u + 'nose', [[0, '#ffe0e6'], [1, '#f2a3b2']], 0.4, 0.3, 0.8) +
      lin(u + 'gnd', [[0, '#9fd877'], [1, '#4f9a3a']]) +
      rad(u + 'bell', [[0, '#fff6c0'], [0.5, '#f2c33a'], [1, '#b8841a']], 0.35, 0.3, 0.8) +
      rad(u + 'milk', [[0, '#ffffff'], [1, '#dfe8ef']], 0.35, 0.3, 0.8);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.cloud(60, 34, 1, '#ffffff', 0.9) + H.cloud(240, 46, 0.8, '#ffffff', 0.85);
    // 遠く：ちゃうすだけ と けむり
    b += H.far(u, H.ridge([[0, 112], [40, 100], [80, 92], [104, 74], [130, 66], [156, 70], [180, 88], [220, 96], [260, 92], [300, 104]], 150, '#9fb0d2') +
      '<path d="M138 64 C130 50 146 44 140 30 C136 20 146 12 150 8" stroke="#ffffff" stroke-width="9" fill="none" opacity="0.75" stroke-linecap="round"/>', 86, 64);
    // 中ほど：まきば・さく・赤い やねの なや
    var m = H.ridge([[0, 128], [60, 118], [130, 124], [200, 114], [300, 122]], 172, '#8fca6a');
    m += '<rect x="212" y="98" width="40" height="30" fill="#f4efe6"/><path d="M206 100 L232 82 L258 100 Z" fill="#c9443a"/>' +
      '<rect x="226" y="110" width="12" height="18" fill="#8a5a3a"/>' +
      '<rect x="258" y="86" width="14" height="42" rx="7" fill="#dfe3e8"/><path d="M258 90 C258 80 272 80 272 90 Z" fill="#9aa6b5"/>';
    m += H.bush(184, 110, 12, '#5f9a4a', '#4e8040') + H.bush(36, 112, 14, '#5f9a4a', '#4e8040');
    // さく
    m += '<path d="M0 140 C80 134 220 134 300 140 M0 148 C80 142 220 142 300 148" stroke="#a7825c" stroke-width="2"/>';
    for (var x = 6; x < 300; x += 24) m += '<path d="M' + x + ' 134 V152" stroke="#8a6644" stroke-width="2.6"/>';
    b += H.mid(u, m);
    // 手前
    b += '<path d="M0 158 C80 150 220 150 300 157 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    b += H.tufts([[40, 190], [70, 176], [232, 184], [266, 198], [104, 202]]);
    [[28, 176, 0.9, '#ffffff'], [58, 198, 0.8, '#fff4a6'], [246, 172, 0.9, '#ffffff'], [276, 188, 0.8, '#fff4a6'], [214, 204, 0.7, '#ffffff']].forEach(function (f) {
      b += H.flower(f[0], f[1], f[2], f[3], '#f2b43a', '#d8d0c0');
    });
    // ぎゅうにゅうびん
    b += shadow(u, 228, 200, 14, 4, '#2a3a1c', 0.35) +
      '<path d="M220 166 h14 v6 c6 4 8 10 8 16 v10 c0 4 -4 6 -8 6 h-14 c-4 0 -8 -2 -8 -6 v-10 c0 -6 2 -12 8 -16 Z" fill="url(#' + u + 'milk)" stroke="#9aa9b6" stroke-width="1.6"/>' +
      '<rect x="219" y="162" width="16" height="6" rx="2" fill="#3f8fd0"/><rect x="216" y="184" width="22" height="9" fill="#7ec0ee" opacity="0.7"/>' + hl(u, 222, 180, 2, 6, 0, 0.9);
    // ---- いきもの（ホルスタインの こうし）----
    var ears = '<ellipse cx="104" cy="120" rx="18" ry="8" fill="url(#' + u + 'fur)" stroke="#5a5048" stroke-width="2.4" transform="rotate(-20 104 120)"/>' +
      '<ellipse cx="106" cy="120" rx="11" ry="4" fill="#f6c2cc" transform="rotate(-20 106 120)"/>' +
      '<ellipse cx="196" cy="120" rx="18" ry="8" fill="url(#' + u + 'fur)" stroke="#5a5048" stroke-width="2.4" transform="rotate(20 196 120)"/>' +
      '<ellipse cx="194" cy="120" rx="11" ry="4" fill="#f6c2cc" transform="rotate(20 194 120)"/>' +
      '<path d="M128 98 C124 88 128 82 134 84 C134 90 134 94 136 98 Z" fill="#f3e6c8" stroke="#a08a5a" stroke-width="1.8"/>' +
      '<path d="M172 98 C176 88 172 82 166 84 C166 90 166 94 164 98 Z" fill="#f3e6c8" stroke="#a08a5a" stroke-width="1.8"/>';
    var spots = '<path d="M118 110 C126 100 142 102 144 112 C146 122 132 126 124 122 C118 120 114 116 118 110 Z" fill="#2f2a2a"/>' +
      '<path d="M170 98 C180 98 186 106 182 112 C176 116 166 112 166 106 Z" fill="#2f2a2a"/>';
    var bodySpot = '<path d="M168 160 C178 156 184 166 180 174 C176 180 166 178 164 172 Z" fill="#2f2a2a"/>';
    var front = '<ellipse cx="150" cy="146" rx="22" ry="13" fill="url(#' + u + 'nose)" stroke="#c97b8c" stroke-width="2"/>' +
      '<ellipse cx="142" cy="146" rx="3" ry="4" fill="#b85a6e"/><ellipse cx="158" cy="146" rx="3" ry="4" fill="#b85a6e"/>' +
      '<path d="M146 153 Q150 157 154 153" stroke="#9a4a5e" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      // くびの すず
      '<path d="M128 160 Q150 170 172 160" stroke="#d24a4a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="150" cy="170" r="7" fill="url(#' + u + 'bell)" stroke="#8a5a10" stroke-width="1.6"/><path d="M146 172 h8" stroke="#8a5a10" stroke-width="1.4"/>';
    b += critter(u, { cx: 150, cy: 124, hrx: 42, hry: 34, brx: 34, bry: 24, bdy: 46, fur: u + 'fur', line: '#5a5048', ears: ears, head2: spots,
      behind: bodySpot, feet: false, faceO: { gap: 17, r: 6.5, mouth: 'none', cdx: 30, cdy: 10, my: 0 }, fy: -6, front: front });
    // ひづめ
    b = b.replace('<!--/C-->', '<rect x="128" y="186" width="12" height="10" rx="4" fill="#ffffff" stroke="#5a5048" stroke-width="2"/><rect x="160" y="186" width="12" height="10" rx="4" fill="#ffffff" stroke="#5a5048" stroke-width="2"/>' +
      '<rect x="128" y="192" width="12" height="5" rx="2" fill="#6b5a4a"/><rect x="160" y="192" width="12" height="5" rx="2" fill="#6b5a4a"/><!--/C-->');
    b += sparkle(96, 84, 5.5) + sparkle(206, 74, 6) + sparkle(84, 148, 3.5);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 5 ましこだぬき（ましこ）
  // ======================================================================
  function artMashiko(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#a5cde8'], [0.6, '#f0e6d2'], [1, '#f6d9ad']]) +
      rad(u + 'fur', [[0, '#e9dccb'], [0.55, '#a8896a'], [1, '#6f5640']], 0.36, 0.3, 0.8) +
      rad(u + 'pot', [[0, '#e0a060'], [0.5, '#9a5420'], [1, '#5a2c0e']], 0.35, 0.3, 0.8) +
      lin(u + 'wood', [[0, '#c7905a'], [1, '#8a5a30']]) +
      lin(u + 'kiln', [[0, '#c98758'], [1, '#9a5a34']]) +
      rad(u + 'pot2', [[0, '#7a96a8'], [0.6, '#3f5a6c'], [1, '#253846']], 0.35, 0.3, 0.8);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.far(u, H.ridge([[0, 110], [60, 100], [120, 108], [190, 96], [250, 104], [300, 98]], 150, '#a9bccd'), 86, 64);
    // 中ほど：のぼりがま
    var m = H.ridge([[0, 136], [80, 126], [160, 112], [230, 104], [300, 110]], 172, '#9cbf78');
    for (var i = 0; i < 5; i++) {
      var x = 120 + i * 30, y = 126 - i * 6;
      m += '<path d="M' + x + ' ' + (y + 18) + ' C' + x + ' ' + (y - 2) + ' ' + (x + 30) + ' ' + (y - 2) + ' ' + (x + 30) + ' ' + (y + 18) + ' Z" fill="url(#' + u + 'kiln)"/>' +
        '<path d="M' + (x + 10) + ' ' + (y + 18) + ' C' + (x + 10) + ' ' + (y + 8) + ' ' + (x + 20) + ' ' + (y + 8) + ' ' + (x + 20) + ' ' + (y + 18) + ' Z" fill="#3a2418"/>';
    }
    m += '<rect x="268" y="80" width="10" height="34" fill="#8a4a2a"/>' +
      '<path d="M273 78 C266 66 280 60 272 46 C268 38 276 30 280 26" stroke="#ffffff" stroke-width="7" fill="none" opacity="0.6" stroke-linecap="round"/>';
    m += '<path d="M24 120 L56 104 L88 120 Z" fill="#5c4a3c"/><rect x="30" y="120" width="52" height="24" fill="#d9c3a0"/>';
    m += H.bush(104, 124, 12, '#6a9a52', '#557f45');
    b += H.mid(u, m);
    // 手前：たなと やきもの
    b += '<rect y="164" width="300" height="46" fill="url(#' + u + 'wood)"/><path d="M0 165 H300" stroke="#e0b07a" stroke-width="2"/>' +
      '<path d="M0 186 C80 182 160 190 300 184" stroke="#6a4020" stroke-width="1" opacity="0.4" fill="none"/>';
    function pot(x, y, s, grad) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + shadow(u, 0, 2, 20, 4, '#3a2210', 0.4) +
        '<path d="M-10 -40 C-12 -34 -20 -30 -20 -18 C-20 -4 -12 0 0 0 C12 0 20 -4 20 -18 C20 -30 12 -34 10 -40 Z" fill="url(#' + u + grad + ')" stroke="#3a2210" stroke-width="1.6"/>' +
        '<ellipse cx="0" cy="-40" rx="10.5" ry="3" fill="#2a1a10"/>' +
        '<path d="M-17 -26 C-12 -24 -10 -18 -6 -22 C-2 -26 2 -20 6 -22 C10 -24 12 -20 17 -26 C14 -32 -14 -32 -17 -26 Z" fill="#f2ead8" opacity="0.9"/>' +
        '<ellipse cx="-9" cy="-14" rx="3" ry="7" fill="#ffffff" opacity="0.45"/></g>';
    }
    b += pot(36, 184, 0.95, 'pot') + pot(70, 188, 0.7, 'pot2') + pot(262, 186, 0.9, 'pot2') + pot(232, 190, 0.6, 'pot');
    // ---- いきもの（たぬき）----
    var ears = '<ellipse cx="122" cy="100" rx="11" ry="12" fill="#5a4030" stroke="#3a2618" stroke-width="2.2"/>' +
      '<ellipse cx="178" cy="100" rx="11" ry="12" fill="#5a4030" stroke="#3a2618" stroke-width="2.2"/>';
    var tail = '<path d="M176 178 C206 182 222 166 214 148 C206 134 190 140 192 152" fill="none" stroke="#3a2618" stroke-width="18" stroke-linecap="round"/>' +
      '<path d="M176 178 C206 182 222 166 214 148 C206 134 190 140 192 152" fill="none" stroke="#9a7a5a" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="M205 172 L214 164 M212 158 L218 148" stroke="#4a3424" stroke-width="5" stroke-linecap="round"/>';
    var mask = '<path d="M118 126 C122 112 140 114 146 124 C148 132 140 138 132 136 C124 140 116 134 118 126 Z" fill="#6a4c36" opacity="0.85"/>' +
      '<path d="M182 126 C178 112 160 114 154 124 C152 132 160 138 168 136 C176 140 184 134 182 126 Z" fill="#6a4c36" opacity="0.85"/>' +
      '<ellipse cx="150" cy="140" rx="16" ry="11" fill="#f4ebde"/>';
    // ましこやきの ぼうし（かきゆうに ぬかじろの ながれ）
    var hat = '<g transform="translate(0 -8)"><path d="M112 110 C112 84 130 70 150 70 C170 70 188 84 188 110 Z" fill="url(#' + u + 'pot)" stroke="#3a2210" stroke-width="2.2"/>' +
      '<path d="M114 96 C120 92 124 102 130 96 C136 90 140 100 146 94 C152 88 156 100 162 94 C168 88 172 100 178 94 C182 92 186 96 187 98 C184 84 168 72 150 72 C132 72 116 84 114 96 Z" fill="#f2ead8" opacity="0.92"/>' +
      '<rect x="108" y="106" width="84" height="7" rx="3.5" fill="#7a3e16" stroke="#3a2210" stroke-width="1.6"/>' +
      hl(u, 132, 82, 10, 4, -20, 0.8) + '</g>';
    var front = '<path d="M146 136 L154 136 L150 140 Z" fill="#2a1a10"/>' +
      // ゆのみ
      '<path d="M140 168 h20 l-2 14 c-1 3 -3 4 -6 4 h-4 c-3 0 -5 -1 -6 -4 Z" fill="url(#' + u + 'pot2)" stroke="#1f2e38" stroke-width="1.4"/>' +
      '<ellipse cx="150" cy="168" rx="10" ry="2.6" fill="#a7c98a"/>' + paws(150, 176, 15, u + 'fur', '#3a2618');
    b += critter(u, { cx: 150, cy: 128, hrx: 42, hry: 34, brx: 32, bry: 25, bdy: 46, fur: u + 'fur', line: '#3a2618', ears: ears, behind: tail,
      belly: '#f1e4d0', head2: mask + hat, noHl: true, faceO: { gap: 17, r: 6.5, mouth: 'smile', my: 18, mc: '#3a2618', cdx: 30, cdy: 10 }, fy: -2, front: front, shadowCol: '#3a2210' });
    b += sparkle(98, 60, 5.5) + sparkle(206, 58, 6) + sparkle(222, 92, 3.5);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 6 にらがえる（とちぎし）
  // ======================================================================
  function artNira(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#93d0ef'], [0.6, '#e3f2ef'], [1, '#f3f4dc']]) +
      rad(u + 'fur', [[0, '#d8f7b4'], [0.55, '#7ccc5a'], [1, '#3f8f34']], 0.36, 0.3, 0.8) +
      lin(u + 'soil', [[0, '#9a6a44'], [1, '#6a4428']]) +
      lin(u + 'leaf', [[0, '#9be070'], [1, '#3f8f2e']], 0, 0, 1, 1) +
      rad(u + 'eyeb', [[0, '#ecffd8'], [0.6, '#8fd86a'], [1, '#4e9a3c']], 0.4, 0.3, 0.8);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += H.cloud(230, 32, 0.9, '#ffffff', 0.85);
    // 遠く：おおひらさん
    b += H.far(u, H.ridge([[0, 112], [50, 98], [100, 104], [150, 90], [200, 100], [250, 94], [300, 106]], 150, '#a7bfd4'), 86, 64);
    // 中ほど：にらばたけの うね
    var m = '<path d="M0 130 C80 122 220 122 300 130 V172 H0 Z" fill="#8d6a4a"/>';
    for (var r = 0; r < 4; r++) {
      var y = 134 + r * 9;
      m += '<path d="M0 ' + y + ' C80 ' + (y - 6) + ' 220 ' + (y - 6) + ' 300 ' + y + '" stroke="#6fb04e" stroke-width="' + (4 + r) + '" fill="none"/>';
      for (var x = 4 + r * 3; x < 300; x += 9 - r) m += '<path d="M' + x + ' ' + (y - 1) + ' l-1 -' + (5 + r * 1.5) + ' M' + (x + 3) + ' ' + (y - 1) + ' l1.5 -' + (6 + r * 1.5) + '" stroke="#7cc25a" stroke-width="1.2"/>';
    }
    m += '<path d="M224 120 C224 104 266 104 266 120 Z" fill="#f2f8fb" opacity="0.85"/>';
    b += H.mid(u, m);
    // 手前：つち と にら
    b += '<path d="M0 162 C80 154 220 154 300 162 V210 H0 Z" fill="url(#' + u + 'soil)"/>';
    function niraClump(x, y, s) {
      var h = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
      for (var k = -4; k <= 4; k++) h += '<path d="M' + (k * 1.5) + ' 0 Q' + (k * 3) + ' -16 ' + (k * 5.5) + ' -30" stroke="url(#' + u + 'leaf)" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
      return h + '</g>';
    }
    b += niraClump(30, 200, 1) + niraClump(62, 196, 0.8) + niraClump(244, 198, 0.9) + niraClump(276, 202, 1.05);
    // にらの 白い 花
    function umbel(x, y, s) {
      var h = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
      for (var k = 0; k < 9; k++) { var a = k / 9 * Math.PI * 2; h += '<g transform="translate(' + f1(Math.cos(a) * 6) + ' ' + f1(Math.sin(a) * 4.5) + ')">' + H.flower(0, 0, 0.55, '#ffffff', '#e9d98a', '#cfd8c0') + '</g>'; }
      return h + H.flower(0, 0, 0.6, '#ffffff', '#e9d98a', '#cfd8c0') + '</g>';
    }
    b += '<path d="M276 202 L282 164" stroke="#5aa043" stroke-width="1.8"/>' + umbel(282, 162, 1);
    // ---- いきもの（かえる）----
    var cx = 150, cy = 140;
    b += shadow(u, cx, 196, 54, 7, '#2a1a10', 0.45) + '<!--C-->';
    // うしろあし
    b += '<ellipse cx="106" cy="182" rx="20" ry="12" fill="url(#' + u + 'fur)" stroke="#2f6a2b" stroke-width="2.4"/>' +
      '<ellipse cx="194" cy="182" rx="20" ry="12" fill="url(#' + u + 'fur)" stroke="#2f6a2b" stroke-width="2.4"/>';
    // からだ
    b += '<path d="M100 150 C100 116 124 106 150 106 C176 106 200 116 200 150 C200 178 180 192 150 192 C120 192 100 178 100 150 Z" fill="url(#' + u + 'fur)" stroke="#2f6a2b" stroke-width="2.6"/>';
    b += '<ellipse cx="150" cy="168" rx="32" ry="20" fill="#f3fbdf"/>';
    // にらの かみ
    for (var k = -5; k <= 5; k++) {
      b += '<path d="M' + (150 + k * 2.4) + ' 110 Q' + (150 + k * 4) + ' 92 ' + (150 + k * 7.5) + ' ' + (74 + Math.abs(k) * 3) + '" stroke="#2f6a2b" stroke-width="4.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M' + (150 + k * 2.4) + ' 110 Q' + (150 + k * 4) + ' 92 ' + (150 + k * 7.5) + ' ' + (74 + Math.abs(k) * 3) + '" stroke="url(#' + u + 'leaf)" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }
    b += '<path d="M150 108 L156 70" stroke="#4f9a3a" stroke-width="1.6"/>' + umbel(157, 68, 0.75);
    // 目の もりあがり
    b += '<circle cx="124" cy="116" r="17" fill="url(#' + u + 'eyeb)" stroke="#2f6a2b" stroke-width="2.4"/>' +
      '<circle cx="176" cy="116" r="17" fill="url(#' + u + 'eyeb)" stroke="#2f6a2b" stroke-width="2.4"/>';
    b += H.eye(u, 124, 118, 8) + H.eye(u, 176, 118, 8);
    b += hl(u, 116, 104, 6, 3, -20, 0.9) + hl(u, 168, 104, 6, 3, -20, 0.9);
    b += H.cheek(u, 112, 144, 10, 6, '#ff8fa3', 0.7) + H.cheek(u, 188, 144, 10, 6, '#ff8fa3', 0.7);
    b += '<path d="M130 142 Q150 156 170 142" stroke="#2f6a2b" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    // まえあし
    b += '<path d="M120 186 c-6 2 -10 6 -8 8 c4 0 6 -2 8 -2 c0 2 2 4 4 4 c2 -2 2 -4 0 -6 Z" fill="url(#' + u + 'fur)" stroke="#2f6a2b" stroke-width="1.8"/>' +
      '<path d="M180 186 c6 2 10 6 8 8 c-4 0 -6 -2 -8 -2 c0 2 -2 4 -4 4 c-2 -2 -2 -4 0 -6 Z" fill="url(#' + u + 'fur)" stroke="#2f6a2b" stroke-width="1.8"/>';
    b += '<!--/C-->';
    b += sparkle(92, 92, 6) + sparkle(214, 80, 5.5) + sparkle(222, 112, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 7 さつきねずみ（かぬま）
  // ======================================================================
  function artSatsuki(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#a7d6f0'], [0.6, '#eef4ec'], [1, '#f9efe0']]) +
      rad(u + 'fur', [[0, '#fff4e4'], [0.55, '#efd2ae'], [1, '#c89a6e']], 0.36, 0.3, 0.8) +
      rad(u + 'back', [[0, '#a6845e'], [1, '#6a4a2e']], 0.4, 0.3, 0.8) +
      lin(u + 'gnd', [[0, '#b7d98e'], [1, '#6ea153']]) +
      lin(u + 'potg', [[0, '#5a86b8'], [1, '#2f5480']]) +
      lin(u + 'trunk', [[0, '#9a7a5a'], [1, '#5a3e28']], 0, 0, 1, 0);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    // 遠く：こがしやま（いわの やま）
    b += H.far(u, H.ridge([[0, 116], [40, 104], [70, 96], [90, 84], [106, 90], [124, 80], [146, 92], [180, 98], [230, 92], [300, 108]], 150, '#a0b2cc'), 86, 64);
    // 中ほど：にわの さつき
    var m = '<path d="M0 134 C80 126 220 126 300 134 V172 H0 Z" fill="#a4cc82"/>';
    [[30, 126, 16, '#f07aa0'], [70, 130, 12, '#ffffff'], [214, 128, 15, '#e8566e'], [256, 124, 17, '#f59ab8'], [290, 132, 11, '#ffffff']].forEach(function (t) {
      m += H.bush(t[0], t[1], t[2], '#5f8f48', '#4c7a3a');
      for (var k = 0; k < 9; k++) m += '<circle cx="' + f1(t[0] + Math.cos(k * 2.4) * t[2] * 0.8) + '" cy="' + f1(t[1] + Math.sin(k * 2.4) * t[2] * 0.6) + '" r="2.8" fill="' + t[3] + '"/>';
    });
    m += '<rect x="96" y="140" width="110" height="6" fill="#8a6a4a"/><rect x="100" y="146" width="6" height="16" fill="#7a5a3c"/><rect x="196" y="146" width="6" height="16" fill="#7a5a3c"/>';
    b += H.mid(u, m);
    // 手前：ぼんさい
    b += '<path d="M0 162 C80 156 220 156 300 162 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    b += shadow(u, 50, 202, 36, 5, '#2a3a1c', 0.35) +
      '<path d="M18 184 H82 L76 202 H24 Z" fill="url(#' + u + 'potg)" stroke="#1f3a5a" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<rect x="14" y="180" width="72" height="6" rx="2" fill="#4a78aa" stroke="#1f3a5a" stroke-width="1.4"/>' +
      '<path d="M48 182 C44 170 54 164 50 152 C48 146 54 142 56 138" stroke="url(#' + u + 'trunk)" stroke-width="7" fill="none" stroke-linecap="round"/>';
    b += H.bush(52, 130, 22, '#5f9a48', '#4c7a3a');
    for (var k = 0; k < 16; k++) b += H.flower(f1(52 + Math.cos(k * 2.39) * 20 * Math.sqrt((k + 1) / 16)), f1(132 + Math.sin(k * 2.39) * 14 * Math.sqrt((k + 1) / 16)), 0.95, k % 3 ? '#f478a0' : '#ffd0de', '#c83a64');
    b += H.tufts([[238, 186], [270, 198], [116, 204]]);
    // ---- いきもの（はりねずみ。せなかが さつきの 花）----
    var back = '<path d="M112 160 C104 120 126 92 162 94 C196 96 214 126 206 166 C190 178 130 178 112 160 Z" fill="url(#' + u + 'back)" stroke="#4a3220" stroke-width="2.6"/>';
    for (var i = 0; i < 14; i++) {
      var a = Math.PI * (1.05 + i / 13 * 0.95), rr = 50;
      var x = 160 + Math.cos(a) * rr, y = 136 + Math.sin(a) * rr * 0.82;
      back += '<path d="M' + f1(x) + ' ' + f1(y) + ' l' + f1(Math.cos(a) * 9) + ' ' + f1(Math.sin(a) * 9) + '" stroke="#4a3220" stroke-width="3" stroke-linecap="round"/>';
    }
    var fl = '';
    [[132, 108, 1.6, '#f478a0'], [152, 100, 1.7, '#ffffff'], [174, 104, 1.6, '#e8566e'], [192, 118, 1.5, '#f59ab8'], [124, 128, 1.4, '#ffffff'], [146, 122, 1.5, '#e8566e'],
      [168, 124, 1.6, '#f478a0'], [196, 140, 1.4, '#ffffff'], [184, 150, 1.3, '#f478a0']].forEach(function (f) {
      fl += '<ellipse cx="' + (f[0] + 6) + '" cy="' + (f[1] + 6) + '" rx="6" ry="3" fill="#4f8a3a" transform="rotate(30 ' + (f[0] + 6) + ' ' + (f[1] + 6) + ')"/>' +
        H.flower(f[0], f[1], f[2], f[3], '#c83a64', '#d77a96');
    });
    var cx = 136, cy = 148;
    b += shadow(u, 158, 194, 54, 6.5, '#2a3a1c', 0.4) + '<!--C-->' + back + fl;
    // かお（まえむき）
    b += '<path d="M100 150 C100 128 116 118 136 120 C150 122 160 134 160 150 C160 170 146 182 128 182 C110 182 100 170 100 150 Z" fill="url(#' + u + 'fur)" stroke="#4a3220" stroke-width="2.6"/>';
    b += '<ellipse cx="118" cy="164" rx="9" ry="7" fill="#f2c9a8"/>' + '<ellipse cx="112" cy="162" rx="4.5" ry="3.6" fill="#3a2218"/>' + hl(u, 111, 160, 1.6, 1, 0, 1);
    b += H.eye(u, 126, 146, 6) + H.eye(u, 146, 144, 6);
    b += H.cheek(u, 134, 164, 7, 5, '#ff8fa3', 0.7) + H.cheek(u, 154, 158, 6, 4.5, '#ff8fa3', 0.6);
    b += '<path d="M118 172 Q124 176 130 172" stroke="#6a3a28" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    b += hl(u, 116, 130, 8, 3.5, -24, 0.85);
    b += '<ellipse cx="132" cy="188" rx="10" ry="6" fill="url(#' + u + 'fur)" stroke="#4a3220" stroke-width="2"/>' +
      '<ellipse cx="184" cy="188" rx="10" ry="6" fill="url(#' + u + 'fur)" stroke="#4a3220" stroke-width="2"/>';
    b += '<!--/C-->';
    b += sparkle(98, 96, 5.5) + sparkle(228, 90, 6) + sparkle(234, 118, 3.2);
    return { defs: d, body: b };
  }

  // ======================================================================
  // 8 かたくりちょう（みかもやま）
  // ======================================================================
  function artKatakuri(u) {
    var d = H.baseDefs(u) +
      H.sky(u, [[0, '#b2dcf2'], [0.6, '#f1eff6'], [1, '#f7eef0']]) +
      rad(u + 'fur', [[0, '#fff8ff'], [0.55, '#e9d6f4'], [1, '#b89ad0']], 0.36, 0.3, 0.8) +
      lin(u + 'wing', [[0, '#f6d8f4'], [0.5, '#c98ad8'], [1, '#8a4fb0']], 0, 0, 1, 1) +
      lin(u + 'wing2', [[0, '#fbe6f8'], [1, '#b674cf']], 0, 0, 1, 1) +
      lin(u + 'gnd', [[0, '#c3b18e'], [1, '#8f7a58']]) +
      lin(u + 'kleaf', [[0, '#9ccf7a'], [1, '#4f8a3a']], 0, 0, 1, 1);
    var b = '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    // 遠く：みかもやま（なだらかな 2つの こぶ）
    b += H.far(u, H.ridge([[0, 120], [50, 100], [90, 86], [120, 92], [150, 84], [190, 90], [240, 104], [300, 116]], 150, '#a7b8d4'), 84, 66);
    // 中ほど：はるの ぞうきばやし と かたくりの むらさき
    var m = H.ridge([[0, 126], [80, 118], [160, 122], [230, 114], [300, 120]], 172, '#c9b996');
    [20, 52, 96, 206, 238, 274].forEach(function (x, i) {
      m += '<path d="M' + x + ' 140 L' + (x + 1) + ' ' + (56 + (i % 3) * 10) + '" stroke="#8a8078" stroke-width="' + (3 + (i % 2)) + '"/>' +
        '<path d="M' + x + ' ' + (90 + i * 3) + ' l-12 -14 M' + x + ' ' + (80 + i * 2) + ' l10 -12" stroke="#8a8078" stroke-width="1.6"/>';
    });
    m += '<path d="M0 50 C60 40 110 56 150 48 C200 40 250 52 300 44 V0 H0 Z" fill="#cfe6b4" opacity="0.6"/>';
    for (var k = 0; k < 70; k++) {
      var x = (k * 37) % 300, y = 128 + ((k * 13) % 40);
      m += '<circle cx="' + x + '" cy="' + y + '" r="' + (1.6 + (k % 3) * 0.5) + '" fill="' + (k % 4 ? '#b77ad0' : '#d9a6ea') + '"/>';
    }
    b += H.mid(u, m);
    // 手前：かたくりの 花
    b += '<path d="M0 166 C80 158 220 158 300 166 V210 H0 Z" fill="url(#' + u + 'gnd)"/>';
    function kata(x, y, s, flip) {
      var h = '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')">' +
        '<ellipse cx="-10" cy="-2" rx="14" ry="5" fill="url(#' + u + 'kleaf)" transform="rotate(-10 -10 -2)"/>' +
        '<ellipse cx="10" cy="0" rx="13" ry="4.5" fill="url(#' + u + 'kleaf)" transform="rotate(14 10 0)"/>' +
        '<circle cx="-12" cy="-2" r="1.3" fill="#6a4a5a" opacity="0.6"/><circle cx="-6" cy="-3" r="1.1" fill="#6a4a5a" opacity="0.6"/>' +
        '<path d="M0 0 C1 -14 4 -26 10 -32" stroke="#7a5a6a" stroke-width="1.6" fill="none"/>';
      [[-28, 8], [-8, 10], [12, 9], [32, 8]].forEach(function (p) {
        h += '<path d="M10 -32 C' + (10 + p[0] * 0.3) + ' -30 ' + (10 + p[0] * 0.5) + ' -26 ' + (10 + p[0] * 0.4) + ' -18 C' + (10 + p[0] * 0.55) + ' -24 ' + (10 + p[0] * 0.7) + ' -36 ' + (10 + p[0] * 0.45) + ' -42 C' + (10 + p[0] * 0.3) + ' -38 12 -36 10 -32 Z" fill="#c48ad8" stroke="#8a4fb0" stroke-width="0.8"/>';
      });
      return h + '</g>';
    }
    b += kata(30, 196, 1, false) + kata(272, 200, 1.05, true) + kata(64, 204, 0.7, true) + kata(238, 206, 0.7, false);
    // ---- いきもの（ちょう）----
    var cx = 150, cy = 118;
    b += shadow(u, cx, 192, 40, 5, '#3a2a1a', 0.3) + '<!--C-->';
    function wings(sx) {
      return '<g transform="translate(' + cx + ' 0) scale(' + sx + ' 1) translate(' + (-cx) + ' 0)">' +
        '<path d="M140 112 C120 84 92 64 72 70 C58 76 64 104 84 118 C100 128 124 126 140 120 Z" fill="url(#' + u + 'wing)" stroke="#6a3a8a" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M140 126 C122 130 100 142 96 160 C94 172 110 176 122 166 C132 156 138 142 142 132 Z" fill="url(#' + u + 'wing2)" stroke="#6a3a8a" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M132 114 L118 104 L112 112 L100 100 M128 132 L116 144" stroke="#7a3a9a" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>' +
        '<path d="M84 80 C78 88 80 98 88 104" stroke="#ffffff" stroke-width="2.4" fill="none" opacity="0.7" stroke-linecap="round"/>' +
        '<circle cx="96" cy="88" r="4" fill="#ffffff" opacity="0.55"/><circle cx="108" cy="154" r="3" fill="#ffffff" opacity="0.55"/></g>';
    }
    b += wings(1) + wings(-1);
    // からだ
    b += '<ellipse cx="' + cx + '" cy="140" rx="12" ry="22" fill="url(#' + u + 'fur)" stroke="#6a3a8a" stroke-width="2.2"/>' +
      '<path d="M140 136 Q150 140 160 136 M140 146 Q150 150 160 146 M142 156 Q150 159 158 156" stroke="#c9a8dd" stroke-width="1.6" fill="none"/>';
    // しょっかく
    b += '<path d="M142 98 C136 80 128 72 120 70 M158 98 C164 80 172 72 180 70" stroke="#6a3a8a" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="119" cy="70" r="4.5" fill="#f6c8f0" stroke="#6a3a8a" stroke-width="1.8"/><circle cx="181" cy="70" r="4.5" fill="#f6c8f0" stroke="#6a3a8a" stroke-width="1.8"/>';
    // あたま
    b += '<circle cx="' + cx + '" cy="' + cy + '" r="24" fill="url(#' + u + 'fur)" stroke="#6a3a8a" stroke-width="2.4"/>';
    b += hl(u, 140, 106, 8, 4, -24, 0.9);
    b += face(u, cx, cy, { gap: 10, r: 5.6, mouth: 'smile', my: 10, mc: '#6a3a8a', cdx: 15, cdy: 8, cheek: '#ff8fbf' });
    b += '<!--/C-->';
    b += sparkle(222, 64, 6) + sparkle(78, 150, 4.5) + sparkle(228, 158, 3.5) + sparkle(64, 60, 3.2);
    return { defs: d, body: b };
  }

  T.add([
    { no: 2, id: 'kanpyorisu', name: 'かんぴょうりす', star: 1, type: 'たべもの', area: 'しもつけ', areaKanji: '下野',
      desc: 'かんぴょうの ほしばで うまれた。ながい しっぽで くるくる あそぶ。', art: artKanpyo },
    { no: 3, id: 'yubasuzume', name: 'ゆばすずめ', star: 1, type: 'たべもの', area: 'にっこう', areaKanji: '日光',
      desc: 'すぎなみきに すんでいる。ゆばの はねで ふわっと とぶ。', art: artYuba },
    { no: 4, id: 'nasukoushi', name: 'なすの こうし', star: 1, type: 'やま', area: 'なす', areaKanji: '那須',
      desc: 'なすの まきばで そだった。しぼりたての ぎゅうにゅうが だいすき。', art: artNasu },
    { no: 5, id: 'mashikodanuki', name: 'ましこだぬき', star: 1, type: 'まち', area: 'ましこ', areaKanji: '益子',
      desc: 'ましこやきの ぼうしが じまん。おちゃを いれるのが じょうず。', art: artMashiko },
    { no: 6, id: 'niragaeru', name: 'にらがえる', star: 1, type: 'たべもの', area: 'とちぎし', areaKanji: '栃木市',
      desc: 'にらばたけで うまれた。あたまの にらは げんきの しるし。', art: artNira },
    { no: 7, id: 'satsukinezumi', name: 'さつきねずみ', star: 1, type: 'はな', area: 'かぬま', areaKanji: '鹿沼',
      desc: 'せなかに さつきの 花が さく。ぼんさいの そばで ひるね する。', art: artSatsuki },
    { no: 8, id: 'katakurichou', name: 'かたくりちょう', star: 1, type: 'はな', area: 'みかもやま', areaKanji: '三毳山',
      desc: 'はるの みかもやまに あらわれる。かたくりの 花の はねで まう。', art: artKatakuri }
  ]);
})();
