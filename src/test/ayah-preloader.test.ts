import {expect,it,vi} from 'vitest';
import {AyahPreloader} from '../utils/ayahPreloader';
function fixture(loader=vi.fn(async(id:number,key:string)=>({url:'/audio/ayah/'+id+'/'+key+'.mp3'}))){
 const elements:HTMLAudioElement[]=[];
 const create=()=>{const audio=document.createElement('audio');audio.load=vi.fn();audio.pause=vi.fn();elements.push(audio);return audio;};
 return {pool:new AyahPreloader(loader,create),elements,loader};
}
it('requests exactly two next files, reuses overlap, respects short/end ranges, and releases sources',async()=>{
 const f=fixture();await f.pool.prepare(7,['1:2','1:3','1:4']);expect(f.loader.mock.calls.map(c=>c[1])).toEqual(['1:2','1:3']);expect(f.elements).toHaveLength(2);
 expect(f.elements.map(a=>a.getAttribute('src'))).toEqual(['/audio/ayah/7/1:2.mp3','/audio/ayah/7/1:3.mp3']);expect(f.elements.every(a=>a.preload==='auto')).toBe(true);
 await f.pool.prepare(7,['1:3','1:4']);expect(f.elements).toHaveLength(3);expect(f.elements[0].hasAttribute('src')).toBe(false);expect(f.loader).toHaveBeenCalledTimes(3);
 await f.pool.prepare(3,['1:7']);expect(f.elements.slice(0,3).every(a=>!a.hasAttribute('src'))).toBe(true);expect(f.elements[3].src).toContain('/3/1:7.mp3');
 await f.pool.prepare(3,[]);expect(f.elements.every(a=>!a.hasAttribute('src'))).toBe(true);f.pool.clear();
});
it('cancels late requests on navigation/disposal and ignores speculative errors',async()=>{
 let finish!:(v:unknown)=>void;const loader=vi.fn(()=>new Promise(resolve=>finish=resolve));const f=fixture(loader as never);
 const pending=f.pool.prepare(7,['1:2']);f.pool.clear();finish({url:'/stale.mp3'});await pending;expect(f.elements).toHaveLength(0);
 const g=fixture(vi.fn().mockRejectedValue(Error('offline')));await expect(g.pool.prepare(7,['1:2','1:3'])).resolves.toBeUndefined();expect(g.elements).toHaveLength(0);
});
