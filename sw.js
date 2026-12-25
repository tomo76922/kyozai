// きょうざい Service Worker（メニューと全教材で1つ）
// ファイルを更新したら CACHE_VERSION の数字を上げてください。
// 教材をふやしたら、そのファイルを ASSETS に足してください。
// 教材を追加・修正したら、news.json に おしらせを1件 足してください（くわしくは CLAUDE.md）。
var CACHE_VERSION = 'v99';
var CACHE_PREFIX = 'hiragana-cards-';   // 以前の版の保存を消せるように、名前はそのまま
var CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

var ASSETS = [
  // メニュー・共通
  './',
  './index.html',
  './menu.css',
  './menu.js',
  './news.js',
  './news.json',
  './common.css',
  './pwa.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  // 共通の部品
  './shared/user.js',
  './shared/koe-switch.js',
  './shared/game-lock.js',
  './shared/shisen.js',
  './shared/kiroku.js',
  './shared/mondai.js',
  './shared/mondai.css',
  './shared/takara.js',
  './shared/takara.css',
  './shared/takara-cards.js',
  './shared/takara-cards-2.js',
  './shared/takara-cards-3.js',
  './shared/takara-cards-4.js',
  './shared/takara-cards-5.js',
  './zukan/',
  './zukan/index.html',
  './shared/qr/qrcode.js',
  './shared/qr/jsQR.js',
  './shared/three/three.min.js',
  // ひらがなカード
  './hiragana/',
  './hiragana/index.html',
  './hiragana/style.css',
  './hiragana/app.js',
  // みえる タイマー
  './timer/',
  './timer/index.html',
  './timer/timer.css',
  './timer/timer.js',
  // きもちカード
  './kimochi/',
  './kimochi/index.html',
  './kimochi/kimochi.css',
  './kimochi/kimochi.js',
  // かずあそび
  './kazu/',
  './kazu/index.html',
  './kazu/kazu.css',
  './kazu/kazu.js',
  // とけい
  './tokei/',
  './tokei/index.html',
  './tokei/tokei.css',
  './tokei/tokei.js',
  // よていボード
  './yotei/',
  './yotei/index.html',
  './yotei/yotei.css',
  './yotei/yotei.js',
  // おかね
  './okane/',
  './okane/index.html',
  './okane/okane.css',
  './okane/okane.js',
  // けいさん
  './keisan/',
  './keisan/index.html',
  './keisan/keisan.css',
  './keisan/keisan.js',
  // きせつクイズ
  './kisetsu/',
  './kisetsu/index.html',
  './kisetsu/kisetsu.css',
  './kisetsu/kanji.js',
  './kisetsu/e-kit.js',
  './kisetsu/e-haru.js',
  './kisetsu/e-natsu.js',
  './kisetsu/e-aki.js',
  './kisetsu/e-fuyu.js',
  './kisetsu/data.js',
  './kisetsu/kisetsu.js',
  // どっちかな
  './dotchi/',
  './dotchi/index.html',
  './dotchi/dotchi.css',
  './dotchi/art.js',
  './dotchi/data.js',
  './dotchi/maker.js',
  './dotchi/dotchi.js',
  // なぞりがき
  './nazori/',
  './nazori/index.html',
  './nazori/nazori.css',
  './nazori/strokes.js',
  './nazori/alpha.js',
  './nazori/eigo-words.js',
  './nazori/eigo-e.js',
  './nazori/jozu.js',
  './nazori/nazori.js',
  // かんじれんしゅう（書き順と 読みの データ kanji/data/ は 下の KANJI_CACHE に 入れる）
  './kanji/',
  './kanji/index.html',
  './kanji/kanji.css',
  './kanji/list.js',
  './kanji/kanji.js',
  // しんけいすいじゃく
  './shinkei/',
  './shinkei/index.html',
  './shinkei/shinkei.css',
  './shinkei/art.js',
  './shinkei/shinkei.js',
  // よんもくならべ
  './yonmoku/',
  './yonmoku/index.html',
  './yonmoku/yonmoku.css',
  './yonmoku/ai.js',
  './yonmoku/yonmoku.js',
  // とちぎ たびすごろく
  './sugoroku/',
  './sugoroku/index.html',
  './sugoroku/sugoroku.css',
  './sugoroku/art.js',
  './sugoroku/map.js',
  './sugoroku/trains.js',
  './sugoroku/pixel.js',
  './sugoroku/map3d.js',
  './sugoroku/sound.js',
  './sugoroku/sugoroku.js',
  // うんてんし（でんしゃの 絵は ./sugoroku/trains.js を つかう）
  './unten/',
  './unten/index.html',
  './unten/unten.css',
  './unten/routes.js',
  './unten/buses.js',
  './unten/sound.js',
  './unten/scene.js',
  './unten/unten.js',
  // リバーシ
  './reversi/',
  './reversi/index.html',
  './reversi/reversi.css',
  './reversi/ai.js',
  './reversi/reversi.js',
  // しょうぎ
  './shogi/',
  './shogi/index.html',
  './shogi/shogi.css',
  './shogi/rules.js',
  './shogi/shogi.js',
  // おうむがえし
  './oumu/',
  './oumu/index.html',
  './oumu/oumu.css',
  './oumu/animal.js',
  './oumu/oumu.js',
  // ぬりえ
  './nurie/',
  './nurie/index.html',
  './nurie/nurie.css',
  './nurie/art.js',
  './nurie/art-tsuki.js',
  './nurie/art-more.js',
  './nurie/nurie.js',
  // かざりつけ
  './kazari/',
  './kazari/index.html',
  './kazari/kazari.css',
  './kazari/art.js',
  './kazari/kazari.js',
  // うごく おえかき
  './ugoku/',
  './ugoku/index.html',
  './ugoku/ugoku.css',
  './ugoku/kiri.js',
  './ugoku/haikei.js',
  './ugoku/ugoki.js',
  './ugoku/ugoku.js',
  // がっき
  './gakki/',
  './gakki/index.html',
  './gakki/gakki.css',
  './gakki/songs.js',
  './gakki/oto.js',
  './gakki/songpick.js',
  './gakki/otogame.js',
  './gakki/onetouch.js',
  './gakki/gakki.js',
  // ぴよぴよ ラン
  './game/',
  './game/index.html',
  './game/game.css',
  './game/game.js',
  './game/bgm.js',
  './game/run3d.js',
  // たべもの キャッチ
  './catch/',
  './catch/index.html',
  './catch/catch.css',
  './catch/catch.js',
  // まいつきの あそび（絵の 部品は ./kisetsu/e-kit.js を つかう）
  './tsuki/',
  './tsuki/index.html',
  './tsuki/tsuki.css',
  './tsuki/ichiran.js',
  './tsuki/buhin.js',
  './tsuki/oto.js',
  './tsuki/nyuryoku.js',
  './tsuki/tsuki.js',
  './tsuki/m01.js',
  './tsuki/m02.js',
  './tsuki/m03.js',
  './tsuki/m04.js',
  './tsuki/m05.js',
  './tsuki/m06.js',
  './tsuki/m07.js',
  './tsuki/m08.js',
  './tsuki/m09.js',
  './tsuki/m10.js',
  './tsuki/m11.js',
  './tsuki/m12.js',
  // ランキング（せんせい よう）
  './ranking/',
  './ranking/index.html',
  './ranking/ranking.css',
  './ranking/ranking.js',
  // きろくを みる（せんせい よう）
  './kiroku/',
  './kiroku/index.html',
  './kiroku/kiroku.css',
  './kiroku/kiroku.js',
  // ランキング（この iPad の みんな）
  './rank/',
  './rank/index.html',
  './rank/rank.css',
  './rank/rank.js',
  // ユーザーを うつす（せんせい よう）
  './utsusu/',
  './utsusu/index.html',
  './utsusu/utsusu.css',
  './utsusu/utsusu.js'
];

