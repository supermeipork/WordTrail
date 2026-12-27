# Folio engravings

The selected Folio practice design uses original, AI-generated engravings on an ivory page. Each master has its original image-generation prompt beside it. The opening pomegranate was made as a single plate. Each additional sheet contains four subjects, listed here in reading order.

| Master | Prompt | Engravings |
| --- | --- | --- |
| [Pomegranate](pomegranate.webp) | [Text](pomegranate.txt) | Pomegranate branch, fruit and blossom |
| [Scholar](scholar.png) | [Text](scholar.txt) | Book, oak, microscope, compass |
| [Sky](sky.png) | [Text](sky.txt) | Robin, peony, balloon, telescope |
| [Time](time.png) | [Text](time.txt) | Watch, quill, bridge, ship |
| [Nature](nature.png) | [Text](nature.txt) | Nautilus, butterfly, hummingbird, quartz |
| [Exploration](exploration.png) | [Text](exploration.txt) | Lighthouse, violin, globe, key |
| [Campus](campus.png) | [Text](campus.txt) | Coffee, scales, tower, letters |

Run `node scripts/plates.mjs` from the project root to package the 25 WebP illustrations into [public/art](../../public/art). Each separator is aligned to the white gutter on its particular sheet. The companion `.webp.json` files record provenance in the source tree. The build leaves these files out of the public deployment.

[Plate selection](../../src/plates.tsx) pairs a curated phrase with selected words, keeps authored pairs together even when a subject repeats, uses a study object and the current exam and part of speech for unillustrated entries and uses neutral captions for exercises that conceal the answer. The artwork is decorative. Every exercise remains usable without an image.

[The logo](../../public/trail.svg) is a vector book mark. `node scripts/icons.mjs` renders the two app icons. `node scripts/share.mjs` renders the [link preview](../../public/share.png) with Playwright Chromium using the local fonts and the pomegranate. If a raster is regenerated, refresh its origin metadata before publishing.
