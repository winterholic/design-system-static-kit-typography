import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ownerHref} from './owner-url.mjs';
test('cross-app handoff fails closed when owner not configured or invalid',()=>{
 for(const origin of [null,'','http://evil.test','https://user@owner.test','https://owner.test/base','https://owner.test/?x=1','https://owner.test/#id','javascript:alert(1)'])assert.equal(ownerHref(origin,'/studio/assemble'),null);
 assert.equal(ownerHref('https://owner.test','//evil.test/path'),null);
});
test('owner handoff preserves existing path, query, hash and local loopback test origin',()=>{
 const route='/studio/assemble?palette=static-kit&set=soft&mode=dark#preview';
 assert.equal(ownerHref('https://studio.example',route),'https://studio.example'+route);
 assert.equal(ownerHref('http://127.0.0.1:3334',route),'http://127.0.0.1:3334'+route);
});
