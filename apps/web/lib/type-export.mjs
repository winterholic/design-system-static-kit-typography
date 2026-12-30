// 서체 시스템과 프리셋을 CSS 변수, JSON 토큰, DTCG JSON으로 내보낸다.
// 값은 Core(getTypographySpecimen, getTypePresets) 결과를 문자열로 옮기기만 하고, 크기·굵기·행간을 다시 계산하거나 보정하지 않는다.

export const TYPE_EXPORT_SCHEMA = 'static-kit/type-export/1';
const PROPS = ['fontFamily', 'size', 'weight', 'lineHeight', 'trackingEm'];
export const CSS_PROP_NAMES = {fontFamily: 'font-family', size: 'size', weight: 'weight', lineHeight: 'line-height', trackingEm: 'letter-spacing'};

/** Core 서체 시스템 Specimen(웹폰트 켠/끈 상태)을 내보내기 입력으로 고른다.
 * @param {any} specimen getTypographySpecimen(...).value */
export function specimenSource(specimen) {
  return {
    kind: 'type-system', id: specimen.id, label: specimen.label,
    meta: {contexts: specimen.contexts, family: specimen.family, facePairing: specimen.facePairing, roleScale: specimen.roleScale, density: specimen.density, numerals: specimen.numerals},
    roles: specimen.roles, webfont: specimen.webfont,
  };
}

/** Core 서체 프리셋(getTypePresets 항목)을 내보내기 입력으로 고른다. 번들 웹폰트는 없다.
 * @param {any} preset getTypePresets(...).value.presets[i] */
export function presetSource(preset) {
  return {
    kind: 'type-preset', id: preset.id, label: preset.label,
    meta: {context: preset.context, density: preset.density, engine: preset.engine},
    roles: preset.roles, webfont: {available: false, active: false, css: '', families: []},
  };
}

const roleEntries = source => Object.entries(source.roles);
const varName = (role, prop) => `--type-${role}-${CSS_PROP_NAMES[prop]}`;
export const trackingValue = value => `${value ?? 0}em`;

function fontNotes(source) {
  const fonts = source.webfont?.families ?? [];
  if (!fonts.length) return [];
  return [
    '번들 웹폰트 라이선스',
    ...fonts.map(f => `- ${f.family}: ${f.license} · 파일 ${(f.files?.length ? f.files : [{file: f.file}]).map(x => x.file).join(', ')} · 원본 ${f.source}`),
    '글꼴 파일은 라이선스 문구와 함께 배포해야 합니다. 이 Lab의 /fonts/<파일> 경로에서 내려받을 수 있습니다.',
  ];
}

/** :root 에 놓을 CSS 변수. 웹폰트가 켜져 있으면 Core 가 만든 @font-face 를 그대로 앞에 붙인다.
 * @param {ReturnType<typeof specimenSource>} source */
export function toCss(source) {
  const notes = fontNotes(source);
  const head = [`/* ${source.label} · ${source.id} · Core 서체 출력 그대로 */`, ...(notes.length ? ['/*', ...notes.map(line => ` * ${line}`), ' */'] : [])];
  const face = source.webfont?.active && source.webfont.css ? [source.webfont.css] : [];
  const lines = roleEntries(source).flatMap(([role, spec]) => PROPS.filter(prop => spec[prop] !== undefined).map(prop => `  ${varName(role, prop)}: ${prop === 'trackingEm' ? trackingValue(spec[prop]) : spec[prop]};`));
  return [...head, ...face, ':root {', ...lines, '}'].join('\n') + '\n';
}

/** Core 역할 값을 키 이름 그대로 담은 JSON 토큰.
 * @param {ReturnType<typeof specimenSource>} source */
export function toJsonTokens(source) {
  return {
    schema: TYPE_EXPORT_SCHEMA, source: {kind: source.kind, id: source.id, label: source.label, ...source.meta},
    webfonts: {active: Boolean(source.webfont?.active), css: source.webfont?.active ? source.webfont.css : '', families: source.webfont?.active ? source.webfont.families : []},
    roles: source.roles,
  };
}

/** 쉼표로 나뉜 font-family 스택을 DTCG fontFamily 배열로 쪼갠다. 따옴표 안의 쉼표는 지키지 않아도 되는 Core 형식이다. */
export function parseFontStack(stack) {
  return String(stack).split(',').map(name => name.trim().replace(/^"(.*)"$/, '$1')).filter(Boolean);
}

/** DTCG 2025 서식의 typography 합성 토큰. 단위를 바꿔야 하는 값은 Core 원본을 `$extensions`에 함께 둔다.
 * @param {ReturnType<typeof specimenSource>} source */
export function toDtcg(source) {
  const typography = Object.fromEntries(roleEntries(source).map(([role, spec]) => [role, {
    $type: 'typography',
    $value: {
      fontFamily: parseFontStack(spec.fontFamily),
      // 크기는 Core 의 clamp() 값이 원본이라 DTCG 치수로는 데스크톱 px 만 옮긴다. 프리셋은 px 값이 없어 원본 문자열을 둔다.
      fontSize: spec.sizePx ? {value: spec.sizePx.desktop, unit: 'px'} : spec.size,
      fontWeight: spec.weight, letterSpacing: {value: spec.trackingEm ?? 0, unit: 'em'}, lineHeight: spec.lineHeight,
    },
    $extensions: {'com.static-kit.core-type-role': spec},
  }]));
  return {
    $schema: 'https://design-tokens.github.io/community-group/format/',
    $description: `${source.label} (${source.id}). letterSpacing 은 Core 의 trackingEm 값을 em 단위로 그대로 둡니다.`,
    $extensions: {'com.static-kit.type-export': {schema: TYPE_EXPORT_SCHEMA, kind: source.kind, id: source.id, ...source.meta}},
    typography,
  };
}

export const EXPORT_FORMATS = [
  {id: 'css', label: 'CSS 변수', file: source => `${slug(source)}-type.css`, mime: 'text/css', build: toCss},
  {id: 'json', label: 'JSON 토큰', file: source => `${slug(source)}-type.json`, mime: 'application/json', build: source => JSON.stringify(toJsonTokens(source), null, 2) + '\n'},
  {id: 'dtcg', label: 'DTCG JSON', file: source => `${slug(source)}-type.dtcg.json`, mime: 'application/json', build: source => JSON.stringify(toDtcg(source), null, 2) + '\n'},
];
const slug = source => String(source.id).replace(/^[a-z-]+:/, '').replace(/[^a-z0-9-]+/gi, '-');
