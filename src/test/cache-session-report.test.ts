import {afterEach,expect,it,vi} from 'vitest';
vi.mock('node:fs',async importOriginal=>({...await importOriginal<typeof import('node:fs')>(),mkdirSync:vi.fn(),writeFileSync:vi.fn()}));
import {mkdirSync,writeFileSync} from 'node:fs';
import {writeOptionalCacheReport} from './cache-session-report';
afterEach(()=>vi.resetAllMocks());
it('does not attempt a filesystem write when diagnostic export is not requested',()=>{expect(writeOptionalCacheReport({test:true},undefined)).toEqual({status:'disabled'});expect(writeOptionalCacheReport({},'')).toEqual({status:'disabled'});expect(mkdirSync).not.toHaveBeenCalled();expect(writeFileSync).not.toHaveBeenCalled();});
it('writes the requested report with exact data and creates its parent directory',()=>{const report={requested:922,cache:{entries:64}};expect(writeOptionalCacheReport(report,'reports/cache.json')).toEqual({status:'written'});expect(mkdirSync).toHaveBeenCalledWith('reports',{recursive:true});expect(writeFileSync).toHaveBeenCalledWith('reports/cache.json',JSON.stringify(report,null,2));});
it.each(['EACCES','EPERM','EROFS'])('treats optional report permission failure %s as unavailable',code=>{vi.mocked(writeFileSync).mockImplementationOnce(()=>{throw Object.assign(Error('Denied'),{code})});expect(writeOptionalCacheReport({},'reports/cache.json')).toEqual({status:'unavailable',code});});
it('also handles denied parent-directory creation for optional export',()=>{vi.mocked(mkdirSync).mockImplementationOnce(()=>{throw Object.assign(Error('Denied'),{code:'EPERM'})});expect(writeOptionalCacheReport({},'reports/cache.json')).toEqual({status:'unavailable',code:'EPERM'});expect(writeFileSync).not.toHaveBeenCalled();});
it.each([Error('Unexpected'),Object.assign(Error('Missing'),{code:'ENOENT'}),'failure',null,{code:42}])('propagates unexpected export failure %j',error=>{let caught=false;try{writeOptionalCacheReport({},'cache.json',()=>{throw error});}catch(actual){caught=true;expect(actual).toBe(error);}expect(caught).toBe(true);});
it('propagates serialization defects before attempting an optional write',()=>{const report:{self?:unknown}={};report.self=report;expect(()=>writeOptionalCacheReport(report,'cache.json')).toThrow();expect(writeFileSync).not.toHaveBeenCalled();});

it('rejects non-JSON diagnostic values without suppressing a programming error',()=>{expect(()=>writeOptionalCacheReport(undefined,'cache.json')).toThrow('JSON-serializable');});
