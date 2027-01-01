// Astra source worker, exact served model unavailable. All inputs fictional.
import test from 'node:test';
import assert from 'node:assert/strict';
import {formats,preferences,validatePostingFormat,postingPlan} from '../public/posting-format.mjs';
import {readFileSync} from 'node:fs';
const sample=(format='pdf',preference='required')=>({format,preference,evidence:'Fictional posting: specified document type.'});
test('posting format identifiers exact and unknown separately held',()=>{
 assert.deepEqual(formats,['pdf','doc','docx','html','link','form']);
 assert.deepEqual(preferences,['required','preferred','accepted']);
 assert.equal(postingPlan(undefined,true).capability,'unspecified');assert.equal(postingPlan(undefined,true).ready,false);
});
test('format requests are not capabilities or authority',()=>{
 for(const format of formats){
  const no=postingPlan(sample(format),false),yes=postingPlan(sample(format),true);
  assert.equal(no.ready,false);
  assert.equal(yes.ready,['pdf','docx','html'].includes(format));
  assert.equal(yes.route===null,['doc','link','form'].includes(format));
 }
 assert.equal(postingPlan(sample('pdf'),true).capability,'manual_conversion');
 assert.equal(postingPlan(sample('pdf'),true).route,'layout_for_pdf');
 assert.equal(postingPlan(sample('html'),true).capability,'layout_draft');
 assert.equal(postingPlan(sample('docx'),true).capability,'implemented');
 assert.equal(postingPlan(sample('doc'),true).capability,'external_conversion_required');
});
test('single file posting holds paired variants for HTML and PDF',()=>{
 for(const f of ['pdf','html']){
  assert.equal(postingPlan(sample(f),true,'both').ready,false);
  assert.equal(postingPlan(sample(f),true,'dark').ready,true);
 }
 assert.equal(postingPlan(sample('docx'),true,'both').ready,true);
});
test('strict malformed records, primitive fields and no hidden evidence',()=>{
 let called=false;const getter=Object.defineProperty({...sample()},'evidence',{get(){called=true;return 'fictional';},enumerable:true});
 for(const value of [null,[],{...sample(),format:'PDF'},{...sample(),format:' pdf'},{...sample(),format:'exe'},{...sample(),preference:true},{...sample(),evidence:' '},{...sample(),evidence:'x'.repeat(501)},{...sample(),evidence:'x\u202ey'}, {...sample(),evidence:'\ud800'},{...sample(),approved:true},getter,Object.assign(Object.create({}),sample())])assert.throws(()=>validatePostingFormat(value));
 assert.equal(called,false);
 assert.throws(()=>postingPlan(sample(),'true'));assert.throws(()=>postingPlan(sample(),true,'unknown'));
 const copy=validatePostingFormat(sample('docx','preferred'));assert.ok(Object.isFrozen(copy));
});
test('private note does not enter output plan or create arbitrary exporter',()=>{
 const evidence='Fictional source detail';const plan=postingPlan({format:'docx',preference:'accepted',evidence},true);
 assert.equal(plan.preference,'accepted');assert.ok(!JSON.stringify(plan).includes(evidence));
});
test('existing editor and local server wiring preserve current review gate',()=>{
 const app=readFileSync(new URL('../public/app.mjs',import.meta.url),'utf8');
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 const server=readFileSync(new URL('../scripts/serve.mjs',import.meta.url),'utf8');
 assert.match(app,/if\(formatPending\)throw Error/);assert.match(app,/if\(!plan.ready\)throw Error/);
 assert.match(app,/report\?\.readyForHumanApproval===true/);
 assert.match(app,/route==='approved_docx'\)\$\('exportDocx'\)\.click/);
 assert.match(app,/layout_for_pdf'\)\$\('exportStyled'\)\.click/);
 assert.match(app,/postingPreview'\)\.textContent/);
 assert.match(html,/id="postingExport" type="button" disabled/);
 assert.match(server,/'\/humanizer\.mjs':'humanizer\.mjs'/);
 assert.match(server,/'\/posting-format\.mjs':'posting-format\.mjs'/);
 assert.match(server,/server\.listen\(8787,'127\.0\.0\.1'/);
});

test('A2 raw top and nested duplicate format keys hold before parsing',async()=>{
 const {parsePostingJob}=await import('../public/posting-format.mjs');
 const pdf='{"format":"pdf","preference":"required","evidence":"fictional"}';
 const docx='{"format":"docx","preference":"required","evidence":"fictional"}';
 for(const raw of [
  '{"submissionFormat":'+pdf+',"submissionFormat":'+docx+'}',
  '{"submissionFormat":{"format":"pdf","format":"docx","preference":"required","evidence":"fictional"}}',
  '{"submissionFormat":{"format":"pdf","f\\u006frmat":"docx","preference":"required","evidence":"fictional"}}',
  '{"submissionFormat":'+pdf+',"submission\\u0046ormat":'+docx+'}',
  '{"title":"first","title":"first"}',
  '{"requirements":[{"id":"a","id":"b"}]}',
  '{"submissionFormat":{"format":"pdf","preference":"required","evidence":"fictional","evidence":"fictional"}}'
 ])assert.throws(()=>parsePostingJob(raw),/Duplicate key/);
 assert.deepEqual(parsePostingJob('{"submissionFormat":'+pdf+'}').submissionFormat,JSON.parse(pdf));
});
test('A2 raw parser preserves legitimate nested objects and strings',async()=>{
 const {parsePostingJob}=await import('../public/posting-format.mjs');
 const valid={title:'Quoted "format" literal and bracket { }',requirements:[{id:'a',term:'a',weight:1e-3},{id:'b',term:'b',weight:-2.5}],gates:[],submissionFormat:sample('html','accepted'),sections:{state:true,other:null,list:[false,{},[],0]}};
 const raw=JSON.stringify(valid,null,2);
 assert.deepEqual(parsePostingJob(raw),valid);
 assert.deepEqual(parsePostingJob('{"a":{"id":1},"b":{"id":2}}'),{a:{id:1},b:{id:2}});
 assert.deepEqual(parsePostingJob('{"e":"literal \\"format\\": value"}'),{e:'literal "format": value'});
 for(const invalid of ['[]','null','{"n":1e999}','{"x":1,}','{"x":[0,]}','{"x":01}','{"x":true} trailing','{"x":'+ '['.repeat(129)+'0'+']'.repeat(129)+'}'])assert.throws(()=>parsePostingJob(invalid));
});
test('A2 every browser posting normalization path uses strict raw parser',()=>{
 const app=readFileSync(new URL('../public/app.mjs',import.meta.url),'utf8');
 const intake=readFileSync(new URL('../public/intake-ui.mjs',import.meta.url),'utf8');
 assert.match(app,/id==='job'\?parsePostingJob\(value\):JSON.parse\(value\)/);
 assert.match(intake,/mapTerms\(parsePostingJob\(\$\('job'\)\.value\)/);
});
