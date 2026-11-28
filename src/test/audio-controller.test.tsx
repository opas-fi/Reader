import {useAyahController} from '../hooks/useAyahController';
import {beforeEach,afterEach,expect,it,vi} from 'vitest';
import {useState,useLayoutEffect,Suspense,startTransition,useImperativeHandle,createRef} from 'react';
import {act,cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import AyahAudio from '../components/AyahAudio';
import {setLanguage} from '../i18n';
import {installAyahMedia} from './ayah-test-fixtures';
let media:ReturnType<typeof installAyahMedia>;
beforeEach(()=>{localStorage.clear();setLanguage('en');media=installAyahMedia();});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();localStorage.clear();});
it('keeps audio notifications bound to committed callbacks during a suspended transition',async()=>{
 const position=vi.fn(),futurePosition=vi.fn(),state=vi.fn(),futureState=vi.fn(),attempt=vi.fn();const pending=new Promise<void>(()=>{});
 function Suspend({active}:{active:boolean}){attempt(active);if(active)throw pending;return <span>Committed</span>;}
 function Harness(){const [future,setFuture]=useState(false);return <><button onClick={()=>startTransition(()=>setFuture(true))}>Transition</button><Suspense fallback={<span>Pending</span>}><AyahAudio reciterId={7} verseKeys={['1:1']} onPosition={future?futurePosition:position} onState={future?futureState:state}/><Suspend active={future}/></Suspense></>;}
 const {container}=render(<Harness/>);const audio=container.querySelector('audio')!;fireEvent.click(container.querySelector('.audio-btn')!);await waitFor(()=>expect(audio.src).toContain('001001'));act(()=>media.metadata(audio));await waitFor(()=>expect(container.querySelector('.audio-btn')!.textContent).toBe('Ⅱ'));
 fireEvent.click(screen.getByRole('button',{name:'Transition'}));await waitFor(()=>expect(attempt).toHaveBeenCalledWith(true));expect(screen.getByText('Committed')).toBeTruthy();const count=position.mock.calls.length;
 audio.currentTime=1;fireEvent.timeUpdate(audio);expect(position.mock.calls.length).toBeGreaterThan(count);expect(futurePosition).not.toHaveBeenCalled();fireEvent.click(container.querySelector('.audio-btn')!);expect(audio.paused).toBe(true);expect(futureState).not.toHaveBeenCalled();expect(state.mock.calls.at(-1)?.[0].playing).toBe(false);
});
it('updates committed callbacks without replacing media, and resets sources on reciter/range changes with full disposal',async()=>{
 const first=vi.fn(),latest=vi.fn(),states=vi.fn();localStorage.setItem('audioVolume','.4');const {container,rerender,unmount}=render(<AyahAudio reciterId={7} verseKeys={['1:1','1:2']} onPosition={first}/>);const audio=container.querySelector('audio')!;
 fireEvent.click(container.querySelector('.audio-btn')!);await waitFor(()=>expect(audio.getAttribute('src')).toBe('/audio/ayah/7/001001.mp3'));act(()=>media.metadata(audio));await waitFor(()=>expect(container.querySelector('.audio-btn')!.textContent).toBe('Ⅱ'));const loads=()=>media.load.mock.contexts.filter(element=>element===audio).length;const before=loads();
 rerender(<AyahAudio reciterId={7} verseKeys={['1:1','1:2']} onPosition={latest} onState={states}/>);const old=first.mock.calls.length;audio.currentTime=1;fireEvent.timeUpdate(audio);expect(first).toHaveBeenCalledTimes(old);expect(latest).toHaveBeenCalled();expect(loads()).toBe(before);expect(container.querySelector('audio')).toBe(audio);
 rerender(<AyahAudio reciterId={3} verseKeys={['1:1']} onPosition={latest} onState={states}/>);expect(audio.getAttribute('src')).toBeNull();fireEvent.click(container.querySelector('.audio-btn')!);await waitFor(()=>expect(audio.getAttribute('src')).toBe('/audio/ayah/3/001001.mp3'));act(()=>media.metadata(audio));await waitFor(()=>expect(container.querySelector('.audio-btn')!.textContent).toBe('Ⅱ'));expect(audio.currentTime).toBe(0);expect(audio.volume).toBe(.4);
 rerender(<AyahAudio reciterId={3} verseKeys={[]} onPosition={latest} onState={states}/>);expect((container.querySelector('.audio-btn') as HTMLButtonElement).disabled).toBe(true);expect(audio.getAttribute('src')).toBeNull();unmount();states.mockClear();fireEvent.error(audio);expect(states).not.toHaveBeenCalled();
});

it('keeps imperative controls stable and makes saved controls inert after disposal',async()=>{
 const exposed=createRef<ReturnType<typeof useAyahController>>(),position=vi.fn(),state=vi.fn();
 function Harness(){const controller=useAyahController({reciterId:7,verseKeys:['1:1'],onPosition:position,onState:state});useImperativeHandle(exposed,()=>controller,[controller]);return <audio ref={controller.audio}/>;}
 const {container,unmount}=render(<Harness/>);const audio=container.querySelector('audio')!,saved=exposed.current!;act(()=>saved.start('1:1',true));await waitFor(()=>expect(audio.getAttribute('src')).toBe('/audio/ayah/7/001001.mp3'));act(()=>media.metadata(audio));await waitFor(()=>expect(state.mock.calls.at(-1)?.[0].playing).toBe(true));act(()=>saved.toggle('1:1',true));expect(audio.paused).toBe(true);audio.currentTime=1;act(()=>saved.tick(1000));expect(position.mock.calls.at(-1)?.[0].verse).toBe('1:1');unmount();position.mockClear();state.mockClear();saved.start('1:1');saved.toggle();saved.stop();saved.retry();saved.tick(1000);expect(position).not.toHaveBeenCalled();expect(state).not.toHaveBeenCalled();
});

it('accepts a Play command in the commit that makes a newly loaded range ready',async()=>{
 const handle=createRef<import('../hooks/useAyahController').AyahAudioHandle>();
 function Harness({ready}:{ready:boolean}){useLayoutEffect(()=>{if(ready)handle.current?.start('1:1',true);},[ready]);return <AyahAudio ref={handle} reciterId={7} verseKeys={ready?['1:1']:[]} onPosition={()=>{}}/>;}
 const {container,rerender}=render(<Harness ready={false}/>);rerender(<Harness ready/>);await waitFor(()=>expect(container.querySelector('audio')!.getAttribute('src')).toBe('/audio/ayah/7/001001.mp3'));act(()=>media.metadata(container.querySelector('audio')!));await waitFor(()=>expect(container.querySelector('.audio-btn')!.textContent).toBe('Ⅱ'));
});
