const test=require('node:test');
const assert=require('node:assert/strict');
const Player=require('../player-core.js');

test('new play request supersedes every older asynchronous request',()=>{
  const state=Player.createState();
  const first=Player.begin(state,{name:'A',source:'酷我'},[{name:'A'}],0);
  const second=Player.begin(state,{name:'B',source:'QQ'},[{name:'B'}],0);
  assert.equal(Player.isCurrent(state,first),false);
  assert.equal(Player.isCurrent(state,second),true);
  assert.equal(state.track.name,'B');
  assert.equal(state.status,'loading');
});

test('visible row can change without losing the active track or playback queue',()=>{
  const a={name:'A',artist:'X'},b={name:'B',artist:'Y'};
  const state=Player.createState();
  Player.begin(state,b,[a,b],1);
  assert.equal(Player.visibleIndex(state,[a,b],x=>x.name+'|'+x.artist),1);
  assert.equal(Player.visibleIndex(state,[a],x=>x.name+'|'+x.artist),-1);
  assert.deepEqual(state.queue.map(x=>x.name),['A','B']);
  assert.equal(state.track.name,'B');
});

test('order mode advances and stops at the end',()=>{
  const state=Player.createState(0);
  Player.begin(state,{name:'B'},[{name:'A'},{name:'B'}],1);
  assert.equal(Player.nextIndex(state),-1);
});

test('list-loop mode wraps to the first track and previous wraps to the last',()=>{
  const state=Player.createState(1);
  Player.begin(state,{name:'B'},[{name:'A'},{name:'B'}],1);
  assert.equal(Player.nextIndex(state),0);
  state.queueIndex=0;
  assert.equal(Player.previousIndex(state),1);
});

test('random mode chooses another track when possible',()=>{
  const state=Player.createState(2);
  Player.begin(state,{name:'B'},[{name:'A'},{name:'B'},{name:'C'}],1);
  assert.equal(Player.nextIndex(state,0),0);
  assert.equal(Player.nextIndex(state,.99),2);
});

test('single-track mode repeats automatically but manual next still advances',()=>{
  const state=Player.createState(3);
  Player.begin(state,{name:'A'},[{name:'A'},{name:'B'}],0);
  assert.equal(Player.nextIndex(state),0);
  assert.equal(Player.nextIndex(state,.5,true),1);
});

test('progress and source state stay explicit',()=>{
  const state=Player.createState();
  Player.begin(state,{name:'A',source:'酷我'},[{name:'A'}],0);
  Player.setSource(state,'QQ');
  Player.setProgress(state,35,180);
  Player.setStatus(state,'playing');
  assert.equal(state.track.source,'QQ');
  assert.equal(state.source,'QQ');
  assert.equal(state.currentTime,35);
  assert.equal(state.duration,180);
  assert.equal(state.status,'playing');
});

test('first resolved playable candidate starts without waiting for slower sources',async()=>{
  let resolveSlow;
  const slow=new Promise(resolve=>{resolveSlow=resolve});
  const played=[];
  const result=Player.playFirstAvailable([slow,Promise.resolve({source:'fast'})],async candidate=>{played.push(candidate.source);return true});
  assert.equal(await result,true);
  assert.deepEqual(played,['fast']);
  resolveSlow({source:'late'});
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(played,['fast']);
});

test('a failed early candidate allows the next available candidate to start',async()=>{
  const played=[];
  const result=await Player.playFirstAvailable([Promise.resolve({source:'first'}),Promise.resolve({source:'second'})],async candidate=>{played.push(candidate.source);return candidate.source==='second'});
  assert.equal(result,true);
  assert.deepEqual(played,['first','second']);
});

test('a stale playback request does not attempt any candidate',async()=>{
  const state=Player.createState();
  const requestId=Player.begin(state,{name:'A'},[],0);
  Player.begin(state,{name:'B'},[],0);
  let attempts=0;
  const result=await Player.playFirstAvailable([Promise.resolve({source:'first'})],async()=>{attempts++;return true},()=>Player.isCurrent(state,requestId));
  assert.equal(result,false);
  assert.equal(attempts,0);
});

test('a late candidate is delivered to the upgrade handler after first playback starts',async()=>{
  let resolveLate;
  const late=new Promise(resolve=>{resolveLate=resolve});
  const attempted=[],upgraded=[];
  const started=await Player.playFirstAvailable([Promise.resolve({source:'fast'}),late],async c=>{attempted.push(c.source);return true},()=>true,async c=>{upgraded.push(c.source)});
  assert.equal(started,true);
  assert.deepEqual(attempted,['fast']);
  resolveLate({source:'lossless',flac:true});
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(upgraded,['lossless']);
});

test('late candidate is ignored when playback request is no longer current',async()=>{
  let resolveLate;
  const late=new Promise(resolve=>{resolveLate=resolve});
  const state=Player.createState();
  const id=Player.begin(state,{name:'A'},[],0);
  await Player.playFirstAvailable([Promise.resolve({source:'fast'}),late],async()=>true,()=>Player.isCurrent(state,id),async c=>{throw new Error('must not upgrade stale track')});
  Player.begin(state,{name:'B'},[],0);
  resolveLate({source:'lossless',flac:true});
  await new Promise(resolve=>setImmediate(resolve));
});

test('random mode repeats when the queue contains only one track',()=>{
  const state=Player.createState(2);
  Player.begin(state,{name:'A'},[{name:'A'}],0);
  assert.equal(Player.nextIndex(state),0);
});
