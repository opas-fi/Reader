import {afterEach,expect,it,vi} from 'vitest';
afterEach(()=>{vi.restoreAllMocks();localStorage.clear();vi.resetModules();});
it('language initialization and changes work even when the localStorage getter is denied',async()=>{
 vi.resetModules();vi.spyOn(window,'localStorage','get').mockImplementation(()=>{throw new DOMException('Storage getter denied','SecurityError');});
 const {default:i18n,setLanguage}=await import('../i18n');expect(i18n.language).toBe('fi');
 setLanguage('ar');expect(i18n.language).toBe('ar');expect(document.documentElement.dir).toBe('rtl');
});
