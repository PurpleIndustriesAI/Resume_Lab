// Intake is deliberately local. Source text is never interpreted as a command.
import {phrase,documentEvidence} from './engine.mjs';
import {credentialRecord,credentialClaimKinds,spelling} from './Candidate_Prose.mjs';
export const MAX_TEXT=200000;
export function normalizeSource(text){if(typeof text!=='string'||text.length>MAX_TEXT)throw Error('Source must be text of at most 200,000 characters.');return text.normalize('NFKC').replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069\u200b-\u200f\ufeff]/g,'').trim();}
export function propose(text,kind='manual'){
 if(!['manual','resume','linkedin-export','voice','portfolio','certificate','job'].includes(kind))throw Error('Invalid source type');
 const normalized=normalizeSource(text);
 return normalized.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,100).map((statement,i)=>({id:`proposal-${i+1}`,statement,sourceKind:kind,status:'unverified',publicSafe:false,category:'project',terms:[],source:'User provided source; requires confirmation'}));
}
export function mapTerms(job,profile){return {...job,requirements:job.requirements.map(r=>({...r,evidenceIds:documentEvidence(profile,spelling(profile)).approved.filter(e=>phrase(e.prose,r.term)&&e.terms.some(t=>phrase(t,r.term))).map(e=>e.id)}))};}
export function promote(proposal,review){
 if(!proposal||!review?.confirmed||!review?.publicSafe||!review?.source||!['supported','verified'].includes(review.status)||!review.statement?.trim())throw Error('Explicit source, statement and disclosure approval required.');
 const row={id:review.id,statement:normalizeSource(review.statement),source:normalizeSource(review.source),status:review.status,publicSafe:true,category:review.category||'project',terms:(review.terms||[]).map(normalizeSource)};
 if(review.qualificationTarget){
  if(typeof review.qualificationTarget.id!=='string'||!review.qualificationTarget.id||typeof review.qualificationTarget.statement!=='string')throw Error('Select an exact source award.');
  const kinds=credentialClaimKinds(review.qualificationTarget.statement);if(kinds.length!==1)throw Error('Select one exact source award.');
  row.qualifiesEvidenceId=review.qualificationTarget.id;
  row.qualification=credentialRecord({kind:kinds[0],status:review.credentialStatus??'unknown',source_ref:row.source},null,{qualification:true});row.publicSafe=false;
 }else{
  const kinds=credentialClaimKinds(row.statement);
  if(kinds.length){if(kinds.length!==1)throw Error('Separate independently earned credentials into source records.');row.credential=credentialRecord({kind:kinds[0],status:review.credentialStatus??'unknown',source_ref:row.source},row.statement);if(row.credential.status!=='earned')row.publicSafe=false;}
 }
 return row;
}
