const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');

test('audio events keep the visible play control synchronized',()=>{
  assert.ok(html.includes("audioEl.addEventListener('play',()=>{$('play').innerHTML=ICON.pause})"));
  assert.ok(html.includes("audioEl.addEventListener('pause',()=>{$('play').innerHTML=ICON.play})"));
  assert.ok(html.includes("audioEl.addEventListener('error',()=>{$('play').innerHTML=ICON.play})"));
  assert.ok(html.includes("audioEl.addEventListener('playing',()=>{$('play').innerHTML=ICON.pause"));
});

test('successful playback records history from the active track',()=>{
  assert.ok(html.includes("audioEl.addEventListener('playing',()=>{$('play').innerHTML=ICON.pause;if(cur>=0&&rows[cur])recordHistory(rows[cur])})"));
  assert.ok(html.includes('function recordHistory(r)'));
});

test('source switching leaves the current source untouched when no alternative exists',()=>{
  const start=html.indexOf('async function switchSource()');
  const end=html.indexOf('\n}',start);
  const fn=html.slice(start,end);
  assert.ok(fn.includes("if(!sorted.length){toast('没有其他可用音源');return}"));
  assert.ok(fn.indexOf('if(!sorted.length)')<fn.indexOf('for(let c of sorted)'));
  assert.ok(fn.includes('if(requestId!==playSeq)return'));
});
