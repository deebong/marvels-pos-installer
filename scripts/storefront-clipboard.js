async function copyStoreText(text, dialog) {
 if (!text) return false;
 try {
  if (navigator.clipboard && navigator.clipboard.writeText) {
   await navigator.clipboard.writeText(text);
   return true;
  }
 } catch {}
 // A modal makes the rest of the document inert. Select inside the dialog.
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
 return copied;
}
