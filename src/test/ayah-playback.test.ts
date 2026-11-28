import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {AyahPlayback} from '../utils/ayahPlayback';
import type {AyahPlaybackState} from '../utils/ayahPlayback';
import type {AyahPosition,AyahChapter} from '../utils/ayahAudio';
import type {resolveAyah} from '../utils/ayahAudio';
import {pagePositions} from '../utils/pageNavigation';
const instances:AyahPlayback[]=[];
const flush=async()=>{for(let n=0;n<8;n++)await Promise.resolve();};
it('retry is inert before a failure, so it cannot restart healthy or disposed playback',async()=>{
 const {player,loader}=fixture();await player.retry();expect(loader).not.toHaveBeenCalled();player.dispose();await player.retry();expect(loader).not.toHaveBeenCalled();
});
function fixture(keys=['60:11','60:12','60:13'],reciter=7,custom?:ReturnType<typeof vi.fn>){
 const audio=document.createElement('audio');let paused=true,ready=0;
 Object.defineProperty(audio,'paused',{get:()=>paused});Object.defineProperty(audio,'readyState',{get:()=>ready,configurable:true});
 const play=vi.spyOn(audio,'play').mockImplementation(async()=>{paused=false;audio.dispatchEvent(new Event('play'));});
 audio.pause=vi.fn(()=>{paused=true;audio.dispatchEvent(new Event('pause'));});
 const load=vi.fn(()=>{audio.currentTime=0;ready=0;});audio.load=load;
 const loader=custom??vi.fn(async(id:number,key:string)=>{const d=JSON.parse(readFileSync(`public/data/ayah-audio/${id}/${key.split(':')[0]}.json`,'utf8')) as AyahChapter;const v=d.verses.find(v=>v.verseKey===key);if(!v)throw Error('Missing');return {...v,url:v.audioUrl};});
 const positions:AyahPosition[]=[],states:AyahPlaybackState[]=[];
 const player=new AyahPlayback(audio,reciter,keys,p=>positions.push(p),s=>states.push(s),loader as typeof resolveAyah);instances.push(player);
 const metadata=async()=>{ready=1;audio.dispatchEvent(new Event('loadedmetadata'));await flush();};
 return {audio,player,positions,states,loader,play,load,metadata};
}
beforeEach(()=>{vi.useRealTimers();vi.spyOn(HTMLMediaElement.prototype,'load').mockImplementation(()=>{});vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{});});afterEach(()=>{instances.splice(0).forEach(p=>p.dispose());vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers();});
it('uses a separate MP3 clock for 60:11–13, advances only on native end and ignores duplicate events',async()=>{
 const f=fixture();await f.player.start('60:11');expect(f.audio.src).toContain('060011.mp3');expect(f.play).not.toHaveBeenCalled();await f.metadata();
 f.audio.currentTime=24;f.player.tick(24000);expect(f.positions.at(-1)?.verse).toBe('60:11');expect(f.audio.src).toContain('060011.mp3');
 f.audio.dispatchEvent(new Event('ended'));f.audio.dispatchEvent(new Event('ended'));await flush();expect(f.audio.src).toContain('060012.mp3');expect(f.audio.currentTime).toBe(0);await f.metadata();
 f.audio.currentTime=40;f.player.tick(40000);expect(f.positions.at(-1)?.verse).toBe('60:12');
 f.audio.dispatchEvent(new Event('ended'));await flush();expect(f.audio.src).toContain('060013.mp3');await f.metadata();f.player.tick(21000);expect(f.positions.at(-1)?.verse).toBe('60:13');
 f.audio.dispatchEvent(new Event('ended'));expect(f.positions.at(-1)?.verse).toBeNull();expect(f.states.at(-1)?.playing).toBe(false);
});
it('starts 37:130 at zero, maps its split written word and stops single-verse playback',async()=>{
 const f=fixture(['37:129','37:130','37:131']);await f.player.start('37:130',true);await f.metadata();expect(f.audio.currentTime).toBe(0);
 f.player.tick(3500);expect(f.positions.at(-1)?.words).toEqual([3]);const count=f.positions.length;f.player.tick(3550);expect(f.positions).toHaveLength(count);
 f.player.tick(6300);expect(f.positions.at(-1)).toEqual({verse:'37:130',word:null,words:[]});f.audio.dispatchEvent(new Event('ended'));expect(f.loader).toHaveBeenCalledTimes(1);
});
it('plays complete 1:1 before another Surah, preserves prefix pause/resume and omits duplicates for 1 and 9',async()=>{
 const f=fixture(['112:1']);await f.player.start('112:1');expect(f.audio.src).toContain('001001.mp3');expect(f.audio.dataset.basmala).toBe('true');await f.metadata();f.player.tick(500);expect(f.positions.at(-1)?.verse).toBeNull();
 await f.player.toggle('112:1');expect(f.states.at(-1)?.playing).toBe(false);await f.player.toggle('112:1');expect(f.load).toHaveBeenCalledTimes(1);expect(f.play).toHaveBeenCalledTimes(2);
 f.audio.dispatchEvent(new Event('ended'));expect(f.audio.src).toContain('112001.mp3');expect(f.audio.dataset.basmala).toBeUndefined();await f.metadata();f.player.tick(1000);expect(f.positions.at(-1)?.verse).toBe('112:1');
 for(const key of ['1:1','9:1','112:2']){const x=fixture([key]);await x.player.start(key);expect(x.loader).toHaveBeenCalledTimes(1);expect(x.audio.dataset.basmala).toBeUndefined();}
});
it('honors multi-word intervals without inventing individual times (Sudais 1:1)',async()=>{const f=fixture(['1:1'],3);await f.player.start('1:1');await f.metadata();f.player.tick(1000);expect(f.positions.at(-1)?.words).toEqual([2,3,4]);});
it('cancels slow metadata preparation when another verse is selected or the reader is closed',async()=>{
 let finish!:(v:unknown)=>void;const loader=vi.fn(()=>new Promise(resolve=>finish=resolve));const f=fixture(['60:12'],7,loader);const pending=f.player.start('60:12');f.player.stop();finish({url:'/old.mp3'});await pending;expect(f.audio.getAttribute('src')).toBeNull();
 const g=fixture(['112:1'],7,vi.fn().mockResolvedValueOnce({url:'/112.mp3'}).mockImplementationOnce(()=>new Promise(resolve=>finish=resolve)));const prefix=g.player.start('112:1');await flush();g.player.dispose();finish({url:'/opening.mp3'});await prefix;expect(g.audio.getAttribute('src')).toBeNull();
});
it('rejects invalid verse requests, loader failure, native media error and metadata timeout; retry starts fresh',async()=>{
 const f=fixture();await f.player.start('60:1');expect(f.states.at(-1)?.error).toBe(true);
 f.loader.mockRejectedValueOnce(Error('offline'));await f.player.start('60:11');expect(f.states.at(-1)?.error).toBe(true);
 await f.player.start('60:11');f.audio.dispatchEvent(new Event('error'));expect(f.states.at(-1)?.busy).toBe(false);expect(f.states.at(-1)?.error).toBe(true);
 vi.useFakeTimers();await f.player.start('60:11');await f.player.toggle('60:11');expect(f.play).not.toHaveBeenCalled();vi.advanceTimersByTime(30001);expect(f.states.at(-1)?.error).toBe(true);
 await f.player.start('60:12');await f.metadata();expect(f.states.at(-1)?.error).toBe(false);
});
it('handles failed initial play and failed resume, and ignores late completion after cancellation',async()=>{
 const f=fixture();await f.player.start('60:11');f.play.mockRejectedValueOnce(Error('blocked'));await f.metadata();expect(f.states.at(-1)?.error).toBe(true);
 await f.player.start('60:11');await f.metadata();await f.player.toggle('60:11');f.play.mockRejectedValueOnce(Error('blocked'));await f.player.toggle('60:11');expect(f.states.at(-1)?.error).toBe(true);
 let done!:()=>void;const g=fixture();await g.player.start('60:11');g.play.mockImplementationOnce(()=>new Promise<void>(resolve=>done=resolve));await g.metadata();g.player.stop();const count=g.states.length;done();await flush();expect(g.states).toHaveLength(count);
});
it('page 604 plays every verse once, with Basmala per Surah, then stops',async()=>{
 const keys=pagePositions(604).map(p=>`${p.surah}:${p.verse}`),f=fixture(keys);await f.player.start(keys[0]);
 const expected=keys.flatMap(key=>key.endsWith(':1')?['001001',key.split(':').map(n=>n.padStart(3,'0')).join('')]:[key.split(':').map(n=>n.padStart(3,'0')).join('')]);
 for(const stem of expected){expect(f.audio.src).toContain(stem+'.mp3');await f.metadata();f.audio.dispatchEvent(new Event('ended'));f.audio.dispatchEvent(new Event('ended'));await flush();}
 expect(f.states.at(-1)?.playing).toBe(false);expect(f.positions.at(-1)?.verse).toBeNull();
});
it('accepts already-loaded metadata, ignores duplicate metadata and restarts after a native end',async()=>{
 const f=fixture(['37:130']);Object.defineProperty(f.audio,'readyState',{get:()=>1});await f.player.start('37:130',true);await flush();expect(f.play).toHaveBeenCalledTimes(1);f.audio.dispatchEvent(new Event('loadedmetadata'));await flush();expect(f.play).toHaveBeenCalledTimes(1);
 f.audio.dispatchEvent(new Event('ended'));await f.player.toggle('37:130');await flush();expect(f.load).toHaveBeenCalledTimes(2);
});
it('uses the default paired loader when no injected loader is supplied',async()=>{
 vi.stubGlobal('fetch',vi.fn(async(url:string)=>url.includes('manifest')?new Response('{}'):new Response(readFileSync('public'+url,'utf8'))));
 const audio=document.createElement('audio');vi.spyOn(audio,'pause').mockImplementation(()=>{});vi.spyOn(audio,'load').mockImplementation(()=>{});
 const player=new AyahPlayback(audio,7,['37:130'],()=>{},()=>{});instances.push(player);await player.start('37:130');expect(audio.src).toContain('037130.mp3');
});
it('ignores ended and error events without an active request',()=>{const f=fixture();f.audio.dispatchEvent(new Event('ended'));f.audio.dispatchEvent(new Event('error'));expect(f.states).toHaveLength(0);f.player.stop();const count=f.states.length;f.audio.dispatchEvent(new Event('ended'));f.audio.dispatchEvent(new Event('error'));expect(f.states).toHaveLength(count);});
it('a per-verse toggle cancels a different pending request, switches while playing and resumes the same clip',async()=>{
 const f=fixture();await f.player.start('60:11');await f.player.toggle('60:12',true);expect(f.audio.src).toContain('060012');await f.metadata();await f.player.toggle('60:13',true);expect(f.audio.src).toContain('060013');await f.metadata();f.audio.currentTime=3;await f.player.toggle('60:13',true);const loads=f.load.mock.calls.length;await f.player.toggle('60:13',true);expect(f.audio.currentTime).toBe(3);expect(f.load).toHaveBeenCalledTimes(loads);f.audio.dispatchEvent(new Event('ended'));expect(f.states.at(-1)?.playing).toBe(false);
});

