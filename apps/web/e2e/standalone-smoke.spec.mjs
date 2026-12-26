import {expect,test} from '@playwright/test';
import {listPlatformMaterials} from '@winterholic/design-system-static-kit/service';
test('Typography local catalog, selected specimen and same-origin assets',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await expect(page).toHaveURL(/materials\/typography/);
 const result=listPlatformMaterials({kind:'type-system',limit:200});
 await expect(page.getByTestId('type-catalog-count')).toContainText(result.value.items.length+'개 결과');
 await expect(page.getByTestId('type-catalog-grid').locator('>li')).toHaveCount(24);
 await page.goto('/materials/typography?system=work-finance-banking');
 await expect(page.getByTestId('type-specimen')).toBeVisible();
 await expect(page.getByTestId('type-role-list').locator('[data-role]')).toHaveCount(27);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 const links=await page.locator('a[href^="/"]').evaluateAll(xs=>xs.map(x=>x.getAttribute('href')));
 expect(links.every(x=>x==='/'||x.startsWith('/materials/typography')||x.startsWith('/platform/render'))).toBe(true);
});
