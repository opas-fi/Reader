#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadReview} from './lib/ayah-review.js';
import {parseAudioArgs,downloadVerseAudio} from './lib/ayah-audio.js';
try{
 const o=parseAudioArgs(process.argv.slice(2));
 if(o.help)console.log('node scripts/download-ayah-audio.js --reciters 7,3 --from 112 --to 114 [--include-basmala] [--verses 112:1,114:1] [--delay-ms 2000] [--dry-run] [--force] [--data ../ayah-timing-data] [--out public/audio/ayah]\nDownloads exact verse MP3 URLs from verified timing metadata. No chapter recordings.');
 else{
  const root=fileURLToPath(new URL('../',import.meta.url));
  const data=loadReview(path.resolve(root,o.data),JSON.parse(fs.readFileSync(path.join(root,'public/data/chapters.json'),'utf8')));
  console.log(JSON.stringify(await downloadVerseAudio(data.records,{...o,out:path.resolve(root,o.out)}),null,2));
 }
}catch(error){console.error(error.message);process.exitCode=1;}
