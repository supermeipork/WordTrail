import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile, unlink } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = path.join(root, 'dist')
const build = await readdir(path.join(dist, 'assets'))
if (!build.some((f) => f.startsWith('index-') && f.endsWith('.js')))
  throw Error('No main entry point in dist/assets')
const packages = [
  'react',
  'react-dom',
  'scheduler',
  'zod',
  'lucide-react',
  '@fontsource-variable/newsreader',
  '@fontsource-variable/eb-garamond',
  '@fontsource-variable/noto-sans-sc',
  '@fontsource-variable/noto-serif-sc',
]
const licenses = await Promise.all(
  packages.map(
    async (pkg) => pkg + '\n\n' + (await readFile(path.join(root, 'node_modules', pkg, 'LICENSE'), 'utf8')),
  ),
)
await writeFile(path.join(dist, 'licenses.txt'), licenses.join('\n\n---------\n\n'))
const images = await readdir(path.join(dist, 'art'))
const resources = [
  '/',
  '/trail.svg',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/credits.css',
  '/data-licenses.txt',
  '/licenses.txt',
  '/sentences.html',
  ...(await readdir(path.join(dist, 'fonts'))).filter((f) => f.endsWith('.woff2')).map((f) => '/fonts/' + f),
  ...build.map((f) => '/assets/' + f),
  ...images.filter((f) => f.endsWith('.webp')).map((f) => '/art/' + f),
]
for (const sidecar of images.filter((f) => f.endsWith('.webp.json'))) {
  // Design provenance stays with the source files.
  await unlink(path.join(dist, 'art', sidecar))
}
const sw = await readFile(path.join(root, 'scripts/service-worker.js'), 'utf8')
// An art, CSS or shell-only change must create a new cache without touching
// the one still in use by existing tabs.
const digest = createHash('sha256').update(sw)
for (const url of resources) {
  digest.update(url).update(await readFile(path.join(dist, url === '/' ? 'index.html' : url)))
}
const version = digest.digest('hex').slice(0, 18)
await writeFile(
  path.join(dist, 'sw.js'),
  sw.replace('__VERSION__', JSON.stringify(version)).replace('__FILES__', JSON.stringify(resources)),
)
