(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.PlayerCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  function createState(mode){
    const value=Number(mode);
    return {track:null,source:'',status:'idle',mode:Number.isInteger(value)&&value>=0&&value<=3?value:0,currentTime:0,duration:0,requestId:0,queue:[],queueIndex:-1};
  }
  function begin(state,track,queue,index){
    state.requestId++;
    state.track=track||null;
    state.source=track&&track.source||'';
    state.status='loading';
    state.currentTime=0;
    state.duration=0;
    state.queue=Array.isArray(queue)?queue.slice():(track?[track]:[]);
    state.queueIndex=Number.isInteger(index)?index:state.queue.indexOf(track);
    return state.requestId;
  }
  function isCurrent(state,requestId){return !!state&&state.requestId===requestId}
  function visibleIndex(state,rows,keyOf){
    if(!state||!state.track||!Array.isArray(rows))return -1;
    const key=typeof keyOf==='function'?keyOf:x=>x;
    const current=key(state.track);
    return rows.findIndex(item=>key(item)===current);
  }
  function setStatus(state,status){state.status=status;return state}
  function setSource(state,source){state.source=source||'';if(state.track)state.track.source=state.source;return state}
  function setProgress(state,currentTime,duration){
    state.currentTime=Number.isFinite(currentTime)&&currentTime>=0?currentTime:0;
    state.duration=Number.isFinite(duration)&&duration>=0?duration:0;
    return state;
  }
  function nextIndex(state,randomValue,manual){
    const queue=state&&state.queue||[],length=queue.length,index=state.queueIndex;
    if(!length||index<0||index>=length)return -1;
    if(state.mode===2&&length===1)return 0;
    if(state.mode===3&&!manual)return index;
    if(state.mode===2&&length>1){
      const value=Number.isFinite(randomValue)?Math.max(0,Math.min(.999999,randomValue)):.5;
      let next=Math.floor(value*(length-1));
      if(next>=index)next++;
      return next;
    }
    if(index+1<length)return index+1;
    return state.mode===1?0:-1;
  }
  function playFirstAvailable(jobs,attempt,isCurrent,onLateCandidate){
    const list=Array.isArray(jobs)?jobs:[];
    if(!list.length)return Promise.resolve(false);
    const current=typeof isCurrent==='function'?isCurrent:()=>true;
    return new Promise(resolve=>{
      let pending=list.length,started=false,finished=false,chain=Promise.resolve();
      list.forEach(job=>{
        Promise.resolve(job).then(candidate=>{
          chain=chain.then(async()=>{
            if(finished||!current())return;
            if(!started){
              let ok=false;
              try{ok=!!(await attempt(candidate))}catch(e){}
              if(ok&&!started){started=true;resolve(true)}
            }else if(typeof onLateCandidate==='function'){
              try{await onLateCandidate(candidate)}catch(e){}
            }
          });
          return chain;
        }).catch(()=>{}).finally(()=>{
          pending--;
          if(pending===0&&!started&&!finished){finished=true;resolve(false)}
        });
      });
    });
  }
  function previousIndex(state){
    const queue=state&&state.queue||[],length=queue.length,index=state.queueIndex;
    if(!length||index<0||index>=length)return -1;
    if(index>0)return index-1;
    return state.mode===1?length-1:-1;
  }
  return {createState,begin,isCurrent,visibleIndex,setStatus,setSource,setProgress,nextIndex,previousIndex,playFirstAvailable};
});
