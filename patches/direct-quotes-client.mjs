// Apply only to the packaged installer. The showroom keeps its local quote flow.
function once(source,oldText,newText){
  const i=source.indexOf(oldText);
  if(i<0||source.indexOf(oldText,i+oldText.length)>=0)
    throw Error("Direct quotation client contract changed: "+oldText);
  return source.slice(0,i)+newText+source.slice(i+oldText.length);
}
export function integrateDirectQuoteClient(read,write){
  let quotes=read("js/quotes.js");
  quotes=once(quotes,'import { ensureOnlineStaffAuth } from "./staff.js";',
    'import { ensureOnlineStaffAuth, currentStaff } from "./staff.js";');
  quotes=once(quotes,'import { isDirectUrl } from "./data/direct-config.js";',
    'import { isDirectUrl, isAppsScriptUrl } from "./data/direct-config.js";');
  const start=quotes.indexOf("  const cfg=getConfig();",quotes.indexOf("function api()"));
  const end=quotes.indexOf("  return {client:createSheetsAdapter(cfg),url:cfg.url};",start);
  if(start<0||end<0)throw Error("Direct quotation API contract changed.");
  quotes=quotes.slice(0,start)+
    '  const cfg=getConfig();\n'+
    '  if(!cfg.url || cfg.mode==="local" || (!isDirectUrl(cfg.url) && !isAppsScriptUrl(cfg.url))) '+
    'throw new Error("Connect a store to use shared quotations.");\n'+quotes.slice(end);
  quotes=once(quotes,'  if(!await ensureOnlineStaffAuth()) throw new Error("Sign in again to manage quotations.");',
    '  if(!await ensureOnlineStaffAuth()) throw new Error("Sign in again to manage quotations.");\n'+
    '  if(isDirectUrl(getConfig().url)){\n'+
    '    const info=await client.request("ping",{}, {retries:0,timeoutMs:45000});\n'+
    '    if(!info.features?.includes("shared-quotes-v1"))throw new Error("Shared quotations need a hosting service update.");\n'+
    '    if(currentStaff()?.role==="admin" && preparedQuoteUrl!==getConfig().url){\n'+
    '      await client.request("quotePrepare",{}, {retries:0,timeoutMs:45000});\n'+
    '      preparedQuoteUrl=getConfig().url;\n    }\n  }');
  quotes=once(quotes,"async function request(operation, payload={}) {",
    "let preparedQuoteUrl=null;\nasync function request(operation, payload={}) {");
  write("js/quotes.js",quotes);
  let publicQuote=read("js/quote-public.js");
  publicQuote='import {isDirectUrl} from "./data/direct-config.js";\n'+publicQuote;
  publicQuote=once(publicQuote,"  if(!/^https:","  if((!isDirectUrl(c.url)&&!/^https:");
  publicQuote=once(publicQuote,".test(c.url) ||",".test(c.url)) ||");
  write("js/quote-public.js",publicQuote);
  let adapter=read("js/data/sheets-adapter.js");
  adapter=once(adapter,'(action === "loyaltyManage" && payload?.operation === "rate");',
    '(action === "loyaltyManage" && payload?.operation === "rate") || '+
    '(action === "quoteManage" && payload?.operation !== "list");');
  write("js/data/sheets-adapter.js",adapter);
}
