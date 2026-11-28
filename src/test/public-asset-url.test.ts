import {afterEach,expect,it,vi} from 'vitest';
import {publicAssetUrl} from '../utils/publicAssetUrl';
import {forgetJson,loadJson} from '../hooks/useJsonResource';
import {resolveAyah} from '../utils/ayahAudio';
import {readFileSync} from 'node:fs';
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();forgetJson('/data/chapters.json');forgetJson('/data/ayah-audio/7/112.json');forgetJson('/ayah-audio-manifest.json');});
it.each(['/','/quran-reader/','/nested/reader/'])('resolves public URLs at %s without changing providers, relative URLs or hashes',base=>{
 for(const path of ['/data/chapters.json','/audio/ayah/7/112001.mp3','/favicon.svg?v=2','/data/words/1.json?v=abc'])expect(publicAssetUrl(path,base)).toBe(base+path.slice(1));
 for(const path of ['https://verses.quran.com/Alafasy/mp3/112001.mp3','//cdn.test/file.mp3','relative.json','#/chapter/1',''])expect(publicAssetUrl(path,base)).toBe(path);
});
it('fetches under the deployment base while retaining logical resource/cache keys',async()=>{
 vi.stubEnv('BASE_URL','/quran-reader/');const data=JSON.parse(readFileSync('public/data/chapters.json','utf8'));const fetcher=vi.fn(async(_url:string)=>new Response(JSON.stringify(data)));vi.stubGlobal('fetch',fetcher);forgetJson('/data/chapters.json');expect(await loadJson('/data/chapters.json')).toEqual(data);await loadJson('/data/chapters.json');expect(fetcher).toHaveBeenCalledTimes(1);expect(fetcher.mock.calls[0][0]).toBe('/quran-reader/data/chapters.json');
});
it.each([true,false])('retains verified local-first/provider identity under a repository base (local=%s)',async local=>{
 vi.stubEnv('BASE_URL','/quran-reader/');const data=JSON.parse(readFileSync('public/data/ayah-audio/7/112.json','utf8'));const verse=data.verses[0];const manifest=local?{'7/112:1':{url:'/audio/ayah/7/112001.mp3',providerUrl:verse.audioUrl}}:{};
 vi.stubGlobal('fetch',vi.fn(async(url:string)=>new Response(JSON.stringify(url.includes('manifest')?manifest:data))));forgetJson('/data/ayah-audio/7/112.json');forgetJson('/ayah-audio-manifest.json');expect((await resolveAyah(7,'112:1')).url).toBe(local?'/quran-reader/audio/ayah/7/112001.mp3':verse.audioUrl);
});
