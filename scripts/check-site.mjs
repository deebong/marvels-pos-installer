import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2]||'_site');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
for(const p of ['index.html','install/index.html','demos/index.html','demos/pos/index.html','demos/industry-preview/js/showroom-boot-v47.js','docs/store-owner.html']) assert.ok(fs.existsSync(path.join(root,p)),p);
for(const p of ['index.html','landing.js','install/index.html','demos/index.html','demos/pos/index.html','demos/industry-preview/js/showcase.js','demos/industry-preview/js/showroom-boot-v47.js']) {
  const s=read(p);
  assert.ok(!s.includes('deebong.github.io/POS-v3-staging'), 'External demo navigation in '+p);
}
assert.ok(read('index.html').includes('/demos/pos/?industry=grocery'));
assert.ok(read('landing.js').includes('/demos/pos/?industry='));
assert.ok(read('demos/index.html').includes('industry-preview/js/showcase.js'));
assert.ok(read('demos/industry-preview/js/showcase.js').includes("'pos/?industry='"));
assert.ok(read('demos/pos/index.html').includes('../industry-preview/js/showroom-boot-v47.js'));
assert.ok(read('demos/industry-preview/js/showroom-boot-v47.js').includes("new URL('../',base)"));
const meta=JSON.parse(read('demos/industry-preview/js/showcase-meta.js').replace(/^export const showcaseMeta = /,'').replace(/;\s*$/,''));
for(const [id,item] of Object.entries(meta)) {
  assert.ok(item.image.startsWith('/demos/industry-preview/assets/'),id);
  assert.ok(fs.existsSync(path.join(root,item.image.slice(1))),id);
}
console.log('Site path and '+Object.keys(meta).length+' card asset checks passed.');


for (const id of ['grocery','oil','cosmetics','clothing','drone','computer','wholesale','refurbished','restaurant']) {
  const catalog = read('demos/industry-preview/js/data/'+id+'-catalog.js');
  const rows = JSON.parse(catalog.slice(catalog.indexOf(' = ')+3).trim().replace(/;$/, ''));
  for (const row of rows) {
    assert.ok(typeof row[3] === 'string' && row[3].startsWith('/demos/industry-preview/assets/'), id+' image origin');
    assert.ok(fs.existsSync(path.join(root,row[3].slice(1))), id+' missing '+row[3]);
  }
}
console.log('All catalog images resolve to local files.');

const {spawnSync} = await import('node:child_process');
for (const file of ['demos/industry-preview/js/showcase.js','demos/industry-preview/js/showroom-boot-v47.js']) {
  const result = spawnSync(process.execPath,['--input-type=module','--check'],{input:read(file),encoding:'utf8'});
  assert.equal(result.status,0,file+': '+result.stderr);
}
console.log('Modified demo scripts pass JavaScript syntax checks.');

const {pathToFileURL} = await import('node:url');
const {safeImageUrl} = await import(pathToFileURL(path.join(root,'demos/industry-preview/js/data/logic.js')));
assert.equal(safeImageUrl('/demos/industry-preview/assets/grocery/001.jpg'),'/demos/industry-preview/assets/grocery/001.jpg');
for (const bad of ['//evil.example/a.jpg','/demos/industry-preview/assets/../secret.jpg','/demos/industry-preview/assets/grocery/%2e%2e.jpg','javascript:alert(1)']) assert.equal(safeImageUrl(bad),'',bad);
console.log('Branded image URL authorization checks passed.');
