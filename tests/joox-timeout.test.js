const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

const html=fs.readFileSync('index.html','utf8');

test('fetchJsonT supports requests without an application timeout',()=>{
  const start=html.indexOf('async function fetchJsonT(');
  const end=html.indexOf('\n',start);
  const helper=html.slice(start,end);
  assert.ok(helper.includes('ms!==null&&ms!==undefined&&Number(ms)>0'));
  assert.ok(helper.includes('hasTimeout?setTimeout('));
  assert.ok(helper.includes('hasTimeout?{signal:controller.signal}:{}'));
  assert.ok(helper.includes('if(timeout!==null)clearTimeout(timeout)'));
});

test('all JOOX search and playback resolution calls disable the fixed timeout',()=>{
  const calls=[...html.matchAll(/fetchJsonT\('https:\/\/apicx\.asia\/api\/joox_music/g)];
  const noTimeout=[...html.matchAll(/&br=4',null\)/g)];
  assert.equal(calls.length,4);
  assert.equal(noTimeout.length,4);
});

test('JOOX search results remain incremental while its request is pending',()=>{
  assert.ok(html.includes('Promise.allSettled(trackedJobs.slice(0,3))'));
  assert.ok(html.includes('正在等待 JOOX'));
  assert.ok(html.includes('trackedJobs[3].then('));
});
