const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const css=html.match(/<style id="qq-button-system-v1">([\s\S]*?)<\/style>/)?.[1]||'';

test('QQ-inspired button system covers all existing control groups',()=>{
  for(const selector of ['header button','nav button','#tools button','#player #ctl>button','#player #mute','#fold','#syncBox button']){
    assert.ok(css.includes(selector),'missing button group: '+selector);
  }
});

test('button states include hover, active, focus, and disabled feedback',()=>{
  for(const token of [':hover',':active',':focus-visible',':disabled']){
    assert.ok(css.includes(token),'missing state: '+token);
  }
});

test('button dimensions scale across portrait, landscape, and desktop viewports',()=>{
  assert.match(css,/--qq-button-height:clamp/);
  assert.match(css,/@media\(max-width:760px\)/);
  assert.match(css,/@media\(orientation:landscape\) and \(max-height:600px\)/);
  assert.match(css,/prefers-reduced-motion/);
});

test('existing controls and playback logic remain present',()=>{
  for(const id of ['go','prevSong','play','nextSong','mode','pfav','pdown','mute','syncNas','syncGh','fold']){
    assert.match(html,new RegExp('id="'+id+'"'));
  }
  assert.ok(html.includes('function switchSource()'));
  assert.ok(html.includes('function play('));
  assert.ok(html.includes('function toggleFav('));
});

test('player hover and focus remain warm white without a frame or background',()=>{
  const playerHover=html.match(/<style id="qq-player-hover-neutral-v1">([\s\S]*?)<\/style>/)?.[1]||'';
  assert.ok(playerHover,'missing final player hover override');
  for(const selector of ['#player #ctl>button:hover','#player .qq-player-actions>button:hover','#player #mute:hover']){
    assert.ok(playerHover.includes(selector),'missing neutral hover selector: '+selector);
  }
  assert.match(playerHover,/color:#f5f1e8!important/);
  assert.match(playerHover,/background:transparent!important/);
  assert.match(playerHover,/border:0!important/);
  assert.match(playerHover,/#player #ctl>#play:hover[\s\S]*?color:#f5f1e8!important/);
  assert.match(playerHover,/#player #pfav[\s\S]*?color:#e5484d!important/);
});

test('primary play control stays warm white and has no frame or colored background',()=>{
  const playerHover=html.match(/<style id="qq-player-hover-neutral-v1">([\s\S]*?)<\/style>/)?.[1]||'';
  assert.match(playerHover,/#player #ctl>#play\{[\s\S]*?color:#f5f1e8!important/);
  assert.match(playerHover,/#player #ctl>#play\{[\s\S]*?background:transparent!important/);
  assert.match(playerHover,/#player #ctl>#play\{[\s\S]*?border:0!important/);
  assert.match(playerHover,/#player #ctl>#play\{[\s\S]*?border-radius:0!important/);
  assert.match(playerHover,/#player #ctl>#play:hover[\s\S]*?background:transparent!important/);
});
