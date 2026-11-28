import {debugDiagnostic} from './debugDiagnostic';
/** React caught errors follow the same dev/debug policy as other diagnostics. */
export const readerRootOptions={onCaughtError:(error:unknown)=>debugDiagnostic('reader render',error)};
