import type {Buffer} from 'node:buffer';
export interface ArchiveOptions {archiveRoot?:string;manifestSha256?:string}
export interface ArchiveEntry {path:string;sha256:string;bytes:number}
export function legacyArchive(root:string,options?:ArchiveOptions):{directory:string;files:ArchiveEntry[]};
export function readArchivedChapterData(root:string,relative:string,options?:ArchiveOptions):Buffer;
export function verifyLegacyArchive(root:string,options?:ArchiveOptions):{directory:string;files:ArchiveEntry[]};
