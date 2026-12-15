import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../dist/server/index.js';
async function get(path, id){
  const headers = id ? {'oai-authenticated-user-id':id, 'oai-authenticated-user-email':'secret@example.com'} : {};
  return worker.fetch(new Request('https://example.org'+path,{headers}));
}
async function key(id){
  const response=await get('/',id);
  assert.match(response.headers.get('cache-control'),/no-store/);
  const text=await response.text();
  assert(!text.includes('secret@example.com'));
  return text.match(/data-player="([a-f0-9]*)"/)[1];
}
assert.equal(await key(),'');
assert.equal((await key('a')).length,32);
assert.equal(await key('a'),await key('a'));
assert.notEqual(await key('b'),await key('a'));
for(const file of fs.readdirSync('dist').filter(file=>file.includes('.')&&!file.startsWith('.'))){
  assert.deepEqual(Buffer.from(await (await get('/'+file)).arrayBuffer()),fs.readFileSync('dist/'+file));
}
assert.equal((await get('/missing')).status,404);
console.log('Identity isolation and static files passed');
