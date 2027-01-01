// A7 fictional exact award identity coverage. Astra source worker.
import test from 'node:test';import assert from 'node:assert/strict';
import {generate,evaluate} from '../public/engine.mjs';
import {credentialRecord} from '../public/Candidate_Prose.mjs';
import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
import {approvedProse} from '../public/Candidate_Prose.mjs';
const job={title:'Fictional role',requirements:[]};
const row=(id,statement,kind,status='earned')=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[],credential:{kind,status,source_ref:'fixture'}});
const profile={displayName:'Example',evidence:[row('ba','Bachelor of Arts','degree'),row('aid','First Aid certificate','certificate')]};
const outputs=d=>[d,approvedProse(d),new TextDecoder().decode(docx(d,'ats')),new TextDecoder().decode(docx(d,'visual')),...renderEditions(d).map(x=>x.html)];
test('new issuer or second award cannot be inferred by text containment',()=>{
 for(const summary of ['Bachelor of Arts and Master of Science','Bachelor of Arts; Master of Science','Bachelor of Arts from Fictional Academy','Managed records; Master of Science','First Aid certificate, Certificate in Inspection']){
  const d=generate(job,{...profile,summary});
  for(const x of outputs(d)){assert.match(x,/Bachelor of Arts/);assert.match(x,/First Aid certificate/);assert.doesNotMatch(x,/Master of Science|Fictional Academy|Certificate in Inspection/);}
  assert.ok(evaluate(job,profile,d+'\n'+summary).reasons.includes('Credential evidence requires private review.'));
 }
});
test('two exact independent earned records and ordinary source remain',()=>{
 const p={...profile,summary:'Bachelor of Arts, Master of Science\nManaged certification records.',evidence:[...profile.evidence,row('ms','Master of Science','degree')]};
 const d=generate(job,p);assert.match(d,/Bachelor of Arts, Master of Science/);assert.match(d,/Managed certification records/);
 assert.ok(!evaluate(job,p,d).reasons.includes('Credential evidence requires private review.'));
});
test('one structured record cannot assert two separate awards',()=>{
 assert.throws(()=>credentialRecord({kind:'degree',status:'earned',source_ref:'fixture'},'Bachelor of Arts and Master of Science'));
 assert.deepEqual(credentialRecord({kind:'degree',status:'earned',source_ref:'fixture'},'Bachelor of Arts, Example University'),{kind:'degree',status:'earned',source_ref:'fixture'});
});
