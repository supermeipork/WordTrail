// The build injects a version derived from the static site and a list of public app files.
const version = __VERSION__
const assets = new Set(__FILES__)
const APP = 'wordtrail-app-' + version
const VOICE = 'wordtrail-en-v1'
// These same-origin static files have one representation. The preload and
// subsequent module fetch can send different Origin and Accept headers.
const fixedAsset = { ignoreVary: true }

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(APP)
      await cache.addAll(Array.from(assets, (path) => new Request(path, { cache: 'reload' })))
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(
        names.filter((n) => n.startsWith('wordtrail-app-') && n !== APP).map((n) => caches.delete(n)),
      )
      await self.clients.claim()
    })(),
  )
})

function partial(request, response) {
  const range = request.headers.get('Range')
  if (!range) return response
  const bytes = range.match(/^bytes=(\d+)-(\d*)$/)
  if (!bytes) return response
  return response.arrayBuffer().then((data) => {
    const start = Number(bytes[1])
    const end = bytes[2] ? Math.min(data.byteLength - 1, Number(bytes[2])) : data.byteLength - 1
    if (start > end)
      return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + data.byteLength } })
    return new Response(data.slice(start, end + 1), {
      status: 206,
      headers: {
        'Content-Range': 'bytes ' + start + '-' + end + '/' + data.byteLength,
        'Accept-Ranges': 'bytes',
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(end - start + 1),
      },
    })
  })
}

async function voice(request) {
  const cache = await caches.open(VOICE)
  let full = await cache.match(request.url, fixedAsset)
  if (!full) {
    // Save complete, small MP3s even when a browser probes with a two-byte range.
    full = await fetch(request.url)
    if (full.status !== 200 || !full.headers.get('Content-Type')?.includes('audio/')) return full
    try {
      await cache.put(request.url, full.clone())
    } catch {
      /* An exhausted cache should never block playback. */
    }
  }
  return partial(request, full)
}
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  if (/^\/audio\/[a-z]+\.mp3$/.test(url.pathname) && !url.search) {
    event.respondWith(voice(request).catch(() => fetch(request)))
    return
  }
  const path = url.pathname === '/index.html' ? '/' : url.pathname
  if (!assets.has(path)) return
  const local = async () => (await caches.open(APP)).match(path, fixedAsset)
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(local))
  } else if (!url.search) {
    event.respondWith(local().then((response) => response || fetch(request)))
  }
})
