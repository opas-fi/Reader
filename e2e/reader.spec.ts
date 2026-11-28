import { expect, test } from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem('lang', 'en');
    localStorage.setItem('theme', 'light');
  });
});
test('chapter navigation, translation, reflections and copy', async ({
  page,
  isMobile,
}) => {
  await page.goto('/#/chapter/1');
  await expect(page.locator('.verse-item')).toHaveCount(7);
  if (isMobile)
    await page
      .getByRole('button', { name: 'Reader settings', exact: true })
      .click();
  else
    await page
      .getByRole('banner')
      .getByRole('button', { name: 'Reflect', exact: true })
      .click();
  const panel = isMobile
    ? page.locator('.mobile-sheet')
    : page.locator('.rbar-panel');
  await panel.getByRole('switch', { name: 'Show reflections' }).check();
  await panel
    .getByRole('combobox', { name: 'Reflection language' })
    .selectOption('en');
  if (isMobile)
    await page.getByRole('button', { name: 'Close', exact: true }).click();
  else
    await page
      .getByRole('banner')
      .getByRole('button', { name: 'Reflect', exact: true })
      .click();
  await expect(page.locator('.verse-reflection-row')).toHaveCount(7);
  const copy = page.locator('.copy-reflection').first();
  await copy.click();
  await expect(copy).toHaveText('✓');
  await page
    .getByRole('combobox', { name: 'Chapters', exact: true })
    .selectOption('112');
  await expect(page).toHaveURL(/chapter\/112/);
  await expect(page.locator('.verse-item')).toHaveCount(4);
});
test('partial and unavailable reflection data are explained', async ({
  page,
  isMobile,
}) => {
  await page.goto('/#/chapter/4');
  if (isMobile)
    await page
      .getByRole('button', { name: 'Reader settings', exact: true })
      .click();
  else
    await page
      .getByRole('banner')
      .getByRole('button', { name: 'Reflect', exact: true })
      .click();
  const panel = page.locator(isMobile ? '.mobile-sheet' : '.rbar-panel');
  await panel.getByRole('switch', { name: 'Show reflections' }).check();
  await panel
    .getByRole('combobox', { name: 'Reflection language' })
    .selectOption('en');
  if (isMobile)
    await page.getByRole('button', { name: 'Close', exact: true }).click();
  else
    await page
      .getByRole('banner')
      .getByRole('button', { name: 'Reflect', exact: true })
      .click();
  await expect(page.locator('#v6 .verse-reflection-row')).toBeVisible();
  await expect(page.locator('.verse-reflect')).toHaveCount(0);
  await expect(page.locator('#v7 .verse-reflection-row')).toHaveCount(0);
  await expect(page.locator('.reflection-empty')).toHaveCount(0);
  await expect(page.locator('#v7 .verse-reflection-text')).toHaveCount(0);
  await expect(page.locator('#v7 .copy-reflection')).toHaveCount(0);
  await page.goto('/#/chapter/5');
  if (isMobile)
    await page
      .getByRole('button', { name: 'Reader settings', exact: true })
      .click();
  else
    await page
      .getByRole('banner')
      .getByRole('button', { name: 'Reflect', exact: true })
      .click();
  await expect(
    page.getByText('No reflection available', { exact: true }),
  ).toBeVisible();
});

test('reflection visibility is independent of the remembered language', async ({
  page,
  isMobile,
}) => {
  await page.goto('/#/chapter/1');
  if (isMobile)
    await page
      .getByRole('button', { name: 'Reader settings', exact: true })
      .click();
  else
    await page
      .getByRole('banner')
      .getByRole('button', { name: 'Reflect', exact: true })
      .click();
  const panel = page.locator(isMobile ? '.mobile-sheet' : '.rbar-panel');
  const toggle = panel.getByRole('switch', { name: 'Show reflections' });
  await toggle.check();
  await panel
    .getByRole('combobox', { name: 'Reflection language' })
    .selectOption('fi');
  await expect(page.locator('.verse-reflection-row')).toHaveCount(7);
  await toggle.uncheck();
  await expect(page.locator('.verse-reflection-row')).toHaveCount(0);
  await expect(
    panel.getByRole('combobox', { name: 'Reflection language' }),
  ).toHaveCount(0);
  await toggle.check();
  await expect(
    panel.getByRole('combobox', { name: 'Reflection language' }),
  ).toHaveValue('fi');
});

