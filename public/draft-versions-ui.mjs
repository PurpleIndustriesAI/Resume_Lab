// Astra cleanroom UI, exact served model unavailable. No app storage or network.
import {newWorkspace,replaceDraft,saveVersion,deleteVersion,restoreVersion,exportBackup,parseBackup,sectionChanges,visiblePreview,sectionKinds,MAX_BACKUP} from './draft-versions.mjs';
const $=id=>document.getElementById(id);
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
let workspace=newWorkspace('draft_'+uid()), selected=null, importEpoch=0;
const title=k=>({summary:'Professional summary',experience:'Experience',projects:'Selected projects',skills:'Skills',education:'Education',credentials:'Credentials',custom:'Custom section'}[k]);
const say=s=>{$('status').textContent=s;};
const invoke=fn=>{try{fn();}catch(e){say(e instanceof Error?e.message:'Draft action held.');}};
function discardImport(){importEpoch++;$('import').value='';$('load').disabled=true;}
function update(sections){workspace=replaceDraft(workspace,{...workspace.document,sections});refresh();}
function compare(){
 const v=workspace.versions.find(v=>v.revision===selected);
 $('previous').textContent=v?visiblePreview(v.document):'Select a saved version.';
 $('changes').textContent=v?(sectionChanges(v.document,workspace.document).map(x=>x.id+': '+x.changes.join(', ')).join('\n')||'No section changes.'):'';
 $('restore').disabled=$('delete').disabled=!v;
}
function refresh(){ $('preview').textContent=visiblePreview(workspace.document)||'No visible sections.';compare();}
function history(){
 $('history').replaceChildren(new Option('Select a version',''));
 for(const v of workspace.versions)$('history').append(new Option(v.revision+' · '+v.label+' · '+v.recordedAt,String(v.revision)));
 $('history').value=selected===null?'':String(selected);compare();
}
function input(label,value,kind,onChange){
 const l=document.createElement('label');l.textContent=label;const x=document.createElement(kind);
 x.value=value;x.autocomplete='off';if(kind==='textarea'){x.maxLength=16000;x.spellcheck=false;}else{x.type='text';x.maxLength=100;}
 x.addEventListener(kind==='textarea'?'input':'change',()=>invoke(()=>{try{onChange(x.value);}catch(e){render();throw e;}}));l.append(x);return l;
}
function button(label,fn,disabled=false){const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=label;b.disabled=disabled;b.addEventListener('click',()=>invoke(fn));return b;}
function render(){
 $('sections').replaceChildren();
 workspace.document.sections.forEach((s,i)=>{
  const article=document.createElement('article');const h=document.createElement('h3');h.textContent=title(s.kind);article.append(h);
  function edit(k,value){const rows=workspace.document.sections.map(x=>x.id===s.id?{...x,[k]:value}:x);update(rows);}
  article.append(input('Heading',s.title,'input',v=>edit('title',v)),input('Draft text',s.text,'textarea',v=>edit('text',v)));
  const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.checked=s.visible;box.addEventListener('change',()=>invoke(()=>edit('visible',box.checked)));label.append(box,document.createTextNode(' Include in visible preview'));article.append(label);
  const actions=document.createElement('div');actions.className='actions';
  function move(delta){const rows=[...workspace.document.sections];[rows[i],rows[i+delta]]=[rows[i+delta],rows[i]];update(rows);render();}
  actions.append(button('Move up',()=>move(-1),i===0),button('Move down',()=>move(1),i===workspace.document.sections.length-1),button('Remove section',()=>{if(confirm('Remove this section from the current draft? Saved versions remain.')){update(workspace.document.sections.filter(x=>x.id!==s.id));render();}}));article.append(actions);$('sections').append(article);
 });refresh();history();
}
function replaceWorkspace(w){workspace=w;selected=null;$('label').value='';discardImport();render();}
for(const k of sectionKinds())$('kind').append(new Option(title(k),k));
$('add').addEventListener('click',()=>invoke(()=>{const k=$('kind').value;update([...workspace.document.sections,{id:'section_'+uid(),kind:k,title:title(k),text:'',visible:true}]);render();}));
$('sample').addEventListener('click',()=>invoke(()=>{if(!confirm('Replace this session with a fictional draft?'))return;const w=newWorkspace('draft_'+uid());replaceWorkspace(replaceDraft(w,{...w.document,sections:[{id:'summary',kind:'summary',title:'Professional summary',text:'Fictional systems specialist.',visible:true},{id:'projects',kind:'projects',title:'Selected projects',text:'Documented an example laboratory workflow.',visible:true}]}));say('Fictional draft loaded.');}));
$('save').addEventListener('click',()=>invoke(()=>{workspace=saveVersion(workspace,$('label').value,new Date().toISOString());selected=workspace.versions.at(-1).revision;$('label').value='';history();say('Version saved in this session.');}));
$('history').addEventListener('change',()=>{selected=$('history').value?Number($('history').value):null;compare();});
$('restore').addEventListener('click',()=>invoke(()=>{if(selected!==null&&confirm('Restore this draft? Current unsaved changes will be replaced.')){workspace=restoreVersion(workspace,selected);render();say('Draft restored. Repeat final review before any export.');}}));
$('delete').addEventListener('click',()=>invoke(()=>{if(selected!==null&&confirm('Remove this saved version?')){workspace=deleteVersion(workspace,selected);selected=null;history();say('Version removed. Previously downloaded backups remain.');}}));
$('clear').addEventListener('click',()=>{if(confirm('Clear this draft and all saved versions from the page?')){replaceWorkspace(newWorkspace('draft_'+uid()));say('Session cleared. Previously downloaded files remain.');}});
$('backup').addEventListener('click',()=>invoke(()=>{if(!confirm('Download a private draft backup including hidden sections and saved versions?'))return;const data=exportBackup(workspace),url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='resume-draft-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Backup prepared. Keep it private.');}));
$('import').addEventListener('change',()=>{importEpoch++;$('load').disabled=!$('import').files.length;});
$('load').addEventListener('click',async()=>{
 const file=$('import').files[0],epoch=++importEpoch,baseline=workspace;
 if(!file||file.size>MAX_BACKUP){say('Invalid or unsupported draft data.');return;}
 try{const data=new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());if(epoch!==importEpoch||workspace!==baseline)return;
  const candidate=parseBackup(data);
  if(!confirm('Replace this session with the selected private backup?'))return;
  if(epoch!==importEpoch||workspace!==baseline)return;
  replaceWorkspace(candidate);say('Private draft backup restored. Repeat final review before export.');
 }catch{if(epoch===importEpoch)say('Invalid or unsupported draft data.');}
});
render();
