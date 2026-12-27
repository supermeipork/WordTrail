# Developing WordTrail

Use Node.js 22.12 or newer and npm. The production data, audio, fonts and illustrations are included. A normal app build needs no corpus downloads, Python tools or API credentials.

```sh
npm ci
npm run dev
```

Vite prints the local URL. The source uses React and TypeScript. Build and verify the static site with the following commands.

```sh
npm run check:audio
npm test
npm run build
npm run preview -- --port 4181 --strictPort
```

In a second terminal, install the Playwright browsers and run the production tests.

```sh
npx playwright install --with-deps chromium firefox webkit
TEST_URL=http://127.0.0.1:4181/ npm run test:e2e
```

Chromium, Firefox and a mobile WebKit viewport exercise the study flows, keyboard shortcuts, small screens, timer and backups. Chromium additionally runs the offline network test. Running `npm run test:e2e` without `TEST_URL` starts a development server and skips the offline check. The audio checker validates the MP3 frame structure and exact coverage of the word bank.

## Publishing

The static output directory is `dist/`. Cloudflare Pages project `zmd-english` uses production branch `main` and the custom hostname `english.zhongmengdong.tech`. For a subsequent release, authenticate Wrangler in the terminal or supply `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` through a secret store in the deployment environment. For the production maintainer, `npm run deploy` checks the voice files, builds and uploads the output. If you are publishing a fork, first set your own Pages project name in `package.json` and your own canonical and preview URLs in `index.html`. Only the contents of `dist/` belong on the server. `public/_headers` keeps script loading on the site’s own origin and requests unchanged HTML so automatic edge injection does not interfere with that policy.

## Optional data regeneration

Use Python 3.12, the Node dependencies above and a working eSpeak NG installation for speech generation. Commands below assume a POSIX shell in the project root.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r scripts/requirements.txt
python scripts/fetch-data.py dictionary
python scripts/corpus.py
python scripts/bank.py
python scripts/fonts.py
```

- Editing `data/lessons.psv`, `topics.psv`, `confusables.psv` or `readings.psv` changes the local editorial material. The bank generator combines it with exam tags and dictionary records. Review changes to the bank and corresponding attribution together.
- `data/.cache/` contains the optional downloads. Dictionary and voice releases are pinned. Tatoeba exports are rolling snapshots, so newly downloaded examples may change. Keep the supplied bank and sentence credits for an identical release.
- Run `python scripts/fonts.py` after changing Chinese interface copy or definitions. It subsets the locally installed font packages.

To generate recordings from the prepared word bank, run the following commands. Rendering the whole collection is a one-time CPU-intensive job.

```sh
python scripts/fetch-data.py voices
OPENBLAS_NUM_THREADS=1 python scripts/voices.py
node scripts/check-voices.mjs --sync
npm run check:audio
```

Recordings are generated with Kokoro’s `af_heart` voice. Existing cached readings are reused. After editing phoneme overrides run `python scripts/voices.py --readings`, then sync and validate again. The sync command only copies matched files. Check for obsolete names if the word bank changes.

The [illustration guide](../data/plates/README.md) describes the image sources and packaging. The [design system](../DESIGN.md) documents layout, type, color and interaction states.
