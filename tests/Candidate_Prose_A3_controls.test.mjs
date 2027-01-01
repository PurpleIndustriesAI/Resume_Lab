// A3 fictional controls. Astra source worker; exact served model unavailable.
import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateProse,approvedProse} from '../public/Candidate_Prose.mjs';
import {generate,evaluate} from '../public/engine.mjs';
import {docx} from '../public/export.mjs';
import {renderEditions} from '../public/design-studio.mjs';
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[],...extra});
const job={title:'Fictional role',requirements:[]};
const profile=evidence=>({displayName:'Example Applicant',evidence});
test('nonadjacent private caveats hold only compatible awards and study survives',()=>{
 assert.equal(candidateProse('Bachelor of Arts\nCoursework in finance\nFirst Aid certificate\nI did not receive my degree'),'Coursework in finance\nFirst Aid certificate');
 assert.throws(()=>approvedProse('Bachelor of Arts\nCoursework in finance\nI did not receive my degree'),/line 1/);
});
test('explicit relationship preserves other earned degree across six outputs',()=>{
 const records=[row('first','Master of Science'),row('second','Bachelor of Arts'),row('study','Completed coursework in finance'),row('note','I did not receive my degree',{publicSafe:false,qualifiesEvidenceId:'second'}),row('cert','Certificate in Inspection'),row('certnote','Certificate of completion not issued',{publicSafe:false,qualifiesEvidenceId:'cert'}),row('aid','First Aid certificate'),row('id','CompTIA Security+ SY0-701 CVE-2025-12345')];
 const before=structuredClone(records), draft=generate(job,profile(records));
 const outputs=[draft,approvedProse(draft),new TextDecoder().decode(docx(draft,'ats')),new TextDecoder().decode(docx(draft,'visual')),...renderEditions(draft).map(x=>x.html)];
 assert.equal(outputs.length,6);assert.deepEqual(records,before);
 for(const value of outputs){assert.doesNotMatch(value,/Bachelor of Arts|Certificate in Inspection|not issued|not receive/);assert.match(value,/Master of Science/);assert.match(value,/Completed coursework in finance/);assert.match(value,/First Aid certificate/);assert.match(value,/SY0-701/);assert.match(value,/CVE-2025-12345/);}
});
test('invalid explicit relationship cannot drop another award',()=>{
 for(const id of ['aid','note','missing',true]) assert.throws(()=>generate(job,profile([row('aid','First Aid certificate'),row('degree','Bachelor of Arts'),row('note','No degree',{qualifiesEvidenceId:id})])),/Invalid credential qualification relationship/);
});
test('ambiguity holds compatible awards rather than guessing; independent study remains',()=>{
 const records=[row('first','Master of Science'),row('second','Bachelor of Arts'),row('study','Completed coursework in finance'),row('note','No degree',{publicSafe:false})];
 const draft=generate(job,profile(records));assert.doesNotMatch(draft,/Master of Science|Bachelor of Arts/);assert.match(draft,/Completed coursework in finance/);
});

test('explicit public-safe qualification cannot become evidence credit',()=>{
 const records=[row('degree','Bachelor of Arts'),row('note','No degree',{qualifiesEvidenceId:'degree',terms:['degree']})];
 const j={title:'Fictional role',requirements:[{id:'r',term:'degree',kind:'mandatory',evidenceIds:['note']}]};
 const p=profile(records), draft=generate(j,p), r=evaluate(j,p,draft);
 assert.deepEqual(r.withheldEvidenceIds,['degree','note']);assert.equal(r.matrix[0].confidence,0);
});
