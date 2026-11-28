// Scenario ports from the pinned quran/quran.com-frontend-next tests.
// Upstream commit and original source hashes are retained under ../upstream/qurancom-tests.
// Routes, data, selectors and supported behavior below belong to Holy Reader.
import { expect, test, type Page } from '@playwright/test';
import {mockAyahMedia} from './ayah-media';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('reader-adapted-initialized')) {
      localStorage.clear();
      localStorage.setItem('lang', 'en');
      localStorage.setItem('theme', 'light');
      sessionStorage.setItem('reader-adapted-initialized', 'yes');
    }
  });
});
async function settings(page: Page, mobile: boolean, name: string) {
  await page
    .getByRole('button', {
      name: mobile ? 'Reader settings' : name,
      exact: true,
    })
    .click();
  return page.locator(mobile ? '.mobile-sheet' : '.rbar-panel');
}

test('adapted upstream: home search finds chapters by number and Arabic name', async ({
  page,
}) => {
  await page.goto('/#/home');
  await expect(page.locator('.chapter-card')).toHaveCount(114);
  const search = page.getByRole('searchbox');
  await search.fill('112');
  await expect(page.locator('.chapter-card')).toHaveCount(1);
  await expect(page.locator('.chapter-card')).toHaveAttribute(
    'href',
    '#/chapter/112',
  );
  await search.fill('الفاتحة');
  await expect(page.locator('.chapter-card')).toHaveCount(1);
  await expect(page.locator('.chapter-card')).toHaveAttribute(
    'href',
    '#/chapter/1',
  );
});
test('adapted upstream: continue reading retains the last chapter across reload', async ({
  page,
}) => {
  await page.goto('/#/chapter/19');
  await expect(page.locator('.verse-item')).toHaveCount(98);
  await page.locator('.rbar-back').click();
  await expect(page.locator('.continue-btn')).toHaveAttribute(
    'href',
    '#/chapter/19?verse=1',
  );
  await page.reload();
  await page.locator('.continue-btn').click();
  await expect(page).toHaveURL(/chapter\/19\?verse=1$/);
});
test('adapted upstream: Arabic UI language persists across reload and navigation', async ({
  page,
}) => {
  await page.goto('/#/home');
  await page.locator('.nav-lang-select').selectOption('ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.reload();
  await expect(page.locator('.nav-lang-select')).toHaveValue('ar');
  await page.locator('.chapter-card[href="#/chapter/1"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('.verse-item')).toHaveCount(7);
});
test('adapted upstream: theme selection persists across reload', async ({
  page,
}) => {
  await page.goto('/#/home');
  await page.locator('.home-appearance > summary').click();
  await page.getByRole('combobox',{name:'Theme',exact:true}).selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.evaluate(() => localStorage.setItem('theme', 'system'));
  await page.reload();
  await page.locator('.home-appearance > summary').click();
  await page.getByRole('combobox',{name:'Theme',exact:true}).selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});
test('adapted upstream: primary and secondary translations persist without duplicates', async ({
  page,
  isMobile,
}) => {
  await page.goto('/#/chapter/1');
  const panel = await settings(page, isMobile, 'Translation');
  await panel.locator('[data-translation="primary"]').selectOption('en');
  await panel
    .getByRole('checkbox', { name: 'Show second translation' })
    .check();
  await panel.locator('[data-translation="secondary"]').selectOption('fi-legacy');
  await expect(page.locator('.verse-translation.multi')).toHaveCount(14);
  expect(
    await page
      .locator('.verse-item')
      .evaluateAll((verses) =>
        verses.every(
          (verse) =>
            verse.querySelectorAll('.verse-translation.multi').length === 2,
        ),
      ),
  ).toBe(true);
  await page.reload();
  const reopened = await settings(page, isMobile, 'Translation');
  await expect(reopened.locator('[data-translation="primary"]')).toHaveValue(
    'en',
  );
  await expect(reopened.locator('[data-translation="secondary"]')).toHaveValue(
    'fi-legacy',
  );
  await expect(
    reopened.locator('[data-translation="secondary"] option[value="en"]'),
  ).toHaveCount(0);
});
test('adapted upstream: reciter selection persists and resolves its own verse MP3',async({page,isMobile})=>{
 await mockAyahMedia(page);await page.goto('/#/chapter/1');const panel=await settings(page,isMobile,'Reciter');await panel.getByRole('combobox',{name:'Reciter',exact:true}).selectOption('3');await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('.bp-btn-main').click();await expect(page.locator('audio')).toHaveAttribute('src',/(?:Sudais\/mp3|audio\/ayah\/3)\/001001\.mp3$/);
 await page.reload();await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('.bp-btn-main').click();await expect(page.locator('audio')).toHaveAttribute('src',/(?:Sudais\/mp3|audio\/ayah\/3)\/001001\.mp3$/);
});

test('adapted upstream: reader settings remain usable on short screens', async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: isMobile ? 390 : 1280, height: 500 });
  await page.goto('/#/chapter/1');
  const panel = await settings(page, isMobile, 'Reciter');
  const reciter = panel.getByRole('combobox', { name: 'Reciter', exact: true });
  await reciter.scrollIntoViewIfNeeded();
  await expect(reciter).toBeInViewport();
  await reciter.selectOption('3');
  await expect(page.locator('.bp-btn-main')).toBeEnabled();
});
test('adapted upstream: mushaf Basmala visibility follows chapter boundaries', async ({
  page,
}) => {
  await page.goto('/#/page/2');
  await expect(page.locator('[data-verse="2:1"]')).toBeAttached();
  await expect(page.locator('.mushaf-basmala')).toHaveCount(1);
  await page.goto('/#/page/187');
  await expect(page.locator('[data-verse="9:1"]')).toBeAttached();
  await expect(page.locator('.mushaf-basmala')).toHaveCount(0);
});
