"""Pre-render vocabulary readings so mobile browsers don't require an installed English voice."""

from pathlib import Path
import csv, time, sys, os, json
import numpy as np, onnxruntime as ort, lameenc
from kokoro_onnx import Kokoro

root = Path(__file__).resolve().parents[1]
source = root / "data" / ".cache"
out = source / "readings"
out.mkdir(exist_ok=True)
voice = "af_heart"
options = ort.SessionOptions()
options.intra_op_num_threads = int(os.environ.get("VOICE_THREADS", "1"))
options.inter_op_num_threads = 1
options.add_session_config_entry("session.intra_op.allow_spinning", "0")
model = ort.InferenceSession(
    str(source / "kokoro-v1.0.int8.onnx"), sess_options=options, providers=["CPUExecutionProvider"]
)
tts = Kokoro.from_session(model, str(source / "voices-v1.0.bin"))
# Warmth and a measured pace on isolated words.
profile = tts.voices[voice]
with (root / "data" / "readings.psv").open(encoding="utf8") as f:
    pronunciations = {row[0]: row[4] for row in csv.reader(f, delimiter="|") if row[4]}
for target in pronunciations.values():
    assert tts.tokenizer.known(target) == target, target


def write_word(word, path):
    text = pronunciations.get(word, word)
    sound, sr = tts.create(
        text + ".",
        voice=profile,
        speed=0.95,
        lang="en-us",
        trim=True,
        is_phonemes=word in pronunciations,
    )
    peak = np.max(np.abs(sound))
    if not 0.22 < len(sound) / sr < 3.5 or not (peak > 0.015):
        raise ValueError((word, len(sound) / sr, peak))
    pcm = (sound * (28900 / peak)).astype("<i2")
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(56)
    encoder.set_channels(1)
    encoder.set_in_sample_rate(sr)
    encoder.set_quality(2)
    encoded = encoder.encode(pcm.tobytes()) + encoder.flush()
    tmp = path.with_suffix(".partial")
    tmp.write_bytes(encoded)
    tmp.rename(path)


def words():
    if "--readings" in sys.argv:
        yield from pronunciations
        return
    if "--test" not in sys.argv:
        with (root / "data" / "words.json").open(encoding="utf8") as f:
            yield from (row[0] for row in json.load(f))
        return
    starters = "abundant acquire diligent approach evidence accurate achieve contribute impact coherent innovation consensus ambiguous meticulous sustainable resilient biodiversity adapt vocabulary opportunity appropriate environment climate atmosphere academic geology analyze appreciate enthusiasm significant efficient access perspective benefit essential persistent diverse elaborate hypothesis facilitate phenomenon thrive evaluate inevitable struggle concentrate strategy curious contemporary commitment flexible maintain".split()
    yield from starters


if __name__ == "__main__":
    index = int(os.environ.get("VOICE_INDEX", "0"))
    workers = int(os.environ.get("VOICE_WORKERS", "1"))
    todo = list(dict.fromkeys(words()))[index::workers]
    start = time.monotonic()
    count = 0
    for word in todo:
        file = out / (word + ".mp3")
        if file.exists() and not {"--test", "--readings"}.intersection(sys.argv):
            continue
        try:
            write_word(word, file)
        except Exception as e:
            print("Error", word, e, flush=True)
            continue
        count += 1
        if count % 200 == 0 or count == 10:
            print(count, len(todo), round(time.monotonic() - start, 2), "s", word, flush=True)
    print("Finished", count, round(time.monotonic() - start, 2), "s")
