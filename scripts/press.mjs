// Render two print-ready practice questions with the app's typefaces, art and word bank.
import { chromium } from '@playwright/test'
import { readFile, mkdir } from 'node:fs/promises'

const bank = JSON.parse(await readFile('data/words.json', 'utf8'))
const entry = (key) => bank.find((r) => r[0] === key)
const question = entry('abundant')
const choices = ['limited', 'abundant', 'significant', 'accurate']
  .map((key, i) => `<li><em>${'ABCD'[i]}</em><span>${entry(key)[3]}</span><i></i></li>`)
  .join('')
const data = async (path, mime) => 'data:' + mime + ';base64,' + (await readFile(path)).toString('base64')
const glyph = await data('public/trail.svg', 'image/svg+xml')
const fruit = await data('public/art/pomegranate.webp', 'image/webp')
const qr = await data('docs/press/wordtrail-qr.svg', 'image/svg+xml')
const faces = await Promise.all(
  [
    ['Folio', 'public/fonts/reader'],
    ['Folio', 'public/fonts/reader-italic', 'italic'],
    ['Classic', 'public/fonts/classic'],
    ['Phonetic', 'public/fonts/ipa'],
    [
      'Song',
      'node_modules/@fontsource-variable/noto-serif-sc/files/noto-serif-sc-chinese-simplified-wght-normal',
    ],
    [
      'Hei',
      'node_modules/@fontsource-variable/noto-sans-sc/files/noto-sans-sc-chinese-simplified-wght-normal',
    ],
  ].map(
    async ([family, path, style = 'normal']) =>
      `@font-face{font-family:${family};font-weight:200 800;font-style:${style};src:url('${await data(path + '.woff2', 'font/woff2')}') format('woff2')}`,
  ),
)

const folder = 'docs/press'
await mkdir(folder, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 })
try {
  for (const lang of ['zh', 'en']) {
    const cn = lang === 'zh'
    await page.setContent(`<!doctype html><html lang="${cn ? 'zh-CN' : 'en'}"><meta charset="utf-8">
  <style>
  ${faces.join('\n')}
  :root{--paper:#faf7ef;--ink:#192738;--red:#9b2a35}
  *{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:Folio,Song,serif;padding:64px 74px 0}
  header,section,footer,li,.brand,.caption{display:flex;align-items:center}
  header,section,footer{justify-content:space-between}
  header{border-bottom:2px solid var(--ink);padding-bottom:28px}
  .brand{font-size:54px;font-weight:585;gap:12px;letter-spacing:-.04em}
  .brand img{width:56px;margin-top:-9px}
  .decks{font-size:25px;letter-spacing:.045em;font-weight:525}
  section{height:413px}
  article{padding-top:16px}
  small{font:500 27px/1.4 Hei,system-ui;letter-spacing:.045em;color:var(--red)}
  [lang=en] small{font:italic 440 35px/1.2 Folio;letter-spacing:0}
  h1{font:430 135px/1.05 Folio;letter-spacing:-.03em;font-variation-settings:'opsz' 52;margin:34px 0 5px -5px}
  .sound{font:420 43px/1.15 Classic,Phonetic;letter-spacing:.025em;color:#535964}
  em{font:italic 460 42px/1.2 Folio;color:var(--red);letter-spacing:0}
  .sound em{margin-right:15px}
  .art{width:324px;height:350px;object-fit:contain;mix-blend-mode:multiply}
  ul{margin:0;padding:0;list-style:none;border-top:2px solid var(--ink);border-bottom:2px solid var(--ink)}
  li{height:123px;padding:0 17px;gap:39px;font:550 42px/1.5 Song;letter-spacing:.06em}
  li+li{border-top:1.5px solid #bcb9ae}
  li em{width:52px;text-align:center;font-size:54px;padding-top:12px}
  li i{display:block;width:39px;height:39px;border:2px solid #909189;border-radius:100%;margin-left:auto}
  footer{height:250px}
  footer img{width:180px;height:180px;margin-right:-13px;image-rendering:pixelated}
  h2{font:560 39px/1.4 Folio,Song;margin:0 0 9px;letter-spacing:.008em}
  [lang=en] h2{font-size:44px;line-height:1.1}
  p{margin:0 0 21px;font:450 26px/1.5 Hei,system-ui;color:#484f57}
  [lang=en] p{font:430 30px/1.3 Folio}
  address{font:italic 465 32px/1.1 Folio;color:var(--red)}
  </style>
  <body>
    <header><div class="brand"><img src="${glyph}">WordTrail</div><div class="decks">CET-4 &nbsp; · &nbsp; CET-6 &nbsp; · &nbsp; IELTS &nbsp; · &nbsp; TOEFL</div></header>
    <section><article><small>${cn ? '选出正确的中文释义' : 'Choose the Chinese meaning'}</small><h1>${question[0]}</h1><div class="sound"><em>${question[2]}</em> /${question[1]}/</div></article><img class="art" src="${fruit}"></section>
    <ul>${choices}</ul>
    <footer><div><h2>${cn ? '扫码试答，听发音，看例句。' : 'Scan to try this question.'}</h2><p>${cn ? '10,313 个单词，6 种练法。无需注册。' : '10,313 words. Six ways to practice. No sign-up.'}</p><address>english.zhongmengdong.tech</address></div><img src="${qr}" alt="WordTrail practice"></footer>
  </body></html>`)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
    })
    if (
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth > innerWidth ||
          document.documentElement.scrollHeight > innerHeight,
      )
    )
      throw Error('Poster overflow')
    await page.screenshot({ path: folder + '/question-' + lang + '.png' })
  }
} finally {
  await browser.close()
}
