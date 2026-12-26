const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const css=html.match(/<style id="qq-player-layout-v6">([\s\S]*?)<\/style>/)?.[1]||'';

test('player uses a real three-column, two-row CSS grid',()=>{
  assert.ok(css.includes('#player .qq-player-layout{'));
  assert.ok(css.includes('display:grid!important'));
  assert.ok(css.includes('grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)'));
  assert.ok(css.includes('grid-template-rows:minmax(0,1fr) 20px'));
});

test('track metadata is restored and laid out horizontally',()=>{
  assert.ok(css.includes('#player .qq-track{'));
  assert.ok(css.includes('display:flex!important'));
  assert.ok(css.includes('#player #cover{'));
  assert.ok(css.includes('display:block!important;visibility:visible!important'));
  assert.ok(css.includes('#player #now{'));
  assert.ok(css.includes('#player #playerArtist{'));
  assert.ok(css.includes('text-align:left!important'));
});

test('transport and action groups occupy separate grid columns',()=>{
  assert.ok(css.includes('grid-column:2!important;grid-row:1!important'));
  assert.ok(css.includes('#player .qq-player-actions{'));
  assert.ok(css.includes('grid-column:3!important;grid-row:1!important'));
  assert.ok(css.includes('#player .qq-player-progress{'));
  assert.ok(css.includes('grid-column:1/-1!important;grid-row:2!important'));
});

test('mobile layout has explicit compact dimensions and landscape overrides',()=>{
  assert.ok(css.includes('@media(max-width:760px)'));
  assert.ok(css.includes('min-height:70px!important'));
  assert.ok(css.includes('@media(orientation:landscape) and (max-height:600px)'));
  assert.ok(css.includes('env(safe-area-inset-bottom)'));
});

test('transport buttons stay frameless and progress track remains touchable',()=>{
  assert.ok(css.includes('#player button:hover'));
  assert.ok(css.includes('color:#f5f1e8!important;background:transparent!important;border:0!important'));
  assert.ok(css.includes('touch-action:pan-y!important'));
  assert.ok(css.includes('height:24px!important'));
});


test('mobile seek and volume sliders expose larger touch targets without thickening the visible tracks',()=>{
  const start=html.indexOf('<style id="qq-player-layout-v7">');
  const end=start<0?-1:html.indexOf('</style>',start);
  const touch=start>=0&&end>=0?html.slice(start,end):'';
  assert.ok(touch.includes('height:32px!important;min-height:32px!important'));
  assert.ok(touch.includes('height:28px!important;min-height:28px!important'));
  assert.ok(touch.includes('background-size:100% 2px!important'));
  assert.ok(touch.includes('touch-action:pan-y!important'));
});

test('mobile player reserves bottom safe-area space without squeezing the control rows',()=>{
  const start=html.indexOf('<style id="qq-player-layout-v7">');
  const end=start<0?-1:html.indexOf('</style>',start);
  const touch=start>=0&&end>=0?html.slice(start,end):'';
  assert.ok(touch.includes('min-height:calc(78px + env(safe-area-inset-bottom))!important'));
  assert.ok(touch.includes('min-height:calc(62px + env(safe-area-inset-bottom))!important'));
  assert.ok(touch.includes('grid-template-rows:minmax(36px,1fr) 24px!important'));
  assert.ok(touch.includes('grid-template-rows:minmax(30px,1fr) 24px!important'));
});

test('stylesheet cache-busting query is normalized for offline cache reads and writes',()=>{
  const worker=require('node:fs').readFileSync('sw.js','utf8');
  assert.ok(worker.includes("cacheUrl.search=''"));
  assert.ok(worker.includes("cacheUrl.hash=''"));
  assert.ok(worker.includes('cache.put(cacheRequest,copy)'));
  assert.ok(worker.includes('caches.match(cacheRequest)'));
  assert.ok(worker.includes("const CACHE_NAME='dawang-music-shell-v22'"));
});
