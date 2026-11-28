import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadReview} from './lib/ayah-review.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const args=process.argv.slice(2);if(args.length&&!(args.length===1&&args[0]==='--check'))throw Error('Usage: node scripts/prepare-ayah-playback.js [--check]');
const check=args.includes('--check');
const chapters=JSON.parse(fs.readFileSync(path.join(root,'public/data/chapters.json'),'utf8'));
const data=loadReview(path.resolve(root,'../ayah-timing-data'),chapters);
if(data.available.length!==228)throw Error('Both reciters must have all 114 chapters before publishing playback data');
for(const info of data.available){
 const verses=data.records.filter(r=>r.reciter===info.reciter&&r.chapter===info.chapter).map(r=>({verseKey:r.verseKey,audioUrl:r.audioUrl,words:r.words.map(w=>({position:w.position,text:w.text})),segments:r.displaySegments,issues:r.mappingIssues}));
 const document={schemaVersion:1,reciterId:info.reciter,chapterId:info.chapter,sourceHash:data.records.find(r=>r.reciter===info.reciter&&r.chapter===info.chapter).sourceHash,verses};
 const dir=path.join(root,'public/data/ayah-audio',String(info.reciter)),file=path.join(dir,info.chapter+'.json'),text=JSON.stringify(document);
 if(check){if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==text)throw Error('Published ayah metadata is stale or changed: '+file);}
 else{fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(file,text);}
}
console.log((check?'Verified':'Published')+' 228 chapter documents / 12,472 verse MP3 + relative-timing pairs. Raw archives unchanged.');