// しせん（カメラで 目の 向きを よむ）用の MediaPipe（ぜんぶで 約25MB）。
// 大きいので、教材の 版を 上げる たびに 取り直さないよう、べつの 保存場所に 入れる。
// 「めで あそぶ（カメラ）」を はじめて つかった ときに まとめて 保存し、そのあとは オフラインでも 動く。
// MediaPipe の ファイルを 入れかえた ときだけ、SHISEN_CACHE の 名前を 変えてください。
var SHISEN_CACHE = 'kyozai-shisen-mp0.10.35-1';
var SHISEN_DIR = '/shared/mediapipe/';
var SHISEN_ASSETS = [
  './shared/mediapipe/vision_bundle.mjs',
  './shared/mediapipe/wasm/vision_wasm_internal.js',
  './shared/mediapipe/wasm/vision_wasm_internal.wasm',
  './shared/mediapipe/wasm/vision_wasm_nosimd_internal.js',
  './shared/mediapipe/wasm/vision_wasm_nosimd_internal.wasm',
  './shared/mediapipe/face_landmarker.task'
];
function isShisen(url) { return new URL(url).pathname.indexOf(SHISEN_DIR) !== -1; }

// かんじれんしゅうの 書き順と 読みの データ（タブごと。g1〜g6 は 小学校の 1〜6年、g7〜g10 は 中学の 4きゅう〜2きゅう。ぜんぶで 約2.2MB）。
// 大きいので ASSETS には 入れず、その タブを はじめて ひらいた ときに べつの 保存場所に 入れる。
// そのあとは オフラインでも 動き、教材の 版（CACHE_VERSION）を 上げても 取り直さない。
// kanji/data/ の ファイルを 作りなおした ときだけ、KANJI_CACHE の 名前を 変えてください。
var KANJI_CACHE = 'kyozai-kanji-data-1';
var KANJI_DIR = '/kanji/data/';
function isKanjiData(url) { return new URL(url).pathname.indexOf(KANJI_DIR) !== -1; }

