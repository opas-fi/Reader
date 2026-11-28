import {writeOptionalCacheReport} from './cache-session-report';
import {afterEach,expect,it,vi} from 'vitest';
import {readFileSync,existsSync} from 'node:fs';
import {loadJson,cachedJson,jsonCacheSnapshot,forgetJson} from '../hooks/useJsonResource';
afterEach(()=>vi.unstubAllGlobals());
it('bounds retained JSON across all chapters, languages and reciters while safely refetching older resources',async()=>{
 const groups=['verses','words','translations/fi','translations/fi-legacy','reflections/fi','reflections/en','ayah-audio/7','ayah-audio/3','surah-info','surah-info-fi'];
 const urls=['/data/chapters.json','/data/metadata/reflection-catalog.json',...Array.from({length:114},(_,i)=>i+1).flatMap(chapter=>groups.map(group=>'/data/'+group+'/'+chapter+'.json').filter(url=>existsSync('public'+url)))];
 for(const url of urls)forgetJson(url);
 const inventory:{url:string;rawBytes:number;serializedBytes:number}[]=[];let latest:unknown;
 const fetcher=vi.fn(async(url:string)=>new Response(readFileSync('public'+url,'utf8')));vi.stubGlobal('fetch',fetcher);
 for(const url of urls){const data=await loadJson(url);inventory.push({url,rawBytes:readFileSync('public'+url).byteLength,serializedBytes:new TextEncoder().encode(JSON.stringify(data)).byteLength});if(url==='/data/verses/114.json')latest=data;}
 const retained=inventory.filter(row=>cachedJson(row.url)!==undefined);const report={cache:jsonCacheSnapshot(),requested:urls.length,fetches:fetcher.mock.calls.length,rawBytes:inventory.reduce((n,r)=>n+r.rawBytes,0),serializedBytesLoaded:inventory.reduce((n,r)=>n+r.serializedBytes,0),retainedEntries:retained.length,retainedSerializedBytes:retained.reduce((n,r)=>n+r.serializedBytes,0),scope:'Real app loadJson and validators; filesystem transport. Serialized size is not a browser heap measurement.',inventory};
 const target=process.env.READER_CACHE_REPORT;
 const exported=writeOptionalCacheReport(report,target);
 if(exported.status==='unavailable')console.info('Optional cache diagnostic not written ('+exported.code+'); cache assertions remain enforced.');
 else if(exported.status==='written')console.info('Optional cache diagnostic written: '+target);
 expect(report.fetches).toBe(urls.length);expect(retained.length).toBeLessThanOrEqual(64);expect(report.retainedSerializedBytes).toBeLessThanOrEqual(8*1024*1024);expect(cachedJson('/data/verses/114.json')).toBe(latest);
 const before=fetcher.mock.calls.length;await loadJson('/data/verses/1.json');expect(fetcher.mock.calls.length).toBe(before+1);expect(cachedJson('/data/verses/114.json')).toBe(latest);
});
