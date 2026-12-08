// 曲を えらぶ（がっき の じゅんびの 画面で つかう 共通の 部品）
// ・「はる」「なつ」「あき」「ふゆ」「どうよう」「がいこく」「おいわい」の タブに わける
// ・先生が よく つかう 曲に ★を つけると、「★ よく つかう」の タブで いちばん 上に 出る（この iPad に ほぞん）
//
//   var p = SongPick.mount(box, { get: function () { return id; }, set: function (id) {...} });
//   p.refresh()   … えらんでいる 曲が かわったときに よぶ
(function (global) {
  'use strict';

  var FAV_KEY = 'gakki-fav-v1';
  var CATS = [
    ['fav', '★ よく つかう'], ['haru', 'はる'], ['natsu', 'なつ'], ['aki', 'あき'], ['fuyu', 'ふゆ'],
    ['doyo', 'どうよう'], ['gaikoku', 'がいこく'], ['oiwai', 'おいわい']
  ];
  var all = [];   // mount した ピッカー（★を かえたら ぜんぶ かきなおす）

  function loadFav() {
    try {
      var d = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      return Array.isArray(d) ? d.filter(function (id) { return typeof id === 'string'; }) : [];
    } catch (e) { return []; }
  }
  function saveFav(list) { try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch (e) {} }
  var fav = loadFav();
  function isFav(id) { return fav.indexOf(id) >= 0; }
  function toggleFav(id) {
    var i = fav.indexOf(id);
    if (i >= 0) fav.splice(i, 1); else fav.push(id);
    saveFav(fav);
    all.forEach(function (p) { p.refresh(); });
  }
  function songs() { return global.Oto ? Oto.SONGS : []; }
  function songOf(id) { var s = songs(); for (var i = 0; i < s.length; i++) if (s[i].id === id) return s[i]; return null; }

  function mount(box, opt) {
    box.classList.add('sp');
    box.innerHTML = '<div class="sp-tabs" role="tablist" aria-label="きょくの なかま"></div>' +
      '<div class="sp-list"></div><p class="sp-now" aria-live="polite"></p>';
    var tabsEl = box.querySelector('.sp-tabs'), listEl = box.querySelector('.sp-list'), nowEl = box.querySelector('.sp-now');
    var tab = null;

    function firstTab() {
      var cur = songOf(opt.get());
      if (cur && isFav(cur.id)) return 'fav';
      return cur ? cur.cat : 'haru';
    }
    function render() {
      if (!tab || (tab === 'fav' && !fav.length)) tab = firstTab();
      if (tab === 'fav' && !fav.length) tab = 'haru';
      tabsEl.innerHTML = '';
      CATS.forEach(function (c) {
        if (c[0] === 'fav' && !fav.length) return;
        if (c[0] !== 'fav' && !songs().some(function (s) { return s.cat === c[0]; })) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'sp-tab' + (c[0] === 'fav' ? ' sp-tab-fav' : '');
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(c[0] === tab));
        b.textContent = c[1];
        b.addEventListener('click', function () { tab = c[0]; render(); });
        tabsEl.appendChild(b);
      });
      var list = tab === 'fav'
        ? fav.map(songOf).filter(Boolean)
        : songs().filter(function (s) { return s.cat === tab; });
      // ★の 曲を その タブの 中でも 上に
      if (tab !== 'fav') list = list.filter(function (s) { return isFav(s.id); }).concat(list.filter(function (s) { return !isFav(s.id); }));
      listEl.innerHTML = '';
      var cur = opt.get();
      list.forEach(function (s) {
        var row = document.createElement('span');
        row.className = 'sp-item';
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn opt-btn sp-song';
        b.setAttribute('aria-pressed', String(s.id === cur));
        b.textContent = s.name;
        b.addEventListener('click', function () { opt.set(s.id); render(); });
        var st = document.createElement('button');
        st.type = 'button';
        st.className = 'sp-star';
        st.setAttribute('aria-pressed', String(isFav(s.id)));
        st.setAttribute('aria-label', s.name + '：よく つかう ' + (isFav(s.id) ? 'から はずす' : 'に いれる'));
        st.textContent = isFav(s.id) ? '★' : '☆';
        st.addEventListener('click', function () { toggleFav(s.id); });
        row.appendChild(b);
        row.appendChild(st);
        listEl.appendChild(row);
      });
      var cs = songOf(cur);
      nowEl.textContent = cs ? 'いま えらんでいる きょく：' + cs.name : '';
    }
    var api = { refresh: render };
    all.push(api);
    render();
    return api;
  }

  global.SongPick = { mount: mount, CATS: CATS };
})(window);
