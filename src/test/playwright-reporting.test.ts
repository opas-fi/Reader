import {afterEach,expect,it,vi} from 'vitest';
const originalArgv=[...process.argv];
afterEach(()=>{process.argv=[...originalArgv];vi.resetModules();});
it('keeps discovery output out of the JSON/HTML execution report destinations',async()=>{
 process.argv=[...originalArgv,'--list'];vi.resetModules();
 const {default:config}=await import('../../playwright.config');
 expect(config.reporter).toBe('list');
});
it('retains JSON, HTML and console reporters for actual test execution',async()=>{
 process.argv=originalArgv.filter(arg=>arg!=='--list');vi.resetModules();
 const {default:config}=await import('../../playwright.config');
 expect(config.reporter).toEqual([
  ['json',{outputFile:'../workspace/quran-reader-artifacts/reports/playwright-results.json'}],
  ['list'],
  ['html',{open:'never',outputFolder:'../workspace/quran-reader-artifacts/playwright-report'}],
 ]);
});
