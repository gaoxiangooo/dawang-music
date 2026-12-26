const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

const html=fs.readFileSync('index.html','utf8');
const css=fs.readFileSync('styles.css','utf8');
const styles=[...html.matchAll(/<style([^>]*)>([\\s\\S]*?)<\\/style>/gi)];
const responsive=styles.find(x=>x[1].includes('responsive-layout-v2'))?.[2]||'';
const mobile=styles.find(x=>x[1].includes('mobile-layout-refinement'))?.[2]||'';
const landscape=styles.find(x=>x[1].includes('mobile-landscape-alignment'))?.[2]||'';

test('viewport matrix has portrait, landscape, small-phone, tablet, and desktop rules',()=>{
  const all=css+'\\n'+styles.map(x=>x[2]).join('\\n');
  const required=[
    '@media(max-width:760px)',
    '@media(max-width:380px)',
    '@media(min-width:761px)',
    '@media(max-height:520px) and (min-width:761px)',
    '@media (orientation:landscape) and (max-height:600px) and (max-width:1100px)',
    '@media (max-width:760px) and (orientation:portrait)'
  ];
  for(const rule of required)assert.ok(all.includes(rule),'missing responsive rule: '+rule);
});

test('search, tabs, and tools rows keep equal heights on mobile',()=>{
  assert.match(mobile,/#kw,#go\\{height:36px!important/);
  assert.match(mobile,/nav button\\{height:36px!important/);
  assert.match(mobile,/#tools button\\{height:36px!important/);
  assert.match(mobile,/@media\\(max-width:380px\\)[\\s\\S]*?#kw,#go\\{height:34px!important/);
  assert.match(mobile,/@media\\(max-width:380px\\)[\\s\\S]*?nav button\\{height:34px!important/);
  assert.match(mobile,/@media\\(max-width:380px\\)[\\s\\S]*?#tools button\\{height:34px!important/);
  assert.match(responsive,/header input,header button,nav button,#tools button\\{[^}]*min-height:var\\(--control-h\\)/);
});

test('layout containers can shrink without horizontal overflow',()=>{
  assert.match(responsive,/html,body\\{width:100%;min-width:0/);
  assert.match(responsive,/main\\{width:100%;max-width:1800px;height:100dvh/);
  assert.match(responsive,/#wrap\\{flex:1 1 0;min-height:0;width:100%;overflow:auto/);
  assert.match(mobile,/#wrap\\{overflow-x:hidden!important/);
  assert.match(mobile,/#wrap table\\{width:100%!important;min-width:0!important;max-width:100%!important;table-layout:fixed!important/);
  assert.ok(responsive.includes('env(safe-area-inset-top)')||responsive.includes('env(safe-area-inset-bottom)'));
});

test('mobile landscape controls have centered icon alignment',()=>{
  assert.match(landscape,/#go\\{[\\s\\S]*?align-items:center/);
  assert.match(landscape,/#mute\\{[\\s\\S]*?align-items:center/);
  assert.match(landscape,/#ctl>button\\{[\\s\\S]*?align-items:center/);
  assert.match(landscape,/#ctl>#play svg\\{[\\s\\S]*?width:1.4em/);
});

test('desktop and tablet layout remains fluid instead of fixed-width',()=>{
  assert.match(responsive,/main\\{width:100%;max-width:1800px/);
  assert.match(responsive,/@media\\(min-width:761px\\)[\\s\\S]*?main\\{padding-left:clamp/);
  assert.match(responsive,/#tools\\{grid-template-columns:repeat\\(4,minmax\\(0,1fr\\)\\)/);
});
