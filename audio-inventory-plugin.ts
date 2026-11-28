import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import type {Plugin} from 'vite';
import {packagedAudioManifest} from './audio-packaging.ts';
import type {AudioPackaging} from './audio-packaging.ts';
import {externalAudioMount,rejectMissingReaderAsset} from './preview-assets.ts';
export function audioInventory(packaging:AudioPackaging):Plugin{
 let root='',publicDir='',outDir='',base='/';
 return {
  name:'verse-audio-manifest',
  configResolved(config){base=config.base;root=config.root;publicDir=config.publicDir;outDir=resolve(config.root,config.build.outDir);},
  configureServer(server){
   let manifest:ReturnType<typeof packagedAudioManifest>|undefined;
   const current=()=>manifest??=packagedAudioManifest(root,packaging);
   const invalidate=(file:string)=>{const normalized=file.replaceAll('\\','/');if(normalized.includes('/public/data/ayah-audio/')||normalized.startsWith(packaging.libraryRoot.replaceAll('\\','/')+'/'))manifest=undefined;};
   if(packaging.mode==='external')server.watcher.add(packaging.libraryRoot);
   server.watcher.on('add',invalidate).on('change',invalidate).on('unlink',invalidate);
   server.httpServer?.once('close',()=>{server.watcher.off('add',invalidate).off('change',invalidate).off('unlink',invalidate);});
   server.middlewares.use(base+'ayah-audio-manifest.json',(_req,res)=>{res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');try{res.end(JSON.stringify(current()));}catch(error){res.statusCode=500;res.end(JSON.stringify({error:String(error)}));}});
   if(packaging.mode==='external')server.middlewares.use(base+'audio/ayah',externalAudioMount(packaging.libraryRoot,current));
   server.middlewares.use(base,rejectMissingReaderAsset(publicDir,true));
  },
  configurePreviewServer(server){
   if(packaging.mode==='external'){
    const built=JSON.parse(readFileSync(resolve(outDir,'ayah-audio-manifest.json'),'utf8')) as ReturnType<typeof packagedAudioManifest>;
    const actual=packagedAudioManifest(root,packaging),keys=Object.keys(actual);
    if(keys.length!==Object.keys(built).length||keys.some(key=>!built[key]||built[key].sha256!==actual[key].sha256||built[key].providerUrl!==actual[key].providerUrl||built[key].url!==actual[key].url))throw Error('External preview library differs from the built manifest; rebuild before previewing');
    server.middlewares.use(base+'audio/ayah',externalAudioMount(packaging.libraryRoot,()=>built));
   }
   server.middlewares.use(base,rejectMissingReaderAsset(outDir));
  },
  generateBundle(){this.emitFile({type:'asset',fileName:'ayah-audio-manifest.json',source:JSON.stringify(packagedAudioManifest(root,packaging))});},
 };
}
