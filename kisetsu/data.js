// きせつクイズの 問題
//
// ■ 書き方（1問）
//   name ：答えの 言葉。漢字は [漢字:よみ] で 書く（くわしくは kanji.js の 上）。歌の 題名は「 」で かこむ
//   pic  ：絵。'svg:なまえ'（e-haru.js・e-natsu.js・e-aki.js・e-fuyu.js に 描いた 絵）
//   ki   ：false と 書くと「どの きせつ？」「なかまはずれ」に 出さない（かさ・マスク など、どの 季節でも 使う もの）
//   month：行事の 月（「なんがつ？」の 問題に 使う。日が きまって いない 行事には 書かない）
//   mono ：行事に 使う もの（「ひなまつりに かざる ものは どれ？」の 問題に 使う）
//          { name: 'ひな[人形:にん.ぎょう]', pic: 'svg:hinaningyo', ask: 'に かざる' } → 「ひなまつりに かざる ものは どれ？」
//
// ■ 季節・ジャンルが 出せる ようになる 条件
//   その 季節の その ジャンルに、絵の ある 問題が 5問 以上 あると 選べる（それまでは「じゅんびちゅう」）。
//   1回の 10問は、その中から 毎回 ちがう 問題を 選ぶ。12問 以上 入れておくと、毎回 ちがう 組み合わせに なる
(function () {
  'use strict';

  var GENRES = [
    { id: 'hana',  name: '[花:はな]',                 icon: 'svg:tulip' },
    { id: 'mushi', name: '[虫:むし]',                 icon: 'svg:tentomushi' },
    { id: 'gyoji', name: '[行事:ぎょう.じ]',           icon: 'svg:koinobori' },
    { id: 'tabe',  name: '[食:た]べ[物:もの]',         icon: 'svg:ichigo' },
    { id: 'uta',   name: '[歌:うた]',                 icon: 'svg:iconUta' },
    { id: 'tenki', name: '[天気:てん.き]・[服:ふく]',   icon: 'svg:kasa' },
    { id: 'asobi', name: '[遊:あそ]び・くらし',        icon: 'svg:kazaguruma' }
  ];

  // ---------- 季節と 問題 ----------
  var SEASONS = [
    {
      id: 'haru', name: '[春:はる]', icon: 'svg:sakura', color: '#f2b8c6',
      genres: {
        hana: [
          { name: '[桜:さくら]',            pic: 'svg:sakura' },
          { name: 'たんぽぽ',               pic: 'svg:tanpopo' },
          { name: 'チューリップ',           pic: 'svg:tulip' },
          { name: '[菜:な]の[花:はな]',      pic: 'svg:nanohana' },
          { name: 'つくし',                 pic: 'svg:tsukushi' },
          { name: 'すみれ',                 pic: 'svg:sumire' },
          { name: 'れんげ',                 pic: 'svg:renge' },
          { name: 'クローバー',             pic: 'svg:clover' },
          { name: 'ふじ',                   pic: 'svg:fuji' },
          { name: 'つつじ',                 pic: 'svg:tsutsuji' },
          { name: 'パンジー',               pic: 'svg:pansy' },
          { name: 'スイートピー',           pic: 'svg:sweetpea' }
        ],
        mushi: [
          { name: 'もんしろちょう',         pic: 'svg:monshiro' },
          { name: 'あげはちょう',           pic: 'svg:ageha' },
          { name: 'しじみちょう',           pic: 'svg:shijimi' },
          { name: 'てんとう[虫:むし]',       pic: 'svg:tentomushi' },
          { name: 'みつばち',               pic: 'svg:mitsubachi' },
          { name: 'くまばち',               pic: 'svg:kumabachi' },
          { name: 'あり',                   pic: 'svg:ari', ki: false },
          { name: 'だんご[虫:むし]',         pic: 'svg:dangomushi', ki: false },
          { name: 'あお[虫:むし]',           pic: 'svg:aomushi' },
          { name: 'け[虫:むし]',             pic: 'svg:kemushi', ki: false },
          { name: 'おたまじゃくし',         pic: 'svg:otama' },
          { name: 'かえる',                 pic: 'svg:kaeru', ki: false }
        ],
        gyoji: [
          { name: 'ひな[祭:まつ]り', pic: 'svg:hinamatsuri', month: 3, mono: [
            { name: 'ひな[人形:にん.ぎょう]', pic: 'svg:hinaningyo', ask: 'に かざる' },
            { name: 'ひしもち',               pic: 'svg:hishimochi', ask: 'に かざる' },
            { name: 'ひなあられ',             pic: 'svg:hinaarare', ask: 'に [食:た]べる' }
          ] },
          { name: '[卒業式:そつ.ぎょう.しき]', pic: 'svg:sotsugyo', month: 3, mono: [
            { name: '[卒業証書:そつ.ぎょう.しょう.しょ]', pic: 'svg:shosho', ask: 'で もらう' }
          ] },
          { name: '[春分:しゅん.ぶん]の[日:ひ]', pic: 'svg:shunbun', month: 3, mono: [
            { name: 'ぼたもち',               pic: 'svg:botamochi', ask: 'に [食:た]べる' }
          ] },
          { name: '[入学式:にゅう.がく.しき]', pic: 'svg:nyugaku', month: 4 },
          { name: 'お[花見:はな.み]', pic: 'svg:ohanami', month: 4, mono: [
            { name: '[花見:はな.み]だんご',     pic: 'svg:hanamidango', ask: 'で [食:た]べる' }
          ] },
          { name: '[身体測定:しん.たい.そく.てい]', pic: 'svg:shintai' },
          { name: '[交通安全教室:こう.つう.あん.ぜん.きょう.しつ]', pic: 'svg:kotsu' },
          { name: '[遠足:えん.そく]', pic: 'svg:ensoku', mono: [
            { name: 'おべんとう',             pic: 'svg:obento', ask: 'に もって いく' },
            { name: 'すいとう',               pic: 'svg:suito', ask: 'に もって いく' }
          ] },
          { name: 'みどりの[日:ひ]', pic: 'svg:midori', month: 5 },
          { name: 'こどもの[日:ひ]', pic: 'svg:kodomonohi', month: 5, mono: [
            { name: 'こいのぼり',             pic: 'svg:koinobori', ask: 'に かざる' },
            { name: 'かぶと',                 pic: 'svg:kabutoKazari', ask: 'に かざる' },
            { name: 'かしわもち',             pic: 'svg:kashiwamochi', ask: 'に [食:た]べる' }
          ] },
          { name: '[母:はは]の[日:ひ]', pic: 'svg:hahanohi', month: 5, mono: [
            { name: 'カーネーション',         pic: 'svg:carnation', ask: 'に おくる' }
          ] },
          { name: '[田植:た.う]え', pic: 'svg:taue', mono: [
            { name: 'なえ',                   pic: 'svg:nae', ask: 'で [植:う]える' }
          ] }
        ],
        tabe: [
          { name: 'いちご',                 pic: 'svg:ichigo' },
          { name: 'たけのこ',               pic: 'svg:takenoko' },
          { name: '[桜:さくら][餅:もち]',    pic: 'svg:sakuramochi' },
          { name: '[春:はる]キャベツ',       pic: 'svg:kyabetsu' },
          { name: 'そら[豆:まめ]',           pic: 'svg:soramame' },
          { name: 'アスパラガス',           pic: 'svg:asparagus' },
          { name: 'グリーンピース',         pic: 'svg:greenpeas' },
          { name: '[新:しん]たまねぎ',       pic: 'svg:tamanegi' },
          { name: 'あさり',                 pic: 'svg:asari' },
          { name: 'かつお',                 pic: 'svg:katsuo' },
          { name: '[草:くさ]もち',           pic: 'svg:kusamochi' },
          { name: 'ふきのとう',             pic: 'svg:fukinoto' }
        ],
        // 歌は 著作権の 切れた 昔の 唱歌・わらべうたの 題名だけ（歌詞と メロディは 入れない）
        uta: [
          { name: '「[春:はる]の[小川:お.がわ]」',  pic: 'svg:ogawa' },
          { name: '「ちょうちょう」',               pic: 'svg:chochoUta' },
          { name: '「[春:はる]が[来:き]た」',       pic: 'svg:harugakita' },
          { name: '「おぼろ[月夜:づき.よ]」',       pic: 'svg:oborozukiyo' },
          { name: '「どこかで[春:はる]が」',        pic: 'svg:dokokade' },
          { name: '「[花:はな]」',                  pic: 'svg:hanaUta' },
          { name: '「こいのぼり」',                 pic: 'svg:koinoboriUta' },
          { name: '「[茶:ちゃ]つみ」',              pic: 'svg:chatsumi' },
          { name: '「[早春賦:そう.しゅん.ふ]」',     pic: 'svg:soshunka' },
          { name: '「[背:せい]くらべ」',            pic: 'svg:sekurabe' },
          { name: '「さくら さくら」',              pic: 'svg:sakurasakura' },
          { name: '「[春:はる]よ [来:こ]い」',       pic: 'svg:haruyokoi' }
        ],
        tenki: [
          { name: '[春一番:はる.いち.ばん]',  pic: 'svg:haruichiban' },
          { name: 'ぽかぽか',               pic: 'svg:pokapoka' },
          { name: 'マスク',                 pic: 'svg:mask', ki: false },
          { name: 'カーディガン',           pic: 'svg:cardigan', ki: false },
          { name: 'ジャンパー',             pic: 'svg:jumper', ki: false },
          { name: '[長:なが]そで',           pic: 'svg:nagasode', ki: false },
          { name: 'ぼうし',                 pic: 'svg:boushi', ki: false },
          { name: 'かさ',                   pic: 'svg:kasa', ki: false },
          { name: '[長:なが]ぐつ',           pic: 'svg:nagagutsu', ki: false },
          { name: 'レインコート',           pic: 'svg:raincoat', ki: false },
          { name: 'にじ',                   pic: 'svg:niji', ki: false },
          { name: 'くもり',                 pic: 'svg:kumori', ki: false }
        ],
        asobi: [
          { name: 'わたげ とばし',          pic: 'svg:watage' },
          { name: '[花:はな]かんむり',       pic: 'svg:hanakanmuri' },
          { name: 'しおひがり',             pic: 'svg:shiohigari' },
          { name: 'いちごがり',             pic: 'svg:ichigogari' },
          { name: 'たけのこほり',           pic: 'svg:takenokohori' },
          { name: 'つくしとり',             pic: 'svg:tsukushitori' },
          { name: 'ピクニック',             pic: 'svg:picnic', ki: false },
          { name: 'おたまじゃくし すくい',  pic: 'svg:otamasukui' },
          { name: 'しゃぼん[玉:だま]',       pic: 'svg:shabondama', ki: false },
          { name: 'かざぐるま',             pic: 'svg:kazaguruma', ki: false },
          { name: 'ランドセル',             pic: 'svg:randoseru', ki: false },
          { name: 'ぶらんこ',               pic: 'svg:buranko', ki: false }
        ]
      }
    },
    {
      id: 'natsu', name: '[夏:なつ]', icon: 'svg:himawari', color: '#f3cf63',
      genres: {
        hana: [
          { name: 'ひまわり',               pic: 'svg:himawari' },
          { name: '[朝顔:あさ.がお]',        pic: 'svg:asagao' },
          { name: 'ハイビスカス',           pic: 'svg:hibiscus' },
          { name: 'あじさい',               pic: 'svg:ajisai' },
          { name: 'ゆり',                   pic: 'svg:yuri' },
          { name: 'はす',                   pic: 'svg:hasu' },
          { name: 'ほおずき',               pic: 'svg:hozuki' },
          { name: 'ラベンダー',             pic: 'svg:lavender' },
          { name: 'マリーゴールド',         pic: 'svg:marigold', ki: false },
          { name: 'つゆくさ',               pic: 'svg:tsuyukusa' },
          { name: 'サルビア',               pic: 'svg:salvia', ki: false },
          { name: 'くちなし',               pic: 'svg:kuchinashi' }
        ],
        mushi: [
          { name: 'せみ',                   pic: 'svg:semi' },
          { name: 'かぶと[虫:むし]',         pic: 'svg:kabutomushi' },
          { name: 'くわがた',               pic: 'svg:kuwagata' },
          { name: 'ほたる',                 pic: 'svg:hotaru' },
          { name: 'か',                     pic: 'svg:ka' },
          { name: 'あめんぼ',               pic: 'svg:amenbo', ki: false },
          { name: 'しおからとんぼ',         pic: 'svg:shiokara' },
          { name: 'せみの ぬけがら',        pic: 'svg:nukegara' },
          { name: 'たまむし',               pic: 'svg:tamamushi' },
          { name: 'かなぶん',               pic: 'svg:kanabun' },
          { name: 'げんごろう',             pic: 'svg:gengoro', ki: false },
          { name: 'ざりがに',               pic: 'svg:zarigani', ki: false }
        ],
        gyoji: [
          { name: '[衣替:ころも.が]え', pic: 'svg:koromogae', month: 6 },
          { name: '[父:ちち]の[日:ひ]', pic: 'svg:chichinohi', month: 6, mono: [
            { name: 'ネクタイ',               pic: 'svg:necktie', ask: 'に おくる' }
          ] },
          { name: 'プール[開:びら]き', pic: 'svg:poolbiraki' },
          { name: '[七夕:たなばた]', pic: 'svg:tanabata', month: 7, mono: [
            { name: 'たんざく',               pic: 'svg:tanzaku', ask: 'に ねがいを かく' }
          ] },
          { name: '[海:うみ]の[日:ひ]', pic: 'svg:uminohi', month: 7 },
          { name: '[終業式:しゅう.ぎょう.しき]', pic: 'svg:shugyoshiki' },
          { name: '[土用:ど.よう]の うしの [日:ひ]', pic: 'svg:doyou', month: 7, mono: [
            { name: 'うなぎ',                 pic: 'svg:unagi', ask: 'に [食:た]べる' }
          ] },
          { name: '[夏:なつ][祭:まつ]り', pic: 'svg:natsumatsuri', mono: [
            { name: 'わたあめ',               pic: 'svg:wataame', ask: 'で [食:た]べる' }
          ] },
          { name: '[花火大会:はな.び.たい.かい]', pic: 'svg:hanabitaikai' },
          { name: '[海水浴:かい.すい.よく]', pic: 'svg:kaisuiyoku', mono: [
            { name: 'うきわ',                 pic: 'svg:ukiwa', ask: 'で つかう' }
          ] },
          { name: 'ラジオ[体操:たい.そう]', pic: 'svg:radio', mono: [
            { name: 'ラジオ[体操:たい.そう]カード', pic: 'svg:radioCard', ask: 'に もって いく' }
          ] },
          { name: 'お[盆:ぼん]', pic: 'svg:obon', month: 8, mono: [
            { name: 'きゅうりの うま',        pic: 'svg:kyuriUma', ask: 'に かざる' }
          ] }
        ],
        tabe: [
          { name: 'すいか',                 pic: 'svg:suika' },
          { name: 'とうもろこし',           pic: 'svg:tomorokoshi' },
          { name: 'かき[氷:ごおり]',         pic: 'svg:kakigori' },
          { name: 'トマト',                 pic: 'svg:tomato' },
          { name: 'きゅうり',               pic: 'svg:kyuri' },
          { name: 'なす',                   pic: 'svg:nasu' },
          { name: 'えだまめ',               pic: 'svg:edamame' },
          { name: 'ピーマン',               pic: 'svg:piman' },
          { name: 'もも',                   pic: 'svg:momo' },
          { name: 'メロン',                 pic: 'svg:melon' },
          { name: 'そうめん',               pic: 'svg:somen' },
          { name: 'ゴーヤ',                 pic: 'svg:goya' }
        ],
        // 歌は 著作権の 切れた 昔の 唱歌・わらべうたの 題名だけ（歌詞と メロディは 入れない）
        uta: [
          { name: '「かたつむり」',                    pic: 'svg:katatsumuriUta', ki: false },
          { name: '「ほたるこい」',                    pic: 'svg:hotarukoi' },
          { name: '「[夏:なつ]は[来:き]ぬ」',          pic: 'svg:natsuwakinu' },
          { name: '「[海:うみ]」',                     pic: 'svg:umiUta' },
          { name: '「[我:われ]は[海:うみ]の[子:こ]」',  pic: 'svg:wareha' },
          { name: '「[金魚:きん.ぎょ]の[昼寝:ひる.ね]」', pic: 'svg:kingyo' },
          { name: '「あめふり」',                      pic: 'svg:amefuri', ki: false },
          { name: '「[雨:あめ]」',                     pic: 'svg:ameUta', ki: false },
          { name: '「[浜辺:はま.べ]の[歌:うた]」',      pic: 'svg:hamabe' },
          { name: '「[浜千鳥:はま.ち.どり]」',          pic: 'svg:hamachidori', ki: false },
          { name: '「かもめの[水兵:すい.へい]さん」',   pic: 'svg:kamome' },
          { name: '「[雨降:あめ.ふ]りお[月:つき]さん」', pic: 'svg:amefuriotsuki', ki: false }
        ],
        tenki: [
          { name: 'むぎわらぼうし',         pic: 'svg:mugiwara' },
          { name: 'うちわ',                 pic: 'svg:uchiwa' },
          { name: 'せんぷうき',             pic: 'svg:senpuki' },
          { name: 'ひがさ',                 pic: 'svg:higasa' },
          { name: 'ビーチサンダル',         pic: 'svg:sandal' },
          { name: '[水着:みず.ぎ]',          pic: 'svg:mizugi' },
          { name: '[半:はん]そで',           pic: 'svg:hansode' },
          { name: 'ゆかた',                 pic: 'svg:yukata' },
          { name: 'てるてるぼうず',         pic: 'svg:teruteru', ki: false },
          { name: 'かみなり',               pic: 'svg:kaminari', ki: false },
          { name: '[入道雲:にゅう.どう.ぐも]', pic: 'svg:nyudogumo' },
          { name: 'エアコン',               pic: 'svg:aircon', ki: false }
        ],
        asobi: [
          { name: 'すいかわり',             pic: 'svg:suikawari' },
          { name: '[手:て]もち[花火:はな.び]', pic: 'svg:hanabi' },
          { name: '[虫:むし]とり',           pic: 'svg:mushitori' },
          { name: 'プール',                 pic: 'svg:poolAsobi' },
          { name: '[砂:すな]あそび',         pic: 'svg:sunaasobi', ki: false },
          { name: '[金魚:きん.ぎょ]すくい',   pic: 'svg:kingyosukui' },
          { name: '[水:みず]でっぽう',       pic: 'svg:mizudeppo' },
          { name: 'キャンプ',               pic: 'svg:camp', ki: false },
          { name: '[流:なが]しそうめん',     pic: 'svg:nagashisomen' },
          { name: 'ふうりん',               pic: 'svg:furin' },
          { name: 'かとりせんこう',         pic: 'svg:katori' },
          { name: 'すだれ',                 pic: 'svg:sudare' }
        ]
      }
    },
    {
      id: 'aki', name: '[秋:あき]', icon: 'svg:momijiHa', color: '#e3a06a',
      genres: {
        hana: [
          { name: 'コスモス',               pic: 'svg:cosmos' },
          { name: '[菊:きく]',               pic: 'svg:kiku' },
          { name: 'ひがんばな',             pic: 'svg:higanbana' },
          { name: 'きんもくせい',           pic: 'svg:kinmokusei' },
          { name: 'すすき',                 pic: 'svg:susuki' },
          { name: 'もみじの [葉:は]',         pic: 'svg:momijiHa' },
          { name: 'いちょう',               pic: 'svg:icho' },
          { name: 'どんぐり',               pic: 'svg:donguri' },
          { name: 'りんどう',               pic: 'svg:rindo' },
          { name: 'ききょう',               pic: 'svg:kikyo' },
          { name: 'けいとう',               pic: 'svg:keito' },
          { name: 'はぎ',                   pic: 'svg:hagi' }
        ],
        mushi: [
          { name: 'すず[虫:むし]',           pic: 'svg:suzumushi' },
          { name: 'こおろぎ',               pic: 'svg:korogi' },
          { name: 'まつ[虫:むし]',           pic: 'svg:matsumushi' },
          { name: 'あきあかね',             pic: 'svg:akatonbo' },
          { name: 'ぎんやんま',             pic: 'svg:ginyanma', ki: false },
          { name: 'とのさまばった',         pic: 'svg:tonosama' },
          { name: 'しょうりょうばった',     pic: 'svg:shoryo' },
          { name: 'いなご',                 pic: 'svg:inago' },
          { name: 'かまきり',               pic: 'svg:kamakiri' },
          { name: 'みの[虫:むし]',           pic: 'svg:minomushi' },
          { name: 'かめ[虫:むし]',           pic: 'svg:kamemushi', ki: false },
          { name: 'くも',                   pic: 'svg:kumo', ki: false }
        ],
        gyoji: [
          { name: '[敬老:けい.ろう]の[日:ひ]', pic: 'svg:keiro', month: 9, mono: [
            { name: 'かたたたき けん',        pic: 'svg:katatataki', ask: 'に おくる' }
          ] },
          { name: 'お[月見:つき.み]', pic: 'svg:otsukimi', mono: [
            { name: '[月見:つき.み]だんご',     pic: 'svg:tsukimidango', ask: 'に そなえる' }
          ] },
          { name: '[秋分:しゅう.ぶん]の[日:ひ]', pic: 'svg:shubun', month: 9, mono: [
            { name: 'おはぎ',                 pic: 'svg:ohagi', ask: 'に [食:た]べる' }
          ] },
          { name: '[運動会:うん.どう.かい]', pic: 'svg:undokai', mono: [
            { name: 'バトン',                 pic: 'svg:baton', ask: 'で つかう' }
          ] },
          { name: '[稲:いね]かり', pic: 'svg:inekari', mono: [
            { name: 'かま',                   pic: 'svg:kama', ask: 'で つかう' }
          ] },
          { name: '[秋:あき][祭:まつ]り', pic: 'svg:akimatsuri', mono: [
            { name: 'おみこし',               pic: 'svg:mikoshi', ask: 'で かつぐ' }
          ] },
          { name: 'スポーツの[日:ひ]', pic: 'svg:sportsnohi', month: 10 },
          { name: 'ハロウィン', pic: 'svg:halloween', month: 10, mono: [
            { name: 'かぼちゃの ランタン',    pic: 'svg:jackolantern', ask: 'に かざる' }
          ] },
          { name: '[学習発表会:がく.しゅう.はっ.ぴょう.かい]', pic: 'svg:happyokai' },
          { name: '[七五三:しち.ご.さん]', pic: 'svg:shichigosan', month: 11, mono: [
            { name: '[千歳:ちとせ]あめ',       pic: 'svg:chitoseame', ask: 'で もらう' }
          ] },
          { name: '[文化:ぶん.か]の[日:ひ]', pic: 'svg:bunkanohi', month: 11 },
          { name: '[勤労感謝:きん.ろう.かん.しゃ]の[日:ひ]', pic: 'svg:kinrou', month: 11 }
        ],
        tabe: [
          { name: 'くり',                   pic: 'svg:kuri' },
          { name: 'さつまいも',             pic: 'svg:satsumaimo' },
          { name: 'かき',                   pic: 'svg:kaki' },
          { name: 'ぶどう',                 pic: 'svg:budo' },
          { name: 'なし',                   pic: 'svg:nashi' },
          { name: 'りんご',                 pic: 'svg:ringo' },
          { name: 'さんま',                 pic: 'svg:sanma' },
          { name: 'まつたけ',               pic: 'svg:matsutake' },
          { name: '[新米:しん.まい]',         pic: 'svg:shinmai' },
          { name: 'かぼちゃ',               pic: 'svg:kabocha' },
          { name: 'さけ',                   pic: 'svg:sake' },
          { name: 'ぎんなん',               pic: 'svg:ginnan' }
        ],
        // 歌は 著作権の 切れた 昔の 唱歌・わらべうたの 題名だけ（歌詞と メロディは 入れない）
        uta: [
          { name: '「[紅葉:もみじ]」',                   pic: 'svg:momiji' },
          { name: '「[虫:むし]の[声:こえ]」',            pic: 'svg:mushinokoe' },
          { name: '「[赤:あか]とんぼ」',                 pic: 'svg:akatonboUta' },
          { name: '「[村祭:むら.まつり]」',              pic: 'svg:muramatsuri' },
          { name: '「[月:つき]」',                       pic: 'svg:tsuki', ki: false },
          { name: '「[旅愁:りょ.しゅう]」',              pic: 'svg:ryoshu' },
          { name: '「[故郷:こ.きょう]の[空:そら]」',      pic: 'svg:furusato' },
          { name: '「[案山子:かかし]」',               pic: 'svg:kakashi' },
          { name: '「うさぎ」',                          pic: 'svg:usagi' },
          { name: '「どんぐりころころ」',                pic: 'svg:donguriUta' },
          { name: '「[庭:にわ]の[千草:ち.ぐさ]」',        pic: 'svg:niwanochigusa' },
          { name: '「[証城寺:しょう.じょう.じ]の たぬきばやし」', pic: 'svg:tanukiUta', ki: false }
        ],
        tenki: [
          { name: '[台風:たい.ふう]',         pic: 'svg:taifu' },
          { name: '[秋:あき]ばれ',           pic: 'svg:akibare' },
          { name: 'いわし[雲:ぐも]',         pic: 'svg:iwashigumo' },
          { name: '[夕:ゆう]やけ',           pic: 'svg:yuyake', ki: false },
          { name: 'きり',                   pic: 'svg:kiri', ki: false },
          { name: 'トレーナー',             pic: 'svg:trainer', ki: false },
          { name: 'パーカー',               pic: 'svg:parka', ki: false },
          { name: 'ベスト',                 pic: 'svg:vest', ki: false },
          { name: '[長:なが]ズボン',         pic: 'svg:nagazubon', ki: false },
          { name: 'マフラー',               pic: 'svg:scarf', ki: false },
          { name: 'ブーツ',                 pic: 'svg:boots', ki: false },
          { name: 'ひざかけ',               pic: 'svg:hizakake', ki: false }
        ],
        asobi: [
          { name: 'いもほり',               pic: 'svg:imohori' },
          { name: 'くりひろい',             pic: 'svg:kurihiroi' },
          { name: 'どんぐりひろい',         pic: 'svg:donguriHiroi' },
          { name: 'もみじがり',             pic: 'svg:momijigari' },
          { name: 'ぶどうがり',             pic: 'svg:budogari' },
          { name: 'きのこがり',             pic: 'svg:kinokogari' },
          { name: 'おちばはき',             pic: 'svg:ochibahaki' },
          { name: 'やきいも',               pic: 'svg:yakiimo', ki: false },
          { name: 'ほしがき',               pic: 'svg:hoshigaki' },
          { name: 'とんぼとり',             pic: 'svg:tonbotori' },
          { name: '[読書:どく.しょ]',         pic: 'svg:dokusho', ki: false },
          { name: 'まつぼっくり',           pic: 'svg:matsubokkuri', ki: false }
        ]
      }
    },
    {
      id: 'fuyu', name: '[冬:ふゆ]', icon: 'svg:yukidaruma', color: '#a9c6dc',
      genres: {
        hana: [
          { name: 'すいせん',               pic: 'svg:suisen' },
          { name: 'つばき',                 pic: 'svg:tsubaki' },
          { name: 'さざんか',               pic: 'svg:sazanka' },
          { name: 'ポインセチア',           pic: 'svg:poinsettia' },
          { name: 'シクラメン',             pic: 'svg:cyclamen' },
          { name: '[福寿草:ふく.じゅ.そう]', pic: 'svg:fukujuso' },
          { name: 'うめ',                   pic: 'svg:ume' },
          { name: 'なんてん',               pic: 'svg:nanten' },
          { name: 'ろうばい',               pic: 'svg:roubai' },
          { name: 'はぼたん',               pic: 'svg:habotan' },
          { name: 'クリスマスローズ',       pic: 'svg:christmasrose' },
          { name: 'ひいらぎ',               pic: 'svg:hiiragi' }
        ],
        // 冬は 虫の「冬ごし」
        mushi: [
          { name: 'ゆき[虫:むし]',                     pic: 'svg:yukimushi' },
          { name: 'かまきりの [卵:たまご]',             pic: 'svg:kamakiriTamago' },
          { name: 'ちょうの さなぎ',                   pic: 'svg:sanagi' },
          { name: 'かぶと[虫:むし]の [幼虫:よう.ちゅう]', pic: 'svg:youchu' },
          { name: 'てんとう[虫:むし]の [冬:ふゆ]ごし',   pic: 'svg:tentoFuyugoshi' },
          { name: 'ふゆしゃく',                       pic: 'svg:fuyushaku' },
          { name: 'みつばちの [冬:ふゆ]ごし',           pic: 'svg:mitsubachiFuyu' },
          { name: 'ありの [冬:ふゆ]ごし',               pic: 'svg:ariFuyu' },
          { name: 'せみの [幼虫:よう.ちゅう]',           pic: 'svg:semiYouchu', ki: false },
          { name: 'かえるの [冬:とう]みん',             pic: 'svg:kaeruFuyumin' },
          { name: 'やご',                             pic: 'svg:yago', ki: false },
          { name: 'くわがたの [冬:ふゆ]ごし',           pic: 'svg:kuwagataFuyu' }
        ],
        gyoji: [
          { name: '[冬至:とう.じ]', pic: 'svg:touji', month: 12, mono: [
            { name: 'ゆず',                   pic: 'svg:yuzu', ask: 'の おふろに いれる' }
          ] },
          { name: 'クリスマス', pic: 'svg:christmas', month: 12, mono: [
            { name: 'クリスマスツリー',       pic: 'svg:xmasTree', ask: 'に かざる' }
          ] },
          { name: 'もちつき', pic: 'svg:mochitsuki', mono: [
            { name: 'うすと きね',            pic: 'svg:usukine', ask: 'で つかう' }
          ] },
          { name: '[大:おお]みそか', pic: 'svg:omisoka', month: 12, mono: [
            { name: 'としこしそば',           pic: 'svg:toshikoshisoba', ask: 'に [食:た]べる' }
          ] },
          { name: 'お[正月:しょう.がつ]', pic: 'svg:oshogatsu', month: 1, mono: [
            { name: 'かどまつ',               pic: 'svg:kadomatsu', ask: 'に かざる' },
            { name: 'おせち',                 pic: 'svg:osechi', ask: 'に [食:た]べる' },
            { name: 'お[年玉:とし.だま]',       pic: 'svg:otoshidama', ask: 'に もらう' }
          ] },
          { name: '[書:か]き[初:ぞ]め', pic: 'svg:kakizome', month: 1, mono: [
            { name: 'ふで',                   pic: 'svg:fude', ask: 'で つかう' }
          ] },
          { name: '[七草:なな.くさ]', pic: 'svg:nanakusa', month: 1, mono: [
            { name: '[七草:なな.くさ]がゆ',     pic: 'svg:nanakusagayu', ask: 'に [食:た]べる' }
          ] },
          { name: '[成人:せい.じん]の[日:ひ]', pic: 'svg:seijin', month: 1 },
          { name: '[鏡開:かがみ.びら]き', pic: 'svg:kagamibiraki', month: 1, mono: [
            { name: 'かがみもち',             pic: 'svg:kagamimochi', ask: 'で わる' }
          ] },
          { name: '[節分:せつ.ぶん]', pic: 'svg:setsubun', month: 2, mono: [
            { name: 'まめ',                   pic: 'svg:mame', ask: 'に まく' },
            { name: 'おにの おめん',          pic: 'svg:oniMen', ask: 'で つかう' },
            { name: 'えほうまき',             pic: 'svg:ehomaki', ask: 'に [食:た]べる' }
          ] },
          { name: '[建国記念:けん.こく.き.ねん]の[日:ひ]', pic: 'svg:kenkoku', month: 2 },
          { name: 'バレンタインデー', pic: 'svg:valentine', month: 2, mono: [
            { name: 'チョコレート',           pic: 'svg:choco', ask: 'に おくる' }
          ] }
        ],
        tabe: [
          { name: 'みかん',                 pic: 'svg:mikan' },
          { name: 'おもち',                 pic: 'svg:omochi' },
          { name: '[大根:だい.こん]',         pic: 'svg:daikon' },
          { name: '[白菜:はく.さい]',         pic: 'svg:hakusai' },
          { name: 'なべ',                   pic: 'svg:nabe' },
          { name: 'おでん',                 pic: 'svg:oden' },
          { name: 'ぶり',                   pic: 'svg:buri' },
          { name: 'かに',                   pic: 'svg:kani' },
          { name: 'ねぎ',                   pic: 'svg:negi' },
          { name: 'ほうれんそう',           pic: 'svg:horenso' },
          { name: 'おしるこ',               pic: 'svg:oshiruko' },
          { name: 'かぶ',                   pic: 'svg:kabu' }
        ],
        // 歌は 著作権の 切れた 昔の 唱歌・わらべうた・外国の 古い 歌の 題名だけ（歌詞と メロディは 入れない）
        uta: [
          { name: '「[雪:ゆき]」',                         pic: 'svg:yuki' },
          { name: '「[冬:ふゆ]の[夜:よる]」',              pic: 'svg:fuyunoyoru' },
          { name: '「[冬景色:ふゆ.げ.しき]」',              pic: 'svg:fuyugeshiki' },
          { name: '「ペチカ」',                            pic: 'svg:pechika' },
          { name: '「[一月一日:いち.がつ.いち.じつ]」',      pic: 'svg:ichigatsu' },
          { name: '「たこの[歌:うた]」',                   pic: 'svg:takonouta' },
          { name: '「[豆:まめ]まき」',                     pic: 'svg:mamemaki' },
          { name: '「かぞえうた」',                        pic: 'svg:kazoeuta' },
          { name: '「[七草:なな.くさ] なずな」',            pic: 'svg:nanakusaUta' },
          { name: '「ふじの[山:やま]」',                   pic: 'svg:fujinoyama', ki: false },
          { name: '「ジングルベル」',                      pic: 'svg:jinglebell' },
          { name: '「もろびと こぞりて」',                 pic: 'svg:morobito' }
        ],
        tenki: [
          { name: 'こなゆき',               pic: 'svg:konayuki' },
          { name: 'こがらし',               pic: 'svg:kogarashi' },
          { name: 'しもばしら',             pic: 'svg:shimobashira' },
          { name: 'つらら',                 pic: 'svg:tsurara' },
          { name: 'こおり',                 pic: 'svg:koori' },
          { name: '[白:しろ]い いき',         pic: 'svg:shiroiiki' },
          { name: 'てぶくろ',               pic: 'svg:tebukuro' },
          { name: 'ニットぼう',             pic: 'svg:nittobou' },
          { name: 'コート',                 pic: 'svg:coat', ki: false },
          { name: 'セーター',               pic: 'svg:sweater', ki: false },
          { name: 'みみあて',               pic: 'svg:mimiate' },
          { name: 'カイロ',                 pic: 'svg:kairo' }
        ],
        asobi: [
          { name: 'たこあげ',               pic: 'svg:takoage' },
          { name: 'はねつき',               pic: 'svg:hanetsuki' },
          { name: 'こま まわし',            pic: 'svg:koma' },
          { name: 'かるた',                 pic: 'svg:karuta' },
          { name: 'ふくわらい',             pic: 'svg:fukuwarai' },
          { name: 'すごろく',               pic: 'svg:sugoroku', ki: false },
          { name: '[雪:ゆき]だるま',         pic: 'svg:yukidaruma' },
          { name: '[雪:ゆき]がっせん',       pic: 'svg:yukigassen' },
          { name: 'そりあそび',             pic: 'svg:soriasobi' },
          { name: 'スケート',               pic: 'svg:skate' },
          { name: 'こたつ',                 pic: 'svg:kotatsu' },
          { name: '[大:おお]そうじ',         pic: 'svg:oosouji' }
        ]
      }
    }
  ];

  window.KisetsuData = { GENRES: GENRES, SEASONS: SEASONS };
})();
