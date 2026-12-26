const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const css=html.match(/<style id="qq-player-layout-v5">([\\s\\S]*?)<\\/style>/)?.[1]||'';

test('QQ web player keeps the cover before title and artist metadata',()=>{
  const player=html.slice(html.indexOf('id="player"'),html.indexOf('<audio id="audio"'));
  assert.ok(player.indexOf('id="cover"')<player.indexOf('id="now"'));
  assert.ok(player.indexOf('id="now"')<player.indexOf('id="playerArtist"'));
  for(const id of ['prevSong','play','nextSong','mode','pfav','pdown','mute','seek','vol']) assert.ok(player.includes('id="'+id+'"'));
});

test('transport order follows the web player: previous, play, next, mode',()=>{
  assert.match(css,/#player #ctl>#prevSong\\{order:1/);
  assert.match(css,/#player #ctl>#play\\{order:2/);
  assert.match(css,/#player #ctl>#nextSong\\{order:3/);
  assert.match(css,/#player #ctl>#mode\\{order:4/);
});

test('mobile bar grows for safe-area insets instead of clipping controls',()=>{
  assert.match(css,/@media\\(max-width:760px\\)/);
  assert.match(css,/height:auto!important;min-height:clamp/);
  assert.match(css,/calc\\(6px \\+ env\\(safe-area-inset-bottom\\)\\)/);
  assert.match(css,/@media\\(orientation:landscape\\) and \\(max-height:600px\\)/);
});

test('seek timeline has a full touch target while retaining a thin visual track',()=>{
  assert.match(css,/#player #seek\\{[\\s\\S]*?height:24px!important/);
  assert.match(css,/#player #seek::-webkit-slider-runnable-track\\{height:3px/);
  assert.match(css,/touch-action:pan-y/);
});

test('all player buttons remain frameless and warm white on hover and focus',()=>{
  assert.match(css,/#player button:hover[\\s\\S]*?color:#f5f1e8!important/);
  assert.match(css,/background:transparent!important;border:0!important/);
  assert.match(css,/outline:0!important;border-radius:0!important;box-shadow:none!important/);
});
