import sharp from 'sharp'
import { mkdir, copyFile } from 'node:fs/promises'
// Two-by-two master sheets. Split at the middle of the white gutter, which
// varies slightly from sheet to sheet, and keep the original print resolution.
const sheets = [
  ['scholar', 544, 696, 'book', 'oak', 'microscope', 'compass'],
  ['sky', 550, 694, 'robin', 'peony', 'balloon', 'telescope'],
  ['time', 556, 703, 'watch', 'quill', 'bridge', 'ship'],
  ['nature', 556, 655, 'shell', 'butterfly', 'hummingbird', 'quartz'],
  ['exploration', 548, 676, 'lighthouse', 'violin', 'globe', 'key'],
  ['campus', 545, 694, 'coffee', 'scales', 'tower', 'letters'],
]
await mkdir('public/art', { recursive: true })
await copyFile('data/plates/pomegranate.webp', 'public/art/pomegranate.webp')
for (const [group, x, y, ...names] of sheets) {
  const source = sharp('data/plates/' + group + '.png')
  const { width, height } = await source.metadata()
  for (const [i, name] of names.entries()) {
    const rect = {
      left: i % 2 ? x : 0,
      top: i >= 2 ? y : 0,
      width: i % 2 ? width - x : x,
      height: i >= 2 ? height - y : y,
    }
    await source
      .clone()
      .extract(rect)
      .webp({ quality: 89, effort: 5 })
      .toFile('public/art/' + name + '.webp')
    console.log(group, name)
  }
}
