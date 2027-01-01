// Create a real, self-contained Word document using uncompressed OOXML parts.
function buildQuoteDocx(d){
 const escXml=v=>Array.from(String(v??'')).filter(c=>{
  const n=c.codePointAt(0);return n===9||n===10||n===13||(n>=32&&n<=0xd7ff)||(n>=0xe000&&n<=0xfffd)||(n>=0x10000&&n<=0x10ffff);
 }).join('').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
 const run=(v,{size=22,bold=false,color='24352F'}={})=>'<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>'+
  (bold?'<w:b/>':'')+'<w:color w:val="'+color+'"/><w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+escXml(v)+'</w:t></w:r>';
 const para=(v,o={})=>'<w:p><w:pPr>'+(o.keep?'<w:keepNext/>':'')+'<w:spacing w:before="'+(o.before||0)+'" w:after="'+(o.after??80)+'" w:line="264" w:lineRule="auto"/>'+
  (o.align?'<w:jc w:val="'+o.align+'"/>':'')+'</w:pPr>'+run(v,o)+'</w:p>';
 const cell=(content,width,{fill='',align='',span=1}={})=>'<w:tc><w:tcPr><w:tcW w:w="'+width+'" w:type="dxa"/>'+
  (span>1?'<w:gridSpan w:val="'+span+'"/>':'')+(fill?'<w:shd w:fill="'+fill+'" w:val="clear"/>':'')+
  '<w:vAlign w:val="center"/></w:tcPr>'+content+'</w:tc>';
 const row=(cells,header=false)=>'<w:tr><w:trPr><w:cantSplit/>'+(header?'<w:tblHeader/>':'')+'</w:trPr>'+cells.join('')+'</w:tr>';
 const table=(rows,widths,{borders=false}={})=>'<w:tbl><w:tblPr><w:tblW w:w="10000" w:type="dxa"/>'+
  '<w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(k=>'<w:'+k+' w:val="'+(borders&&k!=='insideV'&&k!=='left'&&k!=='right'?'single':'nil')+'" w:sz="5" w:color="D8E3DE"/>').join('')+
  '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="90" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar>'+
  '</w:tblPr><w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>'+rows.join('')+'</w:tbl>';
 const widths=[500,4700,1050,1750,2000];
 const labels=['#','Description','Qty','Rate','Amount'];
 const items=[row(labels.map((v,i)=>cell(para(v,{bold:true,size:20,color:'FFFFFF',after:0,align:i>1?'right':''}),widths[i],{fill:'23664D'})),true)];
 for(const [i,p] of d.items.entries()){
  const detail=[p.sku?'SKU '+p.sku:'',p.hsn?'HSN '+p.hsn:''].filter(Boolean).join('  |  ');
  const desc=para(p.name,{bold:true,size:22,after:30})+(detail?para(detail,{size:18,color:'53665C',after:0}):'');
  const values=[para(i+1,{size:20,after:0}),desc,para(String(p.qty)+' '+(p.unit||'pc'),{size:20,align:'right',after:0}),
   para(p.rate,{size:20,align:'right',after:0}),para(p.amount,{size:20,align:'right',after:0})];
  items.push(row(values.map((v,j)=>cell(v,widths[j],{fill:i%2?'F4F8F5':'FFFFFF'}))));
 }
 const totalRows=[
  row([cell(para('Goods subtotal',{size:21,after:0}),7000,{span:1}),cell(para(d.subtotal,{size:22,align:'right',after:0}),3000)]),
  row([cell(para('Estimated goods total',{bold:true,size:24,color:'174B37',after:0}),7000,{fill:'E0F0E7'}),cell(para(d.subtotal,{bold:true,size:24,color:'174B37',align:'right',after:0}),3000,{fill:'E0F0E7'})])
 ];
 const customer=d.customer||{};
 const docBody=para('PRICE QUOTATION',{size:20,bold:true,color:'23664D',after:100,keep:true})+
  para(d.store,{size:40,bold:true,color:'173B2B',after:160,keep:true})+
  para('Quotation no.  '+d.id,{size:22,bold:true,color:'23664D',after:180,keep:true})+
  para('Prepared for',{size:18,bold:true,color:'53665C',after:35,keep:true})+
  para(customer.name||'Customer',{size:24,bold:true,after:45,keep:true})+
  [customer.phone,customer.email,customer.address].filter(Boolean).map(v=>para(v,{size:21,after:35})).join('')+
  para('Issued  '+d.issued+'     |     Valid until  '+d.valid,{size:20,color:'53665C',before:100,after:180,keep:true})+
  (d.requestRef?para('Request reference  '+d.requestRef,{size:20,color:'53665C',after:120}):'')+
  table(items,widths,{borders:true})+para('',{size:8,after:100})+
  // A two-column grid keeps totals aligned in Word.
  table(totalRows,[7000,3000])+para('Amount in words',{bold:true,size:20,color:'53665C',before:160,after:35,keep:true})+
  para(d.words,{size:22,after:150})+
  para('Quotation only. No payment received or stock reserved. Final prices, applicable taxes, delivery and availability are confirmed by the store.',{size:19,color:'53665C',before:80,after:0});
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
  '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+docBody+
  '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="950" w:bottom="900" w:left="950" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>';
 const parts={
  '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
  '_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  'word/document.xml':xml
 };
 const enc=new TextEncoder(), chunks=[],central=[];let offset=0,centralSize=0;
 const crc32=bytes=>{let crc=0xffffffff;for(const b of bytes){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;};
 const header=(size,signature)=>{const a=new Uint8Array(size),v=new DataView(a.buffer);v.setUint32(0,signature,true);return [a,v];};
 for(const [name,body] of Object.entries(parts)){
  const n=enc.encode(name),data=enc.encode(body),crc=crc32(data);
  const [local,lv]=header(30,0x04034b50);lv.setUint16(4,20,true);lv.setUint16(6,0x800,true);lv.setUint16(12,33,true);
  lv.setUint32(14,crc,true);lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);lv.setUint16(26,n.length,true);
  const [dir,dv]=header(46,0x02014b50);dv.setUint16(4,20,true);dv.setUint16(6,20,true);dv.setUint16(8,0x800,true);dv.setUint16(14,33,true);
  dv.setUint32(16,crc,true);dv.setUint32(20,data.length,true);dv.setUint32(24,data.length,true);dv.setUint16(28,n.length,true);dv.setUint32(42,offset,true);
  chunks.push(local,n,data);central.push(dir,n);offset+=local.length+n.length+data.length;centralSize+=dir.length+n.length;
 }
 const [end,ev]=header(22,0x06054b50);ev.setUint16(8,Object.keys(parts).length,true);ev.setUint16(10,Object.keys(parts).length,true);
 ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);
 const out=new Uint8Array(offset+centralSize+end.length);let pos=0;
 for(const c of [...chunks,...central,end]){out.set(c,pos);pos+=c.length;}return out;
}
function sqDownload(){
 if(!quoteDraft)return;
 const f=$('quoteRequestForm').elements,d=quoteDraft,total=d.items.reduce((s,x)=>s+x.p.price*x.qty,0);
 const bytes=buildQuoteDocx({store:d.store,id:d.id,issued:sqDate(d.issued,true),valid:sqDate(d.valid),requestRef:d.requestRef,
  customer:{name:f.name.value,phone:f.phone.value,email:f.email.value,address:f.address.value},
  items:d.items.map(({p,qty})=>({name:p.name,sku:p.sku,hsn:p.hsn,qty,unit:p.unit,rate:money(p.price),amount:money(p.price*qty)})),
  subtotal:money(total),words:sqWords(total)});
 const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
 const a=el('a');a.href=url;a.download=String(d.id).replace(/[^A-Za-z0-9_-]/g,'_')+'.docx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}

