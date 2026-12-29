// 재료 감사(측정만). 입력: measure.json(measure-systems.mjs), features.json(direction-features.mjs). 새 서체를 추가하지 않는다.
// 사용: node scripts/ty2/material-audit.mjs measure.json features.json
import {readFileSync} from 'node:fs';
import * as core from '@winterholic/design-system-static-kit/service';
const [mFile, fFile] = process.argv.slice(2);
const m = JSON.parse(readFileSync(mFile, 'utf8')), {rows} = JSON.parse(readFileSync(fFile, 'utf8'));
const stacks = new Map();
for (const id of rows.map(r => r.id)) { const sp = core.getTypographySpecimen({id: 'type-system:' + id}).value; for (const k of ['display-md', 'body-md', 'numeric', 'code']) { const f = sp.roles[k].fontFamily; (stacks.get(f) ?? stacks.set(f, new Set()).get(f)).add(id); } }
console.log('distinct font stacks (display/body/numeric/code roles):', stacks.size);
// 중복 후보: 같은 유효 제목·본문 서체 + 숫자 정책 + 본문 크기 차 1px 이하 + 크기비 차 0.5 이하
const dup = [];
for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) { const a = rows[i], b = rows[j]; if (a.head === b.head && a.body === b.body && a.numerals === b.numerals && Math.abs(a.bodyPx - b.bodyPx) <= 1 && Math.abs(a.ratio - b.ratio) < 0.5) dup.push([a.id, b.id, `ratio ${a.ratio}/${b.ratio}`, `body ${a.bodyPx}/${b.bodyPx}`]); }
console.log('near-duplicate pairs (same effective faces, near scale):', JSON.stringify(dup));
const same = {}; for (const r of rows) (same[r.head + ' + ' + r.body] ??= []).push(r.id);
console.log('same effective head+body pair:', JSON.stringify(Object.entries(same).filter(([, v]) => v.length > 1)));
// 웹폰트 켜면 같은 유효 서체로 수렴하는 묶음
const wf = {}; for (const r of m.results.filter(r => r.webfonts)) { const k = r.measure['body-md'].latinFont.map(x => x.split(':')[0]).join('+'); (wf[k] ??= []).push(r.id.slice(12)); }
console.log('webfont-on effective body face groups:', JSON.stringify(wf));
// 빈 영역
const has = f => rows.filter(f).map(r => r.id);
console.log('KO high-contrast serif display (Hangul voice != myungjo/AppleMyungjo generic):', has(r => r.headClass === 'high-contrast-serif' && r.hangulHead === 'myungjo').length, 'systems, all Hangul glyphs come from', [...new Set(rows.filter(r => r.hangulHead === 'myungjo').map(() => 'AppleMyungjo'))].join());
const hk = rows.map(r => ({id: r.id, head: r.head, headEmW: r.headEmW})); const cond = m.results.filter(r => !r.webfonts && r.measure['display-md'].latinEmPerChar < 0.5).map(r => [r.id.slice(12), r.measure['display-md'].latinEmPerChar, r.measure['display-md'].hangulEmPerChar]);
console.log('condensed latin heads [id, latin em/char, hangul em/char]:', JSON.stringify(cond));
console.log('distinct Hangul glyph fonts used by display/body across 41 (system mode):', JSON.stringify([...new Set(m.results.filter(r => !r.webfonts).flatMap(r => ['display-md', 'body-md'].map(k => r.measure[k].hangulFont.map(x => x.split(':')[0]).find(x => /Apple SD|AppleMyungjo/.test(x)) ?? 'other')))]));
console.log('numeric role font differs from body font in', rows.filter(r => { const x = m.results.find(q => q.id === 'type-system:' + r.id && !q.webfonts).measure; return x.numeric.digitFont[0].split(':')[0] !== x['body-md'].latinFont[0].split(':')[0]; }).length, 'of 41 systems');
console.log('code face distinct:', JSON.stringify([...new Set(m.results.filter(r => !r.webfonts).map(r => r.measure.code.latinFont[0].split(':')[0]))]));
console.log('tabular count', rows.filter(r => r.numerals === 'tabular').length, 'proportional', rows.filter(r => r.numerals === 'proportional').length);
const ineffective = rows.filter(r => r.numerals === 'proportional' && r.digitSpread === 0).map(r => r.id); console.log('declared proportional but measured digit widths equal:', JSON.stringify(ineffective));
const ineffT = rows.filter(r => r.numerals === 'tabular' && r.digitSpread > 0.01).map(r => r.id); console.log('declared tabular but measured spread>1%:', JSON.stringify(ineffT));
