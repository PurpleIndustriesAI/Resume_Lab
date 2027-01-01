// Astra independent fictional duplicate award custody control.
import test from 'node:test';import assert from 'node:assert/strict';
import {generate,evaluate} from '../public/engine.mjs';
import {approvedProse} from '../public/Candidate_Prose.mjs';
import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
const award='Certificate in Inspection',base={statement:award,category:'credential',status:'verified',publicSafe:true,terms:[award]};
const aid={...base,id:'aid',statement:'First Aid certificate',terms:['First Aid certificate'],credential:{kind:'certificate',status:'earned',source_ref:'fixture'}};
const p={displayName:'Example',evidence:[{...base,id:'pending',credential:{kind:'certificate',status:'pending',source_ref:'fixture'}},{...base,id:'legacy'},aid]};
const j={title:'Inspector',requirements:[{id:'r',term:award,kind:'mandatory',evidenceIds:['pending','legacy']}]};
const outputs=d=>[d,approvedProse(d),new TextDecoder().decode(docx(d,'ats')),new TextDecoder().decode(docx(d,'visual')),...renderEditions(d).map(x=>x.html)];
test('pending award duplicate cannot populate any output or eligibility credit',()=>{
 const d=generate(j,p);assert.deepEqual(outputs(d).map(x=>x.includes(award)),[false,false,false,false,false,false]);assert.equal(evaluate(j,p,d).matrix[0].credit,0);
});
test('independently earned credential retained',()=>assert.ok(outputs(generate(j,p)).every(x=>x.includes('First Aid certificate'))));
