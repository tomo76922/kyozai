// なぞりがき「えいたんご」：単語の データ（学年と なかま つき）
//
// ・学年は 目安です（教科書や 学校に よって ちがいます）。先生用の「せってい」で、この iPad だけ 単語を 足したり、
//   出さないように したり できます（そちらは この ファイルではなく iPad の 中に 保存）。
// ・しょうがっこう：小学校の 外国語で よく つかう、つづりの みじかい 単語。テーマ（どうぶつ・いろ など）で わける。
// ・ちゅう1〜3：中学校の 英語の 教科書で、その 学年で 習うことが 多い 基本の 単語。
//   なかま：なまえ（名詞）・うごき（動詞）・ようす（形容詞）・そのほか（副詞・前置詞・接続詞 など）。
// ・1つの 単語は 1つの 学年にだけ 入れる（同じ 単語を 2つの 学年に 入れない）。
// ・かきかた：'えいご=いみ'。いみ は 子どもが 読みやすい ひらがな・カタカナで 書く。
window.NAZORI_EIGO = {
  grades: [
    { id: 'e', name: 'しょうがっこう', short: 'しょう' },
    { id: 'j1', name: 'ちゅう1', short: 'ちゅう1' },
    { id: 'j2', name: 'ちゅう2', short: 'ちゅう2' },
    { id: 'j3', name: 'ちゅう3', short: 'ちゅう3' }
  ],
  // なかま（学年ごと）。[id, なまえ]
  cats: {
    e: [['animal', 'どうぶつ'], ['color', 'いろ'], ['fruit', 'くだもの'], ['food', 'たべもの'], ['number', 'かず'], ['greet', 'あいさつ'], ['thing', 'もの'], ['other', 'そのほか']],
    j: [['n', 'なまえ'], ['v', 'うごき'], ['a', 'ようす'], ['o', 'そのほか']]
  },
  words: {
    e: {
      animal: ['cat=ねこ', 'dog=いぬ', 'pig=ぶた', 'cow=うし', 'fox=きつね', 'bear=くま', 'lion=ライオン', 'bird=とり', 'fish=さかな', 'frog=かえる'],
      color: ['red=あか', 'blue=あお', 'pink=ピンク', 'green=みどり', 'black=くろ', 'white=しろ', 'yellow=きいろ', 'brown=ちゃいろ'],
      fruit: ['apple=りんご', 'banana=バナナ', 'cherry=さくらんぼ', 'grape=ぶどう', 'lemon=レモン', 'melon=メロン', 'orange=オレンジ', 'peach=もも'],
      food: ['egg=たまご', 'cake=ケーキ', 'milk=ぎゅうにゅう', 'juice=ジュース'],
      number: ['one=1', 'two=2', 'three=3', 'four=4', 'five=5', 'six=6', 'seven=7', 'eight=8', 'nine=9', 'ten=10'],
      greet: ['hello=こんにちは', 'hi=やあ', 'bye=さようなら', 'thank you=ありがとう', 'sorry=ごめんなさい', 'good morning=おはよう'],
      thing: ['pen=ペン', 'cup=コップ', 'bag=かばん', 'ball=ボール'],
      other: []
    },
    j1: {
      n: ['school=がっこう', 'teacher=せんせい', 'student=せいと', 'friend=ともだち', 'family=かぞく', 'father=おとうさん', 'mother=おかあさん',
        'brother=あに・おとうと', 'sister=あね・いもうと', 'book=ほん', 'desk=つくえ', 'chair=いす', 'pencil=えんぴつ', 'notebook=ノート',
        'house=いえ', 'room=へや', 'park=こうえん', 'library=としょかん', 'music=おんがく', 'tennis=テニス', 'soccer=サッカー', 'baseball=やきゅう',
        'piano=ピアノ', 'guitar=ギター', 'morning=あさ', 'night=よる', 'day=ひ', 'week=しゅう', 'year=とし', 'time=じかん', 'water=みず',
        'food=たべもの', 'breakfast=あさごはん', 'lunch=ひるごはん', 'dinner=ゆうごはん', 'city=まち', 'country=くに', 'name=なまえ', 'bike=じてんしゃ',
        'car=くるま', 'bus=バス', 'train=でんしゃ', 'computer=コンピューター', 'phone=でんわ', 'picture=え・しゃしん', 'song=うた', 'color=いろ',
        'homework=しゅくだい', 'English=えいご', 'Japan=にほん'],
      v: ['like=すき', 'play=あそぶ・する', 'have=もっている', 'go=いく', 'come=くる', 'eat=たべる', 'drink=のむ', 'see=みる・あう', 'look=みる',
        'watch=みる（じっと）', 'read=よむ', 'write=かく', 'speak=はなす', 'study=べんきょうする', 'live=すむ', 'know=しっている', 'want=ほしい',
        'make=つくる', 'cook=りょうりする', 'swim=およぐ', 'run=はしる', 'walk=あるく', 'sing=うたう', 'help=てつだう', 'open=あける'],
      a: ['big=おおきい', 'small=ちいさい', 'new=あたらしい', 'old=ふるい', 'good=よい', 'nice=すてき', 'happy=しあわせ', 'cute=かわいい',
        'tall=せが たかい', 'long=ながい', 'short=みじかい', 'hot=あつい', 'cold=さむい・つめたい', 'busy=いそがしい', 'fine=げんき'],
      o: ['very=とても', 'now=いま', 'here=ここに', 'there=そこに', 'today=きょう', 'always=いつも', 'often=よく', 'usually=ふつうは', 'well=じょうずに', 'too=〜も']
    },
    j2: {
      n: ['weather=てんき', 'vacation=やすみ', 'festival=おまつり', 'hospital=びょういん', 'station=えき', 'museum=はくぶつかん', 'temple=おてら',
        'island=しま', 'mountain=やま', 'river=かわ', 'beach=はまべ', 'problem=もんだい', 'idea=かんがえ', 'history=れきし', 'science=りか',
        'language=ことば', 'culture=ぶんか', 'dream=ゆめ', 'future=しょうらい', 'job=しごと', 'doctor=いしゃ', 'nurse=かんごし', 'event=できごと',
        'trip=りょこう', 'plan=けいかく', 'letter=てがみ', 'message=メッセージ', 'money=おかね', 'ticket=きっぷ', 'shop=みせ', 'restaurant=レストラン',
        'kitchen=だいどころ', 'garden=にわ', 'window=まど', 'door=ドア', 'clock=とけい', 'umbrella=かさ', 'camera=カメラ', 'map=ちず',
        'flower=はな', 'tree=き', 'animal=どうぶつ', 'world=せかい', 'earth=ちきゅう', 'sky=そら', 'rain=あめ', 'snow=ゆき', 'wind=かぜ',
        'star=ほし', 'moon=つき'],
      v: ['visit=たずねる', 'enjoy=たのしむ', 'finish=おえる', 'begin=はじめる', 'start=はじめる', 'stay=とまる・いる', 'leave=でる', 'arrive=つく',
        'become=なる', 'teach=おしえる', 'learn=まなぶ', 'think=かんがえる', 'feel=かんじる', 'give=あたえる', 'take=とる', 'bring=もってくる',
        'buy=かう', 'sell=うる', 'send=おくる', 'find=みつける', 'lose=なくす', 'forget=わすれる', 'remember=おぼえている', 'try=やってみる', 'use=つかう'],
      a: ['beautiful=うつくしい', 'interesting=おもしろい', 'important=たいせつ', 'famous=ゆうめい', 'popular=にんきが ある', 'difficult=むずかしい',
        'easy=かんたん', 'different=ちがう', 'early=はやい', 'late=おそい', 'tired=つかれた', 'hungry=おなかが すいた', 'sleepy=ねむい', 'kind=やさしい', 'careful=ちゅういぶかい'],
      o: ['already=もう', 'yet=まだ', 'never=いちども〜ない', 'ever=いままでに', 'soon=すぐに', 'again=もういちど', 'also=〜も また', 'before=〜の まえに', 'after=〜の あとに', 'during=〜の あいだ']
    },
    j3: {
      n: ['environment=かんきょう', 'energy=エネルギー', 'technology=かがくぎじゅつ', 'information=じょうほう', 'experience=けいけん', 'society=しゃかい',
        'peace=へいわ', 'war=せんそう', 'nature=しぜん', 'opinion=いけん', 'reason=りゆう', 'result=けっか', 'example=れい', 'member=メンバー',
        'village=むら', 'century=せいき', 'robot=ロボット', 'internet=インターネット', 'speech=スピーチ', 'report=レポート', 'project=けいかく',
        'goal=もくひょう', 'chance=きかい', 'rule=きまり', 'skill=ぎのう', 'health=けんこう', 'medicine=くすり', 'garbage=ごみ', 'plastic=プラスチック',
        'ocean=うみ', 'forest=もり', 'desert=さばく', 'planet=わくせい', 'space=うちゅう', 'light=ひかり', 'power=ちから', 'sound=おと', 'voice=こえ',
        'memory=おもいで', 'smile=えがお', 'tradition=でんとう', 'ceremony=しき', 'character=とうじょうじんぶつ', 'education=きょういく',
        'wheelchair=くるまいす', 'sign=ひょうしき', 'effort=どりょく', 'success=せいこう', 'volunteer=ボランティア', 'kindness=やさしさ'],
      v: ['protect=まもる', 'save=すくう・たくわえる', 'solve=とく・かいけつする', 'change=かえる', 'develop=はってんさせる', 'decide=きめる',
        'explain=せつめいする', 'agree=さんせいする', 'support=ささえる', 'share=わけあう', 'create=つくりだす', 'collect=あつめる', 'believe=しんじる',
        'imagine=そうぞうする', 'realize=きづく', 'receive=うけとる', 'reduce=へらす', 'produce=つくる・うみだす', 'express=あらわす',
        'discover=はっけんする', 'invent=はつめいする', 'introduce=しょうかいする', 'increase=ふえる', 'continue=つづける', 'respect=そんけいする'],
      a: ['useful=やくに たつ', 'necessary=ひつよう', 'possible=できる', 'impossible=できない', 'global=せかいの', 'natural=しぜんの', 'serious=しんこく',
        'safe=あんぜん', 'dangerous=きけん', 'terrible=ひどい', 'wonderful=すばらしい', 'special=とくべつ', 'local=ちいきの', 'traditional=でんとうてき',
        'international=こくさいてき'],
      o: ['however=しかし', 'though=〜だけれども', 'actually=じつは', 'finally=さいごに', 'probably=たぶん', 'especially=とくに', 'almost=ほとんど',
        'enough=じゅうぶんに', 'instead=かわりに', 'without=〜なしで']
    }
  }
};

