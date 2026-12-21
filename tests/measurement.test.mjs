import test from 'node:test';
import assert from 'node:assert/strict';
import {createMeasurement,saved,off} from '../src/google.mjs';
const configured={ga4:'G-TEST012345',adsId:'AW-123456789',downloadConversionLabel:'TEST_LABEL',tagManager:'',adsenseClient:'ca-pub-1234567890123456',adsenseSlot:'1111111111'};
function setup(){
 const scripts=[],units=[],store=new Map(),ad={hidden:true,append:n=>units.push(n)};
 globalThis.window={};
 globalThis.document={createElement:el=>({el,style:{},dataset:{}}),head:{append:s=>scripts.push(s.src)},querySelector:()=>ad};
 globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 globalThis.location={reload(){this.reloaded=true}};
 return {scripts,units,ad,events:()=>Array.from(window.dataLayer||[]).map(a=>a[0]?[...a]:a)};
}
test('No network or queued tags before opt-in, after decline, or with empty configuration',()=>{
 const {scripts,events}=setup();
 for(const g of [configured,{}]){
   const m=createMeasurement(g);
   m.track('addon_download');
   m.change(g===configured?off:{analytics:true,ads:true},true);
   m.track('discord_click');
 }
 assert.deepEqual(scripts,[]);assert.deepEqual(events(),[]);
 assert.deepEqual(saved({}),off);
 assert.equal(saved(configured),null);
});
for(const [analytics,ads] of [[true,false],[false,true],[true,true]])test('Consent routing, analytics '+analytics+', ads '+ads,()=>{
 const {scripts,units,events}=setup();
 const m=createMeasurement(configured);
 m.change({analytics,ads},true);m.change({analytics,ads});
 m.track('addon_download',{addon_version:'2.1.3'});m.track('trailer_open');
 const ev=events();assert.equal(ev[0][2].ad_storage,'denied');
 assert.equal(ev.filter(v=>v[1]==='conversion').length,Number(ads));
 assert.equal(ev.filter(v=>v[1]==='addon_download').length,Number(analytics));
 assert.equal(ev.filter(v=>v[1]==='trailer_open').length,Number(analytics));
 assert.equal(units.length,Number(ads));
 assert.equal(scripts.length,1+Number(ads));
 if(ads)assert.equal(ev.find(v=>v[1]==='conversion')[2].send_to,'AW-123456789/TEST_LABEL');
 assert.deepEqual(saved(configured),{analytics,ads});
 m.change(off,true);assert.equal(location.reloaded,true);
 assert.deepEqual(saved(configured),off);
});
test('GTM mode pushes one download event with consent signals',()=>{
 const {scripts,events}=setup();
 const m=createMeasurement({tagManager:'GTM-TEST123'});
 m.change({analytics:false,ads:true});m.track('trailer_open');m.track('addon_download');
 assert.equal(scripts.length,1);assert(scripts[0].includes('/gtm.js?'));
 const clicks=events().filter(a=>a.event==='addon_download');assert.equal(clicks.length,1);
 assert.equal(clicks[0].mc_analytics,false);assert.equal(clicks[0].mc_ads,true);
 assert.equal(events().filter(a=>a.event==='trailer_open').length,0);
});
