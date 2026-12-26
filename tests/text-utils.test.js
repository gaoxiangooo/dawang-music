const test=require('node:test');
const assert=require('node:assert/strict');
const Text=require('../text-utils.js');

test('traditional Chinese names are converted to simplified Chinese',()=>{
  assert.equal(Text.toSimp('繁體音樂'), '繁体音乐');
  assert.equal(Text.toSimp('國樂與愛情'), '国乐与爱情');
});

test('normalization converts variants and removes spacing and punctuation',()=>{
  assert.equal(Text.normTxt('ＡＢＣ 测试！'), 'abc测试');
  assert.equal(Text.normTxt('繁體 音樂-Album'), '繁体音乐album');
});

test('empty and non-string values normalize safely',()=>{
  assert.equal(Text.toSimp(null), '');
  assert.equal(Text.normTxt(undefined), '');
  assert.equal(Text.toSimp(123), '123');
});
