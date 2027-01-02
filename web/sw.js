
// ConjuLibre. All application files are bundled locally; only the explicit allowlist is cached.
const CACHE = 'conjulibre-1dbb313e68a11fee';
const ROOT = new URL('./', self.registration.scope).href;
const ASSETS = [
  "./",
  "./apple-touch-icon.png",
  "./assets/fonts/nunito-400.woff",
  "./assets/fonts/nunito-700.woff",
  "./assets/tour/es/reference.png",
  "./assets/tour/es/settings.png",
  "./assets/tour/es/study.png",
  "./assets/tour/es/verbs.png",
  "./assets/tour/fr/reference.png",
  "./assets/tour/fr/settings.png",
  "./assets/tour/fr/study.png",
  "./assets/tour/fr/verbs.png",
  "./assets/tour/it/reference.png",
  "./assets/tour/it/settings.png",
  "./assets/tour/it/study.png",
  "./assets/tour/it/verbs.png",
  "./data/families.js",
  "./data/french.js",
  "./data/grammar-levels.js",
  "./data/italian.js",
  "./data/licenses.js",
  "./data/pronominal.js",
  "./data/tour-images.js",
  "./data/verb-examples-fr.js",
  "./data/verb-examples-it.js",
  "./data/verb-examples.js",
  "./data/verb-levels.js",
  "./data/verbs.js",
  "./data/vocabulary-themes.js",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable.png",
  "./icons/aqua-192.png",
  "./icons/aqua-apple.png",
  "./icons/aqua-maskable.png",
  "./icons/es-aqua-192.png",
  "./icons/es-aqua-apple.png",
  "./icons/es-aqua-maskable.png",
  "./icons/es-flat-192.png",
  "./icons/es-flat-apple.png",
  "./icons/es-flat-maskable.png",
  "./icons/fr-aqua-192.png",
  "./icons/fr-aqua-apple.png",
  "./icons/fr-aqua-maskable.png",
  "./icons/fr-flat-192.png",
  "./icons/fr-flat-apple.png",
  "./icons/fr-flat-maskable.png",
  "./icons/it-aqua-192.png",
  "./icons/it-aqua-apple.png",
  "./icons/it-aqua-maskable.png",
  "./icons/it-flat-192.png",
  "./icons/it-flat-apple.png",
  "./icons/it-flat-maskable.png",
  "./js/app-icon.js",
  "./js/breakdown.js",
  "./js/conjugation-fr.js",
  "./js/conjugation-it.js",
  "./js/conjugation.js",
  "./js/deck-csv.js",
  "./js/deck-editor.js",
  "./js/deck-history.js",
  "./js/history.js",
  "./js/i18n.js",
  "./js/navigation-and-practice.js",
  "./js/offline.js",
  "./js/reference-and-library.js",
  "./js/regular-reference.js",
  "./js/settings.js",
  "./js/startup.js",
  "./js/state-and-review.js",
  "./js/study-french.js",
  "./js/study-italian.js",
  "./js/study-language.js",
  "./js/study-sets.js",
  "./js/themes.js",
  "./js/tour.js",
  "./js/verb-examples-fr.js",
  "./js/verb-examples-it.js",
  "./js/verb-examples.js",
  "./js/word-search.js",
  "./locales/de/examples.js",
  "./locales/de/french-examples.js",
  "./locales/de/french-reference.js",
  "./locales/de/french-vocabulary.js",
  "./locales/de/french.js",
  "./locales/de/italian-examples.js",
  "./locales/de/italian-reference.js",
  "./locales/de/italian-vocabulary.js",
  "./locales/de/italian.js",
  "./locales/de/messages.js",
  "./locales/de/reference.js",
  "./locales/de/sentences.js",
  "./locales/de/verb-glosses.js",
  "./locales/de/vocabulary.js",
  "./locales/en/examples.js",
  "./locales/en/french-examples.js",
  "./locales/en/french-reference.js",
  "./locales/en/french-vocabulary.js",
  "./locales/en/french.js",
  "./locales/en/italian-examples.js",
  "./locales/en/italian-reference.js",
  "./locales/en/italian-vocabulary.js",
  "./locales/en/italian.js",
  "./locales/en/messages.js",
  "./locales/en/reference.js",
  "./locales/en/sentences.js",
  "./locales/en/verb-glosses.js",
  "./locales/en/vocabulary.js",
  "./locales/es/french-examples.js",
  "./locales/es/french-reference.js",
  "./locales/es/french-vocabulary.js",
  "./locales/es/french.js",
  "./locales/es/italian-examples.js",
  "./locales/es/italian-reference.js",
  "./locales/es/italian-vocabulary.js",
  "./locales/es/italian.js",
  "./locales/es/messages.js",
  "./locales/es/sentences.js",
  "./locales/es/vocabulary.js",
  "./locales/fr/examples.js",
  "./locales/fr/french-vocabulary.js",
  "./locales/fr/french.js",
  "./locales/fr/italian-examples.js",
  "./locales/fr/italian-reference.js",
  "./locales/fr/italian-vocabulary.js",
  "./locales/fr/italian.js",
  "./locales/fr/messages.js",
  "./locales/fr/reference.js",
  "./locales/fr/sentences.js",
  "./locales/fr/verb-glosses.js",
  "./locales/fr/vocabulary.js",
  "./locales/it/examples.js",
  "./locales/it/french-examples.js",
  "./locales/it/french-reference.js",
  "./locales/it/french-vocabulary.js",
  "./locales/it/french.js",
  "./locales/it/italian-vocabulary.js",
  "./locales/it/italian.js",
  "./locales/it/messages.js",
  "./locales/it/reference.js",
  "./locales/it/sentences.js",
  "./locales/it/verb-glosses.js",
  "./locales/it/vocabulary.js",
  "./manifest-aqua.webmanifest",
  "./manifest-es-aqua.webmanifest",
  "./manifest-es-flat.webmanifest",
  "./manifest-fr-aqua.webmanifest",
  "./manifest-fr-flat.webmanifest",
  "./manifest-it-aqua.webmanifest",
  "./manifest-it-flat.webmanifest",
  "./manifest.webmanifest",
  "./styles.css"
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      for (const asset of ASSETS) {
        const url = new URL(asset, ROOT).href;
        const response = await fetch(url,{cache:'reload',credentials:'same-origin'});
        if(!response.ok||new URL(response.url||url).origin!==new URL(ROOT).origin) throw new Error('Could not cache '+asset);
        if(asset==='./' && !(await response.clone().text()).includes('data-conjulibre-pwa="1.0"')) throw new Error('App shell unavailable');
        const contentType=response.headers.get('content-type')||'';
        if(asset.endsWith('.js')&&!/(?:java|ecma)script/i.test(contentType)) throw new Error('Script unavailable');
        if(asset.endsWith('.css')&&!contentType.includes('text/css')) throw new Error('Styles unavailable');
        if(asset.endsWith('.woff')){const bytes=await response.clone().arrayBuffer();if(new DataView(bytes).byteLength<4||new DataView(bytes).getUint32(0)!==0x774f4646) throw new Error('Font unavailable');}
        if(asset.endsWith('.png') && !(response.headers.get('content-type')||'').includes('image/')) throw new Error('Icon unavailable');
        if(asset.endsWith('.webmanifest')) { const m = await response.clone().json(); if(m.short_name!=='ConjuLibre') throw new Error('Manifest unavailable'); }
        await cache.put(url,response);
      }
      // First install may take control immediately. On upgrades, wait for the
      // old clients to close, or for the user to tap Restart, so one page cannot mix two sets of source files.
      if(!self.registration.active) await self.skipWaiting();
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
// The page sends this only when the user taps Restart, and then reloads itself.
self.addEventListener('message', event => {
  if(event.data==='activate-update') self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for(const key of await caches.keys()) if(key.startsWith('conjulibre-') && key!==CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if(event.request.method!=='GET')return;
  const url = new URL(event.request.url);
  if(url.origin!==new URL(ROOT).origin)return;
  // Only serve the app root and its own bundled resources. Never cache login or external pages.
  if(event.request.mode==='navigate' && (url.pathname===new URL(ROOT).pathname||url.pathname===new URL('index.html',ROOT).pathname)){
    event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(ROOT))||fetch(event.request);})());
    return;
  }
  const allowed=ASSETS.slice(1).map(a=>new URL(a,ROOT).href);
  if(allowed.includes(url.href)){
    event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(url.href))||fetch(event.request);})());
  }
});
