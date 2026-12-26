const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const css=html.match(/<style id="qq-player-layout-v5">([\s\S]*?)<\/style>/)?.[1]||'';

test('QQ web player keeps the cover before title and artist metadata',()=>{
  const player=html.slice(html.indexOf('id="player"'),html.indexOf('<audio id="audio"'));
  assert.ok(player.indexOf('id="cover"')<player.indexOf('id="now"'));
  assert.ok(player.indexOf('id="now"')<player.indexOf('id="playerArtist"'));
  for(const id of ['prevSong','play','nextSong','mode','pfav','pdown','mute','seek','vol']) assert.ok(player.includes('id="'+id+'"'));
});

test('transport order follows previous, play, next, then playback mode',()=>{
  assert.ok(css.includes('#player #ctl>#prevSong{order:1'));
  assert.ok(css.includes('#player #ctl>#play{order:2'));
  assert.ok(css.includes('#player #ctl>#nextSong{order:3'));
  assert.ok(css.includes('#player #ctl>#mode{order:4'));
});

test('mobile bar grows for safe-area insets instead of clipping controls',()=>{
  assert.ok(css.includes('@media(max-width:760px)'));
  assert.ok(css.includes('height:auto!important;min-height:clamp'));
  assert.ok(css.includes('calc(6px + env(safe-area-inset-bottom))'));
  assert.ok(css.includes('@media(orientation:landscape) and (max-height:600px)'));
});

test('seek timeline has a full touch target while retaining a thin visual track',()=>{
  assert.ok(css.includes('#player #seek{'));
  assert.ok(css.includes('height:24px!important'));
  assert.ok(css.includes('#player #seek::-webkit-slider-runnable-track{height:3px'));
  assert.ok(css.includes('touch-action:pan-y'));
});

test('all player buttons remain frameless and warm white on hover and focus',()=>{
  assert.ok(css.includes('#player button:hover'));
  assert.ok(css.includes('color:#f5f1e8!important'));
  assert.ok(css.includes('background:transparent!important;border:0!important'));
  assert.ok(css.includes('outline:0!important;border-radius:0!important;box-shadow:none!important'));
});
