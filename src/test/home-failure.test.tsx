import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import {readFileSync} from 'node:fs';
import {setLanguage} from '../i18n';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it('shows a chapter-catalog failure instead of presenting an empty successful search', async () => {
  setLanguage('en');
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('', { status: 503 })),
  );
  const { container } = await act(async()=>render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  ));
  expect(await screen.findByRole('button',{name:'Retry'})).not.toBeNull();
  expect(container.textContent).not.toContain('HTTP 503');
  expect(container.querySelectorAll('.chapter-card')).toHaveLength(0);
});

it('recovers the chapter catalog with Retry on the same Home page',async()=>{
 setLanguage('en');const fetcher=vi.fn().mockResolvedValueOnce(new Response('',{status:503})).mockImplementation(async()=>new Response(readFileSync('public/data/chapters.json','utf8')));vi.stubGlobal('fetch',fetcher);
 const {container}=await act(async()=>render(<MemoryRouter><HomePage/></MemoryRouter>));await act(async()=>{fireEvent.click(screen.getByRole('button',{name:'Retry'}));});await waitFor(()=>expect(container.querySelectorAll('.chapter-card')).toHaveLength(114));expect(fetcher).toHaveBeenCalledTimes(2);
});