for(const chapter of [2,9])test(`chapter ${chapter} has the correct Basmala opening policy`,async({page})=>{
 await mockAyahMedia(page);await page.goto('/#/chapter/'+chapter);await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('.bp-btn-main').click();const audio=page.locator('audio');
 if(chapter===9){await expect(audio).toHaveAttribute('src',/009001\.mp3$/);await expect(audio).not.toHaveAttribute('data-basmala','true');}
 else{await expect(audio).toHaveAttribute('src',/001001\.mp3$/);await expect(audio).toHaveAttribute('data-basmala','true');await expect(page.locator('.bp-btn-main')).toHaveClass(/playing/);await audio.evaluate(a=>a.dispatchEvent(new Event('ended')));await expect(audio).toHaveAttribute('src',/002001\.mp3$/);await expect(audio).not.toHaveAttribute('data-basmala','true');}
});

test('page mode handles boundaries and switches back at the correct verse', async ({
  page,
}) => {
  await page.goto('/#/page/604');
  await expect(page.locator('[data-verse]')).toHaveCount(15);
  await expect(page.locator('[data-verse="114:6"]')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Next page', exact: true }),
  ).toBeDisabled();
  await page.locator('.page-surah-select').selectOption('19');
  await expect(page).toHaveURL(/page\/305/);
  await expect(page.locator('[data-verse]')).toHaveCount(11);
  await page.locator('.page-reader-settings > summary').click();
  await page
    .locator('.page-reader-settings-panel .mobile-reading-mode a')
    .filter({ hasText: 'Chapter reading mode' })
    .or(
      page
        .locator('.page-reader-bottom > .desktop-reading-mode a')
        .filter({ hasText: 'Chapter reading mode' }),
    )
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/chapter\/19\?verse=1/);
});
test('Alafasy 60:13 stays on its own verse and word highlights do not change layout',async({page})=>{
 await mockAyahMedia(page);await page.goto('/#/chapter/60');await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('.rbar-verse-jump select').selectOption('13');await page.locator('.bp-btn-main').click();await expect(page.locator('audio')).toHaveAttribute('src',/060013\.mp3$/);await expect(page.locator('.bp-btn-main')).toHaveClass(/playing/);
 const changes=await page.locator('#v13').evaluate(verse=>{const height=verse.getBoundingClientRect().height;verse.classList.add('verse-active');const bad=[];for(const word of verse.querySelectorAll('.arabic-word')){const width=word.getBoundingClientRect().width;word.classList.add('word-active');if(Math.abs(width-word.getBoundingClientRect().width)>.1)bad.push('width');word.classList.remove('word-active');}if(Math.abs(height-verse.getBoundingClientRect().height)>.1)bad.push('height');return bad;});expect(changes).toEqual([]);
 for(const seconds of [.5,3,10,20]){await page.locator('audio').evaluate((a:HTMLAudioElement,time)=>{a.currentTime=time;a.dispatchEvent(new Event('timeupdate'));},seconds);await expect(page.locator('.verse-active')).toHaveAttribute('id','v13');await expect(page.locator('.rbar-verse-jump select')).toHaveValue('13');}
});

test('selected verse starts its own MP3 at zero and highlights canonical positions',async({page,isMobile})=>{
 await mockAyahMedia(page);await page.goto('/#/chapter/6');await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('.rbar-verse-jump select').selectOption('12');await page.locator('.bp-btn-main').click();await expect(page.locator('audio')).toHaveAttribute('src',/006012\.mp3$/);await expect.poll(()=>page.locator('audio').evaluate((a:HTMLAudioElement)=>a.currentTime)).toBe(0);await expect(page.locator('.bp-btn-main')).toHaveClass(/playing/);
 await page.locator('audio').evaluate((a:HTMLAudioElement)=>{a.currentTime=.5;a.dispatchEvent(new Event('timeupdate'));});await expect(page.locator('#v12 .word-active')).not.toHaveCount(0);await expect(page.locator('.rbar-verse-jump select')).toHaveValue('12');if(isMobile)await expect(page.locator('#v12 .word-active').first()).toBeInViewport();
});

