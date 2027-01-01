import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareProse} from '../public/prose-policy.mjs';
import {auditText} from '../public/final-review.mjs';
test('discretionary punctuation and detached narration block',()=>{
 for(const text of ['hands-on work','Work — results','2020 – 2024','2020-2024','HIGH-VOLUME work','The candidate reported progress','Did not graduate']) assert.equal(auditText(text).blocked,true,text);
});
test('exact terms and required disclosure remain intact',()=>{
 const text='RTX-5080, Wi-Fi, a-b@example.com, 555-123-4567, https://example.com/a-b';
 assert.equal(prepareProse(text,['Wi-Fi']),text);
 assert.equal(auditText(text,['Wi-Fi']).blocked,false);
});
test('safe draft changes do not invent facts',()=>{
 assert.equal(prepareProse('Built hands-on projects, 2020 - 2024'),'Built hands on projects, 2020 to 2024');
 assert.equal(prepareProse('Did not graduate'),'Did not graduate');
});
