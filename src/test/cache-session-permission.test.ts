import {afterAll,beforeEach,afterEach,expect,vi} from 'vitest';
vi.mock('node:fs',async importOriginal=>({...await importOriginal<typeof import('node:fs')>(),mkdirSync:vi.fn(),writeFileSync:vi.fn(()=>{throw Object.assign(Error('Denied optional cache report'),{code:'EPERM'});})}));
import {writeFileSync} from 'node:fs';
import './json-cache-session.test';
beforeEach(()=>vi.stubEnv('READER_CACHE_REPORT','denied/cache.json'));
afterEach(()=>vi.unstubAllEnvs());
afterAll(()=>expect(writeFileSync).toHaveBeenCalledOnce());
