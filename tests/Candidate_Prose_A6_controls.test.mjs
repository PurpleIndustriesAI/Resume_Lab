// A6 fictional structured evidence controls. Astra source worker, exact model unavailable.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {candidateProse,approvedProse,credentialQualification,credentialClaimKinds} from '../public/Candidate_Prose.mjs';
import {generate,evaluate} from '../public/engine.mjs';import {promote,mapTerms} from '../public/intake.mjs';
import {docx} from '../public/export.mjs';import {renderEditions} from '../public/design-studio.mjs';
const record=(kind,status,source_ref='fictional source reference')=>({kind,status,source_ref});
const row=(id,statement,extra={})=>({id,statement,category:'credential',status:'verified',publicSafe:true,terms:[],...extra});
const job={title:'Fictional role',requirements:[]};
const outputs=d=>[d,approvedProse(d),new TextDecoder().decode(docx(d,'ats')),new TextDecoder().decode(docx(d,'visual')),...renderEditions(d).map(x=>x.html)];
test('normalized lifecycle states and inline pending award hold',()=>{
 for(const [n,status] of [['Certification pending','pending'],['I did not pass the certification exam','failed'],['Certificate has not been issued','not_issued']]){assert.deepEqual(credentialQualification(n),{kind:'certificate',status});assert.equal(candidateProse('Certificate in Inspection\n'+n+'\nCoursework in finance'),'Coursework in finance');}
 assert.equal(candidateProse('Certificate in Inspection (pending)'),'');assert.equal(candidateProse('Coursework in finance (no degree)'),'Coursework in finance');
});
test('actual intake retains explicit earned source and private unresolved state',()=>{
 const review={confirmed:true,publicSafe:true,source:'fixture source',status:'supported',statement:'Certificate in Inspection',category:'credential',id:'a',terms:['inspection']};
 const unknown=promote({},review);assert.deepEqual(unknown.credential,record('certificate','unknown','fixture source'));assert.equal(unknown.publicSafe,false);
 const earned=promote({},{...review,credentialStatus:'earned'});assert.equal(earned.publicSafe,true);assert.equal(earned.credential.status,'earned');
 const note=promote({},{...review,id:'n',statement:'Private source status',credentialStatus:'failed',qualificationTarget:earned});assert.equal(note.publicSafe,false);assert.equal(note.qualifiesEvidenceId,'a');assert.equal(note.qualification.status,'failed');
});
test('structured status and arbitrary private linked note protect all six actual outputs',()=>{
 const evidence=[row('claim','Certificate in Inspection',{credential:record('certificate','earned')}),row('private','Private unrelated wording',{qualification:record('certificate','not_issued'),qualifiesEvidenceId:'claim',publicSafe:false}),row('aid','First Aid certificate',{credential:record('certificate','earned')}),row('degree','Bachelor of Arts',{credential:record('degree','pending')}),row('study','Coursework in finance'),row('work','Managed certification records and software license inventory.',{category:'work',terms:['records']}),row('ids','CompTIA Security+ SY0-701 CVE-2025-12345')];
 const p={displayName:'Example Applicant',contact:'Portfolio: example-site.test/cv',summary:'Certificate in Inspection\nBachelor of Arts\nOrdinary professional work.',evidence};
 const j={title:'Fictional role',requirements:[{id:'r',term:'records',kind:'mandatory',evidenceIds:['work']}]};const d=generate(j,p),all=outputs(d);assert.equal(all.length,6);
 for(const x of all){assert.doesNotMatch(x,/Certificate in Inspection|Bachelor of Arts|Private unrelated wording|fictional source reference/);assert.match(x,/First Aid certificate/);assert.match(x,/Coursework in finance/);assert.match(x,/Managed certification records/);assert.match(x,/SY0-701/);assert.match(x,/CVE-2025-12345/);assert.match(x,/example-site.test\/cv/);}
 const report=evaluate(j,p,d+'\nBachelor of Arts',{});assert.ok(report.reasons.includes('Credential evidence requires private review.'));assert.equal(report.readyForHumanApproval,false);
});
test('map and generated evidence reject unsupported structured awards and malformed relationships',()=>{
 const pending=row('a','Certificate in Inspection',{credential:record('certificate','pending'),terms:['inspection']});const j={title:'Fictional role',requirements:[{id:'r',term:'inspection',kind:'mandatory',evidenceIds:[]}]};assert.deepEqual(mapTerms(j,{evidence:[pending]}).requirements[0].evidenceIds,[]);
 for(const e of [row('x','Certificate in Inspection',{credential:record('degree','earned')}),row('x','Certificate in Inspection',{credential:record('certificate','earned','')}),row('x','Certificate in Inspection',{credential:record('certificate','earned'),source:'different private source'}),row('x','Private note',{qualification:record('certificate','failed')})])assert.throws(()=>generate(job,{displayName:'Example Applicant',evidence:[e]}));
 const degree=row('d','Bachelor of Arts');assert.throws(()=>generate(job,{displayName:'Example Applicant',evidence:[degree,row('n','Private note',{qualification:record('certificate','failed'),qualifiesEvidenceId:'d'})]}));
});
test('ordinary work and actual intake controls stay distinct from credentials',()=>{
 const line='Managed certification records and software license inventory.';assert.deepEqual(credentialClaimKinds(line),[]);assert.equal(candidateProse(line),line);assert.deepEqual(credentialClaimKinds('Associate Director'),[]);
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8'),ui=readFileSync(new URL('../public/intake-ui.mjs',import.meta.url),'utf8');assert.match(html,/id="claimCredentialStatus"/);assert.match(html,/id="claimQualificationTarget"/);assert.match(ui,/credentialStatus:\$\('claimCredentialStatus'\)\.value,qualificationTarget/);
});
