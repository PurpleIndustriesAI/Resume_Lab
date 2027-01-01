import {proseIssues} from './Candidate_Prose.mjs';
// Local, read-only editorial audit. No detector optimization, network, or provenance changes.
export function auditText(text,exact){
 if(typeof text!=='string'||text.length>200000)throw Error('Invalid review text');
 const findings=[];
 const flag=(code,severity,pattern,message)=>{if(pattern.test(text))findings.push({code,severity,message});};
 flag('placeholder','block',/\[(?:your name|insert[^\]]*|company name|add metric|placeholder)\]|\b(?:TODO|TBD)\b/i,'Resolve placeholder against source evidence.');
 flag('template-branding','block',/^(?:generated (?:by|with) (?:resume lab|violet relay)|sample watermark|template preview only)\s*$/im,'Review accidental template branding; preserve required disclosures.');
 flag('control','review',/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/u,'Review controls with script-aware editor; do not delete blindly.');
 for(const issue of proseIssues(text,exact).slice(0,30)){
   findings.push({...issue,severity:'block',message:issue.code==='wording'
     ? 'Review candidate wording and write ranges with the word to.'
     : 'Keep review notes private. State the supported work or study directly.'});
 }
 flag('generic-prose','suggest',/\b(?:results.driven|dynamic professional|proven track record|cutting.edge|delve into|pivotal role|passionate about leveraging)\b/i,'Replace generic claims with a verified action, context or result.');
 flag('spacing','suggest',/[ \t]+$/m,'Review trailing layout whitespace.');
 const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(x=>x.length>40);if(new Set(lines).size<lines.length)findings.push({code:'duplicate-line',severity:'suggest',message:'Review repeated long lines for accidental duplication.'});
 return {findings,blocked:findings.some(f=>f.severity==='block'),textUnchanged:true,notice:'Read-only editorial review. No AI detector score or watermark removal. Required provenance and disclosure must be preserved.'};
}
