#!/usr/bin/env node
// Model: Astra 6.2. Bounded source custody audit. Outputs only stable counters.
import {createHash} from 'node:crypto';
import {closeSync,constants,fstatSync,lstatSync,opendirSync,openSync,readSync,realpathSync} from 'node:fs';
import {dirname,join,relative,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const ROOT=dirname(dirname(fileURLToPath(import.meta.url)));
const MAX_FILE=1024*1024, MAX_TOTAL=8*MAX_FILE, MAX_ENTRIES=2000, MAX_DEPTH=14;
const SKIP=new Set(['.git','node_modules','target','__pycache__']);
const DOMAIN=new Set(['example.com','example.org','example.net','example.test','example.invalid','users.noreply.github.com','noreply.github.com']);
const SYNTHETIC_USER=new Set(['candidate','example','user','alice','alex','demo']);
const DIAGRAM='docs/assets/workflow-loop-diagram.png';
const DIAGRAM_SHA256='1aff1594a42073b40ec3b36bde1f2a3d6f1eb5df38a0329018f33ba657949152';
const SOURCE_AUDIT='scripts/security-pii-audit.mjs';
const PRIVATE_FILE=/^(?:\.env(?:\..*)?|identity\.(?:json|txt)|id_(?:rsa|ed25519)(?:\..*)?|credentials(?:\..*)?)$/iu;
const BINARY=/\.(?:pdf|docx?|zip|tar|gz|7z|rar|png|jpe?g|webp|svgz|ico|exe|dll|dmg|msi|p12|pfx|pem|key|sqlite|db)$/iu;
const TEST_PATTERNS=[
 ['email_address', /[A-Za-z0-9._%+-]+@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, m=>DOMAIN.has(m[1].toLowerCase())],
 ['local_user_path', /[A-Za-z]:\\Users\\([A-Za-z0-9._-]+)|\/(?:Users|home)\/([A-Za-z0-9._-]+)(?=\/)/gi, m=>SYNTHETIC_USER.has((m[1]||m[2]).toLowerCase())],
 ['private_key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g, ()=>false],
 ['secret_token', /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9]{24,}|AKIA[0-9A-Z]{16})\b/g, ()=>false],
 ['ssn_pattern', /\b\d{3}-\d{2}-\d{4}\b/g, ()=>false]
];
const coreIdentity=s=>[s.dev,s.ino,s.mode,s.nlink,s.size,s.mtimeNs,s.ctimeNs].join(':');

function checkRoot(input){
 const root=resolve(input);
 if(!lstatSync(root).isDirectory()||realpathSync(root)!==root)return null;
 return root;
}
function sameNamed(path,root){
 const physical=realpathSync(path);
 return physical===path&&relative(root,physical)!=='..'&&!relative(root,physical).startsWith('..'+(process.platform==='win32'?'\\':'/'));
}
function readBounded(path,s,root){
 if(!s.isFile()||s.nlink!==1n||s.size>BigInt(MAX_FILE)||!sameNamed(path,root))throw new Error('scope');
 const fd=openSync(path,constants.O_RDONLY|(constants.O_NOFOLLOW??0)|(constants.O_NONBLOCK??0));
 try{
  if(coreIdentity(fstatSync(fd,{bigint:true}))!==coreIdentity(s))throw new Error('changed');
  const buf=Buffer.alloc(Number(s.size));
  let total=0;
  while(total<buf.length){
   const got=readSync(fd,buf,total,buf.length-total,total);
   if(!got)throw new Error('short');
   total+=got;
  }
  if(coreIdentity(fstatSync(fd,{bigint:true}))!==coreIdentity(s)||
    coreIdentity(lstatSync(path,{bigint:true}))!==coreIdentity(s)||!sameNamed(path,root))throw new Error('changed');
  return buf;
 }finally{closeSync(fd);}
}

