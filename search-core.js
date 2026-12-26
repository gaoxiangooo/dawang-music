(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MusicSearchCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  function mergeResults(sourceResults,normalizeText){
    const normalize=typeof normalizeText==='function'?normalizeText:value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\\s\\p{P}\\p{S}]+/gu,'');
    const seenGlobal=new Set(),merged=[];
    for(let sourceIndex=0;sourceIndex<sourceResults.length;sourceIndex++){
      for(const item of sourceResults[sourceIndex]||[]){
        if(!item||!item.name)continue;
        const key=[item.name,item.artist||'',item.album||''].map(normalize).join('|');
        if(seenGlobal.has(key))continue;
        seenGlobal.add(key);
        merged.push(item);
      }
    }
    return merged;
  }
  return Object.freeze({mergeResults});
});
