import {candidateProse,approvedProse,spelling,withheldCredential,credentialRecord,credentialClaimKinds,credentialClaimUnits,credentialIdentity,credentialAwardIdentities,credentialInlineUnresolved} from './Candidate_Prose.mjs';
import {auditText} from './final-review.mjs';
import {exactSignal} from './locale-policy.mjs';
export const VERSION = '0.4.4';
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
function validateCredentialEvidence(rows){
  if(!Array.isArray(rows))throw Error('Invalid credential evidence rows.');
  const ids=new Set();
  for(const e of rows){if(!e||typeof e.id!=='string'||!e.id.trim()||ids.has(e.id))throw Error('Invalid credential evidence identity.');ids.add(e.id);}
  for(const e of rows){
    const hasClaim=Object.hasOwn(e,'credential'),hasNote=Object.hasOwn(e,'qualification'),hasLink=Object.hasOwn(e,'qualifiesEvidenceId');
    if(hasClaim&&hasNote)throw Error('Credential and qualification records must be separate.');
    const claim=hasClaim?credentialRecord(e.credential,e.statement):null;
    const note=hasNote?credentialRecord(e.qualification,null,{qualification:true}):null;
    if((claim||note)&&Object.hasOwn(e,'source')&&(typeof e.source!=='string'||(claim||note).source_ref!==e.source))throw Error('Credential source reference mismatch.');
    if(hasNote&&!hasLink)throw Error('Private qualification requires an exact award relationship.');
    if(hasLink){
      const target=rows.find(v=>v.id===e.qualifiesEvidenceId);
      if(typeof e.qualifiesEvidenceId!=='string'||!target||target===e)throw Error('Invalid credential qualification relationship.');
      const kinds=credentialClaimKinds(target.statement);
      if(note?(!kinds.length||(note.kind!=='generic'&&!kinds.includes(note.kind))):!withheldCredential(target.statement,e.statement))throw Error('Invalid credential qualification relationship.');
    }
  }
  return true;
}
export function validate(job, profile) {
  if (!job || !profile || !Array.isArray(job.requirements) || !Array.isArray(profile.evidence)) throw Error('Job requirements and profile evidence arrays are required.');
  if (job.requirements.length > 200 || profile.evidence.length > 500) throw Error('Input exceeds item limit.');
  const ids = new Set();
  for(const e of profile.evidence){if(!str(e.id)||ids.has(e.id)||!str(e.statement)||!Object.hasOwn(levels,e.status)||typeof e.publicSafe!=='boolean'||!Array.isArray(e.terms)||!e.terms.every(x=>typeof x==='string')) throw Error('Invalid or duplicate evidence item.'); ids.add(e.id);}
  validateCredentialEvidence(profile.evidence);
  const rids = new Set();
  for(const r of job.requirements){if(!str(r.id)||rids.has(r.id)||!str(r.term)||!['mandatory','preferred'].includes(r.kind)||!Array.isArray(r.evidenceIds)||r.evidenceIds.some(x=>!ids.has(x)))throw Error('Invalid requirement or unknown evidence reference.');rids.add(r.id);}
  for(const g of arr(job.gates)){if(!str(g.name)||!states.includes(g.status))throw Error('Invalid gate.');}
  return true;
}
// Evaluate caveats before selecting evidence so a filtered row cannot orphan an award.
export function documentEvidence(profile, exact) {
  validateCredentialEvidence(profile.evidence);
  const approved = [], withheld = [];
  // Explicit qualification identity wins over positional inference. Only private
  // source relationships govern output; no qualification metadata is exported.
  const limitedIds=new Set();
  for(const [index,note] of profile.evidence.entries()) {
    if(Object.hasOwn(note,'qualifiesEvidenceId')) { limitedIds.add(note.qualifiesEvidenceId); continue; }
    for(const candidate of profile.evidence)
      if(candidate!==note && withheldCredential(candidate.statement,note.statement)) limitedIds.add(candidate.id);
  }
  // Resolve every source row before filtering disclosure or confidence.
  // A private typed unresolved row still constrains an identical legacy import.
  const incomplete = values => values.some(value=>/^(?:false|no|incomplete|unfinished|not awarded|not completed|not earned|not conferred|not graduated|never completed|never awarded)$/i.test(String(value)));
  for (const e of profile.evidence) {
    const structured=Object.hasOwn(e,'credential')?credentialRecord(e.credential,e.statement):null;
    if ((structured!==null&&structured.status!=='earned') || credentialInlineUnresolved(e.statement) ||
      (e.category==='credential' && ((incomplete([e.awarded,e.completed]) && withheldCredential(e.statement,'Not completed')) ||
        (incomplete([e.graduated]) && withheldCredential(e.statement,'Did not graduate')) ||
        (incomplete([e.degreeAwarded,e.degreeStatus]) && withheldCredential(e.statement,'No degree'))))) limitedIds.add(e.id);
  }
  const blocked=new Set(profile.evidence.filter(e=>limitedIds.has(e.id)).flatMap(e=>credentialAwardIdentities(e.statement)));
  for (const e of profile.evidence) {
    if (credentialAwardIdentities(e.statement).some(key=>blocked.has(key)))limitedIds.add(e.id);
  }
  for (const e of profile.evidence) {
    if (limitedIds.has(e.id)||Object.hasOwn(e,'qualifiesEvidenceId')) { withheld.push(e.id); continue; }
    if (!e.publicSafe || !['verified','supported'].includes(e.status)) continue;
    const prose = candidateProse(e.statement,exact).trim();
    if (prose) approved.push({...e,prose});
    else withheld.push(e.id);
  }
  return {approved,withheld};
}

