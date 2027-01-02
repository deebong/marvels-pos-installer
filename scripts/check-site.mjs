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

for (const file of ['demos/industry-preview/js/showroom-storefront-v47.js','demos/industry-preview/js/storefront-theme.js']) {
  const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:read(file),encoding:'utf8'});
  assert.equal(result.status,0,file+': '+result.stderr);
}
const template=read('demos/storefront-visit-v47.html');
assert.ok(template.includes('async function api(') && template.includes('const money='));
const {preparePublicProducts,offlineStoreHtml}=await import(pathToFileURL(path.join(root,'demos/industry-preview/js/storefront-theme.js')));
const sample={id:1,name:'Test item',sku:'TEST-1',category:'Food',price:10,stock:5,imageUrl:'/demos/industry-preview/assets/grocery/001.jpg'};
assert.equal(preparePublicProducts([sample])[0].imageUrl,sample.imageUrl);
assert.equal(preparePublicProducts([{...sample,imageUrl:'//evil.example/a.jpg'}])[0].imageUrl,'');
const preview=offlineStoreHtml(template,{name:'QA <store>',industry:'grocery',products:[sample]});
assert.ok(preview.includes(sample.imageUrl) && preview.includes('OFFLINE_STORE='));
assert.ok(!preview.includes('QA <store>'));
console.log('Full-page storefront template, image and export checks passed.');

assert.ok(template.includes('industry-preview\\/assets\\/'), 'Preview template must accept bundled images');

assert.ok(read('demos/industry-preview/js/showroom-storefront-v47.js').includes('storefront-visit-v49.html?v=20270102l'), 'Version the fetched template');

const docCheck=spawnSync(process.execPath,['scripts/check-quote-docx.mjs'],{encoding:'utf8'});
assert.equal(docCheck.status,0,docCheck.stderr||docCheck.error?.message);
assert.ok(template.includes('function buildQuoteDocx(') && template.includes('Download Word (.docx)'));
assert.ok(template.includes("'.docx'") && !template.includes("quoteDraft.id+'.doc'"));
console.log(docCheck.stdout.trim());

const inline=template.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(inline,'Storefront inline script missing');
const syntax=spawnSync(process.execPath,['--check'],{input:inline[1],encoding:'utf8'});
assert.equal(syntax.status,0,syntax.stderr);
console.log('Storefront inline JavaScript syntax verified.');

const fixes=spawnSync(process.execPath,['scripts/check-storefront-fixes.mjs',root],{encoding:'utf8'});
assert.equal(fixes.status,0,fixes.stderr||fixes.error?.message);
console.log(fixes.stdout.trim());


 // The installer entry must open the wizard directly and never expose the POS shell first.
 const installerPage=read('install/index.html');
 assert.ok(installerPage.includes('>Install POS</a>') && installerPage.includes('/install/pos/?setupMode=install'));
 assert.ok(!installerPage.includes('Start manual setup') && !installerPage.includes('Automatic setup with Google'));
 assert.ok(read('install/pos/js/installation.js').includes('Welcome to Marvels POS.'));
 const manualIndex=read('install/pos/index.html');
 const manualApp=read('install/pos/js/app.js');
 assert.ok(manualIndex.includes('manual-setup-boot') && manualIndex.includes('manual-entry-v3'));
 assert.ok(manualApp.includes('manualEntry ? { installed: false } : await checkInstallation()'));
 assert.ok(manualApp.includes('classList.remove("manual-setup-boot")'));
 console.log('Installer entry and startup visibility checks passed.');

