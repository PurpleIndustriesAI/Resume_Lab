// A9 fictional exact work boundary and issuer controls. Astra source worker.
import test from 'node:test';import assert from 'node:assert/strict';
import {generate,evaluate,documentEvidence} from '../public/engine.mjs';
import {credentialAwardIdentities,spelling,approvedProse} from '../public/Candidate_Prose.mjs';
import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
const award='Certificate in Inspection',work='Analyzed inspection data';
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[statement],...extra});
const pending=row('p',award,{credential:{kind:'certificate',status:'pending',source_ref:'fixture'}});
const earned=row('aid','First Aid certificate',{credential:{kind:'certificate',status:'earned',source_ref:'fixture'}});
const ordinary=row('work',work,{category:'achievement',terms:['data analysis']});
const job={title:'Inspector',requirements:[{id:'r',term:award,kind:'mandatory',evidenceIds:['p','mixed']},{id:'work',term:'data analysis',kind:'preferred',evidenceIds:['work']}]};
const outputs=d=>[d,approvedProse(d),new TextDecoder().decode(docx(d,'ats')),new TextDecoder().decode(docx(d,'visual')),...renderEditions(d).map(x=>x.html)];
test('work before and after exact award; different line separators preserve separate valid evidence',()=>{
 for(const mixed of [work+' and '+award,award+' and analyzed inspection data',award+'\r\n'+work,work+'\n'+award]){
  assert.ok(credentialAwardIdentities(mixed).includes(award.toLowerCase()));
  const profile={displayName:'Example',evidence:[pending,earned,ordinary,row('mixed',mixed)]};
  const d=generate(job,profile);assert.ok(outputs(d).every(x=>!x.includes(award)&&x.includes('First Aid certificate')&&x.includes(work)));
  assert.equal(evaluate(job,profile,d).matrix[0].credit,0);
 }
});
test('issuer comma and subject conjunction remain full exact identity',()=>{
 for(const [text,expected,notEquivalent] of [
  ['Certificate in Inspection, Independent Academy and analyzed data','certificate in inspection, independent academy','certificate in inspection'],
  ['Bachelor of Arts and Science and analyzed data','bachelor of arts and science','bachelor of arts'],
  ['Bachelor of Arts & Science and analyzed data','bachelor of arts & science','bachelor of arts'],
  ['Certificate in Inspection, Independent Academy','certificate in inspection, independent academy','certificate in inspection'],
  ['Certificate in Inspection\nIndependent Academy','certificate in inspection independent academy','certificate in inspection']]){
  const keys=credentialAwardIdentities(text);assert.ok(keys.includes(expected));assert.ok(!keys.includes(notEquivalent));
 }
});
test('distinct issuer and ordinary source remain when generic conflicting duplicate held',()=>{
 const p={displayName:'Example',evidence:[pending,ordinary,row('mixed',award+' and '+work),row('qualified',award+', Independent Academy and '+work)]};
 assert.deepEqual(documentEvidence(p,spelling(p)).approved.map(x=>x.id),['work','qualified']);
});