it('warms only the next two reading-range verses without touching foreground time or volume',async()=>{
 const created:HTMLAudioElement[]=[],native=document.createElement.bind(document);
 vi.spyOn(document,'createElement').mockImplementation(((tag:string,...args:unknown[])=>{const element=native(tag,...args as []);if(tag==='audio')created.push(element as HTMLAudioElement);return element;}) as typeof document.createElement);
 const f=fixture(['60:10','60:11','60:12','60:13']);f.audio.volume=.4;
 await f.player.start('60:10');await flush();
 expect(f.loader.mock.calls.map(c=>c[1])).toEqual(['60:10','60:11','60:12']);
 expect(created.slice(1).map(a=>a.getAttribute('src'))).toEqual(['https://verses.quran.com/Alafasy/mp3/060011.mp3','https://verses.quran.com/Alafasy/mp3/060012.mp3']);
 await f.metadata();f.audio.currentTime=4;f.player.tick(4000);expect(f.audio.currentTime).toBe(4);expect(f.audio.volume).toBe(.4);expect(f.positions.at(-1)?.verse).toBe('60:10');
 f.player.stop();expect(created.slice(1).every(a=>!a.hasAttribute('src'))).toBe(true);
 await f.player.start('60:13');await flush();expect(created.filter(a=>a!==f.audio&&a.hasAttribute('src'))).toHaveLength(0);
});


