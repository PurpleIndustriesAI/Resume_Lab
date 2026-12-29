import {auditText} from './final-review.mjs';
import {exactSignal} from './locale-policy.mjs';
export const VERSION = '0.4.3';
const levels = {verified:1, supported:0.75, partial:0.4, transferable:0.25, unverified:0, 'not-satisfied':0};
const states = ['pass','fail','unknown'];
const str = (x) => typeof x === 'string' ? x.trim() : '';
const arr = (x) => Array.isArray(x) ? x : [];
export function phrase(text, term) {
  const clean = s => String(s).normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
  const t = clean(term); if (!t) return false;
  if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u.test(t)) return exactSignal(clean(text),t,'und');
  const esc = t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  return new RegExp('(?:^|[^\\p{L}\\p{N}])'+esc+'(?=$|[^\\p{L}\\p{N}])','u').test(clean(text));
}
export function validate(job, profile) {
  if (!job || !profile || !Array.isArray(job.requirements) || !Array.isArray(profile.evidence)) throw Error('Job requirements and profile evidence arrays are required.');
  if (job.requirements.length > 200 || profile.evidence.length > 500) throw Error('Input exceeds item limit.');
  const ids = new Set();
  for(const e of profile.evidence){if(!str(e.id)||ids.has(e.id)||!str(e.statement)||!Object.hasOwn(levels,e.status)||typeof e.publicSafe!=='boolean'||!Array.isArray(e.terms)||!e.terms.every(x=>typeof x==='string')) throw Error('Invalid or duplicate evidence item.'); ids.add(e.id);}
  const rids = new Set();
  for(const r of job.requirements){if(!str(r.id)||rids.has(r.id)||!str(r.term)||!['mandatory','preferred'].includes(r.kind)||!Array.isArray(r.evidenceIds)||r.evidenceIds.some(x=>!ids.has(x)))throw Error('Invalid requirement or unknown evidence reference.');rids.add(r.id);}
  for(const g of arr(job.gates)){if(!str(g.name)||!states.includes(g.status))throw Error('Invalid gate.');}
  return true;
}
export function generate(job, profile){
  validate(job,profile);
  const allowed = profile.evidence.filter(e=>e.publicSafe && ['verified','supported'].includes(e.status));
  const wanted = new Set(job.requirements.flatMap(r=>r.evidenceIds));
  const chosen = allowed.filter(e=>wanted.has(e.id));
  const blocks = [str(profile.displayName)||'Applicant', str(job.title)||'Target role', str(profile.contact), 'PROFESSIONAL SUMMARY',str(profile.summary), 'EXPERIENCE AND SELECTED PROJECTS', ...chosen.filter(e=>e.category!=='credential').map(e=>'• '+e.statement), 'EDUCATION AND CREDENTIALS', ...allowed.filter(e=>e.category==='credential').map(e=>'• '+e.statement)];
  return blocks.filter(Boolean).join('\n');
}
export function evaluate(job,profile,resume,review={}){
  validate(job,profile); resume=String(resume||'');
  const byId=new Map(profile.evidence.map(e=>[e.id,e]));
  const matrix=job.requirements.map(r=>{
    const evidence=r.evidenceIds.map(id=>byId.get(id)).filter(e=>e.publicSafe && e.terms.some(t=>phrase(t,r.term)) && phrase(e.statement,r.term));
    const match=phrase(resume,r.term); const confidence=Math.max(0,...evidence.map(e=>levels[e.status]));
    return {id:r.id,term:r.term,kind:r.kind,exactMatch:match,evidenceIds:evidence.map(e=>e.id),confidence,credit:match?confidence:0};
  });
  // Use the same exact normalization as phrase(); context or similar words are not merged.
  // Keep every original review row. Only identical kind/link sets may share scoring credit.
  const groups=new Map();
  for(let i=0;i<matrix.length;i++){
    const requirement=job.requirements[i], row=matrix[i];
    const key=requirement.term.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
    const signature=JSON.stringify([requirement.kind,[...new Set(requirement.evidenceIds)].sort()]);
    if(!groups.has(key))groups.set(key,new Map());
    const variants=groups.get(key);
    if(!variants.has(signature))variants.set(signature,[]);
    variants.get(signature).push(row);
  }
  const scoringMatrix=[], conflictedKinds=new Set();
  let duplicateCount=0,conflictGroupCount=0;
  for(const variants of groups.values()){
    if(variants.size!==1){
      conflictGroupCount++;
      for(const rows of variants.values())for(const row of rows){row.requirementConflict=true;conflictedKinds.add(row.kind);}
      continue;
    }
    const rows=variants.values().next().value;
    scoringMatrix.push(rows[0]);
    for(const row of rows.slice(1)){row.duplicateOf=rows[0].id;duplicateCount++;}
  }
  const requirementReview=duplicateCount||conflictGroupCount?{
    inputCount:matrix.length,scoredRequirementCount:scoringMatrix.length,duplicateCount,conflictGroupCount,
    notice:'Repeated identical requirement rows count once. Conflicting priority or evidence links require independent review.'
  }:null;
  const cleaned=resume.normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'');
  const hidden=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/.test(resume);
  const forbidden=arr(profile.blockedTerms).filter(t=>str(t)&&phrase(cleaned,t));
  const gateList=arr(job.gates);const gates=gateList.length?gateList:[{name:'Mandatory eligibility review',status:'unknown'}];
  const gateStatus=gates.some(g=>g.status==='fail')?'NOT SATISFIED':gates.some(g=>g.status==='unknown'||!str(g.reason))?'CONDITIONAL':'PASS';
  const headings=['PROFESSIONAL SUMMARY','EXPERIENCE AND SELECTED PROJECTS','EDUCATION AND CREDENTIALS'];
  const structural=headings.every(h=>resume.includes(h))&&resume.length>150;
  const assess=(x,max)=>Number.isFinite(x)?Math.min(max,Math.max(0,x)):null;
  const mean=kind=>{if(conflictedKinds.has(kind))return null;const a=scoringMatrix.filter(r=>r.kind===kind);return a.length?a.reduce((s,r)=>s+r.credit,0)/a.length:null;};
  const mandatory=mean('mandatory'), preferred=mean('preferred');
  const rows=[{name:'Document parsing',max:10,points:review.extractionChecked===true&&structural?10:structural?5:0,method:'Heading heuristic; external extraction must be confirmed manually.'},{name:'Mandatory skill coverage',max:25,points:mandatory===null?null:25*mandatory,method:'Exact term and linked evidence confidence.'},preferred===null&&mandatory!==null&&!conflictedKinds.has('preferred')?{name:'Preferred skill coverage',max:10,points:null,applicable:false,method:'Not applicable: the posting names no preferred skill. The other parts are scaled to 100.'}:{name:'Preferred skill coverage',max:10,points:preferred===null?null:10*preferred,method:'Exact term and linked evidence confidence.'},{name:'Professional experience relevance',max:20,points:assess(review.relevance,20),method:'Human reviewed.'},{name:'Verifiable achievements',max:20,points:assess(review.achievements,20),method:'Human reviewed.'},{name:'Credential evidence',max:10,points:assess(review.credentials,10),method:'Human reviewed.'},{name:'Confidentiality and accuracy',max:5,points:forbidden.length?0:review.confidentialityReviewed===true?5:null,method:'Literal denylist plus manual review; not a guarantee.'}];
  const counted=rows.filter(r=>r.applicable!==false);const complete=counted.every(r=>r.points!==null);const possible=counted.reduce((s,r)=>s+r.max,0);
  const score=complete?Math.round(counted.reduce((s,r)=>s+r.points,0)*1000/possible)/10:null;
  const reasons=[];if(hidden)reasons.push('Hidden or directional control characters require review.');if(forbidden.length)reasons.push('Restricted terms found.');if(gateStatus!=='PASS')reasons.push('Eligibility gates unresolved or failed.');if(!complete)reasons.push('Assessment incomplete.');if(conflictGroupCount)reasons.push('Identical requirement wording has conflicting priority or evidence links; review the source.');if(matrix.some(r=>r.kind==='mandatory'&&r.credit<1))reasons.push('Mandatory skill evidence or terminology incomplete.');if(!review.confidentialityReviewed)reasons.push('Confidentiality review not confirmed.');if(!review.extractionChecked)reasons.push('Document extraction not confirmed.');if(!structural)reasons.push('Required headings or minimum text structure missing.');if(!str(review.notes))reasons.push('Review rationale missing.');
  const editorial=auditText(resume); if(editorial.blocked)reasons.push('Editorial blockers must be resolved.'); if(score!==null&&score<90)reasons.push('Internal 90 point release threshold not met.');
  return {version:VERSION,score,rows,matrix,...(requirementReview?{requirementReview}:{}),gates,gateStatus,editorial,blockedTermsFound:forbidden,readyForHumanApproval:reasons.length===0,reasons,reviewNotes:str(review.notes),notice:'Internal rubric only. Not a commercial ATS, hiring prediction or immigration determination. Evidence statuses and review ratings are user supplied.'};
}
