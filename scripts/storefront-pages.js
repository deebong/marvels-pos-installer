// Navigation for the exported storefront. Checkout and account actions use the
// existing storefront API and dialogs.
const storePageContent = window.MARVELS_STOREFRONT_CONTENT ||
  (typeof OFFLINE_STORE !== 'undefined' ? {email: OFFLINE_STORE.email} : {});
const storeCartKey = 'marvels:cart:v1:' +
  (typeof OFFLINE_STORE !== 'undefined' ? OFFLINE_STORE.key :
    ENDPOINT === '__POS_ENDPOINT__' && typeof STORE_SNAPSHOT !== 'undefined' ?
      'preview:' + STORE_SNAPSHOT.name : ENDPOINT);
function persistStoreCart(){
  try { localStorage.setItem(storeCartKey, JSON.stringify([...cart])); } catch (_) {}
}
function restoreStoreCart(){
  try {
    const saved=JSON.parse(localStorage.getItem(storeCartKey)||'[]');
    if(!Array.isArray(saved)) return;
    for(const entry of saved){
      if(!Array.isArray(entry)) continue;
      const [id,qty]=entry, p=products.find(x=>x.id===id);
      if(p && Number.isSafeInteger(qty) && qty>0 && p.stock>0) cart.set(id,Math.min(qty,p.stock));
    }
  } catch (_) {}
}
const pageNav=el('nav',null,'store-pages-nav');
pageNav.setAttribute('aria-label','Store pages');
const pagePanel=el('section',null,'store-info');
pagePanel.hidden=true;
pagePanel.setAttribute('aria-live','polite');
const storeLayout=document.querySelector('.layout');
storeLayout.before(pageNav,pagePanel);
// Native hash links in a sandboxed srcdoc can resolve to the host page.
let activeStoreRoute=location.hash.slice(1);
function routeStore(route){
  activeStoreRoute=route;
  if(location.protocol!=='about:') location.hash=route;
  shopPageRoute();
}
const pageLabels=[['shop','Shop'],['about','About'],['shipping','Shipping & returns'],['contact','Contact']];
for(const [id,label] of pageLabels){
  const a=el('a',label);a.href='#page/'+id;a.dataset.page=id;
  a.addEventListener('click',e=>{e.preventDefault();routeStore('page/'+id);});pageNav.append(a);
}
const accountLink=button('My orders',()=>$('accountButton').click());
accountLink.hidden=true;
pageNav.append(accountLink);
function shopPageRoute(){
  const hash=activeStoreRoute, product=hash.startsWith('product/');
  const id=hash.startsWith('page/')?hash.slice(5):'shop';
  const show=product || ['about','shipping','contact'].includes(id);
  storeLayout.hidden=show;pagePanel.hidden=!show;
  for(const a of pageNav.querySelectorAll('[data-page]')){
    if(a.dataset.page===(show&&!product?id:'shop'))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  if(!show)return;
  pagePanel.replaceChildren();
  const back=el('a','Back to shop','store-page-back');back.href='#page/shop';
  back.addEventListener('click',e=>{e.preventDefault();routeStore('page/shop');});pagePanel.append(back);
  if(product){
    const p=products.find(x=>String(x.id)===hash.slice(8));
    if(!p){pagePanel.append(el('h2','Product unavailable'));return;}
    const grid=el('div',null,'store-detail-grid'), details=el('div');
    if(/^(https:\/\/|data:image\/(?:jpeg|png|webp);base64,|\/demos\/)/i.test(p.imageUrl||'')){
      const img=el('img',null,'store-detail-image');img.alt=p.name;img.src=p.imageUrl;grid.append(img);
    }
    details.append(el('p',p.category||'Product','muted'),el('h2',p.name),
      el('p',money(p.price)+' / '+(p.unit||'pc')),el('p',p.stock+' in stock','muted'));
    if(p.sku)details.append(el('p','SKU: '+p.sku,'muted'));
    const actions=el('div',null,'store-detail-actions');
    const add=button('Add to cart',()=>{
      change(p.id,(cart.get(p.id)||0)+1);
      add.disabled=(cart.get(p.id)||0)>=p.stock;
      $('cartPanel').classList.add('open');
    },'primary');
    add.disabled=(cart.get(p.id)||0)>=p.stock;actions.append(add);details.append(actions);
    grid.append(details);pagePanel.append(grid);return;
  }
  const name=$('title').textContent;
  if(id==='about'){
    pagePanel.append(el('h2','About '+name),el('p',storePageContent.about||'Browse the catalogue or contact the store for help choosing a product.'));
  }else if(id==='shipping'){
    pagePanel.append(el('h2','Shipping & returns'),el('p',storePageContent.shipping||'Delivery options and charges are confirmed by the store before an order is accepted. Contact the store for its current returns policy.'));
  }else{
    pagePanel.append(el('h2','Contact '+name),el('p',storePageContent.contact||'Contact the store for product, delivery or order enquiries.'));
    const actions=el('div',null,'store-detail-actions');
    if(storeWhatsApp){const a=el('a','WhatsApp the store','store-page-back');a.href='https://wa.me/'+storeWhatsApp;a.target='_blank';a.rel='noopener noreferrer';actions.append(a);}
    if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storePageContent.email||'')){
      const a=el('a','Email the store','store-page-back');a.href='mailto:'+encodeURIComponent(storePageContent.email);actions.append(a);
    }
    if(!actions.childElementCount)actions.append(el('p','Contact details are not configured for this store.','muted'));
    pagePanel.append(actions);
  }
}
window.addEventListener('hashchange',()=>{activeStoreRoute=location.hash.slice(1);shopPageRoute();});
window.addEventListener('store:catalog-ready',()=>{
  accountLink.hidden=$('accountButton').hidden;
  shopPageRoute();
});
shopPageRoute();
