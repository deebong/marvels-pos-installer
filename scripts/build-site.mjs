import {buildExtensionGuide} from './build-extension-guide.mjs';
import {integrateProSettings,integrateProPos,integrateProIndex} from '../patches/pro-layout-integration.mjs';
import {integrateBillingViews,integrateBillingMedia,integrateBillingStyles} from '../patches/billing-view-integration.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {buildManualInstaller} from './build-manual-installer.mjs';
import {upgradeStorefront} from './storefront-pages-build.mjs';
import {integrateDirectQuoteClient} from '../patches/direct-quotes-client.mjs';

const [sourceArg, outputArg, extensionArg] = process.argv.slice(2);
if (!sourceArg || !outputArg || !extensionArg) throw new Error('Usage: build-site.mjs SOURCE OUTPUT EXTENSION_PREVIEW');
const root = process.cwd();
const source = path.resolve(sourceArg);
const output = path.resolve(outputArg);
if (output === root || output === source || output.startsWith(source + path.sep)) throw new Error('Unsafe output path');
if (fs.existsSync(output)) throw new Error('Output must be a new directory');
fs.mkdirSync(output, {recursive:true});
function copy(from, to) {
  fs.mkdirSync(path.dirname(to), {recursive:true});
  fs.cpSync(from, to, {recursive:true});
}
for (const name of ['index.html','landing.css','landing.js','site.css','mark.svg','CNAME','install','pos','docs','client-discovery.html']) {
  copy(path.join(root,name), path.join(output,name));
}
const demos = path.join(output,'demos');
fs.mkdirSync(demos, {recursive:true});
for (const name of ['css','js','data','icons','vendor']) copy(path.join(source,name),path.join(demos,name));
for (const name of ['css','js','data','icons','vendor','assets']) {
  copy(path.join(source,'industry-preview',name),path.join(demos,'industry-preview',name));
}
for (const name of ['quote.html','storefront.html','storefront-visit-v47.html','manifest.webmanifest','sw.js']) {
  if (fs.existsSync(path.join(source,name))) copy(path.join(source,name),path.join(demos,name));
}
function read(p) { return fs.readFileSync(p,'utf8'); }
function write(p,s) { fs.mkdirSync(path.dirname(p),{recursive:true}); fs.writeFileSync(p,s); }
function replaceRequired(s, old, replacement) {
  if (!s.includes(old)) throw new Error('Source contract changed: '+old);
  return s.replaceAll(old,replacement);
}
// Move existing catalog image references onto the branded origin.
// Version the module graph together so cached modules cannot retain old image handling.
function versionImports(s) {
  return s.replace(/(["'])(\.{1,2}\/[^"'\s]+?\.m?js)(\?[^"'\s]*)?\1/g,
    (_,quote,filename,query)=>quote+filename+(query?query+'&':'?')+'brand=20270102l'+quote);
}
function rewrite(dir) {
  for (const e of fs.readdirSync(dir,{withFileTypes:true})) {
    const p=path.join(dir,e.name);
    if(e.isDirectory()) rewrite(p);
    else if (/\.(js|mjs|css|html|json|webmanifest)$/i.test(e.name)) {
      let s=read(p).replaceAll('https://deebong.github.io/POS-v3-staging/','/demos/');
      if (/\.(m?js|html)$/i.test(e.name)) s=versionImports(s);
      fs.writeFileSync(p,s);
    }
  }
}
// Attach the reviewed extension UI to the isolated industry showroom only.
const extRoot=path.resolve(extensionArg);
buildExtensionGuide(path.dirname(extRoot),output);
const previewJs=path.join(demos,'industry-preview','js');
for(const name of ['data/extension-core.js','data/extension-plan.js','extension-sdk.js','extensions-generated'])
  copy(path.join(extRoot,'js',name),path.join(previewJs,name));