it('bounds the whole preparation including Basmala and ignores expired loader completions',async()=>{
 vi.useFakeTimers();let finish!:(v:unknown)=>void;
 const loader=vi.fn().mockImplementationOnce(()=>new Promise(resolve=>finish=resolve)).mockResolvedValue({url:'/fresh.mp3',verseKey:'60:12',segments:[]});
 const f=fixture(['60:12'],7,loader),pending=f.player.start('60:12');
 await vi.advanceTimersByTimeAsync(30000);expect(f.states.at(-1)).toMatchObject({busy:false,error:true});await pending;
 await f.player.start('60:12',true);finish({url:'/old.mp3'});await flush();expect(f.audio.getAttribute('src')).toBe('/fresh.mp3');await f.metadata();expect(f.states.at(-1)).toMatchObject({busy:false,error:false,playing:true});
 const g=fixture(['112:1'],7,vi.fn().mockResolvedValueOnce({url:'/main.mp3'}).mockImplementationOnce(()=>new Promise(()=>{})));
 const prefix=g.player.start('112:1');await vi.advanceTimersByTimeAsync(30000);await prefix;expect(g.states.at(-1)).toMatchObject({busy:false,error:true});expect(g.audio.hasAttribute('src')).toBe(false);
});

it('stop settles a never-ending preparation without reporting an error',async()=>{
 const f=fixture(['60:12'],7,vi.fn(()=>new Promise(()=>{}))),pending=f.player.start('60:12');f.player.stop();await pending;expect(f.states.at(-1)).toMatchObject({busy:false,error:false});
});

