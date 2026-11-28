import {beforeEach,afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,act} from '@testing-library/react';
import PageAudio from '../components/PageAudio';
import {setLanguage} from '../i18n';
import * as source from '../utils/ayahAudio';
import {installAyahMedia} from './ayah-test-fixtures';
import {createRef} from 'react';
import type {AyahAudioHandle} from '../components/AyahAudio';
let media:ReturnType<typeof installAyahMedia>;
beforeEach(()=>{localStorage.clear();setLanguage('en');media=installAyahMedia();});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();localStorage.clear();});
it('loads the first page verse MP3 at zero and resumes without reloading',async()=>{
 const position=vi.fn(),{container}=render(<PageAudio page={1} onPosition={position}/>),audio=container.querySelector('audio')!,button=container.querySelector('.page-play-button')!;
 fireEvent.click(button);await waitFor(()=>expect(audio.src).toContain('001001.mp3'));expect(media.play).not.toHaveBeenCalled();
 act(()=>media.metadata(audio));await waitFor(()=>expect(button.textContent).toBe('Ⅱ'));expect(audio.currentTime).toBe(0);
 audio.currentTime=1;fireEvent.timeUpdate(audio);expect(position).toHaveBeenLastCalledWith({verse:'1:1',word:2,words:[2]});
 fireEvent.click(button);expect(button.textContent).toBe('▶');fireEvent.click(button);await waitFor(()=>expect(button.textContent).toBe('Ⅱ'));expect(media.load.mock.contexts.filter(element=>element===audio)).toHaveLength(1);expect(audio.currentTime).toBe(1);
});
it.each(['load','media','resume'])('reports a %s failure and permits a fresh retry',async failure=>{
 if(failure==='load')vi.spyOn(source,'resolveAyah').mockRejectedValueOnce(Error('offline'));
 const {container}=render(<PageAudio page={1}/>),audio=container.querySelector('audio')!,button=container.querySelector('.page-play-button')!;
 fireEvent.click(button);
 if(failure!=='load'){await waitFor(()=>expect(audio.src).toContain('001001'));act(()=>media.metadata(audio));await waitFor(()=>expect(button.textContent).toBe('Ⅱ'));if(failure==='media')fireEvent.error(audio);else{fireEvent.click(button);media.play.mockRejectedValueOnce(Error('blocked'));fireEvent.click(button);}}
 await screen.findByRole('alert');expect(button.hasAttribute('disabled')).toBe(false);fireEvent.click(screen.getByRole('button',{name:'Retry'}));await waitFor(()=>expect(audio.src).toContain('001001'));act(()=>media.metadata(audio));await waitFor(()=>expect(button.textContent).toBe('Ⅱ'));expect(screen.queryByRole('alert')).toBeNull();
});
it('stops after the last verse on the page and does not advance on word timing end',async()=>{
 const {container}=render(<PageAudio page={1}/>),audio=container.querySelector('audio')!,button=container.querySelector('.page-play-button')!;fireEvent.click(button);
 for(let verse=1;verse<=7;verse++){await waitFor(()=>expect(audio.src).toContain('001'+String(verse).padStart(3,'0')+'.mp3'));act(()=>media.metadata(audio));await waitFor(()=>expect(button.textContent).toBe('Ⅱ'));audio.currentTime=100;fireEvent.timeUpdate(audio);expect(audio.src).toContain('001'+String(verse).padStart(3,'0')+'.mp3');fireEvent.ended(audio);}
 await waitFor(()=>expect(button.textContent).toBe('▶'));expect(media.play).toHaveBeenCalledTimes(7);
});
it('uses the persisted reciter and exposes the actual source for debugging',async()=>{
 localStorage.setItem('reciterId','3');const changed=vi.fn(),{container}=render(<PageAudio page={1} onState={changed}/>);fireEvent.click(container.querySelector('.page-play-button')!);await waitFor(()=>expect(container.querySelector('audio')!.src).toContain('001001'));act(()=>media.metadata(container.querySelector('audio')!));await waitFor(()=>expect(changed.mock.calls.at(-1)?.[0].source).toContain('001001.mp3'));
});
it('lets the parent stop and clear an in-flight audio source explicitly',async()=>{
 const ref=createRef<AyahAudioHandle>(),{container}=render(<PageAudio ref={ref} page={1}/>);fireEvent.click(container.querySelector('.page-play-button')!);await waitFor(()=>expect(container.querySelector('audio')?.src).toContain('001001'));act(()=>ref.current!.stop());expect(container.querySelector('audio')?.getAttribute('src')).toBeNull();
});
