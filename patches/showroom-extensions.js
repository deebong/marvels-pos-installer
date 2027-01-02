import {EXT_CATALOG,extEmpty,extValidate,extApply,extPublic} from "./data/extension-core.js";
import {extensionChangePlan} from "./data/extension-plan.js";
import {dashboardExtensionCards} from "./extension-sdk.js";
import {esc,icon} from "./ui.js";
import {state} from "./store.js";
import {can} from "./staff.js";

// Browser-only showroom controls. Never connect these controls to a store backend.
const key="showroom.extensions.v1";
const enabled=()=>!!window.__MARVELS_SHOWROOM__ && !window.__MARVELS_EXTENSION_PREVIEW__;
function read() {
  try {
    const raw=localStorage.getItem(key);
    if(raw) return extValidate(JSON.parse(raw));
  } catch {}
  let initial=extEmpty();
  for(const id of ["stock-overview"]) {
    initial=extApply(initial,{id,operation:"install"});
    initial=extApply(initial,{id,operation:"enable"});
  }
  return initial;
}
function paint(registry) {
  document.documentElement.dataset.extensionTheme=extPublic(registry).activeTheme || "none";
}
if(enabled()) paint(read());

export function mountShowroomExtensions(root) {
  const host=root.querySelector("#showroomExtensionManager");
  if(!enabled() || !host) return;
  host.innerHTML='<div class="sec-head"><span class="stat-icon green">'+icon("layers","lg")+'</span><div><h3 id="showroomExtensionTitle">Appearance &amp; add-ons</h3><p class="muted">Choose a dashboard theme and optional tools for this demo.</p></div></div><div class="extension-content"></div>';
  const content=host.querySelector(".extension-content");
  function render(registry, message="") {
    const card=m=>{
      const active=m.type==="theme" ? registry.activeTheme===m.id : !!registry.entries[m.id]?.enabled;
      const intent=active ? "off" : m.type==="theme" ? "activate" : "on";
      const label=m.type==="theme" ? (active ? "Selected · Reset" : "Use theme") : (active ? "On" : "Off");
      return '<article class="extension-card"><div><h5>'+esc(m.title)+'</h5><p>'+esc(m.description)+'</p></div><button type="button" class="btn btn-outline btn-sm" data-ext-id="'+m.id+'" data-intent="'+intent+'"'+(m.type==="plugin" ? ' role="switch" aria-label="'+esc(m.title)+'" aria-checked="'+active+'"' : '')+'>'+label+'</button></article>';
    };
    content.innerHTML='<h4>POS dashboard themes</h4><p class="muted">Select a theme to apply it immediately.</p><div class="extension-grid">'+EXT_CATALOG.filter(m=>m.type==="theme").map(card).join("")+'</div>'+
      '<h4>Inventory plugins</h4><p class="muted">Turn dashboard widgets on or off.</p><div class="extension-grid">'+EXT_CATALOG.filter(m=>m.type==="plugin").map(card).join("")+'</div>'+
      '<p class="extension-note" role="status">'+esc(message || "Changes apply only to this browser’s demo.")+'</p><a class="btn btn-outline btn-sm" href="#/dashboard">View dashboard</a>';
    content.querySelectorAll("[data-ext-id]").forEach(button=>button.onclick=()=>{
      try {
        let next=read();
        for(const op of extensionChangePlan(next,button.dataset.extId,button.dataset.intent)) next=extApply(next,op);
        localStorage.setItem(key,JSON.stringify(next));
        paint(next);
        render(next,"Demo settings saved.");
      } catch { render(read(),"Could not save demo settings. Check browser storage and try again."); }
    });
  }
  render(read());
}

export function mountShowroomWidgets(root,summary) {
  if(!enabled() || !can("lowStock")) return;
  const status=extPublic(read());
  // Count the same positive-quantity batches shown in the inventory expiry view.
  let today;
  try {
    const parts=new Intl.DateTimeFormat("en-CA",{timeZone:state.settings.invoiceTimezone||"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
    const part=t=>parts.find(p=>p.type===t).value;
    today=Date.UTC(Number(part("year")),Number(part("month"))-1,Number(part("day")));
  } catch { return; }
  const horizon=new Date(today+30*86400000).toISOString().slice(0,10);
  const expiring=state.all.filter(p=>p.isActive).reduce((n,p)=>n+(p.stockBatches||[]).filter(b=>b.quantity>0 && /^\d{4}-\d{2}-\d{2}$/.test(b.expiryDate||"") && b.expiryDate<=horizon).length,0);
  const views=dashboardExtensionCards(status,{...summary,expiring});
  if(!views.length) return;
  const grid=document.createElement("section");
  grid.className="extension-widget-grid";
  grid.setAttribute("aria-label","Enabled dashboard plugins");
  for(const view of views) {
    const card=document.createElement("article");
    card.className="card extension-stock";
    card.innerHTML='<div class="extension-widget-head"><span class="extension-widget-icon">'+icon("alert")+'</span><h3>'+esc(view.title)+'</h3></div><div class="extension-widget-lines">'+view.lines.map(l=>'<p>'+esc(l)+'</p>').join("")+'</div><a class="btn btn-outline btn-sm" href="'+esc(view.route)+'">'+esc(view.action)+'</a>';
    grid.append(card);
  }
  root.querySelector(".dashboard-layout .stat-grid")?.after(grid);
}
