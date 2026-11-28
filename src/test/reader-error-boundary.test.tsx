import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import ReaderErrorBoundary from '../components/ReaderErrorBoundary';
import {readerRootOptions} from '../utils/readerRootOptions';
import App from '../App';
import {setLanguage} from '../i18n';
import * as preferences from '../utils/preferences';
import {installAyahMedia} from './ayah-test-fixtures';
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();vi.unstubAllEnvs();localStorage.clear();});
it.each([['en','Try opening the reader again.','Retry'],['fi','Avaa lukija uudelleen.','Yritä uudelleen'],['ar','حاول فتح القارئ مرة أخرى.','إعادة المحاولة']])('offers neutral localized recovery and retries a fresh subtree in %s',(language,message,retryLabel)=>{
 setLanguage(language);vi.stubEnv('MODE','production');vi.stubEnv('VITE_DEBUG',undefined);const warn=vi.spyOn(console,'warn').mockImplementation(()=>{}),error=vi.spyOn(console,'error').mockImplementation(()=>{});let broken=true;
 function Child(){if(broken)throw Error('Private renderer details');return <p>Reader restored</p>;}
 const {container}=render(<ReaderErrorBoundary><Child/></ReaderErrorBoundary>,readerRootOptions);
 expect(screen.getByRole('status').textContent).toBe(message);expect(container.textContent).not.toContain('Private renderer details');expect(document.activeElement).toBe(screen.getByRole('button',{name:retryLabel}));
 expect(warn).not.toHaveBeenCalled();expect(error).not.toHaveBeenCalled();broken=false;fireEvent.click(screen.getByRole('button',{name:retryLabel}));expect(screen.getByText('Reader restored')).not.toBeNull();expect(screen.queryByRole('status')).toBeNull();
});
it('Home recovery changes the failed route before remounting and retains preferences',()=>{
 setLanguage('en');preferences.setPreference('colorPalette','legacy');window.location.hash='/bad';
 function Child(){if(window.location.hash==='#/bad')throw Error('Private route detail');return <p>Home restored</p>;}
 render(<ReaderErrorBoundary><Child/></ReaderErrorBoundary>,readerRootOptions);fireEvent.click(screen.getByRole('link',{name:'Chapters'}));expect(window.location.hash).toBe('#/home');expect(screen.getByText('Home restored')).not.toBeNull();expect(preferences.getPreference('colorPalette')).toBe('legacy');
});
it('the actual App recovers from an unexpected render failure without exposing technical details',async()=>{
 setLanguage('en');window.location.hash='/chapter/112';installAyahMedia();vi.stubGlobal('matchMedia',()=>({matches:false,addEventListener(){},removeEventListener(){}}));vi.spyOn(window,'scrollBy').mockImplementation(()=>{});Element.prototype.scrollIntoView=vi.fn();
 const original=preferences.readEnumPreference;let broken=true;vi.spyOn(preferences,'readEnumPreference').mockImplementation((key,allowed,fallback)=>{if(broken&&key==='theme')throw Error('Private app error');return original(key,allowed,fallback);});
 const {container}=render(<App/>,readerRootOptions);expect(container.textContent).not.toContain('Private app error');expect(screen.getByRole('button',{name:'Retry'})).not.toBeNull();
 broken=false;fireEvent.click(screen.getByRole('button',{name:'Retry'}));await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));expect(window.location.hash).toBe('#/chapter/112');
});
it('caught renderer diagnostics can be enabled explicitly for development/debugging',()=>{
 vi.stubEnv('MODE','production');vi.stubEnv('VITE_DEBUG','true');const warn=vi.spyOn(console,'warn').mockImplementation(()=>{});const error=Error('debug detail');readerRootOptions.onCaughtError(error);expect(warn).toHaveBeenCalledWith('[Quran Reader]','reader render',error);
});