copy(path.join(extRoot,'css','extension-themes.css'),path.join(demos,'industry-preview','css','extension-themes.css'));
copy(path.join(root,'patches','showroom-extensions.js'),path.join(previewJs,'showroom-extensions.js'));
copy(path.join(root,'patches','showroom-billing-layout.css'),path.join(demos,'industry-preview','css','showroom-billing-layout.css'));
const settingsFile=path.join(previewJs,'settings.js');
let settings=read(settingsFile);
settings='import {mountShowroomExtensions} from "./showroom-extensions.js";\n'+settings;
settings=replaceRequired(settings,'        <div class="card card-pad" id="dsCard">','        <section class="card card-pad" id="showroomExtensionManager" aria-labelledby="showroomExtensionTitle"></section>\n        <div class="card card-pad" id="dsCard">');
settings=replaceRequired(settings,'      { id: "store", label: "Store profile & appearance", icon: "store", selectors: ["#setForm"] },','      { id: "store", label: "Store profile & appearance", icon: "store", selectors: ["#setForm"] },\n      { id: "extensions", label: "Appearance & add-ons", icon: "layers", selectors: ["#showroomExtensionManager"] },');
settings=replaceRequired(settings,'  hydrateIcons(el);','  hydrateIcons(el);\n  mountShowroomExtensions(el);');
settings=integrateProSettings(settings);
write(settingsFile,settings);
const dashboardFile=path.join(previewJs,'dashboard.js');
let dashboard=read(dashboardFile);
dashboard='import {mountShowroomWidgets} from "./showroom-extensions.js";\n'+dashboard;
dashboard=replaceRequired(dashboard,'  hydrateIcons(el);','  hydrateIcons(el);\n  mountShowroomWidgets(el,{low:d.inventory.low,out:d.inventory.out});');
write(dashboardFile,dashboard);
// Reuse the POS billing presentation module in the isolated industry showroom.
for(const [from,to] of [
  ['js/pro-layout.mjs',path.join(previewJs,'pro-layout.mjs')],
  ['css/pro-layout.css',path.join(demos,'industry-preview','css','pro-layout.css')],
  ['js/billing-views.mjs',path.join(previewJs,'billing-views.mjs')],
  ['css/billing-views.css',path.join(demos,'industry-preview','css','billing-views.css')]
]) copy(path.join(extRoot,from),to);
const billingPos=path.join(previewJs,'pos.js');
write(billingPos,integrateProPos(integrateBillingViews(read(billingPos),{limited:true})));
const billingMedia=path.join(previewJs,'media.js');
write(billingMedia,integrateBillingMedia(read(billingMedia)));
rewrite(demos);
const demoWorker=path.join(demos,'sw.js');
let worker=read(demoWorker);
worker=replaceRequired(worker,'const VERSION = "marvels-storefront-v48";','const VERSION = "marvels-branded-demo-20270102l";');
write(demoWorker,worker);
const logicPath=path.join(demos,'industry-preview','js','data','logic.js');
let logic=read(logicPath);
logic=replaceRequired(logic,'  if (!s) return "";\n  if (/^direct-image:', '  if (!s) return "";\n  if (/^\\/demos\\/industry-preview\\/assets\\/[a-z0-9_-]+\\/[a-z0-9_-]+\\.(?:jpe?g|png|webp|gif)$/i.test(s)) return s;\n  if (/^direct-image:');
write(logicPath,logic);

const showroom=replaceRequired(read(path.join(source,'showroom.html')),'<html lang="en">','<html lang="en" data-industry-showroom="true">')
  .replaceAll('./industry-preview/','../industry-preview/')
  .replaceAll('showroom-boot-v47.js"','showroom-boot-v47.js?v=brand20270102l"')
  .replaceAll('href="css/','href="../css/')
  .replace('</head>','<link rel="stylesheet" href="../industry-preview/css/extension-themes.css" /><link rel="stylesheet" href="../industry-preview/css/showroom-billing-layout.css?v=20270102l" /><link rel="stylesheet" href="../industry-preview/css/billing-views.css?v=20270102l" /><link rel="stylesheet" href="../industry-preview/css/pro-layout.css?v=20270102l" /></head>');
