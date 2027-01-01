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

    test('Core 조립 표는 펼칠 때만 실제 크기로 보이고, 표 대신 전체 페이지를 넣지 않는다 (MPP P1/P3)', async ({page}) => {
      await page.goto('/materials/typography?view=directions', {waitUntil: 'networkidle'});
      await expect(page.locator('[data-testid="direction-page-fallback"]')).toHaveCount(0);
      const first = page.locator('[data-direction] [data-testid="direction-core"]').filter({has: page.locator('[data-preview]')}).first();
      await first.locator('summary').click();
      const img = first.locator('img');
      await expect(img).toBeVisible();
      const box = await img.boundingBox();
      // 축소하지 않는다: 그려진 폭이 컴파일 폭(720)과 같다.
      expect(Math.round(box.width)).toBe(720);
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

// 한글 웹폰트 시스템 4개(Core v2-0022, opt-in): 기본은 파일 0건, 켜면 굵기별 파일만 200으로 받고 실제로 로드된다.
test.describe('한글 웹폰트 시스템', () => {
  for (const viewport of [{name: '1440px', width: 1440, height: 900}, {name: '390px', width: 390, height: 844}]) {
    test(`기본은 폰트 0건, 켜면 Plex·Nanum이 로드된다 (${viewport.name})`, async ({page}) => {
      await page.setViewportSize({width: viewport.width, height: viewport.height});
      const requests = [];
      page.on('response', r => { if (r.url().includes('/fonts/')) requests.push({status: r.status(), file: new URL(r.url()).pathname.split('/').pop()}); });
      await page.goto('/materials/typography?view=directions', {waitUntil: 'networkidle'});
      const cards = page.locator('[data-testid="type-korean-webfont-grid"] > li');
      await expect(cards).toHaveCount(4);
      await expect(page.locator('[data-direction]')).toHaveCount(9);
      expect(requests, '기본 화면은 폰트 0건').toEqual([]);
      expect(await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length)).toBe(0);
      await expect(page.locator('[data-testid="direction-webfont-off"]').first()).toBeVisible();

      await page.goto('/materials/typography?view=directions&webfonts=1', {waitUntil: 'networkidle'});
      await page.evaluate(() => document.fonts.ready);
      const files = [...new Set(requests.map(r => r.file))].sort();
      for (const f of ['IBMPlexSansKR-Regular.woff2', 'IBMPlexSansKR-SemiBold.woff2', 'IBMPlexSansKR-Bold.woff2', 'NanumMyeongjo-Regular.woff2', 'NanumMyeongjo-Bold.woff2']) expect(files).toContain(f);
      expect(requests.every(r => r.status === 200), JSON.stringify(requests)).toBe(true);
      const loaded = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family} ${f.weight}`));
      expect(loaded).toContain('IBM Plex Sans KR 400');
      expect(loaded).toContain('Nanum Myeongjo 400');
      expect(loaded).toContain('Nanum Myeongjo 700');
      expect(await page.evaluate(() => document.fonts.check('16px "IBM Plex Sans KR"', '₩128,400,000 −3.2%'))).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }

  test('허용 목록 밖 파일명은 404, 허용된 파일과 OFL 원문은 200', async ({request}) => {
    for (const name of ['IBMPlexSansKR-Light.woff2', 'NanumMyeongjo-ExtraBold.woff2', 'unknown.woff2', '..%2Fpackage.json']) expect((await request.get(`/fonts/${name}`)).status(), name).toBe(404);
    for (const name of ['IBMPlexSansKR-Medium.woff2', 'NanumMyeongjo-Bold.woff2']) {
      const res = await request.get(`/fonts/${name}`);
      expect(res.status(), name).toBe(200);
      expect(res.headers()['content-type']).toBe('font/woff2');
    }
    expect((await request.get('/fonts/IBMPlexSansKR-Regular.woff2?fail=1')).status()).toBe(404);
    for (const name of ['IBMPlexSansKR-OFL.txt', 'NanumMyeongjo-OFL.txt']) expect((await request.get(`/fonts/${name}`)).status(), name).toBe(200);
  });
});
