import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateProse, spelling, approvedProse} from '../public/Candidate_Prose.mjs';
import {generate, evaluate} from '../public/engine.mjs';
import {auditText} from '../public/final-review.mjs';
import {docx} from '../public/export.mjs';
import {renderEditions} from '../public/design-studio.mjs';
import {dispatchExpedient} from '../integration/expedient-bridge.mjs';

function clean(source,expected,exact) {
  const result = candidateProse(source,exact);
  assert.equal(result,expected);
  assert.equal(candidateProse(result,exact),expected);
  assert.equal(approvedProse(result,exact),expected);
}

const record = (id,statement,category='credential') => ({
  id,statement,category,status:'verified',publicSafe:true,terms:['access-control']
});
const profile = {
  displayName:'Sample Reed-Gray', exactIdentifiers:['East-West'],
  contact:'staff-desk@example.invalid | https://example.invalid/a-b',
  summary:'Led multi-site security operations and managed incident response.',
  evidence:[
    record('role','Housing Security | East-West University (site)','work'),
    record('task','Prepared access-control procedures and led new-guard training.','work'),
    record('college','Example College | College coursework in accounting (no degree)'),
    record('award','Bachelor of Arts'),
    record('note','Did not graduate.'),
    {...record('excluded','Master of Science'),graduated:false},
    {...record('private','Private data'),publicSafe:false}
  ]
};
const job = {title:'Safety Lead',requirements:[
  {id:'skill',term:'access-control',kind:'mandatory',evidenceIds:['task','role']}
],gates:[{name:'Eligibility',status:'fail',reason:'Private review item'}]};

test('the generation bridge keeps confirmed study and work in the correct sections',()=>{
  const before=structuredClone(profile);
  const text=generate(job,profile);
  const result=dispatchExpedient({version:1,requestId:'test',operation:'generate',payload:{job,profile}});
  assert.equal(result.result,text);
  assert.deepEqual(profile,before);
  assert.match(text,/EXPERIENCE AND SELECTED PROJECTS\n• Housing Security \| East-West University\n/);
  assert.match(text,/EDUCATION AND CREDENTIALS\n• Example College \| Coursework in accounting$/);
  assert.doesNotMatch(text,/graduate|degree|site\)|bachelor|master|private/i);
  assert.ok(text.includes(profile.contact));
  const report=evaluate(job,profile,text);
  assert.equal(report.editorial.blocked,false);
  assert.deepEqual(report.withheldEvidenceIds,['award','note','excluded']);
  assert.equal(report.gateStatus,'NOT SATISFIED');
  assert.equal(report.readyForHumanApproval,false);
  assert.equal(report.matrix[0].exactMatch,false);
  assert.equal(report.matrix[0].separatorMatch,true);
  assert.equal(report.matrix[0].credit,1);
});

test('guarded facts and identifiers remain exact',()=>{
  const exact=spelling(profile);
  for (const sample of [profile.displayName,profile.contact,'AZ-900','+1-202-555-0100',
    'High school diploma','Prevented loss with no downtime.',
    'Investigated incomplete reports.', 'East-West University','Example \ue000v0\ue001'])
    clean(sample,sample,exact);
  clean('May 2022 - June 2024','May 2022 to June 2024');
  clean('2023-01-02 – 2023-04-23','2023-01-02 to 2023-04-23');
  clean('Net change was $-500.','Net change was minus $500.');
  clean('East-West — Reed-Gray','East-West, Reed-Gray',exact);
});

test('avoid unsupported claims even across lines, typography and pasted spacing',()=>{
  for(const line of ['I did not graduate.','No\u00a0degree','No management experience',
    'Not certified','Bachelor of Arts (did not graduate)','B.Sc. (never finished)',
    'B.S. in Business\n(No degree)','B.S. in Business\nDid not graduate',
    'Graduated: No','I lack formal training.','Private note: gap\nSensitive follow up',
    'I am unqualified for this role.','Not a certification','Didn’t graduate from college'])
    clean(line,'');
  for(const note of ['(did  not graduate)','[No degree]','(not a degree)',', degree not completed','— unfinished'])
    clean('Coursework in finance '+note,'Coursework in finance');
  clean('Campus Housing (site)','Campus Housing');
  clean('Campus Housing [work site]','Campus Housing');
  clean('Coordinated on-site drills.','Coordinated onsite drills.');
});

test('write fluent compounds, keep approximations and dates, and use actual bullets',()=>{
  clean('- Multi-site commercial security operations, 2020–Present\r\n- Led start-, mid-, and end-of-shift briefings.',
    '• Commercial security operations across multiple sites, 2020 to Present\r\n• Led briefings at the start, midpoint and end of each shift.');
  clean('Documented management-approved process improvements.','Documented process improvements approved by management.');
  clean('Fire-life safety and new-guard training','Fire and life safety and training for new guards');
  for(const mark of '-‐‑‒–—―−﹘﹣－'){
    clean('About $5,400'+mark+'$6,200','About $5,400 to $6,200');
    clean('June'+mark+'August 2023','June to August 2023');
    clean('2023'+mark+'2025','2023 to 2025');
    assert.ok(auditText('part'+mark+'time').blocked);
  }
});

test('review edits cannot bypass any document format or leak private notes',()=>{
  const text=generate(job,profile), exact=spelling(profile);
  const dec=new TextDecoder();
  for(const kind of ['visual','ats']){
    const xml=dec.decode(docx(text,kind,exact));
    assert.match(xml,/Coursework in accounting/);
    assert.doesNotMatch(xml,/no degree|graduate|site\)|Private review|access-control/i);
  }
  for(const {html} of renderEditions(text,{exact})){
    assert.match(html,/Coursework in accounting/);
    assert.doesNotMatch(html,/no degree|graduate|site\)|Private review|access-control/i);
  }
  for(const edit of ['(site)','Did not graduate','(no degree)','part-time','Private note: review']){
    const changed=text+'\n'+edit;
    assert.equal(evaluate(job,profile,changed).editorial.blocked,true);
    assert.throws(()=>approvedProse(changed,exact));
    assert.throws(()=>docx(changed,'ats',exact));
    assert.throws(()=>renderEditions(changed,{exact}));
  }
});

test('a separate unsupported claim cannot make a credential appear in the draft',()=>{
  const p=structuredClone(profile);
  p.evidence=p.evidence.filter(e=>e.category!=='credential');
  p.evidence.push({...record('degree','Bachelor of Arts | Coursework in design'),degreeAwarded:false});
  p.evidence.push(record('claim','Master of Science'));
  p.evidence.push({...record('context','Did not graduate'),publicSafe:false});
  const text=generate(job,p);
  assert.doesNotMatch(text,/bachelor|master|graduate|EDUCATION/i);
  assert.equal(evaluate(job,p,text).rows[0].points,5);
});
