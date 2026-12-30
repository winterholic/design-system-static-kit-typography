import test from 'node:test';
import assert from 'node:assert/strict';
import {listPlatformMaterials, getTypographySpecimen, getTypePresets} from '@winterholic/design-system-static-kit/service';
import {CSS_PROP_NAMES, EXPORT_FORMATS, parseFontStack, presetSource, specimenSource, toCss, toDtcg, toJsonTokens, trackingValue} from './type-export.mjs';

const systemIds = listPlatformMaterials({kind: 'type-system', limit: 200}).value.items.map(item => item.id);
const presets = getTypePresets({}).value.presets;

/** 내보낸 CSS 변수를 다시 읽어 역할별 맵으로 만든다. */
function readVars(css) {
  const vars = {};
  for (const [, role, prop, value] of css.matchAll(/^ {2}--type-(.+?)-(font-family|size|weight|line-height|letter-spacing): (.*);$/gm)) (vars[role] ??= {})[prop] = value;
  return vars;
}

test('CSS variables for every registered type system equal the Core Specimen role values, with and without webfonts', () => {
  assert.equal(systemIds.length, 45);
  for (const id of systemIds) for (const webfonts of [false, true]) {
    const specimen = getTypographySpecimen({id, ...(webfonts ? {webfonts: true} : {})}).value;
    const vars = readVars(toCss(specimenSource(specimen)));
    assert.deepEqual(Object.keys(vars), Object.keys(specimen.roles), id);
    assert.equal(Object.keys(vars).length, 27);
    for (const [role, spec] of Object.entries(specimen.roles)) {
      assert.equal(vars[role]['font-family'], spec.fontFamily, `${id} ${role}`);
      assert.equal(vars[role].size, spec.size);
      assert.equal(vars[role].weight, String(spec.weight));
      assert.equal(vars[role]['line-height'], String(spec.lineHeight));
      assert.equal(vars[role]['letter-spacing'], trackingValue(spec.trackingEm));
    }
  }
});

test('JSON tokens are the Core roles unchanged and DTCG values map the same fields', () => {
  for (const id of systemIds) {
    const specimen = getTypographySpecimen({id, webfonts: true}).value;
    const source = specimenSource(specimen);
    const json = toJsonTokens(source);
    assert.deepEqual(json.roles, specimen.roles);
    assert.equal(json.source.facePairing.id, specimen.facePairing.id);
    const dtcg = toDtcg(source);
    assert.deepEqual(Object.keys(dtcg.typography), Object.keys(specimen.roles));
    for (const [role, spec] of Object.entries(specimen.roles)) {
      const token = dtcg.typography[role];
      assert.equal(token.$type, 'typography');
      assert.deepEqual(token.$value.fontFamily, parseFontStack(spec.fontFamily));
      assert.deepEqual(token.$value.fontSize, {value: spec.sizePx.desktop, unit: 'px'});
      assert.equal(token.$value.fontWeight, spec.weight);
      assert.equal(token.$value.lineHeight, spec.lineHeight);
      assert.deepEqual(token.$value.letterSpacing, {value: spec.trackingEm, unit: 'em'});
      assert.deepEqual(token.$extensions['com.static-kit.core-type-role'], spec);
    }
  }
});

test('bundled webfonts export Core @font-face verbatim with license notes; system-only fonts export none', () => {
  let withFonts = 0;
  for (const id of systemIds) {
    const on = getTypographySpecimen({id, webfonts: true}).value;
    const css = toCss(specimenSource(on));
    if (on.webfont.available) {
      withFonts += 1;
      assert.ok(css.includes(on.webfont.css), id);
      for (const family of on.webfont.families) {
        assert.ok(css.includes(`${family.family}: ${family.license}`), id);
        assert.ok(css.includes(family.file) && css.includes(family.source));
      }
      assert.ok(css.indexOf('@font-face') < css.indexOf(':root'));
    } else {
      assert.ok(!css.includes('@font-face') && !css.includes('라이선스'), id);
    }
    const off = getTypographySpecimen({id}).value;
    assert.ok(!toCss(specimenSource(off)).includes('@font-face'), `${id} webfonts off`);
  }
  assert.ok(withFonts > 0);
});

test('legacy type presets export their Core roles and never claim webfonts', () => {
  assert.ok(presets.length >= 4);
  for (const preset of presets) {
    const source = presetSource(preset);
    const vars = readVars(toCss(source));
    assert.deepEqual(Object.keys(vars), Object.keys(preset.roles));
    for (const [role, spec] of Object.entries(preset.roles)) {
      assert.equal(vars[role].size, spec.size);
      assert.equal(vars[role]['font-family'], spec.fontFamily);
      assert.equal(vars[role]['letter-spacing'], trackingValue(spec.trackingEm));
    }
    assert.deepEqual(toJsonTokens(source).roles, preset.roles);
    assert.equal(toDtcg(source).typography[Object.keys(preset.roles)[0]].$value.fontSize, Object.values(preset.roles)[0].size);
    assert.ok(!toCss(source).includes('@font-face'));
  }
});

test('download builders produce parseable JSON files with stable names', () => {
  const source = specimenSource(getTypographySpecimen({id: systemIds[0], webfonts: true}).value);
  for (const format of EXPORT_FORMATS) {
    const body = format.build(source);
    if (format.id !== 'css') assert.doesNotThrow(() => JSON.parse(body));
    assert.match(format.file(source), /^[a-z0-9-]+-type(\.dtcg)?\.(css|json)$/);
  }
  assert.deepEqual(Object.keys(CSS_PROP_NAMES), ['fontFamily', 'size', 'weight', 'lineHeight', 'trackingEm']);
});
