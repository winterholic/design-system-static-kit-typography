import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {listPlatformMaterials, getTypographySpecimen} from '@winterholic/design-system-static-kit/service';
import {DIRECTIONS, KOREAN_WEBFONT_SYSTEMS} from '../features/typography/directions.mjs';

const evidence = JSON.parse(readFileSync(new URL('../features/typography/direction-evidence.json', import.meta.url), 'utf8'));
const ids = new Set(listPlatformMaterials({kind: 'type-system', limit: 200}).value.items.map(item => item.id.slice('type-system:'.length)));

test('type directions point only at registered Core type systems and never repeat a representative', () => {
  assert.ok(DIRECTIONS.length >= 6 && DIRECTIONS.length <= 9);
  assert.equal(new Set(DIRECTIONS.map(d => d.id)).size, DIRECTIONS.length);
  assert.equal(new Set(DIRECTIONS.map(d => d.system)).size, DIRECTIONS.length);
  for (const d of DIRECTIONS) {
    assert.ok(ids.has(d.system), d.system);
    for (const n of [...d.near, ...(d.collapsesTo ?? [])]) assert.ok(ids.has(n), n);
    assert.ok(getTypographySpecimen({id: `type-system:${d.system}`, ...(d.webfonts ? {webfonts: true} : {})}).ok);
  }
});

test('every pair of directions differs on at least 3 measured structural axes (evidence fixture)', () => {
  assert.deepEqual(evidence.ids, DIRECTIONS.map(d => d.id));
  evidence.matrix.forEach((row, i) => row.forEach((v, j) => { if (i !== j) assert.ok(v >= 3, `${evidence.ids[i]} vs ${evidence.ids[j]} = ${v}`); }));
  for (const rep of evidence.reps) assert.equal(rep.system, DIRECTIONS.find(d => d.id === rep.id).system);
});

test('a webfont direction is only the one whose Core specimen really offers a webfont', () => {
  for (const d of DIRECTIONS.filter(d => d.webfonts)) assert.equal(getTypographySpecimen({id: `type-system:${d.system}`, webfonts: true}).value.webfont.available, true);
});

test('Korean webfont systems are the registered opt-in Core systems with a real multi-file webfont, kept apart from measured directions', () => {
  const items = listPlatformMaterials({kind: 'type-system', limit: 200}).value.items;
  assert.deepEqual(KOREAN_WEBFONT_SYSTEMS.map(d => d.system).sort(), items.filter(i => (i.tags ?? []).includes('opt-in')).map(i => i.id.slice('type-system:'.length)).sort());
  for (const d of KOREAN_WEBFONT_SYSTEMS) {
    assert.equal(d.webfonts, true);
    assert.equal(DIRECTIONS.some(x => x.system === d.system), false, d.system);
    const webfont = getTypographySpecimen({id: `type-system:${d.system}`, webfonts: true}).value.webfont;
    assert.equal(webfont.available, true);
    assert.ok(webfont.families.every(f => f.files.length >= 2), d.system);
    assert.equal(getTypographySpecimen({id: `type-system:${d.system}`}).value.webfont.active, false);
  }
});
