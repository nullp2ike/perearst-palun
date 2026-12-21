// Perearst, palun — lihtne võrguühenduseta tugi.
// Leht: võrk enne, vahemälu varuks. Muud failid (räsiga nimed): vahemälu enne.
const CACHE = 'perearst-v3';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon.svg'];

// Vite annab JS/CSS failidele räsiga nimed — loeme need index.html-ist välja,
// et mäng töötaks võrguta juba pärast esimest külastust.
const assetsOf = (html) => [...html.matchAll(/(?:src|href)="\.?\/?(assets\/[^"]+)"/g)].map((m) => './' + m[1]);

// Mängu kiri (woff2) on viidatud CSS-ist, mitte index.html-ist: loeme need CSS-ist juurde, et kiri oleks olemas ka
// võrguta ja et vanade failide kustutamine seda kaasa ei viiks.
async function withFonts(assets) {
  const fonts = [];
  for (const css of assets.filter((a) => a.endsWith('.css'))) {
    try {
      const res = (await caches.match(css)) || (await fetch(css));
      const text = await res.clone().text();
      for (const m of text.matchAll(/url\(["']?\.?\/?([^"')]+\.woff2)["']?\)/g)) fonts.push('./assets/' + m[1].split('/').pop());
    } catch {
      // Võrguta ja vahemäluta: kirja ei saa, mäng töötab süsteemikirjaga.
    }
  }
  return [...assets, ...fonts];
}

async function precache() {
  const c = await caches.open(CACHE);
  await c.addAll(CORE);
  const html = await (await fetch('./index.html', { cache: 'no-store' })).text();
  await c.addAll(await withFonts(assetsOf(html)));
}

// Iga uus väljalase annab failidele uued räsid: vanad failid kustutatakse, et vahemälu ei kasvaks lõputult.
async function prune(html) {
  const keep = new Set((await withFonts(assetsOf(html))).map((a) => new URL(a, self.registration.scope).href));
  const c = await caches.open(CACHE);
  for (const req of await c.keys()) {
    if (new URL(req.url).pathname.includes('/assets/') && !keep.has(req.url)) await c.delete(req);
  }
}

self.addEventListener('install', (e) => {
  e.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          // Ainult päris leht läheb vahemällu (mitte 404 vms).
          if (res.ok && (res.headers.get('content-type') || '').includes('text/html')) {
            const copy = res.clone();
            const text = res.clone().text();
            e.waitUntil(
              caches
                .open(CACHE)
                .then((c) => c.put('./index.html', copy))
                .then(() => text)
                .then(prune),
            );
          }
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreVary: true })),
    );
    return;
  }
  // ignoreVary: mõni server (nt vite preview) saadab „Vary: Origin" ja siis ei leiaks vahemälu faili võrguta üles.
  e.respondWith(
    caches.match(req, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
