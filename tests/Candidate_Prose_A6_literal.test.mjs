// Fictional controls, Astra independent source reviewer.
import test from 'node:test';import assert from 'node:assert/strict';
import {candidateProse,approvedProse} from '../public/Candidate_Prose.mjs';
import {generate} from '../public/engine.mjs';import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
const row=(id,statement,publicSafe=true)=>({id,statement,category:'credential',status:'verified',publicSafe,terms:[]});
for(const note of ['Certification pending','I did not pass the certification exam','Certificate has not been issued'])test(note,()=>{
 const award='Certificate in Inspection';const draft=generate({title:'Fictional role',requirements:[]},{displayName:'Fictional Applicant',evidence:[row('award',award),row('note',note,false)]});
 const outputs=[draft,approvedProse(draft),new TextDecoder().decode(docx(draft,'ats')),new TextDecoder().decode(docx(draft,'visual')),...renderEditions(draft).map(x=>x.html)];
 assert.deepEqual(outputs.map(x=>x.includes(award)),[false,false,false,false,false,false]);
});
test('independent coursework',()=>assert.equal(candidateProse('Coursework in finance\nFirst Aid certificate'),'Coursework in finance\nFirst Aid certificate'));
