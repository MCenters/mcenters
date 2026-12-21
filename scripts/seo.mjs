export const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export const json=value=>JSON.stringify(value).replaceAll('<','\\u003c');
export function pagesFor(releases,groups){
 return [
  {kind:'home',path:'',key:'home',title:'M Centers | Free Minecraft Bedrock Add-ons',summary:'Explore free Minecraft Bedrock add-ons by M Centers. Watch trailers, discover new wildlife and download packs with installation guides and release notes.',labels:['Free Bedrock','add-ons'],tagline:'Explore the collection',art:'islands.webp'},
  ...groups.map(c=>({kind:'category',category:c.slug,path:'categories/'+c.slug+'/',key:'category-'+c.slug,title:c.title+' | M Centers',summary:c.summary,labels:[c.name,'add-ons'],tagline:'Explore the collection',art:c.art})),
  ...releases.map(r=>({kind:'product',release:r.slug,path:'addons/'+r.slug+'/',key:r.slug,title:r.name+' Add-on for Minecraft Bedrock | M Centers',summary:r.summary,art:r.art})),
  {kind:'about',path:'about/',key:'about',title:'About M Centers | Minecraft Bedrock Add-ons',summary:'Meet M Centers, the creators of the Red Panda add-on. Find Bedrock downloads, check game compatibility and contact our support community.',art:'islands.webp',labels:['About','M Centers'],tagline:'Meet the creators'},
  {kind:'privacy',path:'privacy/',key:'privacy',title:'Privacy and cookies | M Centers',summary:'Learn about hosting, optional analytics, advertising, video providers and privacy choices on M Centers.',art:'islands.webp',labels:['Privacy','& cookies'],tagline:'Site information'}
 ];
}
export function schema(page,base,releases,groups,share){
 const item=releases.find(r=>r.slug===page.release);
 const group=groups.find(c=>c.slug===(item?.categorySlug||page.category));
 const url=base+page.path;
 const org={'@id':base+'#organization'},site={'@id':base+'#website'};
 const graph=[];
 if(page.kind==='home'){
  graph.push({'@type':'Organization',...org,name:'M Centers',url:base,logo:base+'media/m-centers.webp'},
   {'@type':'WebSite',...site,name:'M Centers',alternateName:'MCenters',url:base,publisher:org});
 }
 const node={'@type':({home:'CollectionPage',category:'CollectionPage',about:'AboutPage'})[page.kind]||'WebPage',
   '@id':url+'#page',name:page.title,description:page.summary,isPartOf:site,publisher:org,url,image:share,inLanguage:'en'};
 graph.push(node);
 if(group){
   const pieces=[['M Centers',base],[group.name,base+'categories/'+group.slug+'/']];
   if(item)pieces.push([item.name,url]);
   node.breadcrumb={'@type':'BreadcrumbList',itemListElement:pieces.map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))};
 }
 if(page.kind==='home'||page.kind==='category'){
   node.mainEntity={'@type':'ItemList',itemListElement:releases.filter(r=>!group||group.slug===r.categorySlug).map((r,i)=>({
     '@type':'ListItem',position:i+1,name:r.name+' Add-on',url:base+'addons/'+r.slug+'/'
   }))};
 }
 if(item){
   node.mainEntity={'@type':'CreativeWork','@id':url+'#addon',name:item.name+' Add-on for Minecraft Bedrock',
    description:item.summary,author:org,url,image:share,genre:group.name,version:item.version,isAccessibleForFree:true,
    about:{'@type':'VideoGame',name:'Minecraft Bedrock Edition'},encoding:{'@type':'MediaObject',contentUrl:base+'downloads/'+item.download,contentSize:item.bytes+' bytes'}};
 }
 return {'@context':'https://schema.org','@graph':graph};
}
export function metadata(page,cfg,root,share,structured){
 const canonical=cfg.baseUrl+page.path;
 const props={'og:site_name':'M Centers','og:type':'website','og:locale':'en_US','og:title':page.title,'og:url':canonical,'og:description':page.summary,'og:image':share,'og:image:type':'image/jpeg','og:image:width':'1200','og:image:height':'630','og:image:alt':page.title};
 const names={description:page.summary,'theme-color':'#101814',robots:'index,follow,max-image-preview:large','twitter:card':'summary_large_image','twitter:title':page.title,'twitter:description':page.summary,'twitter:image':share,'twitter:image:alt':page.title};
 if(page.kind==='home'&&cfg.searchConsoleVerification)names['google-site-verification']=cfg.searchConsoleVerification;
 if(cfg.google.adsenseClient)names['google-adsense-account']=cfg.google.adsenseClient;
 return [
  '<title>'+esc(page.title)+'</title>',
  '<link rel="canonical" href="'+esc(canonical)+'">',
  ...Object.entries(props).map(([key,v])=>'<meta property="'+key+'" content="'+esc(v)+'">'),
  ...Object.entries(names).map(([key,v])=>'<meta name="'+key+'" content="'+esc(v)+'">'),
  '<link rel="icon" type="image/webp" href="'+root+'media/m-centers.webp">',
  '<link rel="icon" type="image/svg+xml" href="'+root+'media/m-centers.svg">',
  '<link rel="apple-touch-icon" href="'+root+'media/m-centers.webp">',
  ...(['about','privacy'].includes(page.kind)?[]:['<link rel="preload" as="image" href="'+root+'media/'+esc(page.art)+'">']),
  '<link rel="preload" as="font" href="'+root+'media/outfit.woff2" type="font/woff2" crossorigin>',
  '<script type="application/ld+json">'+json(structured)+'</script>'
 ].join('\n');
}
