import {test} from 'node:test';
import assert from 'node:assert/strict';
import {homeScenarios,assessHome} from './home-assessment.mjs';
const rect=(x,y,width,height)=>({x,y,width,height});
const valid=()=>({viewport:{width:1440,height:1000},documentWidth:1440,languageCode:'en',brand:rect(20,10,200,50),appearance:rect(1000,10,100,44),language:rect(1120,10,100,44),primary:rect(20,300,220,50),copy:rect(20,100,600,500),art:rect(800,100,400,500),panel:null,audioPlaying:false});

test('Home matrix covers languages, palettes, themes, viewports, recovery, resume, zoom proxy and blocked fonts',()=>{
 const scenarios=homeScenarios();assert.equal(scenarios.length,45);assert.equal(new Set(scenarios.map(s=>s.id)).size,45);
 for(const lang of ['en','fi','ar']){
  const rows=scenarios.filter(s=>s.language===lang);assert.equal(rows.length,15);
  for(const palette of ['current','legacy'])for(const theme of ['system','light','dark'])assert.ok(rows.some(s=>s.palette===palette&&s.theme===theme));
  for(const state of ['first','chapter','page','pending','failed','filtered','empty','retry'])assert.ok(rows.some(s=>s.state===state));
  for(const width of [320,390,844,820,1180,1440])assert.ok(rows.some(s=>s.viewport.width===width));
  assert.ok(rows.some(s=>s.fontScale===2));assert.ok(rows.some(s=>s.blockFonts));
 }
 assert.ok(scenarios.some(s=>s.theme==='system'&&s.systemDark));assert.ok(scenarios.some(s=>s.theme==='system'&&!s.systemDark));
});
test('accepts contained layout, physical Arabic reversal and hidden mobile artwork',()=>{
 assert.deepEqual(assessHome(valid()),[]);const rtl=valid();rtl.languageCode='ar';[rtl.art,rtl.copy]=[rtl.copy,rtl.art];assert.deepEqual(assessHome(rtl),[]);
 const mobile=valid();mobile.art=null;mobile.primary.y=1200;assert.deepEqual(assessHome(mobile),[]); // vertical document scrolling is intentional on Home
});
test('detects missing, clipped, undersized and overlapping controls without certifying screenshots',()=>{
 const data=valid();data.documentWidth=1442;data.brand=null;data.appearance=rect(-10,0,200,30);data.language=rect(150,0,1500,44);data.primary=null;data.panel=rect(1430,50,100,100);data.audioPlaying=true;
 assert.deepEqual(assessHome(data).map(f=>f.code),['horizontal-overflow','brand-missing','appearance-horizontally-clipped','appearance-under-44','language-horizontally-clipped','primary-missing','appearance-language-overlap','appearance-panel-clipped','unexpected-playback']);
 const overlap=valid();overlap.brand.width=1100;overlap.art.x=400;assert.deepEqual(assessHome(overlap).map(f=>f.code),['brand-appearance-overlap','hero-column-order']);overlap.languageCode='ar';overlap.art.x=800;assert.ok(assessHome(overlap).some(f=>f.code==='hero-column-order'));
});
