// 규모 측정(합성 데이터, 측정 전용·공개 금지). page.tsx 의 목록 경로(listAllMaterials 페이징 + 검색/계열 필터 + 24개 쪽 자르기)를 합성 레코드로 되풀이한다.
// Core 레지스트리에는 합성 레코드를 넣을 수 없어서 실제 Core 호출 비용은 41개 실측으로 따로 잰다.
import * as core from '@winterholic/design-system-static-kit/service';
import {listAllMaterials} from '../../features/platform/material-library.mjs';
import {typeCatalogFamily, TYPE_CATALOG_PAGE_SIZE} from '../../features/platform/type-catalog-state.mjs';
const FAM = ['general-product', 'enterprise', 'finance', 'developer', 'marketing', 'editorial', 'commerce', 'mobile', 'education', 'experimental'];
const synth = n => Array.from({length: n}, (_, i) => ({id: `type-system:syn-${i}`, label: `합성 시스템 ${i} Synthetic`, contexts: ['dashboard', 'data', 'listing'].slice(0, 1 + i % 3), tags: ['work', FAM[i % 10], i % 7 ? 'tabular' : 'serif']}));
const t = fn => { const s = performance.now(); const r = fn(); return [performance.now() - s, r]; };
const pct = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
const out = {note: '합성 데이터 측정. Node ' + process.version, cases: {}};
for (const n of [41, 1000, 10000]) {
  const all = synth(n);
  const listPage = ({limit, cursor}) => { const start = cursor ? Number(cursor) : 0; const items = all.slice(start, start + limit); return {ok: true, value: {items, nextCursor: start + limit < all.length ? String(start + limit) : null}}; };
  const runs = {page: [], filterQ: [], filterFam: [], filterBoth: []};
  for (let i = 0; i < 30; i++) {
    const [a, items] = t(() => listAllMaterials(listPage, 'type-system')); runs.page.push(a);
    const filt = (q, fam) => items.filter(item => (!fam || typeCatalogFamily(item) === fam) && (!q || `${item.id} ${item.label} ${(item.tags ?? []).join(' ')} ${(item.contexts ?? []).join(' ')}`.toLocaleLowerCase().includes(q)));
    runs.filterQ.push(t(() => filt('합성 시스템 99', ''))[0]); runs.filterFam.push(t(() => filt('', 'finance'))[0]); runs.filterBoth.push(t(() => filt('synthetic', 'finance').slice(0, TYPE_CATALOG_PAGE_SIZE))[0]);
  }
  out.cases[n] = Object.fromEntries(Object.entries(runs).map(([k, v]) => [k, {p50ms: +pct(v, .5).toFixed(2), p95ms: +pct(v, .95).toFixed(2)}]));
}
// 실제 Core 호출 비용(41개)
const ids = []; let c; do { const r = core.listPlatformMaterials({kind: 'type-system', limit: 200, ...(c ? {cursor: c} : {})}); ids.push(...r.value.items.map(i => i.id)); c = r.value.nextCursor; } while (c);
const spec = ids.map(id => t(() => core.getTypographySpecimen({id}))[0]);
out.coreReal = {systems: ids.length, listAllMs: +t(() => core.listPlatformMaterials({kind: 'type-system', limit: 200}))[0].toFixed(2), specimenP50ms: +pct(spec, .5).toFixed(3), specimenP95ms: +pct(spec, .95).toFixed(3), specimenTotalMs: +spec.reduce((a, b) => a + b, 0).toFixed(1), perPageSpecimens24Ms: +(pct(spec, .5) * 24).toFixed(1)};
out.projection = {specimensPerPage: TYPE_CATALOG_PAGE_SIZE, note: '카드마다 specimen 1회라 쪽당 비용은 레코드 수와 무관. 필터는 전체 레코드를 문자열로 합쳐 훑으므로 O(n).'};
console.log(JSON.stringify(out, null, 1));
