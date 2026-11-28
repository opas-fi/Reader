/** Only absolute directory paths are supported; never infer the repository from a URL hash. */
export function deploymentBase(value:string|undefined){
 const base=value??'/';
 if(!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(base))throw Error('VITE_BASE_PATH must be / or an absolute directory path with a trailing slash, for example /quran-reader/');
 return base;
}
