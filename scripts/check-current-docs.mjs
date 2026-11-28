import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

export const currentDocs=['README.md','docs/RELEASE-STATUS.md','docs/dev/README.md','docs/dev/TEST-COMMANDS.md','docs/dev/PRODUCTION-READINESS.md','docs/user/README.md'];
/** Check maintained entry points; dated evidence is deliberately outside this scope. */
export function checkCurrentDocs(root,files=currentDocs){
 const scripts=JSON.parse(readFileSync(resolve(root,'package.json'),'utf8')).scripts;
 const problems=[];
 for(const file of files){
  const absolute=resolve(root,file);
  if(!existsSync(absolute)){problems.push(`${file}: missing document`);continue;}
  const source=readFileSync(absolute,'utf8');
  for(const match of source.matchAll(/\bnpm run ([\w:-]+)/g))if(!scripts[match[1]])problems.push(`${file}: unknown npm command ${match[1]}`);
  for(const match of source.matchAll(/(?:^|\n)\s*(?:node|pwsh(?: -NoProfile)? -File)\s+(scripts\/[\w./-]+)/g))if(!existsSync(resolve(root,match[1])))problems.push(`${file}: missing script ${match[1]}`);
  const prose=source.replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g,'');
  for(const match of prose.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)){
   const target=match[1].replace(/^<|>$/g,'').split('#')[0];
   if(!target||/^[a-z][a-z\d+.-]*:/i.test(target))continue;
   if(!existsSync(resolve(dirname(absolute),decodeURIComponent(target))))problems.push(`${file}: broken link ${target}`);
  }
 }
 return problems;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const problems=checkCurrentDocs(resolve(dirname(fileURLToPath(import.meta.url)),'..'));
 if(problems.length){console.error(problems.join('\n'));process.exitCode=1;}
 else console.log(`Current documentation: ${currentDocs.length} entry points, local links and npm commands passed.`);
}
