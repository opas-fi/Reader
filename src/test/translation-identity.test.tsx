import {afterEach,expect,it,vi} from 'vitest';
import {act,cleanup,renderHook,waitFor} from '@testing-library/react';
import {useMultiTranslation} from '../hooks/useMultiTranslation';
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
let chapter=1;
it('uses verse numbers for reordered imported entries and retains the text exactly',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify([{number:3,text:'Third'},{number:1,text:'First'},{number:2,text:'Second'}]))));
 const current=chapter++;const {result}=renderHook(()=>useMultiTranslation(current,['fi'],{0:'A',1:'B',2:'C'}));
 await waitFor(()=>expect(result.current.loading).toBe(false));expect(result.current.texts.fi).toEqual(['First','Second','Third']);expect(result.current.failed).toEqual([]);
});
it.each([
 [{number:1,text:'One'},{number:1,text:'Duplicate'}],
 [{number:1,text:'One'},{number:3,text:'Gap'}],
 [{number:0,text:'Zero'},{number:2,text:'Two'}],
 [{number:1.5,text:'Fraction'},{number:2,text:'Two'}],
 [{number:'1',text:'String number'},{number:2,text:'Two'}],
 [{text:'Missing number'},{number:2,text:'Two'}],
 [null,{number:2,text:'Two'}],
 [{number:1,text:'One'},{number:2,text:'   '}],
 [{number:1,text:'One'},{number:2,text:7}],
])('rejects ambiguous or invalid verse identity/content %j',async(first,second)=>{
 const current=chapter++;vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify([first,second]))));
 const {result}=renderHook(()=>useMultiTranslation(current,['fi'],{0:'A',1:'B'}));
 await waitFor(()=>expect(result.current.loading).toBe(false));expect(result.current.failed).toEqual(['fi']);expect(result.current.texts.fi).toEqual([]);
});
it('evicts a duplicate-number import and recovers from a corrected, reordered file',async()=>{
 const current=chapter++;let attempts=0;
 vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify(++attempts===1?[{number:1,text:'One'},{number:1,text:'Wrong'}]:[{number:2,text:'Two'},{number:1,text:'One'}]))));
 const {result}=renderHook(()=>useMultiTranslation(current,['fi'],{0:'A',1:'B'}));
 await waitFor(()=>expect(result.current.failed).toEqual(['fi']));act(()=>result.current.retry());
 await waitFor(()=>expect(result.current.texts.fi).toEqual(['One','Two']));expect(result.current.failed).toEqual([]);expect(attempts).toBe(2);
});
