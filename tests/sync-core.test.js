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
    [{name:'已删除歌曲',artist:'歌手',album:'专辑',addedAt:'2026-12-20T00:00:00Z'}],
    [],
    [],
    [{uid:Sync.favoriteKey({name:'已删除歌曲',artist:'歌手',album:'专辑'}),title:'已删除歌曲',artist:'歌手',album:'专辑',deletedAt:'2026-12-22T00:00:00Z'}]
  );
  assert.equal(result.favorites.length,0);
  assert.equal(result.deletedFavorites.length,1);
});

test('a later re-add wins over an older deletion tombstone',()=>{
  const item={name:'重新收藏',artist:'歌手',album:'专辑',addedAt:'2026-12-24T00:00:00Z'};
  const result=Sync.mergeFavorites(
    [item],
    [],
    [],
    [{uid:Sync.favoriteKey(item),title:item.name,artist:item.artist,album:item.album,deletedAt:'2026-12-22T00:00:00Z'}]
  );
  assert.equal(result.favorites.length,1);
});

test('album is part of the stable favorite identity',()=>{
  assert.notEqual(
    Sync.favoriteKey({name:'同名歌曲',artist:'同一歌手',album:'专辑 A'}),
    Sync.favoriteKey({name:'同名歌曲',artist:'同一歌手',album:'专辑 B'})
  );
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

test('remote serialization does not turn favorites into deletion tombstones',()=>{
  const remote=Sync.toRemoteLibrary({favorites:[{name:'保留歌曲',artist:'歌手',album:'专辑'}],deletedFavorites:[]});
  assert.equal(remote.favorites.length,1);
  assert.equal(remote.deletedFavorites.length,0);
  assert.equal(remote.favorites[0].title,'保留歌曲');
});
