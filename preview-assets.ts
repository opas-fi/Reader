import {createReadStream,existsSync,statSync} from 'node:fs';
import {resolve,relative,isAbsolute} from 'node:path';
import type {IncomingMessage,ServerResponse} from 'node:http';
import type {buildAyahAudioManifest} from './ayah-audio-manifest.ts';
type Manifest=ReturnType<typeof buildAyahAudioManifest>;
export function rejectMissingReaderAsset(root:string,allowSourceImports=false){
 return (req:IncomingMessage,res:ServerResponse,next:()=>void)=>{
  const raw=(req.url??'/').split('?')[0];
  const publicAsset=/^\/(data|audio|assets)(\/|$)/.test(raw);
  if(!publicAsset&&!/^\/[^/]+\.json$/.test(raw))return next();
  // Vite transforms root source JSON (not public resources) into JS in development.
  if(allowSourceImports&&!publicAsset&&new URLSearchParams((req.url??'').split('?')[1]??'').has('import'))return next();
  let pathname:string;
  try{pathname=decodeURIComponent(raw);}catch{res.statusCode=400;res.end('Not found');return;}
  const file=resolve(root,'.'+pathname),local=relative(root,file);
  if(local.startsWith('..')||isAbsolute(local)||!existsSync(file)||!statSync(file).isFile()){res.statusCode=404;res.end('Not found');return;}
  next();
 };
}
/** Preview/development mount only. A deployed host must mount the same library itself. */
export function externalAudioMount(library:string,manifest:()=>Manifest){
 return (req:IncomingMessage,res:ServerResponse)=>{
  if(req.method!=='GET'&&req.method!=='HEAD'){res.statusCode=405;res.setHeader('Allow','GET, HEAD');res.end();return;}
  const pathname=(req.url??'').split('?')[0],match=/^\/(3|7)\/(\d{6}\.mp3)$/.exec(pathname);
  if(!match||!Object.values(manifest()).some(entry=>entry.url==='/audio/ayah'+pathname)){res.statusCode=404;res.end('Not found');return;}
  const file=resolve(library,match[1],match[2]);
  if(!existsSync(file)){res.statusCode=404;res.end('Not found');return;}
  const size=statSync(file).size;let start=0,end=size-1;
  const invalid=()=>{res.statusCode=416;res.setHeader('Content-Range','bytes */'+size);res.end();};
  if(req.headers.range){
   const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
   if(!range||(!range[1]&&!range[2]))return invalid();
   if(!range[1]){const suffix=Number(range[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return invalid();start=Math.max(0,size-suffix);}
   else{start=Number(range[1]);if(range[2]){const requested=Number(range[2]);if(!Number.isSafeInteger(requested))return invalid();end=Math.min(end,requested);}}
   if(!Number.isSafeInteger(start)||start>=size||end<start)return invalid();
   res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);
  }
  res.setHeader('Content-Type','audio/mpeg');res.setHeader('Accept-Ranges','bytes');res.setHeader('Content-Length',end-start+1);res.setHeader('Cache-Control','no-store');
  if(req.method==='HEAD'){res.end();return;}
  createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
 };
}
