import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildAyahAudioManifest} from '../../ayah-audio-manifest.ts';
import {sha256} from './ayah-timing-download.js';
test('build manifest verifies only present verse MP3s and rejects mismatched local data',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'ayah-manifest-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));assert.deepEqual(buildAyahAudioManifest(root),{});
 const audio=path.join(root,'public/audio/ayah/7'),data=path.join(root,'public/data/ayah-audio/7');fs.mkdirSync(audio,{recursive:true});fs.mkdirSync(data,{recursive:true});
 const provider='https://verses.quran.com/Alafasy/mp3/112001.mp3',bytes=Buffer.from('ID3local-verified-mp3'),file=path.join(audio,'112001.mp3');
 fs.writeFileSync(file,bytes);fs.writeFileSync(file+'.source.json',JSON.stringify({format:'verse-mp3',reciter:7,verseKey:'112:1',url:provider,sha256:sha256(bytes)}));fs.writeFileSync(path.join(data,'112.json'),JSON.stringify({verses:[{verseKey:'112:1',audioUrl:provider}]}));
 assert.deepEqual(buildAyahAudioManifest(root),{'7/112:1':{url:'/audio/ayah/7/112001.mp3',providerUrl:provider,sha256:sha256(bytes)}});
 fs.appendFileSync(file,'changed');assert.throws(()=>buildAyahAudioManifest(root),/mismatch/);fs.writeFileSync(file,bytes);
 fs.writeFileSync(path.join(data,'112.json'),' {"verses":[]}');assert.throws(()=>buildAyahAudioManifest(root),/no matching/);fs.writeFileSync(path.join(audio,'wrong.mp3'),bytes);fs.unlinkSync(file);assert.throws(()=>buildAyahAudioManifest(root),/Unexpected verse audio filename/);
});