write(path.join(demos,'pos','index.html'),versionImports(showroom));
const showcase=read(path.join(source,'industry-preview','showcase.html'))
  .replace('<section aria-labelledby="choose">','<p class="note"><a href="/demos/extensions/">Explore POS themes and plugins →</a> · Try the browser-only extension preview.</p>\n    <section aria-labelledby="choose">')
  .replaceAll('href="css/','href="industry-preview/css/')
  .replaceAll('src="js/','src="industry-preview/js/')
  .replaceAll('v=client31','v=brand20270102l')
  .replace('<span class="mark" aria-hidden="true">◆</span>','<img src="/mark.svg" width="36" height="36" alt="" style="display:block;flex:none">')
  .replace('<head>','<head>\n<link rel="icon" href="/mark.svg" type="image/svg+xml">');
if(!showcase.includes('src="/mark.svg"'))throw Error('Showcase branding contract changed');
if(!showcase.includes('href="/demos/extensions/"'))throw Error('Extension showcase link missing');
copy(path.resolve(extensionArg),path.join(demos,'extensions'));
copy(path.join(root,'patches','showroom-billing-layout.css'),path.join(demos,'extensions','css','showroom-billing-layout.css'));
const extensionIndex=path.join(demos,'extensions','index.html');
write(extensionIndex,replaceRequired(read(extensionIndex),'</head>','<link rel="stylesheet" href="css/showroom-billing-layout.css?v=20270102l" /></head>'));
write(path.join(demos,'index.html'),showcase);
const showcaseJs=path.join(demos,'industry-preview','js','showcase.js');
let sj=read(showcaseJs);
sj=replaceRequired(sj,"'../showroom.html?industry='","'pos/?industry='");
sj=sj.split('\n').filter(l=>!l.includes("const source=document.createElement('a')")).join('\n')
  .replace(',...(meta.sourceUrl?[source]:[])','');
write(showcaseJs,sj.replaceAll('v=client31','v=brand20270102l'));
// The preview uses the same template as the downloadable storefront.
const templatePath=path.join(demos,'storefront-visit-v47.html');
function polishStorefront(template) {
template=replaceRequired(template,"if(/^(https:","if(/^\\/demos\\/industry-preview\\/assets\\/[a-z0-9_-]+\\/[a-z0-9_-]+\\.(?:jpe?g|png|webp|gif)$/i.test(p.imageUrl||\"\")||/^(https:");
const wordStart=template.indexOf('function sqDownload(){');
const wordEnd=template.indexOf('function render(){',wordStart);
if(wordStart<0 || wordEnd<0) throw new Error('Store quote export contract changed');
template=template.slice(0,wordStart)+read(path.join(root,'scripts','storefront-quote-docx.js'))+'\n'+template.slice(wordEnd);
template=replaceRequired(template,'Download DOC','Download Word (.docx)');
const copyStart=template.indexOf("$('sqCopy').onclick=async()=>{");
const copyEnd=template.indexOf("$('quoteRequestForm').onsubmit=",copyStart);
if(copyStart<0||copyEnd<0)throw Error('Quote copy handler changed');
const copyHandler=`$('sqCopy').onclick=async()=>{
 const txt=sqText(quoteDraft),dialog=$('quoteDialog'),status=$('sqStatus');
 const ok=await copyStoreText(txt,dialog);
 status.textContent=ok?'Quote copied.':'Copy unavailable. Select the details below.';
 let field=$('quoteCopyFallback');
 if(!ok){if(!field){field=el('textarea');field.id='quoteCopyFallback';field.readOnly=true;field.setAttribute('aria-label','Quote text to copy');status.after(field);}
 field.value=txt;field.focus();field.select();}
 else if(field)field.remove();
};
`;
template=template.slice(0,copyStart)+copyHandler+template.slice(copyEnd);
template=replaceRequired(template,'</head>','<style>'+read(path.join(root,'scripts','storefront-polish.css'))+'</style></head>');
template=replaceRequired(template,'function buildQuoteDocx(',read(path.join(root,'scripts','storefront-clipboard.js'))+'\nfunction buildQuoteDocx(');

return template;
}
let template=polishStorefront(read(templatePath));
const pagesJs=read(path.join(root,'scripts','storefront-pages.js'));
const pagesCss=read(path.join(root,'scripts','storefront-pages.css'));
template=upgradeStorefront(template,pagesJs,pagesCss);
write(templatePath,template);
write(path.join(demos,'storefront-visit-v48.html'),template);
write(path.join(demos,'storefront-visit-v49.html'),template);
const connected=upgradeStorefront(polishStorefront(read(path.join(demos,'storefront.html'))),pagesJs,pagesCss);
write(path.join(demos,'storefront.html'),connected);
buildManualInstaller(source,output);
// Add the billing presentation to the packaged POS without changing setup or data handling.
const installedPos=path.join(output,'install','pos');
for(const p of ['js/billing-views.mjs','css/billing-views.css','js/pro-layout.mjs','css/pro-layout.css'])
  copy(path.join(extRoot,p),path.join(installedPos,p));
