const CACHE_NAME='dawang-music-shell-v22';
const CORE_ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg','./styles.css','./sync-core.js','./player-core.js','./text-utils.js','./search-core.js'];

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

  const cacheUrl=new URL(url.href);
  cacheUrl.search='';
  cacheUrl.hash='';
  const cacheRequest=new Request(cacheUrl.href,{method:'GET'});

  if(request.mode==='navigate'||url.pathname.endsWith('/index.html')){
    event.respondWith(
      fetch(request).then(response=>{
        if(response.ok){
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put(cacheRequest,copy));
        }
        return response;
      }).catch(()=>caches.match(cacheRequest).then(cached=>cached||caches.match(request)||caches.match('./index.html')))
    );
    return;
  }

  if(['manifest.webmanifest','icon.svg','styles.css','sync-core.js','player-core.js','text-utils.js','search-core.js'].some(name=>url.pathname.endsWith('/'+name))){
    event.respondWith(
      fetch(request).then(response=>{
        if(response.ok){
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put(cacheRequest,copy));
        }
        return response;
      }).catch(()=>caches.match(cacheRequest).then(cached=>cached||caches.match(request)))
    );
  }
});
