// A4 fictional controls. Astra source worker; exact served model unavailable.
import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateProse,approvedProse} from '../public/Candidate_Prose.mjs';
import {generate} from '../public/engine.mjs';
import {docx} from '../public/export.mjs';
import {renderEditions} from '../public/design-studio.mjs';
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[],...extra});
const job={title:'Fictional role',requirements:[]};
test('generic before or after holds compatible award',()=>{
 for(const text of ['Did not receive the credential\nCertificate in Inspection','Certificate in Inspection\nDid not receive the credential']){assert.equal(candidateProse(text),'');assert.throws(()=>approvedProse(text),/Review candidate wording/);}
});
test('explicit generic forward target preserves distinct earned certificate in six outputs',()=>{
 const evidence=[row('note','Did not receive the credential',{publicSafe:false,qualifiesEvidenceId:'inspection'}),row('aid','First Aid certificate'),row('inspection','Certificate in Inspection'),row('study','Completed coursework in finance'),row('id','CompTIA Security+ SY0-701 CVE-2025-12345')];
 const draft=generate(job,{displayName:'Example Applicant',contact:'Portfolio: example-site.test/cv?q=demo-file',evidence});
 const outputs=[draft,approvedProse(draft),new TextDecoder().decode(docx(draft,'ats')),new TextDecoder().decode(docx(draft,'visual')),...renderEditions(draft).map(x=>x.html)];assert.equal(outputs.length,6);
 for(const out of outputs){assert.doesNotMatch(out,/Certificate in Inspection|Did not receive/);assert.match(out,/First Aid certificate/);assert.match(out,/Completed coursework in finance/);assert.match(out,/example-site\.test\/cv\?q=demo-file/);assert.match(out,/SY0-701/);assert.match(out,/CVE-2025-12345/);}
});
test('order independent unlinked typed note retains certificate and coursework',()=>{
 for(const records of [['No degree','First Aid certificate','Bachelor of Arts','Completed coursework in finance'],['Bachelor of Arts','Completed coursework in finance','No degree','First Aid certificate']]){
  const d=generate(job,{displayName:'Example Applicant',evidence:records.map((x,i)=>row(String(i),x))});assert.doesNotMatch(d,/Bachelor of Arts|No degree/);assert.match(d,/First Aid certificate/);assert.match(d,/Completed coursework in finance/);
 }
});
