import { readFile, readdir, mkdir, copyFile } from 'node:fs/promises'
import { join } from 'node:path'
const words = JSON.parse(await readFile('data/words.json', 'utf8')).map(([w]) => w)
if (words.some((w) => !/^[a-z]+$/.test(w))) throw Error('Unexpected vocabulary key')
const needed = new Set(words.map((w) => w + '.mp3'))
const dir = 'public/audio'
const originals = 'data/.cache/readings'
await mkdir(dir, { recursive: true })
if (process.argv.includes('--sync')) {
  const files = new Set(await readdir(originals))
  for (const name of needed) {
    if (files.has(name)) await copyFile(join(originals, name), join(dir, name))
  }
}
// scripts/voices.py writes mono MPEG-2 Layer III (56 kbps at 24 kHz) without
// ID3 metadata. Each frame contains 576 samples and occupies exactly 168 bytes.
function validRecording(data) {
  const bytesPerFrame = 168
  const seconds = ((data.length / bytesPerFrame) * 576) / 24000
  if (seconds < 0.22 || seconds > 3.65 || data.length % bytesPerFrame) return false
  for (let i = 0; i < data.length; i += bytesPerFrame) {
    if (data[i] !== 0xff || data[i + 1] !== 0xf3 || data[i + 2] !== 0x74 || data[i + 3] >> 6 !== 3)
      return false
  }
  return true
}
const files = new Set(await readdir(dir))
const missing = Array.from(needed).filter((name) => !files.has(name))
const extras = Array.from(files).filter((name) => !needed.has(name))
const invalid = []
let bytes = 0
for (const name of files) {
  if (!needed.has(name)) continue
  const data = await readFile(join(dir, name))
  if (!validRecording(data)) invalid.push(name)
  bytes += data.length
}
console.log(
  words.length +
    ' words, ' +
    files.size +
    ' audio files (' +
    (bytes / 1e6).toFixed(1) +
    ' MB), ' +
    missing.length +
    ' missing, ' +
    invalid.length +
    ' corrupt, ' +
    extras.length +
    ' unrelated',
)
if (missing.length || invalid.length || extras.length) {
  for (const [label, items] of Object.entries({ missing, invalid, extras })) {
    if (items.length) console.error(label, items.slice(0, 15))
  }
  process.exitCode = 1
}