// ---------- 先生用の せってい（この iPad の 中に 保存。ユーザーごとでは なく iPad ぜんたい） ----------
// { add: { e: [{ w, ja, c }] }, hide: { e: { 'cat': 1 } } }
(function (E) {
  'use strict';
  var KEY = 'kyozai-nazori-eigo-v1';
  E.KEY = KEY;
  E.conf = function () {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!d || typeof d !== 'object') d = {};
    d.add = d.add && typeof d.add === 'object' ? d.add : {};
    d.hide = d.hide && typeof d.hide === 'object' ? d.hide : {};
    return d;
  };
  E.saveConf = function (d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  };
  E.catsOf = function (g) { return g === 'e' ? E.cats.e : E.cats.j; };
  E.gradeName = function (g) {
    for (var i = 0; i < E.grades.length; i++) if (E.grades[i].id === g) return E.grades[i].name;
    return '';
  };
  // データの 単語（出さない ものも ふくむ）：[{ w, ja, c, added:false }]
  E.base = function (g) {
    var out = [];
    var t = E.words[g] || {};
    E.catsOf(g).forEach(function (cat) {
      (t[cat[0]] || []).forEach(function (x) {
        var i = x.indexOf('=');
        out.push({ w: x.slice(0, i), ja: x.slice(i + 1), c: cat[0], added: false });
      });
    });
    return out;
  };
  // その 学年で つかう 単語（出さない ものを のぞき、先生が 足した ものを くわえる）
  E.list = function (g, conf) {
    conf = conf || E.conf();
    var hide = conf.hide[g] || {};
    var out = E.base(g).filter(function (x) { return !hide[x.w]; });
    var ids = E.catsOf(g).map(function (c) { return c[0]; });
    var have = {};
    out.forEach(function (x) { have[x.w] = 1; });
    (conf.add[g] || []).forEach(function (x) {
      if (!x || !x.w || have[x.w]) return;
      have[x.w] = 1;
      out.push({ w: String(x.w), ja: String(x.ja || ''), c: ids.indexOf(x.c) >= 0 ? x.c : ids[ids.length - 1], added: true });
    });
    return out;
  };
})(window.NAZORI_EIGO);
