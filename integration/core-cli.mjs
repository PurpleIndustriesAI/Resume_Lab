// stdin/stdout only; no network, subprocesses, persistence or shell interpretation.
import {pathToFileURL} from 'node:url';
import {suggestEdits} from '../public/humanizer.mjs';
import {generate,evaluate} from '../public/engine.mjs';
import {propose,mapTerms} from '../public/intake.mjs';
export function dispatch(req){
 if(req?.version!==1||typeof req.requestId!=='string'||!(/^[a-zA-Z0-9_\-]{1,80}$/).test(req.requestId))throw Error('Invalid envelope');
 const {operation,payload:p={}}=req;let result;
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Invalid payload');
 switch(operation){case 'humanize-preview':result=suggestEdits(p.text,p.options);break;case 'propose':if(Object.hasOwn(p,'segments')&&Object.hasOwn(p,'text'))throw Error('Choose exactly one source container');result=propose(Object.hasOwn(p,'segments')?p.segments:p.text,p.kind);break;case 'map':result=mapTerms(p.job,p.profile);break;case 'generate':result=generate(p.job,p.profile);break;case 'evaluate':result=evaluate(p.job,p.profile,p.resume,p.review);break;default:throw Error('Unsupported operation');}
 return {version:1,requestId:req.requestId,status:'OK',result,sideEffects:false};
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
 let s='',bytes=0;const decoder=new TextDecoder('utf-8',{fatal:true});
 try{
  for await(const c of process.stdin){bytes+=c.length;if(bytes>1000000)throw Error('Request too large');s+=decoder.decode(c,{stream:true});}
  s+=decoder.decode();process.stdout.write(JSON.stringify(dispatch(JSON.parse(s)))+'\n');
 }catch{process.stdout.write(JSON.stringify({version:1,status:'ERROR',error:'Invalid or unsupported request',sideEffects:false})+'\n');process.exitCode=1;}
}
