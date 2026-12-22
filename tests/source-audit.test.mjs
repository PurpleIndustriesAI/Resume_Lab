// Model: Astra 6.2. All fixtures are neutral and isolated.
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,realpathSync,rmSync,symlinkSync,linkSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';
import {auditSourceTree} from '../scripts/security-pii-audit.mjs';
const cli=fileURLToPath(new URL('../scripts/security-pii-audit.mjs',import.meta.url));
const w=(p,x)=>writeFileSync(p,x);
const counts=r=>Object.fromEntries(r.findings.map(x=>[x.code,x.count]));
function setup(t){
 const scratch=realpathSync(mkdtempSync(join(tmpdir(),'resume-lab-neutral-audit-')));
 t.after(()=>rmSync(scratch,{recursive:true,force:true}));
 const root=join(scratch,'Source');mkdirSync(root);
 return {scratch,root};
}
function symbolic(target,destination,type,t){
 try{symlinkSync(target,destination,type);return true;}
 catch(e){if(process.platform==='win32'&&['EPERM','ENOSYS'].includes(e.code)){t.skip('This Windows fixture cannot create symbolic links');return false;}throw e;}
}
test('neutral fictitious sources pass without printing any root or path', t=>{
 const {root}=setup(t);
 w(join(root,'safe.md'),'Neutral paper sample. Fictitious '+['sample','example.invalid'].join('@'));
 const r=auditSourceTree(root);
 assert.deepEqual(r.findings,[]);assert.equal(r.status,'PASS_STRUCTURAL_SCAN');
 assert(!JSON.stringify(r).includes(root));
});
test('domain allowlist uses the exact host and never prints matched values or filenames',t=>{
 const {root}=setup(t), mailbox=['invented','notexample.invalid'].join('@');
 const syntheticToken=['gh','p_', 'Z'.repeat(24)].join('');
 w(join(root,mailbox+'.txt'),mailbox+' '+syntheticToken+' '+['000','00','0000'].join('-'));
 const r=auditSourceTree(root);
 assert.deepEqual(counts(r),{email_address:2,secret_token:1,ssn_pattern:1});
 for(const forbidden of [mailbox,syntheticToken,root])assert(!JSON.stringify(r).includes(forbidden));
});
test('linked entries hold without following a separately held neutral fixture',t=>{
 const {scratch,root}=setup(t);
 const outside=join(scratch,'Separate');mkdirSync(outside);
 w(join(outside,'neutral.txt'),['marker','unlisted.invalid'].join('@'));
 if(!symbolic(outside,join(root,'link'),'dir',t))return;
 const r=auditSourceTree(root); assert.deepEqual(counts(r),{unsafe_path:1});assert.equal(r.bytesScanned,0);
});
test('linked root is refused before inspection',t=>{
 const {scratch,root}=setup(t);
 if(!symbolic(root,join(scratch,'Alias'),'dir',t))return;
 assert.deepEqual(counts(auditSourceTree(join(scratch,'Alias'))),{root_scope:1});
});
test('hardlinked file is neither read nor listed in output',t=>{
 const {scratch,root}=setup(t);
 const outside=join(scratch,'neutral.txt');w(outside,'separately held synthetic fixture');
 try{linkSync(outside,join(root,'copy.txt'));}
 catch(e){if(process.platform==='win32'&&e.code==='EPERM'){t.skip('This Windows fixture cannot create hardlinks');return;}throw e;}
 const r=auditSourceTree(root);assert.deepEqual(counts(r),{unsafe_entry_type:1});assert.equal(r.bytesScanned,0);
});
test('opaque or private formats require review instead of silently passing',t=>{
 const {root}=setup(t);
 for(const name of ['neutral.pdf','neutral.png','.env'])w(join(root,name),'Synthetic opaque fixture.');
 w(join(root,'unknown.txt'),Buffer.from([255,254,250]));
 w(join(root,'invalid.txt'),Buffer.from([0,10,21]));
 const r=auditSourceTree(root);
 assert.deepEqual(counts(r),{unreviewed_encoding:2,unreviewed_private_or_binary:3});
});
test('previously reviewed diagram name does not grant altered bytes admission',t=>{
 const {root}=setup(t);mkdirSync(join(root,'docs','assets'),{recursive:true});
 w(join(root,'docs','assets','workflow-loop-diagram.png'),'Synthetic changed image fixture.');
 assert.deepEqual(counts(auditSourceTree(root)),{diagram_changed:1});
});
test('workflow directory and excessive source size hold',t=>{
 const {root}=setup(t);mkdirSync(join(root,'.github','workflows'),{recursive:true});
 w(join(root,'large-neutral.txt'),Buffer.alloc(1024*1024+1,65));
 assert.deepEqual(counts(auditSourceTree(root)),{file_bound:1,workflow_present:1});
});
test('owner supplied denylist is bounded and never printed',t=>{
 const {root}=setup(t);
 const marker='SyntheticBlockMarker';w(join(root,'safe.txt'),'Sample '+marker+' content');
 const r=auditSourceTree(root,{denylist:marker});
 assert.deepEqual(counts(r),{custom_denylist:1});assert(!JSON.stringify(r).includes(marker));
 assert.deepEqual(counts(auditSourceTree(root,{denylist:'X'.repeat(4100)})),{denylist_bounds:1});
});
test('an unsupported argument cannot select another filesystem root',()=>{
 const r=spawnSync(process.execPath,[cli,'unsupported'],{encoding:'utf8',timeout:5000});
 assert.equal(r.status,1);assert.deepEqual(counts(JSON.parse(r.stdout)),{unexpected_arguments:1});assert.equal(r.stderr,'');
});
