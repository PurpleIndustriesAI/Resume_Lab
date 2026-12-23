// Model: Astra 6.2. Build the categorized repository TOC and linked mind map with no network.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,relative} from 'node:path';
const base=fileURLToPath(new URL('../docs/',import.meta.url));
const root=resolve(base,'..');
const cat=JSON.parse(readFileSync(resolve(base,'source_catalog.json'),'utf8'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const render=(title,body,peer)=>'<!doctype html><html lang="en"><head><meta charset="utf-8">'+
 '<meta name="viewport" content="width=device-width,initial-scale=1">'+
 '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; base-uri \'none\'; form-action \'none\'">'+
 '<title>'+esc(title)+'</title></head><body><main><h1>'+esc(title)+'</h1>'+
 '<p>Generated from the repository catalog. A status label is not a deployment receipt. <a href="'+peer+'">Open related view</a></p>'+
 body+'</main></body></html>\n';
const groups=new Map();
const seen=new Set();
if(cat.schema!==1||!Array.isArray(cat.entries)) throw Error('Invalid source catalog');
for(const row of cat.entries){
 if(!row.path||seen.has(row.path)||!/^[.\/\w-]+$/.test(row.path)) throw Error('Invalid catalog path');
 const target=resolve(base,row.path);
 if(relative(root,target).startsWith('..')||!existsSync(target)) throw Error('Missing catalog entry');
 seen.add(row.path);
 if(!groups.has(row.category))groups.set(row.category,[]);
 groups.get(row.category).push(row);
}
const link=r=>'<a href="'+esc(r.path)+'">'+esc(r.title)+'</a>';
const index=Array.from(groups,([g,rows])=>'<section><h2>'+esc(g)+'</h2><ul>'+rows.map(r=>
 '<li>'+link(r)+': '+r.tags.map(esc).join(', ')+' ('+esc(r.status)+')</li>').join('')+'</ul></section>').join('\n');
const map='<ul><li>Resume Lab<ul>'+Array.from(groups,([g,rows])=>'<li>'+esc(g)+
 '<ul>'+rows.map(r=>'<li>'+link(r)+'</li>').join('')+'</ul></li>').join('')+'</ul></li></ul>';
for(const [name,body,peer,title] of [
 ['INDEX.html',index,'MINDMAP.html','Resume Lab table of contents'],
 ['MINDMAP.html',map,'INDEX.html','Resume Lab repository mind map'],
]){
 const dest=resolve(base,name),expected=render(title,body,peer);
 if(process.argv.includes('--check')){
  if(!existsSync(dest)||readFileSync(dest,'utf8')!==expected)throw Error(name+' is stale');
 }else writeFileSync(dest,expected,'utf8');
}
console.log('Source security catalog and both views verified.');
