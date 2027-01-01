import test from 'node:test';import assert from 'node:assert/strict';
import {generate,evaluate,documentEvidence} from '../public/engine.mjs';
import {credentialAwardIdentities,spelling,approvedProse} from '../public/Candidate_Prose.mjs';
import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
const award='Certificate in Inspection',work='Analyzed inspection data';
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[statement],...extra});
const pending=row('p',award,{credential:{kind:'certificate',status:'pending',source_ref:'fixture'}});
const earned=row('aid','First Aid certificate',{credential:{kind:'certificate',status:'earned',source_ref:'fixture'}});
const ordinary=row('work',work,{category:'achievement',terms:['data analysis']});
const job={title:'Inspector',requirements:[{id:'r',term:award,kind:'mandatory',evidenceIds:['p','mixed']},{id:'w',term:'data analysis',kind:'preferred',evidenceIds:['work']}]};
const outputs=d=>[d,approvedProse(d),new TextDecoder().decode(docx(d,'ats')),new TextDecoder().decode(docx(d,'visual')),...renderEditions(d).map(x=>x.html)];
test('issuer line remains part of qualified award even with independent work line',()=>{
 const qualified=award+'\nIndependent Academy\n'+work;
 assert.ok(!credentialAwardIdentities(qualified).includes(award.toLowerCase()));
 const p={displayName:'Example',evidence:[pending,ordinary,row('qualified',qualified)]};
 assert.ok(documentEvidence(p,spelling(p)).approved.some(x=>x.id==='qualified'));
});
test('semicolon explicit work boundary cannot reintroduce unresolved exact award or credit',()=>{
 const p={displayName:'Example',evidence:[pending,earned,ordinary,row('mixed',award+'; analyzed inspection data')]};
 const d=generate(job,p);assert.deepEqual(outputs(d).map(x=>x.includes(award)),[false,false,false,false,false,false]);assert.ok(outputs(d).every(x=>x.includes('First Aid certificate')&&x.includes(work)));
 assert.equal(evaluate(job,p,d).matrix[0].credit,0);
});
test('distinct ordinary evidence and issuer-only metadata remain',()=>{
 assert.ok(!credentialAwardIdentities(award+'\nIndependent Academy').includes(award.toLowerCase()));
 const p={displayName:'Example',evidence:[pending,earned,ordinary,row('qualified',award+'\nIndependent Academy')]};
 const approved=documentEvidence(p,spelling(p)).approved.map(x=>x.id);
 assert.deepEqual(approved,['aid','work','qualified']);
});
