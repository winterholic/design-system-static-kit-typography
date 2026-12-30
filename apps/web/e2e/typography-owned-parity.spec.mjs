import {expect, test} from '@playwright/test';
import * as service from '@winterholic/design-system-static-kit/service';
import {SCENARIOS} from '../features/platform/type-scenarios.mjs';

// REQUEST §5.5 타이포그래피 페이지. 운영 빌드의 Chromium 에서 390px·1280px 로 직접 조작한다.
// 증거는 주소가 아니라 계산 스타일, 컴파일된 문서, 화면에 붙은 Core 요청(data-request), 실제로 불러온 폰트다.
const VIEWPORTS = [{name: '1280px', width: 1280, height: 900}, {name: '390px', width: 390, height: 844}];
const enc = request => Buffer.from(JSON.stringify(request)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const renderUrl = (request, part = 'standalone', kind) => `/platform/render?r=${enc(request)}&part=${part}${kind ? `&k=${kind}` : ''}`;

const allTypeSystems = (() => {
  const items = [];
  let cursor;
  do {
    const page = service.listPlatformMaterials({kind: 'type-system', limit: 200, ...(cursor ? {cursor} : {})});
    items.push(...page.value.items);
    cursor = page.value.nextCursor;
  } while (cursor);
  return items.map(item => item.id.slice('type-system:'.length));
})();
/** 시나리오의 같은 콘텐츠를 Core 가 받는 시스템. 시스템마다 허용 맥락이 달라 모든 시나리오를 받는 시스템은 없다. */
const acceptedBy = scenario => allTypeSystems.filter(id => service.assembleDesign({purpose: SCENARIOS[scenario].purpose, ...(SCENARIOS[scenario].domainContext ? {domainContext: SCENARIOS[scenario].domainContext} : {}), ...(SCENARIOS[scenario].pattern ? {pattern: SCENARIOS[scenario].pattern} : {}), content: SCENARIOS[scenario].content, typeSystem: `type-system:${id}`, mode: 'light', candidates: 1}).ok);

const noHorizontalOverflow = async page => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, '가로 넘침이 없어야 한다').toBeLessThanOrEqual(0);
};
const paintedImages = async (page, selector) => {
  const images = page.locator(selector);
  await images.evaluateAll(nodes => nodes.forEach(img => { img.loading = 'eager'; }));
  await expect.poll(() => images.evaluateAll(nodes => nodes.length > 0 && nodes.every(img => img.complete && img.naturalWidth > 0)), {message: `${selector} 그림이 그려져야 한다`}).toBe(true);
};
/** 컴파일된 standalone 문서를 지금 화면 폭으로 열어 읽는다. */
async function compiled(page, request, kind) {
  const doc = await page.context().newPage();
  await doc.setViewportSize(page.viewportSize());
  await doc.goto(renderUrl(request, 'standalone', kind));
  const out = await doc.evaluate(() => {
    const h = document.querySelector('h1, h2'), body = document.body;
    return {headingFont: h && getComputedStyle(h).fontFamily, headingSize: h && getComputedStyle(h).fontSize, bodyFont: getComputedStyle(body).fontFamily, text: body.textContent.replace(/\s+/g, ' ').trim(), markup: document.documentElement.outerHTML};
  });
  await doc.close();
  return out;
}

