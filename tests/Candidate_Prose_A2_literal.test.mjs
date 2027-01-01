import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateProse,approvedProse} from '../public/Candidate_Prose.mjs';
import {generate} from '../public/engine.mjs';
import {docx} from '../public/export.mjs';
import {renderEditions} from '../public/design-studio.mjs';
const awards=[['Bachelor of Arts','Did not graduate from Example College'],['Master of Science','No degree was earned'],['Bachelor of Arts','Degree not awarded by Example College'],['B.S. in Finance','Did not graduate from college']];
test('extended separate caveat prevents unsupported award from draft',()=>{
 for(const [award,note] of awards)assert.ok(!candidateProse(award+'\n'+note).includes(award));
});
test('actual generation and each export cannot promote a withheld award',()=>{
 const record=(id,statement,publicSafe)=>({id,statement,category:'credential',status:'verified',publicSafe,terms:[]});
 const p={displayName:'Sample Applicant',summary:'Supported work.',contact:'sample@example.invalid',evidence:[record('claim','Bachelor of Arts',true),record('note','Did not graduate from Example College',false)]};
 const draft=generate({title:'Example Role',requirements:[]},p);
 // ApprovedProse, both Word outputs and both HTML variants use the same transformed draft.
 const outputs=[draft,approvedProse(draft),new TextDecoder().decode(docx(draft,'ats')),new TextDecoder().decode(docx(draft,'visual')),...renderEditions(draft).map(x=>x.html)];
 assert.ok(outputs.every(x=>!x.includes('Bachelor of Arts')));
});
test('technical exam ID must not become numeric range',()=>{
 assert.equal(candidateProse('CompTIA Security+ SY0-701'),'CompTIA Security+ SY0-701');
});
test('supported and explicit identifiers remain intact',()=>{
 assert.equal(candidateProse('High school diploma'),'High school diploma');
 assert.equal(candidateProse('Coursework in finance (no degree)'),'Coursework in finance');
 assert.equal(candidateProse('CompTIA Security+ SY0-701',new Set(['SY0-701'])),'CompTIA Security+ SY0-701');
});
