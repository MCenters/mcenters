import {build} from "esbuild";
import {readFileSync,copyFileSync,mkdirSync,writeFileSync,statSync} from "node:fs";
import {entries,categories} from "./src/catalog.mjs";

const media="./docs/media/";
mkdirSync(media,{recursive:true});
const files=["@fontsource-variable/outfit","@fontsource/press-start-2p"];
const credits=["react","react-dom","scheduler",...files].map(x=>x+"\n"+readFileSync("node_modules/"+x+"/LICENSE","utf8"));
credits.push("Discord icon from Simple Icons 16.41.0 (CC0). https://simpleicons.org/\nDiscord is a trademark of Discord Inc.");
writeFileSync("./docs/credits.txt",credits.join("\n\n"));
copyFileSync("node_modules/"+files[0]+"/files/outfit-latin-wght-normal.woff2",media+"outfit.woff2");
copyFileSync("node_modules/"+files[1]+"/files/press-start-2p-latin-400-normal.woff2",media+"pixel.woff2");
import React from 'react';
import {renderToString} from 'react-dom/server';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {rmSync,readdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {catalog,validate} from './scripts/release.mjs';
import {createCard} from './scripts/cards.mjs';
import {esc,json,pagesFor,metadata,schema} from './scripts/seo.mjs';

const cfg=validate(JSON.parse(readFileSync('site.config.json','utf8')));
const {baseUrl,google}=cfg,domain=new URL(baseUrl);
const releases=await catalog(entries,categories);
const pages=pagesFor(releases,categories);
const data=(p,obj)=>put(p,JSON.stringify(obj,null,2)+'\n');
function put(path,value){
 const f='docs/'+path;
 mkdirSync(dirname(f),{recursive:true});
 writeFileSync(f,value);
}
for(const file of readdirSync('docs/downloads'))if(file.endsWith('.mcaddon')&&!releases.some(x=>x.download===file))throw Error('Unlisted pack in docs/downloads: '+file);
for(const item of [...categories,...releases]){
 for(const f of [item.art,item.localTrailer,item.poster].filter(Boolean)){
   if(!/^[\w.-]+$/.test(f)||!statSync(media+f).isFile())throw Error('Invalid media '+f);
 }
}
const server=await build({entryPoints:['src/main.jsx'],bundle:true,format:'cjs',platform:'node',packages:'external',write:false});
const mod={exports:{}};
new Function('module','exports','require',server.outputFiles[0].text)(mod,mod.exports,createRequire(import.meta.url));
const {createView}=mod.exports;
await build({entryPoints:['src/client.jsx'],bundle:true,format:'iife',target:['es2020'],minify:true,outfile:'docs/site.js',define:{'process.env.NODE_ENV':'"production"'}});
copyFileSync('src/style.css','docs/style.css');
const token=path=>createHash('sha256').update(readFileSync('docs/'+path)).digest('hex').slice(0,10);
const css='style.css?v='+token('style.css'),js='site.js?v='+token('site.js');
const head='<!doctype html>\n<html lang="en"><head>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">';
const manifest=[];
for(const page of pages){
 const root='../'.repeat(page.path.split('/').filter(Boolean).length)||'./';
 const item=releases.find(r=>r.slug===page.release);
 const image='share-'+page.key+(item?'-'+item.version:'')+'.jpg';
 await createCard(image,page,item);
 const share=baseUrl+'media/'+image;
 const props={page,root,releases,categories,baseUrl,google};
 const content=renderToString(React.createElement(createView(props)));
 const seo=metadata(page,cfg,root,share,schema(page,baseUrl,releases,categories,share));
 put(page.path+'index.html',[head,seo,
  '<link rel="stylesheet" href="'+root+css+'">',
  '<script type="application/json" id="mc-page">'+json(props)+'</script>',
  '<script defer src="'+root+js+'"></script>',
  '<noscript><style>.burger,.carousel,.trailer,.actions button,.privacy-control,.copyrow button,.monitor button,.options button>svg:last-child{display:none}.options button{pointer-events:none}.nojs{display:block!important}.actions a.nojs{display:inline-flex!important}</style></noscript>',
  '</head><body id="top"><div id="root">'+content+'</div></body></html>\n'].join('\n'));
 if(item){
    const file=baseUrl+'downloads/'+item.download;
    const detail=baseUrl+page.path;
    const text=[item.name+' Add-on v'+item.version,'Minecraft Bedrock '+item.bedrock+'+',item.download,item.bytes+' bytes','SHA-256 '+item.sha256,detail].join('\n')+'\n';
    put(page.path+'version.txt',text);
    const publicItem={id:item.slug,name:item.name,version:item.version,minimumBedrock:item.bedrock,bytes:item.bytes,sha256:item.sha256,download:file,url:detail,category:item.category,notes:item.notes?.[item.version]||[]};
    manifest.push(publicItem);
    put(page.path+'release.json',JSON.stringify(publicItem,null,2)+'\n');
    put('embed/'+item.slug+'/index.html',head+'<meta name="robots" content="noindex,follow"><title>'+esc(item.name)+' | M Centers</title><link rel="stylesheet" href="../../'+css+'"></head><body class="embed"><a class="widget" href="'+esc(detail)+'" target="_blank" rel="noopener"><img alt="" src="../../media/'+esc(item.art)+'"><div><strong>'+esc(item.name)+' Add-on</strong><span>M Centers · v'+item.version+' · Bedrock '+item.bedrock+'+</span><b>View add-on ↗</b></div></a></body></html>');
    console.log(text);
 }
}
put('version.txt',releases.map(p=>p.name+' Add-on v'+p.version+' | Minecraft Bedrock '+p.bedrock+'+ | '+p.download).join('\n')+'\n');
data('releases.json',manifest);
put('404.html',head+'<meta name="robots" content="noindex"><title>Page missing | M Centers</title><link rel="stylesheet" href="'+domain.pathname+css+'"></head><body><main class="wrap section info"><a class="brand" href="'+domain.pathname+'"><img src="'+domain.pathname+'media/m-centers.webp" width="48" alt=""> M Centers</a><h1>Page missing<span>.</span></h1><p>This link may have changed. <a href="'+domain.pathname+'#addons">Browse current add-ons</a> to find the latest downloads.</p></main></body></html>');
put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'  <url><loc>'+esc(baseUrl+p.path)+'</loc></url>').join('\n')+'\n</urlset>\n');
put('robots.txt','User-agent: *\nAllow: /\nSitemap: '+baseUrl+'sitemap.xml\n');
if(cfg.customDomain)put('CNAME',domain.hostname+'\n');else rmSync('docs/CNAME',{force:true});
if(google.adsenseClient)put('ads.txt','google.com, '+google.adsenseClient.slice(3)+', DIRECT, f08c47fec0942fa0\n');
else rmSync('docs/ads.txt',{force:true});
