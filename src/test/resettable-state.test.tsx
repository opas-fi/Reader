import {afterEach,expect,it} from 'vitest';
import {act,cleanup,renderHook} from '@testing-library/react';
import {useResettableState} from '../hooks/useResettableState';
afterEach(cleanup);
it('resets with its owner, supports functional updates and ignores late callbacks from an older owner',()=>{
 const {result,rerender}=renderHook(({key,start})=>useResettableState(key,()=>start),{initialProps:{key:'a',start:1}});const old=result.current[1];act(()=>old(3));expect(result.current[0]).toBe(3);expect(result.current[2]).toBe(1);rerender({key:'b',start:7});expect(result.current[0]).toBe(7);expect(result.current[2]).toBe(7);act(()=>old(99));expect(result.current[0]).toBe(7);act(()=>result.current[1](n=>n+1));expect(result.current[0]).toBe(8);act(()=>result.current[1](value=>value));expect(result.current[0]).toBe(8);rerender({key:'a',start:1});expect(result.current[0]).toBe(1);
});
it('uses value initializers only when the owner changes',()=>{
 const {result,rerender}=renderHook(({key,initial})=>useResettableState(key,initial),{initialProps:{key:'a',initial:'x'}});act(()=>result.current[1]('z'));rerender({key:'a',initial:'y'});expect(result.current[0]).toBe('z');rerender({key:'b',initial:'y'});expect(result.current[0]).toBe('y');
});
