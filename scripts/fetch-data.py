"""Download optional source material into data/.cache. The site build uses no network."""

from pathlib import Path
from urllib.request import Request, urlopen
from zipfile import ZipFile
from hashlib import file_digest
from shutil import copyfileobj
from argparse import ArgumentParser

CACHE = Path(__file__).resolve().parents[1] / "data" / ".cache"
DICTIONARY_REV = "39cfb9672c0906b63569e0453c2e6abfb9ab182a"
RELEASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
SENTENCES = "https://downloads.tatoeba.org/exports/per_language/"


def verify(path, expected):
    with path.open("rb") as file:
        if file_digest(file, "sha256").hexdigest() != expected:
            raise ValueError(f"Unexpected download for {path.name}")


def fetch(url, name, expected=None):
    dest = CACHE / name
    if not dest.is_file():
        print(f"Downloading {name}")
        request = Request(url, headers={"User-Agent": "WordTrail-Data/1.0"})
        tmp = dest.with_suffix(".download")
        with urlopen(request, timeout=120) as source, tmp.open("wb") as out:
            copyfileobj(source, out)
        if expected:
            verify(tmp, expected)
        tmp.replace(dest)
    elif expected:
        verify(dest, expected)
    return dest


def dictionary():
    for name, output, digest in [
        (
            "ecdict.csv",
            "ecdict.csv",
            "d1ecbdf9ee2b920afb6f430ca6b6bb9f559588cf0dff86e04bd255f9390843cc",
        ),
        (
            "LICENSE",
            "ECDICTLICENSE",
            "f8552dd246f61a4e064569eae6194a01c6b3d63b03bf27c6ca863593c549ed0f",
        ),
    ]:
        dest = CACHE / output
        if not dest.is_file():
            zipped = fetch(
                f"https://codeload.github.com/skywind3000/ECDICT/zip/{DICTIONARY_REV}", "dict.zip"
            )
            with ZipFile(zipped) as archive:
                if archive.comment.decode().strip() != DICTIONARY_REV:
                    raise ValueError("Unexpected dictionary revision")
                file = next(
                    f for f in archive.namelist() if f.endswith("/" + name) and f.count("/") == 1
                )
                with archive.open(file) as src, dest.open("wb") as out:
                    copyfileobj(src, out)
        verify(dest, digest)
    # Tatoeba publishes rolling snapshots. Previously downloaded files are kept.
    for lang in ["eng", "cmn"]:
        fetch(SENTENCES + f"{lang}/{lang}_sentences_detailed.tsv.bz2", f"{lang}_sentences.tsv.bz2")
    fetch(SENTENCES + "cmn/cmn-eng_links.tsv.bz2", "cmn_links.tsv.bz2")


def voices():
    for name, digest in [
        ("kokoro-v1.0.int8.onnx", "6e742170d309016e5891a994e1ce1559c702a2ccd0075e67ef7157974f6406cb"),
        ("voices-v1.0.bin", "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d"),
    ]:
        fetch(RELEASE + name, name, digest)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("part", choices=["dictionary", "voices", "all"])
    args = parser.parse_args()
    CACHE.mkdir(parents=True, exist_ok=True)
    if args.part in ["dictionary", "all"]:
        dictionary()
    if args.part in ["voices", "all"]:
        voices()
    print(f"Sources ready in {CACHE}")
