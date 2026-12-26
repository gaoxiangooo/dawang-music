const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');

test('table layout updates on row, body-state, and viewport changes without polling',()=>{
  assert.ok(html.includes('rowObserver.observe(tb,{childList:true,subtree:true})'));
  assert.ok(html.includes("bodyObserver.observe(document.body,{attributes:true,attributeFilter:['class']})"));
  assert.ok(html.includes("addEventListener('resize',viewportChanged,{passive:true})"));
  assert.ok(html.includes("addEventListener('orientationchange',viewportChanged,{passive:true})"));
  assert.ok(!html.includes("setInterval(()=>{let tb=document.querySelector('tbody'"));
});

test('responsive table column profiles remain intact',()=>{
  assert.ok(html.includes("history?['36%','18%','18%','18%','10%']"));
  assert.ok(html.includes("['36%','18%','20%','14%','12%']"));
  assert.ok(html.includes("['38%','20%','20%','12%','10%']"));
  assert.ok(html.includes("['20%','20%','20%','20%','20%']"));
});
