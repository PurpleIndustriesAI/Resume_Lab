// Astra A12 fictional exact issuer and genuine award controls.
import test from 'node:test';import assert from 'node:assert/strict';
import {credentialClaimKinds,credentialAwardIdentities,credentialRecord,spelling} from '../public/Candidate_Prose.mjs';
import {documentEvidence} from '../public/engine.mjs';
test('exact acronym and reversed issuer retain full identity',()=>{
 for(const issuer of ['National Certification Board (NCB)','National Board of Certification','National Board of Licensure (NBOL)']){
  assert.deepEqual(credentialClaimKinds(issuer),[]);
  const q='Certificate in Inspection\n'+issuer+'\nAnalyzed work';
  assert.ok(credentialAwardIdentities(q).includes('certificate in inspection '+issuer.toLowerCase()));
  assert.equal(credentialRecord({kind:'certificate',status:'earned',source_ref:'fixture'},'Certificate in Inspection\n'+issuer).status,'earned');
 }
});
test('genuine and ambiguous awards remain claims',()=>{
 for(const text of ['National Board Certification','National Certification Board (PhD)','National Certification Board (XYZ)','Earned National Board Certification','First Aid certification from National Certification Board (NCB)'])assert.ok(credentialClaimKinds(text).includes('certificate'));
});
