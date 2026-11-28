/** Instrument only an isolated profiling build. Fail closed if source anchors change. */
export function instrumentReader(code,id){
 const replace=(from,to)=>{if(code.split(from).length!==2)throw Error('Profiling anchor missing/ambiguous: '+id);return code.replace(from,to);};
 if(id.endsWith('/src/main.tsx'))return replace('<App />','<Profiler id="Reader" onRender={(...args)=>globalThis.__readerProfile?.commit(args)}><App /></Profiler>').replace("import { StrictMode }", "import { StrictMode, Profiler }");
 if(id.endsWith('/src/pages/ChapterPage.tsx'))return replace('}: ChapterPageProps) {','}: ChapterPageProps) {\n globalThis.__readerProfile?.render("ChapterPage");');
 if(id.endsWith('/src/components/ChapterVerse.tsx')){
  // Match the named component signature, not its formatting or unrelated Props users.
  const signature=/\bfunction\s+ChapterVerse\s*\(\s*\{[\s\S]*?\}\s*:\s*Props\s*\)\s*\{/g;
  if([...code.matchAll(signature)].length!==1)throw Error('Profiling anchor missing/ambiguous: '+id);
  return code.replace(signature,match=>match+'\n globalThis.__readerProfile?.render("ChapterVerse",verse.key);');
 }
 return null;
}
export function summarizeProfile(data){
 const stats=values=>{const sorted=[...values].sort((a,b)=>a-b);return {count:sorted.length,max:sorted.at(-1)??null,p95:sorted.length?sorted[Math.ceil(sorted.length*.95)-1]:null};};
 return {commits:stats(data.commits.map(c=>c.actualDuration)),frameIntervals:stats(data.frames),longTasks:stats(data.longTasks.map(t=>t.duration)),chapterRenders:data.renders.filter(r=>r.component==='ChapterPage').length,verseRenders:data.renders.filter(r=>r.component==='ChapterVerse').length,renderedVerseKeys:[...new Set(data.renders.filter(r=>r.component==='ChapterVerse').map(r=>r.key))],highlightChanges:data.highlights.length,scrollEvents:data.scrolls.length};
}
export async function measurePlaybackWindow(seconds,{wait,readMedia,wheel}){
 const lead=Math.min(5000,seconds*1000/3),observations=[];
 const check=async phase=>{const media=await readMedia();observations.push({phase,...media});if(media.paused||!Number.isFinite(media.time)||media.time<=0||(phase.startsWith('after-')&&media.time<=observations.at(-2).time))throw Error('Audio must be advancing during scroll probes');};
 await wait(lead);
 for(let i=0;i<3;i++){await check('before-'+i);await wheel();await wait(250);await check('after-'+i);}
 await wait(seconds*1000-lead-750);return observations;
}
