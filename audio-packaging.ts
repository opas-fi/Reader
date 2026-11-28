import {existsSync,statSync} from 'node:fs';
import {resolve} from 'node:path';
import {buildAyahAudioManifest} from './ayah-audio-manifest.ts';
export type AudioMode='bundled'|'external'|'provider';
export interface AudioPackaging {mode:AudioMode;libraryRoot:string}
export function audioPackaging(root:string,env:NodeJS.ProcessEnv=process.env):AudioPackaging{

 const mode=env.READER_AUDIO_MODE??(env.READER_COPY_AUDIO==='false'?'provider':'bundled');
 if(!['bundled','external','provider'].includes(mode))throw Error('READER_AUDIO_MODE must be bundled, external or provider');
 if(env.READER_AUDIO_LIBRARY&&mode!=='external')throw Error('READER_AUDIO_LIBRARY requires external audio mode');
 if(mode==='bundled'&&env.READER_COPY_AUDIO==='false')throw Error('Bundled audio conflicts with READER_COPY_AUDIO=false');
 const libraryRoot=resolve(root,env.READER_AUDIO_LIBRARY||'public/audio/ayah');
 if(mode==='external'&&(!env.READER_AUDIO_LIBRARY||!existsSync(libraryRoot)||!statSync(libraryRoot).isDirectory()))throw Error('External mode requires an existing READER_AUDIO_LIBRARY directory');
 return {mode:mode as AudioMode,libraryRoot};
}
export function packagedAudioManifest(root:string,packaging:AudioPackaging){
 if(packaging.mode==='provider')return {} as ReturnType<typeof buildAyahAudioManifest>;
 const manifest=buildAyahAudioManifest(root,packaging.libraryRoot);
 if(packaging.mode==='external'&&!Object.keys(manifest).length)throw Error('External audio library has no verified verse MP3s');
 return manifest;
}
export function isRuntimePublicAsset(relative:string,mode:AudioMode){
 const parts=relative.replaceAll('\\','/').split('/');
 if(['recording-manifest.json','audio-inventory.json','ayah-audio-manifest.json'].includes(parts[0]))return false;
 if(parts[0]==='data'&&['timings','timing-sources'].includes(parts[1]))return false;
 if(parts[0]==='audio')return mode==='bundled'&&(parts.length===1||parts[1]==='ayah');
 return true;
}
