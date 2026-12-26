const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const css=fs.readFileSync('styles.css','utf8');

test('page loads the external adaptive stylesheet with balanced CSS',()=>{
  assert.match(html,/<link rel="stylesheet" href="\.\/styles\.css\?v=[^"]+">/);
  assert.equal((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length);
  assert.doesNotMatch(css,/<style|<\/style>/);
});

test('portrait, desktop, and narrow-landscape layouts have separate responsive rules',()=>{
  assert.ok(css.includes('@media(max-aspect-ratio:1/1)'));
  assert.ok(css.includes('@media(min-aspect-ratio:1001/1000)'));
  assert.ok(css.includes('@media (max-width:700px), (max-aspect-ratio:1/1)'));
  assert.ok(css.includes('@media (orientation:landscape) and (max-height:500px)'));
  assert.ok(css.includes('env(safe-area-inset-bottom)'));
});

test('song table retains all metadata columns and responsive width profiles',()=>{
  assert.match(html,/<colgroup><col><col><col><col><col><\/colgroup>/);
  assert.match(html,/<th>歌曲<\/th><th>歌手<\/th><th>专辑<\/th><th>音源<\/th><th>收藏<\/th>/);
  assert.ok(html.includes('col:nth-child(1){width:38%}'));
  assert.ok(html.includes('col:nth-child(1){width:36%}'));
  assert.ok(html.includes('table.emptyHead col{width:20%}'));
});

test('search, favorites, and history tabs remain functional without legacy inline styles',()=>{
  for(const token of ['data-t="s"','data-t="f"','data-t="h"','function render()','function toggleFav(r)']){
    assert.ok(html.includes(token), 'missing page contract: '+token);
  }
  assert.ok(css.includes('nav button.on{background:rgba(49,194,124,.18)!important'));
});

test('portrait song text uses the compact font size',()=>{
  assert.ok(css.includes('@media(max-aspect-ratio:1/1){tbody td{font-size:.85rem!important}}'));
  assert.ok(css.includes('@media(max-aspect-ratio:1/1){tbody td *{font-size:.85rem!important}}'));
});

test('player DOM keeps cover, metadata, transport, progress, and actions in distinct groups',()=>{
  for(const token of ['id="cover"','class="qqCtl"','class="qqMid"','class="qqRight"','id="now"','id="timeRow"','id="seek"']){
    assert.ok(html.includes(token), 'missing player element: '+token);
  }
});
