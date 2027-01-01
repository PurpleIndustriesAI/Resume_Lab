// Public narrative only. Evidence, form answers and review notes remain separate.
const literal = /(?:https?:\/\/|www\.)[^\s<>]+|(?<![\w.+%-])[\w.+%-]+@[\w.-]+\.[a-zA-Z]{2,}|(?<![\w.-])(?:[\w-]+\.)+[a-zA-Z]{2,}\/[^\s<>]*|\b\d{4}-(?:0[1-9]|1[012])(?:-[0-3]\d)?(?!\d)|(?:\+?1[ .-]?)?(?:\(\d{3}\)|\b\d{3})[ .-]?\d{3}-\d{4}\b|\b[A-Z]{2,10}-[A-Z]*\d[\w-]*\b/gu;
const educationNote = /(?:incomplete degree|never finished|did not finish|never graduated|not a (?:degree|certification)|(?:graduated|completed|degree)\s*:\s*(?:no|false)|no (?:college )?degree(?: (?:earned|awarded|completed|conferred))?|without (?:a )?degree|(?:did not|didn['’]t|never) (?:graduate|complete (?:the )?(?:degree|program))|(?:degree |program )?(?:incomplete|unfinished|not (?:yet )?(?:earned|awarded|completed|conferred)))/i;
const note = new RegExp(String.raw`\s*(?:[(\[]\s*` + educationNote.source + String.raw`\.?\s*[)\]]|[,;|:\p{Dash}]\s*` + educationNote.source + String.raw`)\s*(?=\.?$)`,'iu');
const credential = /\b(?:degree|bachelor|master|associate|doctorate|diploma|certificate|certification|[mb]\.?\s?(?:[sa]|sc|ba)|a\.?a|a\.s|ph\.?d|jd|phd|ged)\b/i;
const study = /\b(?:course\s*work|courses?|studied|studies in|classes in|attended|training in)\b|\b(?:school|college|institute|university|academy)$/i;
const aside = /\b(?:(?:did not|didn['’]t|never) (?:finish|complete|earn|obtain|receive)|no (?:[a-z]+ ){1,3}experience|not (?:yet )?(?:certified|licensed|qualified|proficient|eligible|a graduate|graduated|a (?:direct |perfect )?fit|provided|documented|confirmed)|(?:no|limited|insufficient|little|lack(?:s|ing)?(?: of)?|without) (?:a |any |the |formal |relevant |direct |professional |prior |college |required |hands[ -]on )*(?:experience|background|qualifications?|education|training|degree|diploma|certification|credentials?|evidence)|failed to (?:complete|graduate|obtain|earn)|dropped out|non[ -]?graduate|unverified|unconfirmed|unqualified|failed exam|unlicensed|underqualified|inexperienced|does not (?:meet|hold|have)|(?:do not|don['’]t|doesn['’]t) (?:hold|have) (?:a |any |the )?(?:degree|experience|diploma|credential|certification|license)|missing (?:evidence|credentials?|requirements?)|(?:private|internal|reviewer|agent|editorial|review) (?:note|review|gap|comment)s?|gap analysis|ats (?:score|verdict)|needs? verification|verification (?:required|pending))\b/i;
const range = /(\d[%kKmM]?|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?|\b[ap]\.?m\.?|\ue000d\d+\ue001)\s*\p{Dash}\s*(?=[$€£¥]?\d|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b|present\b|current\b|now\b|\ue000d)/giu;
const privateHeader = /^(?:[•*] )?(?:(?:private|internal|reviewer|editorial|review) (?:notes?|review)|gap analysis)\s*(?::|$)/i;
const standalone = new RegExp('^(?:I |candidate )?' + educationNote.source + '$','i');
export function withheldCredential(previous,following) {
  const label = following.trim().replace(/\s+/g,' ').replace(/^[•*()[\]\s]+|[()[\].\s]+$/g,'');
  return credential.test(previous) && standalone.test(label);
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
  const values = [];
  function hold(token) {
    values.push(token);
    return '\ue000' + (/^\d{4}-\d{2}/.test(token) ? 'd' : 'v') + (values.length - 1) + '\ue001';
  }
  // Escape the marker itself. User input cannot refer to a protected value.
  let line = source.trim().replace(/\ue000/g,hold).replace(literal,hold).replace(/\u00ad/g,'');
  if (exact.size) line = line.replace(/(?<![\p{L}\p{N}.'’_])[\p{L}\p{N}.'’_]+(?:\p{Dash}[\p{L}\p{N}.'’_]+)+/gu,
    token => exact.has(token) ? hold(token) : token.endsWith('.') && exact.has(token.slice(0,-1)) ? hold(token.slice(0,-1))+'.' : token);
  line = line.replace(/\s+/g,' ').replace(/^[\p{Dash}*]\s+/u,'• ').replace(/[\[(]\s*(?:work\s*)?site\s*[\])]/gi,'');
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
  if (!line || line === '•' || standalone.test(line) || aside.test(line) ||
      /\b(?:incomplete|unfinished) (?:degree|studies|program)|\b(?:degree|program) (?:incomplete|unfinished)|\b(?:never graduated|did not graduate|didn['’]t graduate|not (?:yet )?(?:earned|awarded|completed))\b/i.test(line) ||
      (credential.test(line) && educationNote.test(line))) return '';
  return line.replace(/\ue000[dv](\d+)\ue001/g,(_,i) => values[Number(i)]);
}

export function candidateProse(text, exact = new Set()) {
  if (typeof text !== 'string' || text.length > 200000) throw Error('Invalid document text');
  const lines = [];
  let last = -1, privateNote = false;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) { privateNote = false; lines.push(line); continue; }
    if (privateHeader.test(line.trim().replace(/\s+/g,' '))) privateNote = true;
    if (privateNote) continue;
    if (last >= 0 && withheldCredential(lines[last],line)) {
      lines.splice(last,1);
      last = -1;
      continue;
    }
    const clean = publicLine(line,exact);
    if (clean) { last = lines.length; lines.push(clean); }
  }
  return lines.join(text.includes('\r\n') ? '\r\n' : '\n');
}

// Never silently change an approved export. Report only line numbers and actions.
export function proseIssues(text, exact = new Set()) {
  const issues = [];
  text.split(/\r?\n/).forEach((line,index) => {
    if (!line.trim()) return;
    const clean = publicLine(line,exact);
    if (line.trim() !== clean || privateHeader.test(line.trim())) issues.push({line:index+1, code:clean ? 'wording' : 'private-review'});
  });
  return issues;
}

export function approvedProse(text, exact = new Set()) {
  if (typeof text !== 'string' || text.length > 200000) throw Error('Invalid document text');
  const issue = proseIssues(text,exact)[0];
  if (issue) throw Error('Review candidate wording on line ' + issue.line + ' before export.');
  return text;
}
