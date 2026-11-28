import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {instrumentReader,summarizeProfile} from './highlighting-profile.mjs';
for(const file of ['src/main.tsx','src/pages/ChapterPage.tsx','src/components/ChapterVerse.tsx'])test('Isolated instrumentation accepts current '+file,()=>{const original=readFileSync(file,'utf8'),result=instrumentReader(original,'/'+file);assert.notEqual(result,original);assert.match(result,/__readerProfile/);if(file.endsWith('main.tsx'))assert.match(result,/StrictMode, Profiler/);});
test('Other modules are untouched',()=>assert.equal(instrumentReader('example','/src/App.tsx'),null));
test('Missing or duplicate anchors fail closed',()=>{assert.throws(()=>instrumentReader('','/src/main.tsx'));assert.throws(()=>instrumentReader('<App /><App />','/src/main.tsx'));});

for(const signature of ['function ChapterVerse({verse,active}:Props){','function ChapterVerse({\n verse, active,\n}: Props) {','function ChapterVerse ( { verse } : Props ) {'])test('Chapter instrumentation preserves source across formatting: '+JSON.stringify(signature),()=>{
 const original='const ChapterVerse = memo('+signature+'\n return verse.key;\n});';
 const hook='\n globalThis.__readerProfile?.render("ChapterVerse",verse.key);';
 const result=instrumentReader(original,'/src/components/ChapterVerse.tsx');
 assert.equal(result.split(hook).length,2);assert.equal(result.replace(hook,''),original);
 assert.ok(result.indexOf(hook)>result.indexOf(signature));assert.ok(result.indexOf(hook)<result.indexOf('return verse.key'));
});
test('Chapter instrumentation rejects missing, ambiguous or changed component contracts',()=>{
 const id='/src/components/ChapterVerse.tsx',signature='function ChapterVerse({verse}:Props){return verse.key;}';
 for(const code of ['',signature+signature,'function Other({verse}:Props){return verse.key;}','function ChapterVerse({verse}:OtherProps){return verse.key;}'])assert.throws(()=>instrumentReader(code,id),/missing\/ambiguous/);
});
test('Empty observations do not invent measurements',()=>assert.deepEqual(summarizeProfile({commits:[],frames:[],longTasks:[],renders:[],highlights:[],scrolls:[]}),{commits:{count:0,max:null,p95:null},frameIntervals:{count:0,max:null,p95:null},longTasks:{count:0,max:null,p95:null},chapterRenders:0,verseRenders:0,renderedVerseKeys:[],highlightChanges:0,scrollEvents:0}));
test('Counts renders, duplicates, commits and actual observations',()=>{const r=summarizeProfile({commits:[{actualDuration:2},{actualDuration:8}],frames:[16,40],longTasks:[{duration:60}],renders:[{component:'ChapterPage'},{component:'ChapterVerse',key:'2:1'},{component:'ChapterVerse',key:'2:1'}],highlights:[{}],scrolls:[{},{}]});assert.equal(r.chapterRenders,1);assert.equal(r.verseRenders,2);assert.deepEqual(r.renderedVerseKeys,['2:1']);assert.equal(r.commits.p95,8);assert.equal(r.frameIntervals.max,40);assert.equal(r.longTasks.max,60);assert.equal(r.highlightChanges,1);assert.equal(r.scrollEvents,2);});

// Scroll evidence is valid only while the real media is still playing.
const {measurePlaybackWindow}=await import('./highlighting-profile.mjs');
test('Scroll probes run early, retain live audio evidence, and keep the planned wait budget',async()=>{let elapsed=0;const probes=[];const result=await measurePlaybackWindow(20,{wait:async ms=>{elapsed+=ms;},readMedia:async()=>({paused:false,time:elapsed/1000+1}),wheel:async()=>{probes.push(elapsed);}});assert.deepEqual(probes,[5000,5250,5500]);assert.equal(elapsed,20000);assert.equal(result.length,6);assert.ok(result.every(r=>!r.paused&&r.time>0));});
test('Paused audio rejects scroll acceptance before input',async()=>{let wheels=0;await assert.rejects(()=>measurePlaybackWindow(20,{wait:async()=>{},readMedia:async()=>({paused:true,time:21.7}),wheel:async()=>{wheels++;}}),/during scroll/);assert.equal(wheels,0);});
test('Audio stopping during a wheel rejects scroll acceptance',async()=>{let checks=0;await assert.rejects(()=>measurePlaybackWindow(20,{wait:async()=>{},readMedia:async()=>({paused:++checks===2,time:2}),wheel:async()=>{}}),/during scroll/);});
test('A stalled clock rejects scroll acceptance even if paused is false',async()=>{await assert.rejects(()=>measurePlaybackWindow(20,{wait:async()=>{},readMedia:async()=>({paused:false,time:2}),wheel:async()=>{}}),/during scroll/);});
