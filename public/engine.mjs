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
// Design packets are assembled from evidence, never invented descriptions or URLs.
function designRows(job, profile) {
  if (!(job.roleFamily === 'graphic-design' || /\b(?:graphic (?:artist|design(?:er)?)|visual designer|brand designer|editorial designer|motion (?:graphics )?designer|production artist|illustrator)\b/i.test(str(job.title)))) return null;
  const rows=[];
  for(const [i,e] of profile.evidence.entries()) {
    if (!e.publicSafe || !['verified','supported'].includes(e.status) || !['project','portfolio'].includes(e.category)) continue;
    if (arr(profile.blockedTerms).some(t=>str(t)&&phrase(e.statement,t))) continue;
    const requirements=job.requirements.filter(r=>r.evidenceIds.includes(e.id)&&e.terms.some(t=>phrase(t,r.term))&&phrase(e.statement,r.term));
    if(!requirements.length) continue;
    rows.push({i,e,required:requirements.filter(r=>r.kind==='mandatory').length,preferred:requirements.filter(r=>r.kind==='preferred').length});
  }
  return rows.sort((a,b)=>b.required-a.required||b.preferred-a.preferred||a.i-b.i);
}
export function designPortfolioDraft(job,profile) {
  validate(job,profile);
  const rows=designRows(job,profile);
  if(rows===null)return '';
  if(!rows.length)return 'No approved project evidence matches this design brief. Add a shareable work sample with your contribution before sending a portfolio.';
  return ['PORTFOLIO SELECTION FOR OWNER REVIEW', ...rows.slice(0,3).map((r,i)=>String(i+1)+'. '+r.e.statement), '', 'Before sharing: confirm your contribution, the publication rights, and the actual sample for each project. No artwork or links have been verified or included.'].join('\n');
}
export function generate(job, profile){
  validate(job,profile);
  const allowed = profile.evidence.filter(e=>e.publicSafe && ['verified','supported'].includes(e.status));
  const wanted = new Set(job.requirements.flatMap(r=>r.evidenceIds));
  const design = designRows(job,profile);
  const matches = allowed.filter(e=>wanted.has(e.id));
  const chosen = design===null ? matches : [...design.map(r=>r.e), ...matches.filter(e=>!['project','portfolio'].includes(e.category)&&!arr(profile.blockedTerms).some(t=>str(t)&&phrase(e.statement,t)))];
  // A profile introduction is a draft, not evidence. Require one whole approved
  // statement rather than inferring truth from a substring or keyword overlap.
  const proposed = str(profile.summary);
  const summary = proposed && allowed.find(e=>str(e.statement)===proposed);
  const blocks = [str(profile.displayName)||'Applicant', str(job.title)||'Target role', str(profile.contact), ...(summary?['PROFESSIONAL SUMMARY',str(summary.statement)]:[]), 'EXPERIENCE AND SELECTED PROJECTS', ...chosen.filter(e=>e.category!=='credential').map(e=>'• '+e.statement), 'EDUCATION AND CREDENTIALS', ...allowed.filter(e=>e.category==='credential').map(e=>'• '+e.statement)];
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
  const cleaned=resume.normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'');
  const hidden=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/.test(resume);
  const forbidden=arr(profile.blockedTerms).filter(t=>str(t)&&phrase(cleaned,t));
  const gateList=arr(job.gates);const gates=gateList.length?gateList:[{name:'Mandatory eligibility review',status:'unknown'}];
  const gateStatus=gates.some(g=>g.status==='fail')?'NOT SATISFIED':gates.some(g=>g.status==='unknown'||!str(g.reason))?'CONDITIONAL':'PASS';
  const headings=['EXPERIENCE AND SELECTED PROJECTS','EDUCATION AND CREDENTIALS'];
  const structural=headings.every(h=>resume.includes(h))&&resume.length>150;
  const assess=(x,max)=>Number.isFinite(x)?Math.min(max,Math.max(0,x)):null;
  const mean=kind=>{const a=matrix.filter(r=>r.kind===kind);return a.length?a.reduce((s,r)=>s+r.credit,0)/a.length:null;};
  const mandatory=mean('mandatory'), preferred=mean('preferred');
  const rows=[{name:'Document parsing',max:10,points:review.extractionChecked===true&&structural?10:structural?5:0,method:'Heading heuristic; external extraction must be confirmed manually.'},{name:'Mandatory skill coverage',max:25,points:mandatory===null?null:25*mandatory,method:'Exact term and linked evidence confidence.'},preferred===null&&mandatory!==null?{name:'Preferred skill coverage',max:10,points:null,applicable:false,method:'Not applicable: the posting names no preferred skill. The other parts are scaled to 100.'}:{name:'Preferred skill coverage',max:10,points:preferred===null?null:10*preferred,method:'Exact term and linked evidence confidence.'},{name:'Professional experience relevance',max:20,points:assess(review.relevance,20),method:'Human reviewed.'},{name:'Verifiable achievements',max:20,points:assess(review.achievements,20),method:'Human reviewed.'},{name:'Credential evidence',max:10,points:assess(review.credentials,10),method:'Human reviewed.'},{name:'Confidentiality and accuracy',max:5,points:forbidden.length?0:review.confidentialityReviewed===true?5:null,method:'Literal denylist plus manual review; not a guarantee.'}];
  const counted=rows.filter(r=>r.applicable!==false);const complete=counted.every(r=>r.points!==null);const possible=counted.reduce((s,r)=>s+r.max,0);
  const score=complete?Math.round(counted.reduce((s,r)=>s+r.points,0)*1000/possible)/10:null;
  const reasons=[];if(hidden)reasons.push('Hidden or directional control characters require review.');if(forbidden.length)reasons.push('Restricted terms found.');if(gateStatus!=='PASS')reasons.push('Eligibility gates unresolved or failed.');if(!complete)reasons.push('Assessment incomplete.');if(matrix.some(r=>r.kind==='mandatory'&&r.credit<1))reasons.push('Mandatory skill evidence or terminology incomplete.');if(!review.confidentialityReviewed)reasons.push('Confidentiality review not confirmed.');if(!review.extractionChecked)reasons.push('Document extraction not confirmed.');if(!structural)reasons.push('Required headings or minimum text structure missing.');if(!str(review.notes))reasons.push('Review rationale missing.');
  const editorial=auditText(resume); if(editorial.blocked)reasons.push('Editorial blockers must be resolved.'); if(score!==null&&score<90)reasons.push('Internal 90 point release threshold not met.');
  return {version:VERSION,score,rows,matrix,gates,gateStatus,editorial,blockedTermsFound:forbidden,readyForHumanApproval:reasons.length===0,reasons,reviewNotes:str(review.notes),notice:'Internal rubric only. Not a commercial ATS, hiring prediction or immigration determination. Evidence statuses and review ratings are user supplied.'};
}
