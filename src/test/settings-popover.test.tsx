import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import SettingsPopover from '../components/SettingsPopover';
import { setLanguage } from '../i18n';
afterEach(cleanup);
describe('Settings popover', () => {
  it('ignores inside clicks and unrelated keys, including when closed', () => {
    const { container } = render(
      <SettingsPopover>
        <input aria-label="Choice" />
      </SettingsPopover>,
    );
    const details = container.querySelector('details')!;
    fireEvent.pointerDown(document.body);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(details.open).toBe(false);
    fireEvent.click(container.querySelector('summary')!);
    fireEvent.pointerDown(screen.getByRole('textbox'));
    fireEvent.keyDown(document, { key: 'ArrowDown' });
    expect(details.open).toBe(true);
  });
  it('closes on Escape and restores focus to its summary', () => {
    setLanguage('en');
    const { container } = render(
      <SettingsPopover>
        <input aria-label="Choice" />
      </SettingsPopover>,
    );
    const details = container.querySelector('details')!,
      summary = container.querySelector('summary')!;
    fireEvent.click(summary);
    expect(details.open).toBe(true);
    screen.getByRole('textbox').focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(summary);
  });
  it('dismisses when the user clicks outside', () => {
    const { container } = render(<SettingsPopover>Settings</SettingsPopover>);
    const details = container.querySelector('details')!;
    fireEvent.click(container.querySelector('summary')!);
    fireEvent.pointerDown(document.body);
    expect(details.open).toBe(false);
  });
});
