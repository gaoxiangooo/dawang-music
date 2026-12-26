const test=require('node:test');
const assert=require('node:assert/strict');
const Sync=require('../sync-core.js');

test('merges independent additions from both devices',()=>{
  const result=Sync.mergeFavorites(
    [{name:'本机新增',artist:'甲',album:'A',addedAt:'2026-12-20T00:00:00Z'}],
    [{title:'远端新增',artist:'乙',album:'B',addedAt:'2026-12-21T00:00:00Z'}]
  );
  assert.deepEqual(result.favorites.map(x=>x.name).sort(),['本机新增','远端新增']);
});

test('a deletion tombstone prevents an older favorite from reappearing',()=>{
  const result=Sync.mergeFavorites(
    [{name:'已删除歌曲',artist:'歌手',album:'专辑',addedAt:'2026-12-20T00:00:00Z'}],[],
    [],[{uid:Sync.favoriteKey({name:'已删除歌曲',artist:'歌手',album:'专辑'}),title:'已删除歌曲',artist:'歌手',album:'专辑',deletedAt:'2026-12-22T00:00:00Z'}]
  );
  assert.equal(result.favorites.length,0);
  assert.equal(result.deletedFavorites.length,1);
});

test('a later re-add wins over an older deletion tombstone',()=>{
  const item={name:'重新收藏',artist:'歌手',album:'专辑',addedAt:'2026-12-24T00:00:00Z'};
  const result=Sync.mergeFavorites([item],[],[],[{uid:Sync.favoriteKey(item),title:item.name,artist:item.artist,album:item.album,deletedAt:'2026-12-22T00:00:00Z'}]);
  assert.equal(result.favorites.length,1);
});

test('favorite identity uses only song title and artist',()=>{
  assert.equal(Sync.favoriteKey({name:'同名歌曲',artist:'同一歌手',album:'专辑 A'}),Sync.favoriteKey({name:'同名歌曲',artist:'同一歌手',album:'专辑 B'}));
});

test('favorite records normalize to song title and artist plus sync metadata only',()=>{
  const result=Sync.mergeFavorites([{name:'只保留歌曲',artist:'歌手',album:'旧专辑',source:'JOOX',addedAt:'2026-12-25T00:00:00Z'}],[]);
  assert.deepEqual(result.favorites[0],{uid:Sync.favoriteKey({name:'只保留歌曲',artist:'歌手'}),name:'只保留歌曲',artist:'歌手',addedAt:'2026-12-25T00:00:00Z'});
});

test('library merge preserves independent playlists and deletion markers',()=>{
  const result=Sync.mergeLibrary(
    {favorites:[{name:'本机',artist:'甲'}],playlists:[{uid:'local-list',name:'本机歌单'}],deletedPlaylists:[{uid:'removed-local'}]},
    {favorites:[{title:'远端',artist:'乙'}],playlists:[{uid:'remote-list',name:'远端歌单'}],deletedPlaylists:[{uid:'removed-remote'}]}
  );
  assert.equal(result.favorites.length,2);
  assert.deepEqual(result.playlists.map(x=>x.uid).sort(),['local-list','remote-list']);
  assert.deepEqual(result.deletedPlaylists.map(x=>x.uid).sort(),['removed-local','removed-remote']);
});

test('a playlist deletion tombstone blocks a stale copy without a later edit timestamp',()=>{
  const result=Sync.mergeLibrary(
    {playlists:[{uid:'shared',name:'旧歌单',updatedAt:'2026-12-20T00:00:00Z'}]},
    {playlists:[],deletedPlaylists:[{uid:'shared',deletedAt:'2026-12-22T00:00:00Z'}]}
  );
  assert.equal(result.playlists.length,0);
  assert.equal(result.deletedPlaylists.length,1);
});

test('a playlist edited after deletion is treated as an explicit re-add',()=>{
  const result=Sync.mergeLibrary(
    {playlists:[{uid:'shared',name:'重新创建',updatedAt:'2026-12-24T00:00:00Z'}]},
    {playlists:[],deletedPlaylists:[{uid:'shared',deletedAt:'2026-12-22T00:00:00Z'}]}
  );
  assert.equal(result.playlists.length,1);
  assert.equal(result.playlists[0].name,'重新创建');
});

