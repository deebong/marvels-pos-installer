// Apply the reviewed direct-quote client to the generated manual installer only.
// Run after build-site.mjs. The pinned POS checkout is read-only.
import fs from "node:fs";
import path from "node:path";

const [siteArg, quotesArg] = process.argv.slice(2);
if (!siteArg || !quotesArg) throw Error("Usage: integrate-direct-quotes.mjs SITE QUOTES_CHECKOUT");
const pos = path.resolve(siteArg, "install/pos");
const source = path.resolve(quotesArg, "public/pos");
const read = p => fs.readFileSync(p, "utf8");
const write = (p, s) => fs.writeFileSync(p, s);
function once(s, anchor, replacement) {
  const i = s.indexOf(anchor);
  if (i < 0 || s.indexOf(anchor, i + anchor.length) >= 0) throw Error("Changed contract: " + anchor);
  return s.slice(0, i) + replacement + s.slice(i + anchor.length);
}
function section(s, start, end, replacement) {
  const a = s.indexOf(start), b = s.indexOf(end, a + start.length);
  if (a < 0 || b < 0 || s.indexOf(start, a + start.length) >= 0) throw Error("Changed section: " + start);
  return s.slice(0, a) + replacement + s.slice(b);
}
for (const file of ["js/quotes.js", "js/quote-document.mjs", "js/quote-public.js", "js/data/quote-handoff.mjs"]) {
  const target = path.join(pos, file);
  fs.mkdirSync(path.dirname(target), {recursive:true});
  fs.copyFileSync(path.join(source, file), target);
}
// The quote document shares the existing invoice ZIP writer.
const invoice = path.join(pos, "js/invoice-docx.js");
let zip = read(invoice);
if (!zip.includes("function zip(entries)") || zip.includes("export function zip(")) throw Error("Changed ZIP writer");
write(invoice, zip + "\nexport {zip};\n");
const doc = path.join(pos, "js/quote-document.mjs");
write(doc, once(read(doc), '"./invoice-docx.js"', '"./invoice-docx.js?v=direct-quote-20270103"'));

const adapter = path.join(pos, "js/data/sheets-adapter.js");
write(adapter, once(read(adapter), '(action === "loyaltyManage" && payload?.operation === "rate");',
  '(action === "loyaltyManage" && payload?.operation === "rate") || (action === "quoteManage" && payload?.operation !== "list");'));

const candidatePos = read(path.join(source, "js/pos.js"));
const start = candidatePos.indexOf("function reviewOnlineQuoteRequest() {");
const end = candidatePos.indexOf("/* ---------- hold / recall ---------- */", start);
const onlineButton = candidatePos.split("\n").filter(l => l.includes('id="btnOnlineQuote"'));
if (start < 0 || end < 0 || onlineButton.length !== 1) throw Error("Changed quote review contract");
const posFile = path.join(pos, "js/pos.js");
let billing = read(posFile);
billing = once(billing, 'import { openQuoteDraft, openQuoteList } from "./quotes.js?v=quote45";',
  'import { openQuoteDraft, openQuoteList } from "./quotes.js?v=direct-quote-20270103";\n' +
  'import { QUOTE_HANDOFF_KEY, readQuoteHandoff } from "./data/quote-handoff.mjs";');
billing = once(billing, '    <div class="cart-checkout-actions">', onlineButton[0] + '\n    <div class="cart-checkout-actions">');
billing = section(billing, "function takeOnlineQuoteRequest() {", "/* ---------- hold / recall ---------- */", candidatePos.slice(start, end));
billing = once(billing, '    } else if (e.target.closest("#btnQuote")) {',
  '    } else if (e.target.closest("#btnOnlineQuote")) {\n      reviewOnlineQuoteRequest();\n    } else if (e.target.closest("#btnQuote")) {');
billing = once(billing, "  takeOnlineQuoteRequest();\n", "");
write(posFile, billing);

const storefrontFile = path.join(pos, "js/storefront-ui.js");
const candidateStore = read(path.join(source, "js/storefront-ui.js"));
const storeStart = '    box.querySelectorAll("[data-prepare-quote]")';
const storeEnd = '    box.querySelectorAll("[data-link]")';
const a = candidateStore.indexOf(storeStart), b = candidateStore.indexOf(storeEnd, a);
if (a < 0 || b < 0) throw Error("Changed storefront handoff contract");
let store = read(storefrontFile);
store = once(store, 'import { esc, money, toast } from "./ui.js";',
  'import { esc, money, toast, confirmDialog } from "./ui.js";\n' +
  'import { QUOTE_HANDOFF_KEY, readQuoteHandoff } from "./data/quote-handoff.mjs";');
store = section(store, storeStart, storeEnd, candidateStore.slice(a, b));
write(storefrontFile, store);

const publicPage = path.join(pos, "quote.html");
write(publicPage, once(read(publicPage), './js/quote-public.js', './js/quote-public.js?v=direct-quote-20270103'));
const worker = path.join(pos, "sw.js");
let sw = read(worker);
sw = once(sw, 'const VERSION = "marvels-auto-install-v9";', 'const VERSION = "marvels-auto-install-v10";');
sw = once(sw, "const ASSETS = [", 'const ASSETS = [\n  "js/quote-document.mjs", "js/data/quote-handoff.mjs", "js/quote-public.js",');
write(worker, sw);
console.log("Integrated direct quotes into the generated manual POS.");
