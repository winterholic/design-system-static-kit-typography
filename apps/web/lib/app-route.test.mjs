import {test} from 'node:test';
import assert from 'node:assert/strict';
import {appOwner,appHref,routeOwner} from './app-route.mjs';
const local=appOwner==='typography'?'/materials/typography?system=work-finance-banking&view=specimen#preview':'/materials/foundations?category=spacing';
test('owned routes and render endpoints remain exactly same origin',()=>{
 assert.equal(appHref(local,{}),local);
 const render='/platform/render?r=abc&part=svg&k=components';
 assert.equal(appHref(render,{studio:'https://studio.example'}),render);
 assert.equal(appHref('#main',{}),'#main');
 assert.equal(appHref('/api/version',{}),'/api/version');
});
test('cross-app handoffs are explicit, fail closed, preserve path, query and fragment',()=>{
 const examples=[
 ['/materials/palettes?mode=dark','color'],
 ['/studio/assemble?type=work-finance-banking&typeScenario=erp#preview','studio'],
 ['/components/layout%3Atwo-column','layout'],
 ['/components/chart-preset%3Aerp-quarterly-revenue','data-viz'],
 ['/components?kind=purpose-family','components'],
 ['/docs/getting-started','developer'],
 [appOwner==='typography'?'/materials/foundations?category=icon':'/materials/typography?system=work-finance-banking',appOwner==='typography'?'foundations':'typography']
 ];
 for(const [path,owner] of examples){
  assert.equal(routeOwner(path),owner);
  assert.equal(appHref(path,{}),null);
  assert.equal(appHref(path,{[owner]:'https://owner.test'}),'https://owner.test'+path);
  assert.equal(appHref(path,{[owner]:'https://attacker.test/base'}),null);
 }
 for(const path of ['/unknown','//attacker.test/','https://attacker.test/','/\\attacker.test'])assert.equal(appHref(path,{studio:'https://studio.test'}),null);
});

test('corrected selected workbench owners and specialist detail precedence preserve exact query strings',()=>{
 const selected='/studio/foundations?material=spacing%3Acomfortable&mode=dark&device=390#preview';
 assert.equal(routeOwner(selected),'foundations');
 assert.equal(appHref(selected,{}),appOwner==='foundations'?selected:null);
 assert.equal(appHref(selected,{foundations:'https://foundation.test'}),appOwner==='foundations'?selected:'https://foundation.test'+selected);
 for(const [path,owner] of [
   ['/studio/layout-parts?component=container','layout'], ['/studio/layout-primitives?primitive=cluster','layout'],
   ['/studio/charts?kind=bar','data-viz'], ['/studio/purpose-recipes?recipe=dashboard','studio'],
   ['/components/component%3Acontainer?category=charts','layout'], ['/components/chart-preset%3Afoo?category=layouts','data-viz'],
   ['/components/component%3Abutton?kind=layout','components'],
 ]){assert.equal(routeOwner(path),owner);assert.equal(appHref(path,{}),null);assert.equal(appHref(path,{[owner]:'https://owner.test'}),'https://owner.test'+path);}
});
