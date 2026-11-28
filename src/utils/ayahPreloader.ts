import {resolveAyah} from './ayahAudio';
/** Bounded native preload. Cache reuse is browser controlled; never changes the player clock. */
export class AyahPreloader {
 private generation=0;
 private media=new Map<string,HTMLAudioElement>();
 private loader:(reciter:number,key:string)=>Promise<{url:string}>;
 private create:()=>HTMLAudioElement;
 constructor(loader:(reciter:number,key:string)=>Promise<{url:string}>=resolveAyah,create=()=>document.createElement('audio')){this.loader=loader;this.create=create;}
 clear(){this.generation++;for(const audio of this.media.values()){audio.pause();audio.removeAttribute('src');audio.load();}this.media.clear();}
 async prepare(reciter:number,keys:string[]){
  const token=++this.generation,wanted=keys.slice(0,2).map(key=>reciter+'/'+key);
  for(const [id,audio]of this.media)if(!wanted.includes(id)){audio.pause();audio.removeAttribute('src');audio.load();this.media.delete(id);}
  await Promise.all(keys.slice(0,2).map(async key=>{
   const id=reciter+'/'+key;if(this.media.has(id))return;
   try{const verse=await this.loader(reciter,key);if(token!==this.generation)return;
    const audio=this.create();audio.preload='auto';audio.src=verse.url;this.media.set(id,audio);audio.load();
   }catch{/* Speculative failure must not interrupt foreground playback. */}
  }));
 }
}
