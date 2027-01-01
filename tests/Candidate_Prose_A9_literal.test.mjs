import test from 'node:test';import assert from 'node:assert/strict';
import {generate,evaluate} from '../public/engine.mjs';
import {approvedProse} from '../public/Candidate_Prose.mjs';
import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
const award='Certificate in Inspection',base={statement:award,category:'credential',status:'verified',publicSafe:true,terms:[award]};
const aid={...base,id:'aid',statement:'First Aid certificate',terms:['First Aid certificate'],credential:{kind:'certificate',status:'earned',source_ref:'fixture'}};
const work={id:'work',statement:'Analyzed inspection data',category:'achievement',status:'verified',publicSafe:true,terms:['data analysis']};
const p={displayName:'Example',evidence:[{...base,id:'pending',credential:{kind:'certificate',status:'pending',source_ref:'fixture'}},aid,work]};
const j={title:'Inspector',requirements:[{id:'r',term:award,kind:'mandatory',evidenceIds:['pending','mixed']}]};
const outputs=d=>[d,approvedProse(d),new TextDecoder().decode(docx(d,'ats')),new TextDecoder().decode(docx(d,'visual')),...renderEditions(d).map(x=>x.html)];
for(const statement of [award+' and analyzed inspection data',award+'\nAnalyzed inspection data']){
 test('mixed legacy clause cannot output pending award: '+JSON.stringify(statement),()=>{
  const profile={...p,evidence:[...p.evidence,{...base,id:'mixed',statement}]};
  const d=generate(j,profile);assert.deepEqual(outputs(d).map(x=>x.includes(award)),[false,false,false,false,false,false]);assert.equal(evaluate(j,profile,d).matrix[0].credit,0);
 });
}
test('distinct valid award and work remain',()=>assert.ok(outputs(generate({...j,requirements:[{id:'r',term:'data analysis',kind:'mandatory',evidenceIds:['work','aid']}]},p)).every(x=>x.includes('First Aid certificate')&&x.includes('Analyzed inspection data'))));
