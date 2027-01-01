// Astra source worker, exact served model unavailable. No real applicant or submission.
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {validateGallery,filesFor} from './Build.mjs';
import {generate,evaluate} from '../../public/engine.mjs';
const root=new URL('./',import.meta.url);
const load=()=>JSON.parse(fs.readFileSync(new URL('Samples.json',root),'utf8'));
test('three fictional profiles and exact evidence',()=>{const d=load();assert.equal(validateGallery(d),true);for(const s of d.samples){const t=generate(s.job,s.profile);assert.match(t,/^Fictional Applicant [ABC]\nApplying for /);assert.ok(s.profile.evidence.every(x=>t.includes(x.statement)));assert.equal(evaluate(s.job,s.profile,t).gateStatus,'CONDITIONAL');assert.equal(evaluate(s.job,s.profile,t).score,null);}});
test('generated HTML exact and passive',()=>{const files=filesFor(load());assert.equal(Object.keys(files).length,7);for(const [p,t] of Object.entries(files)){assert.equal(fs.readFileSync(new URL(p,root),'utf8'),t);assert.doesNotMatch(t,/<script\b|<(?:iframe|object|embed|form|video|audio)\b|\b(?:src|href)="https?:\/\//i);assert.match(t,/Content-Security-Policy/);}});
test('gallery offers six local links and optional video label',()=>{const d=load(),index=filesFor(d)['index.html'];const hrefs=[...index.matchAll(/href="([^"]+)"/g)].map(x=>x[1]);assert.equal(hrefs.length,6);assert.equal(new Set(hrefs).size,6);assert.ok(hrefs.every(p=>Object.hasOwn(filesFor(d),p)));assert.equal((index.match(/Optional portfolio or video:/g)||[]).length,3);});
test('no active link or applicant contact',()=>{for(const mutate of [d=>d.samples[0].portfolioVideo='https://example.invalid',d=>d.samples[0].profile.contact='contact@example.invalid',d=>d.samples[0].profile.displayName='Other identity']){const d=load();mutate(d);assert.throws(()=>validateGallery(d));}});
test('no false eligibility or evidence claim',()=>{for(const mutate of [d=>d.samples[0].job.gates[0].status='pass',d=>d.samples[0].profile.evidence[0].publicSafe=false,d=>d.samples[0].profile.evidence[0].status='unverified',d=>d.samples[0].job.requirements[0].evidenceIds=['unknown']]){const d=load();mutate(d);assert.throws(()=>validateGallery(d));}});
test('duplicate and unsupported identity held',()=>{for(const mutate of [d=>d.samples[1].id=d.samples[0].id,d=>d.samples[1].label=d.samples[0].label,d=>d.sourceParent='foreign',d=>d.fictional=false,d=>d.samples[0].design.paper='Letter']){const d=load();mutate(d);assert.throws(()=>validateGallery(d));}});
test('no hidden controls or authored dash prose',()=>{for(const s of load().samples){const t=generate(s.job,s.profile);assert.doesNotMatch(t,/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b-\u200f\u2011\u2013\u2014-]/u);}});
test('visual and ATS keep same textual evidence and distinct styles',()=>{const d=load(),f=filesFor(d);for(const s of d.samples){const v=f[s.id+'_Visual.html'],a=f[s.id+'_ATS.html'];assert.notEqual(v,a);assert.match(v,/channel-recruiter/);assert.match(a,/channel-ats/);for(const x of s.profile.evidence){assert.ok(v.includes(x.statement)&&a.includes(x.statement));}}});
