import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import JSZip from 'jszip';
import {entries,categories} from '../src/catalog.mjs';
import {inspect,validate} from '../scripts/release.mjs';
import {pagesFor} from '../scripts/seo.mjs';
const file=f=>read('docs/'+f,'utf8');
const cfg=validate(JSON.parse(read('site.config.json')));
const base=cfg.baseUrl;
const all=JSON.parse(file('releases.json'));
test('Downloads, version TXT, HTML, checksums and manifests match',async()=>{
 assert.equal(all.length,entries.length);
 for(const entry of entries){
  const pack=read('docs/downloads/'+entry.download);
  const r=await inspect(pack,entry.download);
  const pub=all.find(e=>e.id===entry.slug);
  assert.equal(pub.version,r.version);
  assert.equal(pub.minimumBedrock,r.bedrock);
  assert.equal(pub.sha256,createHash('sha256').update(pack).digest('hex'));
  assert.equal(pub.bytes,pack.length);
  const path='addons/'+entry.slug+'/';
  assert.deepEqual(JSON.parse(file(path+'release.json')),pub);
  for(const p of ['version.txt',path+'version.txt','index.html',path+'index.html','categories/'+entry.categorySlug+'/index.html','embed/'+entry.slug+'/index.html']){
    const html=file(p).replaceAll(/<script[^>]*>[\s\S]*?<\/script>/g,'').replaceAll(/<[^>]*>/g,'').replaceAll('&amp;','&');
    assert(html.includes('v'+r.version)&&html.includes('Bedrock '+r.bedrock+'+'),p);
  }
  assert(file(path+'version.txt').includes(pub.sha256));
  const links=file(path+'index.html').match(/<a [^>]*download=""[^>]*>/g);
  assert(links?.length>=1&&links.every(t=>t.includes('href="../../downloads/'+entry.download+'"')));
 }
});
test('Build catches stale names and deliberately mismatched behavior/resource versions',async()=>{
 const e=entries[0],buf=read('docs/downloads/'+e.download);
 await assert.rejects(inspect(buf,'Wrong_0.0.0.mcaddon'),/Filename/);
 const archive=await JSZip.loadAsync(buf),part=archive.file(/\.mcpack$/)[0];
 const pack=await JSZip.loadAsync(await part.async('nodebuffer'));
 const data=JSON.parse(await pack.file('manifest.json').async('string'));
 data.header.version[2]++;
 pack.file('manifest.json',JSON.stringify(data));
 archive.file(part.name,await pack.generateAsync({type:'nodebuffer'}));
 await assert.rejects(inspect(await archive.generateAsync({type:'nodebuffer'}),e.download),/versions differ/);
});
test('Every indexed URL has a canonical, static body, local social card and parseable structured data',()=>{
 const sitemap=file('sitemap.xml');
 const pages=pagesFor(entries,categories);
 assert.equal(sitemap.match(/<loc>/g).length,pages.length);
 const seen=new Set();
 for(const page of pages){
  const url=base+page.path,html=file(page.path+'index.html');
  assert(sitemap.includes('<loc>'+url+'</loc>'));
  assert(html.includes('<link rel="canonical" href="'+url+'">'));
  assert(html.includes('property="og:url" content="'+url+'"'));
  const card=html.match(/property="og:image" content="([^"]+)"/)[1];
  assert(card.startsWith(base)&&existsSync('docs/'+card.slice(base.length)));
  assert(html.includes('name="twitter:image" content="'+card+'"'));
  assert(!seen.has(card));seen.add(card);
  assert(html.includes('<h1>')&&html.includes('<main')&&!html.includes('noindex'));
  const data=JSON.parse(html.match(/application\/ld\+json">([^<]+)<\/script>/)[1]);
  assert.equal(data['@context'],'https://schema.org');
  assert(data['@graph'].some(o=>o.url===url));
  if(page.kind==='product')assert(html.includes('"BreadcrumbList"'));
  if(page.kind==='home')assert(html.includes('"WebSite"')&&html.includes('"Organization"'));
 }
 assert(file('robots.txt').includes(base+'sitemap.xml'));
 assert.equal(existsSync('docs/CNAME'),cfg.customDomain);
 if(cfg.customDomain)assert.equal(file('CNAME').trim(),new URL(base).hostname);
 assert.equal(!!cfg.google.adsenseClient,existsSync('docs/ads.txt'));
 assert.equal(file('index.html').includes('google-site-verification'),!!cfg.searchConsoleVerification);
});
test('Invalid Google IDs, mixed direct tags with GTM, and unsafe metadata are rejected',()=>{
 const f=opts=>validate({...cfg,google:{...cfg.google,...opts}});
 assert.throws(()=>f({ga4:'<script>'}));
 assert.throws(()=>f({ga4:'G-ABCDE12345',tagManager:'GTM-ABC1234'}));
 assert.throws(()=>validate({...cfg,baseUrl:'javascript:1'}));
 assert.throws(()=>validate({...cfg,searchConsoleVerification:'"><script>'}));
});
