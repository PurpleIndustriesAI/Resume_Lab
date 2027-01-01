// A2 fictional source controls. Astra source worker; exact model unavailable.
import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateProse,approvedProse} from '../public/Candidate_Prose.mjs';
import {generate} from '../public/engine.mjs';
import {docx} from '../public/export.mjs';
import {renderEditions} from '../public/design-studio.mjs';
test('separate supported coursework and credentials are kept',()=>{
 for(const [s,e] of [
  ['Coursework in finance (Did not graduate from Example College)','Coursework in finance'],
  ['First Aid certificate\nNo degree was earned','First Aid certificate'],
  ['High school diploma\nDid not graduate from Example College','High school diploma'],
  ['Master Electrician\nNo degree was earned','Master Electrician'],
  ['Campus Security | Example University (site)\nNo degree was earned','Campus Security | Example University']
 ])assert.equal(candidateProse(s).trim(),e);
});
test('unsupported certificate or private qualification holds whole award',()=>{
 for(const s of ['Certificate in Inspection\nDid not complete the program','Certificate in Inspection\nDid not receive the certificate',
  'Certificate in Inspection\nNo certificate was awarded','Bachelor of Arts\nPrivate note: Did not graduate from Example College',
  'Master of Science\nPrivate note:\nDegree not awarded by Example College','Bachelor-of-Arts\nDid not graduate from Example College','Bachelor of Arts\nThis degree was not completed','Bachelor of Arts\nI have no degree'])
  assert.equal(candidateProse(s,new Set(['Bachelor-of-Arts'])).trim(),'');
 assert.equal(candidateProse('B.S. in Finance\nDid not graduate from college\nImproved security'),'Improved security');
});
test('actual generation honors explicit incomplete certificate metadata across exports',()=>{
 const record=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[],...extra});
 const p={displayName:'Sample Applicant',contact:'sample@example.invalid',summary:'Supported work.',evidence:[
  record('a','Certificate in Inspection',{completed:false}),record('b','Certificate in Controls',{awarded:false}),
  record('c','First Aid certificate',{degreeAwarded:false}),record('d','High school diploma'),
  record('e','Coursework in accounting (no degree)'),record('f','High school diploma from Example School',{graduated:false}),
  record('g','Master of Science',{degreeStatus:'not conferred'})]};
 const draft=generate({title:'Example Role',requirements:[]},p);
 const outputs=[draft,approvedProse(draft),new TextDecoder().decode(docx(draft,'ats')),new TextDecoder().decode(docx(draft,'visual')),...renderEditions(draft).map(x=>x.html)];
 for(const value of outputs){assert.doesNotMatch(value,/Certificate in Inspection|Certificate in Controls|High school diploma from Example School|Master of Science|no degree/i);assert.match(value,/First Aid certificate/);assert.match(value,/High school diploma/);assert.match(value,/Coursework in accounting/);}
});
test('exact exam and CVE identifiers remain while clock and numeric ranges rephrase',()=>{
 for(const [s,e] of [['CVE-2025-12345','CVE-2025-12345'],['SY0-701','SY0-701'],['AZ-900','AZ-900'],['9 AM-5 PM','9 AM to 5 PM'],['2023–2025','2023 to 2025'],['Net change was $-500.','Net change was minus $500.']]){
  assert.equal(candidateProse(s,new Set(['CVE-2025-12345'])),e);assert.equal(approvedProse(e,new Set(['CVE-2025-12345'])),e);
 }
});
