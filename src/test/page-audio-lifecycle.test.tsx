import {beforeEach,afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,waitFor,act} from '@testing-library/react';
import PageAudio from '../components/PageAudio';
import {setLanguage} from '../i18n';
import * as source from '../utils/ayahAudio';
import {installAyahMedia} from './ayah-test-fixtures';
let media:ReturnType<typeof installAyahMedia>;
beforeEach(()=>{localStorage.clear();setLanguage('en');media=installAyahMedia();});afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
it('cancels pending verse metadata on unmount and ignores subsequent native events',async()=>{
 let finish!:(value:unknown)=>void;vi.spyOn(source,'resolveAyah').mockImplementation(()=>new Promise(resolve=>finish=resolve as typeof finish));const position=vi.fn(),view=render(<PageAudio page={1} onPosition={position}/>),audio=view.container.querySelector('audio')!;fireEvent.click(view.container.querySelector('button')!);view.unmount();const count=position.mock.calls.length;finish({url:'/stale.mp3'});await act(async()=>{});fireEvent.loadedMetadata(audio);fireEvent.ended(audio);fireEvent.error(audio);expect(media.play).not.toHaveBeenCalled();expect(position).toHaveBeenCalledTimes(count);
});
it('cancels a prepared Basmala when the page changes',async()=>{
 let finish!:(value:unknown)=>void;const original=source.resolveAyah;vi.spyOn(source,'resolveAyah').mockImplementation((id,key)=>key==='1:1'?new Promise(resolve=>finish=resolve as typeof finish):original(id,key));const view=render(<PageAudio page={604}/>);fireEvent.click(view.container.querySelector('.page-play-button')!);await waitFor(()=>expect(finish).toBeTypeOf('function'));view.rerender(<PageAudio page={1}/>);finish({url:'/late-opening.mp3'});await act(async()=>{});expect(view.container.querySelector('audio')?.getAttribute('src')).toBeNull();
});
it.each([false,true])('ignores late play completion after unmount (failure=%s)',async failure=>{
 let done!:()=>void;media.play.mockImplementationOnce(()=>new Promise<void>((resolve,reject)=>done=()=>failure?reject(Error('late')):resolve()));const view=render(<PageAudio page={1}/>),audio=view.container.querySelector('audio')!;fireEvent.click(view.container.querySelector('.page-play-button')!);await waitFor(()=>expect(audio.src).toContain('001001'));act(()=>media.metadata(audio));view.unmount();done();await act(async()=>{});expect(audio.paused).toBe(true);
});
it('preserves a paused position and ignores events on disposal',async()=>{
 const position=vi.fn(),view=render(<PageAudio page={1} onPosition={position}/>),audio=view.container.querySelector('audio')!;fireEvent.pause(audio);expect(media.play).not.toHaveBeenCalled();fireEvent.click(view.container.querySelector('.page-play-button')!);await waitFor(()=>expect(audio.src).toContain('001001'));act(()=>media.metadata(audio));await waitFor(()=>expect(view.container.querySelector('.page-play-button')?.textContent).toBe('Ⅱ'));audio.currentTime=2;fireEvent.pause(audio);view.unmount();const calls=position.mock.calls.length;fireEvent.ended(audio);fireEvent.timeUpdate(audio);expect(position).toHaveBeenCalledTimes(calls);
});
