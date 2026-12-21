import JSZip from 'jszip';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {strict as assert} from 'node:assert';

const semver=a=>Array.isArray(a)&&a.length===3&&a.every(x=>Number.isSafeInteger(x)&&x>=0);
export async function inspect(bytes,filename) {
  const archive=await JSZip.loadAsync(bytes,{checkCRC32:true});
  const packs=Object.values(archive.files).filter(f=>!f.dir&&f.name.endsWith('.mcpack'));
  assert.equal(packs.length,2,'Expected one behavior pack and one resource pack');
  const manifests=await Promise.all(packs.map(async f=>{
    const z=await JSZip.loadAsync(await f.async('nodebuffer'),{checkCRC32:true});
    const file=z.file('manifest.json');
    assert(file,'Missing pack manifest');
    return JSON.parse((await file.async('string')).replace(/^\uFEFF/,''));
  }));
  const [a,b]=manifests.map(m=>m.header);
  for(const type of ['data','resources'])assert.equal(manifests.filter(m=>m.modules.some(v=>v.type===type)).length,1,'Missing or duplicate '+type+' module');
  assert(a.uuid&&b.uuid&&a.uuid!==b.uuid,'Pack IDs must be distinct');
  assert(semver(a.version)&&semver(a.min_engine_version),'Invalid version');
  assert.deepEqual(a.version,b.version,'Behavior and resource versions differ');
  assert.deepEqual(a.min_engine_version,b.min_engine_version,'Minimum Bedrock versions differ');
  const version=a.version.join('.');
  for(const {header,modules,dependencies=[]} of manifests){
    const other=header===a?b:a;
    if(/\d+\.\d+\.\d+$/.test(header.name))assert(header.name.endsWith(' '+version),'Stale pack display name');
    assert.deepEqual(dependencies.find(d=>d.uuid===other.uuid)?.version,other.version,'Check reciprocal pack dependencies');
    for(const mod of modules) assert.deepEqual(mod.version,header.version,'Stale module version');
  }
  assert(filename.endsWith('_'+version+'.mcaddon'),'Filename does not match pack version '+version);
  return {version,bedrock:a.min_engine_version.join('.'),size:(bytes.length/1048576).toFixed(2)+' MiB',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
}
export async function catalog(entries,categories){
  const known=new Set();
  for(const group of [categories,entries]){
    known.clear();
    for(const {slug} of group){
      assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)&&!known.has(slug),'Invalid or duplicate slug');
      known.add(slug);
    }
  }
  return Promise.all(entries.map(async item=>{
    assert(/^[\w.-]+\.mcaddon$/.test(item.download),'Invalid download name');
    const category=categories.find(c=>c.slug===item.categorySlug);
    assert(category,'Unknown category');
    const info=await inspect(await readFile('docs/downloads/'+item.download),item.download);
    if(item.notes) assert(item.notes[info.version]?.length,'Write notes for '+info.version);
    return {...item,category:category.name,...info};
  }));
}
export function validate(c){
  const u=new URL(c.baseUrl);
  assert(u.protocol==='https:'&&!u.search&&!u.hash&&!u.username&&!u.password&&!u.port&&u.href===c.baseUrl&&/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(u.pathname),'Use a clean HTTPS URL ending in /');
  assert(typeof c.customDomain==='boolean'&&(!c.customDomain||u.pathname==='/'),'Custom domains need a root URL');
  assert(/^[\w-]*$/.test(c.searchConsoleVerification),'Use the verification token only');
  const g=c.google, formats={ga4:/^G-[A-Z0-9]{4,20}$/,adsId:/^AW-\d{6,15}$/,downloadConversionLabel:/^[\w-]{3,100}$/,tagManager:/^GTM-[A-Z0-9]{4,15}$/,adsenseClient:/^ca-pub-\d{16}$/,adsenseSlot:/^\d{5,15}$/};
  for (const [key,re] of Object.entries(formats))assert(typeof g[key]==='string'&&(!g[key]||re.test(g[key])), 'Invalid Google setting '+key);
  assert(Object.keys(g).every(k=>Object.hasOwn(formats,k)),'Unknown Google setting');
  assert(!g.tagManager||!(g.ga4||g.adsId),'Choose GTM or direct analytics/Ads tags to prevent duplicate events');
  assert(!g.downloadConversionLabel||g.adsId,'A conversion label requires an Ads ID');
  assert(!g.adsenseSlot||g.adsenseClient,'An AdSense slot requires a publisher');
  return c;
}
