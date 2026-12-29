// Astra source review, exact model build unavailable. All data fictional.
import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluate,generate} from '../public/engine.mjs';

const profile={
  evidence:[
    {id:'e1',statement:'Fictional calibration exercise',status:'verified',publicSafe:true,terms:['calibration']},
    {id:'e2',statement:'Fictional documented observations',status:'verified',publicSafe:true,terms:['documented']},
    {id:'e3',statement:'Fictional calibration safety demonstration',status:'verified',publicSafe:true,terms:['calibration','calibration safety']}
  ],blockedTerms:[]
};
const good={id:'r1',term:'calibration',kind:'mandatory',evidenceIds:['e1']};
const missing={id:'r2',term:'sensor',kind:'mandatory',evidenceIds:[]};
const preferred={id:'r3',term:'documented',kind:'preferred',evidenceIds:['e2']};
const resume='PROFESSIONAL SUMMARY\nFictional calibration exercise.\nEXPERIENCE AND SELECTED PROJECTS\nFictional calibration exercise with documented observations and calibration safety.\nEDUCATION AND CREDENTIALS\nFictional training summary.\n';
const review={extractionChecked:true,relevance:20,achievements:20,credentials:10,confidentialityReviewed:true,notes:'Fictional evaluator review'};
const job=requirements=>({requirements,gates:[{name:'Fictional gate',status:'pass',reason:'fixture'}]});
const run=requirements=>evaluate(job(requirements),profile,resume,review);
const points=(result,kind='Mandatory')=>result.rows.find(x=>x.name===kind+' skill coverage').points;
const base=[good,missing,preferred];
const repeated=[...base,...Array.from({length:3},(_,i)=>({...good,id:'duplicate'+i}))];
test('exact score inflation red is corrected without hiding rows',()=>{
 const a=run(base),b=run(repeated);
 assert.equal(a.score,87.5);assert.equal(b.score,a.score);assert.equal(points(b),12.5);assert.equal(b.matrix.length,6);
 assert.equal(b.requirementReview.duplicateCount,3);assert.equal(b.requirementReview.scoredRequirementCount,3);
 assert.equal(b.matrix.filter(r=>r.duplicateOf==='r1').length,3);
 assert.equal(b.readyForHumanApproval,false);
});
test('same score for reversed duplicate input',()=>{
 const b=run([...repeated].reverse());assert.equal(b.score,87.5);assert.equal(points(b),12.5);assert.equal(b.requirementReview.duplicateCount,3);
});
test('exact NFKC case and whitespace variants share scoring identity',()=>{
 const a=run([...base,{...good,id:'r4',term:'  ＣＡＬＩＢＲＡＴＩＯＮ  '}]);
 assert.equal(a.score,87.5);assert.equal(a.requirementReview.duplicateCount,1);
});
test('equal evidence sets preserve original links and count once',()=>{
 const a={...good,evidenceIds:['e1','e3']},b={...good,id:'r4',evidenceIds:['e3','e1','e1']};
 const x=run([a,missing,preferred]),y=run([a,missing,preferred,b]);
 assert.equal(x.score,y.score);assert.equal(y.requirementReview.duplicateCount,1);
 assert.equal(y.matrix[3].evidenceIds.length,3);
});
test('conflicting links hold score and mark both original rows',()=>{
 const x=run([...base,{...good,id:'r4',evidenceIds:['e3']}]);
 assert.equal(x.score,null);assert.equal(points(x),null);assert.equal(x.readyForHumanApproval,false);
 assert.equal(x.requirementReview.conflictGroupCount,1);assert.equal(x.matrix.filter(r=>r.requirementConflict===true).length,2);
 assert.ok(x.reasons.some(x=>x.includes('conflicting priority or evidence links')));
});
test('conflicting priority holds both affected score components',()=>{
 const x=run([...base,{...good,id:'r4',kind:'preferred'}]);
 assert.equal(x.score,null);assert.equal(points(x),null);assert.equal(points(x,'Preferred'),null);
 assert.equal(x.readyForHumanApproval,false);assert.equal(x.requirementReview.conflictGroupCount,1);
});
test('conflict ordering and mixed exact repetitions do not resolve conflict',()=>{
 const rows=[...repeated,{...good,id:'r7',evidenceIds:['e3']}];
 for(const r of [rows,[...rows].reverse()]){
  const x=run(r);assert.equal(x.score,null);assert.equal(x.requirementReview.conflictGroupCount,1);
  assert.equal(x.matrix.filter(r=>r.requirementConflict===true).length,5);
 }
});
test('distinct contextual wording remains separate',()=>{
 const x=run([...base,{id:'r4',term:'calibration safety',kind:'mandatory',evidenceIds:['e3']}]);
 assert.equal(x.matrix.length,4);assert.equal(x.requirementReview,undefined);assert.ok(points(x)>12.5);
});
test('punctuation and merely similar terms are not merged',()=>{
 const x=run([...base,{...good,id:'r4',term:'calibration+'}]);
 assert.equal(x.matrix.length,4);assert.equal(x.requirementReview,undefined);
});
test('repeated missing evidence does not depress the score',()=>{
 const x=run([...base,{...missing,id:'r4'}]);
 assert.equal(x.score,87.5);assert.equal(x.requirementReview.duplicateCount,1);assert.equal(x.readyForHumanApproval,false);
});
test('generation and input evidence are not silently modified',()=>{
 const before=JSON.stringify(repeated),evidence=JSON.stringify(profile);
 assert.equal(generate(job(repeated),profile),generate(job(base),profile));
 run(repeated);assert.equal(JSON.stringify(repeated),before);assert.equal(JSON.stringify(profile),evidence);
});
test('unique requirement results preserve ordinary shape and approval gate',()=>{
 const a=run([good,preferred]),b=run([good,preferred,{...good,id:'r4'}]);
 assert.equal(a.requirementReview,undefined);assert.equal(a.score,b.score);assert.equal(a.readyForHumanApproval,b.readyForHumanApproval);
});
