// A5 fictional compositional controls. Astra source worker; exact served model unavailable.
import test from 'node:test';import assert from 'node:assert/strict';
import {candidateProse,approvedProse} from '../public/Candidate_Prose.mjs';
import {generate} from '../public/engine.mjs';
import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[],...extra});
const job={title:'Fictional role',requirements:[]};
test('compositional degree grammar before and after with independent credentials',()=>{
 for(const n of ['I do not hold any college degree','I haven’t received my bachelor’s degree','I never obtained my undergraduate degree','I was not awarded a degree','I did not earn my university degree','I do not possess a master’s degree']){
  for(const rows of [['Bachelor of Arts',n,'First Aid certificate','Coursework in finance'],[n,'First Aid certificate','Bachelor of Arts','Coursework in finance']])assert.equal(candidateProse(rows.join('\n')),'First Aid certificate\nCoursework in finance');
 }
});
test('certificate license and occupational scope preserve distinct award types',()=>{
 for(const n of ['I am not certified','I have not been certified','I was not awarded a certificate','I do not hold any professional certificate'])assert.equal(candidateProse(['Certificate in Inspection',n,'Bachelor of Arts','Master Electrician'].join('\n')),'Bachelor of Arts\nMaster Electrician');
 assert.equal(candidateProse('Professional engineer license\nI am not licensed\nFirst Aid certificate'),'First Aid certificate');
 assert.equal(candidateProse('High school diploma\nI did not obtain my college diploma'),'High school diploma');
});
test('explicit qualification identity keeps independently earned certificate across six outputs',()=>{
 const evidence=[row('claim','Certificate in Inspection'),row('aid','First Aid certificate'),row('note','I have not been certified',{publicSafe:false,qualifiesEvidenceId:'claim'}),row('study','Coursework in finance'),row('degree','Bachelor of Arts'),row('deg-note','I do not have a degree',{publicSafe:false,qualifiesEvidenceId:'degree'}),row('id','CompTIA Security+ SY0-701 CVE-2025-12345')];
 const result=generate(job,{displayName:'Example Applicant',contact:'Portfolio: example-site.test/cv',evidence});
 const outputs=[result,approvedProse(result),new TextDecoder().decode(docx(result,'ats')),new TextDecoder().decode(docx(result,'visual')),...renderEditions(result).map(x=>x.html)];assert.equal(outputs.length,6);
 for(const out of outputs){assert.doesNotMatch(out,/Certificate in Inspection|Bachelor of Arts|not been certified|do not have/);assert.match(out,/First Aid certificate/);assert.match(out,/Coursework in finance/);assert.match(out,/SY0-701/);assert.match(out,/CVE-2025-12345/);assert.match(out,/example-site.test\/cv/);}
});
test('inline qualification and normal work',()=>{
 assert.equal(candidateProse('Coursework in finance (I did not receive my college degree)'),'Coursework in finance');
 assert.equal(candidateProse('Bachelor of Arts (I do not have a degree)'),'');
 assert.equal(candidateProse('Reduced incomplete records by 17%.\nMaster Electrician\nPortfolio: example-site.test/cv SY0-701 CVE-2025-12345'),'Reduced incomplete records by 17%.\nMaster Electrician\nPortfolio: example-site.test/cv SY0-701 CVE-2025-12345');
});
