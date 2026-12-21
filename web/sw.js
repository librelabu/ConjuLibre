
// ConjuLibre. All conjugations, glosses and UI are bundled in the one HTML document.
const CACHE = 'conjulibre-4b594abd4341ce85';
const ROOT = new URL('./', self.registration.scope).href;
const ASSETS = ['./','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png','./icon-maskable.png'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      for (const asset of ASSETS) {
        const url = new URL(asset, ROOT).href;
        const response = await fetch(url,{cache:'reload',credentials:'same-origin'});
        if(!response.ok||new URL(response.url||url).origin!==new URL(ROOT).origin) throw new Error('Could not cache '+asset);
        if(asset==='./' && !(await response.clone().text()).includes('data-conjulibre-pwa="1.0"')) throw new Error('App shell unavailable');
        if(asset.endsWith('.png') && !(response.headers.get('content-type')||'').includes('image/')) throw new Error('Icon unavailable');
        if(asset.endsWith('.webmanifest')) { const m = await response.clone().json(); if(m.short_name!=='ConjuLibre') throw new Error('Manifest unavailable'); }
        await cache.put(url,response);
      }
      await self.skipWaiting();
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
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
