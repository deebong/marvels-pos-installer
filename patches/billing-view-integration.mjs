// Build-time integration for the POS and the isolated industry showroom.
function replaceOne(source, before, after) {
  const at=source.indexOf(before);
  if (at<0 || source.indexOf(before,at+before.length)>=0) throw Error("Billing integration contract changed: "+before);
  return source.slice(0,at)+after+source.slice(at+before.length);
}
export function integrateBillingViews(source, {limited=false, stockExpression="availableStock"}={}) {
  source='import {readBillingView,writeBillingView,isBillingView,billingViewControls,syncBillingViewControls,renderBillingAlternative} from "./billing-views.mjs";\n'+source;
  source=replaceOne(source,"function renderGrid() {",'let billingView="standard";\n\nfunction renderGrid() {');
  source=replaceOne(source,'  const grid = $("#posGrid", root);','  const grid = $("#posGrid", root);\n  grid.dataset.billingView=billingView;');
  source=replaceOne(source,'<div class="pic" style="--tint:${catTint(p.category)}">${mediaHtml(p)}</div>','<div class="pic" style="--tint:${catTint(p.category)}">${mediaHtml(p,{photo:true})}</div>');
  const alt='  if (billingView!=="standard") {\n' +
    '    const shown='+ (limited?'list.slice(0,gridLimit)':'list') +';\n' +
    '    grid.innerHTML=renderBillingAlternative(billingView,shown,{getStock:'+stockExpression+',stockStatus,esc,money,num,inCart})' +
    (limited?' + (list.length>gridLimit ? `<button class="btn btn-outline" type="button" data-load-more style="grid-column:1/-1">Show more products (${gridLimit} of ${list.length})</button>` : "")':'')+';\n' +
    '    return;\n  }\n';
  source=replaceOne(source,'  grid.innerHTML = list',alt+'  grid.innerHTML = list');
  source=replaceOne(source,'export async function mount(el) {','export async function mount(el) {\n  billingView=readBillingView();');
  const scans=source.match(/<button\b[^>]*\bid="posScan"[^>]*>[\s\S]*?<\/button>/g);
  if(scans?.length!==1) throw Error("Scan button contract changed");
  source=replaceOne(source,scans[0],scans[0]+'\n        ${billingViewControls(billingView)}');
  const click='  $("#posGrid", el).addEventListener("click", (e) => {';
  const controls='  $(".billing-view-switch", el).addEventListener("change", e=>{\n' +
    '    const view=e.target.value;\n' +
    '    if(!e.target.matches("[data-billing-view-select]") || !isBillingView(view) || view===billingView) return;\n' +
    '    billingView=view; writeBillingView(view); syncBillingViewControls(el,view);\n' +
    '    $("#posGrid",el).scrollTop=0; renderGrid();\n' +
    '  });\n';
  return replaceOne(source,click,controls+click);
}
export function integrateBillingMedia(source) {
  source=replaceOne(source,'export function mediaHtml(p) {','export function mediaHtml(p, {photo=photoMode()}={}) {');
  return replaceOne(source,'const url = photoMode() ? safeImageUrl(p && p.imageUrl) : "";','const url = photo ? safeImageUrl(p && p.imageUrl) : "";');
}
export function integrateBillingStyles(html) {
  return replaceOne(html,'href="css/pos-fixes.css" />','href="css/pos-fixes.css" /><link rel="stylesheet" href="css/billing-views.css" />');
}