export function auditSourceTree(path, {denylist=''}={}){
 const counts=new Map();let entries=0,bytes=0,halt=false;
 const flag=code=>counts.set(code,(counts.get(code)||0)+1);
 const preview=()=>{
  const findings=[...counts].sort(([a],[b])=>a.localeCompare(b,'en')).map(([code,count])=>({code,count}));
  return {status:findings.length?'HOLD':'PASS_STRUCTURAL_SCAN',findings,entriesScanned:entries,bytesScanned:bytes};
 };
 let root;
 try{root=checkRoot(path);}catch{flag('root_unavailable');return preview();}
 if(!root){flag('root_scope');return preview();}
 if(typeof denylist!=='string'||denylist.length>4096){flag('denylist_bounds');return preview();}
 const terms=denylist.split(',').map(t=>t.trim()).filter(Boolean);
 if(terms.length>40||terms.some(t=>t.length>100)){flag('denylist_bounds');return preview();}
 const patterns=[...TEST_PATTERNS];
 if(terms.length){
  const sources=terms.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  patterns.push(['custom_denylist',new RegExp(`(?:${sources.join('|')})`,'giu'),()=>false]);
 }
 function walk(dir,depth){
  if(halt)return;
  if(depth>MAX_DEPTH){flag('depth_bound');return;}
  let d;
  try{
   if(!sameNamed(dir,root)||!lstatSync(dir).isDirectory()){flag('unsafe_path');return;}
   d=opendirSync(dir);
   for(let entry;!halt&&(entry=d.readSync());){
    if(SKIP.has(entry.name))continue;
    if(++entries>MAX_ENTRIES){flag('inventory_bound');halt=true;break;}
    const target=join(dir,entry.name);
    const rel=relative(root,target).replace(/\\/g,'/');
    let s;
    try{s=lstatSync(target,{bigint:true});}catch{flag('unreadable_entry');continue;}
    if(s.isSymbolicLink()||!sameNamed(target,root)){flag('unsafe_path');continue;}
    // Paths are examined as data too, but never emitted.
    if(/[\u0000-\u001f\u007f]/u.test(entry.name)){flag('unsafe_name');continue;}
    for(const [code,rx,allow] of patterns){
     rx.lastIndex=0;
     for(const hit of entry.name.matchAll(rx)){if(!allow(hit))flag(code);}
    }
    if(rel==='.github/workflows'){flag('workflow_present');continue;}
    if(s.isDirectory()){walk(target,depth+1);continue;}
    if(!s.isFile()||s.nlink!==1n){flag('unsafe_entry_type');continue;}
    if(PRIVATE_FILE.test(entry.name)||(rel!==DIAGRAM&&BINARY.test(entry.name))){flag('unreviewed_private_or_binary');continue;}
    if(rel===SOURCE_AUDIT)continue;
    if(s.size>BigInt(MAX_FILE)){flag('file_bound');continue;}
    if(bytes+Number(s.size)>MAX_TOTAL){flag('tree_byte_bound');halt=true;break;}
    let data;
    try{data=readBounded(target,s,root);}catch{flag('unreadable_entry');continue;}
    bytes+=data.length;
    if(rel===DIAGRAM){
     if(createHash('sha256').update(data).digest('hex')!==DIAGRAM_SHA256)flag('diagram_changed');
     continue;
    }
    let text;
    try{text=new TextDecoder('utf-8',{fatal:true}).decode(data);}catch{flag('unreviewed_encoding');continue;}
    if(text.includes('\u0000')){flag('unreviewed_encoding');continue;}
    for(const [code,rx,allow] of patterns){
     rx.lastIndex=0;
     for(const hit of text.matchAll(rx)){if(!allow(hit))flag(code);}
    }
   }
  }catch{flag('unreadable_entry');}
  finally{if(d)try{d.closeSync();}catch{flag('unreadable_entry');}}
 }
 walk(root,0);
 return preview();
}

const invoked=process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url;
if(invoked){
 const r=process.argv.length===2?auditSourceTree(ROOT,{denylist:process.env.PII_AUDIT_DENYLIST||''}):
  {status:'HOLD',findings:[{code:'unexpected_arguments',count:1}],entriesScanned:0,bytesScanned:0};
 console.log(JSON.stringify(r));
 if(r.status==='HOLD')process.exitCode=1;
}
