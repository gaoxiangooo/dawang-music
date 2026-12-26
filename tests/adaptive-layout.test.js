const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('<style id="adaptive-layout-v3">');
const end = start < 0 ? -1 : html.indexOf('</style>', start);
const css = start >= 0 && end >= 0 ? html.slice(start, end + 8) : '';
const styles = [];
for (let pos = 0; (pos = html.indexOf('<style', pos)) >= 0;) {
  const openEnd = html.indexOf('>', pos);
  const close = html.indexOf('</style>', openEnd);
  if (openEnd < 0 || close < 0) break;
  styles.push([null, html.slice(pos + 6, openEnd), html.slice(openEnd + 1, close)]);
  pos = close + 8;
}

test('adaptive layout stylesheet exists and has balanced rules', () => {
  assert.ok(css, 'adaptive layout stylesheet is missing');
  assert.equal((css.match(/{/g) || []).length, (css.match(/}/g) || []).length);
});

test('phone and narrow landscape results use compact cards with all metadata', () => {
  assert.ok(css.includes('@media (max-width:760px), (orientation:landscape)'));
  assert.ok(css.includes('grid-template-columns:minmax(0,1fr) minmax(0,.8fr) auto auto'));
  assert.ok(css.includes('td:nth-child(2){grid-column:1;grid-row:2'));
  assert.ok(css.includes('padding-left:calc(2em + 5px)!important'));
  assert.ok(css.includes('td:nth-child(3){grid-column:2;grid-row:2'));
  assert.ok(html.includes("esc(r.album||'')"));
  assert.ok(!html.includes("esc(r.album||'—')"));
  assert.ok(css.includes('td:nth-child(4){'));
  assert.ok(css.includes('grid-column:3;grid-row:1/3'));
  assert.ok(css.includes('td:nth-child(5){'));
  assert.ok(css.includes('grid-column:4;grid-row:1/3'));
  assert.ok(css.includes('body.favTab'));
  assert.ok(css.includes('body.historyTab'));
});

test('QQ Music-style player uses cover-first metadata and consistent button geometry', () => {
  const player = styles.find(x => x[1].includes('qq-player-layout-v4'))?.[2] || '';
  assert.ok(player.includes('.qq-player-layout{'));
  assert.ok(player.includes('.qq-track{'));
  assert.ok(player.includes('#ctl{'));
  assert.ok(player.includes('.qq-player-progress{'));
  assert.ok(player.includes('.qq-player-actions{'));
  assert.ok(player.includes('#cover{'));
  assert.ok(player.includes('#now{'));
  assert.ok(player.includes('#playerArtist{'));
  assert.ok(player.includes('#seek{'));
  assert.ok(player.includes('#ctl>#play{'));
  assert.ok(player.includes('background:#31c27c'));
  assert.ok(player.includes('@media(max-width:760px)'));
  assert.ok(player.includes('@media(orientation:landscape) and (max-height:600px) and (max-width:1100px)'));
  assert.ok(html.indexOf('id="cover"') < html.indexOf('id="now"'));
  assert.ok(html.indexOf('id="now"') < html.indexOf('id="playerArtist"'));
  assert.ok(html.includes('$("playerArtist").textContent=r.artist||""'));
});

test('mobile landscape and desktop retain separate sizing rules', () => {
  assert.ok(css.includes('@media (orientation:landscape) and (max-height:600px) and (max-width:1100px)'));
  assert.ok(css.includes('@media (min-width:761px)'));
  assert.ok(css.includes('#wrap table{width:100%;table-layout:fixed}'));
});

test('top controls keep equal-height tabs and full-width active fill', () => {
  assert.ok(css.includes('nav button{height:100%!important;min-height:0!important'));
  assert.ok(css.includes('nav button.on{background:rgba(49,194,124,.22)!important'));
  assert.ok(css.includes('#tools button{height:100%!important;min-height:0!important'));
});

test('search result favorite states use the same heart outline geometry', () => {
  assert.ok(html.includes('class="heart-icon"'));
  assert.ok(html.includes("fill=\"'+(isFav(r)?'currentColor':'none')+'\""));
  assert.ok(html.includes('stroke="currentColor" stroke-width="1.8"'));
  assert.ok(!html.includes("isFav(r)?'♥':'♡'"));
});

test('phone portrait restores the compact song title size after landscape rotation', () => {
  assert.ok(css.includes('@media (max-width:760px) and (orientation:portrait)'));
  assert.ok(css.includes('#wrap tbody tr:not(:has(td[colspan]))>td:first-child .nm{font-size:.85rem!important}'));
});
