const test=require('node:test');
const assert=require('node:assert/strict');
const Search=require('../search-core.js');

const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\\s\\p{P}\\p{S}]+/gu,'');

test('merges provider results in the established provider priority order',()=>{
  const kuwo={name:'歌曲 A',artist:'歌手',source:'酷我'};
  const luoyue={name:'歌曲 B',artist:'歌手',source:'落月'};
  const qq={name:'歌曲 C',artist:'歌手',source:'QQ'};
  const joox={name:'歌曲 D',artist:'歌手',source:'JOOX'};
  assert.deepEqual(Search.mergeResults([[kuwo],[luoyue],[qq],[joox]],normalize),[kuwo,luoyue,qq,joox]);
});

test('deduplicates normalized title, artist, and album across providers',()=>{
  const preferred={name:'ＡＢＣ 测试！',artist:'歌手',album:'专辑',source:'酷我'};
  const duplicate={name:'abc测试',artist:'歌手',album:'专辑',source:'落月'};
  const distinctAlbum={name:'abc测试',artist:'歌手',album:'现场版',source:'QQ'};
  assert.deepEqual(Search.mergeResults([[preferred],[duplicate],[distinctAlbum]],normalize),[preferred,distinctAlbum]);
});

test('skips empty records and preserves provider order when fields differ',()=>{
  const a={name:'同名歌曲',artist:'甲',source:'酷我'};
  const b={name:'同名歌曲',artist:'乙',source:'落月'};
  assert.deepEqual(Search.mergeResults([[null,{},a],[b]],normalize),[a,b]);
});

test('empty provider results produce an empty list',()=>{
  assert.deepEqual(Search.mergeResults([null,[],undefined],normalize),[]);
});
