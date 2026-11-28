import {afterEach,beforeEach,expect,it,vi} from 'vitest';
beforeEach(()=>{vi.resetModules();localStorage.clear();});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllEnvs();localStorage.clear();});
it('retains last known reads during denial, and clears removed values when storage is available',async()=>{
 const {getPreference,setPreference}=await import('../utils/preferences');
 expect(getPreference('test')).toBeNull();setPreference('test','saved');expect(getPreference('test')).toBe('saved');
 const read=vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw new DOMException('denied','SecurityError');});
 expect(getPreference('test')).toBe('saved');expect(getPreference('missing')).toBeNull();read.mockRestore();
 localStorage.removeItem('test');expect(getPreference('test')).toBeNull();
});
it('failed writes take precedence over old persisted values and later successful writes resume persistence',async()=>{
 const {getPreference,setPreference}=await import('../utils/preferences');localStorage.setItem('test','old');
 const write=vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new DOMException('full','QuotaExceededError');});
 setPreference('test','session');expect(getPreference('test')).toBe('session');expect(localStorage.getItem('test')).toBe('old');
 write.mockRestore();setPreference('test','saved');expect(localStorage.getItem('test')).toBe('saved');
 localStorage.setItem('test','external');expect(getPreference('test')).toBe('external');
});
it('a denied storage getter still permits session changes without leaking technical errors',async()=>{
 const {getPreference,setPreference}=await import('../utils/preferences');
 vi.spyOn(window,'localStorage','get').mockImplementation(()=>{throw new DOMException('private','SecurityError');});
 expect(getPreference('lang')).toBeNull();setPreference('lang','ar');expect(getPreference('lang')).toBe('ar');
});
it.each(['', ' ', 'NaN','Infinity','1.5','-3','4'])('invalid integer preference %s uses its default',async(value)=>{
 const {readIntegerPreference}=await import('../utils/preferences');localStorage.setItem('fontLevel',value);expect(readIntegerPreference('fontLevel',-2,3,0)).toBe(0);
});
it.each([-2,0,3])('restores valid integer preference %s',async(value)=>{
 const {readIntegerPreference}=await import('../utils/preferences');localStorage.setItem('fontLevel',String(value));expect(readIntegerPreference('fontLevel',-2,3,0)).toBe(value);
});
it('uses default enum/integer values for missing settings and only restores known reciters',async()=>{
 const {readEnumPreference,readIntegerPreference,readReciterPreference}=await import('../utils/preferences');
 expect(readIntegerPreference('fontLevel',-2,3,0)).toBe(0);expect(readEnumPreference('theme',['light','dark','system'],'system')).toBe('system');
 localStorage.setItem('theme','wrong');expect(readEnumPreference('theme',['light','dark','system'],'system')).toBe('system');localStorage.setItem('theme','dark');expect(readEnumPreference('theme',['light','dark','system'],'system')).toBe('dark');
 for(const [saved,expected]of [['3',3],['7',7],['999',7],['0',7],['broken',7]] as const){localStorage.setItem('reciterId',saved);expect(readReciterPreference()).toBe(expected);}
});
it('read/write diagnostics are console-only and disabled in normal production mode',async()=>{
 const {getPreference,setPreference}=await import('../utils/preferences');const warn=vi.spyOn(console,'warn').mockImplementation(()=>{});vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw Error('private');});vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw Error('private');});
 vi.stubEnv('MODE','production');vi.stubEnv('VITE_DEBUG',undefined);getPreference('a');setPreference('a','x');expect(warn).not.toHaveBeenCalled();vi.stubEnv('VITE_DEBUG','true');getPreference('b');setPreference('b','x');expect(warn).toHaveBeenCalledTimes(2);
});
