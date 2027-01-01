// Independent fictional A4 claim accuracy controls; no personal resume data.
import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateProse,approvedProse} from '../public/Candidate_Prose.mjs';
import {generate} from '../public/engine.mjs';
import {docx} from '../public/export.mjs';
import {renderEditions} from '../public/design-studio.mjs';
const pairs=[['Bachelor of Arts','I do not have a degree'],['Bachelor of Arts','Did not earn a bachelor’s degree'],['Certificate in Inspection','I am not certified'],['Bachelor of Arts','I did not receive my college degree']];
const row=(id,statement,publicSafe=true)=>({id,statement,category:'credential',status:'verified',publicSafe,terms:[]});
for(const [award,note] of pairs){
 test('direct qualification: '+note,()=>assert.ok(!candidateProse(award+'\n'+note).includes(award)));
 test('six output qualification: '+note,()=>{
  const draft=generate({title:'Fictional role',requirements:[]},{displayName:'Fictional Applicant',evidence:[row('award',award),row('note',note,false)]});
  const outputs=[draft,approvedProse(draft),new TextDecoder().decode(docx(draft,'ats')),new TextDecoder().decode(docx(draft,'visual')),...renderEditions(draft).map(x=>x.html)];
  assert.equal(outputs.length,6);assert.deepEqual(outputs.map(x=>x.includes(award)),[false,false,false,false,false,false]);
 });
}
test('existing explicit positive control',()=>{
 for(const note of ['I have no degree','No degree'])assert.equal(candidateProse('Bachelor of Arts\n'+note+'\nFirst Aid certificate'),'First Aid certificate');
});