const installedBilling=path.join(installedPos,'js','pos.js');
write(installedBilling,integrateProPos(integrateBillingViews(read(installedBilling))));
const installedSettings=path.join(installedPos,'js','settings.js');
write(installedSettings,integrateProSettings(read(installedSettings)));
const installedMedia=path.join(installedPos,'js','media.js');
write(installedMedia,integrateBillingMedia(read(installedMedia)));
const installedIndex=path.join(installedPos,'index.html');
write(installedIndex,integrateProIndex(integrateBillingStyles(read(installedIndex))));
integrateDirectQuoteClient(p=>read(path.join(installedPos,p)),(p,s)=>write(path.join(installedPos,p),s));
const installedWorker=path.join(installedPos,'sw.js');
let installedSw=replaceRequired(read(installedWorker),'const VERSION = "marvels-auto-install-v6";','const VERSION = "marvels-auto-install-v9";');
installedSw=replaceRequired(installedSw,'const ASSETS = [','const ASSETS = [\n  "js/billing-views.mjs", "css/billing-views.css", "js/pro-layout.mjs", "css/pro-layout.css",');
installedSw=replaceRequired(installedSw,'const VERSION = "marvels-auto-install-v9";','const VERSION = "marvels-auto-install-v10-direct-quotes";');
write(installedWorker,installedSw);
write(path.join(output,'install','pos','storefront-visit-v47.html'),template);
write(path.join(output,'install','pos','storefront.html'),connected);
if (!template.includes('async function api(') || !template.includes('const money=')) throw new Error('Incompatible storefront template');
const studioPath=path.join(demos,'industry-preview','js','showroom-storefront-v47.js');
let studio=read(studioPath);
studio=replaceRequired(studio,'../../storefront-visit-v47.html','../../storefront-visit-v49.html?v=20270102l');
const previewStart=studio.indexOf('  function preview(){');
const previewEnd=studio.indexOf('  configure();',previewStart);
if (previewStart<0 || previewEnd<0) throw new Error('Storefront studio contract changed');
studio=studio.slice(0,previewStart)+read(path.join(root,'scripts','showroom-preview-function.txt'))+'\n'+studio.slice(previewEnd);
write(studioPath,studio);
// Permit only the bundled, validated image paths when preparing an export.
const themePath=path.join(demos,'industry-preview','js','storefront-theme.js');
let theme=read(themePath);
theme=replaceRequired(theme,'imageUrl:/^https:', 'imageUrl:/^\\/demos\\/industry-preview\\/assets\\/[a-z0-9_-]+\\/[a-z0-9_-]+\\.(?:jpe?g|png|webp|gif)$/i.test(p.imageUrl||"")||/^https:');
theme=replaceRequired(theme,'u=new URL(url);','u=new URL(url,location.origin);');
theme=replaceRequired(theme,'const approved=u.protocol==="https:" && u.hostname==="deebong.github.io" &&\n    u.pathname.startsWith("/POS-v3-staging/industry-preview/assets/");',
  'const approved=(u.origin===location.origin && /^\\/demos\\/industry-preview\\/assets\\/[a-z0-9_-]+\\/[a-z0-9_-]+\\.(?:jpe?g|png|webp|gif)$/i.test(u.pathname)) || (u.protocol==="https:" && u.hostname==="deebong.github.io" && u.pathname.startsWith("/POS-v3-staging/industry-preview/assets/"));');
