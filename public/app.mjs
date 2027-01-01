import {approvedProse,candidateProse,spelling} from './Candidate_Prose.mjs';
import {suggestEdits,applyApprovedEdits} from './humanizer.mjs';
import {generate,evaluate} from './engine.mjs';
import {docx} from './export.mjs';
import {exportApprovedVisual} from './studio-ui.mjs';
const exact=()=>spelling(json('profile'));
const $=id=>document.getElementById(id);let report=null;
const sampleJob={title:'Cloud Systems Engineer (fictional)',requirements:[{id:'r1',term:'AWS Lambda',kind:'mandatory',evidenceIds:['e1']},{id:'r2',term:'technical documentation',kind:'preferred',evidenceIds:['e2']}],gates:[{name:'Required education or equivalent',status:'unknown',reason:''},{name:'Work authorization',status:'unknown',reason:''}]};
const sampleProfile={displayName:'Example Applicant',contact:'',summary:'Cloud systems professional with documented laboratory experience.',blockedTerms:['RESTRICTED-DEMO'],evidence:[{id:'e1',statement:'Built an AWS Lambda laboratory application for event processing.',status:'verified',publicSafe:true,category:'project',terms:['AWS Lambda'],source:'Fictional example test record'},{id:'e2',statement:'Created technical documentation for a sample cloud deployment.',status:'supported',publicSafe:true,category:'project',terms:['technical documentation'],source:'Fictional example project notes'}]};
function resetReview(){for(const id of ['relevance','achievements','credentials','notes'])$(id).value='';for(const id of ['extractionChecked','confidentialityReviewed'])$(id).checked=false;}
function invalidate(){report=null;$('exportResume').disabled=true;$('exportDocx').disabled=true;$('exportVisual').disabled=true;$('exportStyled').disabled=true;$('exportReport').disabled=true;$('score').textContent='';$('report').textContent='';$('status').textContent='Inputs changed. Run evaluation.';}
function json(id){const value=$(id).value;if(value.length>1000000)throw Error('Input exceeds 1 MB.');return JSON.parse(value);}
function act(fn){try{fn();}catch(e){invalidate();$('status').textContent='Error: '+e.message;}}
function download(name,text,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('sample').onclick=()=>{$('job').value=JSON.stringify(sampleJob,null,2);$('profile').value=JSON.stringify(sampleProfile,null,2);$('resume').value='';resetReview();invalidate();};
$('reviewWording').onclick=()=>act(()=>{
  const before=$('resume').value;
  const after=candidateProse(before,exact());
  if(before===after){$('status').textContent='Candidate wording checked.';return;}
  if(!after.trim())throw Error('Add supported experience or coursework to the draft.');
  if(!confirm('Review the revised draft before applying it. Check all facts and dates.\n\n'+after))return;
  $('resume').value=after;
  $('resume').dispatchEvent(new Event('input'));
  $('status').textContent='Review the revised wording and repeat assessment.';
});
$('generate').onclick=()=>act(()=>{$('resume').value=generate(json('job'),json('profile'));resetReview();invalidate();});
$('evaluate').onclick=()=>act(()=>{if($('humanizeEnabled').checked&&!editorialSnapshot)previewEditorial();const num=id=>$(id).value===''?null:$(id).valueAsNumber;report=evaluate(json('job'),json('profile'),$('resume').value,{relevance:num('relevance'),achievements:num('achievements'),credentials:num('credentials'),extractionChecked:$('extractionChecked').checked,confidentialityReviewed:$('confidentialityReviewed').checked,notes:$('notes').value});$('score').textContent=report.score===null?'Incomplete score':`${report.score}/100`;$('status').textContent=report.gateStatus+' · '+(report.readyForHumanApproval?'Ready for human approval':'Review required');$('report').textContent=JSON.stringify(report,null,2);$('exportReport').disabled=false;$('exportResume').disabled=!report.readyForHumanApproval;$('exportDocx').disabled=!report.readyForHumanApproval;$('exportVisual').disabled=!report.readyForHumanApproval;$('exportStyled').disabled=!report.readyForHumanApproval;});
$('exportResume').onclick=()=>{if(report?.readyForHumanApproval)download('resume-reviewed.txt',approvedProse($('resume').value,exact()),'text/plain;charset=utf-8');};
$('exportReport').onclick=()=>{if(report)download('private-assessment.json',JSON.stringify(report,null,2),'application/json');};
const fields=['job','profile','resume','relevance','achievements','credentials','extractionChecked','confidentialityReviewed','notes'];for(const id of fields)$(id).addEventListener('input',()=>{if(['job','profile','resume'].includes(id))resetReview();invalidate();});
$('clear').onclick=()=>{for(const id of fields){const el=$(id);if(el.type==='checkbox')el.checked=false;else el.value='';}invalidate();$('status').textContent='Session cleared. Previously downloaded files remain on disk.';};

const mime='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
$('draftDocx').onclick=()=>act(()=>{
  const draft=$('resume').value;
  if(!draft.trim())throw Error('Generate or enter text first.');
  const p=json('profile'), protectedText=spelling(p);
  if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/.test(draft))
    throw Error('Remove hidden control characters before export.');
  const normalized=draft.normalize('NFKC').toLowerCase();
  for(const value of p.blockedTerms||[]){
    if(!value)continue;
    const term=String(value);
    if([term,candidateProse(term,protectedText)].some(t=>t&&normalized.includes(t.normalize('NFKC').toLowerCase())))
      throw Error('Restricted term in draft. Remove before export.');
  }
  download('DRAFT-NOT-FOR-SUBMISSION.docx',docx(draft,'ats',protectedText),mime);
});
$('exportDocx').onclick=()=>{if(report?.readyForHumanApproval)download('resume-reviewed.docx',docx($('resume').value,'ats',exact()),mime);};
$('exportVisual').onclick=()=>{if(report?.readyForHumanApproval)download('resume-purple-reviewed.docx',docx($('resume').value,'visual',exact()),mime);};

