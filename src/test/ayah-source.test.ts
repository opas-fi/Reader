import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {forgetJson} from '../hooks/useJsonResource';
import {loadAyahChapter,resolveAyah,ayahPosition} from '../utils/ayahAudio';
import type {AyahChapter} from '../utils/ayahAudio';
import {readFileSync} from 'node:fs';
let document:AyahChapter,manifest:Record<string,{url:string;providerUrl:string}>;
beforeEach(()=>{
 forgetJson('/data/ayah-audio/7/37.json');forgetJson('/ayah-audio-manifest.json');
 document=JSON.parse(readFileSync('public/data/ayah-audio/7/37.json','utf8'));
 const verse=document.verses.splice(129,1)[0];verse.segments=[{from:0,to:1000,positions:[1],range:[0,1]}];document.verses.unshift(verse);
 manifest={};vi.stubGlobal('fetch',vi.fn(async(url:string)=>new Response(JSON.stringify(url.includes('manifest')?manifest:document))));
});
afterEach(()=>vi.unstubAllGlobals());
it('uses the paired provider MP3 when no verified local entry exists',async()=>{const verse=await resolveAyah(7,'37:130');expect(verse.url).toBe(document.verses[0].audioUrl);expect(ayahPosition(verse,0).words).toEqual([1]);expect(ayahPosition(verse,1000).words).toEqual([]);});
it('prefers a verified local verse MP3 and retains relative timings',async()=>{manifest['7/37:130']={url:'/audio/ayah/7/037130.mp3',providerUrl:document.verses[0].audioUrl};expect((await resolveAyah(7,'37:130')).url).toBe('/audio/ayah/7/037130.mp3');});
it.each(['provider','path','format'])('refuses a local %s identity mismatch',async type=>{manifest['7/37:130']={url:type==='path'?'/unverified/037130.mp3':type==='format'?'/audio/ayah/7/037130.flac':'/audio/ayah/7/037130.mp3',providerUrl:type==='provider'?'https://another-recording.test/a.mp3':document.verses[0].audioUrl};await expect(resolveAyah(7,'37:130')).rejects.toThrow('identity mismatch');});
it.each(['schema','reciter','chapter','verses','empty'])('rejects invalid %s metadata',async type=>{if(type==='schema')document.schemaVersion=2;if(type==='reciter')document.reciterId=3;if(type==='chapter')document.chapterId=60;if(type==='verses')(document as unknown as {verses:null}).verses=null;if(type==='empty')document.verses=[];await expect(loadAyahChapter(7,37)).rejects.toThrow('Invalid');});
it('rejects a missing verse or a URL that is not the matching verse MP3',async()=>{await expect(resolveAyah(7,'37:183')).rejects.toThrow('Missing');document.verses[0].audioUrl='https://chapter-audio.test/37.mp3';forgetJson('/data/ayah-audio/7/37.json');await expect(resolveAyah(7,'37:130')).rejects.toThrow('Invalid');});
it('rejects a null response instead of dereferencing it',async()=>{vi.mocked(fetch).mockResolvedValueOnce(new Response('null'));await expect(loadAyahChapter(7,37)).rejects.toThrow('Invalid');});
