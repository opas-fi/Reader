/** Reader-facing controls never expose technical failures. Enable VITE_DEBUG for diagnostics. */
export function debugDiagnostic(resource:string,error:unknown){
 if(import.meta.env.MODE==='development'||import.meta.env.VITE_DEBUG==='true')console.warn('[Quran Reader]',resource,error);
}
