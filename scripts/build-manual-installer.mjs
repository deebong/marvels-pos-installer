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
 write('index.html',replace(read('index.html'),'<head>','<head>'+namespace));
 let idb=read('js/data/idb.js');
 idb=replace(idb,'const DB_NAME = "marvels-pos";','const DB_NAME = "marvels-pos-manual-v1";');
 idb=replace(idb,'const LEGACY_DB_NAME = ["fresh", "mart-pos"].join("");','const LEGACY_DB_NAME = "marvels-pos-manual-no-legacy";');
 write('js/data/idb.js',idb);
 let direct=read('js/data/direct-config.js');
 const a=direct.indexOf('export function isDirectUrl('),b=direct.indexOf('export function isAppsScriptUrl(',a);
 if(a<0||b<0)throw Error('Direct configuration contract changed');
 direct=direct.slice(0,a)+'export function isDirectUrl(){return false;}\n'+direct.slice(b);
 write('js/data/direct-config.js',direct);
 let wizard=read('js/installation.js');
 const start=wizard.indexOf('<section class="install-step" data-step="-2">'),end=wizard.indexOf('<section class="install-step" data-step="-1">',start);
 if(start<0||end<0)throw Error('Installer steps changed');
 wizard=wizard.slice(0,start)+`<section class="install-step" data-step="-2"><div class="cards-vertical">
 <label class="selection-card"><input type="radio" name="iSetupMode" value="manual" checked>
 <div class="card-text"><h3>Manual setup</h3><p>Use this PC only or connect your own Google Sheet and Apps Script.</p></div></label>
 </div></section>\n            `+wizard.slice(end);
 wizard=replace(wizard,'location.assign("https://onboarding-staging.marvels.pro/?flow=new"); return;','throw new Error("Automatic setup is unavailable here. Choose manual setup.");');
 write('js/installation.js',wizard);
 let sw=read('sw.js');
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
