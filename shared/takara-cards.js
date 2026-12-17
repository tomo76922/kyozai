// たからばこの カード（ふしぎな いきもの）。絵は すべて この ファイルの 中で かく オリジナルの SVG です。
// 絵の きまり（線・色・光・かげ・目）は README の「カードの 絵の きまり」を 見てください。
// 絵の 大きさは 300×210（目もり）。id は カードごとに 接頭辞（u）を つけて、ほかの カードと ぶつからないように する。
(function () {
  'use strict';

  // ---------- 共通の 部品 ----------
  function f1(n) { return Math.round(n * 10) / 10; }

  // ぼかし・かげ・光（遠く・中ほど・かげ・光・ほっぺ）
  function baseDefs(u) {
    return '' +
      '<filter id="' + u + 'fF" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
      '<filter id="' + u + 'fM" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="1.1"/></filter>' +
      '<filter id="' + u + 'fS" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="4"/></filter>' +
      '<filter id="' + u + 'fG" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>' +
      '<filter id="' + u + 'fC" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
      // 目（下が すこし 明るい こげ茶）
      '<linearGradient id="' + u + 'eye" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#24140f"/><stop offset="0.6" stop-color="#3c2519"/><stop offset="1" stop-color="#7a4f36"/></linearGradient>' +
      // 目（水の いきもの：こい 青）
      '<linearGradient id="' + u + 'eyeB" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#0f1f3d"/><stop offset="0.6" stop-color="#1b3766"/><stop offset="1" stop-color="#3f7fb3"/></linearGradient>' +
      // 遠くの もやー（下ほど 白っぽく）
      '<linearGradient id="' + u + 'haze" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.55"/></linearGradient>';
  }

  // 目：たて長の だ円＋キャッチライト 2つ（左上 大・右下 小）
  function eye(u, x, y, r, grad) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + f1(r * 1.2) + '" fill="url(#' + u + (grad || 'eye') + ')"/>' +
      '<circle cx="' + f1(x - r * 0.32) + '" cy="' + f1(y - r * 0.42) + '" r="' + f1(r * 0.42) + '" fill="#ffffff"/>' +
      '<circle cx="' + f1(x + r * 0.38) + '" cy="' + f1(y + r * 0.42) + '" r="' + f1(r * 0.2) + '" fill="#ffffff" opacity="0.9"/>';
  }
  // ほっぺ（ぼかした ピンク）
  function cheek(u, x, y, rx, ry, color, op) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + (color || '#ff8fa3') + '" opacity="' + (op || 0.6) + '" filter="url(#' + u + 'fC)"/>';
  }
  // きらきら（4つの とがり）
  function sparkle(x, y, s, color, op) {
    var k = s * 0.18;
    return '<path d="M' + f1(x) + ' ' + f1(y - s) + ' Q' + f1(x + k) + ' ' + f1(y - k) + ' ' + f1(x + s) + ' ' + f1(y) +
      ' Q' + f1(x + k) + ' ' + f1(y + k) + ' ' + f1(x) + ' ' + f1(y + s) + ' Q' + f1(x - k) + ' ' + f1(y + k) + ' ' + f1(x - s) + ' ' + f1(y) +
      ' Q' + f1(x - k) + ' ' + f1(y - k) + ' ' + f1(x) + ' ' + f1(y - s) + ' Z" fill="' + (color || '#ffffff') + '" opacity="' + (op == null ? 0.95 : op) + '"/>';
  }
  // 地面の かげ（ぼかした だ円）
  function shadow(u, x, y, rx, ry, color, op) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + (color || '#203018') + '" opacity="' + (op || 0.35) + '" filter="url(#' + u + 'fS)"/>';
  }
  // 点の ならびを 線で つなぐ
  function poly(pts) {
    return pts.map(function (p, i) { return (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1]); }).join(' ') + ' Z';
  }

  // いちご（x,y が まんなか。s で 大きさ）
  function berry(u, x, y, s, rot) {
    var h = '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' +
      '<path d="M0 14 C-9 9 -13 -1 -11 -6 C-8 -11 8 -11 11 -6 C13 -1 9 9 0 14 Z" fill="url(#' + u + 'berry)" stroke="#a3202c" stroke-width="1.6" stroke-linejoin="round"/>';
    [[-5, -3], [0, -4], [5, -3], [-6, 2], [-1, 1], [4, 2], [-3, 6], [2, 7]].forEach(function (p) {
      h += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="0.9" ry="1.3" fill="#ffe27a"/>';
    });
    h += '<ellipse cx="-5" cy="-3" rx="2.2" ry="4" fill="#ffffff" opacity="0.5" transform="rotate(25 -5 -3)"/>' +
      '<path d="M0 -8 L-7 -11 L-3 -7 L-6 -4 L0 -6.5 L6 -4 L3 -7 L7 -11 Z" fill="#5aa83a" stroke="#3c7a25" stroke-width="1" stroke-linejoin="round"/>' +
      '</g>';
    return h;
  }
  // いちごの 葉（3まい）
  function leaf3(x, y, s, rot) {
    var one = function (a) {
      return '<g transform="rotate(' + a + ')"><ellipse cx="0" cy="-10" rx="6.5" ry="9" fill="url(#LEAF)" stroke="#3c7a25" stroke-width="1.2"/>' +
        '<path d="M0 -2 L0 -17 M0 -8 L-3.5 -12 M0 -11 L3.5 -14.5 M0 -8 L3.5 -12" stroke="#3c7a25" stroke-width="0.8" fill="none" stroke-linecap="round"/></g>';
    };
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' + one(-50) + one(50) + one(0) + '</g>';
  }
  // ぎょうざ（羽根なし。x,y が まんなか）
  function gyoza(u, x, y, s, rot) {
    var h = '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' +
      '<path d="M-24 5 C-22 -15 22 -15 24 5 C12 10 -12 10 -24 5 Z" fill="url(#' + u + 'skin)" stroke="#b98b4e" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M-23 5 C-12 9.5 12 9.5 23 5 C14 6 -14 6 -23 5 Z" fill="#c9792c" opacity="0.85"/>';
    // ひだ
    [-14, -7, 0, 7, 14].forEach(function (px) {
      h += '<path d="M' + px + ' -9 Q' + (px + 3) + ' -4 ' + (px + 1) + ' 0" stroke="#d6b47a" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
    });
    h += '<ellipse cx="-9" cy="-6" rx="6" ry="2.2" fill="#ffffff" opacity="0.6" transform="rotate(-12 -9 -6)"/></g>';
    return h;
  }
  // もみじ（7つの とがり）
  function momiji(x, y, s, rot, color, stroke) {
    var lobes = [[-168, 7], [-130, 9], [-90, 10.5], [-50, 9], [-12, 7], [25, 4.5], [155, 4.5]];
    var pts = [];
    for (var i = 0; i < lobes.length; i++) {
      var a = lobes[i][0], r = lobes[i][1];
      pts.push([r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)]);
      var nx = i + 1 < lobes.length ? lobes[i + 1][0] : lobes[0][0] + 360;
      var mid = (a + nx) / 2, ir = (a === 25) ? 1.6 : 3.2;
      pts.push([ir * Math.cos(mid * Math.PI / 180), ir * Math.sin(mid * Math.PI / 180)]);
    }
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' +
      '<path d="' + poly(pts) + '" fill="' + color + '" stroke="' + (stroke || '#8f2a1c') + '" stroke-width="0.8" stroke-linejoin="round"/>' +
      '<path d="M0 0 L0 -9 M0 0 L-7 -6 M0 0 L7 -6 M0 0 L-6 -1 M0 0 L6 -1 M0 0 L0 5" stroke="' + (stroke || '#8f2a1c') + '" stroke-width="0.6" opacity="0.6" fill="none"/></g>';
  }

  // ======================================================================
  // ★ いちごうさ（もおか）
  // ======================================================================
  function artIchigousa(u) {
    var d = baseDefs(u) +
      '<linearGradient id="' + u + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd6f3"/><stop offset="0.6" stop-color="#e4f3f1"/><stop offset="1" stop-color="#fff5d8"/></linearGradient>' +
      '<radialGradient id="' + u + 'sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fffbe6"/><stop offset="0.4" stop-color="#fff3c2" stop-opacity="0.8"/><stop offset="1" stop-color="#fff3c2" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + u + 'mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d77c"/><stop offset="1" stop-color="#86bd5a"/></linearGradient>' +
      '<linearGradient id="' + u + 'fore" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86c862"/><stop offset="1" stop-color="#4d963a"/></linearGradient>' +
      '<linearGradient id="LEAF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fd468"/><stop offset="1" stop-color="#3f8f2e"/></linearGradient>' +
      '<linearGradient id="' + u + 'berry" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8f8a"/><stop offset="0.45" stop-color="#ee3a48"/><stop offset="1" stop-color="#b21d2e"/></linearGradient>' +
      '<radialGradient id="' + u + 'fur" cx="0.36" cy="0.28" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#fff2f4"/><stop offset="1" stop-color="#f3c3cd"/></radialGradient>' +
      '<linearGradient id="' + u + 'ear" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9290"/><stop offset="0.5" stop-color="#ec3646"/><stop offset="1" stop-color="#ad1b2d"/></linearGradient>' +
      '<linearGradient id="' + u + 'cal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd468"/><stop offset="1" stop-color="#3f8f2e"/></linearGradient>';
    // LEAF は カードごとに 名前を かえる
    d = d.replace('id="LEAF"', 'id="' + u + 'leaf"');

    var b = '';
    // 空と 光
    b += '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += '<circle cx="44" cy="26" r="70" fill="url(#' + u + 'sun)"/>';
    // 遠く：山なみ（ぼかし・青み）
    b += '<g filter="url(#' + u + 'fF)">' +
      '<path d="M0 112 C30 98 52 92 78 100 C104 86 126 80 150 92 C176 84 205 90 228 98 C252 88 280 92 300 100 V150 H0 Z" fill="#b5cde0"/>' +
      '<path d="M0 124 C40 108 80 112 120 120 C160 110 210 106 250 116 C270 112 290 114 300 118 V150 H0 Z" fill="#a2c8ad"/>' +
      '<rect y="88" width="300" height="62" fill="url(#' + u + 'haze)"/></g>';
    // 中ほど：はたけと いちごの ハウス
    b += '<g filter="url(#' + u + 'fM)">' +
      '<path d="M0 136 C70 128 220 126 300 134 V172 H0 Z" fill="url(#' + u + 'mid)"/>' +
      '<path d="M0 146 C80 140 220 139 300 145 M0 152 C80 146 220 145 300 151 M0 159 C80 153 220 152 300 158 M0 166 C80 160 220 159 300 165" fill="none" stroke="#5f9a46" stroke-width="3" opacity="0.55"/>' +
      '<g fill="#e8414c"><circle cx="40" cy="146" r="1.6"/><circle cx="96" cy="151" r="1.6"/><circle cx="210" cy="150" r="1.6"/><circle cx="262" cy="157" r="1.6"/><circle cx="70" cy="158" r="1.6"/><circle cx="236" cy="144" r="1.6"/></g>' +
      '<g fill="#6aa257"><circle cx="110" cy="129" r="8"/><circle cx="121" cy="125" r="10"/><circle cx="133" cy="129" r="7"/><circle cx="182" cy="127" r="7"/><circle cx="192" cy="124" r="9"/></g>';
    [[12, 88], [212, 282]].forEach(function (r) {
      var x0 = r[0], x1 = r[1], top = 117;
      b += '<path d="M' + x0 + ' 142 C' + x0 + ' ' + top + ' ' + x1 + ' ' + top + ' ' + x1 + ' 142 Z" fill="#f5fbff" opacity="0.92"/>' +
        '<path d="M' + x0 + ' 142 C' + x0 + ' ' + top + ' ' + x1 + ' ' + top + ' ' + x1 + ' 142" fill="none" stroke="#c9dce4" stroke-width="1.4"/>';
      for (var k = 1; k < 5; k++) {
        var x = x0 + (x1 - x0) * k / 5;
        var t = k / 5, y = 142 - 3 * t * (1 - t) * (142 - top);
        b += '<path d="M' + f1(x) + ' ' + f1(y) + ' L' + f1(x) + ' 142" stroke="#d5e5ec" stroke-width="1.2"/>';
      }
      b += '<path d="M' + (x0 + 6) + ' 134 C' + (x0 + 12) + ' 124 ' + (x0 + 26) + ' 121 ' + (x0 + 36) + ' 121" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.9" stroke-linecap="round"/>';
    });
    b += '</g>';
    // 手前：じめんと いちごの かぶ
    b += '<path d="M0 160 C80 150 220 150 300 158 V210 H0 Z" fill="url(#' + u + 'fore)"/>';
    b += '<path d="M0 166 C90 157 210 157 300 164" fill="none" stroke="#a6dc84" stroke-width="2" opacity="0.7"/>';
    [[72, 176], [100, 170], [204, 172], [226, 178], [120, 186], [186, 186]].forEach(function (g) {
      b += '<path d="M' + (g[0] - 5) + ' ' + g[1] + ' Q' + (g[0] - 4) + ' ' + (g[1] - 6) + ' ' + (g[0] - 7) + ' ' + (g[1] - 10) + ' M' + g[0] + ' ' + g[1] + ' Q' + g[0] + ' ' + (g[1] - 8) + ' ' + (g[0] + 1) + ' ' + (g[1] - 13) +
        ' M' + (g[0] + 5) + ' ' + g[1] + ' Q' + (g[0] + 5) + ' ' + (g[1] - 6) + ' ' + (g[0] + 8) + ' ' + (g[1] - 9) + '" fill="none" stroke="#4f9a3a" stroke-width="1.6" stroke-linecap="round"/>';
    });
    b += leaf3(26, 190, 1.05, -18).replace(/LEAF/g, u + 'leaf') + leaf3(48, 184, 0.95, 14).replace(/LEAF/g, u + 'leaf') + leaf3(14, 204, 0.9, 4).replace(/LEAF/g, u + 'leaf');
    b += berry(u, 56, 198, 1.05, -10) + berry(u, 34, 202, 0.85, 12);
    b += leaf3(270, 188, 1.05, 16).replace(/LEAF/g, u + 'leaf') + leaf3(250, 196, 0.9, -12).replace(/LEAF/g, u + 'leaf') + leaf3(290, 202, 0.85, 8).replace(/LEAF/g, u + 'leaf');
    b += berry(u, 244, 202, 0.95, 8) + berry(u, 280, 206, 0.8, -6);
    // しろい 花
    [[86, 194, 1], [222, 190, 0.85], [104, 204, 0.7]].forEach(function (p) {
      var h = '<g transform="translate(' + p[0] + ' ' + p[1] + ') scale(' + p[2] + ')">';
      for (var k = 0; k < 5; k++) h += '<ellipse cx="0" cy="-3.6" rx="2.8" ry="3.4" fill="#ffffff" stroke="#e2d9c8" stroke-width="0.5" transform="rotate(' + (k * 72) + ')"/>';
      b += h + '<circle r="1.8" fill="#f5c542"/></g>';
    });

    // ---- いきもの ----
    b += shadow(u, 150, 197, 50, 7, '#2a5a20', 0.4);
    b += '<!--C-->';
    // みみ（いちご）
    function ear(tr) {
      var h = '<g transform="' + tr + '">' +
        '<path d="M116 112 C111 88 118 62 132 45 C146 62 153 88 148 112 Z" fill="url(#' + u + 'ear)" stroke="#a3202c" stroke-width="2.4" stroke-linejoin="round"/>';
      [[126, 62], [136, 62], [122, 74], [131, 73], [141, 74], [120, 87], [129, 86], [138, 86], [145, 88], [122, 100], [132, 99], [141, 100]].forEach(function (p) {
        h += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="1.4" ry="2.1" fill="#ffe27a" stroke="#c99b2c" stroke-width="0.5"/>';
      });
      h += '<path d="M122 104 C117 86 121 70 129 56" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.55" stroke-linecap="round"/>';
      // へた
      h += '<g transform="translate(132 111)">';
      for (var k = 0; k < 5; k++) {
        h += '<ellipse cx="0" cy="-7" rx="4" ry="8" fill="url(#' + u + 'cal)" stroke="#3c7a25" stroke-width="1.3" transform="rotate(' + (-80 + k * 40) + ')"/>';
      }
      return h + '</g></g>';
    }
    b += ear('rotate(-14 132 112)');
    b += ear('translate(300 0) scale(-1 1) rotate(-14 132 112)');
    // からだ・あし
    b += '<ellipse cx="150" cy="175" rx="37" ry="24" fill="url(#' + u + 'fur)" stroke="#d48c9b" stroke-width="2.6"/>';
    b += '<ellipse cx="131" cy="195" rx="12" ry="6.5" fill="url(#' + u + 'fur)" stroke="#d48c9b" stroke-width="2.4"/>';
    b += '<ellipse cx="169" cy="195" rx="12" ry="6.5" fill="url(#' + u + 'fur)" stroke="#d48c9b" stroke-width="2.4"/>';
    // あたま
    b += '<ellipse cx="150" cy="137" rx="48" ry="39" fill="url(#' + u + 'fur)" stroke="#d48c9b" stroke-width="2.6"/>';
    b += '<ellipse cx="127" cy="114" rx="17" ry="7.5" fill="#ffffff" opacity="0.95" transform="rotate(-24 127 114)" filter="url(#' + u + 'fC)"/>';
    // かお
    b += eye(u, 132, 139, 7) + eye(u, 168, 139, 7);
    b += cheek(u, 117, 153, 10, 6.5) + cheek(u, 183, 153, 10, 6.5);
    b += '<ellipse cx="150" cy="149" rx="3.2" ry="2.3" fill="#f27a8c"/>';
    b += '<path d="M143.5 153.5 Q146.8 158 150 153.5 Q153.2 158 156.5 153.5" fill="none" stroke="#b0606e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    // いちごを だいて いる
    b += berry(u, 150, 178, 0.95, 0);
    b += '<ellipse cx="137" cy="180" rx="8" ry="6.5" fill="url(#' + u + 'fur)" stroke="#d48c9b" stroke-width="2.2"/>';
    b += '<ellipse cx="163" cy="180" rx="8" ry="6.5" fill="url(#' + u + 'fur)" stroke="#d48c9b" stroke-width="2.2"/>';
    b += '<!--/C-->';
    // きらきら
    b += sparkle(94, 96, 7) + sparkle(208, 104, 5.5) + sparkle(216, 78, 3.5) + sparkle(88, 120, 3);
    return { defs: d, body: b };
  }

  // ======================================================================
  // ★★★ ぎょうざごん（うつのみや）
  // ======================================================================
  function artGyozagon(u) {
    var d = baseDefs(u) +
      '<linearGradient id="' + u + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa3d8"/><stop offset="0.38" stop-color="#c7b3d9"/><stop offset="0.72" stop-color="#f8c59a"/><stop offset="1" stop-color="#ffe0ae"/></linearGradient>' +
      '<radialGradient id="' + u + 'sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6d6"/><stop offset="0.35" stop-color="#ffe2a6" stop-opacity="0.8"/><stop offset="1" stop-color="#ffd08a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + u + 'wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b87436"/><stop offset="0.25" stop-color="#9c5a26"/><stop offset="1" stop-color="#6e3a17"/></linearGradient>' +
      '<radialGradient id="' + u + 'plate" cx="0.45" cy="0.35" r="0.7"><stop offset="0" stop-color="#ffffff"/><stop offset="0.8" stop-color="#eef2f6"/><stop offset="1" stop-color="#cfd8e2"/></radialGradient>' +
      '<linearGradient id="' + u + 'skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="0.7" stop-color="#f6e4bb"/><stop offset="1" stop-color="#e8c88c"/></linearGradient>' +
      '<radialGradient id="' + u + 'drg" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stop-color="#d4f7bd"/><stop offset="0.55" stop-color="#86d375"/><stop offset="1" stop-color="#4c9b46"/></radialGradient>' +
      '<radialGradient id="' + u + 'belly" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#f2dca0"/></radialGradient>' +
      '<radialGradient id="' + u + 'hane" cx="0.6" cy="0.7" r="0.9"><stop offset="0" stop-color="#ffe29a"/><stop offset="0.5" stop-color="#eba64c"/><stop offset="1" stop-color="#b66a22"/></radialGradient>' +
      '<radialGradient id="' + u + 'lamp" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff0b8"/><stop offset="0.4" stop-color="#ffb35c" stop-opacity="0.75"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>';

    var b = '';
    b += '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    b += '<circle cx="246" cy="112" r="64" fill="url(#' + u + 'sun)"/>';
    // 遠く：日光の 山なみ（なんたいさん）
    b += '<g filter="url(#' + u + 'fF)">' +
      '<path d="M0 116 C20 108 32 104 44 106 C62 90 80 74 96 72 C112 76 128 92 146 104 C164 98 180 96 196 102 C214 94 236 92 256 100 C274 96 290 100 300 104 V150 H0 Z" fill="#9c9cc9"/>' +
      '<path d="M0 126 C50 116 90 118 130 122 C180 114 240 116 300 120 V150 H0 Z" fill="#b1a3c8"/>' +
      '<rect y="86" width="300" height="64" fill="url(#' + u + 'haze)"/></g>';
    // 中ほど：うつのみやの まち と ちょうちん
    b += '<g filter="url(#' + u + 'fM)">';
    [[0, 118, 26, '#a998a8'], [24, 104, 22, '#b6a4b0'], [44, 126, 30, '#9f8fa2'], [72, 110, 20, '#b09fae'], [90, 96, 24, '#a493a6'],
      [112, 120, 26, '#b8a7b3'], [244, 108, 22, '#a897a8'], [264, 120, 36, '#b3a2b1']].forEach(function (r) {
      b += '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + (156 - r[1]) + '" fill="' + r[3] + '"/>';
      for (var y = r[1] + 6; y < 150; y += 11) {
        for (var x = r[0] + 4; x < r[0] + r[2] - 5; x += 8) {
          if ((x * 7 + y * 3) % 5 < 3) b += '<rect x="' + x + '" y="' + y + '" width="4" height="5" fill="#ffe08a" opacity="0.85"/>';
        }
      }
    });
    // おおやいしの くら
    b += '<rect x="190" y="118" width="54" height="38" fill="#ddd1b2"/>' +
      '<path d="M186 120 L217 100 L248 120 Z" fill="#5c5566"/>' +
      '<path d="M190 130 H244 M190 142 H244 M208 118 V130 M226 118 V130 M199 130 V142 M217 130 V142 M235 130 V142" stroke="#c4b693" stroke-width="1"/>' +
      '<rect x="210" y="136" width="14" height="20" fill="#6b5a4a"/>';
    b += '<rect y="150" width="300" height="14" fill="#8c7a87"/>';
    b += '</g>';
    // ちょうちん（光は ぼかし）
    b += '<path d="M0 74 C80 96 220 96 300 72" fill="none" stroke="#5a4048" stroke-width="1.2" opacity="0.7"/>';
    [[28, 81], [80, 89], [220, 89], [272, 80]].forEach(function (p) {
      b += '<circle cx="' + p[0] + '" cy="' + (p[1] + 8) + '" r="16" fill="url(#' + u + 'lamp)"/>' +
        '<ellipse cx="' + p[0] + '" cy="' + (p[1] + 8) + '" rx="6.5" ry="8.5" fill="#e8453c" stroke="#9c2a24" stroke-width="1"/>' +
        '<path d="M' + (p[0] - 6) + ' ' + (p[1] + 5) + ' H' + (p[0] + 6) + ' M' + (p[0] - 6.4) + ' ' + (p[1] + 9) + ' H' + (p[0] + 6.4) + ' M' + (p[0] - 6) + ' ' + (p[1] + 12) + ' H' + (p[0] + 6) + '" stroke="#b5302a" stroke-width="0.7"/>' +
        '<rect x="' + (p[0] - 3) + '" y="' + (p[1] - 1.5) + '" width="6" height="2.5" fill="#3b2b2b"/>' +
        '<ellipse cx="' + (p[0] - 2.2) + '" cy="' + (p[1] + 5) + '" rx="1.6" ry="3" fill="#ffffff" opacity="0.55"/>';
    });
    // 手前：つくえ・おさら・ぎょうざ・ゆげ
    b += '<rect y="166" width="300" height="44" fill="url(#' + u + 'wood)"/>';
    b += '<path d="M0 167 H300" stroke="#d99a5c" stroke-width="2.2"/>';
    b += '<path d="M0 182 C60 178 120 186 180 181 C230 177 270 184 300 180 M0 198 C70 194 140 202 210 197 C250 194 280 199 300 196" fill="none" stroke="#5f3214" stroke-width="1" opacity="0.45"/>';
    // しょうゆの こざら
    b += '<ellipse cx="44" cy="184" rx="22" ry="7" fill="#3b2116" opacity="0.35" filter="url(#' + u + 'fC)"/>' +
      '<ellipse cx="42" cy="180" rx="20" ry="6.5" fill="url(#' + u + 'plate)" stroke="#b9c3cf" stroke-width="1.2"/>' +
      '<ellipse cx="42" cy="180" rx="14" ry="4" fill="#5a2a16"/><ellipse cx="38" cy="179" rx="5" ry="1.2" fill="#ffffff" opacity="0.5"/>';
    // おさら
    b += '<ellipse cx="240" cy="186" rx="54" ry="13" fill="#3b2116" opacity="0.35" filter="url(#' + u + 'fC)"/>' +
      '<ellipse cx="238" cy="180" rx="52" ry="13" fill="url(#' + u + 'plate)" stroke="#b9c3cf" stroke-width="1.4"/>' +
      '<ellipse cx="238" cy="180" rx="40" ry="8.5" fill="none" stroke="#d9e1ea" stroke-width="1.2"/>';
    b += gyoza(u, 214, 174, 0.78, -6) + gyoza(u, 240, 176, 0.82, 2) + gyoza(u, 264, 173, 0.76, 8);
    // ゆげ
    b += '<g fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" opacity="0.55" filter="url(#' + u + 'fM)">' +
      '<path d="M222 160 C214 150 228 142 220 132 C214 124 224 118 220 110"/>' +
      '<path d="M244 160 C252 150 238 140 248 130 C254 122 244 114 250 106"/>' +
      '<path d="M266 158 C260 150 270 144 264 136"/></g>';

    // ---- いきもの：ぎょうざごん ----
    b += shadow(u, 132, 191, 46, 6.5, '#3b1d0c', 0.45);
    b += '<!--C-->';
    // はね（はねつき ぎょうざの こげめ）
    function wing() {
      var h = '<path d="M112 150 C90 140 72 118 66 96 C78 104 86 102 92 94 C96 106 104 108 112 100 C114 114 118 128 122 146 Z" fill="url(#' + u + 'hane)" stroke="#8f5317" stroke-width="2" stroke-linejoin="round"/>';
      [[84, 110, 2.6], [96, 116, 2.2], [104, 126, 2.4], [92, 126, 1.8], [110, 136, 2], [100, 138, 1.6], [78, 102, 1.6], [106, 114, 1.6]].forEach(function (c) {
        h += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#9b5a1c" opacity="0.45"/>';
      });
      h += '<path d="M76 104 C86 116 96 124 112 132" fill="none" stroke="#ffe9b0" stroke-width="1.6" opacity="0.8" stroke-linecap="round"/>';
      return h;
    }
    var cx = 132;   // いきものの まんなか（すこし 左）
    b += '<g transform="translate(' + (cx - 150) + ' 0)">';
    b += '<g transform="translate(0 20)">' + wing() + '</g><g transform="translate(300 20) scale(-1 1)">' + wing() + '</g>';
    // しっぽ
    b += '<path d="M176 178 C204 186 216 170 208 154 C202 144 190 148 194 158" fill="none" stroke="#3f7f3a" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="M176 178 C204 186 216 170 208 154 C202 144 190 148 194 158" fill="none" stroke="#7fcd6e" stroke-width="8.5" stroke-linecap="round"/>' +
      '<path d="M178 176 C200 182 210 172 206 160" fill="none" stroke="#c9f2b0" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>' +
      '<path d="M190 162 L184 152 L194 154 Z" fill="#ffe7a0" stroke="#c79b3c" stroke-width="1.2" stroke-linejoin="round"/>';
    // からだ
    b += '<ellipse cx="150" cy="167" rx="32" ry="26" fill="url(#' + u + 'drg)" stroke="#3f7f3a" stroke-width="2.6"/>';
    b += '<ellipse cx="150" cy="172" rx="19" ry="18" fill="url(#' + u + 'belly)" stroke="#d4b36c" stroke-width="1.4"/>';
    b += '<path d="M136 166 Q150 170 164 166 M134 175 Q150 179 166 175 M137 184 Q150 187 163 184" fill="none" stroke="#e1c27e" stroke-width="1.3"/>';
    // あし
    b += '<ellipse cx="134" cy="191" rx="11" ry="6" fill="url(#' + u + 'drg)" stroke="#3f7f3a" stroke-width="2.2"/>' +
      '<ellipse cx="166" cy="191" rx="11" ry="6" fill="url(#' + u + 'drg)" stroke="#3f7f3a" stroke-width="2.2"/>' +
      '<path d="M128 194 v-3 M134 195 v-3 M140 194 v-3 M160 194 v-3 M166 195 v-3 M172 194 v-3" stroke="#2f6a2b" stroke-width="1.2" stroke-linecap="round"/>';
    // ちいさな ぎょうざを だいて いる
    b += gyoza(u, 150, 172, 0.55, -4);
    b += '<ellipse cx="135" cy="173" rx="7.5" ry="6" fill="url(#' + u + 'drg)" stroke="#3f7f3a" stroke-width="2"/>' +
      '<ellipse cx="165" cy="173" rx="7.5" ry="6" fill="url(#' + u + 'drg)" stroke="#3f7f3a" stroke-width="2"/>';
    // あたま
    b += '<ellipse cx="150" cy="126" rx="44" ry="35" fill="url(#' + u + 'drg)" stroke="#3f7f3a" stroke-width="2.6"/>';
    b += '<ellipse cx="150" cy="142" rx="21" ry="12" fill="#d8f6c2" stroke="#5fa356" stroke-width="1.6"/>';
    b += '<ellipse cx="144" cy="139" rx="1.6" ry="1.2" fill="#3f7f3a"/><ellipse cx="156" cy="139" rx="1.6" ry="1.2" fill="#3f7f3a"/>';
    // ぎょうざの かわの フード
    b += '<path d="M104 124 C102 94 124 78 150 78 C176 78 198 94 196 124 C186 112 172 106 150 106 C128 106 114 112 104 124 Z" fill="url(#' + u + 'skin)" stroke="#bf9a5e" stroke-width="2.2" stroke-linejoin="round"/>';
    b += '<path d="M106 120 C116 111 130 106.5 150 106.5 C170 106.5 184 111 194 120" fill="none" stroke="#d08a3a" stroke-width="3.2" opacity="0.75" stroke-linecap="round"/>';
    // フードの ひだ（てっぺん）
    b += '<path d="M116 92 Q122 82 128 88 Q134 78 140 85 Q146 76 152 83 Q158 76 164 84 Q170 78 176 87 Q182 82 186 92" fill="url(#' + u + 'skin)" stroke="#bf9a5e" stroke-width="1.8" stroke-linejoin="round"/>';
    [124, 136, 148, 160, 172].forEach(function (x) {
      b += '<path d="M' + x + ' 90 Q' + (x + 4) + ' 96 ' + (x + 2) + ' 102" fill="none" stroke="#dcc08a" stroke-width="1.4" stroke-linecap="round"/>';
    });
    // つの
    b += '<path d="M122 90 L126 70 L134 88 Z" fill="#ffe7a0" stroke="#c79b3c" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M166 88 L174 70 L178 90 Z" fill="#ffe7a0" stroke="#c79b3c" stroke-width="1.6" stroke-linejoin="round"/>';
    b += '<ellipse cx="128" cy="91" rx="13" ry="5" fill="#ffffff" opacity="0.75" transform="rotate(-22 128 91)" filter="url(#' + u + 'fC)"/>';
    // かお
    b += eye(u, 131, 124, 7.5) + eye(u, 169, 124, 7.5);
    b += cheek(u, 113, 138, 9, 6, '#ff6f8e', 0.8) + cheek(u, 187, 138, 9, 6, '#ff6f8e', 0.8);
    b += '<path d="M141 146 Q150 154 159 146" fill="none" stroke="#2f6a2b" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M144.5 148.6 L146.5 152 L148.4 149.6 Z" fill="#ffffff"/>';
    b += '</g><!--/C-->';
    // きらきら（金）
    b += sparkle(70, 70, 6, '#fff2b0') + sparkle(196, 64, 7, '#fff2b0') + sparkle(186, 92, 3.5, '#ffffff') + sparkle(58, 132, 4, '#ffe9a0');
    return { defs: d, body: b };
  }

  // ======================================================================
  // ★★★★ けごんの しずく（にっこう）
  // ======================================================================
  function artKegon(u) {
    var d = baseDefs(u) +
      '<linearGradient id="' + u + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0f0"/><stop offset="0.55" stop-color="#d4eef3"/><stop offset="1" stop-color="#f2f8ef"/></linearGradient>' +
      '<linearGradient id="' + u + 'rock" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a978f"/><stop offset="1" stop-color="#4f5c57"/></linearGradient>' +
      '<linearGradient id="' + u + 'rockR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8a83"/><stop offset="1" stop-color="#46524d"/></linearGradient>' +
      '<linearGradient id="' + u + 'fall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfe8f7"/><stop offset="0.35" stop-color="#ffffff"/><stop offset="0.7" stop-color="#e3f6fd"/><stop offset="1" stop-color="#a9dcf0"/></linearGradient>' +
      '<linearGradient id="' + u + 'pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8ea"/><stop offset="1" stop-color="#2a86b8"/></linearGradient>' +
      '<radialGradient id="' + u + 'drop" cx="0.4" cy="0.36" r="0.75"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#d9f6ff"/><stop offset="0.72" stop-color="#8fd8f2"/><stop offset="1" stop-color="#46addb"/></radialGradient>' +
      '<linearGradient id="' + u + 'hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6f6ff"/><stop offset="1" stop-color="#4fb4e0"/></linearGradient>' +
      '<radialGradient id="' + u + 'aura" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.5" stop-color="#c9f2ff" stop-opacity="0.55"/><stop offset="1" stop-color="#9fe3ff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + u + 'moss" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#9fd16a"/><stop offset="1" stop-color="#4f8a35"/></radialGradient>' +
      '<clipPath id="' + u + 'top"><rect width="300" height="160"/></clipPath>';

    var b = '';
    b += '<rect width="300" height="210" fill="url(#' + u + 'sky)"/>';
    // 遠く：なんたいさん（たきの うしろに 大きく）
    b += '<g filter="url(#' + u + 'fF)">' +
      '<path d="M0 112 C40 84 82 44 116 28 C150 42 196 84 250 112 Z" fill="#8c9dd0"/>' +
      '<path d="M116 28 C106 46 98 62 88 78 M116 28 C126 46 136 60 150 74" stroke="#b5c2e4" stroke-width="3" fill="none"/>' +
      '<path d="M190 104 C220 92 250 88 276 94 C288 92 296 94 300 96 V140 H180 Z" fill="#a5b5d9"/>' +
      '<rect y="60" width="300" height="80" fill="url(#' + u + 'haze)"/></g>';
    // 中ほど：がけ・こうよう・けごんの たき
    function tree(x, y, r, c1, c2) {
      return '<circle cx="' + x + '" cy="' + (y + r * 0.5) + '" r="' + (r * 0.85) + '" fill="' + c2 + '"/>' +
        '<circle cx="' + (x - r * 0.75) + '" cy="' + (y + r * 0.3) + '" r="' + (r * 0.7) + '" fill="' + c1 + '"/>' +
        '<circle cx="' + (x + r * 0.75) + '" cy="' + (y + r * 0.35) + '" r="' + (r * 0.65) + '" fill="' + c1 + '"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.8) + '" fill="' + c1 + '"/>' +
        '<circle cx="' + (x - r * 0.3) + '" cy="' + (y - r * 0.3) + '" r="' + (r * 0.35) + '" fill="#ffffff" opacity="0.22"/>';
    }
    b += '<g filter="url(#' + u + 'fM)">' +
      '<path d="M0 70 C30 70 70 72 100 76 L104 166 L0 172 Z" fill="url(#' + u + 'rock)"/>' +
      '<path d="M300 66 C260 66 180 70 140 76 L136 166 L300 172 Z" fill="url(#' + u + 'rockR)"/>' +
      '<path d="M16 100 L60 104 M10 130 L76 134 M72 116 L96 118 M160 102 L210 98 M176 130 L240 126 M238 110 L286 106 M150 150 L186 148" stroke="#3f4a46" stroke-width="1.5" opacity="0.5"/>';
    [[10, 66, 11, '#e8862f', '#b85a1c'], [30, 62, 12, '#d9483b', '#a3302a'], [52, 66, 11, '#f2b23a', '#c47e1c'], [76, 70, 11, '#e0662e', '#a84520'], [94, 74, 8, '#c9402f', '#8f2a20'],
      [146, 72, 8, '#f2b23a', '#c47e1c'], [166, 68, 11, '#e8862f', '#b85a1c'], [190, 64, 12, '#d9483b', '#a3302a'], [214, 62, 11, '#f2b23a', '#c47e1c'], [238, 62, 12, '#e0662e', '#a84520'],
      [262, 60, 11, '#c9402f', '#8f2a20'], [286, 62, 12, '#e8862f', '#b85a1c']].forEach(function (t) { b += tree(t[0], t[1], t[2], t[3], t[4]); });
    // たき
    b += '<path d="M102 74 C104 100 103 134 99 164 L141 164 C137 134 136 100 138 74 Z" fill="url(#' + u + 'fall)"/>' +
      '<path d="M100 73 C110 70 130 70 140 73" stroke="#ffffff" stroke-width="3" fill="none"/>';
    [106, 112, 119, 126, 132].forEach(function (x, i) {
      b += '<path d="M' + x + ' 76 C' + (x + (i % 2 ? 1 : -1)) + ' 108 ' + x + ' 134 ' + (x - 2 + i) + ' 162" stroke="#ffffff" stroke-width="' + (i % 2 ? 1.6 : 2.4) + '" opacity="0.85" fill="none"/>';
    });
    b += '</g>';
    // しぶきの もや と にじ
    b += '<g clip-path="url(#' + u + 'top)">';
    var rb = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa'];
    rb.forEach(function (c, i) {
      b += '<path d="M' + (52 + i * 3) + ' 170 A' + (68 - i * 3) + ' ' + (68 - i * 3) + ' 0 0 1 ' + (188 - i * 3) + ' 170" fill="none" stroke="' + c + '" stroke-width="3" opacity="0.45"/>';
    });
    b += '</g>';
    b += '<g filter="url(#' + u + 'fG)" opacity="0.9"><ellipse cx="120" cy="164" rx="50" ry="12" fill="#ffffff"/><ellipse cx="92" cy="160" rx="22" ry="9" fill="#ffffff"/><ellipse cx="150" cy="160" rx="22" ry="9" fill="#ffffff"/></g>';
    // 手前：たきつぼ・いわ・もみじ
    b += '<path d="M0 166 C80 160 220 160 300 166 V210 H0 Z" fill="url(#' + u + 'pool)"/>';
    b += '<g fill="none" stroke="#ffffff" stroke-linecap="round">' +
      '<ellipse cx="200" cy="190" rx="30" ry="5.5" stroke-width="1.8" opacity="0.75"/><ellipse cx="200" cy="190" rx="48" ry="9" stroke-width="1.4" opacity="0.5"/>' +
      '<path d="M80 178 h22 M70 196 h18 M120 186 h16 M150 202 h20" stroke-width="1.6" opacity="0.55"/></g>';
    // いわ
    b += '<path d="M0 176 C14 164 40 162 58 172 C70 180 72 196 62 210 H0 Z" fill="url(#' + u + 'rock)" stroke="#3f4a46" stroke-width="1.6"/>' +
      '<path d="M2 174 C16 164 38 162 54 170 C44 172 30 174 22 180 C14 178 8 178 2 180 Z" fill="url(#' + u + 'moss)"/>' +
      '<path d="M300 172 C286 162 260 162 244 172 C232 180 232 198 242 210 H300 Z" fill="url(#' + u + 'rockR)" stroke="#3f4a46" stroke-width="1.6"/>' +
      '<path d="M298 172 C284 163 262 162 248 170 C258 173 270 175 278 180 C286 177 292 177 298 178 Z" fill="url(#' + u + 'moss)"/>';
    // もみじの えだ（右上）
    b += '<path d="M300 4 C280 12 262 22 240 34 M276 16 C280 28 284 40 292 50 M256 26 C256 36 250 46 244 52" fill="none" stroke="#6b3d22" stroke-width="2.4" stroke-linecap="round"/>';
    b += momiji(240, 36, 1.15, -20, '#e0412f') + momiji(262, 22, 1.05, 10, '#f07a2a') + momiji(292, 52, 1.1, 30, '#d93a2b') +
      momiji(246, 54, 0.95, -40, '#f2a53a', '#9a5a14') + momiji(282, 34, 0.9, 50, '#e85a2c') + momiji(298, 14, 1, 0, '#f2a53a', '#9a5a14');
    // ちる もみじ
    b += momiji(40, 110, 0.8, 30, '#f07a2a') + momiji(160, 120, 0.7, -50, '#e0412f') + momiji(70, 150, 0.75, 70, '#f2a53a', '#9a5a14');

    // ---- いきもの：けごんの しずく ----
    b += '<!--C--><g transform="translate(202 128) scale(0.9) translate(-150 -128)">';
    b += '<circle class="ns" cx="150" cy="122" r="56" fill="url(#' + u + 'aura)"/>';
    // みずの しっぽ
    b += '<path d="M150 166 C138 174 162 182 150 194" fill="none" stroke="#2a86b8" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M150 166 C138 174 162 182 150 194" fill="none" stroke="#a9e6f7" stroke-width="6" stroke-linecap="round"/>';
    // うで
    b += '<ellipse cx="110" cy="146" rx="10" ry="6.5" fill="url(#' + u + 'drop)" stroke="#2a86b8" stroke-width="2" transform="rotate(-35 110 146)"/>' +
      '<ellipse cx="190" cy="146" rx="10" ry="6.5" fill="url(#' + u + 'drop)" stroke="#2a86b8" stroke-width="2" transform="rotate(35 190 146)"/>';
    // からだ（しずく）
    b += '<path d="M150 64 C162 86 192 106 192 134 C192 158 172 170 150 170 C128 170 108 158 108 134 C108 106 138 86 150 64 Z" fill="url(#' + u + 'drop)" stroke="#2a86b8" stroke-width="2.6" stroke-linejoin="round"/>';
    // からだの 中の なみ
    b += '<path d="M116 156 C126 151 134 160 144 155 C154 150 162 159 172 154 C177 152 181 153 184 154" fill="none" stroke="#5fc0e6" stroke-width="1.8" opacity="0.6" stroke-linecap="round"/>';
    // あたまの しぶき（3つの しずく）
    b += '<path d="M150 64 C146 56 152 50 159 54" fill="none" stroke="#2a86b8" stroke-width="2.4" stroke-linecap="round"/>';
    [[134, 62, -30, 0.8], [168, 60, 30, 0.85], [151, 44, 0, 0.7]].forEach(function (q) {
      b += '<g transform="translate(' + q[0] + ' ' + q[1] + ') rotate(' + q[2] + ') scale(' + q[3] + ')">' +
        '<path d="M0 -9 C3 -4 6 -1 6 3 C6 7 3 9 0 9 C-3 9 -6 7 -6 3 C-6 -1 -3 -4 0 -9 Z" fill="url(#' + u + 'drop)" stroke="#2a86b8" stroke-width="1.6"/>' +
        '<ellipse cx="-2" cy="1" rx="1.4" ry="2.6" fill="#ffffff" opacity="0.85"/></g>';
    });
    b += '<ellipse cx="128" cy="108" rx="7" ry="17" fill="#ffffff" opacity="0.85" transform="rotate(28 128 108)" filter="url(#' + u + 'fC)"/>';
    b += '<path d="M126 160 C136 166 164 166 174 160" fill="none" stroke="#ffffff" stroke-width="2.4" opacity="0.7" stroke-linecap="round"/>';
    // かお
    b += eye(u, 136, 130, 8, 'eyeB') + eye(u, 164, 130, 8, 'eyeB');
    b += cheek(u, 122, 144, 9, 6, '#ff8fa8') + cheek(u, 178, 144, 9, 6, '#ff8fa8');
    b += '<path d="M144.5 145 Q150 151 155.5 145" fill="none" stroke="#1f5f8a" stroke-width="2" stroke-linecap="round"/>';
    // もみじの かみかざり
    b += momiji(174, 96, 0.9, 20, '#e0412f');
    b += '</g><!--/C-->';
    // きらきら・あわ
    b += sparkle(160, 60, 6) + sparkle(258, 92, 7) + sparkle(252, 160, 4.5) + sparkle(156, 168, 3.5) + sparkle(62, 92, 4) + sparkle(244, 70, 3);
    [[152, 132, 2.8], [262, 128, 2.6], [176, 194, 2.2], [234, 196, 2.6]].forEach(function (c) {
      b += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#ffffff" fill-opacity="0.25" stroke="#ffffff" stroke-width="1"/>';
    });
    return { defs: d, body: b };
  }

  // ---------- ほかの ファイルの カードでも つかう 部品 ----------
  function stops(list) {
    return list.map(function (x) { return '<stop offset="' + x[0] + '" stop-color="' + x[1] + '"' + (x[2] != null ? ' stop-opacity="' + x[2] + '"' : '') + '/>'; }).join('');
  }
  function lin(id, list, x1, y1, x2, y2) {
    return '<linearGradient id="' + id + '" x1="' + (x1 || 0) + '" y1="' + (y1 || 0) + '" x2="' + (x2 == null ? 0 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '">' + stops(list) + '</linearGradient>';
  }
  function rad(id, list, cx, cy, r) {
    return '<radialGradient id="' + id + '" cx="' + (cx == null ? 0.5 : cx) + '" cy="' + (cy == null ? 0.5 : cy) + '" r="' + (r || 0.5) + '">' + stops(list) + '</radialGradient>';
  }
  // 点を なめらかに つなぐ（Catmull-Rom）
  function smooth(pts) {
    var d = 'M' + f1(pts[0][0]) + ' ' + f1(pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ' C' + f1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        f1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f1(p2[0]) + ' ' + f1(p2[1]);
    }
    return d;
  }
  // 山なみ（下まで ぬる）
  function ridge(pts, yb, fill, extra) {
    return '<path d="' + smooth(pts) + ' L' + pts[pts.length - 1][0] + ' ' + yb + ' L' + pts[0][0] + ' ' + yb + ' Z" fill="' + fill + '"' + (extra || '') + '/>';
  }
  // ハイライト（左上の 白い 光）
  function hl(u, x, y, rx, ry, rot, op) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#ffffff" opacity="' + (op || 0.8) + '"' +
      (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + ' filter="url(#' + u + 'fC)"/>';
  }
  // かお：目・ほっぺ・口。o = { gap, r, y, grad, cheek, cheekOp, cdx, cdy, mouth: 'w'|'smile'|'open'|'none', mc, my }
  function face(u, cx, cy, o) {
    o = o || {};
    var gap = o.gap || 17, r = o.r || 7, h = '';
    h += eye(u, cx - gap, cy, r, o.grad) + eye(u, cx + gap, cy, r, o.grad);
    var cdx = o.cdx || gap + 14, cdy = o.cdy == null ? 13 : o.cdy;
    if (o.cheek !== false) h += cheek(u, cx - cdx, cy + cdy, 9, 6, o.cheek || '#ff8fa3', o.cheekOp) + cheek(u, cx + cdx, cy + cdy, 9, 6, o.cheek || '#ff8fa3', o.cheekOp);
    var my = cy + (o.my || 14), mc = o.mc || '#7a4a3a';
    if (o.mouth === 'w') h += '<path d="M' + (cx - 6.5) + ' ' + my + ' Q' + (cx - 3.2) + ' ' + (my + 4.5) + ' ' + cx + ' ' + my + ' Q' + (cx + 3.2) + ' ' + (my + 4.5) + ' ' + (cx + 6.5) + ' ' + my + '" fill="none" stroke="' + mc + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    else if (o.mouth === 'open') h += '<path d="M' + (cx - 6) + ' ' + my + ' Q' + cx + ' ' + (my + 10) + ' ' + (cx + 6) + ' ' + my + ' Z" fill="#c8505e" stroke="' + mc + '" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="' + cx + '" cy="' + (my + 4.5) + '" rx="2.6" ry="1.6" fill="#ff9aa8"/>';
    else if (o.mouth !== 'none') h += '<path d="M' + (cx - 5.5) + ' ' + my + ' Q' + cx + ' ' + (my + 5.5) + ' ' + (cx + 5.5) + ' ' + my + '" fill="none" stroke="' + mc + '" stroke-width="2" stroke-linecap="round"/>';
    return h;
  }
  // とじた 目（ねむって いる・にっこり）
  function sleepEyes(cx, cy, gap, col) {
    return '<path d="M' + (cx - gap - 6) + ' ' + cy + ' Q' + (cx - gap) + ' ' + (cy + 5) + ' ' + (cx - gap + 6) + ' ' + cy + ' M' + (cx + gap - 6) + ' ' + cy + ' Q' + (cx + gap) + ' ' + (cy + 5) + ' ' + (cx + gap + 6) + ' ' + cy + '" fill="none" stroke="' + col + '" stroke-width="2.4" stroke-linecap="round"/>';
  }
  function cloud(x, y, s, fill, op) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" opacity="' + (op || 1) + '"><path d="M-30 6 C-34 -4 -22 -12 -14 -8 C-12 -20 6 -22 10 -10 C16 -16 30 -12 28 -2 C36 0 36 10 28 12 L-26 12 C-34 12 -36 8 -30 6 Z" fill="' + (fill || '#ffffff') + '"/></g>';
  }
  // すぎの 木（たて長の 三角を かさねる）
  function cedar(x, y, h, c1, c2) {
    var w = h * 0.36, t = '<rect x="' + f1(x - h * 0.03) + '" y="' + f1(y - h * 0.15) + '" width="' + f1(h * 0.06) + '" height="' + f1(h * 0.15) + '" fill="' + (c2 || '#5a3b22') + '"/>';
    for (var i = 0; i < 4; i++) {
      var yy = y - h * 0.12 - i * h * 0.21, ww = w * (1 - i * 0.2);
      t += '<path d="M' + f1(x - ww) + ' ' + f1(yy) + ' L' + x + ' ' + f1(yy - h * 0.36) + ' L' + f1(x + ww) + ' ' + f1(yy) + ' Z" fill="' + c1 + '"/>';
    }
    return t;
  }
  // まるい 木・しげみ
  function bush(x, y, r, c1, c2) {
    return '<circle cx="' + x + '" cy="' + f1(y + r * 0.35) + '" r="' + f1(r * 0.8) + '" fill="' + (c2 || c1) + '"/>' +
      '<circle cx="' + f1(x - r * 0.7) + '" cy="' + f1(y + r * 0.25) + '" r="' + f1(r * 0.65) + '" fill="' + c1 + '"/>' +
      '<circle cx="' + f1(x + r * 0.7) + '" cy="' + f1(y + r * 0.3) + '" r="' + f1(r * 0.6) + '" fill="' + c1 + '"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * 0.78) + '" fill="' + c1 + '"/>' +
      '<circle cx="' + f1(x - r * 0.3) + '" cy="' + f1(y - r * 0.3) + '" r="' + f1(r * 0.32) + '" fill="#ffffff" opacity="0.22"/>';
  }
  // くさ
  function tufts(list, col) {
    return list.map(function (g) {
      var x = g[0], y = g[1], k = g[2] || 1;
      return '<path d="M' + f1(x - 5 * k) + ' ' + y + ' Q' + f1(x - 4 * k) + ' ' + f1(y - 6 * k) + ' ' + f1(x - 7 * k) + ' ' + f1(y - 10 * k) +
        ' M' + x + ' ' + y + ' Q' + x + ' ' + f1(y - 8 * k) + ' ' + f1(x + 1 * k) + ' ' + f1(y - 13 * k) +
        ' M' + f1(x + 5 * k) + ' ' + y + ' Q' + f1(x + 5 * k) + ' ' + f1(y - 6 * k) + ' ' + f1(x + 8 * k) + ' ' + f1(y - 9 * k) + '" fill="none" stroke="' + (col || '#4f9a3a') + '" stroke-width="1.6" stroke-linecap="round"/>';
    }).join('');
  }
  // 5まいの 花
  function flower(x, y, s, petal, center, line) {
    var h = '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">';
    for (var k = 0; k < 5; k++) h += '<ellipse cx="0" cy="-3.6" rx="2.8" ry="3.4" fill="' + petal + '"' + (line ? ' stroke="' + line + '" stroke-width="0.5"' : '') + ' transform="rotate(' + (k * 72) + ')"/>';
    return h + '<circle r="1.8" fill="' + (center || '#f5c542') + '"/></g>';
  }
  // 空・遠く（ぼかし＋もや）・中ほど（ぼかし）
  function sky(u, list) { return lin(u + 'sky', list); }
  function far(u, inner, y, h) { return '<g filter="url(#' + u + 'fF)">' + inner + '<rect y="' + (y || 80) + '" width="300" height="' + (h || 70) + '" fill="url(#' + u + 'haze)"/></g>'; }
  function mid(u, inner) { return '<g filter="url(#' + u + 'fM)">' + inner + '</g>'; }

  // ---------- カードの いちらん ----------
  // no：ずかんの ばんごう。star：★の かず。type：タイプ。area：ゆかりの 地いき（ひらがな）。areaKanji：先生むけの 漢字。desc：みじかい せつめい
  var CARDS = [
    { no: 1, id: 'ichigousa', name: 'いちごうさ', star: 1, type: 'たべもの', area: 'もおか', areaKanji: '真岡',
      desc: 'もおかの いちごばたけで うまれた。あまい いちごの みみが じまん。', art: artIchigousa },
    { no: 24, id: 'gyozagon', name: 'ぎょうざごん', star: 3, type: 'たべもの', area: 'うつのみや', areaKanji: '宇都宮',
      desc: 'うつのみやで うまれた。ほかほかの ぎょうざが だいすき。', art: artGyozagon },
    { no: 29, id: 'kegon', name: 'けごんの しずく', star: 4, type: 'かわ', area: 'にっこう', areaKanji: '日光',
      desc: 'けごんの たきの しぶきから うまれた。にじを つくるのが とくい。', art: artKegon }
  ];

  var seq = 0;
  // 絵の SVG（u は かぶらない 接頭辞）。sil が true なら、いきものの かげ（シルエット）だけ
  function artSvg(card, cls, sil) {
    var u = 'tk' + (++seq) + card.id.slice(0, 3);
    var a = card.art(u), body = a.body;
    if (sil) {
      var i0 = body.indexOf('<!--C-->'), i1 = body.indexOf('<!--/C-->');
      body = '<rect width="300" height="210" fill="url(#' + u + 'silbg)"/>' +
        '<g class="tk-silg">' + (i0 >= 0 && i1 > i0 ? body.slice(i0 + 8, i1) : '') + '</g>';
      a.defs += rad(u + 'silbg', [[0, '#f4f0fb'], [1, '#d9d2ea']], 0.5, 0.55, 0.7);
    }
    return '<svg class="' + (cls || 'tk-art-svg') + '" viewBox="0 0 300 210" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs>' + a.defs + '</defs>' + body + '</svg>';
  }

  window.TAKARA_CARDS = {
    list: CARDS,
    artSvg: artSvg,
    // ほかの ファイルから カードを たす（ばんごうの じゅんに ならべる）
    add: function (cards) {
      cards.forEach(function (c) { CARDS.push(c); });
      CARDS.sort(function (a, b) { return a.no - b.no; });
    },
    h: {
      f1: f1, baseDefs: baseDefs, eye: eye, cheek: cheek, sparkle: sparkle, shadow: shadow, poly: poly,
      berry: berry, leaf3: leaf3, gyoza: gyoza, momiji: momiji,
      lin: lin, rad: rad, smooth: smooth, ridge: ridge, hl: hl, face: face, sleepEyes: sleepEyes, cloud: cloud,
      cedar: cedar, bush: bush, tufts: tufts, flower: flower, sky: sky, far: far, mid: mid
    }
  };
})();
