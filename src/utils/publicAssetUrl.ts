/** Logical public paths stay stable in metadata/cache; only delivery URLs use Vite's base. */
export function publicAssetUrl(path:string,base=import.meta.env.BASE_URL):string{
 return path.startsWith('/')&&!path.startsWith('//') ? base+path.slice(1) : path;
}
