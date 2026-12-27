"""Build a small, attributable corpus of English/Chinese example pairs from Tatoeba."""

import bz2, csv, json, re
from collections import defaultdict
from pathlib import Path
from opencc import OpenCC

base = Path(__file__).resolve().parents[1] / "data" / ".cache"
simplify = OpenCC("t2s").convert


def read(name):
    with bz2.open(base / (name + ".tsv.bz2"), "rt", encoding="utf-8") as inp:
        for row in inp:
            yield row.rstrip("\n").split("\t")


with (base / "ecdict.csv").open(encoding="utf8") as f:
    candidates = {
        r["word"]: r["translation"]
        for r in csv.DictReader(f)
        if set(r["tag"].split()) & {"cet4", "cet6", "ielts", "toefl"}
        and re.fullmatch("[a-z]{2,}", r["word"])
    }

zh = {}
undesirable = re.compile(
    r"暴力|性别歧视|性交|裸|色情|自杀|谋杀|蠢|死|笨蛋|枪|伤害|杀|流血|种族|妓|毒品|犯人|屠|疯|殴|袭击|爆炸|神经病|傻|强奸|色情|贱|绑架|屎|偷|混蛋|滚开|白痴|屁股|政府|强迫|恐怖|奴隶|战[争斗场]|总统|宗教|基督|白人|黑人|操你|婊|恋童|他妈|毒药|种族|酒精|毒瘾|大麻|同性恋|穆斯林|自残|种族|炸弹|畜生|种族|人渣|政治"
)
for i, _, sentence, user, *_ in read("cmn_sentences"):
    if 5 <= len(sentence) <= 55 and sentence[-1] in "。？！" and user != r"\N":
        text = simplify(sentence)
        if not undesirable.search(text) and not re.search(r"[\[\]<>{}=%#@；]", text):
            zh[i] = (text, user)

links = defaultdict(list)
for cn, en in read("cmn_links"):
    if cn in zh:
        links[en].append(cn)

sensitive = re.compile(
    r"\b(?:porn\w*|sex\w*|rape\w*|bastard\w*|damn\w*|bitch\w*|suicid\w*|kill\w*|drug\w*|nude|nake\w*|piss\w*|drunk\w*|fuck\w*|gun\w*|shit\w*|pistol\w*|tortur\w*|murder\w*|religio\w*|terror\w*|prison\w*|politic\w*|stupid|idiot\w*|viol\w*|execut\w*|genocid\w*|dead|death|slav\w*|insult\w*|nazi\w*|god|hell|hat\w*|cheat\w*|stab\w*|war\w*|wound\w*|breasts?|negro\w*|bomb\w*|weapon\w*|jews?|jewish|racist\w*|black\w*|whites?|christian\w*|alcohol\w*|died|attack\w*|die\w*|wife|blood\w*|ugly|tatoeba|vulgar\w*|crime\w*|scared|smok\w*|divorce\w*|addict\w*|gay|president\w*|election\w*|danger\w*|trump)\b",
    re.I,
)
pairs = {}


def keywords(t):
    return [w for w in re.findall(r"[\u4e00-\u9fff]{2,}", t.split("[")[0])]


for i, _, sentence, user, *_ in read("eng_sentences"):
    if not (
        i in links and 22 <= len(sentence) <= 116 and re.fullmatch(r"[A-Z][ A-Za-z',-]+[.?!]", sentence)
    ):
        continue
    if user == r"\N" or sensitive.search(sentence) or not 5 <= len(sentence.split()) <= 20:
        continue
    for word in set(re.findall(r"[A-Za-z]+", sentence)):
        if word not in candidates:
            continue
        if (
            re.search(r"[-']" + word + r"\b|\b" + word + r"[-']", sentence)
            or sentence.lower().count(word) > 1
        ):
            continue
        for cn in links[i]:
            translation, author = zh[cn]
            keys = keywords(candidates[word])
            key_match = any(k in translation for k in keys)
            # Favor direct translations and complete mid-length statements.
            rank = (
                int(key_match) * 40
                - abs(53 - len(sentence)) / 6
                - (14 if re.search(r"\b(Tom|Mary|John|Jim|Boston|Jack)\b", sentence) else 0)
            )
            if sentence[-1] != ".":
                rank -= 3
            if sentence.count(" ") * 5 < len(translation) or len(translation) < len(sentence) / 7:
                continue
            if word not in pairs or rank > pairs[word][0]:
                pairs[word] = [rank, sentence, translation, i, user, cn, author]
(base / "pairs.json").write_text(json.dumps(pairs, ensure_ascii=False))
print(len(pairs), "word examples,", sum(v[0] > 15 for v in pairs.values()), "literal glosses")
