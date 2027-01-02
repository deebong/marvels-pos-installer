import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {integrateDirectQuoteClient} from "../patches/direct-quotes-client.mjs";

const source=process.argv[2];
if(!source)throw Error("Pass the pinned POS source directory.");
const changed=new Map();
integrateDirectQuoteClient(p=>changed.get(p)??fs.readFileSync(path.join(source,p),"utf8"),
  (p,s)=>changed.set(p,s));
assert.equal(changed.size,3);
assert.match(changed.get("js/quotes.js"),/shared-quotes-v1/);
assert.match(changed.get("js/quotes.js"),/quotePrepare/);
assert.match(changed.get("js/quote-public.js"),/isDirectUrl\(c.url\)/);
assert.match(changed.get("js/data/sheets-adapter.js"),/action === "quoteManage"/);
for(const [name,code] of changed){
  const check=spawnSync(process.execPath,["--input-type=module","--check"],{input:code,encoding:"utf8"});
  assert.equal(check.status,0,name+": "+check.stderr);
}
console.log("Direct quote client integration passed for pinned source.");
