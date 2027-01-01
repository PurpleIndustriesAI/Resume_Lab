/* Astra independent fictional distinct award custody. */
import test from 'node:test';import assert from 'node:assert/strict';
import {generate} from '../public/engine.mjs';
import {docx} from '../public/export.mjs';
import {renderEditions} from '../public/design-studio.mjs';
const job={title:'Fictional role',requirements:[]};
const profile={displayName:'Example',summary:'Bachelor of Arts, Master of Science',evidence:[{id:'degree',statement:'Bachelor of Arts',category:'credential',status:'verified',publicSafe:true,terms:[],credential:{kind:'degree',status:'earned',source_ref:'fictional'}}]};
test('one earned degree does not establish a second distinct degree on same line',()=>{
 const d=generate(job,profile);const outputs=[d,new TextDecoder().decode(docx(d,'ats')),new TextDecoder().decode(docx(d,'visual')),...renderEditions(d).map(x=>x.html)];
 for(const out of outputs){assert.match(out,/Bachelor of Arts/);assert.doesNotMatch(out,/Master of Science/);}
});
test('exact separately supported degree remains',()=>{assert.match(generate(job,{...profile,summary:'Bachelor of Arts'}),/Bachelor of Arts/);});
