import {version} from '../../package.json';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {installAyahMedia} from './ayah-test-fixtures';
let media:ReturnType<typeof installAyahMedia>;
import App from '../App';
import { setLanguage } from '../i18n';
let fetcher: ReturnType<typeof vi.fn>;
beforeEach(() => {
  localStorage.clear();
  setLanguage('en');
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    })),
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
  media=installAyahMedia();
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
  fetcher = vi.fn(async (path: string) => {
    try {
      return {
        ok: true,
        json: async () =>
          path === '/ayah-audio-manifest.json' ? {} : path === '/audio-inventory.json'
            ? []
            : JSON.parse(
                readFileSync(resolve('public', path.slice(1)), 'utf8'),
              ),
      };
    } catch {
      return { ok: false, status: 404 };
    }
  });
  vi.stubGlobal('fetch', fetcher);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
async function openChapter(id = 1) {
  window.location.hash = `#/chapter/${id}`;
  const view = render(<App />);
  await waitFor(() =>
    expect(
      view.container.querySelectorAll('.verse-item').length,
    ).toBeGreaterThan(0),
  );
  return view;
}
function change(select: Element, value: string) {
  fireEvent.change(select, { target: { value } });
}
describe('Application reading workflows', () => {
  it('exposes local recording identity, closes each toolbar panel and supports dark mobile controls', async () => {
    localStorage.setItem('theme', 'dark');
    const original = fetcher.getMockImplementation() as (path: string) => Promise<unknown>;
    fetcher.mockImplementation((path: string) => path === '/ayah-audio-manifest.json' ? Promise.resolve(new Response(JSON.stringify({'7/112:1':{url:'/audio/ayah/7/112001.mp3',providerUrl:'https://verses.quran.com/Alafasy/mp3/112001.mp3'}}))) : original(path));
    const {container} = await openChapter(112);
    await waitFor(() => expect(container.querySelector('.bp-btn-main')?.hasAttribute('disabled')).toBe(false));
    fireEvent.click(screen.getByRole('button', {name: 'Reciter'}));
    expect(container.querySelector('.audio-badge')?.className).toContain('local');
    fireEvent.click(screen.getByRole('button', {name: 'Reciter'}));
    expect(container.querySelector('.rbar-panel')).toBeNull();
    for (const name of ['Translation', 'View', 'Reflect']) {
      const button = within(container.querySelector('.reader-bar') as HTMLElement).getByRole('button', {name});
      fireEvent.click(button);
      if (name === 'Reflect') expect(container.querySelector('.rbar-panel')?.textContent).toContain('No reflection available');
      fireEvent.click(button);
      expect(container.querySelector('.rbar-panel')).toBeNull();
    }
    fireEvent.click(screen.getByRole('button', {name: 'Reader settings'}));
    expect(screen.getByRole('dialog').querySelector('.mobile-sheet-theme')?.textContent).toContain('Light mode');
    fireEvent.keyDown(document, {key: 'Escape'});
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('honors the system dark preference without forcing a theme attribute', async () => {
    localStorage.setItem('theme', 'system');
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({
        matches: true,
        addEventListener() {},
        removeEventListener() {},
      })),
    );
    window.location.hash = '#/home';
    const { container } = render(<App />);
    await waitFor(() =>
      expect(container.querySelectorAll('.chapter-card')).toHaveLength(114),
    );
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    fireEvent.click(container.querySelector('.home-appearance summary')!);
    fireEvent.change(screen.getByLabelText('Theme'),{target:{value:'light'}});
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });
  it('handles chapter media errors, retry and Basmala completion through the reader',async()=>{
    const {container}=await openChapter(112);await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.hasAttribute('disabled')).toBe(false));const audio=container.querySelector('audio')!;
    fireEvent.click(container.querySelector('.bp-btn-main')!);await waitFor(()=>expect(audio.dataset.basmala).toBe('true'));act(()=>media.metadata(audio));await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.className).toContain('playing'));
    fireEvent.error(audio);expect(container.querySelector('[role=alert]')).not.toBeNull();fireEvent.click(container.querySelector('.bp-btn-main')!);await waitFor(()=>expect(audio.dataset.basmala).toBe('true'));act(()=>media.metadata(audio));await waitFor(()=>expect(container.querySelector('[role=alert]')).toBeNull());
    fireEvent.ended(audio);await waitFor(()=>expect(audio.src).toContain('112001.mp3'));act(()=>media.metadata(audio));await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.className).toContain('playing'));audio.currentTime=.5;fireEvent.timeUpdate(audio);expect(container.querySelector('.verse-active')?.id).toBe('v1');
  });
  it('persists mobile translations and theme, then navigates using the chapter selector', async () => {
    const { container } = await openChapter(112);
    fireEvent.click(screen.getByRole('button', { name: 'Reader settings' }));
    const sheet = screen.getByRole('dialog');
    change(sheet.querySelector('.translation-picker select')!, 'en');
    expect(JSON.parse(localStorage.getItem('activeTranslations')!)).toEqual([
      'en',
    ]);
    fireEvent.click(sheet.querySelector('.mobile-sheet-theme button')!);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(localStorage.getItem('theme')).toBe('dark');
    await act(async () =>
      change(container.querySelector('.reader-bar .rbar-lang')!, 'ar'),
    );
    expect(document.documentElement.lang).toBe('ar');
    await act(async () => setLanguage('en'));
    fireEvent.click(screen.getByRole('button', { name: 'View' }));
    fireEvent.click(container.querySelector('.rbar-overlay')!);
    expect(container.querySelector('.rbar-panel')).toBeNull();
    change(container.querySelector('.rbar-surah-select')!, '114');
    await waitFor(() =>
      expect(container.querySelectorAll('.verse-item')).toHaveLength(6),
    );
  });
  it('keeps 60:13 bound to its own MP3 and follows words without jumping back at gaps',async()=>{
    const {container}=await openChapter(60);await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.hasAttribute('disabled')).toBe(false));
    change(container.querySelector('.rbar-verse-jump select')!,'13');fireEvent.click(container.querySelector('.bp-btn-main')!);
    const audio=container.querySelector('audio')!;await waitFor(()=>expect(audio.src).toContain('060013.mp3'));act(()=>media.metadata(audio));
    await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.className).toContain('playing'));
    const scroll=vi.mocked(window.scrollBy);scroll.mockClear();
    vi.spyOn(HTMLElement.prototype,'getBoundingClientRect').mockImplementation(function(this:HTMLElement){const top=this.classList.contains('reader-bar')?0:this.classList.contains('bottom-player')?600:900;return {top,bottom:top+40,left:0,right:100,width:100,height:40,x:0,y:top,toJSON(){}};});
    for(const seconds of [.5,3,10,20]){act(()=>{audio.currentTime=seconds;fireEvent.timeUpdate(audio);});expect(container.querySelector('.verse-active')?.id).toBe('v13');expect((container.querySelector('.rbar-verse-jump select') as HTMLSelectElement).value).toBe('13');}
    expect(scroll).toHaveBeenCalled();const calls=scroll.mock.calls.length;act(()=>{audio.currentTime=23.5;fireEvent.timeUpdate(audio);});expect(scroll).toHaveBeenCalledTimes(calls);
  });
  it('searches the chapter list, persists theme and changes UI language', async () => {
    window.location.hash = '#/home';
    const { container } = render(<App />);
    await waitFor(() =>
      expect(container.querySelectorAll('.chapter-card')).toHaveLength(114),
    );
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: '112' },
    });
    expect(container.querySelectorAll('.chapter-card')).toHaveLength(1);
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'no-such-surah' },
    });
    expect(container.querySelectorAll('.chapter-card')).toHaveLength(0);
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'الفاتحة' },
    });
    expect(container.querySelectorAll('.chapter-card')).toHaveLength(1);
    fireEvent.click(container.querySelector('.home-appearance summary')!);
    fireEvent.change(screen.getByLabelText('Theme'),{target:{value:'dark'}});
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    change(container.querySelector('.nav-lang-select')!, 'ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(localStorage.getItem('lang')).toBe('ar');
  });
  it('continues the last chapter and navigates from the grid', async () => {
    localStorage.setItem('lastChapterId', '112');
    window.location.hash = '#/home';
    const { container } = render(<App />);
    await waitFor(() =>
      expect(container.querySelector('.continue-btn')).toBeTruthy(),
    );
    fireEvent.click(container.querySelector('.continue-btn')!);
    await waitFor(() =>
      expect(container.querySelectorAll('.verse-item')).toHaveLength(4),
    );
    fireEvent.click(container.querySelector('.rbar-back')!);
    await waitFor(() =>
      expect(container.querySelectorAll('.chapter-card')).toHaveLength(114),
    );
  });
  it('configures desktop translation, reflection, view, reciter and backgrounds', async () => {
    const { container } = await openChapter();
    fireEvent.click(screen.getByRole('button', { name: 'Translation' }));
    change(
      container.querySelector('select[data-translation="primary"]')!,
      'en',
    );
    fireEvent.click(screen.getByRole('checkbox'));
    change(
      container.querySelector('select[data-translation="secondary"]')!,
      'fi-legacy',
    );
    await waitFor(() =>
      expect(container.querySelector('.verse-translation.multi')).toBeTruthy(),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Reflect' }));
    fireEvent.click(screen.getByRole('switch', { name: 'Show reflections' }));
    change(container.querySelector('.rbar-panel select')!, 'en');
    await waitFor(() =>
      expect(container.querySelectorAll('.verse-reflection-row')).toHaveLength(
        7,
      ),
    );
    expect(
      container.querySelector('.verse-reflection-row')?.parentElement?.tagName,
    ).toBe('LI');
    fireEvent.click(screen.getByRole('button', { name: 'View' }));
    const panel = container.querySelector('.rbar-panel')!;
    fireEvent.click(within(panel as HTMLElement).getByText('A+'));
    fireEvent.click(within(panel as HTMLElement).getByText('A−'));
    fireEvent.click(within(panel as HTMLElement).getByTitle('Hide Arabic'));
    expect(container.querySelector('.verse-arabic')).toBeNull();
    fireEvent.click(within(panel as HTMLElement).getByTitle('Show Arabic'));
    fireEvent.click(
      within(panel as HTMLElement).getByTitle('Hide translation'),
    );
    expect(container.querySelector('.verse-trans-col')).toBeNull();
    fireEvent.click(
      within(panel as HTMLElement).getByTitle('Show translation'),
    );
    fireEvent.click(
      within(panel as HTMLElement).getByRole('button', { name: /Parchment/ }),
    );
    expect(document.documentElement.getAttribute('data-bg')).toBe('parchment');
    fireEvent.click(screen.getByRole('button', { name: 'Reciter' }));
    change(container.querySelector('.rbar-panel select')!, '3');
    await waitFor(() =>
      expect(
        fetcher.mock.calls.some(([p]) =>
          String(p).includes('/ayah-audio/3/1.json'),
        ),
      ).toBe(true),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dark mode' }));
    expect(localStorage.getItem('theme')).toBe('dark');
  });
  it('reader theme control returns an explicit dark preference to light',async()=>{localStorage.setItem('theme','dark');await openChapter(112);fireEvent.click(screen.getByRole('button',{name:'Light mode'}));expect(localStorage.getItem('theme')).toBe('light');expect(document.documentElement).toHaveAttribute('data-theme','light');});
  it('copies Arabic, translation and reflections and resets confirmation', async () => {
    const { container } = await openChapter();
    fireEvent.click(screen.getByRole('button', { name: 'Reflect' }));
    fireEvent.click(screen.getByRole('switch', { name: 'Show reflections' }));
    change(container.querySelector('.rbar-panel select')!, 'en');
    await waitFor(() =>
      expect(container.querySelector('.copy-reflection')).toBeTruthy(),
    );
    vi.useFakeTimers();
    try {
      for (const selector of ['.copy-ar', '.copy-trans', '.copy-reflection']) {
        const button = container.querySelector(selector)!;
        await act(async () => {
          fireEvent.click(button);
        });
        expect(button.textContent).toBe('✓');
        act(() => {
          vi.advanceTimersByTime(2000);
        });
        expect(button.querySelector('svg')).not.toBeNull();
      }
      expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(3);
    } finally {
      vi.useRealTimers();
    }
  });
  it('supports mobile settings and closing by Escape or overlay', async () => {
    const { container } = await openChapter();
    fireEvent.click(screen.getByRole('button', { name: 'Reader settings' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    const sheet = container.querySelector('.mobile-sheet')!;
    fireEvent.click(
      within(sheet as HTMLElement).getByRole('switch', {
        name: 'Show reflections',
      }),
    );
    const reflection = within(sheet as HTMLElement).getByRole('combobox', {
      name: 'Reflection language',
    });
    change(reflection, 'fi');
    fireEvent.click(within(sheet as HTMLElement).getByText('A+'));
    fireEvent.click(within(sheet as HTMLElement).getByText('A−'));
    fireEvent.click(within(sheet as HTMLElement).getByTitle('Hide Arabic'));
    fireEvent.click(within(sheet as HTMLElement).getByTitle('Show Arabic'));
    fireEvent.click(
      within(sheet as HTMLElement).getByTitle('Hide translation'),
    );
    fireEvent.click(
      within(sheet as HTMLElement).getByTitle('Show translation'),
    );
    fireEvent.click(
      within(sheet as HTMLElement).getByRole('button', { name: /Sage/ }),
    );
    await act(async () => {
      change(sheet.querySelector('.nav-lang-select')!, 'fi');
    });
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => setLanguage('en'));
    fireEvent.click(screen.getByRole('button', { name: 'Reader settings' }));
    change(
      Array.from(container.querySelectorAll('.mobile-sheet select')).find(
        (select) => select.querySelector('option[value="7"]'),
      )!,
      '7',
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Reader settings' }));
    fireEvent.click(container.querySelector('.mobile-sheet-overlay')!);
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Reader settings' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('keeps mobile reflection selection and availability feedback visible for chapters without data', async () => {
    await openChapter(5);
    fireEvent.click(screen.getByRole('button', { name: 'Reader settings' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('No reflection available')).toBeTruthy();
    expect(
      within(dialog).getByRole('switch', { name: 'Show reflections' }),
    ).toBeTruthy();
  });
  it('renders authoritative Surah 6 word positions before playback', async () => {
    const { container } = await openChapter(6);
    await waitFor(() => expect(container.querySelector('#v1 [data-word-position="14"]')).toBeTruthy());
  });
  it('uses canonical position metadata and follows playback in the header', async () => {
    const { container } = await openChapter(6);
    const audio = container.querySelector('audio')!;
    Object.defineProperty(audio, 'duration', {
      configurable: true,
      value: 4000,
    });
    Object.defineProperty(audio, 'readyState', {
      configurable: true,
      value: 1,
    });
    change(container.querySelector('.rbar-verse-jump select')!, '12');
    fireEvent.click(container.querySelector('.bp-btn-main')!);
    await waitFor(()=>expect(audio.src).toContain('006012.mp3'));
    act(()=>media.metadata(audio));
    expect(audio.currentTime).toBe(0);
    audio.currentTime = 0.5;
    fireEvent.timeUpdate(audio);
    await waitFor(() =>
      expect(
        (
          container.querySelector(
            '.rbar-verse-jump select',
          ) as HTMLSelectElement
        ).value,
      ).toBe('12'),
    );
    expect(container.querySelector('.word-active')).toBeTruthy();
    fireEvent.scroll(window);
    await act(async () => {
      fireEvent.click(container.querySelector('.bp-btn-sm')!);
    });
    await waitFor(() => expect(audio.dataset.basmala).toBe('true'));
    fireEvent.loadedMetadata(audio);
    expect(audio.getAttribute('src')).toContain('001001.mp3');
    expect(audio.currentTime).toBe(0);
  });
  it('opens page mode from the footer and returns to chapter mode', async () => {
    const { container } = await openChapter(19);
    fireEvent.click(
      within(
        container.querySelector('.desktop-reading-mode') as HTMLElement,
      ).getByRole('link', { name: 'Page reading mode' }),
    );
    await waitFor(() =>
      expect(container.querySelector('.page-reader')).toBeTruthy(),
    );
    fireEvent.click(
      within(
        container.querySelector(
          '.page-reader-bottom > .desktop-reading-mode',
        ) as HTMLElement,
      ).getByRole('link', { name: 'Chapter reading mode' }),
    );
    await waitFor(() =>
      expect(container.querySelector('.reader-bar')).toBeTruthy(),
    );
  });
});

it.each(['en','fi','ar'])('shows the package version in the localized %s home footer',async language=>{setLanguage(language);window.location.hash='#/home';const {container}=render(<App/>);await waitFor(()=>expect(container.querySelector('footer p')?.textContent).toContain('v'+version));expect(container.querySelector('footer p')!.textContent).not.toContain('{{version}}');});
