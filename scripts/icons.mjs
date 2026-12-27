import sharp from 'sharp'
import { readFile, mkdir } from 'node:fs/promises'
const target = 'public/icons'
await mkdir(target, { recursive: true })
const logo = await readFile('public/trail.svg')
for (const size of [192, 512]) {
  const mark = await sharp(logo, { density: 1200 })
    .resize(Math.round(size * 0.68))
    .png()
    .toBuffer()
  await sharp({ create: { width: size, height: size, channels: 3, background: '#faf7ef' } })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toFile(target + '/icon-' + size + '.png')
}