theme=replaceRequired(theme,"result[i].imageUrl=await cache.get(url);","result[i].imageUrl=await cache.get(url); if(result[i].imageUrl.startsWith('/demos/')) result[i].imageUrl=new URL(result[i].imageUrl,location.origin).href;");
const slipStart=theme.indexOf('function showRequestSlip(row){'),slipEnd=theme.indexOf('async function api(action,data={})',slipStart);
if(slipStart<0||slipEnd<0)throw Error('Request slip contract changed');
theme=theme.slice(0,slipStart)+read(path.join(root,'scripts','storefront-request-slip.txt'))+'\n'+theme.slice(slipEnd);
write(themePath,theme);
write(path.join(output,'install','pos','js','storefront-theme.js'),theme);
const boot=path.join(demos,'industry-preview','js','showroom-boot-v47.js');
let bs=read(boot);
bs=replaceRequired(bs,"new URL('showcase.html',base)","new URL('../',base)");
bs=bs.split('\n').filter(l=>!l.includes('const source=document.createElement')).join('\n')
  .replace('toolbar.append(label,source,all,goLive,workbook,reset)','toolbar.append(label,all,goLive,workbook,reset)');
bs=bs.replace('toolbar.append(label,all,goLive,workbook,reset);',`const setup=document.createElement('a');setup.className='btn btn-outline';setup.href='/install/';setup.textContent='Set up your store';toolbar.append(label,all,goLive,workbook,reset,setup);`);
write(boot,bs);
// Select a real local product image for each industry card where available.
const names={dailymart:'DailyMart supermarket',villagefresh:'VillageFresh dry fruits & nuts',grocery:'Grocery store',oil:'Oil mill',cosmetics:'Cosmetics store',clothing:'Clothing retail',drone:'Drone accessories',computer:'PC & laptop hardware',wholesale:'Computer accessories wholesale',refurbished:'Refurbished workstations',restaurant:'Restaurant'};
const accents={dailymart:'#19734d',villagefresh:'#88602d',grocery:'#16835d',oil:'#a66b16',cosmetics:'#ad477a',clothing:'#8059a5',drone:'#2764c5',computer:'#3659b8',wholesale:'#147b89',refurbished:'#42566d',restaurant:'#c35c3d'};
const meta={};
for (const [id,name] of Object.entries(names)) {
  const catalogId=['dailymart','villagefresh'].includes(id)?'grocery':id;
  const catalogFile=path.join(demos,'industry-preview','js','data',catalogId+'-catalog.js');
  const catalog=read(catalogFile);
  const start=catalog.indexOf(' = ');
  const rows=JSON.parse(catalog.slice(start+3).trim().replace(/;$/,''));
  const match=rows.find(r=>typeof r[3]==='string' && r[3].startsWith('/demos/industry-preview/assets/') && (id!=='villagefresh'||/cashew|almond|raisin/i.test(r[1])));
  if(!match || !fs.existsSync(path.join(output,match[3].slice(1)))) throw new Error('Missing matching demo image: '+id);
  meta[id]={name,accent:accents[id],image:match[3],sourceName:'',sourceUrl:'',productCount:id==='dailymart'?3000:120};
}
write(path.join(demos,'industry-preview','js','showcase-meta.js'),'export const showcaseMeta = '+JSON.stringify(meta,null,2)+';\n');
console.log('Built branded site and '+Object.keys(meta).length+' industry demos.');



