const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const css=fs.readFileSync('styles.css','utf8');

test('table layout reacts to content, body state, and viewport changes without polling',()=>{
  assert.ok(html.includes('new MutationObserver(updateTableLayout)'));
  assert.ok(html.includes("bodyObserver.observe(document.body,{attributes:true,attributeFilter:['class']})"));
  assert.ok(html.includes("listObserver.observe(tbody,{childList:true,subtree:true})"));
  assert.ok(html.includes("addEventListener('resize',updateTableLayout,{passive:true})"));
  assert.ok(html.includes("addEventListener('orientationchange',updateTableLayout,{passive:true})"));
  assert.doesNotMatch(html,/setInterval\(\(\)=>\{let tb=document\.querySelector\('tbody'/);
});

test('favorite and history playback resolve available sources dynamically',()=>{
  assert.ok(html.includes('async function playFav(r,requestId)'));
  assert.ok(html.includes('let jobs=await favCandidates(r)'));
  assert.ok(html.includes('if(!started){started=true;'));
  assert.ok(html.includes("else if(c.flac&&r.quality!=='FLAC')"));
  assert.ok(html.includes('if(tab==\'f\'||tab==\'h\'){await playFav(r,requestId);return}'));
});

test('recent-played records contain only song title and artist',()=>{
  const start=html.indexOf('function recordHistory(r)');
  const end=html.indexOf('\n',start);
  const recorder=html.slice(start,end);
  assert.ok(recorder.includes("h.unshift({name:String(r.name),artist:String(r.artist||'')})"));
  assert.doesNotMatch(recorder,/source|album|playedAt/);
  const readStart=html.indexOf('function playHistory()');
  const readEnd=html.indexOf('\n',readStart);
  const reader=html.slice(readStart,readEnd);
  assert.ok(reader.includes("({name:String(x.name),artist:String(x.artist||'')})"));
  assert.doesNotMatch(reader,/source|album|playedAt/);
});

test('legacy history metadata is normalized when old records are read',()=>{
  assert.ok(html.includes('if(JSON.stringify(raw)!==JSON.stringify(clean))localStorage.setItem'));
});

test('responsive table column profiles remain intact',()=>{
  assert.ok(html.includes('col:nth-child(1){width:38%}'));
  assert.ok(html.includes('col:nth-child(2){width:20%}'));
  assert.ok(html.includes('col:nth-child(1){width:36%}'));
  assert.ok(html.includes('col:nth-child(2){width:18%}'));
  assert.ok(html.includes('table.emptyHead col{width:20%}'));
});
