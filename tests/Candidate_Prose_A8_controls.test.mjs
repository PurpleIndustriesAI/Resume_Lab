// A8 fictional exact duplicate source status controls. Astra source worker.
import test from 'node:test';import assert from 'node:assert/strict';
import {generate,evaluate,documentEvidence} from '../public/engine.mjs';
import {candidateProse,approvedProse,spelling} from '../public/Candidate_Prose.mjs';
import {mapTerms} from '../public/intake.mjs';
import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
const award='Certificate in Inspection',term=award;
const row=(id,statement=award,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[statement],...extra});
const rec=(status)=>({kind:'certificate',status,source_ref:'fixture'});
const job={title:'Inspector',requirements:[{id:'r',term,kind:'mandatory',evidenceIds:['pending','legacy']}]};
const outputs=d=>[d,approvedProse(d),new TextDecoder().decode(docx(d,'ats')),new TextDecoder().decode(docx(d,'visual')),...renderEditions(d).map(x=>x.html)];
test('private unresolved status before disclosure and confidence filters; typed earned duplicate never wins',()=>{
 for(const status of ['pending','failed','not_issued','incomplete','unknown']){
  const pending=row('pending',award,{credential:rec(status),publicSafe:false,status:'partial'}), legacy=row('legacy',' certificate  IN inspection. ',{credential:rec('earned'),status:'partial',terms:[term]}), aid=row('aid','First Aid certificate',{credential:rec('earned')});
  for(const evidence of [[pending,legacy,aid],[aid,legacy,pending]]){
   const p={displayName:'Example',summary:award,evidence};const d=generate(job,p);
   assert.ok(outputs(d).every(x=>!x.toLowerCase().includes(award.toLowerCase())&&x.includes('First Aid certificate')));
   assert.equal(evaluate(job,p,d+'\n'+award).matrix[0].credit,0);
   assert.deepEqual(mapTerms(job,p).requirements[0].evidenceIds,[]);
   assert.ok(documentEvidence(p,spelling(p)).withheld.includes('legacy'));
  }
 }
});
test('linked exact private qualification holds duplicate but different issuer remains',()=>{
 const p={displayName:'Example',evidence:[row('a',award,{credential:rec('earned')}),row('note','Private reviewed source correction',{qualification:rec('failed'),qualifiesEvidenceId:'a',publicSafe:false}),row('dup',award),row('other','Certificate in Inspection, Independent Academy',{credential:rec('earned')}),row('work','Coursework in inspection')]};
 const checked=documentEvidence(p,spelling(p));
 assert.deepEqual(checked.approved.map(x=>x.id),['other','work']);
 assert.ok(checked.withheld.includes('a')&&checked.withheld.includes('dup'));
});
test('an inline qualification applies to duplicate raw source wording',()=>{
 assert.equal(candidateProse(award+' (pending)\n'+award+'\nFirst Aid certificate'),'First Aid certificate');
});
test('only explicit source correction resolves contradictory status',()=>{
 const p={displayName:'Example',summary:award,evidence:[row('pending',award,{credential:rec('pending')}),row('legacy',award,{credential:rec('earned')})]};
 assert.doesNotMatch(generate(job,p),/Certificate in Inspection/);
 p.evidence[0].credential=rec('earned');
 assert.match(generate(job,p),/Certificate in Inspection/);
 assert.equal(evaluate(job,p,generate(job,p)).matrix[0].credit,1);
});
