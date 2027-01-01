// Astra original source archive checks. Exact served model unavailable.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const folder=new URL('../examples/Successful_Resumes/',import.meta.url);
const read=name=>readFileSync(new URL(name,folder),'utf8');
const catalog=JSON.parse(read('Catalog.json'));
const exactSources=new Map([
 ['SR-001','https://medium.com/cs-dojo/heres-the-resume-i-used-to-get-a-job-at-google-as-a-software-engineer-26516526f29a'],
 ['SR-002','https://sarthakdalal28.github.io/posts/2025-11-01-resume-tips'],
 ['SR-003','https://medium.com/@azaleaphangsoa/crafting-your-first-product-resume-e332cfe2fdcd'],
 ['SR-004','https://www.linkedin.com/posts/amymil_resumetips-resumes-resumewriting-activity-7086794921147273216-X9OY'],
 ['SR-005','https://www.youtube.com/watch?v=3iGPt52OpwQ']
]);
test('five real creator cases and two separate intake records',()=>{
 assert.equal(catalog.schema,1);assert.equal(catalog.cases.length,5);assert.equal(catalog.intake.length,2);
 const all=[...catalog.cases,...catalog.intake];assert.equal(new Set(all.map(x=>x.id)).size,all.length);
 assert.equal(new Set(all.map(x=>x.source_url)).size,all.length);
 for(const x of catalog.cases)assert.equal(x.source_url,exactSources.get(x.id));
 for(const x of catalog.intake)assert.ok(['coaching_testimonial','source_intake'].includes(x.coverage));
});
test('outcome and review coverage remain distinct',()=>{
 const admitted=new Set(['hire_reported','offer_reported','role_landed_reported','interview_reported','assessment_reported']);
 for(const x of catalog.cases){
  assert.equal(x.independent_employer_confirmation,false);assert.ok(x.outcomes.length>0);
  assert.ok(x.outcomes.every(y=>admitted.has(y.stage)));
  assert.ok(x.outcomes.some(y=>['hire_reported','offer_reported','role_landed_reported'].includes(y.stage)));
  assert.ok(x.tags.length>0&&x.lessons.length>0);
  assert.ok(['creator_page_document_reference','creator_index_metadata'].includes(x.coverage));
  if(x.date_precision==='day')assert.match(x.published_date,/^\d{4}-\d{2}-\d{2}$/);
  else{assert.equal(x.date_precision,'relative_only');assert.equal(x.published_date,null);}
 }
 const byId=id=>catalog.cases.find(x=>x.id===id);
 assert.equal(byId('SR-005').coverage,'creator_index_metadata');assert.equal(byId('SR-005').outcomes[0].employer,null);
 assert.deepEqual(byId('SR-002').outcomes.map(x=>x.stage),['hire_reported','interview_reported','assessment_reported']);
 assert.deepEqual(byId('SR-004').outcomes.map(x=>x.employer),['Amazon']);
 assert.deepEqual(byId('SR-003').outcomes.map(x=>x.stage),['offer_reported','role_landed_reported']);
});
test('public archive contains only source links and original research notes',()=>{
 assert.deepEqual(readdirSync(folder).sort(),['Catalog.json','LLM_Wiki.md','Mind_Map.md','Qwen4_35B.md','README.md']);
 for(const name of readdirSync(folder)){
  const body=read(name);
  assert.doesNotMatch(body,/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  assert.doesNotMatch(body,/\b\d{3}[ -]\d{3}[ -]\d{4}\b/);
 }
 const index=read('README.md');for(const row of catalog.cases)assert.ok(index.includes(row.id)&&index.includes(row.source_url));
 assert.match(read('Qwen4_35B.md'),/exact public revision|reviewed Resume Lab commit/);
});
