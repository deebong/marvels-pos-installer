function once(source, before, after) {
  const at=source.indexOf(before);
  if(at<0 || source.indexOf(before,at+before.length)>=0) throw Error("Pro layout contract changed: "+before);
  return source.slice(0,at)+after+source.slice(at+before.length);
}
export function integrateProSettings(source) {
  source='import {mountProLayout,openProSection} from "./pro-layout.mjs";\n'+source;
  source=once(source,"  mountPluginSettings(el);","  mountProLayout(el);\n  mountPluginSettings(el);");
  source=source.replace("Admin themes and GST templates","Storefront, installer and GST theme extensions")
    .replace("Custom themes and templates are planned. Store profile &amp; appearance already includes built-in colours and GST invoice styles.",
      "Dashboard themes are available in Appearance &amp; add-ons. The other extension areas are planned.");
  const old='settingsColumn.querySelector("#storefrontPanel")?.closest(".pro-panel")?.scrollIntoView({block:"start"});';
  if(source.includes(old)) source=once(source,old,'openProSection(settingsColumn,"#storefrontPanel")?.closest(".pro-panel")?.scrollIntoView({block:"start"});');
  return source;
}
export function integrateProPos(source) {
  const marker='  $("#posGrid", el).addEventListener("click", (e) => {';
  const start=source.indexOf(marker);
  if(start<0) throw Error("Billing click handler changed");
  const end=source.indexOf("  });",start);
  if(end<0) throw Error("Billing click handler incomplete");
  const handler=once(source.slice(start,end),'    const card = e.target.closest(".pcard");',
    '    const row=e.target.closest("tr[data-billing-row]");\n    const card = e.target.closest(".pcard") || row?.querySelector(".billing-list-add");');
  return source.slice(0,start)+handler+source.slice(end);
}
export function integrateProIndex(source) {
  return once(source,'href="css/billing-views.css" />',
    'href="css/billing-views.css" /><link rel="stylesheet" href="css/pro-layout.css" />');
}
export function integrateProWorker(source, version) {
  source=once(source,'const ASSETS = [','const ASSETS = [\n  "js/pro-layout.mjs", "css/pro-layout.css",');
  const match=source.match(/const VERSION = "[^"]+";/);
  if(!match) throw Error("Service worker version contract changed");
  return source.replace(match[0],'const VERSION = "'+version+'";');
}

