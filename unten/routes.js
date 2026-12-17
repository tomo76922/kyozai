// うんてんし：路線と コースの データ
// ・駅の 名前と 順番は、Wikipedia（日本語版）の 各路線の 記事で 実際の 順番を 確かめて 入れた（2026年12月）
// ・km は となりの 駅との あいだの 営業キロ（ゲームの 中の 長さを きめる ときに だいたい 使う）
// ・n：画面に 出す ひらがな／k：漢字（先生が 読む ため。小さく 出す）
// ・no：コースの ばんごう（ランキングで つかう。shared/kiroku.js の UNTEN_COURSES と おなじ じゅん。かえない こと）
// ・sc：その あいだの けしき（はじめ → おわり の じゅんに。ta：たんぼ・machi：まち・kawa：川・mori：もり・yama：やまあい）
(function (global) {
  'use strict';

  function S(n, k) { return { n: n, k: k }; }

  // 路線（でんしゃの しゅるい → 路線）
  var LINES = {
    utsunomiya: {
      name: 'うつのみやせん（とうほくほんせん）', mtn: 'far',
      courses: [
        { no: 1, st: [S('おやま', '小山'), S('こがねい', '小金井'), S('じちいだい', '自治医大'), S('いしばし', '石橋')],
          km: [7.5, 2.6, 4.7], sc: [['machi', 'ta'], ['ta', 'machi'], ['ta', 'machi']] },
        { no: 2, st: [S('うつのみや', '宇都宮'), S('おかもと', '岡本'), S('ほうしゃくじ', '宝積寺'), S('うじいえ', '氏家')],
          km: [6.2, 5.5, 5.9], sc: [['machi', 'ta'], ['ta', 'kawa', 'ta'], ['ta', 'kawa', 'machi']] },
        { no: 3, st: [S('やいた', '矢板'), S('のざき', '野崎'), S('にしなすの', '西那須野'), S('なすしおばら', '那須塩原'), S('くろいそ', '黒磯')],
          km: [4.8, 5.2, 6.0, 5.5], sc: [['machi', 'mori', 'ta'], ['ta', 'kawa', 'ta'], ['ta', 'machi'], ['ta', 'kawa', 'machi']] }
      ]
    },
    nikko: {
      name: 'にっこうせん', mtn: 'high',
      courses: [
        { no: 4, st: [S('うつのみや', '宇都宮'), S('つるた', '鶴田'), S('かぬま', '鹿沼')],
          km: [4.8, 9.5], sc: [['machi', 'ta'], ['ta', 'kawa', 'mori', 'machi']] },
        { no: 5, st: [S('かぬま', '鹿沼'), S('ふばさみ', '文挟'), S('しもつけおおさわ', '下野大沢'), S('いまいち', '今市'), S('にっこう', '日光')],
          km: [8.1, 5.8, 5.7, 6.6], sc: [['machi', 'ta', 'mori'], ['mori', 'ta'], ['ta', 'machi'], ['machi', 'kawa', 'mori', 'yama']] }
      ]
    },
    karasuyama: {
      name: 'からすやません', mtn: 'far',
      courses: [
        { no: 6, st: [S('ほうしゃくじ', '宝積寺'), S('しもつけはなおか', '下野花岡'), S('にいた', '仁井田'), S('こうのやま', '鴻野山')],
          km: [3.9, 2.0, 2.4], sc: [['machi', 'ta'], ['ta', 'mori'], ['mori', 'ta']] },
        { no: 7, st: [S('おおがね', '大金'), S('こばな', '小塙'), S('たき', '滝'), S('からすやま', '烏山')],
          km: [2.6, 2.2, 2.9], sc: [['ta', 'mori'], ['mori', 'yama'], ['yama', 'kawa', 'machi']] }
      ]
    },
    moka: {
      name: 'もおか てつどう', mtn: 'far',
      courses: [
        { no: 8, st: [S('くげた', '久下田'), S('てらうち', '寺内'), S('もおか', '真岡')],
          km: [4.1, 3.8], sc: [['ta', 'kawa', 'ta'], ['ta', 'machi']] },
        { no: 9, st: [S('もおか', '真岡'), S('きたもおか', '北真岡'), S('にしだい', '西田井'), S('きたやま', '北山'), S('ましこ', '益子')],
          km: [1.6, 3.2, 1.7, 2.2], sc: [['machi'], ['machi', 'ta'], ['ta', 'mori'], ['mori', 'machi']] },
        { no: 10, st: [S('いちはな', '市塙'), S('ささはらだ', '笹原田'), S('てんやば', '天矢場'), S('もてぎ', '茂木')],
          km: [3.8, 1.1, 2.7], sc: [['ta', 'mori'], ['mori', 'yama'], ['yama', 'kawa', 'machi']] }
      ]
    },
    lrt: {
      name: 'うつのみやの LRT', mtn: 'far', tram: true,
      courses: [
        { no: 11, st: [S('うつのみやえき ひがしぐち', '宇都宮駅東口'), S('ひがししゅくごう', '東宿郷'), S('えきひがし こうえんまえ', '駅東公園前'), S('みね', '峰'), S('ようとう 3ちょうめ', '陽東3丁目')],
          km: [0.4, 0.4, 0.7, 0.6], sc: [['machi'], ['machi'], ['machi'], ['machi']] },
        { no: 12, st: [S('ひらいし', '平石'), S('ひらいし ちゅうおう しょうがっこうまえ', '平石中央小学校前'), S('とびやまじょうあと', '飛山城跡'), S('せいりょう こうこうまえ', '清陵高校前')],
          km: [0.5, 1.9, 1.3], sc: [['machi', 'ta'], ['ta', 'kawa', 'ta'], ['ta', 'machi']] },
        { no: 13, st: [S('ゆいのもり ひがし', 'ゆいの杜東'), S('はがだい', '芳賀台'), S('はがまち こうぎょうだんち かんり センターまえ', '芳賀町工業団地管理センター前'), S('かしのもり こうえんまえ', 'かしの森公園前'), S('はが・たかねざわ こうぎょうだんち', '芳賀・高根沢工業団地')],
          km: [0.7, 0.5, 0.9, 0.7], sc: [['machi', 'ta'], ['ta', 'machi'], ['machi', 'mori'], ['mori', 'machi']] }
      ]
    },
    watarase: {
      name: 'わたらせ けいこく', mtn: 'high',
      courses: [
        { no: 14, st: [S('ごうど', '神戸'), S('そうり', '沢入'), S('はらむこう', '原向')],
          km: [7.0, 5.3], sc: [['yama', 'kawa', 'yama'], ['yama', 'kawa', 'mori']] },
        { no: 15, st: [S('はらむこう', '原向'), S('つうどう', '通洞'), S('あしお', '足尾'), S('まとう', '間藤')],
          km: [3.2, 0.9, 1.3], sc: [['yama', 'kawa', 'machi'], ['machi'], ['machi', 'yama']] }
      ]
    },
    // とっきゅうが とまる 駅だけ（とちゅうの 駅は とおりすぎる）
    tobu: {
      name: 'とうぶせん（とっきゅう）', mtn: 'high', express: true,
      courses: [
        { no: 16, st: [S('とちぎ', '栃木'), S('しんかぬま', '新鹿沼'), S('しもいまいち', '下今市'), S('とうぶにっこう', '東武日光')],
          km: [21.3, 20.6, 7.1], sc: [['machi', 'ta', 'kawa', 'ta', 'machi'], ['machi', 'mori', 'ta', 'machi'], ['machi', 'kawa', 'mori', 'yama']] },
        { no: 17, st: [S('しんかぬま', '新鹿沼'), S('しもいまいち', '下今市'), S('きぬがわおんせん', '鬼怒川温泉')],
          km: [20.6, 12.4], sc: [['machi', 'mori', 'ta', 'machi'], ['machi', 'mori', 'kawa', 'yama']] }
      ]
    },
    shinkansen: {
      name: 'とうほく しんかんせん', mtn: 'far', shin: true,
      courses: [
        { no: 18, st: [S('おおみや', '大宮'), S('おやま', '小山'), S('うつのみや', '宇都宮'), S('なすしおばら', '那須塩原'), S('しんしらかわ', '新白河')],
          km: [50.3, 28.9, 48.3, 27.6], sc: [['machi', 'ta', 'kawa', 'ta', 'machi'], ['machi', 'ta', 'machi'], ['machi', 'kawa', 'ta', 'mori', 'machi'], ['machi', 'mori', 'yama', 'machi']] }
      ]
    }
  };

  // でんしゃ → 路線
  var TRAIN_LINE = {
    tohoku: 'utsunomiya', nikko: 'nikko', karasuyama: 'karasuyama', mokasl: 'moka', mokadc: 'moka',
    lrt: 'lrt', watarase: 'watarase', tobu: 'tobu'
  };
  function lineOf(trainId) { return LINES[TRAIN_LINE[trainId] || 'shinkansen']; }
  function lineIdOf(trainId) { return TRAIN_LINE[trainId] || 'shinkansen'; }
  // コースの 名前（はじめ → おわり）
  function courseName(c) { return c.st[0].n + ' → ' + c.st[c.st.length - 1].n; }


  // ---------- バス（宇都宮の まちを もとに した オリジナルの コース） ----------
  // ・バスていの 名前は わかりやすい「〇〇まえ」。実際の バスていでは ない
  // ・km：バスていの あいだの 長さ（ゲームの 長さを きめる）
  // ・sig：その あいだの しんごう（r：あか／g：あお）。いつも 同じ（ランキングで くらべられる ように）
  // ・hw：こうそくどうろ を 走る あいだ（しんごう なし・はやい）
  function B(n) { return { n: n, k: '' }; }
  var BUS_LINES = {
    machibus: {
      name: 'まちの バス',
      courses: [
        { no: 19, st: [B('えきまえ'), B('しやくしょまえ'), B('こうえんまえ'), B('がっこうまえ')],
          km: [0.45, 0.42, 0.5], sc: [['machi'], ['machi', 'kawa', 'machi'], ['machi', 'ta']], sig: [['r'], ['g'], ['r']] },
        { no: 20, st: [B('えきまえ'), B('びょういんまえ'), B('としょかんまえ'), B('どうぶつえんまえ'), B('タワーまえ')],
          km: [0.4, 0.45, 0.5, 0.45], sc: [['machi'], ['machi'], ['machi', 'ta'], ['mori', 'machi']], sig: [['g'], ['r'], ['r'], ['g']] }
      ]
    },
    community: {
      name: 'コミュニティ バス',
      courses: [
        { no: 21, st: [B('しやくしょまえ'), B('こうみんかんまえ'), B('スーパーまえ'), B('ほいくえんまえ')],
          km: [0.35, 0.38, 0.35], sc: [['machi'], ['machi'], ['machi', 'ta', 'machi']], sig: [['r'], ['r'], ['g']] },
        { no: 22, st: [B('ゆうびんきょくまえ'), B('じんじゃまえ'), B('おまつり ひろばまえ')],
          km: [0.5, 0.45], sc: [['machi', 'kawa', 'machi'], ['mori', 'machi']], sig: [['g', 'r'], ['r']] }
      ]
    },
    kosoku: {
      name: 'こうそく バス',
      courses: [
        { no: 23, st: [B('バスターミナルまえ'), B('インターまえ'), B('サービスエリアまえ'), B('おんせんまえ')],
          km: [0.5, 0.95, 0.9], sc: [['machi'], ['ta', 'kawa', 'ta'], ['mori', 'yama', 'machi']], sig: [['r'], [], []], hw: [false, true, true] },
        { no: 24, st: [B('バスターミナルまえ'), B('インターまえ'), B('ゆうえんちまえ')],
          km: [0.5, 1.0], sc: [['machi'], ['ta', 'mori', 'ta']], sig: [['g', 'r'], []], hw: [false, true] }
      ]
    },
    retro: {
      name: 'ボンネット バス（かんこう）',
      courses: [
        { no: 25, st: [B('えきまえ'), B('ぎょうざ ひろばまえ'), B('タワーまえ'), B('いしの くらまえ')],
          km: [0.4, 0.45, 0.55], sc: [['machi'], ['machi', 'mori'], ['ta', 'mori', 'yama']], sig: [['g'], ['r'], ['r']] }
      ]
    }
  };
  function busLineOf(busId) { return BUS_LINES[busId] || BUS_LINES.machibus; }

  global.UntenRoutes = { LINES: LINES, lineOf: lineOf, lineIdOf: lineIdOf, courseName: courseName,
    BUS_LINES: BUS_LINES, busLineOf: busLineOf };
})(window);
