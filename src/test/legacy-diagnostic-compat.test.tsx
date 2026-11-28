// These APIs remain for the retained chapter-data diagnostics, not live playback.
import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,renderHook} from '@testing-library/react';
import {useTimings} from '../hooks/useTimings';
import {resolveAudioSource,timingUrl} from '../hooks/useAudioSource';
import {RECITERS} from '../types';
import {basmalaSegment,playChapterSegment,cancelBasmala} from '../utils/basmalaPlayback';
import {playbackPosition} from '../utils/playbackPosition';
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
it('does not fetch disabled legacy timing data',()=>{const fetcher=vi.fn();vi.stubGlobal('fetch',fetcher);const {result}=renderHook(()=>useTimings(77,7,undefined,false));expect(result.current.timings).toEqual({});expect(result.current.loadingTimings).toBe(false);expect(fetcher).not.toHaveBeenCalled();});
it('retains a local inventory match for the diagnostic resolver',async()=>{vi.stubGlobal('fetch',vi.fn(async url=>url==='/recording-manifest.json'?{ok:false}:new Response('["/audio/mishari_al_afasy/77.mp3"]')));expect(await resolveAudioSource(RECITERS[0],77)).toBe('/audio/mishari_al_afasy/77.mp3');});
it('extracts valid legacy Basmala bounds for inspecting old source data',async()=>{vi.stubGlobal('fetch',vi.fn(async(url:string)=>new Response(JSON.stringify(url.includes('/timings/')?{'1:1':{from:60,to:500,words:[[1,60,500]]}}:{'994/1':{url:'https://legacy.test/1.mp3'}}))));expect(await basmalaSegment({...RECITERS[0],id:994})).toEqual({url:'https://legacy.test/1.mp3',from:.06,to:.5});});
it('handles a diagnostic seek into an already-loaded legacy recording without reloading it',async()=>{const audio=document.createElement('audio');audio.setAttribute('src','/already-loaded.mp3');Object.defineProperty(audio,'readyState',{value:1});const play=vi.spyOn(audio,'play').mockResolvedValue();const load=vi.spyOn(audio,'load').mockImplementation(()=>{});await playChapterSegment(audio,{url:'/already-loaded.mp3',from:1});expect(play).toHaveBeenCalledOnce();expect(load).not.toHaveBeenCalled();cancelBasmala(audio);});
it('does not invent word positions when a legacy timing row omits its words',()=>{expect(playbackPosition({'1:1':{from:0,to:100} as never},10)).toEqual({verse:'1:1',word:null});});
it('preserves a diagnostic timing version and does not prematurely finish a legacy prefix',async()=>{
 expect(timingUrl(7,1,'verified-source')).toBe('/data/timings/7/1.json?v=verified-source');const audio=document.createElement('audio');vi.spyOn(audio,'load').mockImplementation(()=>{});vi.spyOn(audio,'pause').mockImplementation(()=>{});vi.spyOn(audio,'play').mockResolvedValue();const pending=playChapterSegment(audio,{url:'/legacy-main.mp3',from:0},{url:'/legacy-prefix.mp3',from:0,to:6});audio.dispatchEvent(new Event('loadedmetadata'));await pending;audio.currentTime=.5;audio.dispatchEvent(new Event('timeupdate'));expect(audio.getAttribute('src')).toBe('/legacy-prefix.mp3');cancelBasmala(audio);
});
