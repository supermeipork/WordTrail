# WordTrail

**[Try a question ↗](https://english.zhongmengdong.tech/)** · [中文](README.md) · [Releases](https://github.com/supermeipork/WordTrail/releases) · [Share a question](docs/press/README.md)

You can recognize *abundant* in a list. Can you spell it from its meaning and sound alone?

WordTrail is a bilingual English vocabulary workbook for Chinese learners preparing for CET-4, CET-6, IELTS and TOEFL. Start with a question, listen to the word, then return to your mistakes in another format. No account required.

<a href="https://english.zhongmengdong.tech/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="previews/live/night.png">
    <img src="previews/live/desktop.png" alt="WordTrail presents abundant, its pronunciation and four Chinese choices beside an engraved pomegranate. Click to try it." width="100%">
  </picture>
</a>

## Try a different kind of recall

1. Switch the interface to English using **学习设置 → 界面语言 → English**. Choose your deck and listen before picking a meaning.
2. Check the correction and example in place. Save the word or open **Word details** for available forms, other senses and your next review.
3. Open **Notebook → Mistakes**, start a practice set and select **Spelling**. This time, type the word from the definition and sound.

<p align="center">
  <a href="previews/live/phone.png"><img src="previews/live/phone.png" width="38%" alt="A mobile practice question"></a>
  &nbsp;&nbsp;
  <a href="previews/live/retry.webp"><picture>
    <source media="(prefers-reduced-motion: no-preference)" srcset="previews/live/retry.webp">
    <img src="previews/live/correction.png" width="38%" alt="A missed question about abundant becomes a spelling exercise in the notebook">
  </picture></a>
</p>

<p align="center">
  <a href="https://github.com/supermeipork/WordTrail/releases/download/v1.0.0/WordTrail-demo.mp4">Download the 31-second demo with audio</a> · <a href="https://english.zhongmengdong.tech/">Try a question ↗</a>
</p>

| Practice modes | What you do |
| --- | --- |
| Word to meaning and meaning to word | Recognize a Chinese definition, then recall the English word in reverse. |
| Listening and spelling | Hear the word before seeing it, or type it from its sound and definition. |
| Fill the gap and mixed practice | Use sentence context or alternate between different kinds of recall. |

A missed word becomes due in ten minutes. Scheduled successes without hints increase the intervals to 1, 3, 7, 14, 30 and 60 days. Three unassisted scheduled successes mark a word as mastered. Early repeats count as practice and leave the review schedule intact.

Search in English or Chinese, paste a list into the notebook, switch to night mode or hide the artwork in focus mode. Use A–D to answer, Space to listen, H for a hint, S to bookmark, X to skip, Enter to continue and ? for shortcuts.

## The word bank

There are **10,313 unique words** with Chinese definitions, phonetic transcriptions and synthesized US English audio. Of these, 2,989 have bilingual examples, including 263 original lessons with collocations. Decks overlap and are intended for study. No exam board affiliation or coverage guarantee is implied.

| Deck | Headwords | With bilingual examples |
| --- | ---: | ---: |
| CET-4 | 3,804 | 1,930 |
| CET-6 | 5,340 | 2,042 |
| IELTS | 4,932 | 1,822 |
| TOEFL | 6,874 | 1,593 |

## Offline use and progress

Once the first online visit has finished caching the app, you can practice, search and review offline. Recordings are cached individually as you listen. **Progress stays in this browser.** Use **Settings → Export** before clearing site data or switching devices. Restore that JSON file in the other browser.

## Run locally

Use Node.js 22.12 or newer. The repository includes the word bank, audio, fonts and artwork. Running the app requires no API keys.

```sh
git clone https://github.com/supermeipork/WordTrail.git
cd WordTrail
npm ci
npm run dev
```

Built with React, TypeScript and Vite. Use `npm test` for the learning logic, `npm run check:audio` for recording coverage and `npm run build` to create a static site in `dist/`.

[Development and deployment](docs/DEVELOPMENT.md) · [Design system](DESIGN.md) · [25 engravings and prompts](data/plates/README.md) · [Data sources](public/data-licenses.txt) · [Sentence credits](https://english.zhongmengdong.tech/sentences) · [Third-party licenses](THIRD_PARTY_NOTICES.txt)

[Report a word or pronunciation issue](https://github.com/supermeipork/WordTrail/issues/new) with the word, practice mode and a suggested correction.
