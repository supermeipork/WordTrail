"""Subset the UI type for local delivery, leaving rare CJK characters to platform fallback."""

from pathlib import Path
import json, re, shutil, subprocess, tempfile

ROOT = Path(__file__).resolve().parents[1]
dest = ROOT / "public" / "fonts"
dest.mkdir(exist_ok=True)
base = ROOT / "node_modules" / "@fontsource-variable"


def font(name, script="latin", style="normal", axes="wght"):
    return base / name / "files" / f"{name}-{script}-{axes}-{style}.woff2"


def subset(path, name, text):
    with tempfile.TemporaryDirectory() as folder:
        f = Path(folder) / "text.txt"
        f.write_text("".join(sorted(set(text))), encoding="utf8")
        subprocess.run(
            [
                "pyftsubset",
                str(path),
                "--flavor=woff2",
                "--text-file=" + str(f),
                "--output-file=" + str(dest / name),
            ],
            check=True,
        )


for f, name in [
    (font("newsreader", axes="standard"), "reader"),
    (font("newsreader", style="italic", axes="standard"), "reader-italic"),
    (font("eb-garamond"), "classic"),
]:
    shutil.copyfile(f, dest / (name + ".woff2"))
bank = json.loads((ROOT / "data" / "words.json").read_text())
subset(font("eb-garamond", "latin-ext"), "ipa.woff2", "".join(r[1] for r in bank))


def han(text):
    return "".join(re.findall("[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]", text))


ui = han("".join(p.read_text() for p in sorted((ROOT / "src").glob("*.ts*"))))
subset(font("noto-sans-sc", "chinese-simplified"), "hei.woff2", ui)
choices = han("".join(r[3] for r in bank))
initial = han("".join(r[3] for r in bank if r[0] in ["limited", "abundant", "significant", "accurate"]))
song = font("noto-serif-sc", "chinese-simplified")
subset(song, "song-initial.woff2", initial)
subset(song, "song.woff2", "".join(set(choices + ui) - set(initial)))
