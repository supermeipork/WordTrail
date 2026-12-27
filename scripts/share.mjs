// Render a literary specimen for link previews using the same local type and plate as the practice page.
import { chromium } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
const data = async (file, type) =>
  'data:' + type + ';base64,' + (await readFile('public/' + file)).toString('base64')
const font = async (family, name, style = 'normal') =>
  `@font-face{font-family:${family};font-weight:200 800;font-style:${style};src:url("${await data('fonts/' + name + '.woff2', 'font/woff2')}") format("woff2")}`
const fonts = await Promise.all([
  font('Folio', 'reader'),
  font('Folio', 'reader-italic', 'italic'),
  font('Classic', 'classic'),
  font('Phonetic', 'ipa'),
  font('Song', 'song-initial'),
])
const logo = await data('trail.svg', 'image/svg+xml')
const art = await data('art/pomegranate.webp', 'image/webp')
try {
  await page.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
  ${fonts.join('\n')}
  *{box-sizing:border-box}body{margin:0;color:#192738;background:#faf7ef;padding:48px 73px;font-family:Folio;--red:#9b2a35}
  header,footer{display:flex;align-items:center;justify-content:space-between;height:67px;border-bottom:1px solid #192738}
  header{padding-bottom:22px}
  b{letter-spacing:-.04em;font-size:42px;font-weight:585;display:flex;align-items:center;gap:10px;margin-top:5px}
  b img{width:42px;margin-top:-9px}
  header span{font-size:22px;font-weight:530;letter-spacing:.05em}
  main{display:flex;align-items:center;justify-content:space-between;height:421px}
  figure{margin:0;width:432px}figure img{display:block;object-fit:contain;width:100%;height:378px;mix-blend-mode:multiply;filter:brightness(1.021)}
  h1{font:430 116px/1 Folio;margin:0 0 0 -4px;letter-spacing:-.025em;font-variation-settings:"opsz" 52}
  p{margin:5px 0 35px;font:420 34px/1.15 Classic,Phonetic;color:#545b60;letter-spacing:.015em}
  i{font:italic 490 32px/1 Folio;color:var(--red);margin-right:15px}
  strong{font:560 36px/1.3 Song;letter-spacing:.07em}
  footer{height:54px;border-bottom:0;border-top:1px solid #192738;font:italic 440 24px/1 Folio;padding-top:14px}
  footer span{color:var(--red);font:540 16px/1 Folio;letter-spacing:.1em}
  </style><body>
  <header><b><img src="${logo}">WordTrail</b><span>CET-4 &nbsp; · &nbsp; CET-6 &nbsp; · &nbsp; IELTS &nbsp; · &nbsp; TOEFL</span></header>
  <main><section><h1>abundant</h1><p><i>adj.</i> /əˈbʌndənt/</p><strong>丰富的，充足的</strong></section>
  <figure><img src="${art}"></figure></main>
  <footer><span>ENGLISH.ZHONGMENGDONG.TECH</span>An abundant harvest</footer>
  </body></html>`)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((i) => i.decode()))
  })
  await page.screenshot({ path: 'public/share.png' })
} finally {
  await browser.close()
}