$('exportStyled').onclick=()=>act(()=>{if(report?.readyForHumanApproval)exportApprovedVisual($('resume').value,exact());});

// Preview and explicit per-edit consent. Any change invalidates old review.
let editorialSnapshot=null;
function clearEditorial(){editorialSnapshot=null;$('humanizeSuggestions').replaceChildren();$('humanizeApply').disabled=true;}
function editorialOptions(){const job=json('job'),p=json('profile');return {locale:$('humanizeLocale').value,protectedTerms:[p.displayName,p.contact,...(p.blockedTerms||[]),...(job.requirements||[]).map(r=>r.term),...(p.evidence||[]).flatMap(e=>e.terms||[])].filter(x=>typeof x==='string'&&x.length>0)};}
function previewEditorial(){clearEditorial();if(!$('humanizeEnabled').checked)return;const text=$('resume').value,options=editorialOptions(),r=suggestEdits(text,options);editorialSnapshot={text,options,items:r.suggestions};const target=$('humanizeSuggestions');const message=document.createElement('p');message.textContent=r.suggestions.length?`${r.suggestions.length} optional edits. Select each change you approve.`:r.status==='native-review-required'?'Native language editorial review required. Text unchanged.':'No conservative wording suggestions.';target.append(message);for(const item of r.suggestions){const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';box.value=item.id;box.addEventListener('change',()=>{$('humanizeApply').disabled=!target.querySelector('input:checked');});label.append(box,document.createTextNode(` ${item.before} → ${item.after} (character ${item.start})`));target.append(label);}}
$('humanizePreview').onclick=()=>act(previewEditorial);
$('humanizeApply').onclick=()=>act(()=>{if(!editorialSnapshot||!$('humanizeEnabled').checked||editorialSnapshot.text!==$('resume').value||JSON.stringify(editorialSnapshot.options)!==JSON.stringify(editorialOptions()))throw Error('Stale editorial review. Preview again.');const ids=[...$('humanizeSuggestions').querySelectorAll('input:checked')].map(x=>x.value);const result=applyApprovedEdits(editorialSnapshot.text,ids,editorialSnapshot.options);$('resume').value=result.text;$('resume').dispatchEvent(new Event('input'));$('status').textContent='Editorial edits applied. Repeat evidence, extraction, ATS and confidentiality review.';});
for(const id of ['resume','job','profile','humanizeLocale','humanizeEnabled'])$(id).addEventListener('input',clearEditorial);
$('clear').addEventListener('click',clearEditorial);
