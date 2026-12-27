const CACHE_NAME='dawang-music-shell-v5';
const CORE_ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg'];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache=>cache.addAll(CORE_ASSETS))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key.startsWith('dawang-music-shell-')&&key!==CACHE_NAME).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;

  if(request.mode==='navigate'||url.pathname.endsWith('/index.html')){
    event.respondWith(
      fetch(new Request(request,{cache:'no-store'})).then(response=>{
        if(response.ok){
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));
        }
        return response;
      }).catch(()=>caches.match(request).then(cached=>cached||caches.match('./index.html')))
    );
    return;
  }

  if(url.pathname.endsWith('/styles.css')){
    const cacheKey=new Request(new URL('./styles.css',self.location.href).href);
    event.respondWith(
      fetch(new Request(request,{cache:'no-store'})).then(response=>{
        if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(cacheKey,copy))}
        return response;
      }).catch(()=>caches.match(cacheKey))
    );
    return;
  }

  if(['manifest.webmanifest','icon.svg'].some(name=>url.pathname.endsWith('/'+name))){
    event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
  }
});
