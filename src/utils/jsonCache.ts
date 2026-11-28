export const JSON_CACHE_MAX_ENTRIES=64;
export const JSON_CACHE_MAX_SERIALIZED_BYTES=8*1024*1024;
/** Bounds the shared reference index; serialized payload size is not a heap bound. */
export class JsonCache {
 private entries=new Map<string,{value:unknown;bytes:number}>();
 private bytes=0;
 private maxEntries:number;
 private maxBytes:number;
 constructor(maxEntries=JSON_CACHE_MAX_ENTRIES,maxBytes=JSON_CACHE_MAX_SERIALIZED_BYTES){
  if(!(maxEntries>0&&maxBytes>0))throw new RangeError('Cache limits must be positive');
  this.maxEntries=maxEntries;this.maxBytes=maxBytes;
 }
 has(url:string){return this.entries.has(url);}
 get(url:string){
  const entry=this.entries.get(url);
  if(!entry)return undefined;
  this.entries.delete(url);this.entries.set(url,entry);
  return entry.value;
 }
 delete(url:string){
  const entry=this.entries.get(url);
  if(entry){this.bytes-=entry.bytes;this.entries.delete(url);}
 }
 set(url:string,value:unknown){
  this.delete(url);
  const bytes=new TextEncoder().encode(JSON.stringify(value)).byteLength;
  if(bytes>this.maxBytes)return;
  this.entries.set(url,{value,bytes});this.bytes+=bytes;
  while(this.entries.size>this.maxEntries||this.bytes>this.maxBytes)this.delete(this.entries.keys().next().value!);
 }
 snapshot(){return {entries:this.entries.size,serializedBytes:this.bytes,maxEntries:this.maxEntries,maxSerializedBytes:this.maxBytes};}
}
