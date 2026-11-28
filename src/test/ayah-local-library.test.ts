import {AyahPreloader} from '../utils/ayahPreloader';
import {expect,it,vi,afterEach} from 'vitest';
import {readFileSync,existsSync} from 'node:fs';
import {buildAyahAudioManifest} from '../../ayah-audio-manifest';
import {resolveAyah} from '../utils/ayahAudio';
import {loadJson} from '../hooks/useJsonResource';
vi.mock('../hooks/useJsonResource',()=>({loadJson:vi.fn()}));
afterEach(()=>vi.restoreAllMocks());
it('selects every verified local verse of Surahs 112–114 for both installed reciters',async()=>{
 const manifest=buildAyahAudioManifest(process.cwd());
 vi.mocked(loadJson).mockImplementation(async url=>url.includes('manifest')?manifest:JSON.parse(readFileSync('public'+url,'utf8')));
 let count=0;
 for(const reciter of [7,3])for(const chapter of [112,113,114]){
 const data=JSON.parse(readFileSync('public/data/ayah-audio/'+reciter+'/'+chapter+'.json','utf8'));
 for(const verse of data.verses){const resolved=await resolveAyah(reciter,verse.verseKey);expect(resolved.url).toMatch(/^\/audio\/ayah\//);expect(existsSync('public'+resolved.url)).toBe(true);expect(manifest[reciter+'/'+verse.verseKey].providerUrl).toBe(verse.audioUrl);count++;}
 }
 expect(count).toBe(30);
 expect((await resolveAyah(7,'1:2')).url).toBe('https://verses.quran.com/Alafasy/mp3/001002.mp3');
});

it('preloads the next two installed local MP3s through the real source resolver for both reciters',async()=>{
 const manifest=buildAyahAudioManifest(process.cwd());
 vi.mocked(loadJson).mockImplementation(async url=>url.includes('manifest')?manifest:JSON.parse(readFileSync('public'+url,'utf8')));
 for(const reciter of [7,3])for(const chapter of [112,113,114]){
 const media:HTMLAudioElement[]=[];
 const pool=new AyahPreloader(resolveAyah,()=>{const audio=document.createElement('audio');audio.load=vi.fn();audio.pause=vi.fn();media.push(audio);return audio;});
 await pool.prepare(reciter,[chapter+':2',chapter+':3',chapter+':4']);
 expect(media).toHaveLength(2);
 for(let i=0;i<2;i++){
 const expected='/audio/ayah/'+reciter+'/'+String(chapter).padStart(3,'0')+String(i+2).padStart(3,'0')+'.mp3';
 expect(media[i].getAttribute('src')).toBe(expected);expect(media[i].preload).toBe('auto');expect(existsSync('public'+expected)).toBe(true);expect(media[i].load).toHaveBeenCalledOnce();
 }
 pool.clear();expect(media.every(a=>!a.hasAttribute('src'))).toBe(true);
 }
});
