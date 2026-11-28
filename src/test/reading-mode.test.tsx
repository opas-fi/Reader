import { describe, it, expect, afterEach } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../i18n';
import ReadingModeSwitch from '../components/ReadingModeSwitch';
afterEach(cleanup);
describe('Reading mode navigation', () => {
  it('opens the page containing the current chapter verse', () => {
    render(
      <MemoryRouter>
        <ReadingModeSwitch mode="chapter" surah={19} verse={11} />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('link', { name: 'Sivulukutila' }).getAttribute('href'),
    ).toBe('/page/305?verse=19:11');
    expect(
      screen
        .getByRole('link', { name: 'Suuralukutila' })
        .getAttribute('aria-current'),
    ).toBe('page');
  });
  it('preserves the verse when returning to chapter mode', () => {
    render(
      <MemoryRouter>
        <ReadingModeSwitch mode="page" surah={2} verse={6} />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('link', { name: 'Suuralukutila' }).getAttribute('href'),
    ).toBe('/chapter/2?verse=6');
    expect(
      screen
        .getByRole('link', { name: 'Sivulukutila' })
        .getAttribute('aria-current'),
    ).toBe('page');
  });
});

