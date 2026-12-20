import {test} from 'node:test';import assert from 'node:assert/strict';import {phrase,generate,evaluate,validate} from '../public/engine.mjs';
const p={displayName:'Example',summary:'A fictional laboratory engineer with documented cloud development and technical communication experience.',blockedTerms:['SECRET DEMO'],evidence:[{id:'e1',statement:'Developed AWS Lambda applications for a sample laboratory with verified test results.',status:'verified',publicSafe:true,category:'project',terms:['AWS Lambda']},{id:'e2',statement:'Prepared technical documentation for repeatable procedures.',status:'verified',publicSafe:true,category:'project',terms:['technical documentation']},{id:'e3',statement:'SECRET DEMO',status:'verified',publicSafe:false,category:'project',terms:['secret demo']}]};
const j={title:'Engineer',requirements:[{id:'r1',term:'AWS Lambda',kind:'mandatory',evidenceIds:['e1']},{id:'r2',term:'technical documentation',kind:'preferred',evidenceIds:['e2']}],gates:[{name:'Education',status:'pass',reason:'Reviewed sample evidence'}]};
const review={relevance:20,achievements:20,credentials:10,confidentialityReviewed:true,extractionChecked:true,notes:'Fictional test review'};
test('phrase matching is case insensitive with boundaries',()=>{assert(phrase('AWS LAMBDA and C++','AWS Lambda'));assert(phrase('C++ engineer','C++'));assert(!phrase('JavaScript','Java'));assert(!phrase('AWS Lambda','AWS LambdaX'));});
test('draft excludes private evidence',()=>{const x=generate(j,p);assert(x.includes('AWS Lambda'));assert(!x.includes('SECRET DEMO'));});
test('complete verified sample reaches 100',()=>{const r=evaluate(j,p,generate(j,p),review);assert.equal(r.score,100);assert.equal(r.readyForHumanApproval,true);});
test('blank reviews remain unscored',()=>{const r=evaluate(j,p,generate(j,p));assert.equal(r.score,null);assert(!r.readyForHumanApproval);});
test('failed gate overrides perfect score',()=>{const r=evaluate({...j,gates:[{name:'Degree',status:'fail',reason:'Not held'}]},p,generate(j,p),review);assert.equal(r.score,100);assert.equal(r.gateStatus,'NOT SATISFIED');assert(!r.readyForHumanApproval);});
test('denylist blocks export readiness',()=>{const r=evaluate(j,p,generate(j,p)+' SECRET DEMO',review);assert.equal(r.blockedTermsFound.length,1);assert(!r.readyForHumanApproval);});
test('keyword stuffing earns no evidence credit',()=>{const q={...j,requirements:[{id:'r1',term:'AWS Lambda',kind:'mandatory',evidenceIds:[]},j.requirements[1]]};const r=evaluate(q,p,generate(j,p),review);assert.equal(r.matrix[0].credit,0);assert(!r.readyForHumanApproval);});
test('unknown reference fails validation',()=>assert.throws(()=>validate({...j,requirements:[{...j.requirements[0],evidenceIds:['missing']}]},p)));
test('a posting without preferred skills is scored on its other parts',()=>{const only={...j,requirements:[j.requirements[0]]};const r=evaluate(only,p,generate(only,p),review);assert.equal(r.score,100);assert.equal(r.readyForHumanApproval,true);assert.equal(r.rows.find(x=>x.name==='Preferred skill coverage').applicable,false);});
test('scaling never lowers the release threshold',()=>{const only={...j,requirements:[j.requirements[0]]};const at=relevance=>evaluate(only,p,generate(only,p),{...review,relevance});assert.equal(at(11).score,90);assert.equal(at(11).readyForHumanApproval,true);assert.equal(at(10).score,88.9);assert.equal(at(10).readyForHumanApproval,false);});
test('an open rating keeps a posting without preferred skills unscored',()=>{const only={...j,requirements:[j.requirements[0]]};assert.equal(evaluate(only,p,generate(only,p),{...review,credentials:null}).score,null);});
test('a posting without mandatory skills stays unscored',()=>{const r=evaluate({...j,requirements:[j.requirements[1]]},p,generate(j,p),review);assert.equal(r.score,null);assert(!r.readyForHumanApproval);});
test('missing gate reason remains conditional',()=>{const r=evaluate({...j,gates:[{name:'Work authorization',status:'pass'}]},p,generate(j,p),review);assert.equal(r.gateStatus,'CONDITIONAL');});
test('generic evidence cannot satisfy a more specific term',()=>{const p2={...p,evidence:p.evidence.map(e=>e.id==='e1'?{...e,terms:['AWS'],statement:'Worked with AWS.'}:e)};const r=evaluate(j,p2,generate(j,p)+' AWS Lambda',review);assert.equal(r.matrix[0].credit,0);assert(!r.readyForHumanApproval);});
test('broken document structure blocks readiness',()=>{const r=evaluate(j,p,'AWS Lambda technical documentation',review);assert(!r.readyForHumanApproval);assert(r.reasons.includes('Required headings or minimum text structure missing.'));});
test('hidden control characters block final review',()=>{const r=evaluate(j,p,generate(j,p)+'\u200b',review);assert(!r.readyForHumanApproval);assert(r.reasons.some(x=>x.includes('Hidden')));});
test('denylist detects zero width obfuscation',()=>{const r=evaluate(j,p,generate(j,p)+' SECRET\u200b DEMO',review);assert.equal(r.blockedTermsFound.length,1);assert(!r.readyForHumanApproval);});
test('low score blocks reviewed export despite passed gates',()=>{const r=evaluate(j,p,generate(j,p),{...review,relevance:0});assert.equal(r.score,80);assert.equal(r.readyForHumanApproval,false);assert(r.reasons.some(x=>x.includes('threshold')));});
test('editorial placeholder blocks reviewed export',()=>{const r=evaluate(j,p,generate(j,p)+'\n[insert result]',review);assert(!r.readyForHumanApproval);assert(r.editorial.blocked);});

test('summary cannot add unsupported credentials to a generated draft',()=>{
  const text=generate(j,{...p,summary:'Licensed test pilot with twelve years of service.'});
  assert(!text.includes('Licensed test pilot')); assert(!text.includes('PROFESSIONAL SUMMARY'));
  assert(text.includes(p.evidence[0].statement));
});
test('summary must match a whole public supported or verified statement',()=>{
  const statement='Reviewed the demonstration log.';
  for(const [status,publicSafe,expected] of [['verified',true,true],['supported',true,true],['partial',true,false],['unverified',true,false],['verified',false,false]]){
    const profile={...p,summary:statement,evidence:[...p.evidence,{id:'summary1',statement,status,publicSafe,terms:[]}]};
    assert.equal(generate(j,profile).includes('PROFESSIONAL SUMMARY'),expected);
    assert(!generate(j,{...profile,summary:statement+' Also managed sixteen teams.'}).includes('PROFESSIONAL SUMMARY'));
  }
});
