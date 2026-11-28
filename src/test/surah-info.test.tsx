import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderInfoText } from '../utils/renderInfoText';
describe('Surah information formatting', () => {
  it('renders headings and paragraphs without executing supplied markup', () => {
    const { container } = render(
      <div>
        {renderInfoText(
          '<h2 onclick="alert(1)">Name</h2><p>About this Surah &amp; its name.</p><script>alert(1)</script>',
        )}
      </div>,
    );
    expect(screen.getByRole('heading', { name: 'Name' })).toBeTruthy();
    expect(screen.getByText('About this Surah & its name.')).toBeTruthy();
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('[onclick]')).toBeNull();
  });
});
