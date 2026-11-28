/** Hosting origin describes delivery, not device offline availability. */
export function isHostedAudio(source:string){
 return Boolean(source)&&new URL(source,window.location.href).origin===window.location.origin;
}
