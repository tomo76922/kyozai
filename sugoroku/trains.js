// とちぎ たびすごろく：でんしゃ（コマ）の しゅるいと 絵
// ・栃木の 路線を もとにした オリジナルの 絵（会社の ロゴ・マーク・愛称は 描かない・書かない）
// ・横から 見た 絵は viewBox 0 0 200 100（まえが 右）。運転士（ユーザーの どうぶつ）が 顔を 出す
// ・3D の 電車も ここの 色と 形（kind）で 作る（map3d.js）
(function (global) {
  'use strict';

  var O = '#3d3a35';
  var S = ' stroke="' + O + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  var S2 = ' stroke="' + O + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';

  // kind：emu（電車）・sl（じょうき きかんしゃ）・dc（きどうしゃ）・tram（ろめん でんしゃ）・trolley（トロッコ）・express（とっきゅう）
  // sound：gatan（ガタンゴトン）・poppo（ポッポー）・chin（チンチン）
  var TRAINS = [
    { id: 'tohoku', name: 'とうほくほんせん・うつのみやせん', short: 'とうほくほんせん', kind: 'emu', sound: 'gatan',
      say: 'とうほくほんせん、うつのみやせん。オレンジと みどりの おびの でんしゃ',
      body: '#dfe3e7', band1: '#f08a2e', band2: '#3f9a5a', roof: '#b9bfc6', win: '#cfe7f2' },
    { id: 'nikko', name: 'にっこうせん', short: 'にっこうせん', kind: 'emu', sound: 'gatan',
      say: 'にっこうせん。クリームいろと ちゃいろの でんしゃ',
      body: '#f3ead2', band1: '#7a3b2e', band2: '#7a3b2e', roof: '#cdbf9f', win: '#cfe7f2', winBand: '#7a3b2e' },
    { id: 'karasuyama', name: 'からすやません', short: 'からすやません', kind: 'emu', sound: 'gatan', battery: true,
      say: 'からすやません。でんちで はしる、しろと みどりの でんしゃ',
      body: '#f7f7f2', band1: '#3f9a5a', band2: '#8cc97a', roof: '#c9cfc6', win: '#cfe7f2' },
    { id: 'mokasl', name: 'もおか てつどう（SL）', short: 'もおかの SL', kind: 'sl', sound: 'poppo',
      say: 'もおか てつどうの エスエル。くろい じょうき きかんしゃ',
      body: '#2f2d2b', band1: '#c9463d', band2: '#c9463d', roof: '#2f2d2b', win: '#f6e7c8' },
    { id: 'mokadc', name: 'もおか てつどう（きどうしゃ）', short: 'もおかの きどうしゃ', kind: 'dc', sound: 'gatan',
      say: 'もおか てつどうの きどうしゃ。しろい からだの ディーゼルカー',
      body: '#fbfaf5', band1: '#4f7fc0', band2: '#e0524a', roof: '#c9cbc6', win: '#cfe7f2' },
    { id: 'lrt', name: 'うつのみやの LRT', short: 'LRT', kind: 'tram', sound: 'chin',
      say: 'うつのみやの エルアールティー。きいろい ひくい ろめん でんしゃ',
      body: '#f3c93a', band1: '#3d3a35', band2: '#3d3a35', roof: '#e5e2da', win: '#cfe7f2' },
    { id: 'watarase', name: 'わたらせ けいこく（トロッコ）', short: 'トロッコ', kind: 'trolley', sound: 'gatan',
      say: 'わたらせ けいこくの トロッコ れっしゃ。まどが ない、かぜが きもちいい れっしゃ',
      body: '#b5482f', band1: '#e7c27a', band2: '#7a3b2e', roof: '#6f4b36', win: '#f6e7c8' },
    { id: 'tobu', name: 'とうぶせん（とっきゅう）', short: 'とっきゅう', kind: 'express', sound: 'gatan',
      say: 'にっこうへ むかう、とうぶせんの とっきゅう',
      body: '#f4f4f1', band1: '#2f4f8f', band2: '#d9a441', roof: '#c9ccd2', win: '#2f4f8f' }
  ];
  // しんかんせん（しんかんせん マスで かわる。形式名だけ 書く。会社の ロゴ・マーク・列車の 愛称は 描かない）
  // top：上の 色／low：下の 色／band：おびの 色／nose：はなの ながさ（横の 絵の 中で）／tip：はなの 先の 形
  // rate：出やすさ（%）／rare：めずらしい（レア！）
  var SHINKANSEN = [
    { id: 'e5', name: 'E5けい', yomi: 'イーごけい', kind: 'shin', sound: 'shin', rate: 30,
      say: 'みどりと しろに、ピンクの おびの しんかんせん', top: '#2f7d5a', low: '#f7f7f4', band: '#ec8fae', nose: 62, tip: 'long', win: '#2c3440' },
    { id: 'e6', name: 'E6けい', yomi: 'イーろくけい', kind: 'shin', sound: 'shin', rate: 25,
      say: 'あかと しろの しんかんせん', top: '#c8343c', low: '#f7f7f4', band: '#b9bec5', nose: 54, tip: 'long', win: '#2c3440' },
    { id: 'e8', name: 'E8けい', yomi: 'イーはちけい', kind: 'shin', sound: 'shin', rate: 20,
      say: 'むらさきと きいろと しろの しんかんせん', top: '#6a3f8e', low: '#f7f7f4', band: '#f2c230', nose: 44, tip: 'round', win: '#2c3440' },
    { id: 'h5', name: 'H5けい', yomi: 'エイチごけい', kind: 'shin', sound: 'shin', rate: 20,
      say: 'みどりと しろに、むらさきの おびの しんかんせん', top: '#2f7d5a', low: '#f7f7f4', band: '#9a6fc4', nose: 62, tip: 'long', win: '#2c3440' },
    { id: 'alfax', name: 'ALFA-X', yomi: 'アルファエックス', kind: 'shin', sound: 'shin', rate: 4, rare: true,
      say: 'とても ながい はなの、しけんよう しんかんせん', top: '#e3e7ea', low: '#f9f9f7', band: '#22a07a', nose: 86, tip: 'sharp', win: '#2c3440' },
    { id: 'e10', name: 'E10けい', yomi: 'イーじゅっけい', kind: 'shin', sound: 'shin', rate: 1, rare: true,
      say: 'こい みどりに、あかるい みどりの おびの あたらしい しんかんせん', top: '#1f4a39', low: '#2a5a46', band: '#8cc63f', nose: 58, tip: 'round', win: '#1b2a24' }
  ];
  // 出やすさの とおりに 1つ えらぶ
  function pickShin(rand) {
    var r = (rand || Math.random)() * 100;
    for (var i = 0; i < SHINKANSEN.length; i++) { r -= SHINKANSEN[i].rate; if (r < 0) return SHINKANSEN[i].id; }
    return SHINKANSEN[0].id;
  }
  var BY = {};
  TRAINS.concat(SHINKANSEN).forEach(function (t) { BY[t.id] = t; });
  function get(id) { return BY[id] || TRAINS[0]; }

  function wheels(xs, y, r, fill) {
    return xs.map(function (x) {
      return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (fill || '#4a4744') + '"' + S2 + '/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.35) + '" fill="#d8d2c4"/>';
    }).join('');
  }
  function panta(x, y) {
    return '<path d="M' + (x - 14) + ' ' + (y - 12) + ' H' + (x + 14) + ' M' + (x - 8) + ' ' + y + ' L' + x + ' ' + (y - 12) + ' L' + (x + 8) + ' ' + y + '" fill="none"' + S2 + '/>';
  }
  function winRow(x0, x1, y, h, w, gap, fill) {
    var s = '';
    for (var x = x0; x + w <= x1; x += w + gap) s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + fill + '"' + S2 + '/>';
    return s;
  }
  // 運転士（顔を 出す）：drv は viewBox 100 の どうぶつの 絵
  function driver(cx, cy, r, drv, ring) {
    if (!drv) return '';
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fffdf7" stroke="' + (ring || O) + '" stroke-width="4"/>' +
      '<g transform="translate(' + (cx - r * 0.95) + ' ' + (cy - r * 0.95) + ') scale(' + (r * 1.9 / 100) + ')">' + drv + '</g>';
  }

  // しんかんせんの 横の 絵（まえが 右。ながい はな）
  var clipN = 0;
  function shinBody(t, D) {
    var s = '', L = t.nose, ns = 196 - L, cid = 'shc' + (++clipN);
    // からだの 形（はなの 先の 形で かえる）
    var tip = t.tip === 'sharp'
      ? 'C' + (ns + L * 0.55) + ' 26 ' + (ns + L * 0.8) + ' 46 197 70'
      : t.tip === 'round'
        ? 'C' + (ns + L * 0.6) + ' 24 ' + (198) + ' 42 197 66 Q197 72 194 74'
        : 'C' + (ns + L * 0.5) + ' 25 ' + (ns + L * 0.86) + ' 44 197 68';
    var body = 'M10 34 Q10 26 18 26 H' + ns + ' ' + tip + ' L197 76 H10 Z';
    s += '<rect x="8" y="82" width="190" height="5" rx="2.5" fill="#7a746a"/>';
    s += '<clipPath id="' + cid + '"><path d="' + body + '"/></clipPath>';
    s += '<g clip-path="url(#' + cid + ')">' +
      '<rect x="0" y="0" width="200" height="100" fill="' + t.low + '"/>' +
      '<rect x="0" y="0" width="200" height="50" fill="' + t.top + '"/>' +
      '<rect x="0" y="50" width="200" height="5" fill="' + t.band + '"/>' +
      (t.id === 'e10' ? '<rect x="0" y="68" width="200" height="10" fill="#d7dad6"/>' : '') +
      (t.id === 'e8' ? '<rect x="0" y="44" width="200" height="6" fill="' + t.band + '"/><rect x="0" y="50" width="200" height="5" fill="' + t.low + '"/>' : '') +
      '</g>';
    s += '<path d="' + body + '" fill="none"' + S + '/>';
    // うんてんせきの まど（はなの 上）
    s += '<path d="M' + (ns + L * 0.12) + ' 31 Q' + (ns + L * 0.38) + ' 30 ' + (ns + L * 0.5) + ' 40 L' + (ns + L * 0.12) + ' 40 Z" fill="' + t.win + '"' + S2 + '/>';
    // まど（小さく ならぶ）
    for (var x = 20; x + 10 <= ns - 4; x += 15) s += '<rect x="' + x + '" y="34" width="10" height="9" rx="2.5" fill="' + t.win + '"/>';
    s += '<rect x="22" y="20" width="' + Math.max(40, ns - 30) + '" height="6" rx="3" fill="#c9ccd2"' + S2 + '/>';
    s += '<path d="M60 20 l-6 -8 h14" fill="none"' + S2 + '/>';   // パンタグラフ
    s += wheels([30, 50, ns - 24, ns - 4], 82, 6.5);
    s += '<circle cx="' + (ns + L * 0.9) + '" cy="64" r="3" fill="#fff3b0"' + S2 + '/>';
    s += D(ns - 30, 22);
    return s;
  }

  // 横から 見た 絵の 中身
  function sideBody(id, drv, ring) {
    var t = get(id), s = '';
    var D = function (x, y) { return driver(x, y, 21, drv, ring); };
    if (t.kind === 'shin') return shinBody(t, D);
    if (t.kind === 'sl') {
      s += '<rect x="14" y="78" width="176" height="6" rx="3" fill="#7a746a"/>';
      s += '<path d="M62 44 H168 a10 14 0 0 1 0 28 H62 Z" fill="' + t.body + '"' + S + '/>';                // ボイラー
      s += '<rect x="150" y="22" width="14" height="24" rx="2" fill="' + t.body + '"' + S + '/>';            // えんとつ
      s += '<rect x="146" y="18" width="22" height="7" rx="2" fill="' + t.body + '"' + S + '/>';
      s += '<path d="M104 44 a12 10 0 0 1 24 0" fill="' + t.body + '"' + S + '/>';                           // ドーム
      s += '<path d="M14 26 H66 V76 H14 Z" fill="' + t.body + '"' + S + '/>';                                // うんてんしつ
      s += '<path d="M10 22 H70 V30 H10 Z" fill="#4a4744"' + S + '/>';
      s += '<rect x="56" y="70" width="128" height="6" fill="' + t.band1 + '"/>';
      s += '<path d="M176 70 L194 84 H172 Z" fill="#6b6762"' + S2 + '/>';                                    // まえの さく
      s += wheels([96, 128, 160], 78, 14, t.band1);
      s += wheels([30, 52], 80, 9);
      s += '<path d="M98 78 H160" stroke="#d8d2c4" stroke-width="4" stroke-linecap="round"/>';
      s += '<path d="M152 14 q-8 -8 0 -14 q10 -4 14 4" fill="#fffdf7" stroke="#c9c1ad" stroke-width="2.5"/>'; // けむり
      s += D(40, 42);
      return s;
    }
    if (t.kind === 'trolley') {
      s += '<rect x="10" y="78" width="180" height="6" rx="3" fill="#7a746a"/>';
      s += '<rect x="12" y="24" width="176" height="8" rx="3" fill="' + t.roof + '"' + S + '/>';
      s += [20, 62, 104, 146, 180].map(function (x) { return '<rect x="' + x + '" y="30" width="5" height="26" fill="' + t.roof + '"/>'; }).join('');
      s += '<rect x="12" y="54" width="176" height="24" rx="4" fill="' + t.body + '"' + S + '/>';
      s += '<rect x="12" y="54" width="176" height="6" fill="' + t.band1 + '"/>';
      s += '<path d="M12 54 H188" fill="none"' + S2 + '/>';
      s += wheels([34, 56, 144, 166], 82, 8);
      s += D(160, 44);
      return s;
    }
    if (t.kind === 'tram') {
      s += '<rect x="8" y="80" width="184" height="5" rx="2.5" fill="#7a746a"/>';
      s += '<path d="M10 34 Q10 26 18 26 H178 Q192 26 194 40 L196 78 H10 Z" fill="' + t.body + '"' + S + '/>';
      s += '<rect x="16" y="20" width="168" height="8" rx="3" fill="' + t.roof + '"' + S2 + '/>';
      s += '<path d="M72 28 V78 M132 28 V78" stroke="' + O + '" stroke-width="2.5"/>';                        // つなぎめ
      s += winRow(18, 70, 34, 26, 22, 5, t.win) + winRow(78, 130, 34, 26, 22, 5, t.win) + winRow(138, 172, 34, 26, 30, 5, t.win);
      s += '<path d="M178 32 Q190 32 192 46 L192 60 H178 Z" fill="' + t.band1 + '"' + S2 + '/>';
      s += '<rect x="10" y="68" width="186" height="5" fill="' + t.band1 + '"/>';
      s += panta(100, 20);
      s += wheels([30, 100, 170], 82, 6);
      s += D(160, 22);
      return s;
    }
    // emu・dc・express
    var nose = t.kind === 'express';
    s += '<rect x="8" y="82" width="186" height="5" rx="2.5" fill="#7a746a"/>';
    s += nose
      ? '<path d="M10 30 Q10 24 16 24 H150 Q182 26 196 64 L196 76 H10 Z" fill="' + t.body + '"' + S + '/>'
      : '<path d="M10 30 Q10 24 16 24 H184 Q192 24 192 32 L194 76 H10 Z" fill="' + t.body + '"' + S + '/>';
    if (t.winBand) s += '<rect x="12" y="32" width="166" height="22" fill="' + t.winBand + '"/>';
    s += winRow(18, nose ? 146 : 168, 34, 18, 22, 6, t.win);
    s += nose
      ? '<path d="M154 34 Q176 36 186 54 H154 Z" fill="' + t.band1 + '"' + S2 + '/>'
      : '<rect x="174" y="32" width="16" height="22" rx="3" fill="' + t.win + '"' + S2 + '/>';
    s += '<rect x="10" y="58" width="' + (nose ? 186 : 184) + '" height="6" fill="' + t.band1 + '"/>';
    s += '<rect x="10" y="64" width="' + (nose ? 186 : 184) + '" height="5" fill="' + t.band2 + '"/>';
    s += '<rect x="12" y="20" width="' + (nose ? 140 : 174) + '" height="6" rx="3" fill="' + t.roof + '"' + S2 + '/>';
    if (t.kind === 'dc') s += '<rect x="40" y="12" width="6" height="10" fill="#6b6762"' + S2 + '/>';    // ディーゼルの けむりだし
    else s += panta(nose ? 70 : 60, 20);
    if (t.battery) {
      // でんちの しるし
      s += '<rect x="86" y="40" width="26" height="14" rx="2" fill="#fffdf7"' + S2 + '/><rect x="112" y="44" width="4" height="6" fill="' + O + '"/>' +
        '<rect x="89" y="43" width="12" height="8" fill="' + t.band1 + '"/>';
    }
    s += wheels([34, 56, 146, 168], 82, 7);
    s += '<circle cx="' + (nose ? 190 : 188) + '" cy="70" r="3.5" fill="#fff3b0"' + S2 + '/>';
    s += D(nose ? 146 : 160, 22);
    return s;
  }
  function side(id, drv, ring, cls) {
    return '<svg viewBox="0 0 200 100"' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true" focusable="false">' + sideBody(id, drv, ring) + '</svg>';
  }

  global.SugoTrains = {
    LIST: TRAINS,
    SHIN: SHINKANSEN,
    pickShin: pickShin,
    get: get,
    side: side,
    sideBody: sideBody
  };
})(window);
