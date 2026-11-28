import {forgetJson,loadJson} from '../hooks/useJsonResource';

/** Page dependencies must be usable before retaining them for a future retry. */
export async function loadPageContentRows<T extends {number:number}>(
 url:string,
 requiredNumbers:number[],
):Promise<Map<number,T>> {
 // The shared boundary validates verse/translation shapes and uniqueness.
 // Page completeness is contextual: partial translations can serve other views.
 const data=await loadJson<T[]>(url);
 const rows=new Map(data.map(row=>[row.number,row]));
 if(requiredNumbers.some(number=>!rows.has(number))){
  // Only evict the unusable dependency. Healthy verse/word/other-language
  // resources remain shared; the next explicit Retry refetches this URL.
  forgetJson(url);
  throw Error('Invalid or incomplete page content');
 }
 return rows;
}
