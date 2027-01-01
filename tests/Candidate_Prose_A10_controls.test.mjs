// A10 fictional contiguous issuer and explicit work boundary controls. Astra source worker.
import test from 'node:test';import assert from 'node:assert/strict';
import {credentialAwardIdentities,spelling,approvedProse} from '../public/Candidate_Prose.mjs';
import {generate,evaluate,documentEvidence} from '../public/engine.mjs';
import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
const award='Certificate in Inspection',work='Analyzed inspection data';
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[statement],...extra});
const pending=row('p',award,{credential:{kind:'certificate',status:'pending',source_ref:'fixture'}});
const earned=row('aid','First Aid certificate',{credential:{kind:'certificate',status:'earned',source_ref:'fixture'}});
const ordinary=row('work',work,{category:'achievement',terms:['data analysis']});
const job={title:'Inspector',requirements:[{id:'r',term:award,kind:'mandatory',evidenceIds:['p','mixed']},{id:'w',term:'data analysis',kind:'preferred',evidenceIds:['work']}]};
const outputs=d=>[d,approvedProse(d),new TextDecoder().decode(docx(d,'ats')),new TextDecoder().decode(docx(d,'visual')),...renderEditions(d).map(x=>x.html)];
test('contiguous issuer metadata and subject remain exact with following or preceding work',()=>{
 for(const [text,expected,unsupported] of [
 ['Certificate in Inspection\nIndependent Academy\nDepartment of Engineering\nAnalyzed data','certificate in inspection independent academy department of engineering','certificate in inspection'],
 ['Certificate in Inspection; Independent Academy; analyzed data','certificate in inspection; independent academy','certificate in inspection'],
 ['Bachelor of Arts & Science\nIndependent Academy; analyzed data','bachelor of arts & science independent academy','bachelor of arts'],
 ['Analyzed data; Certificate in Inspection\nIndependent Academy','certificate in inspection independent academy','certificate in inspection']]){
  const keys=credentialAwardIdentities(text);assert.ok(keys.includes(expected));assert.ok(!keys.includes(unsupported));
 }
});
test('explicit semicolon work before or after source award holds exact claim on all six exports',()=>{
 for(const statement of [award+'; analyzed inspection data',work+'; '+award]){
  const profile={displayName:'Example',evidence:[pending,earned,ordinary,row('mixed',statement)]};
  const d=generate(job,profile);assert.ok(outputs(d).every(x=>!x.includes(award)&&x.includes('First Aid certificate')&&x.includes(work)));
  assert.equal(evaluate(job,profile,d).matrix[0].credit,0);
 }
});
test('distinct issuer and ordinary evidence retained',()=>{
 const p={displayName:'Example',evidence:[pending,ordinary,row('qualified',award+'\nIndependent Academy\n'+work)]};
 assert.deepEqual(documentEvidence(p,spelling(p)).approved.map(x=>x.id),['work','qualified']);
});
