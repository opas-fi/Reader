// Explicit Node test runner; separate from the app's Vitest collection.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {parseArgs,compactVerse,download} from './ayah-timing-download.js';
const verse=key=>({verse_key:key,words:[{position:1,text_uthmani:'بِسْمِ',char_type_name:'word'},{position:2,text_uthmani:'١',char_type_name:'end'}],audio:{url:'Alafasy/mp3/001001.mp3',segments:[['0','1','60','600']]}});
function setup(t,count=1){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'ayah-download-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const waits=[],calls=[],options={...parseArgs([]),from:1,to:1,output:root};
 const dependencies={root,chapters:[{id:1,versesCount:count}],sleep:async ms=>waits.push(ms),log:()=>{},fetcher:async url=>{
  calls.push(url);const page=Number(new URL(url).searchParams.get('page')),start=(page-1)*50;
  return {ok:true,text:async()=>JSON.stringify({verses:Array.from({length:Math.min(50,count-start)},(_,i)=>verse(`1:${start+i+1}`)),pagination:{current_page:page,total_pages:Math.ceil(count/50),next_page:page<Math.ceil(count/50)?page+1:null,total_records:count}})};
 }};return {root,waits,calls,options,dependencies};
}
test('CLI defaults and invalid input',()=>{
 assert.deepEqual(parseArgs([]).reciters,[7,3]);assert.equal(parseArgs(['--to','5']).to,5);
 for(const args of [['--to','115'],['--from','6','--to','5'],['--delay-ms','0'],['--reciters','1'],['--reciters','7,7'],['--output'],['--bogus']])assert.throws(()=>parseArgs(args));
});
test('numeric normalization, MP3 URL and unchanged spoken positions',()=>{
 const c=compactVerse(verse('1:1'));assert.deepEqual(c.segments,[[0,1,60,600]]);assert.equal(c.words.length,1);assert.deepEqual(c.issues,[]);assert.equal(c.audioUrl,'https://verses.quran.com/Alafasy/mp3/001001.mp3');
 const v=verse('37:130');v.audio.segments=[[0,4,0,100]];const mapped=compactVerse(v);assert.equal(mapped.segments[0][1],4);assert.ok(mapped.issues.includes('spoken-written-position-mapping-needed'));
});
test('bad provider data is flagged without invented replacement timings',()=>{
 const v=verse('1:1');v.audio={url:'https://evil.example/x.mp3',segments:[[0,1,500,100],[0,1,'',200]]};const c=compactVerse(v);assert.equal(c.audioUrl,null);assert.equal(c.segments.length,0);assert.ok(c.issues.includes('invalid-segment-values'));
 assert.ok(compactVerse({...v,audio:null}).issues.includes('missing-word-timings'));
});
test('pagination, both reciters, raw preservation, complete publication and verified resume',async t=>{
 const s=setup(t,51);await download(s.options,s.dependencies);assert.equal(s.calls.length,4);assert.deepEqual(s.waits,[2000,2000,2000,2000]);
 const file=path.join(s.root,'compact/7/1.json'),saved=JSON.parse(fs.readFileSync(file));assert.equal(saved.verses.length,51);assert.equal(saved.sources.length,2);
 const raw=JSON.parse(fs.readFileSync(path.join(s.root,'raw/7/1/page-1.json')));assert.equal(typeof raw.verses[0].audio.segments[0][0],'string');
 await download(s.options,s.dependencies);assert.equal(s.calls.length,4);assert.equal(fs.readFileSync(file,'utf8'),JSON.stringify(saved,null,2)+'\n');
 fs.appendFileSync(path.join(s.root,'raw/7/1/page-1.json'),' ');await assert.rejects(download(s.options,s.dependencies),/verification failed/);
});
test('429 respects Retry-After and retries sequentially',async t=>{
 const s=setup(t),real=s.dependencies.fetcher;let first=true;
 s.dependencies.fetcher=async url=>{if(first){first=false;return {ok:false,status:429,headers:new Headers({'Retry-After':'9'})};}return real(url);};
 await download({...s.options,reciters:[7]},s.dependencies);assert.deepEqual(s.waits,[2000,9000]);
});
test('interrupted chapter resumes cached pages; incomplete chapter not published',async t=>{
 const s=setup(t,51),real=s.dependencies.fetcher;
 s.dependencies.fetcher=async url=>{if(new URL(url).searchParams.get('page')==='2')return {ok:false,status:404,headers:new Headers()};return real(url);};
 await assert.rejects(download({...s.options,reciters:[7]},s.dependencies),/HTTP 404/);assert.equal(fs.existsSync(path.join(s.root,'compact/7/1.json')),false);
 s.calls.length=0;s.dependencies.fetcher=real;await download({...s.options,reciters:[7]},s.dependencies);assert.equal(s.calls.length,1);assert.match(s.calls[0],/page=2$/);
});
test('unexpected pagination fails; dry-run writes nothing',async t=>{
 const s=setup(t);s.dependencies.fetcher=async()=>({ok:true,text:async()=>JSON.stringify({verses:[verse('1:1')],pagination:{current_page:1,total_pages:1,total_records:1,next_page:1}})});
 await assert.rejects(download(s.options,s.dependencies),/next page/);
 const other=path.join(s.root,'dry');await download({...s.options,output:other,dryRun:true},s.dependencies);assert.equal(fs.existsSync(other),false);
});