test('same playlist identity keeps the newest record and merges non-conflicting fields',()=>{
  const result=Sync.mergeLibrary(
    {playlists:[{uid:'same',name:'歌单',description:'本机说明',updatedAt:'2026-12-24T00:00:00Z'}]},
    {playlists:[{uid:'same',name:'歌单',cover:'远端封面',updatedAt:'2026-12-23T00:00:00Z'}]}
  );
  assert.equal(result.playlists.length,1);
  assert.equal(result.playlists[0].description,'本机说明');
  assert.equal(result.playlists[0].cover,'远端封面');
});

test('JSON import merges with local favorites and preserves playlists and tombstones',()=>{
  const local={favorites:[{name:'本机已有',artist:'甲',album:'A',addedAt:'2026-12-20T00:00:00Z'}],deletedFavorites:[{uid:'old-deletion',deletedAt:'2026-12-21T00:00:00Z'}],playlists:[{uid:'keep',name:'保留歌单'}],deletedPlaylists:[{uid:'gone',deletedAt:'2026-12-22T00:00:00Z'}]};
  const result=Sync.mergeImportedLibrary(local,[{name:'导入歌曲',artist:'乙',album:'B'}],'2026-12-26T00:00:00Z');
  assert.deepEqual(result.favorites.map(x=>x.name).sort(),['导入歌曲','本机已有']);
  assert.equal(result.favorites.find(x=>x.name==='导入歌曲').addedAt,'2026-12-26T00:00:00Z');
  assert.equal(result.playlists[0].uid,'keep');
  assert.equal(result.deletedFavorites.length,1);
  assert.equal(result.deletedPlaylists.length,1);
});

test('NAS snapshot signature changes when metadata or content changes',()=>{
  const a=Sync.nasSnapshotSignature({lastModified:100,size:3},'one');
  assert.equal(a,Sync.nasSnapshotSignature({lastModified:100,size:3},'one'));
  assert.notEqual(a,Sync.nasSnapshotSignature({lastModified:101,size:3},'one'));
  assert.notEqual(a,Sync.nasSnapshotSignature({lastModified:100,size:3},'two'));
});

test('remote serialization preserves favorites, playlists, and deletion tombstones',()=>{
  const remote=Sync.toRemoteLibrary({favorites:[{name:'保留歌曲',artist:'歌手',album:'专辑'}],deletedFavorites:[],playlists:[{uid:'list',name:'歌单'}],deletedPlaylists:[{uid:'deleted',deletedAt:'2026-12-20T00:00:00Z'}]});
  assert.equal(remote.favorites.length,1);
  assert.equal(remote.deletedFavorites.length,0);
  assert.equal(remote.favorites[0].title,'保留歌曲');
  assert.equal(Object.hasOwn(remote.favorites[0],'album'),false);
  assert.equal(Object.hasOwn(remote.favorites[0],'source'),false);
  assert.equal(remote.playlists[0].uid,'list');
  assert.equal(remote.deletedPlaylists[0].uid,'deleted');
});

test('legacy album-based string tombstones still block old favorite copies during migration',()=>{
  const item={name:'旧格式删除记录',artist:'歌手',album:'旧专辑',addedAt:'2026-12-20T00:00:00Z'};
  const clean=value=>String(value??'').normalize('NFKC').trim().replace(/\\s+/g,' ').toLowerCase();
  const legacyUid='song-'+JSON.stringify([item.name,item.artist,item.album].map(clean));
  const result=Sync.mergeFavorites([item],[],[],[legacyUid]);
  assert.equal(result.favorites.length,0);
  assert.equal(result.deletedFavorites[0].uid,Sync.favoriteKey(item));
});

test('legacy favorite tombstones without timestamps block stale copies',()=>{
  const item={name:'旧格式删除记录',artist:'歌手',album:'专辑',addedAt:'2026-12-20T00:00:00Z'};
  const key=Sync.favoriteKey(item);
  for(const tombstone of [
    {uid:key,title:item.name,artist:item.artist,album:item.album},
    key
  ]){
    const result=Sync.mergeFavorites([item],[],[],[tombstone]);
    assert.equal(result.favorites.length,0);
    assert.equal(result.deletedFavorites.length,1);
  }
});

test('a favorite can be re-added after a timestamped deletion',()=>{
  const item={name:'删除后重新收藏',artist:'歌手',album:'专辑',addedAt:'2026-12-24T00:00:00Z'};
  const tombstone={uid:Sync.favoriteKey(item),title:item.name,artist:item.artist,album:item.album,deletedAt:'2026-12-22T00:00:00Z'};
  const result=Sync.mergeFavorites([item],[],[],[tombstone]);
  assert.equal(result.favorites.length,1);
});