const {Script: StoreScript}=await import('node:vm');
for (const file of ['demos/storefront.html','demos/storefront-visit-v47.html','demos/storefront-visit-v48.html','demos/storefront-visit-v49.html','install/pos/storefront.html']) {
  const html=read(file);
  for (const marker of ['store-pages-nav','store:catalog-ready','restoreStoreCart','View details','function buildQuoteDocx(','shopOrder','shopQuoteRequest'])
    assert.ok(html.includes(marker),file+' missing '+marker);
  assert.ok(html.indexOf('function restoreStoreCart()') < html.indexOf("api('shopCatalog').then"),file+' catalog initialization order');
  for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))
    new StoreScript(match[1],{filename:file});
}
assert.ok(read('demos/index.html').includes('src="/mark.svg"'), 'Showcase uses the shared Marvels mark');
console.log('Store navigation, quote export, script syntax and shared branding checks passed.');

assert.ok(read('demos/sw.js').includes('marvels-branded-demo-20270102l'));
const billing=read('demos/js/pos.js');
assert.ok(billing.includes('dv.focus({ preventScroll: true })') && billing.includes('card.focus({ preventScroll: true })'), 'Billing focus must not scroll the page');
assert.ok(read('demos/css/styles.css').includes('overflow-anchor: none'), 'Billing scroll regions must not be re-anchored');
assert.ok(read('demos/industry-preview/js/showroom-storefront-v47.js').includes('../../storefront-visit-v49.html?v=20270102l'));

for (const file of ['demos/storefront-visit-v49.html','install/pos/storefront.html']) {
  const html=read(file);
  assert.ok(html.includes("e.preventDefault();routeStore('page/'+id)"),file+' intercepts preview links');
  assert.ok(html.includes("if(location.protocol!=='about:') location.hash=route"),file+' avoids srcdoc navigation');
  assert.ok(html.includes("routeStore('product/'+selected.p.id)"),file+' product navigation');
}

// The standalone extension preview must remain linked and self-contained.
for(const p of ['demos/extensions/index.html','demos/extensions/js/extension-preview-boot.js','demos/extensions/js/data/stock-batches.mjs','demos/extensions/js/data/extension-core.js']) assert.ok(fs.existsSync(path.join(root,p)),p);
assert.ok(read('demos/index.html').includes('href="/demos/extensions/"'));
assert.ok(read('demos/extensions/index.html').includes('extension-preview-boot.js'));
assert.ok(!fs.existsSync(path.join(root,'demos/extensions/apps-script')));

// The branded industry POS must expose the browser-only extension controls and styles.
for(const p of ['demos/industry-preview/js/showroom-extensions.js','demos/industry-preview/js/data/extension-core.js','demos/industry-preview/js/data/extension-plan.js','demos/industry-preview/js/extension-sdk.js','demos/industry-preview/js/extensions-generated/expiry-radar.js','demos/industry-preview/css/extension-themes.css','demos/industry-preview/css/showroom-billing-layout.css','demos/extensions/css/showroom-billing-layout.css']) assert.ok(fs.existsSync(path.join(root,p)),p);
assert.ok(read('demos/pos/index.html').includes('showroom-billing-layout.css'));
assert.ok(read('demos/pos/index.html').includes('extension-themes.css'));
assert.ok(read('demos/industry-preview/js/settings.js').includes('mountShowroomExtensions(el)'));
assert.ok(read('demos/industry-preview/js/dashboard.js').includes('mountShowroomWidgets(el,'));
assert.ok(read('demos/extensions/index.html').includes('showroom-billing-layout.css'));

const settingsSource=read('demos/industry-preview/js/settings.js');
assert.ok(settingsSource.includes('id: "extensions", label: "Appearance & add-ons"'));
assert.ok(settingsSource.includes('selectors: ["#showroomExtensionManager"]'));
assert.ok(settingsSource.indexOf('id="showroomExtensionManager"') > settingsSource.indexOf('class="settings-grid"'));
assert.ok(read('demos/pos/index.html').includes('data-industry-showroom="true"'));
const showroomLayout=read('demos/industry-preview/css/showroom-billing-layout.css');
assert.ok(showroomLayout.includes('[data-extension-theme="monsoon"]') && showroomLayout.includes('-webkit-line-clamp:3!important'));

