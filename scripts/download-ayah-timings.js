#!/usr/bin/env node
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {parseArgs,download} from './lib/ayah-timing-download.js';
try{
 const options=parseArgs(process.argv.slice(2));
 if(options.help)console.log('node scripts/download-ayah-timings.js [--reciters 7,3] [--from 1] [--to 114] [--delay-ms 2000] [--output ../ayah-timing-data] [--refresh] [--dry-run]\nDownloads paired verse-MP3 TIMING JSON only. Resumes verified page cache; does not download audio or change app playback.');
 else{
  const root=fileURLToPath(new URL('../',import.meta.url));
  const chapters=JSON.parse(fs.readFileSync(new URL('../public/data/chapters.json',import.meta.url),'utf8'));
  console.log(JSON.stringify(await download(options,{root,chapters}),null,2));
 }
}catch(error){console.error(error.message);process.exitCode=1;}
