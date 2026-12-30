import {test} from 'node:test';
import assert from 'node:assert/strict';
import {listPlatformMaterials,assembleDesign} from '@winterholic/design-system-static-kit/service';
import {SCENARIOS} from '../features/platform/type-scenarios.mjs';
test('the packed Core provides the 45 registered (41 original + 4 opt-in Korean webfont) type systems and actual selected scenario output',()=>{
 const catalog=listPlatformMaterials({kind:'type-system',limit:200});
 assert.ok(catalog.ok);
 assert.equal(catalog.value.items.length,45);
 assert.equal(new Set(catalog.value.items.map(i=>i.id)).size,45);
 const s=SCENARIOS.erp;
 const request={purpose:s.purpose,content:s.content,typeSystem:'type-system:work-finance-banking',mode:'light',candidates:1};
 const result=assembleDesign(request);
 assert.ok(result.ok,JSON.stringify(result.errors??[]));
 const output=result.value.candidates[0].value;
 assert.ok(output.html.includes('운영 현황'));
 assert.ok(output.css.includes('--kit-type'));
 assert.equal(JSON.stringify(assembleDesign(request).value.candidates[0].value),JSON.stringify(output));
});
