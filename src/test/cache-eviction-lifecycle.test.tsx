import {afterEach,expect,it,vi} from 'vitest';
import {renderHook,waitFor,cleanup} from '@testing-library/react';
import {cachedJson,forgetJson,loadJson,useJsonResource} from '../hooks/useJsonResource';
afterEach(()=>{cleanup();vi.unstubAllGlobals();vi.useRealTimers();});
it('keeps mounted content intact when its cache index entry is evicted and refetches on a later mount',async()=>{
 const url='/test/eviction-active.json';let version=0;const fetcher=vi.fn(async(input:string)=>new Response(JSON.stringify(input===url?{version:++version}:{input})));vi.stubGlobal('fetch',fetcher);
 const current=renderHook(()=>useJsonResource<{version:number}>(url));await waitFor(()=>expect(current.result.current.data?.version).toBe(1));const held=current.result.current.data;
 for(let n=0;n<70;n++)await loadJson('/test/eviction-pressure-'+n+'.json');expect(cachedJson(url)).toBeUndefined();expect(current.result.current.data).toBe(held);expect(current.result.current.error).toBeNull();
 const later=renderHook(()=>useJsonResource<{version:number}>(url));await waitFor(()=>expect(later.result.current.data?.version).toBe(2));expect(current.result.current.data).toBe(held);expect(held?.version).toBe(1);expect(fetcher.mock.calls.filter(([input])=>input===url)).toHaveLength(2);
});
it.each(['timeout','invalidate'])('preserves shared pending identity through eviction pressure and rejects late %s work',async mode=>{
 vi.useFakeTimers();const url='/test/eviction-pending-'+mode+'.json';let resolveOld!:(response:Response)=>void,attempt=0;
 const fetcher=vi.fn(async(input:string)=>{if(input===url&&attempt++===0)return new Promise<Response>(resolve=>resolveOld=resolve);return new Response(JSON.stringify(input===url?{fresh:true}:{input}));});vi.stubGlobal('fetch',fetcher);
 const first=loadJson(url);expect(loadJson(url)).toBe(first);const rejected=expect(first).rejects.toThrow(mode==='timeout'?'timed out':'invalidated');
 for(let n=0;n<70;n++)await loadJson('/test/eviction-pending-pressure-'+mode+n+'.json');expect(loadJson(url)).toBe(first);expect(fetcher.mock.calls.filter(([input])=>input===url)).toHaveLength(1);
 if(mode==='timeout')await vi.advanceTimersByTimeAsync(30000);else forgetJson(url);await rejected;expect(await loadJson(url)).toEqual({fresh:true});resolveOld(new Response('{"fresh":false}'));for(let n=0;n<8;n++)await Promise.resolve();expect(cachedJson(url)).toEqual({fresh:true});expect(fetcher.mock.calls.filter(([input])=>input===url)).toHaveLength(2);
});