// An edited or summary credential claim requires a matching affirmative source
// record. Legacy evidence confidence remains user supplied; it is not an issuer attestation.
function credentialLineSupported(line,approved){
 if(!credentialClaimUnits(line).length)return true;
 const identity=credentialIdentity;
 const supplied=new Set(approved.flatMap(e=>e.prose.split('\n')).map(identity).filter(Boolean));
 if(supplied.has(identity(line)))return true;
 // A composed line may join exact independently supported source statements.
 // A matching kind, substring or newly appended issuer cannot establish an award.
 const parts=line.split(/[,;|]|\s+(?:and|&)\s+/i).map(identity).filter(Boolean);
 return parts.length>1&&parts.every(part=>supplied.has(part));
}

export function generate(job, profile){
  validate(job,profile);
  const exact = spelling(profile);
  const {approved:allowed} = documentEvidence(profile,exact);
  const wanted = new Set(job.requirements.flatMap(r=>r.evidenceIds));
  const chosen = allowed.filter(e=>wanted.has(e.id));
  const write = text => candidateProse(str(text),exact).trim();
  const bullets = items => items.flatMap(e=>e.prose.split('\n'))
    .map(line=>line.trim().replace(/^•\s*/, '')).filter(Boolean).map(line=>'• '+line);
  const summary = write(profile.summary).split(/\r?\n/).filter(line=>credentialLineSupported(line,allowed)).join('\n');
  const experience = bullets(chosen.filter(e=>e.category!=='credential'));
  const education = bullets(allowed.filter(e=>e.category==='credential'));
  const blocks = [write(profile.displayName)||'Applicant', write(job.title)||'Target role', write(profile.contact)];
  if (summary) blocks.push('PROFESSIONAL SUMMARY',summary);
  if (experience.length) blocks.push('EXPERIENCE AND SELECTED PROJECTS',...experience);
  if (education.length) blocks.push('EDUCATION AND CREDENTIALS',...education);
  return approvedProse(blocks.filter(Boolean).join('\n'),exact);
}
export function evaluate(job,profile,resume,review={}){
  validate(job,profile); resume=String(resume||'');
  const exact=spelling(profile);
  const {approved,withheld}=documentEvidence(profile,exact);
  const byId=new Map(profile.evidence.map(e=>[e.id,e]));
  const excluded=new Set(withheld);
  const matrix=job.requirements.map(r=>{
    const evidence=r.evidenceIds.map(id=>byId.get(id)).filter(e=>e.publicSafe && !excluded.has(e.id) && e.terms.some(t=>phrase(t,r.term)) && phrase(e.statement,r.term));
    const match=phrase(resume,r.term);
    // Separators may change. Keep the original literal result and evidence requirement.
    const words = value => value.replace(/(\p{L})\p{Dash}(?=\p{L})/gu,'$1 ');
    const equivalent = !match && !exact.has(r.term) && words(r.term)!==r.term && phrase(resume,words(r.term));
    const confidence=Math.max(0,...evidence.map(e=>levels[e.status]));
    return {id:r.id,term:r.term,kind:r.kind,exactMatch:match,separatorMatch:equivalent,evidenceIds:evidence.map(e=>e.id),confidence,credit:match||equivalent?confidence:0};
  });
  const cleaned=resume.normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'');
  const hidden=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/.test(resume);
  const forbidden=arr(profile.blockedTerms).filter(t=>str(t)&&(phrase(cleaned,t)||phrase(cleaned,candidateProse(t,exact))));
  const gateList=arr(job.gates);const gates=gateList.length?gateList:[{name:'Mandatory eligibility review',status:'unknown'}];
  const gateStatus=gates.some(g=>g.status==='fail')?'NOT SATISFIED':gates.some(g=>g.status==='unknown'||!str(g.reason))?'CONDITIONAL':'PASS';
  const headings=['PROFESSIONAL SUMMARY','EXPERIENCE AND SELECTED PROJECTS'];
  if(approved.some(e=>e.category==='credential')) headings.push('EDUCATION AND CREDENTIALS');
  const structural=headings.every(h=>resume.includes(h))&&resume.length>150;
  const assess=(x,max)=>Number.isFinite(x)?Math.min(max,Math.max(0,x)):null;
  const mean=kind=>{const a=matrix.filter(r=>r.kind===kind);return a.length?a.reduce((s,r)=>s+r.credit,0)/a.length:null;};
  const mandatory=mean('mandatory'), preferred=mean('preferred');
  const rows=[{name:'Document parsing',max:10,points:review.extractionChecked===true&&structural?10:structural?5:0,method:'Heading heuristic; external extraction must be confirmed manually.'},{name:'Mandatory skill coverage',max:25,points:mandatory===null?null:25*mandatory,method:'Literal term or equivalent word spacing with linked evidence confidence.'},preferred===null&&mandatory!==null?{name:'Preferred skill coverage',max:10,points:null,applicable:false,method:'Not applicable: the posting names no preferred skill. The other parts are scaled to 100.'}:{name:'Preferred skill coverage',max:10,points:preferred===null?null:10*preferred,method:'Literal term or equivalent word spacing with linked evidence confidence.'},{name:'Professional experience relevance',max:20,points:assess(review.relevance,20),method:'Human reviewed.'},{name:'Verifiable achievements',max:20,points:assess(review.achievements,20),method:'Human reviewed.'},{name:'Credential evidence',max:10,points:assess(review.credentials,10),method:'Human reviewed.'},{name:'Confidentiality and accuracy',max:5,points:forbidden.length?0:review.confidentialityReviewed===true?5:null,method:'Literal denylist plus manual review; not a guarantee.'}];
  const counted=rows.filter(r=>r.applicable!==false);const complete=counted.every(r=>r.points!==null);const possible=counted.reduce((s,r)=>s+r.max,0);
  const score=complete?Math.round(counted.reduce((s,r)=>s+r.points,0)*1000/possible)/10:null;
  const reasons=[];if(hidden)reasons.push('Hidden or directional control characters require review.');if(forbidden.length)reasons.push('Restricted terms found.');if(gateStatus!=='PASS')reasons.push('Eligibility gates unresolved or failed.');if(!complete)reasons.push('Assessment incomplete.');if(matrix.some(r=>r.kind==='mandatory'&&r.credit<1))reasons.push('Mandatory skill evidence or terminology incomplete.');if(!review.confidentialityReviewed)reasons.push('Confidentiality review not confirmed.');if(!review.extractionChecked)reasons.push('Document extraction not confirmed.');if(!structural)reasons.push('Required headings or minimum text structure missing.');if(!str(review.notes))reasons.push('Review rationale missing.');
  if(resume.split(/\r?\n/).some(line=>![str(job.title),str(profile.displayName)].includes(line.trim())&&!credentialLineSupported(line,approved)))reasons.push('Credential evidence requires private review.');
  const editorial=auditText(resume,exact); if(editorial.blocked)reasons.push('Editorial blockers must be resolved.'); if(score!==null&&score<90)reasons.push('Internal 90 point release threshold not met.');
  return {version:VERSION,score,rows,withheldEvidenceIds:withheld,matrix,gates,gateStatus,editorial,blockedTermsFound:forbidden,readyForHumanApproval:reasons.length===0,reasons,reviewNotes:str(review.notes),notice:'Internal rubric only. Not a commercial ATS, hiring prediction or immigration determination. Evidence statuses and review ratings are user supplied.'};
}
