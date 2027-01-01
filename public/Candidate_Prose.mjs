// CANDIDATE-PROSE-A6. Astra source worker; exact served model unavailable.
// Public narrative only. Evidence, form answers and review notes remain separate.
const literal = /(?:https?:\/\/|www\.)[^\s<>]+|(?<![\w.+%-])[\w.+%-]+@[\w.-]+\.[a-zA-Z]{2,}|(?<![\w.-])(?:[\w-]+\.)+[a-zA-Z]{2,}\/[^\s<>]*|\b\d{4}-(?:0[1-9]|1[012])(?:-[0-3]\d)?(?!\d)|(?:\+?1[ .-]?)?(?:\(\d{3}\)|\b\d{3})[ .-]?\d{3}-\d{4}\b|\b(?!(?:AM|PM)-)[A-Z][A-Z0-9]{1,9}-[A-Z]*\d{2,}[\w-]*\b/gu;
// Shared qualification grammar for suppression, inline suffix and evidence association.
const qualDeterminer=String.raw`(?:(?:a|an|the|my|this|our|his|her|their|any) )?`;
const qualModifiers=String.raw`(?:(?:college|university|undergraduate|graduate|doctoral|professional|technical|formal|current|required|bachelor['’]s|master['’]s|associate['’]s|(?:four|4)[ -]year|high school) ){0,3}`;
const qualNoun=String.raw`(?:certificate(?: of completion)?|certification|degree|diploma|credential|program|licen[cs]e|licensure)s?`;
const qualSubject=String.raw`(?:(?:I|candidate) )?`;
const qualNegative=String.raw`(?:(?:did|do|does) not|didn['’]t|don['’]t|doesn['’]t|never|failed to)`;
const qualVerb=String.raw`(?:earn(?:ed)?|obtain(?:ed)?|receiv(?:e|ed)|complet(?:e|ed)|finish(?:ed)?|hold|held|have|had|possess(?:ed)?|get|got)`;
const qualDone=String.raw`(?:earned|awarded|completed|conferred|issued|received|obtained|finished|granted)`;
const qualObject=qualDeterminer+qualModifiers+qualNoun;
// A6: normalized credential lifecycle statuses; explicit structured source
// relationships cover private notes that have no reliable textual interpretation.
const statusPending=String.raw`(?:pending|awaiting (?:issuance|award|confirmation|verification))`;
const statusUnissued=String.raw`(?:(?:has|have|had) not been (?:issued|awarded|conferred|granted)|(?:is |was )?unissued)`;
const statusExam=String.raw`${qualNegative} pass (?:${qualObject} )?exam`;
const statusPhrase=String.raw`(?:${qualObject} (?:is )?${statusPending}|${qualObject} ${statusUnissued}|${statusExam})`;
const educationNote=new RegExp(qualSubject+String.raw`(?:${qualNegative} (?:${qualVerb} ${qualObject}|graduat(?:e|ed)|finish(?:ed)?\b)|(?:(?:have|has|had) not|haven['’]t|hasn['’]t|hadn['’]t) (?:${qualDone} ${qualObject}|graduated|been (?:certified|licensed))|(?:have |has )?no ${qualObject}(?: (?:was )?${qualDone})?|without ${qualObject}|${qualObject} (?:was |is )?(?:(?:never |not (?:yet )?)${qualDone}|incomplete|unfinished)|(?:incomplete|unfinished) ${qualObject}|(?:(?:am|is|are|was|were) )?not (?:yet )?(?:${qualDone} ${qualObject}|(?:a |an )?(?:certified|licensed)|graduated|a graduate|a (?:certification|degree|credential)|${qualDone})|(?:degree|graduated|completed)\s*:\s*(?:no|false)|${statusPhrase})`,'i');
const contextTail = String.raw`(?:\s+(?:from|at|by|in|with|because|due to|as of|to date|yet)\b[^()\[\]\r\n]{0,200})?`;
const qualifierSuffix='(?:'+educationNote.source+'|unfinished|incomplete|pending|unissued)';
const note = new RegExp(String.raw`\s*(?:[(\[]\s*` + qualifierSuffix + contextTail + String.raw`\.?\s*[)\]]|[,;|:\p{Dash}]\s*` + qualifierSuffix + contextTail + String.raw`)\s*(?=\.?$)`,'iu');
const credential = /\b(?:degree|bachelor|master|associate|doctorate|diploma|certificate|certification|certified|credential|licen[cs]e|licensure|licensed|[mb]\.?\s?(?:[sa]|sc|ba)|a\.?a|a\.s|ph\.?d|jd|phd|ged)\b/i;
const study = /\b(?:course\s*work|courses?|studied|studies in|classes in|attended|training in)\b|\b(?:school|college|institute|university|academy)$/i;
const aside = /\b(?:(?:did not|didn['’]t|never) (?:finish|complete|earn|obtain|receive)|no (?:[a-z]+ ){1,3}experience|not (?:yet )?(?:certified|licensed|qualified|proficient|eligible|a graduate|graduated|a (?:direct |perfect )?fit|provided|documented|confirmed)|(?:no|limited|insufficient|little|lack(?:s|ing)?(?: of)?|without) (?:a |any |the |formal |relevant |direct |professional |prior |college |required |hands[ -]on )*(?:experience|background|qualifications?|education|training|degree|diploma|certification|credentials?|evidence)|failed to (?:complete|graduate|obtain|earn)|dropped out|non[ -]?graduate|unverified|unconfirmed|unqualified|failed exam|unlicensed|underqualified|inexperienced|does not (?:meet|hold|have)|(?:do not|don['’]t|doesn['’]t) (?:hold|have) (?:a |any |the )?(?:degree|experience|diploma|credential|certification|license)|missing (?:evidence|credentials?|requirements?)|(?:private|internal|reviewer|agent|editorial|review) (?:note|review|gap|comment)s?|gap analysis|ats (?:score|verdict)|needs? verification|verification (?:required|pending))\b/i;
const range = /(\d[%kKmM]?|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?|\b[ap]\.?m\.?|\ue000d\d+\ue001)\s*\p{Dash}\s*(?=[$€£¥]?\d|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b|present\b|current\b|now\b|\ue000d)/giu;
const privateHeader = /^(?:[•*] )?(?:(?:private|internal|reviewer|editorial|review) (?:notes?|review)|gap analysis)\s*(?::|$)/i;
const explicitQualifier=new RegExp('^'+educationNote.source+'\\b','i');
const privateNotePrefix = /^(?:private|internal|reviewer|editorial|review) (?:notes?|review)\s*:\s*/i;
const certificateWord = /\b(?:certificate|certification|certified)\b/i;
const degreeWord = /\b(?:degree|bachelor|master|associate|doctorate|[mb]\.?\s?(?:[sa]|sc|ba)|ph\.?d|jd)\b/i;
const degreeContext = /\b(?:degree|graduat\w*|college|university)\b/i;
const occupationalTitle = /\b(?:master (?:electrician|plumber|mechanic|technician|carpenter|welder)|associate (?:engineer|developer|analyst|technician))\b/i;
const highSchool = /\bhigh school (?:diploma|graduat\w*)\b/i;
const licenseWord=/\b(?:licen[cs]e|licensure|licensed)\b/i;
function qualificationLabel(text) {
 return text.trim().replace(/\s+/g,' ').replace(/^[•*()[\]\s]+|[()[\].\s]+$/g,'').replace(privateNotePrefix,'').replace(/^[•*()[\]\s]+|[()[\].\s]+$/g,'').replace(/\p{Dash}/gu,' ');
}
export const credentialKinds=Object.freeze(['degree','certificate','license','high_school','diploma','generic']);
export const credentialStates=Object.freeze(['earned','pending','failed','not_issued','incomplete','unknown']);
export function credentialQualification(text) {
 const label=qualificationLabel(text),match=explicitQualifier.exec(label);
 if(!match)return /^(?:unfinished|incomplete|pending|unissued)$/i.test(label)?{kind:'generic',status:label.toLowerCase()==='pending'?'pending':label.toLowerCase()==='unissued'?'not_issued':'incomplete'}:null;
 const phrase=match[0];
 const kind=/\bhigh school\b/i.test(phrase)?'high_school':certificateWord.test(phrase)?'certificate':licenseWord.test(phrase)?'license':degreeWord.test(phrase)||/\bgraduat\w*\b/i.test(phrase)?'degree':/\bdiploma\b/i.test(phrase)?'diploma':'generic';
 const status=new RegExp(statusPending,'i').test(phrase)?'pending':/\b(?:unissued|issued|awarded|conferred|granted)\b/i.test(phrase)?'not_issued':/\bpass\b.*\bexam\b/i.test(phrase)?'failed':'incomplete';
 return {kind,status};
}
const qualificationKind=text=>credentialQualification(text)?.kind??null;
// A11: an institutional designator is metadata, not an asserted award,
// even when its name includes certification or licensing terminology.
const institution=/\b(?:certification|licensing|licensure|credentialing)\s+(?:board|council|commission|authority|agency|association|society|academy|institute|university|college|foundation|department|committee|bureau|office|school)(?:\s+of\b|\s*\.?$)/i;
const awardAssertion=/\b(?:earned|obtained|awarded|received|hold|holds|certified|licensed|certificate|degree|diploma|credential|licen[cs]e)\b|\bcertification\s+(?:of|in|for|from|by|at)\b|\b(?:bachelor|master|associate)(?:['’]s|\s+(?:degree|of|in))\b|\b(?:high school diploma|ged|doctorate|[mb]\.?\s?(?:[sa]|sc|ba)|a\.?a|a\.s|ph\.?d|jd)\b/i;
// A12: preserve full issuer source; only an exact initialism suffix may be
// classified as metadata, never arbitrary parentheses or an award assertion.
const institutionReversed=/\b(?:board|council|commission|authority|agency|association|society|academy|institute|university|college|foundation|department|committee|bureau|office|school)\s+of\s+(?:certification|licensing|licensure|credentialing)\s*\.?$/i;
const issuerMetadata=text=>{
 let value=text.trim();if(/[,;|\r\n]/.test(value))return false;
 const acronym=value.match(/^(.+?)\s+\(([A-Z]{2,12})\)\.?$/);
 if(acronym){const name=acronym[1],words=name.split(/\s+/);if(!words.every(word=>/^[A-Za-z]+$/.test(word))||acronym[2]!==words.map(word=>word[0].toUpperCase()).join(''))return false;value=name;}
 return (institution.test(value)||institutionReversed.test(value))&&(value.match(/\b(?:certification|licensing|licensure|credentialing)\b/gi)||[]).length===1&&!awardAssertion.test(value);
};

export function credentialClaimKinds(text){
 const claim=text.replace(note,'').replace(/\p{Dash}/gu,' '),award=claim.replace(occupationalTitle,'').split(/[,;|\r\n]/).filter(part=>!issuerMetadata(part)).join(' ');
 if(!award.trim()||qualificationKind(claim)!==null||/^(?:[•*] )?(?:course\s*work|courses?|studied|studies|classes|attended)\b/i.test(claim))return [];
 if(/^(?:[•*] )?(?:analyzed|managed|built|developed|reviewed|coordinated|maintained|processed|tracked|improved|supported|implemented|automated|designed|led|verified|audited|resolved|created|monitored|updated|validated|deployed|documented|configured)\b/i.test(award)&&!/\b(?:earned|obtained|awarded|hold|received)\b/i.test(award))return [];
 const kinds=[];
 if(highSchool.test(award))kinds.push('high_school');else if(/\bdiploma\b/i.test(award))kinds.push('diploma');
 if(/\b(?:degree|bachelor(?:['’]s)?|master(?:['’]s| of| in)|associate(?:['’]s| degree| of| in)|doctorate|[mb]\.?\s?(?:[sa]|sc|ba)|a\.?a|a\.s|ph\.?d|jd|ged)\b/i.test(award)||/\bAS\b/.test(award))kinds.push('degree');
 if(certificateWord.test(award))kinds.push('certificate');if(licenseWord.test(award))kinds.push('license');
 if(!kinds.length&&/^(?:[•*] )?(?:(?:earned|obtained|professional|hold|holds) )?credential\b/i.test(award))kinds.push('generic');return kinds;
}
// A7: source evidence identities bind complete award text, not broad award kinds.
export function credentialClaimUnits(text){
 const parts=text.split(/[,;|\n]|\s+(?:and|&)\s+/i).map(x=>x.trim()).filter(Boolean);
 const claims=parts.filter(x=>credentialClaimKinds(x).length);
 return claims.length?claims:credentialClaimKinds(text).length?[text]:[];
}
// A8: normalize exact award words across source row identities. Never
// collapse a distinct issuer, subject, technical code or award kind.
export function credentialIdentity(text){
 return text.trim().replace(/^•\s*/,'').normalize('NFC').replace(/\s+/g,' ').trim().replace(/\.$/,'').toLowerCase();
}
const workClause=/^(?:[•*] )?(?:analyzed|managed|built|developed|reviewed|coordinated|maintained|processed|tracked|improved|supported|implemented|automated|designed|led|verified|audited|resolved|created|monitored|updated|validated|deployed|documented|configured)\s+\S/i;
function credentialSourceClauses(text){
 const work=value=>workClause.test(value)&&!credentialClaimKinds(value).length;
 // A10: candidate line breaks and semicolons are not a license to discard
 // adjoining nonwork issuer metadata. Only an explicit work action separates.
 const parts=text.split(/(\r?\n|[ \t]*;[ \t]*|[ \t]+(?:and|&)[ \t]+)/i),result=[];
 let clause=parts[0].trim();
 for(let i=1;i<parts.length;i+=2){
  const part=parts[i+1].trim();
  if(!part)continue;
  if(work(part)||(work(clause)&&credentialClaimKinds(part).length)){if(clause)result.push(clause);clause=part;}
  else clause+=parts[i]+part;
 }
 if(clause)result.push(clause);
 return result.some(work)?result.filter(part=>credentialClaimKinds(part).length):[];
}

export function credentialAwardIdentities(text){
 const head=text.replace(note,'').trim(),units=credentialClaimUnits(head);
 if(!units.length)return [];
 const canonical=value=>credentialIdentity(value.replace(/(?<=\p{L})\p{Dash}(?=\p{L})/gu,' '));
 return [...new Set([canonical(head),...(units.length>1?units.map(canonical):[]),...credentialSourceClauses(head).map(canonical)])];
}
export function credentialInlineUnresolved(text){
 return note.test(text)&&credentialAwardIdentities(text).length>0;
}
export function credentialRecord(value,statement=null,{qualification=false}={}){
 if(!value||typeof value!=='object'||Object.getPrototypeOf(value)!==Object.prototype)throw Error('Invalid private credential evidence record.');
 const keys=['kind','status','source_ref'];if(Reflect.ownKeys(value).length!==keys.length||keys.some(k=>{const d=Object.getOwnPropertyDescriptor(value,k);return !d||!Object.hasOwn(d,'value')||!d.enumerable;}))throw Error('Invalid private credential evidence record.');
 const {kind,status,source_ref}=value;
 if(!credentialKinds.includes(kind)||!credentialStates.includes(status)||typeof source_ref!=='string'||!source_ref.trim()||source_ref.length>500||/[\u0000-\u001f\u007f-\u009f]/u.test(source_ref))throw Error('Invalid private credential evidence record.');
 if(qualification){if(status==='earned')throw Error('Qualification must describe an unresolved award state.');}
 else if(typeof statement!=='string'||credentialClaimUnits(statement).length!==1||credentialClaimKinds(credentialClaimUnits(statement)[0]).length!==1||credentialClaimKinds(credentialClaimUnits(statement)[0])[0]!==kind)throw Error('Credential record must identify one matching award claim.');
 return Object.freeze({kind,status,source_ref});
}
export function withheldCredential(previous,following) {
 const kind=qualificationKind(following),label=qualificationLabel(following),claims=credentialClaimKinds(previous);
 if(kind===null||!claims.length)return false;
 if(kind==='generic')return true;
 if((kind==='degree'||kind==='diploma')&&claims.includes('high_school')&&!/\b(?:college|university|degree)\b/i.test(label))return true;
 return claims.includes(kind);
}

// Ambiguous unstructured notes cannot select a single award by guesswork.
export function credentialHolds(items) {
  const held = new Set(), seen = new Set();
  items.forEach((note,index)=>{
    if (typeof note !== 'string') return;
    const label=qualificationLabel(note);
    if(seen.has(label)||qualificationKind(label)===null) return;
    seen.add(label);
    for(let i=0;i<items.length;i++) if(i!==index && typeof items[i]==='string' && !held.has(i) && withheldCredential(items[i],note)) held.add(i);
  });
  for(const [i,item] of items.entries())if(typeof item==='string'&&credentialInlineUnresolved(item))held.add(i);
  const blocked=new Set([...held].flatMap(i=>credentialAwardIdentities(items[i])));
  for(const [i,item] of items.entries())if(typeof item==='string'&&credentialAwardIdentities(item).some(key=>blocked.has(key)))held.add(i);
  return held;
}

const phrases = [
  [/\bon-site\b/gi,'onsite'],
  [/\bstart-,?\s+mid-,?\s+and end-of-shift briefings\b/gi,'briefings at the start, midpoint and end of each shift'],
  [/\bmulti-site ((?:commercial )?security operations)\b/gi,'$1 across multiple sites'],
  [/\bmanagement-approved (process )?improvements\b/gi,'$1improvements approved by management'],
  [/\bnew-guard training\b/gi,'training for new guards'],
  [/\bfire-life safety\b/gi,'fire and life safety'],
  [/\bquality-check (?:the )?incident reports\b/gi,'review incident reports for accuracy'],
  [/\bde-escalat/gi,'deescalat'],
  [/\bExcel \(basic\)/gi,'Excel fundamentals'],
];

export function spelling(profile = {}) {
  const names = typeof profile.displayName === 'string' ? profile.displayName.split(/\s+/) : [];
  const ids = Array.isArray(profile.exactIdentifiers) ? profile.exactIdentifiers : [];
  return new Set([...names, ...ids].filter(x => typeof x === 'string' && /^[\p{L}\p{N}.'’_]+(?:\p{Dash}[\p{L}\p{N}.'’_]+)+$/u.test(x)));
}

function publicLine(source, exact) {
  if (qualificationKind(source)!==null) return '';
  const values = [];
  function hold(token) {
    values.push(token);
    return '\ue000' + (/^\d{4}-\d{2}/.test(token) ? 'd' : 'v') + (values.length - 1) + '\ue001';
  }
  // Escape the marker itself. User input cannot refer to a protected value.
  const escape = token => token.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&');
  const tokens = [...exact].filter(token => typeof token === 'string' && /^[\p{L}\p{N}.'’_]+(?:\p{Dash}[\p{L}\p{N}.'’_]+)+$/u.test(token))
    .sort((a,b)=>b.length-a.length || (a<b?-1:a>b?1:0));
  const exactPatterns = tokens.map(token => '(?<![\\p{L}\\p{N}_\\p{Dash}])'+escape(token)+'(?![\\p{L}\\p{N}_\\p{Dash}])');
  const mask = new RegExp(['\\ue000',...exactPatterns,literal.source].join('|'),'gu');
  let line = source.trim().replace(mask,hold).replace(/\u00ad/g,'');
  line = line.replace(/\s+/g,' ').replace(/^[\p{Dash}*]\s+/u,'• ').replace(/[\[(]\s*(?:work\s*)?site\s*[\])]/gi,'');
  const suffix=note.exec(line);if(suffix&&/^(?:pending|unissued)$/i.test(qualificationLabel(suffix[0].replace(/\p{Dash}/gu,' ')).trim()))return '';
  const positive = line.replace(note,'');
  // Strip a caveat only when the remaining words independently describe study.
  if (positive !== line) {
    if (!study.test(positive) || credential.test(positive) || /\bAS\b/.test(positive)) return '';
    line = positive.replace(/\b[Cc]ollege coursework\b/g,'Coursework');
  }
  line = line.replace(range,'$1 to ').replace(/(^|[\s(])([$€£¥]?)\p{Dash}(?=[$€£¥]?\d)/gu,'$1minus $2')
    .replace(/(?<=\S)\s*(?:[–—―]|--+|\s+-\s+)\s*(?=\S)/g,', ').replace(/\p{Dash}/gu,'-');
  for (const [pattern, replacement] of phrases) {
    line = line.replace(pattern,(original, group) => {
      const words = replacement.replace('$1', typeof group === 'string' ? group : '');
      return /^[A-Z]/.test(original) ? words[0].toUpperCase() + words.slice(1) : words;
    });
  }
  line = line.replace(/-+/g,' ').replace(/ +/g,' ').replace(/ +([.,;])/g,'$1').trim();
  if (!line || line === '•' || qualificationKind(line)!==null || aside.test(line) ||
      /\b(?:incomplete|unfinished) (?:degree|studies|program)|\b(?:degree|program) (?:incomplete|unfinished)|\b(?:never graduated|did not graduate|didn['’]t graduate|not (?:yet )?(?:earned|awarded|completed))\b/i.test(line) ||
      (credential.test(line) && educationNote.test(line))) return '';
  return line.replace(/\ue000[dv](\d+)\ue001/g,(_,i) => values[Number(i)]);
}

export function candidateProse(text, exact = new Set()) {
  if (typeof text !== 'string' || text.length > 200000) throw Error('Invalid document text');
  const lines = [], parts = text.split(/\r?\n/), held = credentialHolds(parts);
  let privateNote = false;
  for (const [index,line] of parts.entries()) {
    if (!line.trim()) { privateNote = false; lines.push(line); continue; }
    if (privateHeader.test(line.trim().replace(/\s+/g,' '))) privateNote = true;
    if (privateNote || held.has(index)) continue;
    const clean = publicLine(line,exact);
    if (clean) lines.push(clean);
  }
  return lines.join(text.includes('\r\n') ? '\r\n' : '\n');
}

// Never silently change an approved export. Report only line numbers and actions.
export function proseIssues(text, exact = new Set()) {
  const issues = [];
  const parts = text.split(/\r?\n/), held = credentialHolds(parts);
  parts.forEach((line,index) => {
    if (!line.trim()) return;
    const clean = publicLine(line,exact);
    if (held.has(index) || line.trim() !== clean || privateHeader.test(line.trim())) issues.push({line:index+1, code:clean ? 'wording' : 'private-review'});
  });
  return issues;
}

export function approvedProse(text, exact = new Set()) {
  if (typeof text !== 'string' || text.length > 200000) throw Error('Invalid document text');
  const issue = proseIssues(text,exact)[0];
  if (issue) throw Error('Review candidate wording on line ' + issue.line + ' before export.');
  return text;
}
