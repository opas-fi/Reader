import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,waitFor} from '@testing-library/react';
import App from '../App';
import {setLanguage} from '../i18n';
import {installAyahMedia} from './ayah-test-fixtures';
import {scrollChapterBy,scrollChapterToTop} from '../utils/readingScroll';
beforeEach(()=>{localStorage.clear();setLanguage('en');vi.stubGlobal('innerWidth',375);vi.stubGlobal('matchMedia',()=>({matches:false,addEventListener(){},removeEventListener(){}}));vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}});vi.spyOn(window,'scrollBy').mockImplementation(()=>{});vi.spyOn(window,'scrollTo').mockImplementation(()=>{});Element.prototype.scrollIntoView=vi.fn();});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();localStorage.clear();});
it('Page mode owns its only footer instead of adding a document footer underneath',async()=>{
 installAyahMedia();window.location.hash='/page/1';const {container}=render(<App/>);
 await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));
 expect(container.querySelector('.app.reader-app > .reader-viewport')).not.toBeNull();
 expect(container.querySelectorAll('footer')).toHaveLength(1);expect(container.querySelector('.page-reader-bottom')).not.toBeNull();expect(container.querySelector('.app-footer')).toBeNull();
});
it.each([375,820,1024])('Chapter audio follow and the top button scroll the bounded content pane at %ipx, preserving its bars',async(width)=>{
 vi.stubGlobal('innerWidth',width);
 const media=installAyahMedia();window.location.hash='/chapter/112?verse=3';const {container}=render(<App/>);
 await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));
 const content=container.querySelector<HTMLElement>('.chapter-content')!;expect(content.tabIndex).toBe(0);Object.defineProperty(content,'clientHeight',{configurable:true,value:590});content.scrollTop=123;
 const header=container.querySelector('.reader-bar'),footer=container.querySelector('.bottom-player');expect(header).not.toBeNull();expect(footer).not.toBeNull();expect(content.contains(header)).toBe(false);expect(content.contains(footer)).toBe(false);
 vi.spyOn(HTMLElement.prototype,'getBoundingClientRect').mockImplementation(function(this:HTMLElement){const top=this.classList.contains('reader-bar')?0:this.classList.contains('bottom-player')?650:700;return {top,bottom:top+(this.classList.contains('reader-bar')?60:30),left:0,right:375,width:375,height:30,x:0,y:top,toJSON(){}};});
 await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.hasAttribute('disabled')).toBe(false));fireEvent.click(container.querySelector('.bp-btn-main')!);
 const audio=container.querySelector('audio')!;await waitFor(()=>expect(audio.src).toContain('112003.mp3'));await act(async()=>{media.metadata(audio);});
 content.scrollTop=123;vi.mocked(window.scrollBy).mockClear();audio.currentTime=.5;fireEvent.timeUpdate(audio);
 expect(content.scrollTop).toBe(219);expect(window.scrollBy).not.toHaveBeenCalled();
 fireEvent.click(container.querySelector('.bp-top')!);expect(content.scrollTop).toBe(0);expect(window.scrollTo).not.toHaveBeenCalled();
 expect(container.querySelector('.reader-bar')).toBe(header);expect(container.querySelector('.bottom-player')).toBe(footer);
});
it('desktop follow/top retains document scrolling and incomplete layout safely uses the document',()=>{
 const content=document.createElement('div');content.className='chapter-content';document.body.append(content);Object.defineProperty(content,'clientHeight',{configurable:true,value:600});
 vi.stubGlobal('innerWidth',1280);scrollChapterBy(20);scrollChapterToTop();expect(window.scrollBy).toHaveBeenCalledWith({top:20,behavior:'auto'});expect(window.scrollTo).toHaveBeenCalledWith({top:0,behavior:'smooth'});
 vi.stubGlobal('innerWidth',375);Object.defineProperty(content,'clientHeight',{value:0});scrollChapterBy(10);expect(window.scrollBy).toHaveBeenLastCalledWith({top:10,behavior:'auto'});content.remove();scrollChapterToTop();expect(window.scrollTo).toHaveBeenCalledTimes(2);
});
