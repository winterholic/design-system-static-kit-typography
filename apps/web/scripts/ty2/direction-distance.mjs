// 방향 대표 9개의 구조축 차이 행렬. 두 방향이 구조축 3개 이상 다르면 별도 방향으로 센다. 기준은 이 스크립트에 고정하고, 통과 못 하면 개수에서 뺀다.
// 사용: node scripts/ty2/direction-distance.mjs features.json features-wf.json out.json
import {readFileSync, writeFileSync} from 'node:fs';
import {DIRECTIONS} from '../../features/typography/directions.mjs';
const [featFile, outFile] = process.argv.slice(2);
const {rows, wfRows} = JSON.parse(readFileSync(featFile, 'utf8'));
// 구조축: 짝 구조(제목 계열 + 본문 계열), 한글 목소리(제목/본문), 폭, 숫자, 크기비, 읽기/UI 본문, 제목 굵기, 문자 경계 유무.
const AXES = ['headClass', 'bodyClass', 'hangulHead', 'hangulBody', 'widthBucket', 'numerals', 'ratioBucket', 'readBucket', 'weightBucket', 'scriptSplit'];
const repOf = d => (d.webfonts ? wfRows : rows).find(r => r.id === d.system);
const reps = DIRECTIONS.map(d => ({d, r: repOf(d)}));
const matrix = reps.map(a => reps.map(b => AXES.filter(k => a.r[k] !== b.r[k]).length));
const failures = [];
reps.forEach((a, i) => reps.forEach((b, j) => { if (j > i && matrix[i][j] < 3) failures.push([a.d.id, b.d.id, matrix[i][j], AXES.filter(k => a.r[k] !== b.r[k])]); }));
// near 로 둔 시스템이 정말 대표와 구조상 가까운지(차이 < 3)도 확인한다.
const nearCheck = [];
for (const {d, r} of reps) for (const n of d.near) { const nr = rows.find(x => x.id === n); const diff = AXES.filter(k => nr[k] !== r[k]); nearCheck.push({direction: d.id, system: n, differingAxes: diff.length, axes: diff}); }
writeFileSync(outFile, JSON.stringify({axes: AXES, ids: DIRECTIONS.map(d => d.id), reps: reps.map(({d, r}) => ({id: d.id, system: d.system, webfonts: !!d.webfonts, ...Object.fromEntries(AXES.map(k => [k, r[k]])), headEmW: r.headEmW, ratio: r.ratio, bodyPx: r.bodyPx, bodyLh: r.bodyLh, headFont: r.head, bodyFont: r.body, digitSpread: r.digitSpread})), matrix, failures, nearCheck}, null, 1));
console.log(matrix.map(r => r.join(' ')).join('\n')); console.log('failures', JSON.stringify(failures)); console.log('near>=3:', JSON.stringify(nearCheck.filter(n => n.differingAxes >= 3).map(n => [n.system, n.differingAxes])));
