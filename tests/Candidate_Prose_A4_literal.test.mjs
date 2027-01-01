import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateProse} from '../public/Candidate_Prose.mjs';
import {generate} from '../public/engine.mjs';
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[],...extra});
const job={title:'Fictional role',requirements:[]};
const profile=evidence=>({displayName:'Example Applicant',evidence});
test('earlier private qualification holds later award in direct output',()=>{
 const result=candidateProse('First Aid certificate\nNo degree\nBachelor of Arts');
 assert.doesNotMatch(result,/Bachelor of Arts/);assert.match(result,/First Aid certificate/);
});
test('earlier private qualification holds later award in structured generation',()=>{
 const result=generate(job,profile([row('aid','First Aid certificate'),row('note','No degree',{publicSafe:false}),row('degree','Bachelor of Arts')]));
 assert.doesNotMatch(result,/Bachelor of Arts/);assert.match(result,/First Aid certificate/);
});
test('generic credential qualification holds award in direct output',()=>{
 assert.doesNotMatch(candidateProse('Certificate in Inspection\nDid not receive the credential'),/Certificate in Inspection/);
});
test('bare exact link survives narrative',()=>{
 assert.equal(candidateProse('Portfolio: example-site.test/cv'),'Portfolio: example-site.test/cv');
});
test('explicit forward qualification preserves independent earned award',()=>{
 const result=generate(job,profile([row('note','I did not receive my degree',{publicSafe:false,qualifiesEvidenceId:'second'}),row('first','Master of Science'),row('second','Bachelor of Arts'),row('study','Completed coursework in finance')]));
 assert.doesNotMatch(result,/Bachelor of Arts/);assert.match(result,/Master of Science/);assert.match(result,/Completed coursework in finance/);
});
test('earned certificate coursework and exact identifiers retained',()=>{
 assert.equal(candidateProse('Bachelor of Arts\nCoursework in finance\nFirst Aid certificate\nI did not receive my degree'),'Coursework in finance\nFirst Aid certificate');
 assert.equal(candidateProse('CompTIA Security+ SY0-701 and CVE-2025-12345'),'CompTIA Security+ SY0-701 and CVE-2025-12345');
});
