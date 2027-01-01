// Resume Lab cleanroom source, Astra / OpenAI assistant, exact served model unavailable.
// Session draft snapshots only. No evidence approval, storage, network or submission.
export const SCHEMA = 1;
export const MAX_BACKUP = 1_000_000;
const MAX_SECTIONS=20, MAX_VERSIONS=20, MAX_TEXT=16000;
const ID=/^[A-Za-z0-9_]{1,64}$/;
const KINDS=Object.freeze(['summary','experience','projects','skills','education','credentials','custom']);
const BAD=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/u;
function fail(){throw new Error('Invalid or unsupported draft data.');}
function exact(o,keys){
  if(!o||Object.getPrototypeOf(o)!==Object.prototype||Reflect.ownKeys(o).length!==keys.length)fail();
  for(const k of keys){const d=Object.getOwnPropertyDescriptor(o,k);if(!d||!Object.hasOwn(d,'value')||!d.enumerable)fail();}
  return o;
}
function array(a,limit){
  if(!Array.isArray(a)||Object.getPrototypeOf(a)!==Array.prototype||a.length>limit||Reflect.ownKeys(a).length!==a.length+1)fail();
  for(let i=0;i<a.length;i++){const d=Object.getOwnPropertyDescriptor(a,String(i));if(!d||!Object.hasOwn(d,'value')||!d.enumerable)fail();}
  return a;
}
function text(s,max,blank=false){
  if(typeof s!=='string'||s.length>max||(!blank&&!s.trim())||BAD.test(s)||!s.isWellFormed())fail();
  return s;
}
function singleLine(s,max){text(s,max);if(/[\r\n\t]/.test(s))fail();return s;}
function id(s){if(typeof s!=='string'||(!ID.test(s)||/[^A-Za-z0-9_]/.test(s)))fail();return s;}
function iso(s){if(typeof s!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s)||!Number.isFinite(Date.parse(s))||new Date(s).toISOString()!==s)fail();return s;}
function sequence(n){if(!Number.isSafeInteger(n)||n<1||n>1_000_000)fail();return n;}
function section(x){
  exact(x,['id','kind','title','text','visible']);
  if(typeof x.kind!=='string'||!KINDS.includes(x.kind)||typeof x.visible!=='boolean')fail();
  return {id:id(x.id),kind:x.kind,title:singleLine(x.title,100),text:text(x.text,MAX_TEXT,true),visible:x.visible};
}
export function documentSnapshot(x){
  exact(x,['schema','documentId','sections']);
  if(x.schema!==SCHEMA)fail();
  const sections=array(x.sections,MAX_SECTIONS).map(section);
  if(new Set(sections.map(s=>s.id)).size!==sections.length)fail();
  return {schema:SCHEMA,documentId:id(x.documentId),sections};
}
function version(x,documentId){
  exact(x,['revision','label','recordedAt','document']);
  const document=documentSnapshot(x.document);
  if(document.documentId!==documentId)fail();
  return {revision:sequence(x.revision),label:singleLine(x.label,100),recordedAt:iso(x.recordedAt),document};
}
function validateBundle(x){
  exact(x,['schema','purpose','document','nextRevision','versions']);
  if(x.schema!==SCHEMA||x.purpose!=='private_draft_backup')fail();
  const document=documentSnapshot(x.document),nextRevision=sequence(x.nextRevision);
  const versions=array(x.versions,MAX_VERSIONS).map(v=>version(v,document.documentId));
  if(versions.some((v,i)=>v.revision>=nextRevision||(i>0&&v.revision<=versions[i-1].revision)))fail();
  return {schema:SCHEMA,purpose:'private_draft_backup',document,nextRevision,versions};
}
const bytes=s=>new TextEncoder().encode(s).byteLength;
function canonical(x){const result=JSON.stringify(validateBundle(x),null,2)+'\n';if(bytes(result)>MAX_BACKUP)fail();return result;}
const clone=x=>JSON.parse(JSON.stringify(x));
function freezeDeep(x){if(x&&typeof x==="object"){for(const v of Object.values(x))freezeDeep(v);Object.freeze(x);}return x;}
export function parseBackup(raw){
  if(typeof raw!=='string'||raw.length>MAX_BACKUP||bytes(raw)>MAX_BACKUP)fail();
  let obj;try{obj=JSON.parse(raw);}catch{fail();}
  const normalized=validateBundle(obj);
  // Own exported format only: exact canonical bytes reject duplicate keys,
  // alternate encodings and hidden unknown fields before replacing state.
  if(canonical(normalized)!==raw)fail();
  return freezeDeep(normalized);
}
export function newWorkspace(documentId){
  return freezeDeep(validateBundle({schema:SCHEMA,purpose:'private_draft_backup',document:{schema:SCHEMA,documentId,sections:[]},nextRevision:1,versions:[]}));
}
export function replaceDraft(workspace,document){
  const w=validateBundle(workspace),d=documentSnapshot(document);
  if(d.documentId!==w.document.documentId)fail();
  const next={...w,document:d};canonical(next);return freezeDeep(next);
}
export function saveVersion(workspace,label,recordedAt){
  const w=validateBundle(workspace);
  if(w.versions.length>=MAX_VERSIONS)throw new Error('Version capacity reached. Remove an old version explicitly or save a private backup.');
  const v=version({revision:w.nextRevision,label,recordedAt,document:w.document},w.document.documentId);
  const next={...w,nextRevision:sequence(w.nextRevision+1),versions:[...w.versions,v]};canonical(next);return freezeDeep(next);
}
export function deleteVersion(workspace,revision){
  const w=validateBundle(workspace);sequence(revision);
  if(!w.versions.some(v=>v.revision===revision))fail();
  return freezeDeep({...w,versions:w.versions.filter(v=>v.revision!==revision)});
}
export function restoreVersion(workspace,revision){
  const w=validateBundle(workspace);sequence(revision);
  const selected=w.versions.find(v=>v.revision===revision);if(!selected)fail();
  return replaceDraft(w,selected.document);
}
export function exportBackup(workspace){return canonical(workspace);}
export function sectionChanges(before,after){
  const a=documentSnapshot(before),b=documentSnapshot(after);
  if(a.documentId!==b.documentId)fail();
  const am=new Map(a.sections.map((s,i)=>[s.id,{s,i}])),bm=new Map(b.sections.map((s,i)=>[s.id,{s,i}]));
  return [...new Set([...am.keys(),...bm.keys()])].flatMap(key=>{
    const x=am.get(key),y=bm.get(key);
    if(!x)return [{id:key,changes:['added']}];if(!y)return [{id:key,changes:['removed']}];
    const changes=['kind','title','text','visible'].filter(k=>x.s[k]!==y.s[k]);
    if(x.i!==y.i)changes.push('order');
    return changes.length?[{id:key,changes}]:[];
  });
}
export function visiblePreview(document){
  const d=documentSnapshot(document);
  return d.sections.filter(s=>s.visible).map(s=>s.title+'\n'+s.text).join('\n\n');
}
export const sectionKinds=()=>clone(KINDS);
