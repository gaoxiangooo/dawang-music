const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');

test('table layout updates on row, body-state, and viewport changes without polling',()=>{
  assert.ok(html.includes('rowObserver.observe(tb,{childList:true,subtree:true})'));
  assert.ok(html.includes("bodyObserver.observe(document.body,{attributes:true,attributeFilter:['class']})"));
  assert.ok(html.includes("addEventListener('resize',viewportChanged,{passive:true})"));
  assert.ok(html.includes("addEventListener('orientationchange',viewportChanged,{passive:true})"));
  assert.ok(!html.includes("setInterval(()=>{let tb=document.querySelector('tbody'"));
});

test('favorite playback starts from first available source and can upgrade later',()=>{
  assert.ok(html.includes('upgradeFavoriteToLossless'));
  assert.ok(html.includes('c=>upgradeFavoriteToLossless(c,r,requestId,a)'));
  assert.ok(html.includes("toast('已自动升级到无损音质')"));
  assert.ok(html.includes('window.__qualityUpgrade.wantsPlay=!window.__qualityUpgrade.wantsPlay'));
  assert.ok(html.includes('window.__qualityUpgrade.requestId===playbackState.requestId'));
});

test('recent-played records persist only song title and artist',()=>{
  const start=html.indexOf('function recordHistory(r)');
  const end=html.indexOf('\n',start);
  const recorder=html.slice(start,end);
  assert.ok(recorder.includes("h.unshift({name:r.name,artist:r.artist||''})"));
  assert.doesNotMatch(recorder,/source|album|playedAt/);
  const readerStart=html.indexOf('function playHistory()');
  const readerEnd=html.indexOf('\n',readerStart);
  const reader=html.slice(readerStart,readerEnd);
  assert.ok(reader.includes("({name:String(x.name),artist:String(x.artist||'')})"));
  assert.doesNotMatch(reader,/source|album|playedAt/);
});

test('responsive table column profiles remain intact',()=>{
  assert.ok(html.includes("history?['36%','18%','18%','18%','10%']"));
  assert.ok(html.includes("['36%','18%','20%','14%','12%']"));
  assert.ok(html.includes("['38%','20%','20%','12%','10%']"));
  assert.ok(html.includes("['20%','20%','20%','20%','20%']"));
});
