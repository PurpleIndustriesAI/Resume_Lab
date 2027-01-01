// Astra source worker, exact served model unavailable. Offline fictional sample renderer.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validate, generate, evaluate } from '../../public/engine.mjs';
import { renderDocument, escapeHTML } from '../../public/design-studio.mjs';
const root=new URL('./',import.meta.url);
const exact=(value,keys)=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).sort().join('|')===keys.slice().sort().join('|');
const require=(q,msg)=>{if(!q)throw Error(msg)};
const read=()=>JSON.parse(fs.readFileSync(new URL('Samples.json',root),'utf8'));
const text=(v)=>typeof v==='string'&&v.length>0&&v.length<=500&&!/[\u2011\u2013\u2014\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(v);
export function validateGallery(data){
 require(exact(data,['schemaVersion','galleryVersion','fictional','authorModel','sourceParent','samples']),'Gallery schema');
 require(data.schemaVersion===1&&data.galleryVersion==='0.1.0'&&data.fictional===true&&data.authorModel==='Astra source worker, OpenAI assistant exact served model unavailable'&&data.sourceParent==='83ba85426c0011db7dacc2de6e97e1a952e44c0e','Gallery provenance');
 require(Array.isArray(data.samples)&&data.samples.length===3,'Gallery roster');
 const ids=new Set();
 for(const s of data.samples){
  require(exact(s,['id','label','tags','portfolioVideo','design','profile','job']),'Sample schema');
  require(typeof s.id==='string'&&/^[A-Z][A-Za-z_]{1,40}$/.test(s.id)&&!ids.has(s.id)&&typeof s.label==='string'&&/^[ABC]$/.test(s.label)&&s.portfolioVideo===null,'Sample identity');
  ids.add(s.id);
  require(Array.isArray(s.tags)&&s.tags.length>=3&&s.tags.every(text)&&new Set(s.tags).size===s.tags.length,'Sample tags');
  require(exact(s.design,['id','motif','palette','paper','language'])&&s.design.id==='violet-arc'&&s.design.motif==='minimal'&&s.design.palette==='violet'&&s.design.paper==='A4'&&s.design.language==='en-US','Sample design');
  const p=s.profile,j=s.job;
  require(exact(p,['displayName','contact','summary','blockedTerms','evidence'])&&p.displayName==='Fictional Applicant '+s.label&&p.contact===''&&text(p.summary)&&Array.isArray(p.blockedTerms)&&p.blockedTerms.length===1&&p.blockedTerms[0]==='RESTRICTED_FIXTURE','Fictional identity');
  require(exact(j,['title','company','source','requirements','gates'])&&text(j.title)&&j.title.startsWith('Applying for ')&&j.title.endsWith(' (sample)')&&j.company==='Fictional employer'&&j.source==='Fictional target exercise','Fictional target');
  require(Array.isArray(p.evidence)&&p.evidence.length>=3&&p.evidence.length<=6&&p.evidence.every(x=>exact(x,['id','statement','status','publicSafe','category','terms','source'])&&x.status==='verified'&&x.publicSafe===true&&['project','volunteer','credential'].includes(x.category)&&text(x.statement)&&x.source==='Fictional sample record'&&Array.isArray(x.terms)&&x.terms.every(text)),'Evidence scope');
  require(Array.isArray(j.gates)&&j.gates.length===1&&exact(j.gates[0],['name','status','reason'])&&j.gates[0].name==='Actual job eligibility'&&j.gates[0].status==='unknown'&&j.gates[0].reason==='Fictional example only','No eligibility claim');
  require(Array.isArray(j.requirements)&&j.requirements.every(x=>exact(x,['id','term','kind','evidenceIds'])&&text(x.term)),'Requirement scope');
  validate(j,p);
  const resume=generate(j,p);
  require(!/(?:https?:\/\/|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\b\d{3}[- ]\d{2}[- ]\d{4}\b)/i.test(resume),'Contact or external link');
  for(const x of p.evidence)require(resume.includes(x.statement),'Evidence omitted');
  const result=evaluate(j,p,resume);
  require(result.gateStatus==='CONDITIONAL'&&result.readyForHumanApproval===false&&result.score===null,'No asserted real approval or score');
  require(result.matrix.every(r=>r.exactMatch&&r.credit===1),'Fictional evidence mismatch');
  require(result.editorial.blocked===false,'Editorial control');
 }
 require(ids.size===3&&new Set(data.samples.map(s=>s.label)).size===3,'Unique identities');
 return true;
}
export function filesFor(data){
 validateGallery(data);const files={};
 for(const s of data.samples){
  const content=generate(s.job,s.profile);
  for(const channel of ['recruiter','ats']){
   const name=s.id+'_'+(channel==='ats'?'ATS':'Visual')+'.html';
   // Explicit static print styles retain a readable layout even in HTML
   // importers that do not understand the existing renderer's CSS variables.
   const visual=channel==='recruiter', ink=visual?'#281d39':'#20242b', accent=visual?'#654192':'#20242b';
   const html=renderDocument(content,{...s.design,theme:'light',channel})
    .replace('<title>Application document</title>','<title>'+escapeHTML(s.job.title+' | '+(channel==='ats'?'ATS':'Visual'))+'</title>')
    .replace('<header class="identity">','<header class="identity" style="font-family:Arial,sans-serif;color:'+ink+';background-color:'+(visual?'#f2eaf9':'#ffffff')+';border-bottom:'+(visual?'2px solid #654192':'0')+';padding:'+(visual?'6mm 7mm':'0')+';">')
    .replace('<h1>','<h1 style="font-family:Arial,sans-serif;font-size:'+(visual?'25pt':'20pt')+';color:'+ink+';margin:0 0 3mm;">')
    .replace('<p class="role">','<p class="role" style="font-family:Arial,sans-serif;font-size:12pt;font-weight:bold;color:'+ink+';">')
    .replace('<div class="body-text">','<div class="body-text" style="font-family:Arial,sans-serif;font-size:11.5pt;line-height:1.48;color:#20242b;padding:'+(visual?'4mm 7mm 0':'2mm 0 0')+';">')
    .replaceAll('<h2>','<h2 style="font-family:Arial,sans-serif;font-size:12pt;color:'+accent+';margin:7mm 0 2mm;border-bottom:'+(visual?'1px solid #654192':'0')+';">')
    .replaceAll('<p>','<p style="font-family:Arial,sans-serif;font-size:11.5pt;line-height:1.48;margin:2mm 0;">')
    .replaceAll('<li>','<li style="font-family:Arial,sans-serif;font-size:11.5pt;line-height:1.48;margin:2mm 0;">');
   files[name]=html+'\n';
  }
 }
 const cards=data.samples.map(s=>'<article><h2>'+escapeHTML(s.job.title.replace('Applying for ','').replace(' (sample)',''))+'</h2><p>'+escapeHTML(s.tags.join(' · '))+'</p><p><a href="'+s.id+'_Visual.html">Visual sample</a> <a href="'+s.id+'_ATS.html">ATS sample</a></p><p class="note">Optional portfolio or video: no link supplied in this fictional example.</p></article>').join('');
 files['index.html']='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; base-uri &#39;none&#39;; form-action &#39;none&#39;"><title>Resume Lab | Entry Level Examples</title><style>*{box-sizing:border-box}body{font-family:Arial,sans-serif;margin:0;color:#25212b;background:#f4f1f7;line-height:1.5}header{background:#281d39;color:#fff;padding:32px 24px}header div,main{max-width:900px;margin:auto}h1{margin:0 0 10px;font-size:2rem}main{padding:24px;display:grid;gap:16px}article{background:white;border:1px solid #ddd5e7;border-left:5px solid #654192;border-radius:8px;padding:18px 22px}h2{margin:0;color:#281d39}a{display:inline-block;color:#563582;padding:7px 12px;margin-right:8px;border:1px solid #654192;border-radius:5px;font-weight:bold;text-decoration:none}a:focus-visible{outline:3px solid #281d39;outline-offset:3px}.note{font-size:0.93rem;color:#514b59}footer{padding:12px 24px;max-width:900px;margin:auto}@media(max-width:480px){header{padding:24px 16px}main{padding:16px}article{padding:16px}}</style></head><body><header><div><h1>Entry Level Resume Examples</h1><p>Three original fictional profiles, each available as a light visual edition and a plain ATS edition.</p></div></header><main>'+cards+'</main><footer>Examples for practice and design review. Use actual verified evidence and current employer instructions in a real application.</footer></body></html>\n';
 return files;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const mode=process.argv[2];require(['--check','--write'].includes(mode),'Use --check or --write');
 const files=filesFor(read());
 for(const [f,b] of Object.entries(files)){
  const url=new URL(f,root);
  if(mode==='--write')fs.writeFileSync(url,b);
  else require(fs.readFileSync(url,'utf8')===b,'Generated sample differs: '+f);
 }
 console.log('Three fictional profiles; six exact resume editions and one gallery index verified.');
}