self.addEventListener('message', function (event) {
  if (!event.data || event.data.type !== 'cache-kanji') return;
  var g = Number(event.data.grade);
  if (!(g >= 1 && g <= 10)) return;
  var full = new URL('./kanji/data/g' + g + '.json', self.registration.scope).href;
  event.waitUntil(
    caches.open(KANJI_CACHE).then(function (cache) {
      return cache.match(full).then(function (hit) {
        if (hit) return;
        return fetch(full, { cache: 'reload' }).then(function (res) {
          if (res && res.ok) return cache.put(full, res);
        }).catch(function () {});
      });
    })
  );
});

self.addEventListener('message', function (event) {
  if (!event.data || event.data.type !== 'cache-shisen') return;
  event.waitUntil(
    caches.open(SHISEN_CACHE).then(function (cache) {
      return Promise.all(SHISEN_ASSETS.map(function (url) {
        var full = new URL(url, self.registration.scope).href;
        return cache.match(full).then(function (hit) {
          if (hit) return;
          return fetch(full, { cache: 'reload' }).then(function (res) {
            if (res && res.ok) return cache.put(full, res);
          }).catch(function () {});
        });
      }));
    })
  );
});

// 新しい版を入れるときは、ブラウザのHTTPキャッシュを通さずに取り直す
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(function (cache) {
        return cache.addAll(ASSETS.map(function (url) {
          return new Request(url, { cache: 'reload' });
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME) {
          return caches.delete(key);
        }
        // しせん用は、名前が 変わった（MediaPipe を 入れかえた）ときだけ けす
        if (key.indexOf('kyozai-shisen-') === 0 && key !== SHISEN_CACHE) {
          return caches.delete(key);
        }
        // かんじの データも、名前が 変わった（データを 作りなおした）ときだけ けす
        if (key.indexOf('kyozai-kanji-data-') === 0 && key !== KANJI_CACHE) {
          return caches.delete(key);
        }
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

// 保存してある版をさがす（"?" より後ろは見ない。"/" で終わらない URL は "/" をつけても さがす）
function fromCache(url) {
  var u = new URL(url);
  u.search = '';
  u.hash = '';
  var tries = [u.href];
  if (!/\/$/.test(u.pathname) && !/\.[a-z0-9]+$/i.test(u.pathname)) tries.push(u.href + '/');
  var i = 0;
  function next() {
    if (i >= tries.length) return Promise.resolve(Response.error());
    return caches.match(tries[i++], { ignoreSearch: true }).then(function (hit) {
      return hit || next();
    });
  }
  return next();
}

// ネット優先：つながっていれば最新を取りに行き、保存も更新する。
// つながっていないときだけ、保存してある版を返す。
function networkFirst(request) {
  return fetch(request, { cache: 'no-cache' }).then(function (res) {
    if (res && res.ok && res.type === 'basic' && !res.redirected) {
      var key = new URL(request.url);
      key.search = '';
      key.hash = '';
      var copy = res.clone();
      caches.open(isShisen(request.url) ? SHISEN_CACHE : (isKanjiData(request.url) ? KANJI_CACHE : CACHE_NAME)).then(function (cache) { cache.put(key.href, copy); });
    }
    return res;
  }).catch(function () {
    return fromCache(request.url);
  });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  // しせん用の 大きな ファイルは、保存してあれば それを つかう（中身は 版の 名前で きまっている）
  if (isShisen(req.url)) {
    event.respondWith(caches.open(SHISEN_CACHE).then(function (cache) {
      var key = new URL(req.url);
      key.search = '';
      key.hash = '';
      return cache.match(key.href).then(function (hit) { return hit || networkFirst(req); });
    }));
    return;
  }

  // かんじの データも、保存してあれば それを つかう（中身は KANJI_CACHE の 名前で きまっている）
  if (isKanjiData(req.url)) {
    event.respondWith(caches.open(KANJI_CACHE).then(function (cache) {
      var key = new URL(req.url);
      key.search = '';
      key.hash = '';
      return cache.match(key.href).then(function (hit) { return hit || networkFirst(req); });
    }));
    return;
  }

  // ページ（メニュー・各教材）も CSS・JS も、同じくネット優先（版がずれないように）
  event.respondWith(networkFirst(req));
});