it('keeps one deadline across metadata and native play, then bounds the main clip after Basmala',async()=>{
 vi.useFakeTimers();
 const f=fixture(['60:12']);await f.player.start('60:12',true);await vi.advanceTimersByTimeAsync(20000);
 let finish!:()=>void;f.play.mockImplementationOnce(()=>new Promise<void>(resolve=>finish=resolve));await f.metadata();await vi.advanceTimersByTimeAsync(10000);
 expect(f.states.at(-1)).toMatchObject({error:true,busy:false});const count=f.states.length;finish();f.audio.dispatchEvent(new Event('play'));await flush();expect(f.states).toHaveLength(count);
 const g=fixture(['112:1']);await g.player.start('112:1',true);await g.metadata();await vi.advanceTimersByTimeAsync(60000);expect(g.states.at(-1)?.error).toBe(false);
 g.audio.dispatchEvent(new Event('ended'));await vi.advanceTimersByTimeAsync(30000);expect(g.states.at(-1)).toMatchObject({error:true,busy:false});
});

it.each(['main','Basmala'])('cancellation wins at each microtask boundary of %s completion',async(stage)=>{
 for(let ticks=0;ticks<5;ticks++){
  let finish!:(v:unknown)=>void;
  const deferred=()=>new Promise(resolve=>finish=resolve);
  const loader=stage==='main'?vi.fn(deferred):vi.fn().mockResolvedValueOnce({url:'/main.mp3'}).mockImplementationOnce(deferred);
  const key=stage==='main'?'60:12':'112:1',f=fixture([key],7,loader),pending=f.player.start(key,true);
  if(stage==='Basmala')await flush();finish({url:'/late.mp3'});
  for(let i=0;i<ticks;i++)await Promise.resolve();f.player.stop();await pending;
  expect(f.audio.hasAttribute('src')).toBe(false);expect(f.states.at(-1)).toMatchObject({busy:false,error:false,playing:false});
 }
});

