// Fictional issuer metadata containing the word Certification.
import test from 'node:test';import assert from 'node:assert/strict';
const base=new URL("../",import.meta.url).href.replace(/\/$/,"");
const {credentialAwardIdentities,spelling}=await import(base+'/public/Candidate_Prose.mjs');
const {documentEvidence}=await import(base+'/public/engine.mjs');
const award='Certificate in Inspection',work='Analyzed inspection data';
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[statement],...extra});
const pending=row('p',award,{credential:{kind:'certificate',status:'pending',source_ref:'fixture'}}),ordinary=row('work',work,{category:'achievement',terms:['data analysis']});
test('issuer word does not create unqualified award alias',()=>{
 const keys=credentialAwardIdentities(award+'\nNational Certification Board\n'+work);
 assert.ok(keys.includes('certificate in inspection national certification board'));
 assert.ok(!keys.includes('certificate in inspection'));
});
for(const issuer of ['Independent Academy','National Certification Board'])test('distinct issuer retained: '+issuer,()=>{
 const p={displayName:'Example',evidence:[pending,ordinary,row('qualified',award+'\n'+issuer+'\n'+work)]};
 assert.deepEqual(documentEvidence(p,spelling(p)).approved.map(x=>x.id),['work','qualified']);
});
