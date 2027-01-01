// Applicant prose policy. Source evidence and required answers remain unchanged.
export const PROSE_POLICY_VERSION='1.0';
const exact=String.raw`https?://[^\s<>]+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|(?<!\w)(?:\+?\d{1,3}[- ])?\(?\d{3}\)?[- ]\d{3}-\d{4}(?!\w)|\b(?=[A-Z0-9-]*[A-Z])(?=[A-Z0-9-]*\d)[A-Z0-9]+(?:-[A-Z0-9]+)+\b`;
const dash=/[-\u00ad\u2010-\u2015\u2212\ufe58\ufe63\uff0d]/u;
const pov=/\b(?:the |this )?(?:owner|requester|user|candidate|applicant) (?:reported|said|stated|confirmed|asked|claims?|has|is|was|worked|developed|built|managed|led|completed)\b/i;
const education=/\b(?:did not graduate|didn't graduate|no degree|did not earn a degree|degree not completed)\b/i;
const compounds=['hands-on','end-to-end','cross-functional','high-volume','full-time','part-time','customer-facing','real-time','on-site','cloud-based','role-specific','self-paced','results-driven','detail-oriented','problem-solving','well-documented'];
const escape=s=>s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
function segments(text,terms=[]){
 const safe=(Array.isArray(terms)?terms:[]).filter(t=>typeof t==='string'&&t.length>0&&t.length<=100&&!t.includes('\n')).slice(0,200).sort((a,b)=>b.length-a.length);
 const pattern=new RegExp(exact+safe.map(t=>'|(?<!\\w)'+escape(t)+'(?!\\w)').join(''),'gu');
 let end=0;const result=[];
 for(const m of text.matchAll(pattern)){result.push([false,text.slice(end,m.index)],[true,m[0]]);end=m.index+m[0].length;}
 result.push([false,text.slice(end)]);return result;
}
export function prepareProse(text,terms=[]){
 return segments(String(text??''),terms).map(([protectedText,part])=>{
  if(protectedText)return part;
  part=part.replace(/\b(\d{4})\s*[-\u2010-\u2015]\s*(\d{4}|Present)\b/gi,'$1 to $2');
  for(const phrase of compounds)part=part.replace(new RegExp('\\b'+escape(phrase)+'\\b','gi'),m=>m.replaceAll('-',' '));
  return part;
 }).join('');
}
export function proseFindings(text,terms=[]){
 const visible=segments(text,terms).filter(([protectedText])=>!protectedText).map(([,part])=>part).join(' ');
 return [
 ['discretionary-dash',dash,'Rewrite authored dash punctuation; keep exact identifiers and required text.'],
 ['detached-perspective',pov,'Write in the applicant voice using verified facts; keep provenance in private review.'],
 ['education-deficit',education,'State supported education positively; retain material status in required answers and private review.']
 ].filter(([,pattern])=>pattern.test(visible)).map(([code,,message])=>({code,severity:'block',message}));
}
