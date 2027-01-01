import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const root=path.resolve(process.argv[2]||'_site');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const template=read('demos/storefront-visit-v47.html');
assert.ok(template.includes('function copyStoreText('));
assert.ok(template.includes('quoteCopyFallback'));
assert.ok(template.includes('.request-action-grid'));
const theme=read('demos/industry-preview/js/storefront-theme.js');
assert.ok(theme.includes('request-action-grid') && theme.includes('Copy details'));
assert.ok(!theme.includes('label.textContent="Request details"'));
new vm.Script(template.match(/<script>([\s\S]*?)<\/script>/)[1]);
const installer=read('install/index.html');
assert.ok(!installer.includes('https://onboarding.marvels.pro/direct/index.php'));
assert.ok(installer.includes('/install/pos/?setupMode=install'));
const wizard=read('install/pos/js/installation.js');
assert.ok(wizard.includes('https://onboarding.marvels.pro/direct/index.php'));
assert.ok(wizard.includes('value="auto" checked'));
const direct=read('install/pos/js/data/direct-config.js');
const {isDirectUrl}=await import('data:text/javascript,'+encodeURIComponent(direct));
const locator='a'.repeat(64);
assert.equal(isDirectUrl('https://onboarding.marvels.pro/direct/pos-api.php?store='+locator),true);
for(const url of ['https://evil.example/direct/pos-api.php?store='+locator,
 'https://onboarding.marvels.pro.evil.example/direct/pos-api.php?store='+locator,
 'https://onboarding.marvels.pro/direct/pos-api.php?store='+locator+'&extra=1',
 'https://onboarding.marvels.pro/other/pos-api.php?store='+locator,
 'https://onboarding.marvels.pro/direct/pos-api.php?store=bad',
 'https://onboarding-staging.marvels.pro/direct/pos-api.php?store='+locator])
 assert.equal(isDirectUrl(url),false,url);
assert.ok(read('install/pos/js/data/idb.js').includes('"marvels-pos-manual-v1"'));
assert.ok(read('install/pos/index.html').includes('marvels.manual.install.v1.'));
assert.ok(read('install/pos/sw.js').includes('marvels-manual-pos-'));
assert.ok(read('install/pos/apps-script/Code.gs').includes('getAuthSetupCode'));

const helper=fs.readFileSync('scripts/storefront-clipboard.js','utf8');
let selected=false,attached=false,seen='',removed=false;
const field={style:{},setAttribute(){},focus(){},select(){selected=true;},setSelectionRange(){},remove(){removed=true;}};
const dialog={append(f){assert.equal(f,field);attached=true;}};
const document={activeElement:{focus(){}},createElement(){return field;},execCommand(){seen=field.value;return attached&&selected;},body:{append(){throw Error('Wrong copy target');}}};
const copy=vm.runInNewContext(helper+'\ncopyStoreText',{navigator:{clipboard:{async writeText(){throw Error('denied');}}},document});
assert.equal(await copy('Quote QT-123\nItem ?20',dialog),true);
assert.equal(seen,'Quote QT-123\nItem ?20');assert.ok(removed);
document.execCommand=()=>false;
assert.equal(await copy('Quote',dialog),false);
const preview=fs.readFileSync('scripts/showroom-preview-function.txt','utf8');
assert.ok(preview.includes('event.source!==frame.contentWindow'));
assert.ok(preview.includes('window.removeEventListener("message",copyRequest)'));
let listener,requested;
const parent={postMessage(message){requested=message;queueMicrotask(()=>listener({source:parent,data:{type:'marvels-copy-result',id:message.id,ok:true}}));}};
const child={parent,addEventListener(type,fn){listener=fn;},removeEventListener(){listener=null;}};
const bridge=vm.runInNewContext(helper+'\ncopyStoreText',{window:child,location:{origin:'null'},navigator:{},document,
 setTimeout,clearTimeout,Math,Promise});
assert.equal(await bridge('Quote QT-456',dialog),true);
assert.equal(requested.text,'Quote QT-456');
console.log('Storefront clipboard fallback, request layout and isolated installer and production transport contracts passed.');

