const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const css=fs.readFileSync('styles.css','utf8');

test('shared button styling covers the current page control groups',()=>{
  for(const selector of ['header button','nav button','#tools button','#player button','#fold','#syncBox button']){
    assert.ok(html.includes(selector)||css.includes(selector),'missing button group: '+selector);
  }
});

test('player controls remain frameless and warm white during interaction',()=>{
  assert.ok(css.includes('#player button:hover'));
  assert.ok(css.includes('#player button:focus-visible'));
  assert.ok(css.includes('color:#f5efe4'));
  assert.ok(css.includes('background:transparent'));
  assert.ok(css.includes('border:0'));
  assert.ok(css.includes('box-shadow:none'));
});

test('button and icon dimensions adapt to viewport size',()=>{
  assert.ok(css.includes('clamp('));
  assert.ok(css.includes('@media(max-aspect-ratio:1/1)'));
  assert.ok(css.includes('@media (max-width:700px), (max-aspect-ratio:1/1)'));
  assert.ok(css.includes('@media (orientation:landscape) and (max-height:500px)'));
});

test('all primary controls and playback handlers remain present',()=>{
  for(const id of ['go','prevSong','play','nextSong','mode','pfav','pdown','mute','syncNas','syncGh','fold']){
    assert.ok(html.includes('id="'+id+'"'),'missing control: '+id);
  }
  for(const token of ['function switchSource()','function play(i)','function toggleFav(r)','function muteControl()']){
    assert.ok(html.includes(token),'missing handler: '+token);
  }
});

test('favorite state uses red for saved tracks and white for unsaved tracks',()=>{
  assert.ok(html.includes("isFav(r)?'#e5484d':'#fff'"));
});
