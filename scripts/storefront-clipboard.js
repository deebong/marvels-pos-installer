async function copyStoreText(text, dialog) {
 if (!text) return false;
 if (typeof window!=='undefined' && window.parent!==window && location.origin==='null') {
  const copied=await new Promise(resolve=>{
   const id='copy-'+Math.random().toString(36).slice(2);
   const finish=value=>{clearTimeout(timer);window.removeEventListener('message',receive);resolve(value);};
   const receive=e=>{if(e.source===window.parent && e.data?.type==='marvels-copy-result' && e.data.id===id)finish(e.data.ok===true);};
   const timer=setTimeout(()=>finish(false),2000);
   window.addEventListener('message',receive);
   window.parent.postMessage({type:'marvels-copy-text',id,text},'*');
  });
  if(copied)return true;
 }
 // Select in the active dialog so the browser copies the text, not the page URL.
 const field=document.createElement('textarea');
 field.value=text;field.setAttribute('aria-label','Text to copy');
 field.style.cssText='position:fixed;left:12px;bottom:12px;width:2px;height:2px;opacity:0.01';
 const previous=document.activeElement;
 (dialog||document.body).append(field);
 let copied=false;
 try {
  field.focus();field.select();field.setSelectionRange(0,field.value.length);
  copied=document.execCommand('copy')===true;
 } catch {} finally {field.remove();if(previous && previous.focus)previous.focus();}
 if(copied)return true;
 try {
  if(navigator.clipboard && navigator.clipboard.writeText){
   await navigator.clipboard.writeText(text);return true;
  }
 } catch {}
 return false;
}
