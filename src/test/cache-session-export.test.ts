import {afterAll,beforeEach,afterEach,expect,vi} from 'vitest';
vi.mock('node:fs',async importOriginal=>({...await importOriginal<typeof import('node:fs')>(),mkdirSync:vi.fn(),writeFileSync:vi.fn()}));
import {writeFileSync} from 'node:fs';
import './json-cache-session.test';
beforeEach(()=>vi.stubEnv('READER_CACHE_REPORT','requested/cache.json'));
afterEach(()=>vi.unstubAllEnvs());
afterAll(()=>{expect(writeFileSync).toHaveBeenCalledOnce();const[file,text]=vi.mocked(writeFileSync).mock.calls[0];expect(file).toBe('requested/cache.json');const report=JSON.parse(text as string);expect(report.requested).toBe(report.fetches);expect(report.retainedEntries).toBeLessThanOrEqual(64);expect(report.retainedSerializedBytes).toBeLessThanOrEqual(8*1024*1024);expect(report.inventory.some((entry:{url:string})=>entry.url==='/data/metadata/reflection-catalog.json')).toBe(true);});
