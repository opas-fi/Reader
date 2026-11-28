import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import receipt from '../data/legacy-chapter-archive.json' with {type:'json'};
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export function legacyArchive(root,options={}){
 const directory=options.archiveRoot??path.resolve(root,receipt.directory);
 const bytes=fs.readFileSync(path.join(directory,'MANIFEST.json'));
 if(sha(bytes)!==(options.manifestSha256??receipt.manifestSha256))throw Error('Legacy archive manifest identity mismatch');
 return {directory,files:JSON.parse(bytes).files};
}
export function readArchivedChapterData(root,relative,options={}){
 if(!/^(timings|timing-sources)\/[1-9]\d*\/(?:[1-9]|[1-9]\d|10\d|11[0-4])\.json$/.test(relative))throw Error('Invalid legacy archive path');
 const {directory,files}=legacyArchive(root,options),entry=files.find(file=>file.path===relative);
 if(!entry)throw Error('File absent from verified legacy archive: '+relative);
 const bytes=fs.readFileSync(path.join(directory,relative));
 if(bytes.length!==entry.bytes||sha(bytes)!==entry.sha256)throw Error('Legacy archive file identity mismatch: '+relative);
 return bytes;
}
export function verifyLegacyArchive(root,options={}){
 const archive=legacyArchive(root,options);
 for(const entry of archive.files)readArchivedChapterData(root,entry.path,options);
 return archive;
}
