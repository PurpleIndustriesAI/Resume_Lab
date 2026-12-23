// Intake is deliberately local. Source text is never interpreted as a command.
import {phrase} from './engine.mjs';
import {checkedSources,inspectSourceText,releasableEvidence} from './source-boundary.mjs'; // Astra 6.2: preserve untrusted text.
export const MAX_TEXT=200000;
export function normalizeSource(text){if(typeof text!=='string'||text.length>MAX_TEXT)throw Error('Source must be text of at most 200,000 characters.');return text.normalize('NFKC').replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069\u200b-\u200f\ufeff]/g,'').trim();}
export function propose(text,kind='manual'){
 const segments=checkedSources(text,kind);
 return segments.flatMap(segment=>{
  // Astra 6.2: imported external visibility tags are claims, not approval.
  const visibility=segment.visibility==='visible'?'unknown':segment.visibility;
  return segment.text.split(/\r\n?|\n/).filter(line=>line.trim()).map(statement=>({
   statement, visibility, sourceReview:inspectSourceText(statement,visibility),
  }));
 }).slice(0,100).map((item,i)=>({...item,id:`proposal-${i+1}`,sourceKind:kind,status:'unverified',
  publicSafe:false,category:'project',terms:[],source:'User provided source; requires confirmation'}));
}
export function mapTerms(job,profile){return {...job,requirements:job.requirements.map(r=>({...r,evidenceIds:profile.evidence.filter(e=>releasableEvidence(e)&&['verified','supported'].includes(e.status)&&phrase(e.statement,r.term)&&e.terms.some(t=>phrase(t,r.term))).map(e=>e.id)}))};}
export function promote(proposal,review){if(!proposal||review?.confirmed!==true||review?.publicSafe!==true||!review?.source||!['supported','verified'].includes(review.status)||!review.statement?.trim())throw Error('Explicit source, statement and disclosure approval required.');if(proposal.visibility==='hidden')throw Error('Hidden source text cannot become approved evidence. Enter a verified visible statement separately.');if((proposal.visibility==='unknown'||proposal.sourceReview?.findings?.includes('invisible_or_directional_controls'))&&review.visibilityReviewed!==true)throw Error('Compare the visible rendering before approving this source.');if(inspectSourceText(review.statement).findings.includes('invisible_or_directional_controls'))throw Error('Review and enter a visible statement before approval.');return {id:review.id,statement:normalizeSource(review.statement),source:normalizeSource(review.source),status:review.status,publicSafe:true,category:review.category||'project',terms:(review.terms||[]).map(normalizeSource)};}
