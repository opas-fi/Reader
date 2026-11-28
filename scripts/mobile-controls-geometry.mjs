export function visibleTargets(targets){return targets.filter(target=>target.painted!==false&&target.hiddenByDetails!==true&&(target.hitRect??target.rect).width>0&&(target.hitRect??target.rect).height>0);}
/** Geometry observations, not a substitute for visual/device acceptance. */
export function inside(rect,viewport,tolerance=1){return rect.x>=-tolerance&&rect.y>=-tolerance&&rect.x+rect.width<=viewport.width+tolerance&&rect.y+rect.height<=viewport.height+tolerance;}
export function assessControls(snapshot){
 const findings=[];
 if(snapshot.documentWidth>snapshot.viewport.width+1)findings.push({severity:'error',code:'horizontal-overflow'});
 for(const name of ['header','footer'])if(!inside(snapshot[name],snapshot.viewport))findings.push({severity:'error',code:name+'-outside-viewport'});
 if(snapshot.bounded){if(snapshot.pane.y<snapshot.header.y+snapshot.header.height-1||snapshot.pane.y+snapshot.pane.height>snapshot.footer.y+1)findings.push({severity:'error',code:'reader-bars-overlap-content'});if(snapshot.pane.height<44)findings.push({severity:'error',code:'reading-area-under-44'});}
 for(const target of snapshot.targets){if(target.disabled||target.painted===false||target.hiddenByDetails)continue;if(target.group==='bars'&&(!inside(target.rect,snapshot.viewport)||target.hitRect&&(target.hitRect.width<target.rect.width-1||target.hitRect.height<target.rect.height-1)))findings.push({severity:'error',code:'bar-control-clipped',name:target.name});}
 for(const target of visibleTargets(snapshot.targets)){if(target.disabled)continue;const size=Math.min(target.rect.width,target.rect.height);if(size<24-.5)findings.push({severity:'error',code:'target-under-24',name:target.name,size});else if(size<44-.5)findings.push({severity:'warning',code:'target-under-44',name:target.name,size});}
 const targets=visibleTargets(snapshot.targets).filter(target=>!target.disabled);
 for(let a=0;a<targets.length;a++)for(let b=a+1;b<targets.length;b++){const x=targets[a].hitRect??targets[a].rect,y=targets[b].hitRect??targets[b].rect;if(Math.min(x.x+x.width,y.x+y.width)-Math.max(x.x,y.x)>1&&Math.min(x.y+x.height,y.y+y.height)-Math.max(x.y,y.y)>1)findings.push({severity:'error',code:'overlapping-controls',names:[targets[a].name,targets[b].name]});}
 return findings;
}
export function controlRows(targets){const rows=[];for(const target of visibleTargets(targets)){const center=target.rect.y+target.rect.height/2;if(!rows.some(value=>Math.abs(value-center)<3))rows.push(center);}return rows.length;}
