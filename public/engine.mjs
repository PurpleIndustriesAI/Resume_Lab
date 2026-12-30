import {auditText} from './final-review.mjs';
import {exactSignal} from './locale-policy.mjs';
export const VERSION = '0.4.3';
const levels = {verified:1, supported:0.75, partial:0.4, transferable:0.25, unverified:0, 'not-satisfied':0};
const states = ['pass','fail','unknown'];
const str = (x) => typeof x === 'string' ? x.trim() : '';
const arr = (x) => Array.isArray(x) ? x : [];
// ATS-INTEGRITY-A1 | Astra / OpenAI assistant, exact served model not recorded.
// Repeated normalized criteria must not create another scoring denominator entry.
const criterionKey = term => term.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
function criterionGroups(requirements){
  const groups=new Map();
  for(const r of requirements){
    const key=criterionKey(r.term);
    if(!key)throw Error('Requirement has no normalized criterion.');
    const signature=JSON.stringify([r.kind,[...new Set(r.evidenceIds)].sort()]);
    const g=groups.get(key);
    if(g){g.ids.push(r.id);if(g.signature!==signature)g.conflict=true;}
    else groups.set(key,{key,ids:[r.id],signature,kind:r.kind,conflict:false});
  }
  return groups;
}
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
  const groups=criterionGroups(job.requirements);
  const conflicts=[...groups.values()].filter(g=>g.conflict).map(g=>({term:g.key,requirementIds:[...g.ids]}));
  const matrix=job.requirements.map(r=>{
    const evidence=[...new Set(r.evidenceIds)].map(id=>byId.get(id)).filter(e=>e.publicSafe && e.terms.some(t=>phrase(t,r.term)) && phrase(e.statement,r.term));
    const match=phrase(resume,r.term); const confidence=Math.max(0,...evidence.map(e=>levels[e.status]));
    const group=groups.get(criterionKey(r.term));
    return {id:r.id,term:r.term,kind:r.kind,exactMatch:match,evidenceIds:evidence.map(e=>e.id),confidence,credit:match?confidence:0,criterionKey:group.key,scored:!group.conflict&&group.ids[0]===r.id,duplicateOf:group.ids[0]===r.id?null:group.ids[0],criterionConflict:group.conflict};
  });
  const cleaned=resume.normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'');
  const hidden=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/.test(resume);
  const forbidden=arr(profile.blockedTerms).filter(t=>str(t)&&phrase(cleaned,t));
  const gateList=arr(job.gates);const gates=gateList.length?gateList:[{name:'Mandatory eligibility review',status:'unknown'}];
  const gateStatus=gates.some(g=>g.status==='fail')?'NOT SATISFIED':gates.some(g=>g.status==='unknown'||!str(g.reason))?'CONDITIONAL':'PASS';
  const headings=['PROFESSIONAL SUMMARY','EXPERIENCE AND SELECTED PROJECTS','EDUCATION AND CREDENTIALS'];
  const structural=headings.every(h=>resume.includes(h))&&resume.length>150;
  const assess=(x,max)=>Number.isFinite(x)?Math.min(max,Math.max(0,x)):null;
  const mean=kind=>{if(conflicts.length)return null;const a=matrix.filter(r=>r.kind===kind&&r.scored);return a.length?a.reduce((s,r)=>s+r.credit,0)/a.length:null;};
  const mandatory=mean('mandatory'), preferred=mean('preferred');
  const rows=[{name:'Document parsing',max:10,points:review.extractionChecked===true&&structural?10:structural?5:0,method:'Heading heuristic; external extraction must be confirmed manually.'},{name:'Mandatory skill coverage',max:25,points:mandatory===null?null:25*mandatory,method:'Exact term and linked evidence confidence.'},preferred===null&&mandatory!==null?{name:'Preferred skill coverage',max:10,points:null,applicable:false,method:'Not applicable: the posting names no preferred skill. The other parts are scaled to 100.'}:{name:'Preferred skill coverage',max:10,points:preferred===null?null:10*preferred,method:'Exact term and linked evidence confidence.'},{name:'Professional experience relevance',max:20,points:assess(review.relevance,20),method:'Human reviewed.'},{name:'Verifiable achievements',max:20,points:assess(review.achievements,20),method:'Human reviewed.'},{name:'Credential evidence',max:10,points:assess(review.credentials,10),method:'Human reviewed.'},{name:'Confidentiality and accuracy',max:5,points:forbidden.length?0:review.confidentialityReviewed===true?5:null,method:'Literal denylist plus manual review; not a guarantee.'}];
  const counted=rows.filter(r=>r.applicable!==false);const complete=conflicts.length===0&&counted.every(r=>r.points!==null);const possible=counted.reduce((s,r)=>s+r.max,0);
  const score=complete?Math.round(counted.reduce((s,r)=>s+r.points,0)*1000/possible)/10:null;
  const reasons=[];if(conflicts.length)reasons.push('Conflicting requirement definitions require source review; score withheld.');if(hidden)reasons.push('Hidden or directional control characters require review.');if(forbidden.length)reasons.push('Restricted terms found.');if(gateStatus!=='PASS')reasons.push('Eligibility gates unresolved or failed.');if(!complete)reasons.push('Assessment incomplete.');if(matrix.some(r=>r.kind==='mandatory'&&r.credit<1))reasons.push('Mandatory skill evidence or terminology incomplete.');if(!review.confidentialityReviewed)reasons.push('Confidentiality review not confirmed.');if(!review.extractionChecked)reasons.push('Document extraction not confirmed.');if(!structural)reasons.push('Required headings or minimum text structure missing.');if(!str(review.notes))reasons.push('Review rationale missing.');
  const editorial=auditText(resume); if(editorial.blocked)reasons.push('Editorial blockers must be resolved.'); if(score!==null&&score<90)reasons.push('Internal 90 point release threshold not met.');
  return {version:VERSION,score,rows,matrix,criterionConflicts:conflicts,gates,gateStatus,editorial,blockedTermsFound:forbidden,readyForHumanApproval:reasons.length===0,reasons,reviewNotes:str(review.notes),notice:'Internal rubric only. Not a commercial ATS, hiring prediction or immigration determination. Evidence statuses and review ratings are user supplied.'};
}
