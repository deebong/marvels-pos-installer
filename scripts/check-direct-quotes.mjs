import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {pathToFileURL} from "node:url";

const pos = path.resolve(process.argv[2] || "_site", "install/pos");
const read = p => fs.readFileSync(path.join(pos, p), "utf8");
for (const file of ["js/quotes.js", "js/quote-public.js", "js/quote-document.mjs",
  "js/data/quote-handoff.mjs", "js/data/sheets-adapter.js", "js/pos.js",
  "js/storefront-ui.js", "js/invoice-docx.js"]) {
  const check = spawnSync(process.execPath, ["--input-type=module", "--check"], {input:read(file), encoding:"utf8"});
  assert.equal(check.status, 0, file + ": " + check.stderr);
}
assert.ok(read("js/quotes.js").includes("shared-quotes-v1"));
assert.ok(read("js/quotes.js").includes('"quotePrepare"'));
assert.ok(read("js/quote-public.js").includes("isDirectUrl(c.url)"));
assert.ok(read("js/data/sheets-adapter.js").includes('action === "quoteManage"'));
assert.ok(read("js/invoice-docx.js").includes("export {zip}"));
assert.ok(read("js/pos.js").includes("reviewOnlineQuoteRequest()"));
assert.ok(read("js/storefront-ui.js").includes("readQuoteHandoff(sessionStorage)"));
assert.ok(read("quote.html").includes("direct-quote-20270103"));
assert.ok(read("sw.js").includes("marvels-auto-install-v10"));
const {parseQuoteHandoff, HANDOFF_MAX_AGE} = await import(pathToFileURL(path.join(pos, "js/data/quote-handoff.mjs")));
const now = 1800000000000;
const valid = {at:now, items:[{id:1, qty:2, name:"Test"}], name:"Test", phone:""};
assert.equal(parseQuoteHandoff(JSON.stringify(valid), now).items[0].id, 1);
for (const invalid of [{...valid, at:now-HANDOFF_MAX_AGE-1}, {...valid, at:now+1},
  {...valid, items:[{id:1,qty:1},{id:1,qty:2}]}, {...valid, items:[{id:0,qty:1}]}]) {
  assert.equal(parseQuoteHandoff(JSON.stringify(invalid), now), null);
}
console.log("Direct quote client syntax, integration and handoff checks passed.");
