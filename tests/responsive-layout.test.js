const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const css=fs.readFileSync('styles.css','utf8');

test('viewport matrix covers portrait, landscape, and desktop sizing',()=>{
  for(const rule of ['@media(max-aspect-ratio:1/1)','@media(min-aspect-ratio:1001/1000)','@media (max-width:700px), (max-aspect-ratio:1/1)','@media (orientation:landscape) and (max-height:500px)']){
    assert.ok(css.includes(rule),'missing responsive rule: '+rule);
  }
});

test('search, tabs, and tools remain full-width and responsive',()=>{
  assert.ok(css.includes('header{width:100%}'));
  assert.ok(css.includes('nav{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;width:100%!important}'));
  assert.ok(css.includes('#tools{display:grid!important;grid-template-columns:repeat(4,1fr)!important;width:100%!important}'));
  assert.ok(css.includes('#tools button{min-height:44px!important}'));
});

test('layout containers can shrink without horizontal overflow',()=>{
  assert.ok(css.includes('#wrap{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;width:100%}'));
  assert.ok(css.includes('table{width:100%;border-collapse:collapse;table-layout:fixed}'));
  assert.ok(css.includes('min-width:0'));
  assert.ok(css.includes('env(safe-area-inset-bottom)'));
});

test('mobile player controls retain centered icon alignment',()=>{
  assert.ok(css.includes('#player button{'));
  assert.ok(css.includes('align-items:center'));
  assert.ok(css.includes('justify-content:center'));
  assert.ok(css.includes('.qqCtl{display:flex;align-items:center'));
});

test('desktop and tablet layout remains fluid instead of fixed-width',()=>{
  assert.ok(css.includes('main{position:fixed;inset:0;display:flex;flex-direction:column;margin:0 auto'));
  assert.ok(css.includes('width:min(96vw,170vh)'));
  assert.ok(css.includes('width:100vw'));
});
