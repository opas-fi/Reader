import {expect,it} from 'vitest';
import {JsonCache} from '../utils/jsonCache';
it('evicts least recently used references by entry count without mutating held values',()=>{
 const c=new JsonCache(2,1000),held={value:'readable'};c.set('a',held);c.set('b',null);expect(c.has('b')).toBe(true);expect(c.get('b')).toBeNull();expect(c.get('a')).toBe(held);c.set('c',undefined);expect(c.has('b')).toBe(false);expect(c.get('missing')).toBeUndefined();expect(c.has('c')).toBe(true);expect(c.get('c')).toBeUndefined();expect(held).toEqual({value:'readable'});expect(c.snapshot().entries).toBe(2);c.delete('missing');
});
it('bounds serialized bytes, accounts replacement/deletion and does not flush healthy entries for an oversized response',()=>{
 const c=new JsonCache(10,20);c.set('a','aaaa');c.set('b','bbbb');c.set('c','cccc');expect(c.snapshot().serializedBytes).toBe(18);c.get('a');c.set('d','dddd');expect(c.has('b')).toBe(false);expect(c.snapshot().serializedBytes).toBe(18);c.set('a',0);expect(c.snapshot().serializedBytes).toBe(13);c.set('large','x'.repeat(30));expect(c.has('large')).toBe(false);expect(c.has('d')).toBe(true);expect(c.snapshot().serializedBytes).toBe(13);c.set('a','x'.repeat(30));expect(c.has('a')).toBe(false);expect(c.snapshot().serializedBytes).toBe(12);c.delete('d');expect(c.snapshot().serializedBytes).toBe(6);
});
it('exposes independent bounded diagnostics and rejects unusable limits',()=>{
 const c=new JsonCache();expect(c.snapshot()).toEqual({entries:0,serializedBytes:0,maxEntries:64,maxSerializedBytes:8388608});const view=c.snapshot();view.entries=999;expect(c.snapshot().entries).toBe(0);expect(()=>new JsonCache(0,10)).toThrow(RangeError);expect(()=>new JsonCache(1,0)).toThrow(RangeError);
});
