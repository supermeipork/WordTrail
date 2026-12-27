"""Make the offline vocabulary bank, short quiz definitions and example credits."""

import csv, json, re, html
from pathlib import Path
from collections import Counter
from phonetics import ipa, cmudict

root = Path(__file__).resolve().parents[1]
data = root / "data"
cache = data / ".cache"
public = root / "public"
source = root / "src"
decks = ["cet4", "cet6", "ielts", "toefl"]
pos_map = {
    "n": "n.",
    "v": "v.",
    "vi": "v.",
    "vt": "v.",
    "a": "adj.",
    "adj": "adj.",
    "adv": "adv.",
    "conj": "conj.",
    "prep": "prep.",
    "pron": "pron.",
    "interj": "interj.",
    "num": "num.",
    "pl": "n.",
}
lessons = {}
intro = (data / "lessons.psv").read_text(encoding="utf8").splitlines()
topics = (data / "topics.psv").read_text(encoding="utf8").splitlines()
topics.extend((data / "confusables.psv").read_text(encoding="utf8").splitlines())
for n, fields in enumerate(csv.reader(intro + topics, delimiter="|")):
    if not fields:
        continue
    word, pos, cn, ex, zh, note, *add = fields
    assert re.search(r"\b" + word + r"\b", ex, re.I) and word not in lessons, word
    lessons[word] = (pos, cn, ex, zh, note, add[0].split() if add else [], n)
# Explicit senses for homographs. The matching spoken form is in the same row.
readings = {
    w: rest
    for w, *rest in csv.reader(
        (data / "readings.psv").read_text(encoding="utf8").splitlines(), delimiter="|"
    )
}
pairs = json.loads((cache / "pairs.json").read_text())


def digest(row):
    out = []
    for line in row["translation"].split("\\n"):
        if line.startswith("["):
            continue
        m = re.match(r"^(\w+)\.\s*(.+)", line)
        if not m or m[1] not in pos_map:
            continue
        pos = pos_map[m[1]]
        cn = re.sub(r"\[[^\]]*\]|【[^】]*】|[（(][^）)]*[）)]", "", m[2])
        cn = re.sub(r"\.{2,}", "……", cn).replace("的复数形式", "")
        gl = []
        for g in re.split(r"\s*[,，、；;。]\s*", cn):
            g = g.strip()
            if not re.fullmatch(r"[\u4e00-\u9fff……·]{1,16}", g):
                continue
            if g.startswith(
                ("……的", "指", "亦作", "等于", "见", "又称", "意为", "特指", "尤指", "常用", "一种……")
            ):
                continue
            if g not in gl:
                gl.append(g)
        if gl:
            out.append((pos, gl[:4]))
    return out


def short(glosses):
    primary = glosses[0]
    if len(glosses) > 1 and len(primary) + len(glosses[1]) <= 10 and "……" not in glosses[1]:
        return primary + "，" + glosses[1]
    return primary


def forms(row):
    labels = {
        "p": "past",
        "i": "ing",
        "3": "third",
        "s": "plural",
        "r": "comparative",
        "t": "superlative",
        "d": "participle",
        "0": "base",
    }
    out = {}
    for pair in row["exchange"].split("/"):
        k, _, v = pair.partition(":")
        v = v.split(",")[0]
        if k in labels and re.fullmatch("[a-z]{2,}", v) and v != row["word"] and v not in out.values():
            out[labels[k]] = v
    return out


def example(word, senses):
    item = pairs.get(word)
    if not item:
        return
    rank, eng, cn, *ids = item
    if re.search(
        r"\b(?:abortion|punishment|absurd|nuclear|bomb|blast|propaganda|terrorism|refugee|drinking|arrest|communis\w*|corruption|election|regime|dictator|cigarette|divorced|pregnant|israel|iran|palestin\w*|soviet|satan|tragedy|torture|depress\w*|slap|anxiety|alcohol|devil|evil|cocaine|punch|corps\w*|butt|coward|atrocit\w*|urine|china|chinese|korea|taiwan|pirate|assassin\w*|taliban|congress|marriage|thief|nationality|blame|pills|disease|fat|cancer|gang\w*|kick|dangerous|threat|communist|capitalism|offend|guilty|idiot|fool|stinks|ass|explode|pathetic|beating|violent|accident|robber\w*|disgust\w*)\b",
        eng,
        re.I,
    ):
        return
    if re.search(
        r"人种|人民|国家|贩|党|教徒|吸烟|抽烟|种族|阿富汗|丑|大便|尿|性行为|法院|有罪|军|殖民|恐吓|武器|残疾|堕胎|笨|肤色|裸体|日军|废物|死|病|酒|吸毒|草泥|帝国|嫉妒|无耻|下流|人类|婴儿|禽兽|恶心|打架|政权|华人|懦夫|谎言|狗屁|贪婪|残忍|非法|卖淫|谴责|鬼|侵略|不可原谅|性欲|无赖|暗杀",
        cn,
    ):
        return
    cn = cn.replace(",", "，").replace("甚么", "什么").replace("， ", "，")
    for idx, (_, gl) in enumerate(senses):
        for phrase in gl:
            key = re.sub("^(使|把|成为)?|[的地]$", "", phrase).replace("……", "")
            if len(key) >= 2 and key in cn or (len(phrase) == 1 and phrase in cn):
                return (idx, phrase, eng, cn, ids)


