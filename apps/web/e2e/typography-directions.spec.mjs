import {expect, test} from '@playwright/test';

// TY2-03/04: 타입 방향 비교. 같은 말뭉치가 방향마다 그 방향의 서체로 그려지고, 목록 탐색만으로 폰트 파일을 받지 않는다.
for (const viewport of [{name: '1440px', width: 1440, height: 900}, {name: '390px', width: 390, height: 844}]) {
  test.describe(viewport.name, () => {
    test.use({viewport: {width: viewport.width, height: viewport.height}});

    test('방향 9개가 같은 문장을 서로 다른 유효 서체 조합으로 보이고 가로 스크롤이 없다', async ({page}) => {
      const fontRequests = [];
      page.on('request', r => { if (r.url().includes('/fonts/')) fontRequests.push(r.url()); });
      await page.goto('/materials/typography?view=directions', {waitUntil: 'networkidle'});
      const cards = page.locator('[data-direction]');
      await expect(cards).toHaveCount(9);
      const families = await cards.evaluateAll(nodes => nodes.map(n => getComputedStyle(n.querySelector('[data-testid="direction-specimen"] p')).fontFamily + '|' + getComputedStyle(n.querySelector('[data-testid="direction-specimen"] p:nth-of-type(3)')).fontFamily));
      expect(new Set(families).size).toBeGreaterThanOrEqual(8);
      for (const card of await cards.all()) {
        await expect(card.locator('[data-testid="direction-specimen"]')).toContainText('아름다운 디자인은 목적에서 시작된다');
        await expect(card.locator('[data-testid="direction-specimen"]')).toContainText('Architecture & everyday rituals');
        await expect(card.locator('[data-testid="direction-facts"]')).toBeVisible();
        const core = card.locator('[data-preview], [data-testid="direction-core-unavailable"]');
        expect(await core.count()).toBeGreaterThan(0);
      }
      expect(fontRequests, '목록 탐색은 웹폰트를 받지 않는다').toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });

    test('웹폰트 방향은 켤 때만 파일을 받고, 켜면 Pretendard 가 실제로 로드된다', async ({page}) => {
      await page.goto('/materials/typography?view=directions&webfonts=1', {waitUntil: 'networkidle'});
      await page.evaluate(() => document.fonts.ready);
      const faces = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family));
      expect(faces).toContain('Pretendard GOV');
      await expect(page.locator('[data-direction="pinned-multilingual"]')).toContainText('웹폰트 켬');
    });

    test('텍스트 간격을 덮어써도 방향 비교가 가로로 넘치지 않는다 (WCAG 1.4.12)', async ({page}) => {
      await page.goto('/materials/typography?view=directions', {waitUntil: 'networkidle'});
      await page.addStyleTag({content: '*{line-height:1.5 !important;letter-spacing:.12em !important;word-spacing:.16em !important} p{margin-bottom:2em !important}'});
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  });
}
