import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateProse} from '../public/Candidate_Prose.mjs';
import {generate} from '../public/engine.mjs';
test('possessive degree caveat',()=>assert.doesNotMatch(candidateProse('Bachelor of Arts\nI did not receive my degree'),/Bachelor of Arts/));
test('certificate not issued',()=>assert.doesNotMatch(candidateProse('Certificate in Inspection\nCertificate of completion not issued'),/Certificate in Inspection/));
test('separate supported coursework survives later award caveat',()=>{
 const record=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[],...extra});
 const evidence=[record('a','Bachelor of Arts'),record('b','Completed coursework in finance'),record('c','Did not graduate from Example College',{publicSafe:false})];
 const draft=generate({title:'Sample',requirements:[]},{displayName:'Example Applicant',evidence});
 assert.match(draft,/Completed coursework in finance/);assert.doesNotMatch(draft,/Bachelor of Arts/);
});
test('independent certificate and ID',()=>{assert.equal(candidateProse('First Aid certificate\nNo college degree was earned'),'First Aid certificate');assert.equal(candidateProse('CompTIA Security+ SY0-701'),'CompTIA Security+ SY0-701');});