for (const verse of [3, 4])
  test(`Alafasy Al-Fatihah verse ${verse} waits for metadata and seek completion`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const clock = new WeakMap<HTMLMediaElement, number>();
      Object.defineProperty(HTMLMediaElement.prototype, 'currentTime', {
        configurable: true,
        get() {
          return clock.get(this) ?? 0;
        },
        set(value) {
          clock.set(this, value);
          this.dataset.testSeeking = 'true';
        },
      });
      Object.defineProperty(HTMLMediaElement.prototype, 'readyState', {
        configurable: true,
        get() {
          return this.dataset.testMetadata === 'yes' ? 1 : 0;
        },
      });
      Object.defineProperty(HTMLMediaElement.prototype, 'duration', {
        configurable: true,
        get() {
          return 5000;
        },
      });
      Object.defineProperty(HTMLMediaElement.prototype, 'seeking', {
        configurable: true,
        get() {
          return this.dataset.testSeeking === 'true';
        },
      });
      HTMLMediaElement.prototype.load = function () {};
      HTMLMediaElement.prototype.play = function () {
        this.dataset.playRequests = String(
          Number(this.dataset.playRequests ?? 0) + 1,
        );
        this.dispatchEvent(new Event('play'));
        return Promise.resolve();
      };
      HTMLMediaElement.prototype.pause = function () {
        this.dispatchEvent(new Event('pause'));
      };
    });
    await page.goto('/#/chapter/1');
    await expect(page.locator('.bp-btn-main')).toBeEnabled();
    await page.locator('.rbar-verse-jump select').selectOption(String(verse));
    await page.locator('.bp-btn-main').click();
    const audio = page.locator('audio');
    await expect(audio).toHaveAttribute('src',new RegExp('001'+String(verse).padStart(3,'0')+'\\.mp3$'));
    await expect(audio).not.toHaveAttribute('data-play-requests');
    await audio.evaluate((element) => {
      (element as HTMLAudioElement).dataset.testMetadata = 'yes';
      element.dispatchEvent(new Event('loadedmetadata'));
    });
    const doc=await page.request.get('/data/ayah-audio/7/1.json').then(r=>r.json());
    const timing=doc.verses.find((v:{verseKey:string})=>v.verseKey==='1:'+verse).segments[0];
    await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBe(0);
    await expect(audio).not.toHaveAttribute('data-play-requests');
    await audio.evaluate((element) => {
      (element as HTMLAudioElement).dataset.testSeeking = 'false';
      element.dispatchEvent(new Event('seeked'));
    });
    await expect(audio).toHaveAttribute('data-play-requests', '1');
    await audio.evaluate((a:HTMLAudioElement,time:number)=>{a.currentTime=time;a.dispatchEvent(new Event('timeupdate'));},(timing.from+timing.to)/2000);
    await expect(
      page.locator(`#v${verse} [data-word-position="1"]`),
    ).toHaveClass(/word-active/);
  });

test('footer retains main Play without a redundant Here control',async({page})=>{await page.goto('/#/chapter/2');await expect(page.locator('.bp-btn-main')).toBeVisible();await expect(page.locator('.bp-btn-here')).toHaveCount(0);});
test('surah information renders headings rather than HTML tags', async ({
  page,
}) => {
  await page.goto('/#/chapter/1');
  await page.locator('.surah-info-toggle').click();
  await expect(page.locator('.surah-info-body h2').first()).toBeVisible();
  await expect(page.locator('.surah-info-body')).not.toContainText('<h2>');
});
for (const width of [320, 375, 768, 1280])
  test(`header and footer fit at ${width}px in Arabic`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#/chapter/1');
    await page.locator('.reader-bar .nav-lang-select').selectOption('ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    expect(overflow).toBe(false);
    const header = await page.locator('.reader-bar').boundingBox();
    expect(header!.height).toBeLessThan(115);
    const play = await page.locator('.bp-btn-main').boundingBox(),
      volume = await page.locator('.volume-trigger').boundingBox(),
      footer = await page.locator('.bottom-player').boundingBox();
    expect(Math.abs(play!.x + play!.width / 2 - width / 2)).toBeLessThan(2);
    expect(volume!.x).toBeGreaterThanOrEqual(play!.x + play!.width);
    expect(footer!.height).toBeLessThan(80);
  });

