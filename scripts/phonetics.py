"""Broad US English IPA for learners. Pronunciation data adapted from CMUdict."""

import re, cmudict

consonants = dict(
    zip(
        "B CH D DH F G HH JH K L M N NG P R S SH T TH V W Y Z ZH".split(),
        "b tʃ d ð f ɡ h dʒ k l m n ŋ p r s ʃ t θ v w j z ʒ".split(),
        strict=True,
    )
)
vowels = dict(
    zip(
        "AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split(),
        "ɑː æ ʌ ɔː aʊ aɪ ɛ ɝː eɪ ɪ iː oʊ ɔɪ ʊ uː".split(),
        strict=True,
    )
)
# Move stress to the first consonant of a legal onset.
onsets = set(
    "b tʃ d ð f ɡ h dʒ k l m n p r s ʃ t θ v w j z ʒ br bl bj dr dw dj fr fl fj ɡr ɡl ɡw ɡj hj kl kr kw kj mj nj pr pl pj r sj sk sl sm sn sp st sw str spl spr skr skw skɹ ʃr tr tw tj θr vj".split()
)
dictionary = cmudict.dict()
manual = {
    "airsickness": "ˈersɪknəs",
    "postgraduate": "ˌpoʊstˈɡrædʒuət",
    "topographical": "ˌtɑːpəˈɡræfɪkəl",
    "assistantship": "əˈsɪstəntʃɪp",
    "aeroplane": "ˈerəpleɪn",
    "rhythmical": "ˈrɪðmɪkəl",
    "cigaret": "ˌsɪɡəˈret",
    "prorogue": "proʊˈroʊɡ",
    "psycholinguistics": "ˌsaɪkoʊlɪŋˈɡwɪstɪks",
    "abundant": "əˈbʌndənt",
    "acquire": "əˈkwaɪər",
    "approach": "əˈproʊtʃ",
    "abundance": "əˈbʌndəns",
    "coherent": "koʊˈhɪrənt",
    "hypothesis": "haɪˈpɑːθəsɪs",
    "sustainable": "səˈsteɪnəbəl",
    "biodiversity": "ˌbaɪoʊdaɪˈvɝːsəti",
    "resilient": "rɪˈzɪliənt",
    "adapt": "əˈdæpt",
    "evidence": "ˈevɪdəns",
    "accurate": "ˈækjərət",
    "opportunity": "ˌɑːpərˈtuːnəti",
    "innovation": "ˌɪnəˈveɪʃən",
    "diligent": "ˈdɪlɪdʒənt",
    "meticulous": "məˈtɪkjələs",
    "contribute": "kənˈtrɪbjuːt",
    "perspective": "pərˈspektɪv",
    "accurately": "ˈækjərətli",
    "significant": "sɪɡˈnɪfɪkənt",
    "essential": "ɪˈsenʃəl",
    "achieve": "əˈtʃiːv",
    "limited": "ˈlɪmɪtɪd",
    "consensus": "kənˈsensəs",
    "evaluate": "ɪˈvæljueɪt",
    "elaborate": "ɪˈlæbərət",
    "efficient": "ɪˈfɪʃənt",
    "ambiguous": "æmˈbɪɡjuəs",
    "concentrate": "ˈkɑːnsəntreɪt",
    "diverse": "daɪˈvɝːs",
    "impact": "ˈɪmpækt",
    "increase": "ˈɪŋkriːs",
    "subject": "ˈsʌbdʒekt",
    "appropriate": "əˈproʊpriət",
    "inevitable": "ɪnˈevɪtəbəl",
    "benefit": "ˈbenɪfɪt",
    "scarce": "skers",
    "read": "riːd",
    "lead": "liːd",
    "use": "juːz",
    "project": "ˈprɑːdʒekt",
    "research": "ˈriːsɝːtʃ",
}


def ipa(word, fallback):
    if word in manual:
        return manual[word]
    phones = dictionary.get(word)
    if not phones:
        # The source supplies a broad British transcription for additional words.
        raw = fallback.split(", ")[0].strip().strip("[]/")
        if not raw or re.search(r"[0-9\[\];()…]", raw):
            return ""
        for a, b in [
            ("ә:", "ɜː"),
            ("әu", "oʊ"),
            ("ә", "ə"),
            ("i:", "iː"),
            ("u:", "uː"),
            ("ai", "aɪ"),
            ("ei", "eɪ"),
            ("au", "aʊ"),
            ("ɒi", "ɔɪ"),
            ("'", "ˈ"),
            (",", "ˌ"),
            (".", "ˌ"),
            (":", "ː"),
        ]:
            raw = raw.replace(a, b)
        return re.sub(r"(?<!a)(?<!e)i(?![ː$])", "ɪ", raw)
    phones = phones[0]
    result, cluster = "", []
    mono = sum(p[-1].isdigit() for p in phones) == 1
    for p in phones:
        if p in consonants:
            cluster.append(consonants[p])
            continue
        level = p[-1]
        sound = vowels[p[:-1]]
        if level == "0":
            if p == "AH0":
                sound = "ə"
            if p == "ER0":
                sound = "ɚ"
            if p == "IY0":
                sound = "i"
            if p == "UW0":
                sound = "u"
        stress = {"1": "ˈ", "2": "ˌ", "0": ""}[level] if not mono else ""
        if stress and result:
            while cluster and "".join(cluster) not in onsets:
                result += cluster.pop(0)
        result += stress + "".join(cluster) + sound
        cluster = []
    return (result + "".join(cluster)).replace("ɛ", "e")
