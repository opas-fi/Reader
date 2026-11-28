import {setPreference} from './preferences';
export function saveLastVisited(chapterId:number){setPreference('lastChapterId',String(chapterId));}
