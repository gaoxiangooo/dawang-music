const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');

test('JOOX search remains part of the existing multi-source search pipeline',()=>{
  assert.ok(html.includes("https://apicx.asia/api/joox_music?msg="));
  assert.ok(html.includes("source:'JOOX'"));
  assert.ok(html.includes("token="));
  assert.ok(html.includes("&br=4"));
});

test('JOOX playback resolution remains intact',()=>{
  assert.ok(html.includes("if(r.joox){let jj=await fetchJsonT('https://apicx.asia/api/joox_music?msg='"));
  assert.ok(html.includes("&n='+r.joox+'&token="));
  assert.ok(html.includes("let pl=jj.data&&jj.data['播放链接']"));
  assert.ok(html.includes("throw new Error('JOOX无播放链接')"));
});

test('JSON request helper preserves HTTP error handling and JSON decoding',()=>{
  assert.match(html,/async function fetchJsonT\(u,ms\)\{let r=await fetch\(u\);if\(!r\.ok\)throw new Error\('HTTP '\+r\.status\);return r\.json\(\)\}/);
});
