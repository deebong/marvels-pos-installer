import fs from 'node:fs';
import path from 'node:path';

const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const links = {
  'SDK-V1.md':'https://github.com/deebong/POS-v3/blob/preview/developer-sdk-v1/docs/SDK-V1.md',
  'DEVELOPERS.md':'developers.html',
  'RELEASE-STATUS.md':'roadmap.html'
};
function inline(s) {
  const tokens=[];
  const save=html=>{tokens.push(html);return '\u0001'+(tokens.length-1)+'\u0002';};
  s=s.replace(/`([^`]+)`/g,(_,v)=>save('<code>'+escape(v)+'</code>'));
  s=s.replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,url)=>{
    const target=links[url];
    return target?save('<a href="'+escape(target)+'">'+escape(label)+'</a>'):label;
  });
  return escape(s).replace(/\u0001(\d+)\u0002/g,(_,i)=>tokens[Number(i)]);
}
export function renderExtensionGuide(markdown) {
  const lines=markdown.replace(/\r/g,'').split('\n');
  const out=[], headings=[];
  const starts=s=>/^(#{1,3} |~~~|\|\s|\d+\. |[-*] )/.test(s);
  for(let i=0;i<lines.length;) {
    const line=lines[i].trimEnd();
    if(!line.trim()){i++;continue;}
    if(line.startsWith('~~~')) {
      const lang=line.slice(3).trim(); const code=[];i++;
      while(i<lines.length&&!lines[i].startsWith('~~~'))code.push(lines[i++]);
      if(i===lines.length)throw Error('Unclosed guide code block');
      out.push('<pre><code'+(lang?' class="language-'+escape(lang)+'"':'')+'>'+escape(code.join('\n'))+'</code></pre>');i++;continue;
    }
    const h=line.match(/^(#{1,3}) (.+)$/);
    if(h) {
      const id=h[2].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      if(headings.some(x=>x.id===id))throw Error('Duplicate guide heading: '+id);
      headings.push({id,title:h[2],level:h[1].length});
      if(h[1].length>1)out.push('<h'+h[1].length+' id="'+id+'">'+inline(h[2])+'</h'+h[1].length+'>');
      i++;continue;
    }
    if(line.startsWith('|')) {
      const rows=[];while(i<lines.length&&lines[i].startsWith('|'))rows.push(lines[i++]);
      const cells=s=>s.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim());
      if(rows.length<2||!/^\|[\s:|\-]+\|?$/.test(rows[1]))throw Error('Invalid guide table');
      out.push('<div class="guide-table"><table><thead><tr>'+cells(rows[0]).map(x=>'<th scope="col">'+inline(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(2).map(r=>'<tr>'+cells(r).map(x=>'<td>'+inline(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');continue;
    }
    const item=line.match(/^(\d+\.|[-*]) (.*)$/);
    if(item) {
      const ordered=/\d/.test(item[1]), tag=ordered?'ol':'ul', items=[];
      const re=ordered?/^\d+\. (.*)$/:/^[-*] (.*)$/;
      while(i<lines.length) {
        const m=lines[i].match(re);if(!m)break;
        let value=m[1];i++;
        while(i<lines.length&&/^\s+\S/.test(lines[i]))value+=' '+lines[i++].trim();
        items.push('<li>'+inline(value)+'</li>');
      }
      const start=ordered?Number.parseInt(item[1],10):1;
      out.push('<'+tag+(ordered&&start!==1?' start="'+start+'"':'')+'>'+items.join('')+'</'+tag+'>');continue;
    }
    const para=[line.trim()];i++;
    while(i<lines.length&&lines[i].trim()&&!starts(lines[i]))para.push(lines[i++].trim());
    out.push('<p>'+inline(para.join(' '))+'</p>');
  }
  const title=headings.find(h=>h.level===1)?.title;
  if(!title||!headings.some(h=>h.level===2))throw Error('Extension guide headings missing');
  const toc=headings.filter(h=>h.level===2).map(h=>'<li><a href="#'+h.id+'">'+escape(h.title)+'</a></li>').join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)} — Marvels POS</title><link rel="stylesheet" href="../site.css"><link rel="stylesheet" href="extension-guide.css"></head><body><header class="header"><div class="wrap nav"><a class="brand" href="../">Marvels POS</a><nav aria-label="Main"><a href="./">Documentation</a><a href="developers.html">Developers</a></nav></div></header><main class="wrap extension-guide"><header class="guide-intro"><p class="eyebrow">Developer documentation · SDK v1</p><h1>${escape(title)}</h1><p>Build and verify a reviewed dashboard theme or inventory plugin for Marvels POS.</p></header><div class="guide-layout"><nav class="guide-toc" aria-label="On this page"><strong>On this page</strong><ul>${toc}</ul></nav><article class="guide-content">${out.join('\n')}<p class="guide-source"><a href="https://github.com/deebong/POS-v3/blob/preview/developer-sdk-v1/docs/CREATE-EXTENSIONS.md">View source guide on GitHub</a></p></article></div></main></body></html>`;
}
export function buildExtensionGuide(posRoot, output) {
  const markdown=fs.readFileSync(path.join(posRoot,'docs','CREATE-EXTENSIONS.md'),'utf8');
  fs.writeFileSync(path.join(output,'docs','extensions.html'),renderExtensionGuide(markdown));
}