for(const p of ['demos/industry-preview/js/billing-views.mjs','demos/industry-preview/css/billing-views.css']) assert.ok(fs.existsSync(path.join(root,p)),p);
assert.ok(read('demos/pos/index.html').includes('billing-views.css'));
const billingViewsPos=read('demos/industry-preview/js/pos.js');
assert.ok(billingViewsPos.includes('renderBillingAlternative(') && billingViewsPos.includes('billingViewControls(billingView)'));
assert.ok(billingViewsPos.includes('mediaHtml(p,{photo:true})'));

for(const p of ['install/pos/js/billing-views.mjs','install/pos/css/billing-views.css']) assert.ok(fs.existsSync(path.join(root,p)),p);
assert.ok(read('install/pos/index.html').includes('billing-views.css'));
assert.ok(read('install/pos/js/pos.js').includes('renderBillingAlternative('));
assert.ok(read('install/pos/sw.js').includes('"js/billing-views.mjs"'));

for(const p of ['demos/industry-preview/js/pos.js','install/pos/js/pos.js']) {
  const js=read(p), scan=js.indexOf('id="posScan"'), selector=js.indexOf('${billingViewControls(billingView)}'), categories=js.indexOf('id="posCats"');
  assert.ok(scan>=0 && selector>scan && categories>selector, 'Billing selector belongs next to scan: '+p);
  assert.ok(js.includes('addEventListener("change", e=>{'), 'Billing selector must handle changes: '+p);
}

for(const p of ['demos/industry-preview/js/pro-layout.mjs','demos/industry-preview/css/pro-layout.css','install/pos/js/pro-layout.mjs','install/pos/css/pro-layout.css']) assert.ok(fs.existsSync(path.join(root,p)),p);
for(const p of ['demos/pos/index.html','install/pos/index.html']) assert.ok(read(p).includes('pro-layout.css'),p);
for(const p of ['demos/industry-preview/js/settings.js','install/pos/js/settings.js']) assert.ok(read(p).includes('mountProLayout(el)'),p);
for(const p of ['demos/industry-preview/js/pos.js','install/pos/js/pos.js']) assert.ok(read(p).includes('tr[data-billing-row]'),p);
assert.ok(read('install/pos/sw.js').includes('"js/pro-layout.mjs"'));
console.log('PRO layout and row-click integration checks passed.');

const extensionGuide=read('docs/extensions.html');
assert.ok(read('docs/index.html').includes('href="extensions.html"'));
assert.ok(read('docs/developers.html').includes('href="extensions.html"'));
assert.ok(fs.existsSync(path.join(root,'docs/extension-guide.css')));
for(const id of ['choose-an-extension','create-an-inventory-plugin','create-a-dashboard-theme','build-and-verify','versioning-and-troubleshooting']) {
  assert.ok(extensionGuide.includes('href="#'+id+'"') && extensionGuide.includes('id="'+id+'"'),id);
}
assert.ok(extensionGuide.includes('<table>') && extensionGuide.includes('language-json') && extensionGuide.includes('language-sh'));
assert.ok(!extensionGuide.includes('<script'), 'Guide should not require scripts');
const proLayout=read('demos/industry-preview/js/pro-layout.mjs');
assert.ok(proLayout.includes('m6 9 6 6 6-6') && !proLayout.includes('&#x2304;'));
const proCss=read('demos/industry-preview/css/pro-layout.css');
assert.ok(proCss.includes('.pro-group-chevron svg') && proCss.includes(':has(> .settings-grid)'));
console.log('Extension guide and settings alignment checks passed.');

assert.ok(extensionGuide.includes('<ol start="3">'), "Numbered steps continue after code examples");

for(const p of ['docs/store-owner.html','docs/roadmap.html']) assert.ok(read(p).includes('<h1 class="doc-title">'),p+' full-width title');
assert.ok(read('site.css').includes('.doc .doc-title{max-width:none}'));

for(const p of ['docs/store-owner.html','docs/roadmap.html']) assert.ok(read(p).includes('site.css?v=doc-title-20270102'),p+' stylesheet version');