for (const viewport of VIEWPORTS) {
  test.describe(viewport.name, () => {
    test.use({viewport: {width: viewport.width, height: viewport.height}});

    test('전체 카탈로그: 45종이 같은 제목·본문으로 서로 다른 서체·크기를 보이고 첫 화면은 24개 이하다', async ({page}) => {
      await page.goto('/materials/typography');
      await expect(page.getByTestId('type-catalog-count')).toContainText('45개 결과');
      const cards = page.getByTestId('type-catalog-grid').locator('> li');
      await expect(cards).toHaveCount(24);
      await noHorizontalOverflow(page);
      expect(await page.locator('iframe').count()).toBe(0);
      expect(await page.locator('[data-testid=type-catalog-grid] img').count(), '카드 목록은 그림을 읽지 않는다(스타일로 그린 견본)').toBe(0);

      const readCards = () => page.evaluate(() => [...document.querySelectorAll('[data-testid=type-catalog-grid] > li')].map(card => {
        const title = card.querySelector('p[class*=typeCardTitle]'), body = title.nextElementSibling, t = getComputedStyle(title), b = getComputedStyle(body);
        return {
          id: card.dataset.system, titleText: title.innerText, bodyText: body.innerText,
          signature: [t.fontFamily, t.fontSize, t.fontWeight, t.lineHeight, t.letterSpacing, b.fontFamily, b.fontSize, b.fontWeight].join(' | '), titleFamily: t.fontFamily,
          facts: Object.fromEntries([...card.querySelectorAll('dl > div')].map(row => [row.querySelector('dt').innerText, row.querySelector('dd').innerText])),
          tags: [...card.querySelectorAll('[class*=typeCardHead] span')].map(span => span.innerText),
        };
      }));
      const rows = await readCards();
      await page.goto('/materials/typography?page=2');
      await expect(cards).toHaveCount(21);
      rows.push(...await readCards());
      expect(rows).toHaveLength(45);
      expect(new Set(rows.map(row => row.id)).size).toBe(45);
      expect(new Set(rows.map(row => row.titleText)).size, '같은 제목 샘플').toBe(1);
      expect(new Set(rows.map(row => row.bodyText)).size, '같은 본문 샘플').toBe(1);
      // 웹폰트를 끈 카탈로그 카드에서 doc-myeongjo-essay(Core opt-in)는 doc-essay와 서체 스택·크기·굵기·행간·자간이 모두 같다(관찰, 2026-12-30).
      // 그 한 쌍 외의 44종은 모두 다르다. 다른 쌍이 같아지면 이 시험이 깨진다.
      const bySignature = new Map();
      for (const row of rows) bySignature.set(row.signature, [...(bySignature.get(row.signature) ?? []), row.id]);
      expect([...bySignature.values()].filter(ids => ids.length > 1).map(ids => ids.sort()), '카드 서명이 같은 시스템 쌍').toEqual([['doc-essay', 'doc-myeongjo-essay']]);
      expect(bySignature.size, '45종 중 위 한 쌍을 뺀 44종의 계산된 서체·크기·굵기·행간·자간 조합이 모두 다르다').toBe(44);
      expect(new Set(rows.map(row => row.titleFamily)).size, '제목 서체 스택이 여러 종류다').toBeGreaterThanOrEqual(10);
      for (const row of rows) {
        for (const key of ['서체 조합', '사용 맥락', '숫자', '라벨']) expect(row.facts[key], `${row.id} ${key}`).toBeTruthy();
        expect(row.tags, `${row.id} 계열·밀도 태그`).toHaveLength(2);
      }
    });

    test('상세 Specimen: 27개 역할, 굵기, 다국어, 금융 숫자, 코드가 실제로 그 시스템의 서체로 렌더된다', async ({page}) => {
      await page.goto('/materials/typography?system=work-finance-banking');
      const specimen = page.getByTestId('type-specimen');
      await expect(specimen).toBeVisible();
      await expect(page.getByTestId('type-role-list').locator('[data-role]')).toHaveCount(27);
      const read = await page.evaluate(() => {
        const style = el => getComputedStyle(el);
        const roles = Object.fromEntries([...document.querySelectorAll('[data-role]')].map(li => { const p = li.querySelector('p'), s = style(p); return [li.dataset.role, {text: p.innerText, family: s.fontFamily, size: s.fontSize, weight: s.fontWeight, nums: s.fontVariantNumeric, transform: s.textTransform}]; }));
        const finance = document.querySelector('[data-testid=type-finance]'), code = document.querySelector('[data-testid=type-code] code');
        return {
          roles, nums: style(finance).fontVariantNumeric, codeFamily: style(code).fontFamily,
          weights: [...document.querySelectorAll('[data-testid=type-weights] p')].map(p => ({w: p.dataset.weight, computed: style(p).fontWeight})),
          langs: [...document.querySelectorAll('[data-testid=type-multilingual] p')].map(p => ({lang: p.lang, text: p.innerText})),
          amounts: [...document.querySelectorAll('[data-testid=type-finance] td[data-amount]')].map(td => td.dataset.amount),
        };
      });
      const sizes = new Set(Object.values(read.roles).map(role => role.size));
      expect(sizes.size, '역할마다 크기가 다르다').toBeGreaterThan(8);
      expect(read.roles['display-xl'].text).toContain('디자인 시스템');
      expect(read.roles.numeric.text).toMatch(/₩1,280,000\.50/);
      expect(read.roles.kpi.text).toMatch(/₩128,400,000/);
      expect(read.roles.code.text).toContain('npm run build');
      expect(read.roles.code.family, '코드 역할은 고정폭 서체').toMatch(/mono|Menlo|Consolas|Courier/i);
      expect(read.roles['body-md'].family, '본문 역할은 고정폭이 아니다').not.toMatch(/monospace/i);
      expect(read.roles.overline.transform).toBe('uppercase');
      for (const key of ['numeric', 'kpi', 'table-cell']) expect(read.roles[key].nums, `${key} 숫자 정렬`).toContain('tabular-nums');
      expect(read.nums).toContain('tabular-nums');
      expect(read.codeFamily).toMatch(/mono|Menlo|Consolas|Courier/i);
      expect(read.weights).toHaveLength(8);
      for (const w of read.weights) expect(w.computed).toBe(w.w);
      expect(read.langs.map(l => l.lang)).toEqual(['ko', 'en', 'ja', 'zh']);
      expect(read.langs[2].text).toContain('素早い');
      expect(read.amounts).toEqual(['1,111,111', '8,888,888', '10,000,000', '1,000']);
      await noHorizontalOverflow(page);

      // 비례폭 숫자를 선언한 시스템은 그대로 비례폭으로 렌더된다(숫자 정렬 선언이 화면에 닿는다).
      const proportional = allTypeSystems.find(id => service.getTypographySpecimen({id: `type-system:${id}`}).value.numerals === 'proportional');
      await page.goto(`/materials/typography?system=${proportional}`);
      expect(await page.getByTestId('type-finance').evaluate(el => getComputedStyle(el).fontVariantNumeric)).toContain('proportional-nums');
      expect(await page.locator('[data-role=numeric] p').evaluate(el => getComputedStyle(el).fontVariantNumeric)).toContain('proportional-nums');
    });

    test('웹폰트: 켜면 문서에 @font-face 가 붙고 서체를 실제로 불러오며, 끄면 시스템 서체만 쓴다', async ({page}) => {
      await page.goto('/materials/typography?system=work-insight');
      await expect(page.getByTestId('type-fontsource')).toContainText('웹폰트');
      expect(await page.evaluate(() => [...document.fonts].map(font => font.family)), '끈 상태에서는 웹폰트를 선언하지 않는다').toEqual([]);
      const off = await page.locator('[data-role=heading-1] p').evaluate(el => getComputedStyle(el).fontFamily);
      expect(off).not.toContain('Pretendard');

      const fontResponse = page.waitForResponse(response => response.url().includes('/fonts/PretendardGOVVariable.woff2'));
      await page.getByRole('link', {name: '웹폰트 사용'}).click();
      await expect(page).toHaveURL(/webfonts=1/);
      await expect(page.getByTestId('type-fontsource')).toContainText('Pretendard GOV(OFL-1.1)');
      const response = await fontResponse;
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('font/woff2');
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(() => page.evaluate(() => [...document.fonts].filter(font => font.family.includes('Pretendard')).map(font => font.status))).toContain('loaded');
      expect(await page.evaluate(() => document.fonts.check('16px "Pretendard GOV"'))).toBe(true);
      const on = await page.locator('[data-role=heading-1] p').evaluate(el => getComputedStyle(el).fontFamily);
      expect(on.startsWith('"Pretendard GOV"') || on.startsWith('Pretendard GOV')).toBe(true);
      // 웹폰트가 없는 시스템은 켤 수 없다고 말한다.
      await page.goto('/materials/typography?system=work-console&webfonts=1');
      await expect(page.getByTestId('type-fontsource')).toContainText('웹폰트 없이 시스템 서체만');
      expect(await page.evaluate(() => [...document.fonts].length)).toBe(0);
      await noHorizontalOverflow(page);
    });

    test('비교 모드: 최대 4개, 5번째는 거부되고 선택된 시스템만 렌더하며 URL로 복원된다', async ({page}) => {
      const pool = acceptedBy('erp');
      expect(pool.length).toBeGreaterThanOrEqual(5);
      const four = pool.slice(0, 4), fifth = pool[4];
      await page.goto('/materials/typography');
      await expect(page.getByTestId('type-compare')).toContainText('0/4개 선택');
      expect(await page.locator('main img').count(), '선택 전에는 그림이 하나도 없다').toBe(0);
      expect(await page.locator('[data-testid=type-grid] li[data-system]').count()).toBe(0);

      // 카드의 "비교에 추가"로 네 개를 채우고, 다섯 번째 추가는 비활성이다.
      for (const [i, id] of four.entries()) {
        await page.goto(`/materials/typography?scenario=erp&q=${id}${i ? `&with=${four.slice(0, i).join(',')}` : ''}`);
        await page.locator(`li[data-system="${id}"]`).first().getByRole('link', {name: '비교에 추가'}).click();
        await expect(page).toHaveURL(new RegExp(`with=${four.slice(0, i + 1).join('(%2C|,)')}`));
      }
      await page.goto(`/materials/typography?scenario=erp&with=${four.join(',')}`);
      await expect(page.getByTestId('type-compare')).toContainText('4/4개 선택');
      expect(await page.locator('[data-testid=type-grid] li[data-system]').count()).toBe(4);
      await expect(page.locator('li[data-system] >> button:has-text("비교 4/4")').first()).toBeDisabled();
      await expect(page.getByRole('button', {name: /네 개 선택 한도/}).first()).toBeDisabled();
      expect(await page.locator('li[data-system] >> a:has-text("비교에 추가")').count(), '4개가 차면 어떤 카드에도 추가 링크가 없다').toBe(0);

      // 주소에 5개를 직접 넣어도 4개까지만 받는다.
      await page.goto(`/materials/typography?scenario=erp&with=${[...four, fifth].join(',')}`);
      await expect(page.getByTestId('type-compare')).toContainText('4/4개 선택');
      expect(await page.locator('[data-testid=type-grid] li[data-system]').count()).toBe(4);
      expect(await page.locator(`[data-testid=type-grid] li[data-system="${fifth}"]`).count(), '5번째는 렌더되지 않는다').toBe(0);

      // 선택된 것만 렌더: 그림은 정확히 4개(스크롤 전 지연 로딩 해제 후에도)
      await paintedImages(page, '[data-testid=type-grid] img');
      expect(await page.locator('main img').count()).toBe(4);
      expect(await page.locator('iframe').count()).toBe(0);

      // 선택 해제 → 3개, 뒤로 가기 → 4개 복원
      const selectedUrl = page.url();
      await page.getByRole('list', {name: '타이포 시스템 선택'}).getByRole('link', {name: new RegExp(`✓`)}).first().click();
      await expect(page.getByTestId('type-compare')).toContainText('3/4개 선택');
      await page.goBack();
      await expect(page).toHaveURL(selectedUrl);
      await expect(page.getByTestId('type-compare')).toContainText('4/4개 선택');
      await page.reload();
      expect(await page.locator('[data-testid=type-grid] li[data-system]').count()).toBe(4);
      await noHorizontalOverflow(page);
    });

    test('ERP 기본 비교는 두 폭에서 정적 Core 미리보기와 거절 이유를 사용한다', async ({page}) => {
      for (const width of [390, 1280]) {
        await page.goto(`/materials/typography?scenario=erp&with=work-insight,tech-erp,doc-essay,mkt-launch&width=${width}`);
        const grid = page.getByTestId('type-grid');
        for (const id of ['work-insight', 'tech-erp']) {
          const image = grid.locator(`[data-system="${id}"] img`);
          await expect(image).toHaveAttribute('src', /^\/previews\/.+\.svg$/);
          await expect(image).toHaveAttribute('width', String(width));
        }
        for (const id of ['doc-essay', 'mkt-launch']) {
          const cell = grid.locator(`[data-system="${id}"]`);
          await expect(cell.getByRole('status')).toContainText(`type-system:${id}는 dashboard 맥락용이 아닙니다`);
          await expect(cell.locator('img')).toHaveCount(0);
        }
      }
    });

    test('비교 모드: 터치 대상은 44px 이상이고 가로로 넘치지 않는다', async ({page}) => {
      const four = acceptedBy('erp').slice(0, 4);
      await page.goto(`/materials/typography?with=${four.join(',')}&scenario=erp&system=work-insight`);
      await expect(page.getByTestId('type-compare')).toBeVisible();
      const small = await page.evaluate(() => [...document.querySelectorAll('[data-testid=type-compare] a, [data-testid=type-compare] button, form[aria-label*=타이포] input, form[aria-label*=타이포] select, form[aria-label*=타이포] button, [data-testid=type-catalog-grid] li a:not(h2 a), [data-testid=type-catalog-grid] button, nav[aria-label*=페이지] a')]
        .map(el => ({name: (el.innerText || el.getAttribute('aria-label') || el.name || '').trim().slice(0, 24), r: el.getBoundingClientRect()}))
        .filter(({r}) => r.width > 0 && r.height > 0 && r.height < 43.5)
        .map(({name, r}) => `${name} ${Math.round(r.width)}x${Math.round(r.height)}`));
      expect(small, '높이 44px 미만 대상(카드 제목 링크는 같은 곳으로 가는 44px "Specimen 열기" 버튼이 따로 있어 제외)').toEqual([]);
      await noHorizontalOverflow(page);
    });

  });
}
