const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const css=fs.readFileSync('styles.css','utf8');

test('player uses a responsive three-column desktop grid',()=>{
  assert.ok(css.includes('grid-template-columns:auto minmax(0,1fr) auto'));
  assert.ok(css.includes('#player.show{display:grid}'));
  assert.ok(css.includes('align-items:center'));
});

test('track information and progress use the middle player group',()=>{
  assert.ok(html.includes('<div class="qqMid">'));
  assert.ok(html.includes('class="qqInfo"'));
  assert.ok(css.includes('.qqMid{min-width:0;display:flex;flex-direction:column'));
  assert.ok(css.includes('#now{flex:0 1 auto;min-width:0;text-align:left}'));
  assert.ok(css.includes('#timeRow{margin-left:auto}'));
});

test('transport and action groups occupy separate player columns',()=>{
  assert.ok(html.includes('class="qqCtl"'));
  assert.ok(html.includes('class="qqRight"'));
  assert.ok(css.includes('.qqCtl{display:flex'));
  assert.ok(css.includes('.qqRight{display:flex'));
});

test('mobile player switches to a compact two-column layout with a second progress row',()=>{
  assert.ok(css.includes('@media (max-width:700px), (max-aspect-ratio:1/1)'));
  assert.ok(css.includes('#player{grid-template-columns:auto minmax(0,1fr)'));
  assert.ok(css.includes('.qqMid{grid-column:1/-1;grid-row:2'));
  assert.ok(css.includes('env(safe-area-inset-bottom)'));
});

test('transport buttons stay frameless and the progress controls remain thin',()=>{
  assert.ok(css.includes('#player button:hover'));
  assert.ok(css.includes('background:transparent'));
  assert.ok(css.includes('border:0'));
  assert.ok(css.includes('#seek,#vol{height:3px!important}'));
});

test('volume value stays inside the player and follows the track position',()=>{
  assert.ok(html.includes("var top=Math.max(-t.offsetHeight-8,pr.top-wr.top+2)"));
  assert.ok(html.includes("t.style.bottom='auto';t.style.top=top+'px'"));
  assert.ok(css.includes('#volVal{'));
});

test('quality labels retain distinct lossless and standard backgrounds',()=>{
  assert.ok(css.includes('#now .qualLossless'));
  assert.ok(css.includes('#now .qualNormal'));
  assert.ok(css.includes('background:rgba(49,194,124,.14)'));
  assert.ok(css.includes('background:rgba(255,255,255,.10)'));
});

test('stylesheet cache query points to the current external stylesheet',()=>{
  assert.match(html,/href="\.\/styles\.css\?v=\d+"/);
});
