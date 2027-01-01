// Astra source composition. Fictional DOM and local Blob fixture; no browser or account.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
class Element {
 constructor(id=''){this.id=id;this.value='';this.type='text';this.checked=false;this.disabled=false;this.textContent='';this.dataset={};this.listeners={};this.children=[];}
 get valueAsNumber(){return Number(this.value);}
 addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
 dispatchEvent(e){for(const fn of this.listeners[e.type]||[])fn(e);return true;}
 append(...items){this.children.push(...items);}
 replaceChildren(){this.children=[];}
 querySelector(){return null;}
 querySelectorAll(){return [];}
 click(){if(this.disabled)return;this.onclick?.();this.dispatchEvent(new Event('click'));}
}
test('actual combined app handlers preserve posting selection and evidence custody',async()=>{
 const entries=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(entries).size,entries.length);
 const elements=new Map(entries.map(x=>[x,new Element(x)]));const $=id=>{assert.ok(elements.has(id),id);return elements.get(id);};
 for(const id of ['extractionChecked','confidentialityReviewed','claimConsent','humanizeEnabled'])$(id).type='checkbox';
 for(const [id,val] of Object.entries({designEdition:'light',designChannel:'ats',designMotif:'default',designFont:'default',designPalette:'violet',designLanguage:'en-US',designPaper:'A4',sourceType:'manual',postingPreference:'',humanizeLocale:'en-US'}))$(id).value=val;
 const downloads=[],blobs=new Map();let seq=0;
 globalThis.document={getElementById:$,createElement(tag){const e=new Element(tag);if(tag==='a')e.onclick=()=>downloads.push({name:e.download,blob:blobs.get(e.href)});return e;}};
 globalThis.window={addEventListener(){}};
 globalThis.confirm=()=>true;
 const oldCreate=URL.createObjectURL,oldRevoke=URL.revokeObjectURL;
 URL.createObjectURL=blob=>{const id='fixture:'+ ++seq;blobs.set(id,blob);return id;};URL.revokeObjectURL=()=>{};
 try {
  await import('../public/app.mjs');await import('../public/intake-ui.mjs');
  const input=(id,value)=>{$(id).value=value;$(id).dispatchEvent(new Event('input'));};
  $('sample').click();$('generate').click();assert.equal($('postingPreview').textContent,$('resume').value);
  input('postingFormatChoice','docx');input('postingPreference','required');input('postingEvidence','Fictional posting only.');$('savePostingFormat').click();
  const job=JSON.parse($('job').value);job.gates=[{name:'Fictional eligibility',status:'pass',reason:'Fictional reviewed'}];input('job',JSON.stringify(job));$('generate').click();
  const review=()=>{for(const [id,v] of Object.entries({relevance:'20',achievements:'18',credentials:'10',notes:'Fictional review'}))input(id,v);for(const id of ['extractionChecked','confidentialityReviewed']){$(id).checked=true;$(id).dispatchEvent(new Event('input'));}$('evaluate').click();assert.equal($('postingExport').disabled,false,$('status').textContent);};
  review();$('postingExport').click();assert.equal(downloads[0].name,'resume-reviewed.docx');assert.doesNotMatch(await downloads[0].blob.text(),/Fictional posting only/);
  // The actual intake action adds an unresolved award privately and invalidates review.
  $('sourceText').value='Certificate in Inspection';$('propose').click();$('proposalSelect').value='0';$('proposalSelect').onchange();$('claimSource').value='Fictional private source';$('claimCategory').value='credential';$('claimTerms').value='Certificate in Inspection';$('claimCredentialStatus').value='pending';$('claimConsent').checked=true;$('approveClaim').click();
  const profile=JSON.parse($('profile').value);const pending=profile.evidence.at(-1);assert.equal(pending.credential.status,'pending');assert.equal(pending.publicSafe,false);assert.equal($('postingExport').disabled,true);
  assert.equal(JSON.parse($('job').value).submissionFormat.format,'docx');
  // Strict posting parser guards map and preserves the original ambiguous record.
  const valid=$('job').value;const malformed=valid.slice(0,-1)+',"submissionFormat":{"format":"pdf","preference":"required","evidence":"Fictional duplicate"}}';input('job',malformed);$('map').click();assert.equal($('job').value,malformed);assert.match($('intakeStatus').textContent,/Duplicate key/);assert.ok($('postingExport').disabled);
  input('job',valid);$('map').click();assert.equal(JSON.parse($('job').value).submissionFormat.format,'docx');
  $('generate').click();assert.doesNotMatch($('resume').value,/Certificate in Inspection|Fictional private source/);review();$('postingExport').click();assert.doesNotMatch(await downloads[1].blob.text(),/Certificate in Inspection|Fictional private source|Fictional posting only/);
  // Wording review triggers the same invalidation; a different posting format must be saved and reviewed.
  input('resume',$('resume').value+'\nCertificate in Inspection (pending)');$('reviewWording').click();assert.doesNotMatch($('resume').value,/Certificate in Inspection/);assert.ok($('postingExport').disabled);
  input('postingFormatChoice','html');input('postingPreference','accepted');input('postingEvidence','Fictional HTML posting.');$('savePostingFormat').click();review();$('postingExport').click();assert.equal(downloads[2].name,'reviewed-layout-light.html');assert.doesNotMatch(await downloads[2].blob.text(),/Certificate in Inspection|Fictional private source|Fictional HTML posting/);
  $('clear').click();assert.equal($('claimCredentialStatus').value,'unknown');assert.equal($('claimQualificationTarget').value,'');assert.equal($('postingEvidence').value,'');assert.ok($('postingExport').disabled);
 } finally {URL.createObjectURL=oldCreate;URL.revokeObjectURL=oldRevoke;delete globalThis.document;delete globalThis.window;delete globalThis.confirm;}
});
test('local server allowlist includes both exact source modules',()=>{
 const src=readFileSync(new URL('../scripts/serve.mjs',import.meta.url),'utf8');
 assert.match(src,/'\/Candidate_Prose\.mjs':'Candidate_Prose\.mjs'/);
 assert.match(src,/'\/posting-format\.mjs':'posting-format\.mjs'/);
});
