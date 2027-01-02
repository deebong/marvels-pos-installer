export function upgradeStorefront(html, js, css) {
  function replace(old, value) {
    if (html.split(old).length !== 2) throw Error('Storefront contract changed: ' + old);
    html = html.replace(old, () => value);
  }
  replace('card.append(details,add);', `card.append(details,add,button('View details',()=>{location.hash='product/'+selected.p.id;},'detail-link'));`);
  replace('function render(){', 'function render(){persistStoreCart();');
  replace('products=r.products;', 'products=r.products;restoreStoreCart();');
  replace('document.title=r.name;render();', `document.title=r.name;render();window.dispatchEvent(new Event('store:catalog-ready'));`);
  const headEnd = html.indexOf('</head>');
  if (headEnd < 0) throw Error('Storefront head missing');
  html = html.slice(0, headEnd) + '<style>' + css + '</style>' + html.slice(headEnd);
  // Offline catalog promises can resolve immediately after the main script.
  // Initialize navigation and cart helpers before starting that request.
  replace("api('shopCatalog').then", js + "\napi('shopCatalog').then");
  return html;
}
