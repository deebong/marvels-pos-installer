import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function replace(s,a,b){
 if(!s.includes(a))throw Error('Manual installer source contract changed: '+a);
 return s.replace(a,b);
}
export function buildManualInstaller(source,output){
 const dest=path.join(output,'install','pos');
 fs.mkdirSync(dest,{recursive:true});
 const copy=(a,b=a)=>{const target=path.join(dest,b);fs.mkdirSync(path.dirname(target),{recursive:true});fs.cpSync(path.join(source,a),target,{recursive:true});};
 const read=p=>fs.readFileSync(path.join(dest,p),'utf8');
 const write=(p,s)=>fs.writeFileSync(path.join(dest,p),s);
 for(const p of ['css','js','data','icons','vendor','index.html','manifest.webmanifest','sw.js','apps-script/Code.gs',
  'storefront.html','storefront-visit-v42.html','storefront-visit-v43.html','storefront-visit-v47.html','quote.html','industry-preview/js'])copy(p);
 // Separate manual setup from demos and other POS deployments on this origin.
 const namespace=`<script>
 (function(){
  const prefix='marvels.manual.install.v1.';
  function scoped(storage){
   const keys=()=>Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(k=>k&&k.startsWith(prefix)).map(k=>k.slice(prefix.length));
   return {get length(){return keys().length},key:i=>keys()[i]??null,getItem:k=>storage.getItem(prefix+k),
    setItem:(k,v)=>storage.setItem(prefix+k,String(v)),removeItem:k=>storage.removeItem(prefix+k),
    clear:()=>keys().forEach(k=>storage.removeItem(prefix+k))};
  }
  const local=window.localStorage,session=window.sessionStorage;
  Object.defineProperty(window,'localStorage',{value:scoped(local)});
  Object.defineProperty(window,'sessionStorage',{value:scoped(session)});
 })();
 </script>`;
 write('index.html',replace(replace(read('index.html'),'<head>','<head>'+"<script>if([\"manual\",\"install\"].includes(new URLSearchParams(location.search).get(\"setupMode\")))document.documentElement.classList.add(\"manual-setup-boot\",\"manual-setup-active\");</script><style>html.manual-setup-boot .app{visibility:hidden}html.manual-setup-boot:before{content:\"Opening installer…\";position:fixed;inset:0;display:grid;place-items:center;background:#f8fafc;color:#334155;font:500 16px system-ui;z-index:99999}html.manual-setup-active .setup-ui{position:fixed;inset:0;z-index:9999;overflow:auto}</style>"+namespace),'js/app.js?v=quote46','js/app.js?v=manual-entry-v3'));
 // An explicit Install POS entry must mount the wizard even when a local
 // installation marker exists. Do not show the app shell while it boots.
 let app=read('js/app.js');
 app=replace(app,'const installation = await checkInstallation();',
  'const manualEntry = ["manual","install"].includes(new URLSearchParams(location.search).get("setupMode"));\n  const installation = manualEntry ? { installed: false } : await checkInstallation();');
 app=replace(app,'await showInstallationWizard(bootView);',
  'await showInstallationWizard(bootView);\n    document.documentElement.classList.remove("manual-setup-boot");');
 app=replace(app,'window.addEventListener("installation:complete", () => { navigate(); resolve(); }, { once: true });',
  'window.addEventListener("installation:complete", () => { if (manualEntry) { const u = new URL(location.href); u.searchParams.delete("setupMode"); history.replaceState(null,"",u); document.documentElement.classList.remove("manual-setup-active"); } navigate(); resolve(); }, { once: true });');
 write('js/app.js',app);
 let idb=read('js/data/idb.js');
 idb=replace(idb,'const DB_NAME = "marvels-pos";','const DB_NAME = "marvels-pos-manual-v1";');
 idb=replace(idb,'const LEGACY_DB_NAME = ["fresh", "mart-pos"].join("");','const LEGACY_DB_NAME = "marvels-pos-manual-no-legacy";');
 write('js/data/idb.js',idb);
 // Restrict the branded transport to the production endpoint. The locator is not a credential.
 let direct=read('js/data/direct-config.js');
 const a=direct.indexOf('export function isDirectUrl('),b=direct.indexOf('export function isAppsScriptUrl(',a);
 if(a<0||b<0)throw Error('Direct configuration contract changed');
 direct=direct.slice(0,a)+`export function isDirectUrl(value) {
  try {
   const u=new URL(String(value||""));
   return u.protocol==="https:" && u.hostname==="onboarding.marvels.pro" &&
    !u.port && !u.username && !u.password && !u.hash && u.pathname==="/direct/pos-api.php" &&
    [...u.searchParams.keys()].length===1 && /^[a-f0-9]{64}$/.test(u.searchParams.get("store")||"");
  } catch { return false; }
 }
`+direct.slice(b);
 write('js/data/direct-config.js',direct);
 let wizard=read('js/installation.js');
 wizard=replace(wizard,'https://onboarding-staging.marvels.pro/?flow=new','https://onboarding.marvels.pro/direct/index.php');
 wizard=wizard.replaceAll('This staging store must be initialized','This store must be initialized').replaceAll('Initialize this staging store','Initialize this store');
 write('js/installation.js',wizard);
 let settings=read('js/settings.js');
 const formRead='    v.receiptCustomerPhone = form.querySelector(\'[name="receiptCustomerPhone"]\')?.checked ? "true" : "false";';
 settings=replace(settings,formRead,formRead+'\n    delete v.upiDefault; // UI-only radio index.');
 write('js/settings.js',settings);
 // Apply only to the reviewed, pinned catalog source.
 const catalog=read('js/demo-catalog-ui.js');
 const blob=createHash('sha1').update('blob '+Buffer.byteLength(catalog)+'\0').update(catalog).digest('hex');
 if(blob!=='ba32d46814f17ac766316b0bfc1729ed809a68cc')throw Error('Catalog source changed; review direct Sheets patch');
 write('js/demo-catalog-ui.js',fs.readFileSync(new URL('../patches/demo-catalog-ui-direct-v2.js',import.meta.url),'utf8'));
 for(const [file,sha,patch] of [
  ['js/data/hybrid-adapter.js','a33144e3480ef36ab515a162ad37920219168908','hybrid-adapter-direct-catalog-v1.js'],
  ['js/data/sheets-adapter.js','b73f8c68126aa1692f8a8b5fad9c073503bb929f','sheets-adapter-direct-catalog-v1.js']]){
   const source=read(file);
   if(createHash('sha1').update('blob '+Buffer.byteLength(source)+'\0').update(source).digest('hex')!==sha)
     throw Error('Catalog adapter source changed: '+file);
   write(file,fs.readFileSync(new URL('../patches/'+patch,import.meta.url),'utf8'));
 }
 let sw=read('sw.js');
 sw=replace(sw,'const VERSION = "marvels-storefront-v48";','const VERSION = "marvels-auto-install-v6";');
 sw=replace(sw,'const CACHE = `marvels-pos-${VERSION}`;','const CACHE = `marvels-manual-pos-${VERSION}`;');
 sw=replace(sw,'const FONT_CACHE = "marvels-pos-fonts";','const FONT_CACHE = "marvels-manual-pos-fonts";');
 sw=replace(sw,'const IMG_CACHE = "marvels-pos-images";','const IMG_CACHE = "marvels-manual-pos-images";');
 const act=sw.indexOf('const LEGACY_CACHE_PREFIX ='),next=sw.indexOf('self.addEventListener("message"',act);
 if(act<0||next<0)throw Error('Service worker activation contract changed');
 sw=sw.slice(0,act)+`self.addEventListener("activate",event=>{event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith("marvels-manual-pos-")&&k!==CACHE&&k!==FONT_CACHE&&k!==IMG_CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
 })());});\n`+sw.slice(next);
 write('sw.js',sw);
}

