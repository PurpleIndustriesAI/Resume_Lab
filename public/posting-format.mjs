// Astra, exact served model unavailable. Posting preference is not an export receipt.
export const formats=Object.freeze(['pdf','doc','docx','html','link','form']);
export const preferences=Object.freeze(['required','preferred','accepted']);
const info=Object.freeze({
 pdf:Object.freeze({name:'PDF',capability:'manual_conversion',route:'layout_for_pdf',detail:'Prepare a single HTML layout, open it locally, use the browser Print to PDF option, then check exact PDF rendering and text extraction. No direct PDF exporter is available.'}),
 doc:Object.freeze({name:'DOC',capability:'external_conversion_required',route:null,detail:'Legacy Word DOC requires a trusted local converter and exact file verification. Renaming a DOCX does not create a DOC.'}),
 docx:Object.freeze({name:'DOCX',capability:'implemented',route:'approved_docx',detail:'Download the current reviewed ATS Word document. Inspect the actual rendered file and verify the posting requirement.'}),
 html:Object.freeze({name:'HTML',capability:'layout_draft',route:'layout_html',detail:'Prepare a single HTML layout of the reviewed text. Review its exact rendering and extraction before sending it.'}),
 link:Object.freeze({name:'Link',capability:'manual_only',route:null,detail:'Use an independently approved destination and verified accessible link. This workspace does not host, publish or send the resume.'}),
 form:Object.freeze({name:'Form',capability:'manual_only',route:null,detail:'Review the posting field requirements and enter only confirmed answers through its authorized form. This workspace does not fill or submit it.'})
});
const bad=/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/u;
export function validatePostingFormat(value){
 if(value===undefined)return null;
 if(value===null||typeof value!=='object'||Object.getPrototypeOf(value)!==Object.prototype)throw Error('Invalid posting format record.');
 const keys=['format','preference','evidence'];
 if(Reflect.ownKeys(value).length!==keys.length||keys.some(k=>{const d=Object.getOwnPropertyDescriptor(value,k);return !d||!Object.hasOwn(d,'value')||!d.enumerable;}))throw Error('Invalid posting format record.');
 const {format,preference,evidence}=value;
 if(typeof format!=='string'||!formats.includes(format)||typeof preference!=='string'||!preferences.includes(preference)||typeof evidence!=='string'||!evidence.trim()||evidence.length>500||!evidence.isWellFormed()||bad.test(evidence))throw Error('Choose a valid format, posting preference and source evidence.');
 return Object.freeze({format,preference,evidence});
}
export function postingPlan(value,reviewReady=false,edition='light'){
 const v=validatePostingFormat(value);
 if(typeof reviewReady!=='boolean'||!['light','dark','both'].includes(edition))throw Error('Invalid current export state.');
 if(!v)return Object.freeze({format:null,preference:null,capability:'unspecified',route:null,ready:false,detail:'The posting format is unspecified. Verify the actual posting or portal before choosing. Existing review downloads remain available.'});
 const current=info[v.format],single=current.route!=='layout_html'&&current.route!=='layout_for_pdf'||edition!=='both';
 return Object.freeze({format:v.format,preference:v.preference,name:current.name,capability:current.capability,route:current.route,ready:reviewReady&&current.route!==null&&single,detail:current.detail+(single?'':' Select one light or dark edition, not both, for this posting.')});
}

// Astra A2: validate raw posting JSON before any normalizing parse. The
// decoded object key roster is checked in each nested object independently.
export function parsePostingJob(raw){
 if(typeof raw!=='string'||raw.length>1000000)throw Error('Posting JSON exceeds the input limit.');
 let i=0;
 const malformed=()=>{throw Error('Invalid posting JSON.');};
 const space=()=>{while(i<raw.length&&/[ \t\r\n]/.test(raw[i]))i++;};
 function string(){
  if(raw[i]!=='"')malformed();
  const start=i++;
  while(i<raw.length){
   const c=raw[i++];
   if(c==='"'){try{return JSON.parse(raw.slice(start,i));}catch{malformed();}}
   if(c==='\\')i++;
  }
  malformed();
 }
 function value(depth){
  if(depth>128)throw Error('Posting JSON nesting exceeds the supported limit.');
  space();
  if(raw[i]==='{'){
   i++;space();const seen=new Set();
   if(raw[i]==='}'){i++;return;}
   while(true){
    space();const key=string();
    if(seen.has(key))throw Error('Duplicate key in posting JSON. Correct the original posting record.');
    seen.add(key);space();if(raw[i++]!==':')malformed();value(depth+1);space();
    const next=raw[i++];if(next==='}')return;if(next!==',')malformed();
   }
  }
  if(raw[i]==='['){
   i++;space();if(raw[i]===']'){i++;return;}
   while(true){value(depth+1);space();const next=raw[i++];if(next===']')return;if(next!==',')malformed();}
  }
  if(raw[i]==='"'){string();return;}
  for(const literal of ['true','false','null'])if(raw.startsWith(literal,i)){i+=literal.length;return;}
  const number=/-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
  number.lastIndex=i;const match=number.exec(raw);
  if(!match||!Number.isFinite(Number(match[0])))malformed();
  i=number.lastIndex;
 }
 value(0);space();if(i!==raw.length)malformed();
 const job=JSON.parse(raw);
 if(!job||typeof job!=='object'||Array.isArray(job))throw Error('Enter a valid posting record.');
 validatePostingFormat(job.submissionFormat);
 return job;
}
