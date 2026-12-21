import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync as read,readdirSync,statSync} from 'node:fs';
import {resolve,relative,sep} from 'node:path';
const base=JSON.parse(read('site.config.json')).baseUrl;
test('Built routes, static assets, social pictures and fragments resolve inside docs',()=>{
 const all=readdirSync('docs',{recursive:true}).filter(p=>p.endsWith('.html'));
 for(const name of all){
  const html=read('docs/'+name,'utf8');
  const url=new URL(name.replaceAll(sep,'/').replace(/index\.html$/,''),base);
  const refs=[...html.matchAll(/(?:href|src|poster)="([^"]+)"/g)].map(m=>m[1]);
  for(const ref of refs){
   const link=new URL(ref.replaceAll('&amp;','&'),url);
   if(link.origin!==url.origin)continue;
   assert(link.href.startsWith(base),'Escaped deployment path '+ref);
   const local=resolve('docs',link.pathname.slice(new URL(base).pathname.length));
   assert(!relative('docs',local).startsWith('..')&&existsSync(local),name+' → '+ref);
   const target=statSync(local).isDirectory()?local+'/index.html':local;
   assert(existsSync(target),target);
   if(link.hash) assert(read(target,'utf8').includes('id="'+link.hash.slice(1)+'"'),name+' → '+ref);
  }
  if(name.startsWith('embed')||name==='404.html'){
   assert(html.includes('noindex'));assert(!html.includes('site.js'));
  }
 }
});
