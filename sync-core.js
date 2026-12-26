(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MusicSyncCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const cleanText=value=>String(value??'').normalize('NFKC').trim().replace(/\\s+/g,' ').toLocaleLowerCase();
  const time=value=>{
    if(typeof value==='number'&&Number.isFinite(value))return value;
    const parsed=value?Date.parse(value):0;
    return Number.isFinite(parsed)?parsed:0;
  };
  function favoriteKey(item){
    const title=item&&(item.title||item.name||item.song)||'';
    const artist=item&&(item.artist||item.singer)||'';
    const album=item&&item.album||'';
    return 'song-'+[title,artist,album].map(cleanText).join('|');
  }
  function normalizeFavorite(item){
    if(!item||typeof item!=='object')return null;
    const name=String(item.name||item.title||item.song||'').trim();
    if(!name)return null;
    return {uid:favoriteKey(item),name,artist:String(item.artist||item.singer||'').trim(),album:String(item.album||'').trim(),addedAt:String(item.addedAt||item.createdAt||'')};
  }
  function normalizeTombstone(item){
    if(!item)return null;
    if(typeof item==='string')return {uid:item,title:'',artist:'',album:'',deletedAt:''};
    if(typeof item!=='object')return null;
    const title=String(item.title||item.name||item.song||'').trim();
    const uid=title?favoriteKey(item):String(item.uid||item.id||'');
    if(!uid)return null;
    return {uid,title,artist:String(item.artist||item.singer||'').trim(),album:String(item.album||'').trim(),deletedAt:String(item.deletedAt||item.deleted_at||'')};
  }
  function preferNewest(a,b,field){
    const ta=time(a[field]),tb=time(b[field]);
    if(tb>ta)return b;
    if(tb<ta)return a;
    return JSON.stringify(b)>JSON.stringify(a)?b:a;
  }
  function mergeFavorites(localList,remoteList,localDeletedList,remoteDeletedList){
    const favorites=new Map(),tombstones=new Map();
    for(const raw of [...(Array.isArray(remoteList)?remoteList:[]),...(Array.isArray(localList)?localList:[])]){
      const item=normalizeFavorite(raw);
      if(!item)continue;
      favorites.set(item.uid,favorites.has(item.uid)?preferNewest(favorites.get(item.uid),item,'addedAt'):item);
    }
    for(const raw of [...(Array.isArray(remoteDeletedList)?remoteDeletedList:[]),...(Array.isArray(localDeletedList)?localDeletedList:[])]){
      const item=normalizeTombstone(raw);
      if(!item)continue;
      tombstones.set(item.uid,tombstones.has(item.uid)?preferNewest(tombstones.get(item.uid),item,'deletedAt'):item);
    }
    const deletedFavorites=[...tombstones.values()];
    const kept=[...favorites.values()].filter(item=>{
      const tomb=tombstones.get(item.uid);
      return !tomb||!time(tomb.deletedAt)||time(item.addedAt)>time(tomb.deletedAt);
    });
    return {favorites:kept,deletedFavorites};
  }
  function mergeUnique(remoteList,localList){
    const map=new Map();
    for(const item of [...(Array.isArray(remoteList)?remoteList:[]),...(Array.isArray(localList)?localList:[])]){
      if(!item||typeof item!=='object')continue;
      const title=item.title||item.name||item.song||'';
      const key=String(item.uid||item.id||[title,item.artist||item.singer||'',item.album||''].join('|'));
      if(!map.has(key))map.set(key,item);
    }
    return [...map.values()];
  }
  function mergeLibrary(local,remote){
    const l=local&&typeof local==='object'?local:{};
    const r=remote&&typeof remote==='object'?remote:{};
    const mergedFavorites=mergeFavorites(l.favorites,r.favorites,l.deletedFavorites,r.deletedFavorites);
    return {...r,...l,
      version:Math.max(1,Number(l.version)||1,Number(r.version)||1),
      favorites:mergedFavorites.favorites,
      deletedFavorites:mergedFavorites.deletedFavorites,
      playlists:mergeUnique(r.playlists,l.playlists),
      deletedPlaylists:mergeUnique(r.deletedPlaylists,l.deletedPlaylists)
    };
  }
  function toRemoteLibrary(library){
    const merged=mergeFavorites(library&&library.favorites,library&&library.favorites,library&&library.deletedFavorites,library&&library.deletedFavorites);
    return {...(library||{}),
      favorites:merged.favorites.map(item=>({uid:item.uid,title:item.name,artist:item.artist,album:item.album,addedAt:item.addedAt})),
      deletedFavorites:merged.deletedFavorites
    };
  }
  function signature(library){
    const normalized=mergeFavorites(library&&library.favorites,library&&library.favorites,library&&library.deletedFavorites,library&&library.deletedFavorites);
    const favorites=normalized.favorites.map(x=>({uid:x.uid,addedAt:x.addedAt})).sort((a,b)=>a.uid.localeCompare(b.uid));
    const deletedFavorites=normalized.deletedFavorites.map(x=>({uid:x.uid,deletedAt:x.deletedAt})).sort((a,b)=>a.uid.localeCompare(b.uid));
    const sortItems=list=>mergeUnique([],list).sort((a,b)=>String(a.uid||a.id||a.title||a.name||'').localeCompare(String(b.uid||b.id||b.title||b.name||'')));
    return JSON.stringify({favorites,deletedFavorites,playlists:sortItems(library&&library.playlists),deletedPlaylists:sortItems(library&&library.deletedPlaylists)});
  }
  return {favoriteKey,mergeFavorites,mergeLibrary,toRemoteLibrary,signature};
});
