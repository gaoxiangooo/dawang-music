const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

const html=fs.readFileSync('index.html','utf8');
const match=html.match(/<style id="adaptive-layout-v3">([\\s\\S]*?)<\\/style>/);
const css=match&&match[1]||'';

test('adaptive layout stylesheet exists and has balanced rules',()=>{
  assert.ok(match,'adaptive layout stylesheet is missing');
  assert.equal((css.match(/{/g)||[]).length,(css.match(/}/g)||[]).length);
});

test('phone results use compact two-row cards without dropping song metadata',()=>{
  assert.match(css,/@media \\(max-width:760px\\)/);
  assert.match(css,/grid-template-columns:minmax\\(0,1fr\\) minmax\\(0,\\.8fr\\) auto auto/);
  assert.match(css,/td:nth-child\\(2\\)[\\s\\S]*?grid-column:1;grid-row:2/);
  assert.match(css,/td:nth-child\\(3\\)[\\s\\S]*?grid-column:2;grid-row:2/);
  assert.match(css,/td:nth-child\\(4\\)[\\s\\S]*?grid-column:3/);
  assert.match(css,/td:nth-child\\(5\\)[\\s\\S]*?grid-column:4/);
  assert.match(css,/grid-template-columns:minmax\\(0,1fr\\) minmax\\(0,\\.8fr\\) auto/);
});

test('mobile player keeps cover, current track, controls, time, and seek visible',()=>{
  assert.match(css,/#cover\\{display:block!important/);
  assert.match(css,/#now\\{display:block!important/);
  assert.match(css,/#ctl\\{[\\s\\S]*?grid-column:1\\/-1/);
  assert.match(css,/#timeRow\\{position:static!important/);
  assert.match(css,/#seek\\{flex:2 1 0!important/);
});

test('mobile landscape and desktop retain separate layout rules',()=>{
  assert.match(css,/@media \\(orientation:landscape\\) and \\(max-height:600px\\)/);
  assert.match(css,/@media \\(min-width:761px\\)/);
  assert.match(css,/#wrap table\\{width:100%;table-layout:fixed\\}/);
});

test('top controls keep equal-height tabs and full-width active fill',()=>{
  assert.match(css,/nav button\\{height:100%!important;min-height:0!important/);
  assert.match(css,/nav button\\.on\\{background:rgba\\(49,194,124,\\.22\\)!important/);
});
