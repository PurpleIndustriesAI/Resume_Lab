// Fictional realistic issuer formatting and exact award identity.
import test from 'node:test';import assert from 'node:assert/strict';
const base=new URL("../",import.meta.url).href.replace(/\/$/,"");
const {credentialAwardIdentities,credentialClaimKinds,spelling}=await import(base+'/public/Candidate_Prose.mjs');
const {documentEvidence}=await import(base+'/public/engine.mjs');
const award='Certificate in Inspection',work='Analyzed inspection data';
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[statement],...extra});
const pending=row('p',award,{credential:{kind:'certificate',status:'pending',source_ref:'fixture'}}),ordinary=row('work',work,{category:'achievement',terms:['data analysis']});
for(const issuer of ['National Certification Board','National Certification Board (NCB)','National Board of Certification'])test('distinct issuer retained: '+issuer,()=>{
 const q=award+'\n'+issuer+'\n'+work;
 const p={displayName:'Example',evidence:[pending,ordinary,row('qualified',q)]};
 assert.deepEqual(documentEvidence(p,spelling(p)).approved.map(x=>x.id),['work','qualified']);
 assert.ok(!credentialAwardIdentities(q).includes(award.toLowerCase()));
});
test('genuine award not confused with issuer',()=>assert.deepEqual(credentialClaimKinds('National Board Certification'),['certificate']));