for (const mode of ['chapter', 'page'])
  test(
    'volume can be adjusted and muted in ' + mode + ' mode',
    async ({ page }) => {
      await page.goto('/#/' + mode + '/1');
      await page.getByRole('button', { name: 'Volume', exact: true }).click();
      const volume = page.getByRole('slider', { name: /Volume/ });
      await volume.fill('35');
      await expect
        .poll(() =>
          page
            .locator('audio')
            .evaluate((audio: HTMLAudioElement) => audio.volume),
        )
        .toBe(0.35);
      await page.getByRole('button', { name: 'Mute', exact: true }).click();
      await expect
        .poll(() =>
          page
            .locator('audio')
            .evaluate((audio: HTMLAudioElement) => audio.muted),
        )
        .toBe(true);
      await page.getByRole('button', { name: 'Unmute', exact: true }).click();
      await expect
        .poll(() =>
          page
            .locator('audio')
            .evaluate((audio: HTMLAudioElement) => audio.volume),
        )
        .toBe(0.35);
    },
  );
test('denied clipboard access has visible feedback instead of a page error', async ({
  page,
  context,
}) => {
  await context.clearPermissions();
  await page.goto('/#/chapter/1');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: () =>
          Promise.reject(new DOMException('Blocked', 'NotAllowedError')),
      },
    });
  });
  await page.locator('.copy-ar').first().click();
  await expect(page.getByRole('status')).toContainText('Copy was blocked');
});
test('mobile settings trap focus and restore the trigger', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/#/chapter/1');
  const trigger = page.getByRole('button', {
    name: 'Reader settings',
    exact: true,
  });
  await trigger.click();
  const close = page.getByRole('button', { name: 'Close', exact: true });
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(
    page.getByRole('dialog').getByRole('button', { name: /Dark mode/ }),
  ).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});
for (const reciter of [7, 3])
  test(
    '37:130 grouped name stays highlighted for timing position 4, reciter ' +
      reciter,
    async ({ page, isMobile }) => {
      await mockAyahMedia(page);
      await page.goto('/#/chapter/37?verse=130');
      if (isMobile)
        await page
          .getByRole('button', { name: 'Reader settings', exact: true })
          .click();
      else
        await page
          .getByRole('button', { name: 'Reciter', exact: true })
          .click();
      const panel = page.locator(isMobile ? '.mobile-sheet' : '.rbar-panel');
      await panel
        .getByRole('combobox', { name: 'Reciter', exact: true })
        .selectOption(String(reciter));
      
      const doc=await page.request.get('/data/ayah-audio/'+reciter+'/37.json').then(r=>r.json());
      const segment=doc.verses.find((v:{verseKey:string})=>v.verseKey==='37:130').segments.find((s:{range:number[]})=>s.range[0]===3);
      await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('.bp-btn-main').click();await expect(page.locator('audio')).toHaveAttribute('src',/037130\.mp3$/);await expect(page.locator('.bp-btn-main')).toHaveClass(/playing/);
      await page.locator('audio').evaluate((audio:HTMLAudioElement,time:number)=>{audio.currentTime=time;audio.dispatchEvent(new Event('timeupdate'));},(segment.from+segment.to)/2000);

      await expect(page.locator('#v130 [data-word-position="3"]')).toHaveClass(/word-active/);
    },
  );

test('invalid paired verse metadata is rejected with visible feedback', async ({
  page,
}) => {
  await page.route('**/data/ayah-audio/7/1.json', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }),
  );
  await page.goto('/#/chapter/1');
  await expect(page.getByRole('alert').getByRole('button',{name:'Retry',exact:true})).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Audio unavailable');
  await expect(page.locator('.bp-btn-main')).toBeDisabled();
});

test('page mode keeps readable text on short desktop viewports', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 480 });
  await page.goto('/#/page/3');
  await page.getByRole('button', { name: 'Translation', exact: true }).click();
  await expect(page.locator('.mushaf-verses')).toBeVisible();
  const size = await page
    .locator('.mushaf-verses')
    .evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  expect(size).toBeGreaterThanOrEqual(16);
  const play = await page.locator('.page-play-button').boundingBox(),
    volume = await page.locator('.volume-trigger').boundingBox();
  expect(Math.abs(play!.x + play!.width / 2 - 640)).toBeLessThan(2);
  expect(volume!.x).toBeGreaterThanOrEqual(play!.x + play!.width);
});
