import { describe, expect, it } from 'vitest';
import {
  activeReadingElement,
  readingScrollDelta,
} from '../utils/readingScroll';
import { playbackFollowAllowed } from '../utils/playbackFollow';
describe('Reading follow scroll', () => {
  it('temporarily contains the reported Alafasy 60:11–13 oscillation only', () => {
    expect(playbackFollowAllowed(7, '60:11')).toBe(false);
    expect(playbackFollowAllowed(7, '60:12')).toBe(false);
    expect(playbackFollowAllowed(3, '60:12')).toBe(true);
    expect(playbackFollowAllowed(7, '60:13')).toBe(false);
    expect(playbackFollowAllowed(7, '60:10')).toBe(true);
    expect(playbackFollowAllowed(3, '60:13')).toBe(true);
    expect(playbackFollowAllowed(7, null)).toBe(true);
  });
  it('keeps an oversized visible verse stable while word timing is unavailable', () => {
    expect(readingScrollDelta({ top: 20, bottom: 1000 }, 60, 650)).toBe(0);
    expect(readingScrollDelta({ top: 700, bottom: 1600 }, 60, 650)).toBe(624);
    expect(readingScrollDelta({ top: -1000, bottom: -100 }, 60, 650)).toBe(
      -1076,
    );
  });
  it('targets the spoken word rather than the whole long verse', () => {
    const paper = document.createElement('article');
    paper.innerHTML =
      '<span class="page-verse-active"><span>first</span><span class="word-active">last</span></span>';
    expect(activeReadingElement(paper)?.textContent).toBe('last');
  });
  it('scrolls when a later word falls below the reading viewport', () => {
    expect(readingScrollDelta({ top: 700, bottom: 730 }, 60, 650)).toBe(96);
    expect(readingScrollDelta({ top: 200, bottom: 230 }, 60, 650)).toBe(0);
    expect(readingScrollDelta({ top: 20, bottom: 50 }, 60, 650)).toBe(-56);
  });
});
