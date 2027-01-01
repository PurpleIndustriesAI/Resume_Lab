// A11 fictional issuer versus award structure. Astra source worker.
import test from 'node:test';import assert from 'node:assert/strict';
import {credentialClaimKinds,credentialClaimUnits,credentialAwardIdentities,credentialRecord,spelling,approvedProse} from '../public/Candidate_Prose.mjs';
import {generate,documentEvidence,evaluate} from '../public/engine.mjs';
import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
const award='Certificate in Inspection',qualified=award+'\nNational Certification Board',work='Analyzed inspection data';
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[statement],...extra});
const record=status=>({kind:'certificate',status,source_ref:'fixture'});
const outputs=d=>[d,approvedProse(d),new TextDecoder().decode(docx(d,'ats')),new TextDecoder().decode(docx(d,'visual')),...renderEditions(d).map(x=>x.html)];
test('institution designator has no independent award kind but full source identity retains it',()=>{
 for(const issuer of ['National Certification Board','State Licensure Commission','National Certification Board of Inspection']){
  assert.deepEqual(credentialClaimKinds(issuer),[]);
  assert.deepEqual(credentialClaimKinds('Bachelor of Arts, '+issuer),['degree']);
  assert.deepEqual(credentialClaimUnits(award+'\n'+issuer),[award]);
 }
});
test('genuine award and compound awards retain separate claims',()=>{
 for(const value of ['National Board Certification','First Aid certificate from National Certification Board','First Aid certification National Certification Board','Certification in Inspection'])assert.deepEqual(credentialClaimKinds(value),['certificate']);
 assert.deepEqual(credentialClaimUnits(award+'\nFirst Aid certificate'),[award,'First Aid certificate']);
 assert.throws(()=>credentialRecord(record('earned'),award+'\nFirst Aid certificate'));
 assert.deepEqual(credentialRecord(record('earned'),qualified),record('earned'));
});
test('exact qualified pending award holds itself but not different distinct generic source',()=>{
 const p={displayName:'Example',evidence:[row('pending',qualified,{credential:record('pending')}),row('duplicate',qualified+'\n'+work),row('generic',award,{credential:record('earned')}),row('work',work,{category:'achievement',terms:['data analysis']})]};
 const job={title:'Inspector',requirements:[{id:'w',term:'data analysis',kind:'preferred',evidenceIds:['work']}]};
 assert.deepEqual(documentEvidence(p,spelling(p)).approved.map(x=>x.id),['generic','work']);
 const d=generate(job,p);assert.ok(outputs(d).every(x=>x.includes(award)&&x.includes(work)&&!x.includes('National Certification Board')));
 assert.ok(!evaluate(job,p,d).reasons.includes('Credential evidence requires private review.'));
});
