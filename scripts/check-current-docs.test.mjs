import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {checkCurrentDocs} from './check-current-docs.mjs';
const base=resolve('../workspace/quran-reader-artifacts/documentation-probes');
mkdirSync(base,{recursive:true});
function fixture(text){const root=mkdtempSync(resolve(base,'case-'));writeFileSync(resolve(root,'package.json'),JSON.stringify({scripts:{build:'vite build'}}));writeFileSync(resolve(root,'README.md'),text);return root;}
test('accepts existing local links, anchors and commands while ignoring code links and external URLs',()=>{
 const root=fixture('[Self](README.md#intro) [Web](https://example.com)\n```\n[Example](not-a-file.md)\nnpm run build\n```');
 assert.deepEqual(checkCurrentDocs(root,['README.md']),[]);
});
test('rejects removed npm commands, missing direct scripts and broken local links, including command examples',()=>{
 const root=fixture('[Missing](missing.md)\n```\nnpm run removed\nnode scripts/missing.mjs\n```');
 assert.deepEqual(checkCurrentDocs(root,['README.md']),['README.md: unknown npm command removed','README.md: missing script scripts/missing.mjs','README.md: broken link missing.md']);
});
test('rejects missing entry points',()=>assert.deepEqual(checkCurrentDocs(fixture(''),['missing.md']),['missing.md: missing document']));