it('keeps matching warm files through natural handoff and reuses the overlapping next verse without reloading it',async()=>{
 const created:HTMLAudioElement[]=[],native=document.createElement.bind(document);
 vi.spyOn(document,'createElement').mockImplementation(((tag:string,...args:unknown[])=>{const node=native(tag,...args as []);if(tag==='audio')created.push(node as HTMLAudioElement);return node;}) as typeof document.createElement);
 const f=fixture(['60:10','60:11','60:12','60:13']);f.audio.volume=.37;await f.player.start('60:10');await flush();await f.metadata();
 const warming=()=>created.filter(a=>a!==f.audio&&a.hasAttribute('src'));
 const first=warming().find(a=>a.src.includes('060011'))!,overlap=warming().find(a=>a.src.includes('060012'))!;expect(warming()).toHaveLength(2);
 const overlapLoads=()=>vi.mocked(HTMLMediaElement.prototype.load).mock.contexts.filter(a=>a===overlap).length;expect(overlapLoads()).toBe(1);
 f.audio.dispatchEvent(new Event('ended'));await flush();expect(f.audio.src).toContain('060011');expect(first.getAttribute('src')).not.toBeNull();expect(overlap.getAttribute('src')).not.toBeNull();expect(warming()).toHaveLength(2);
 await f.metadata();await flush();expect(first.getAttribute('src')).toBeNull();expect(warming()).toHaveLength(2);expect(warming()).toContain(overlap);expect(overlapLoads()).toBe(1);expect(warming().some(a=>a.src.includes('060013'))).toBe(true);expect(f.audio.currentTime).toBe(0);expect(f.audio.volume).toBe(.37);expect(f.positions.at(-1)?.verse).toBe('60:11');
 await f.player.start('60:13',true);await flush();expect(warming()).toHaveLength(0);f.player.stop();
});
it('retains the target warm file across a Basmala handoff until the main recording actually starts',async()=>{
 const created:HTMLAudioElement[]=[],native=document.createElement.bind(document);
 vi.spyOn(document,'createElement').mockImplementation(((tag:string,...args:unknown[])=>{const node=native(tag,...args as []);if(tag==='audio')created.push(node as HTMLAudioElement);return node;}) as typeof document.createElement);
 const f=fixture(['111:5','112:1','112:2','112:3']);await f.player.start('111:5');await flush();await f.metadata();const warm=created.find(a=>a!==f.audio&&a.src.includes('112001'))!;
 f.audio.dispatchEvent(new Event('ended'));await flush();expect(f.audio.dataset.basmala).toBe('true');expect(warm.getAttribute('src')).not.toBeNull();await f.metadata();expect(warm.getAttribute('src')).not.toBeNull();
 f.audio.dispatchEvent(new Event('ended'));expect(f.audio.src).toContain('112001');expect(warm.getAttribute('src')).not.toBeNull();await f.metadata();await flush();expect(warm.getAttribute('src')).toBeNull();expect(f.states.at(-1)?.playing).toBe(true);
});

it.each(['stop','error','manual','dispose','timeout'])('releases retained warm sources when an in-flight handoff is cancelled by %s',async action=>{
 const created:HTMLAudioElement[]=[],native=document.createElement.bind(document);vi.spyOn(document,'createElement').mockImplementation(((tag:string,...args:unknown[])=>{const node=native(tag,...args as []);if(tag==='audio')created.push(node as HTMLAudioElement);return node;}) as typeof document.createElement);
 const f=fixture(['60:10','60:11','60:12','60:13']);await f.player.start('60:10');await flush();await f.metadata();if(action==='timeout')vi.useFakeTimers();f.audio.dispatchEvent(new Event('ended'));await flush();expect(created.filter(a=>a!==f.audio&&a.hasAttribute('src'))).toHaveLength(2);
 if(action==='error')f.audio.dispatchEvent(new Event('error'));else if(action==='manual')await f.player.start('60:13',true);else if(action==='timeout')await vi.advanceTimersByTimeAsync(30001);else if(action==='dispose')f.player.dispose();else f.player.stop();
 expect(created.filter(a=>a!==f.audio&&a.hasAttribute('src'))).toHaveLength(0);if(action==='error'||action==='timeout')expect(f.states.at(-1)?.error).toBe(true);expect(f.audio.volume).toBe(1);
});
