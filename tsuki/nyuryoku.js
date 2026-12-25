// まいつきの あそび：3つの 操作（あいず・のばす・えらぶ）
// 36の あそびは どれも この 3つだけで うごかす。あそびごとに べつの 入力を 作らない。
//
//   aizu({ target, onFire })                 1回 おす
//   nobasu({ target, need, onMove, onDone }) つづける（need：ぜんぶで なんびょう。たし算で すすむ。やめても へらない）
//   erabu({ items, onPick, onLook, anyTap, slow })  2つか 3つから えらぶ
//
// target・items の 1つは { x, y, r, dir }（絵の 中の ばしょ。dir は 目で 見る むき。ないと まんなか）。
//   ばしょは うごいて よい（まいこま 読む）。items は ボタン { el } でも よい。
//   目で えらぶ むきは、2つ なら ひだり・みぎ、3つ なら ひだり・まんなか・みぎ（ならび順）。
//   のこりが「ひだりと まんなか」の ような ときは dirs: ['left', 'center'] と わたす。
//
// ゆび：shared/ の 部品は いらない。こえ：shared/koe-switch.js。め：shared/shisen.js。
// どの あそび方でも、画面の タップは いつも つかえる。
(function () {
  'use strict';

  // ---------- 決めた 数字 ----------
  var N = {
    KOE_MIN: 0.4,      // のばす：みじかい 声でも、1回で これだけは すすむ（びょう）
    KOE_GAP: 0.15,     // のばす：声の とぎれを つなぐ（びょう）
    KOE_ON: 0.05,      // のばす：これより みじかい 音は 声と みない（びょう）
    BACK: 0.4,         // みつめる：目を そらした とき、輪が もどる 速さ（すすむ 速さの 何倍か）
    MENU_DWELL: 2,     // あそびえらび・できあがりの ボタンは、みつめる 長さを 何倍に するか
    MENU_MIN: 1.5,       // 〃 みじかくても これだけ（びょう）
    MENU_KOE: 2,       // 〃 出て すぐは、この 時間だけ 声を うけつけない（あそびの つづきの 声で きまらない ように。びょう）
    TASUKE_STEP: 0.34, // おたすけ：のばすを 1回に すすめる わりあい
    HIT: 1.35          // えらぶ：さわった ところが 物の 半径の 何倍まで なら 当たりか
  };
  var DIRS = { 1: ['center'], 2: ['left', 'right'], 3: ['left', 'center', 'right'] };
  var NS = 'http://www.w3.org/2000/svg';

  // o：{ area, svg, glow, ring, how(), koe(), eye(), dwell(), wait(), hikari(), tasuke(), busy(), onMsg(text) }
  function create(o) {
    var op = null;
    var clock = 0;
    var lockUntil = 0;
    var fingers = {};
    var koeHold = 0, koeOver = 0, koeOn = false;
    var idle = 0;

    // ---------- 光と 輪（絵の 中） ----------
    function mk(tag, at, parent) {
      var e = document.createElementNS(NS, tag);
      Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); });
      parent.appendChild(e);
      return e;
    }
    var marks = [0, 1, 2].map(function () {
      var g = mk('g', { visibility: 'hidden' }, o.ring);
      return {
        glow: mk('circle', { r: 100, fill: 'url(#tkGlow)', visibility: 'hidden' }, o.glow),
        ring: g,
        bg: mk('circle', { fill: 'none', stroke: '#fffdf7', 'stroke-width': 16, opacity: 0.85 }, g),
        fg: mk('circle', { fill: 'none', stroke: '#e58a2e', 'stroke-width': 10, 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': '0 200', transform: 'rotate(-90)' }, g),
        a: 0
      };
    });
    function clearMarks() {
      marks.forEach(function (m) {
        m.a = 0;
        m.glow.setAttribute('visibility', 'hidden');
        m.ring.setAttribute('visibility', 'hidden');
      });
    }
    // t：ばしょ、light：0〜1（光の つよさ）、p：輪の すすみぐあい（0 なら 出さない）
    function draw(i, t, light, p, dt) {
      if (t.el) {
        t.el.classList.toggle('is-lit', light >= 1);
        t.el.style.setProperty('--ring', p.toFixed(3));
        return;
      }
      var m = marks[i];
      m.a += (light - m.a) * Math.min(1, dt * 6);   // ゆっくり 明るく・暗く（点滅に しない）
      var r = t.r * (1.32 + 0.06 * Math.sin(clock * 2.4));
      m.glow.setAttribute('visibility', m.a > 0.02 ? 'visible' : 'hidden');
      m.glow.setAttribute('transform', 'translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ') scale(' + (r / 100).toFixed(3) + ')');
      m.glow.setAttribute('opacity', m.a.toFixed(2));
      if (p > 0.01) {
        m.ring.setAttribute('visibility', 'visible');
        m.ring.setAttribute('transform', 'translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ')');
        m.bg.setAttribute('r', t.r);
        m.fg.setAttribute('r', t.r);
        m.fg.setAttribute('stroke-dasharray', (p * 100).toFixed(1) + ' 200');
      } else m.ring.setAttribute('visibility', 'hidden');
    }

    // ---------- はじめる・きめる ----------
    function begin(x) {
      cancel();
      op = x;
      idle = 0;
      return x;
    }
    function cancel() {
      if (op && op.items) op.items.forEach(function (t) { if (t.el) { t.el.classList.remove('is-lit'); t.el.style.setProperty('--ring', 0); } });
      op = null;
      clearMarks();
      o.onMsg('');
    }
    function lock() {
      lockUntil = clock + o.wait();
      koeHold = 0; koeOver = 0;
    }
    function locked() { return clock < lockUntil; }

    function aizu(x) { begin({ type: 'aizu', target: x.target, held: 0, onFire: x.onFire }); }
    function nobasu(x) {
      begin({ type: 'nobasu', target: x.target, need: x.need, done: 0, help: 0, onMove: x.onMove, onDone: x.onDone });
    }
    function erabu(x) {
      begin({ type: 'erabu', items: x.items, dirs: x.dirs || DIRS[x.items.length], held: x.items.map(function () { return 0; }),
        lit: -1, litT: 0, look: -1, rest: undefined, onPick: x.onPick, onLook: x.onLook, anyTap: x.anyTap, slow: !!x.slow, quiet: x.slow ? N.MENU_KOE : 0 });
    }

    function fire() {
      if (!op || op.type !== 'aizu' || locked()) return;
      var f = op.onFire;
      cancel(); lock();
      f();
    }
    function pick(i) {
      if (!op || op.type !== 'erabu' || locked() || !op.items[i]) return;
      var f = op.onPick;
      cancel(); lock();
      f(i);
    }

    // ---------- ゆび（どの あそび方でも） ----------
    function toStage(e) {
      var m = o.svg.getScreenCTM();
      if (!m) return null;
      var p = o.svg.createSVGPoint();
      p.x = e.clientX; p.y = e.clientY;
      return p.matrixTransform(m.inverse());
    }
    o.area.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('button, a')) return;
      if (e.button) return;
      fingers[e.pointerId] = true;
      if (!op) return;
      if (op.type === 'aizu') fire();
      else if (op.type === 'erabu') {
        if (op.anyTap) { pick(op.anyTap()); return; }
        var p = toStage(e), best = -1, bd = 1e9;
        if (!p) return;
        op.items.forEach(function (t, i) {
          if (t.el) return;
          var d = Math.hypot(p.x - t.x, p.y - t.y);
          if (d < t.r * N.HIT && d < bd) { bd = d; best = i; }
        });
        if (best >= 0) pick(best);
      }
    });
    function lift(e) { delete fingers[e.pointerId]; }
    window.addEventListener('pointerup', lift);
    window.addEventListener('pointercancel', lift);
    window.addEventListener('blur', function () { fingers = {}; });
    document.addEventListener('visibilitychange', function () { fingers = {}; });

    // ---------- こえ ----------
    function onKoe() {   // koe-switch.js が「声が 1回 出た」と きめた とき
      if (!op || o.how() !== 'koe' || locked() || op.quiet > 0 || o.busy()) return;
      if (op.type === 'aizu') fire();
      else if (op.type === 'erabu' && op.lit >= 0) pick(op.lit);
    }
    // 声が 出て いるか（大きさは 線を こえたか だけを みる。大きい 声でも 速く ならない）
    function koeActive(dt, k) {
      var v = k.getRawLevel(), th = k.getThreshold();
      if (v >= th) {
        koeOver += dt;
        if (!koeOn && koeOver >= N.KOE_ON) { koeOn = true; koeHold = Math.max(koeHold, N.KOE_MIN); }
        if (koeOn) koeHold = Math.max(koeHold, N.KOE_GAP);
      } else if (v < th * 0.92) { koeOver = 0; koeOn = false; }
      var a = koeHold > 0;
      koeHold = Math.max(0, koeHold - dt);
      return a;
    }

    // ---------- まいこま ----------
    function tick(dt) {
      clock += dt;
      if (!op) return;
      var me = op, how = o.how(), busy = o.busy(), lk = locked();
      var k = how === 'koe' ? o.koe() : null, eye = how === 'me' ? o.eye() : null;
      if (k && !k.isRunning()) k = null;
      if (eye && !eye.isRunning()) eye = null;
      if (k && op.quiet > 0) { op.quiet -= dt; lk = true; }
      // 自分の 音が 鳴って いる 間は 声を うけつけない
      if (k && (busy || lk)) { k.ignoreFor(120); koeHold = 0; koeOver = 0; koeOn = true; }
      var st = eye ? eye.getStatus() : '';
      var dir = eye && st === 'ok' ? eye.getDir() : null;

      // いまの ようす
      if (eye && st !== 'ok') o.onMsg(st === 'loading' ? 'じゅんびして います…' : st === 'dark' ? 'へやを あかるく してね' : 'かおが みえないよ');
      else if (how === 'koe' && !k) o.onMsg('マイクが とまったよ。ゆびで あそべるよ');
      else o.onMsg(k ? (op.type === 'erabu' ? 'ひかった ときに こえを だしてね' : 'こえを だしてね')
        : eye ? (op.type === 'erabu' ? 'えらびたい ほうを みてね' : 'ひかって いる ところを みてね')
        : op.type === 'nobasu' ? 'ずっと おしてね' : op.type === 'aizu' ? 'どこでも おしてね' : 'すきな ものを おしてね');

      if (!o.speaking()) idle += dt;
      var help = o.tasuke();

      if (op.type === 'aizu') {
        if (eye && !busy && !lk) {
          op.held = clamp(op.held + (dir === (op.target.dir || 'center') ? dt : -dt * N.BACK), 0, 99);
        }
        draw(0, op.target, 1, eye ? Math.min(1, op.held / o.dwell()) : 0, dt);
        if ((eye && op.held >= o.dwell()) || (help && idle >= help)) fire();
        return;
      }

      if (op.type === 'nobasu') {
        var a = false;
        if (!lk) {
          for (var f in fingers) { a = true; break; }
          if (k && !busy && koeActive(dt, k)) a = true;
          if (eye && dir === (op.target.dir || 'center')) a = true;
        }
        if (a) { idle = 0; op.done += dt; }
        if (help && idle >= help) { idle = 0; op.help = op.need * N.TASUKE_STEP; }
        if (op.help > 0) {     // おたすけ：1びょうくらい かけて すこし すすむ
          var h = Math.min(op.help, op.need * N.TASUKE_STEP * dt);
          op.help -= h; op.done += h; idle = 0; a = true;
        }
        draw(0, op.target, a ? 1 : 0.6, 0, dt);
        var fin = op.done >= op.need;
        if (op.onMove) op.onMove(Math.min(1, op.done / op.need), a, dt);
        if (op === me && fin) { cancel(); lock(); me.onDone(); }
        return;
      }

      // えらぶ
      if (k) {
        if (!busy && !lk) {
          op.litT -= dt;
          var speaking = k.getRawLevel() >= k.getThreshold();     // 声を 出して いる 間は 光を うつさない
          if (op.lit < 0 || (op.litT <= 0 && (!speaking || op.litT < -1.5))) {
            op.lit = (op.lit + 1) % op.items.length;
            op.litT = o.hikari();
          }
        }
      }
      var need = o.dwell();
      if (op.slow) need = Math.max(N.MENU_MIN, need * N.MENU_DWELL);
      var hit = -1;
      var look = eye && !busy ? op.dirs.indexOf(dir) : -1;
      // メニューの ボタン（slow）は、はじめに みて いた ほうには きめない。いちど 目を うごかしてから みつめると きまる
      // （できた ものを ながめて いる だけで、つぎへ すすまない ように）
      if (op.slow && look >= 0) {
        if (op.rest === undefined) op.rest = look;
        if (op.rest === look) look = -1; else op.rest = null;
      }
      if (look >= 0 && look !== op.look) { op.look = look; if (op.onLook) op.onLook(look); }
      op.items.forEach(function (t, i) {
        if (eye && !busy && !lk) op.held[i] = clamp(op.held[i] + (i === look ? dt : -dt * N.BACK), 0, 99);
        draw(i, t, k ? (op.lit === i ? 1 : 0) : eye ? (i === look ? 0.95 : 0.5) : t.el ? 0 : 0.35, eye ? Math.min(1, op.held[i] / need) : 0, dt);
        if (op.held[i] >= need) hit = i;
      });
      if (hit >= 0) { pick(hit); return; }
      // おたすけ：光って いる もの、なければ どれか 1つに きまる
      if (help && idle >= help) pick(op.lit >= 0 ? op.lit : op.look >= 0 ? op.look : Math.floor(Math.random() * op.items.length));
    }

    return {
      aizu: aizu, nobasu: nobasu, erabu: erabu, cancel: cancel, tick: tick, onKoe: onKoe, pick: pick,
      waiting: function () { return op ? op.type : ''; }
    };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  window.TsukiNyuryoku = { create: create, N: N };
})();
