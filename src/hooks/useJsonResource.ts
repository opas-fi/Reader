import {publicAssetUrl} from '../utils/publicAssetUrl';
import {JsonCache} from '../utils/jsonCache';
import { readJsonResponse } from '../utils/readJsonResponse';
import {assertReaderResource} from '../utils/resourceContracts';
import { useEffect } from 'react';
import {useResettableState} from './useResettableState';
import {debugDiagnostic} from '../utils/debugDiagnostic';
const cache = new JsonCache();
/** Developer/test diagnostics only: no payloads, URLs or UI/global logging. */
export function jsonCacheSnapshot(){return cache.snapshot();}
export const JSON_REQUEST_TIMEOUT_MS = 30000;
const pending = new Map<string, {promise: Promise<unknown>; expire: (reason: string) => void}>();
export function cachedJson<T>(url: string): T | undefined {
  return cache.get(url) as T | undefined;
}
export function forgetJson(url:string){
  cache.delete(url);
  pending.get(url)?.expire('Resource request invalidated');
}
export function loadJson<T>(url: string): Promise<T> {
  if (cache.has(url)) return Promise.resolve(cache.get(url) as T);
  if (!pending.has(url)) {
    const controller = new AbortController();
    let rejectExpired!: (error: Error) => void;
    const expired = new Promise<never>((_, reject) => { rejectExpired = reject; });
    const entry = {
      promise: null as unknown as Promise<unknown>,
      expire: (reason: string) => {
        clearTimeout(timer);
        pending.delete(url);
        rejectExpired(new Error(reason));
        controller.abort();
      },
    };
    const timer = setTimeout(() => entry.expire('Resource request timed out'), JSON_REQUEST_TIMEOUT_MS);
    const work = (async () => {
      const response = await fetch(publicAssetUrl(url), {signal: controller.signal});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return readJsonResponse(response, url);
    })();
    entry.promise = Promise.race([work, expired])
      .then(data => {
        if (pending.get(url) !== entry) throw Error('Resource request invalidated');
        assertReaderResource(url,data);
        cache.set(url, data);
        return data;
      })
      .catch(error=>{debugDiagnostic(url,error);throw error;})
      .finally(() => {
        clearTimeout(timer);
        if (pending.get(url) === entry) pending.delete(url);
      });
    pending.set(url, entry);
  }
  return pending.get(url)!.promise as Promise<T>;
}
export function useJsonResource<T>(url: string | null, revision = 0) {
  const [state,setState,initial]=useResettableState<{
    key:string|null;data:T|null;loading:boolean;error:string|null;
  }>(JSON.stringify([url,revision]),()=>({key:url,data:url?(cachedJson<T>(url)??null):null,loading:!!url&&!cache.has(url),error:null}));
  useEffect(() => {
    let cancelled = false;
    if(!url||!initial.loading)return;
    void loadJson<T>(url)
      .then((data) => {
        if (!cancelled)
          setState({ key: url, data, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled)
          setState({
            key: url,
            data: null,
            loading: false,
            error: error instanceof Error ? error.message : String(error),
          });
      });
    return () => {
      cancelled = true;
    };
  }, [url, revision,setState,initial.loading]);
  return state;
}
