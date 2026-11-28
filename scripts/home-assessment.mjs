export function homeScenarios(){
 const result=[];
 const viewports=[{width:320,height:568},{width:390,height:844},{width:844,height:390},{width:820,height:1180},{width:1180,height:820},{width:1440,height:1000}];
 for(const [l,language]of ['en','fi','ar'].entries()){
  for(const [p,palette]of ['current','legacy'].entries())for(const [t,theme]of ['system','light','dark'].entries()){
   result.push({language,palette,theme,state:'first',viewport:viewports[(l*2+p*3+t)%6],systemDark:(l+p+t)%2===1});
  }
  for(const [index,state]of ['chapter','page','pending','failed','filtered','empty','retry'].entries())result.push({language,palette:'current',theme:'light',state,viewport:viewports[index%6],systemDark:false});
  result.push({language,palette:'legacy',theme:'dark',state:'first',viewport:viewports[1],systemDark:false,fontScale:2});
  result.push({language,palette:'current',theme:'light',state:'first',viewport:viewports[3],systemDark:false,blockFonts:true});
 }
 return result.map((scenario,index)=>({id:`home-${String(index+1).padStart(2,'0')}-${scenario.language}-${scenario.state}`, ...scenario}));
}

/** Numeric assertions complement screenshots; they do not establish visual quality. */
export function assessHome(snapshot){
 const findings=[];
 const error=(code)=>findings.push({severity:'error',code});
 if(snapshot.documentWidth>snapshot.viewport.width+1)error('horizontal-overflow');
 for(const name of ['brand','appearance','language','primary']){
  const box=snapshot[name];
  if(!box||box.width<=0||box.height<=0){error(name+'-missing');continue;}
  if(box.x< -1||box.x+box.width>snapshot.viewport.width+1)error(name+'-horizontally-clipped');
  if(name!=='brand'&&box.height<43.5)error(name+'-under-44');
 }
 if(snapshot.brand&&snapshot.appearance&&snapshot.brand.x+snapshot.brand.width>snapshot.appearance.x+1)error('brand-appearance-overlap');
 if(snapshot.appearance&&snapshot.language&&snapshot.appearance.x+snapshot.appearance.width>snapshot.language.x+1)error('appearance-language-overlap');
 if(snapshot.art&&snapshot.copy){
  if(snapshot.languageCode==='ar'?snapshot.art.x+snapshot.art.width>snapshot.copy.x+1:snapshot.copy.x+snapshot.copy.width>snapshot.art.x+1)error('hero-column-order');
 }
 if(snapshot.panel&&(snapshot.panel.x< -1||snapshot.panel.x+snapshot.panel.width>snapshot.viewport.width+1))error('appearance-panel-clipped');
 if(snapshot.audioPlaying)error('unexpected-playback');
 return findings;
}

/** Self-contained for page.evaluate; records rendered metrics without changing the page. */
export function homeSnapshot(){
 const box=selector=>{const el=document.querySelector(selector);if(!el)return null;const r=el.getBoundingClientRect();return r.width&&r.height?{x:r.x,y:r.y,width:r.width,height:r.height}:null;};
 return {viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,languageCode:document.documentElement.lang,brand:box('.app-logo'),appearance:box('.home-appearance > summary'),language:box('.nav-lang-select'),primary:box('.home-primary'),copy:box('.home-opening'),art:box('.home-hero-art'),panel:document.querySelector('.home-appearance[open]')?box('.home-appearance-panel'):null,audioPlaying:[...document.querySelectorAll('audio')].some(audio=>!audio.paused),fonts:document.fonts.status};
}
