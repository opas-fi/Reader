import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { loadJson, useJsonResource } from '../hooks/useJsonResource';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it('disables a pending resource without exposing its stale value',()=>{vi.stubGlobal('fetch',vi.fn(()=>new Promise(()=>{})));const {result,rerender}=renderHook(({url}:{url:string|null})=>useJsonResource(url),{initialProps:{url:'/test/disabled-while-pending.json' as string|null}});rerender({url:null});expect(result.current).toEqual({data:null,loading:false,error:null,key:null});});
it('retains a cached null as a completed resource when another URL is selected', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response('null')),
  );
  await loadJson('/test/cached-null.json');
  const { result, rerender } = renderHook(({ url }) => useJsonResource(url), {
    initialProps: { url: '/test/other.json' },
  });
  rerender({ url: '/test/cached-null.json' });
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.data).toBeNull();
  expect(result.current.error).toBeNull();
});
it('reports non-Error failures and ignores stale rejected responses', async () => {
  let reject!: (reason: unknown) => void;
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((_, fail) => {
            reject = fail;
          }),
      )
      .mockRejectedValue('offline'),
  );
  const { result, rerender } = renderHook(({ url }) => useJsonResource(url), {
    initialProps: { url: '/test/old-failure.json' },
  });
  rerender({ url: '/test/current-failure.json' });
  await waitFor(() => expect(result.current.error).toBe('offline'));
  await act(async () => reject('stale failure'));
  expect(result.current.error).toBe('offline');
});


it('expires a hung request, preserves deduplication and retries without late cache poisoning', async () => {
 vi.useFakeTimers();
 try {
  let old!:(r:Response)=>void;
  const fetcher=vi.fn().mockImplementationOnce(()=>new Promise(resolve=>old=resolve)).mockResolvedValue(new Response('{"version":2}'));
  vi.stubGlobal('fetch',fetcher);
  const url='/test/deadline-retry.json',first=loadJson(url);
  expect(loadJson(url)).toBe(first);
  const rejected=expect(first).rejects.toThrow('Resource request timed out');
  await vi.advanceTimersByTimeAsync(30000);await rejected;
  expect(fetcher.mock.calls[0][1].signal.aborted).toBe(true);
  expect(await loadJson(url)).toEqual({version:2});
  old(new Response('{"version":1}'));await vi.advanceTimersByTimeAsync(0);
  expect(await loadJson(url)).toEqual({version:2});expect(fetcher).toHaveBeenCalledTimes(2);
 } finally {vi.useRealTimers();}
});

it('invalidates pending work and isolates an old rejection from a fresh shared request', async () => {
 const {forgetJson}=await import('../hooks/useJsonResource');
 let fail!:(e:Error)=>void,finish!:(r:Response)=>void;
 const fetcher=vi.fn().mockImplementationOnce(()=>new Promise((_,reject)=>fail=reject)).mockImplementationOnce(()=>new Promise(resolve=>finish=resolve));vi.stubGlobal('fetch',fetcher);
 const url='/test/invalidated-pending.json',old=loadJson(url),rejected=expect(old).rejects.toThrow('Resource request invalidated');
 forgetJson(url);await rejected;const fresh=loadJson(url);fail(Error('late failure'));await Promise.resolve();expect(loadJson(url)).toBe(fresh);
 finish(new Response('{"fresh":true}'));expect(await fresh).toEqual({fresh:true});expect(fetcher).toHaveBeenCalledTimes(2);
});

it('bounds response-body parsing and exposes hook recovery on revision', async () => {
 vi.useFakeTimers();
 try {
  vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce({ok:true,headers:new Headers(),json:()=>new Promise(()=>{})}).mockResolvedValue(new Response('{"ready":true}')));
  const {result,rerender}=renderHook(({revision})=>useJsonResource('/test/hung-body.json',revision),{initialProps:{revision:0}});
  await act(async()=>{await vi.advanceTimersByTimeAsync(30000);});expect(result.current.loading).toBe(false);expect(result.current.error).toBe('Resource request timed out');
  await act(async()=>{rerender({revision:1});await vi.advanceTimersByTimeAsync(0);});expect(result.current.data).toEqual({ready:true});expect(result.current.error).toBeNull();
 }finally{vi.useRealTimers();}
});

it('invalidation at response completion never restores cleared cache entries', async()=>{
 const {forgetJson,cachedJson}=await import('../hooks/useJsonResource');
 for(let ticks=0;ticks<10;ticks++){
  const url='/test/invalidation-completion-'+ticks;let body!:(v:unknown)=>void;
  vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce({ok:true,json:()=>new Promise(resolve=>body=resolve)}).mockResolvedValue(new Response('{"fresh":true}')));
  const request=loadJson(url).catch(()=>null);await Promise.resolve();await Promise.resolve();body({old:true});
  for(let i=0;i<ticks;i++)await Promise.resolve();forgetJson(url);await request;
  expect(cachedJson(url)).toBeUndefined();expect(await loadJson(url)).toEqual({fresh:true});
 }
});

it('one departing consumer does not abort another consumer of the same pending resource',async()=>{
 let finish!:(r:Response)=>void;const fetcher=vi.fn(()=>new Promise<Response>(resolve=>finish=resolve));vi.stubGlobal('fetch',fetcher);
 const a=renderHook(()=>useJsonResource('/test/shared-consumers.json')),b=renderHook(()=>useJsonResource('/test/shared-consumers.json'));a.unmount();
 expect(fetcher).toHaveBeenCalledTimes(1);expect((fetcher.mock.calls[0] as unknown as [string,{signal:AbortSignal}])[1].signal.aborted).toBe(false);
 await act(async()=>{finish(new Response('{"ready":true}'));});expect(b.result.current.data).toEqual({ready:true});
});
