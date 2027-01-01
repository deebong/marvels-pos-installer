import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync('scripts/storefront-quote-docx.js','utf8');
const build=vm.runInNewContext(source+'\n;buildQuoteDocx',{TextEncoder,Uint8Array,DataView});
const rupee='\u20b9';
const bytes=Buffer.from(build({
 store:'Sample & Sons <Store>',id:'QT-TEST-001',issued:'01 Jan 2027, 04:25 pm IST',valid:'16 Jan 2027',
 customer:{name:'Customer & Co',phone:'1234567890',email:'sample@example.test',address:'Coimbatore'},
 items:[{name:'Tea <strong> & biscuits',sku:'TEA-01',hsn:'0902',qty:2,unit:'pc',rate:rupee+'13.00',amount:rupee+'26.00'},
  {name:'A long product name '.repeat(8),sku:'SKU-02',qty:1,unit:'pc',rate:rupee+'199.00',amount:rupee+'199.00'}],
 subtotal:rupee+'225.00',words:'Rupees Two Hundred Twenty Five Only'
}));
function crc32(buf){
 let c=0xffffffff;
 for(const b of buf){c^=b;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}
 return (c^0xffffffff)>>>0;
}
const files={};let pos=0;
while(bytes.readUInt32LE(pos)===0x04034b50){
 assert.equal(bytes.readUInt16LE(pos+8),0);
 const size=bytes.readUInt32LE(pos+18),n=bytes.readUInt16LE(pos+26),extra=bytes.readUInt16LE(pos+28);
 const name=bytes.toString('utf8',pos+30,pos+30+n),start=pos+30+n+extra,data=bytes.subarray(start,start+size);
 assert.equal(crc32(data),bytes.readUInt32LE(pos+14));
 files[name]=data.toString('utf8');pos=start+size;
}
assert.equal(bytes.readUInt32LE(pos),0x02014b50);
assert.deepEqual(Object.keys(files).sort(),['[Content_Types].xml','_rels/.rels','word/document.xml'].sort());
const xml=files['word/document.xml'];
for(const value of ['Sample &amp; Sons &lt;Store&gt;','Tea &lt;strong&gt; &amp; biscuits',rupee+'225.00','HSN 0902','Customer &amp; Co','QT-TEST-001','<w:tblHeader/>','<w:pgSz','<w:tblCellMar>']) assert.ok(xml.includes(value),value);
assert.equal((xml.match(/<w:tbl>/g)||[]).length,2);
console.log('Word package CRC, content, escaping, tables and page settings verified.');
