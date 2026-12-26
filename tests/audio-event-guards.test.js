const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

const html=fs.readFileSync('index.html','utf8');

test('audio unlock and empty media events cannot overwrite player state',()=>{
  assert.match(html,/audioEl\.addEventListener\('play',\(\)=>\{if\(!playbackState\.track\|\|!audioEl\.currentSrc\)return;/);
  assert.match(html,/audioEl\.addEventListener\('playing',\(\)=>\{if\(!playbackState\.track\|\|audioEl\.paused\|\|!audioEl\.currentSrc\)return;/);
  assert.match(html,/audioEl\.addEventListener\('pause',\(\)=>\{if\(window\.__qualityUpgrade&&window\.__qualityUpgrade\.requestId===playbackState\.requestId\)return;if\(!playbackState\.track\|\|!audioEl\.currentSrc\)return;/);
});

test('media errors during a new loading request are left to the active play resolver',()=>{
  assert.match(html,/if\(window\.__qualityUpgrade&&window\.__qualityUpgrade\.requestId===playbackState\.requestId\)return;\s*if\(!playbackState\.track\|\|!audioEl\.currentSrc\|\|playbackState\.status==='loading'\)return;/);
  assert.match(html,/audioEl\.addEventListener\('ended',\(\)=>\{\s*if\(!playbackState\.track\|\|!audioEl\.currentSrc\)return;/);
});

test('switching an existing track records a short ended-event guard window',()=>{
  assert.match(html,/async function switchSource\(\)\{\s*let r=rows\[cur\];if\(!r\|\|\(tab!='f'&&tab!='h'\)\)return;\s*window\.__switchAt=Date\.now\(\);/);
  assert.match(html,/Date\.now\(\)-\(window\.__switchAt\|\|0\)<3000/);
});
