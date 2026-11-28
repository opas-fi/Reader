import configuration from '../config/app-description.json';
/** Content is independent from navigation/translation preferences; regional UI codes share their base copy. */
export function appDescription(language:string){
 const base=language.split('-')[0] as keyof typeof configuration.locales;
 return configuration.locales[base]??configuration.locales.en;
}
