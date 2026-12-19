#!/usr/bin/env python3
# かんじれんしゅう：タブごとの データ（kanji/data/g1.json 〜 g10.json）を作る スクリプト
#   g1〜g6：小学校の 1〜6年。g7〜g10：中学で 習う 常用漢字（7＝4きゅう・8＝3きゅう・9＝じゅん2きゅう・10＝2きゅう）
#
# つかいかた：
#   python3 tools/make-kanji-data.py <KanjiVG の kanji フォルダ> <joyokanjihyo.json>
#
# ・書き順：KanjiVG（https://github.com/KanjiVG/kanjivg ・ CC BY-SA 3.0 ・ © Ulrich Apel）の
#   kanji/XXXXX.svg（異体字ではない ふつうの ファイル）から、各画の線（path の d）と
#   書き順の番号の位置だけを取り出す。線の形と書き順は変えない。
# ・読み：常用漢字表（平成22年内閣告示第2号）の本表を JSON にした
#   https://github.com/mandel59/joyokanjihyo の joyokanjihyo.json から、音訓（読み）だけを取り出す。
#   告示は 著作権法 第13条 第2号 により 著作権の 対象に ならない。
#   訓読みの 送りがなは、表の 例（「上げる」など）から 見つけて「あ|げる」の ように「|」で 区切る。
# ・学年：小学校学習指導要領（平成29年告示）の「学年別漢字配当表」（2020年度から）。
#   中学の 漢字は、漢字検定の 級別漢字表（2020年度から）の 分け方（mimneko/kanji-data・CC0 から）。
#   どちらも kanji/list.js の KANJI_GRADES に ある。
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

def grades():
    s = open(os.path.join(ROOT, 'kanji', 'list.js'), encoding='utf-8').read()
    out = {}
    for g in range(1, 11):
        m = re.search(r"\b%d: '([^']+)'" % g, s)
        out[g] = m.group(1)
    return out

def strokes(kvg_dir, ch):
    code = '%05x' % ord(ch)
    svg = open(os.path.join(kvg_dir, code + '.svg'), encoding='utf-8').read()
    paths = re.findall(r'<path id="kvg:%s-s(\d+)"[^>]*?\sd="([^"]+)"' % code, svg)
    paths.sort(key=lambda p: int(p[0]))
    nums = re.findall(r'<text transform="matrix\(1 0 0 1 ([\d.]+) ([\d.]+)\)">(\d+)</text>', svg)
    nums.sort(key=lambda n: int(n[2]))
    assert [int(p[0]) for p in paths] == list(range(1, len(paths) + 1)), ch
    assert len(nums) == len(paths), ch
    return [p[1] for p in paths], [[float(n[0]), float(n[1])] for n in nums]

KANA = re.compile(r'[ぁ-ゖ]+')

def okuri(subject, reading, examples):
    # 例の 中で「漢字＋ひらがな」に なっている ところから 送りがなを さがす（「飛び交う」の「交う」も 見る）
    best = ''
    for ex in examples:
        i = ex.find(subject)
        if i < 0:
            continue
        m = KANA.match(ex, i + 1)
        if not m:
            continue
        run = m.group(0)
        for k in range(len(run), 0, -1):
            suf = run[:k]
            if len(suf) < len(reading) and reading.endswith(suf):
                if len(suf) > len(best):
                    best = suf
                break
    if not best:
        return reading
    return reading[:-len(best)] + '|' + best

def readings(joyo, ch):
    out = []
    for r in joyo:
        if r['subject'] != ch:
            continue
        y = r['reading']
        if re.fullmatch(r'[ァ-ヶー]+', y):
            out.append(y)
        else:
            out.append(okuri(ch, y, r['examples']))
    return out

def main():
    kvg_dir, joyo_path = sys.argv[1], sys.argv[2]
    joyo = json.load(open(joyo_path, encoding='utf-8'))
    total = 0
    for g, chars in grades().items():
        data = {}
        for ch in chars:
            s, n = strokes(kvg_dir, ch)
            y = readings(joyo, ch)
            assert y, ch
            data[ch] = {'s': s, 'n': n, 'y': y}
        total += len(data)
        doc = {
            'grade': g,
            'credit': 'Stroke data: KanjiVG (C) Ulrich Apel, CC BY-SA 3.0 https://kanjivg.tagaini.net/ '
                      '/ Readings: Joyo Kanji Hyo (Cabinet Notice No.2, 2010)',
            'kanji': data,
        }
        path = os.path.join(ROOT, 'kanji', 'data', 'g%d.json' % g)
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(doc, f, ensure_ascii=False, separators=(',', ':'))
            f.write('\n')
        print(path, len(data), os.path.getsize(path))
    print('total', total)

if __name__ == '__main__':
    main()
