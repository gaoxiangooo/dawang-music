(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MusicSyncCore=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const cleanText=value=>String(value??'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
  const time=value=>{
    if(typeof value==='number'&&Number.isFinite(value))return value;
    const parsed=value?Date.parse(value):0;
    return Number.isFinite(parsed)?parsed:0;
  };
  function favoriteKey(item){
    const title=item&&(item.title||item.name||item.song)||'';
    const artist=item&&(item.artist||item.singer)||'';
    return 'song-'+JSON.stringify([title,artist].map(cleanText));
  }
  function legacyFavoriteKey(item){
    const title=item&&(item.title||item.name||item.song)||'';
    const artist=item&&(item.artist||item.singer)||'';
    const album=item&&item.album||'';
    return 'song-'+JSON.stringify([title,artist,album].map(cleanText));
  }
  function normalizeFavorite(item){
    if(!item||typeof item!=='object')return null;
    const name=String(item.name||item.title||item.song||'').trim();
    if(!name)return null;
    return {uid:favoriteKey(item),name,artist:String(item.artist||item.singer||'').trim(),addedAt:String(item.addedAt||item.createdAt||'')};
  }
  function normalizeTombstone(item){
    if(!item)return null;
    if(typeof item==='string')return {uid:item,title:'',artist:'',deletedAt:''};
    if(typeof item!=='object')return null;
    const title=String(item.title||item.name||item.song||'').trim();
    const uid=title?favoriteKey(item):String(item.uid||item.id||'');
    if(!uid)return null;
    return {uid,title,artist:String(item.artist||item.singer||'').trim(),deletedAt:String(item.deletedAt||item.deleted_at||'')};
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
    for(const raw of [...(Array.isArray(remoteList)?remoteList:[]),...(Array.isArray(localList)?localList:[])]){
      const item=normalizeFavorite(raw);
      if(!item)continue;
      const legacyUid=legacyFavoriteKey(raw);
      if(legacyUid!==item.uid&&tombstones.has(legacyUid)){
        const legacy=tombstones.get(legacyUid);
        tombstones.delete(legacyUid);
        tombstones.set(item.uid,{...legacy,uid:item.uid,title:item.name,artist:item.artist});
      }
    }
    const deletedFavorites=[...tombstones.values()];
    const kept=[...favorites.values()].filter(item=>{
      const tomb=tombstones.get(item.uid);
      return !tomb||(time(tomb.deletedAt)>0&&time(item.addedAt)>time(tomb.deletedAt));
    });
    return {favorites:kept,deletedFavorites};
  }
  function playlistKey(item){
    if(typeof item==='string')return item;
    if(!item||typeof item!=='object')return '';
    return String(item.uid||item.id||((item.name||item.title)?[item.name||item.title,item.artist||item.singer||''].join('|'):''));
  }
  function playlistDeletedAt(item){
    return typeof item==='object'&&item?String(item.deletedAt||item.deleted_at||''):'';
  }
  function mergePlaylists(remoteList,localList,remoteDeletedList,localDeletedList){
    const tombstones=new Map();
    for(const raw of [...(Array.isArray(remoteDeletedList)?remoteDeletedList:[]),...(Array.isArray(localDeletedList)?localDeletedList:[])]){
      const key=playlistKey(raw);
      if(!key)continue;
      const candidate=typeof raw==='string'?{uid:key,deletedAt:''}:{...raw,uid:raw.uid||raw.id||key,deletedAt:playlistDeletedAt(raw)};
      const previous=tombstones.get(key);
      if(!previous){tombstones.set(key,candidate);continue;}
      const oldTime=time(previous.deletedAt),newTime=time(candidate.deletedAt);
      const preferred=newTime>oldTime?candidate:newTime<oldTime?previous:(JSON.stringify(candidate)>JSON.stringify(previous)?candidate:previous);
      tombstones.set(key,{...previous,...candidate,...preferred,uid:preferred.uid||key});
    }
    const active=new Map();
    for(const raw of [...(Array.isArray(remoteList)?remoteList:[]),...(Array.isArray(localList)?localList:[])]){
      if(!raw||typeof raw!=='object')continue;
      const key=playlistKey(raw);
      if(!key)continue;
      const previous=active.get(key);
      if(!previous){active.set(key,raw);continue;}
      const oldTime=time(previous.updatedAt||previous.modifiedAt||previous.addedAt);
      const newTime=time(raw.updatedAt||raw.modifiedAt||raw.addedAt);
      const preferred=newTime>oldTime?raw:newTime<oldTime?previous:(JSON.stringify(raw)>JSON.stringify(previous)?raw:previous);
      const other=preferred===raw?previous:raw;
      active.set(key,{...other,...preferred});
    }
    const playlists=[...active.entries()].filter(([key,item])=>{
      const tomb=tombstones.get(key);
      if(!tomb)return true;
      const deletedAt=time(tomb.deletedAt);
      const changedAt=time(item.updatedAt||item.modifiedAt||item.addedAt);
      return !!deletedAt&&changedAt>deletedAt;
    }).map(([,item])=>item);
    return {playlists,deletedPlaylists:[...tombstones.values()]};
  }
  function mergeLibrary(local,remote){
    const l=local&&typeof local==='object'?local:{};
    const r=remote&&typeof remote==='object'?remote:{};
    const mergedFavorites=mergeFavorites(l.favorites,r.favorites,l.deletedFavorites,r.deletedFavorites);
    const mergedPlaylists=mergePlaylists(r.playlists,l.playlists,r.deletedPlaylists,l.deletedPlaylists);
    return {...r,...l,
      version:Math.max(1,Number(l.version)||1,Number(r.version)||1),
      favorites:mergedFavorites.favorites,
      deletedFavorites:mergedFavorites.deletedFavorites,
      playlists:mergedPlaylists.playlists,
      deletedPlaylists:mergedPlaylists.deletedPlaylists
    };
  }
  function mergeImportedLibrary(local,importedFavorites,importedAt){
    const stamp=String(importedAt||new Date().toISOString());
    const favorites=(Array.isArray(importedFavorites)?importedFavorites:[]).map(item=>typeof item==='string'?{name:item,addedAt:stamp}:item&&typeof item==='object'?{...item,addedAt:stamp}:item);
    return mergeLibrary(local,{favorites,deletedFavorites:[]});
  }
  function toRemoteLibrary(library){
    const merged=mergeFavorites(library&&library.favorites,library&&library.favorites,library&&library.deletedFavorites,library&&library.deletedFavorites);
    const playlists=mergePlaylists(library&&library.playlists,library&&library.playlists,library&&library.deletedPlaylists,library&&library.deletedPlaylists);
    return {...(library||{}),
      favorites:merged.favorites.map(item=>({uid:item.uid,title:item.name,artist:item.artist,addedAt:item.addedAt})),
      deletedFavorites:merged.deletedFavorites,
      playlists:playlists.playlists,
      deletedPlaylists:playlists.deletedPlaylists
    };
  }
  function signature(library){
    const normalized=mergeFavorites(library&&library.favorites,library&&library.favorites,library&&library.deletedFavorites,library&&library.deletedFavorites);
    const playlists=mergePlaylists(library&&library.playlists,library&&library.playlists,library&&library.deletedPlaylists,library&&library.deletedPlaylists);
    const favorites=normalized.favorites.map(x=>({uid:x.uid,addedAt:x.addedAt})).sort((a,b)=>a.uid.localeCompare(b.uid));
    const deletedFavorites=normalized.deletedFavorites.map(x=>({uid:x.uid,deletedAt:x.deletedAt})).sort((a,b)=>a.uid.localeCompare(b.uid));
    const sortItems=list=>list.slice().sort((a,b)=>String(playlistKey(a)).localeCompare(String(playlistKey(b))));
    return JSON.stringify({favorites,deletedFavorites,playlists:sortItems(playlists.playlists),deletedPlaylists:sortItems(playlists.deletedPlaylists)});
  }
  function nasSnapshotSignature(metadata,text){
    const source=String(text??'');
    let hash=2166136261;
    for(let i=0;i<source.length;i++){hash^=source.charCodeAt(i);hash=Math.imul(hash,16777619)}
    const meta=metadata&&typeof metadata==='object'?metadata:{};
    return [Number(meta.lastModified)||0,Number(meta.size)||source.length,(hash>>>0).toString(16)].join(':');
  }
  return {favoriteKey,mergeFavorites,mergePlaylists,mergeLibrary,mergeImportedLibrary,toRemoteLibrary,signature,nasSnapshotSignature};
});