def create():
    bank, credit = {}, {}
    freq = {}
    raw = {}
    with (cache / "ecdict.csv").open(encoding="utf8") as f:
        for row in csv.DictReader(f):
            w = row["word"]
            tags = set(row["tag"].split()) & set(decks)
            if not re.fullmatch("[a-z]{2,}", w) or not (tags or w in lessons):
                continue
            raw[w] = row
    for w in lessons:
        if w not in raw:
            raw[w] = dict(word=w, tag="", translation="", exchange="", phonetic="", frq="0", bnc="0")
    for w, row in raw.items():
        tags = set(row["tag"].split()) & set(decks)
        if w in {
            "fuck",
            "bitch",
            "nigger",
            "nigga",
            "shit",
            "asshole",
            "whore",
            "negro",
            "rape",
            "semen",
            "porn",
            "pornography",
            "penis",
            "genital",
            "vagina",
            "slut",
            "suicide",
            "suicidal",
            "erection",
            "prostitute",
            "prostitution",
            "cunt",
            "obscene",
            "retarded",
            "sexism",
            "handicapped",
            "aborigine",
            "retard",
            "cock",
            "ass",
            "climax",
            "negroid",
            "breast",
            "womb",
            "genocide",
            "sexual",
            "sex",
            "homosexual",
            "handicap",
            "bastard",
            "virgin",
            "abort",
            "abortion",
        }:
            continue
        ph = ipa(w, row["phonetic"])
        if not ph:
            continue
        senses = digest(row)
        # Frequency helps place widely useful words ahead of rarer vocabulary.
        f = int(row["frq"] or 0) or int(row["bnc"] or 0) or 50000
        freq[w] = f
        sample = example(w, senses)
        note = ex = zh = ""
        if w in lessons:
            pos, cn, ex, zh, note, extras, n = lessons[w]
            tags.update(extras)
            assert tags, w
        else:
            if not senses or not tags:
                continue
            if sample:
                idx, phrase, ex, zh, ids = sample
                credit[w] = ids
                p, g = senses.pop(idx)
                senses.insert(0, (p, [phrase] + [x for x in g if x != phrase]))
            pos = senses[0][0]
            cn = short(senses[0][1])
        if len(cn) > 12:
            continue
        more = []
        if w in {
            "mud",
            "basement",
            "flood",
            "curtain",
            "prince",
            "tank",
            "vegetable",
            "vinegar",
            "wrist",
            "queue",
            "student",
            "clothes",
            "ship",
            "tooth",
            "drink",
            "random",
            "silk",
            "feet",
        }:
            cn = cn.split("，")[0]
        fixes = {
            "emission": "排放，排放物",
            "coast": "海岸，海滨",
            "tide": "潮汐，潮流",
            "random": "随机的，任意的",
            "mine": "矿山，矿井",
            "reassure": "使安心，安慰",
            "antiseptic": "防腐的，消毒的",
            "appeal": "呼吁，吸引力",
            "crash": "碰撞，坠毁",
            "request": "请求，要求",
            "synthetic": "合成的，人造的",
            "eager": "渴望的，热切的",
            "requirement": "要求，必要条件",
            "invariably": "总是，始终",
            "systematic": "系统的，有条理的",
            "tension": "紧张，张力",
            "exposure": "暴露，接触",
            "critic": "评论家，批评者",
            "comprehensive": "全面的，综合的",
            "critical": "关键的，批判性的",
            "prejudice": "偏见，成见",
            "constitute": "构成，组成",
            "exception": "例外",
            "neutral": "中立的，中性的",
            "calorie": "卡路里",
            "privilege": "特权，特殊待遇",
            "mitigate": "减轻，缓和",
            "notify": "通知，告知",
            "hazard": "危险，隐患",
            "rational": "理性的，合理的",
            "apartment": "公寓，套房",
            "intention": "意图，目的",
            "mutual": "相互的，彼此的",
            "derive": "获得，源自",
            "equipment": "设备，器材",
            "undoubtedly": "无疑，毫无疑问",
            "responsibility": "责任，职责",
        }
        if w in fixes and w not in lessons:
            cn = fixes[w]
        if w == "random":
            pos = "adj."
        if w == "mine":
            pos = "n."
        for p, g in senses:
            if p == pos and w in lessons:
                continue
            unique = [s for s in g if s not in cn and not s.endswith("……") and s != "……"]
            if unique and not any(p == old[0] for old in more):
                more.append([p, "，".join(unique[:2])])
        if not cn or not re.search("[\u4e00-\u9fff]", cn):
            continue
        if w in readings:
            ph, pos, cn, spoken, *other = readings[w]
            assert len(other) % 2 == 0 and len(other) <= 4, w
            more = [other[i : i + 2] for i in range(0, len(other), 2)]
        # Compact positional wire format decoded once in src/bank.ts.
        bank[w] = [
            w,
            ph,
            pos,
            cn,
            sum(1 << i for i, tag in enumerate(decks) if tag in tags),
            ex,
            zh,
            note,
            more[:2],
            forms(row),
        ]
        if w in lessons and lessons[w][-1] >= len(intro):
            bank[w].append(extras[0])
    assert set(readings).issubset(bank), set(readings).difference(bank)
    assert set(lessons).issubset(bank), set(lessons).difference(bank)

    def order(w):
        if w in lessons:
            return (0, lessons[w][-1])
        return (1 if bank[w][5] else 2, abs(freq[w] - 3600), w)

    rows = [bank[w] for w in sorted(bank, key=order)]
    (data / "words.json").write_text(
        json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf8"
    )
    (cache / "words.txt").write_text("\n".join(bank))
    print(
        len(rows),
        "entries,",
        sum(bool(r[5]) for r in rows),
        "examples,",
        len(lessons),
        "original examples",
    )
    for i, name in enumerate(decks):
        deck = [r for r in rows if r[4] & (1 << i)]
        print(name, len(deck), sum(bool(r[5]) for r in deck), "examples")
    print(Counter(r[2] for r in rows))
    esc = html.escape
    with (public / "sentences.html").open("w", encoding="utf8") as f:
        f.write("""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>WordTrail · 例句来源</title><link rel="stylesheet" href="/credits.css"><main>
        <a href="/">← WordTrail</a><h1>例句来源 · Example credits</h1>
        <p>以下例句来自 <a href="https://tatoeba.org/">Tatoeba</a> 贡献者，以 <a href="https://creativecommons.org/licenses/by/2.0/fr/">CC BY 2.0 FR</a> 授权。部分中文已转为简体并调整标点，填空题中隐藏了练习词。点击作者可查看原句。</p>
        <p>Sentence pairs from Tatoeba. Chinese text was normalized to simplified characters and punctuation. The target word is hidden for cloze practice. Each link leads to the contributor’s sentence.</p><dl>""")
        for w, ids in sorted(credit.items()):
            if w not in bank:
                continue

            def link(i, u):
                return (
                    f'<a href="https://tatoeba.org/en/sentences/show/{int(i)}">{esc(u)} · #{int(i)}</a>'
                )

            f.write(f'<div id="{w}"><dt>{w}</dt><dd>{link(*ids[:2])} / {link(*ids[2:])}</dd></div>\n')
        f.write("</dl></main></html>")
    (public / "data-licenses.txt").write_text(
        "ECDICT · https://github.com/skywind3000/ECDICT\nSelected exam tags, Chinese definitions and word forms, shortened and edited.\n\n"
        + (cache / "ECDICTLICENSE").read_text()
        + "\n\nCMUdict · http://www.speech.cs.cmu.edu/cgi-bin/cmudict\nPronunciation records converted to IPA for learners.\n\n"
        + cmudict.license_string()
        + "\n\nSelected translations from Tatoeba · https://tatoeba.org/\nCC BY 2.0 FR · https://creativecommons.org/licenses/by/2.0/fr/\nIndividual credits and modifications are in /sentences.html\n\nSynthetic English word readings · Kokoro-82M · https://huggingface.co/hexgrad/Kokoro-82M\n"
    )


if __name__ == "__main__":
    create()
