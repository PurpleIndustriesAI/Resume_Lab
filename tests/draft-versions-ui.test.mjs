import test from 'node:test';
import assert from 'node:assert/strict';
import {newWorkspace,replaceDraft,saveVersion,exportBackup,parseBackup,visiblePreview} from '../public/draft-versions.mjs';
// Minimal DOM event harness invokes the actual UI module, not a simulated implementation.
// It is not a browser or security sandbox. All inputs are fictional.
class Element {
  constructor(tag='div',value=''){this.tagName=tag;this.value=value;this.textContent='';this.children=[];this.events={};this.files=[];this.checked=false;this.disabled=false;}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=[...nodes];}
  addEventListener(type,handler){(this.events[type]??=[]).push(handler);}
  async fire(type){for(const h of this.events[type]??[])await h({target:this});}
  click(){return this.fire('click');}
}
let count=0;
async function ui(){
  const items=new Map();
  for(const name of ['kind','sections','preview','previous','changes','restore','delete','history','status','label','add','sample','save','clear','backup','import','load'])items.set(name,new Element(name));
  items.get('kind').value='summary';
  globalThis.document={
    getElementById:id=>items.get(id),
    createElement:tag=>new Element(tag),
    createTextNode:value=>String(value),
  };
  globalThis.Option=class extends Element {constructor(text,value){super('option',value);this.textContent=text;}};
  globalThis.confirm=()=>true;
  await import('../public/draft-versions-ui.mjs?peer='+count++);
  return id=>items.get(id);
}
const makeSection=(text='Fictional literal')=>({id:'section_example',kind:'summary',title:'Fictional heading',text,visible:true});
function sample(text='Fictional literal'){
 const w=newWorkspace('fictional');
 return replaceDraft(w,{...w.document,sections:[makeSection(text)]});
}
test('actual UI Add renders a section and visibility change updates preview',async()=>{
 const get=await ui();
 await get('add').click();
 assert.equal(get('sections').children.length,1,get('status').textContent);
 const article=get('sections').children[0];
 const textarea=article.children.find(x=>x.tagName==='label'&&x.children.some(y=>y.tagName==='textarea')).children[0];
 textarea.value='Fictional visible content';await textarea.fire('input');
 assert.match(get('preview').textContent,/Fictional visible content/);
 const box=article.children.find(x=>x.tagName==='label'&&x.children.some(y=>y.type==='checkbox')).children[0];
 box.checked=false;await box.fire('change');
 assert.doesNotMatch(get('preview').textContent,/Fictional visible content/);
});
test('actual UI fictional sample renders, saves, edits, and restores',async()=>{
 const get=await ui();
 await get('sample').click();
 assert.equal(get('sections').children.length,2,get('status').textContent);
 get('label').value='Fictional checkpoint';await get('save').click();
 assert.match(get('previous').textContent,/Fictional systems specialist/);
 const article=get('sections').children[0];
 const textarea=article.children.find(x=>x.tagName==='label'&&x.children.some(y=>y.tagName==='textarea')).children[0];
 textarea.value='Changed fictional text';await textarea.fire('input');
 assert.match(get('changes').textContent,/text/);
 await get('restore').click();
 assert.match(get('preview').textContent,/Fictional systems specialist/);
});
test('actual UI valid backup import renders instead of false invalid status',async()=>{
 const get=await ui();
 const raw=exportBackup(sample('<script>Fictional markup</script>'));
 get('import').files=[new File([raw],'fictional.json',{type:'application/json'})];
 await get('import').fire('change');await get('load').click();
 assert.equal(get('sections').children.length,1,get('status').textContent);
 assert.match(get('status').textContent,/Private draft backup restored/);
 assert.match(get('preview').textContent,/<script>Fictional markup<\/script>/);
});
test('actual UI malformed backup holds without exposing text or changing blank document',async()=>{
 const get=await ui();
 get('import').files=[new File(['{"schema":999,"private":"Fictional hidden"}'],'bad.json',{type:'application/json'})];
 await get('import').fire('change');await get('load').click();
 assert.equal(get('sections').children.length,0);
 assert.match(get('status').textContent,/Invalid or unsupported draft data/);
 assert.doesNotMatch(get('preview').textContent,/Fictional hidden/);
});
test('pure preview and roundtrip preserve literal markup and frozen hidden version',()=>{
 const w=saveVersion(sample('<img src=x onerror=fictional()>'),'Fictional','2026-12-31T01:00:00.000Z');
 const next=parseBackup(exportBackup(w));
 assert.ok(Object.isFrozen(next.versions[0].document.sections[0]));
 assert.equal(visiblePreview(next.document),'Fictional heading\n<img src=x onerror=fictional()>');
});
