import {fetchVideo} from "./video.mjs";
import React, {useState,useRef,useEffect} from "react";
import {Preferences} from "./preferences.jsx";
import {createMeasurement} from "./google.mjs";

import {discord} from "./catalog.mjs";

export function createView({page,root,releases,categories,baseUrl,google}){
const product=releases.find(p=>p.slug===page.release);
const category=categories.find(c=>c.slug===(product?.categorySlug||page.category));
const isHome=page.kind==='home';
const media=root+"media/";
const home=root;
const detail=entry=>root+'addons/'+entry.slug+'/';
const categoryUrl=c=>root+'categories/'+c.slug+'/';
const pack=product && root+"downloads/"+product.download;
const PACK_SIZE=product?.size;
const measure=createMeasurement(google);
const track=(event,details={})=>measure.track(event,{page_kind:page.kind,...product&&{addon_id:product.slug,addon_version:product.version},...details});
const cover=["A red panda on a grassy ledge among bamboo","A panda raises its forepaws","A sleeping panda with a ringed tail"];
const nav=[["Overview","overview"],["Behaviors","behaviors"],["Field guide","guide"],["Install","install"]];
const features=[
 ["bamboo","Hold bamboo","Within eight blocks, a red panda pauses to sniff. Keep the bamboo in your hand and walk slowly to lead it."],
 ["heart","Offer a snack","Use bamboo on an awake panda on dry ground. It sits down, takes a few bites and rests. Each serving restores up to one heart."],
 ["run","Sprint nearby","Get within five blocks at a sprint and watch those paws go up. Slow down and give the panda a moment to relax."],
 ["moon","Wait for night","Put the bamboo away and step back more than four blocks. After six quiet seconds, a calm panda curls up. Approach to wake it."]
];
const symbols={
 external:"M6 18 18 6M7 6h11v11",arrowDown:"M12 3v17M5 13l7 7 7-7",forward:"M3 12h17m-7-7 7 7-7 7",
 down:"M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",play:"M7 4v16L20 12z", right:"m9 5 7 7-7 7", left:"m15 5-7 7 7 7", up:"M12 21V4M5 11l7-7 7 7",
 book:"M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",x:"M5 5l14 14M19 5 5 19", menu:"M3 6h18M3 12h18M3 18h18",
 cube:"M2 6.5 12 2l10 4.5V17l-10 5-10-5zM2 6.5 12 12l10-5.5M12 12v10",
 pause:"M8 5v14M16 5v14", heart:"M2 5h3V3h5v2h4V3h5v2h3v8h-3v3h-3v3h-3v2h-2v-2H8v-3H5v-3H2z",
 bamboo:"m5 21 4-8 4-10M6 16l4 2M10 8l4 2M10 14q3-8 11-6-3 6-11 6ZM9 12Q2 10 3 4q5 1 6 8Z",
 run:"M16 3h3v3h-3zM4 10l5-3 5 2 2 4h5M14 9l-4 6 5 2-1 5M10 15l-4 5H2",moon:"M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11ZM17 2v5m-2.5-2.5h5",
 tag:"M3 3h9l10 10-9 9L3 12zM8 7v1", copy:"M8 8h12v13H8zM4 16V3h12", check:"M4 13l5 5L21 5",plus:"M4 12h16M12 4v16"
};
function Icon({name,size=20}){
 return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={name==="play"?"currentColor":"none"} stroke="currentColor" strokeWidth={name==="pause"?3:2} strokeLinejoin="round" strokeLinecap="round"><path d={symbols[name]}/></svg>
}
function Brand({footer=false}){
 return <a className="brand" href={isHome?"#home":home} aria-label="M Centers home">
   <img width="47" height="47" src={media+(footer?'m-centers.webp':'m-centers.svg')} alt=""/>M Centers
 </a>
}
function Discord({link=false}){
 return <a href={discord} target="_blank" rel="noopener noreferrer" className={link?"discord-link":"btn discord"}>
   <img width="21" height="21" src={media+'discord.svg'} alt=""/><span>Discord<span className="long"> Support</span></span><Icon name="external" size={15}/>
 </a>
}
function Download({short=false,placement="overview"}){return <a className={'btn green '+(short?'short':'')} download href={pack} onClick={()=>track("addon_download",{file_name:product.download,file_extension:"mcaddon",placement:short?"sticky":placement})}><Icon name="down"/>{short?"Download":"Download Add-On"}</a>}
const sections=[["Home","home"],["Add-ons","addons"],["FAQ","faq"]];
function useSection(links){
 const [active,select]=useState(links[0][1]);
 useEffect(()=>{
   const scroll=()=>{
     const found=links.filter(([,id])=>document.getElementById(id)?.getBoundingClientRect().top<=innerHeight*.38);
     const end=window.scrollY+innerHeight>=document.documentElement.scrollHeight-4;
     select(end?links[links.length-1][1]:found[found.length-1]?.[1]||links[0][1]);
   };
   const token=requestAnimationFrame(scroll);
   window.addEventListener('scroll',scroll,{passive:true});
   window.addEventListener('resize',scroll);
   return ()=>{cancelAnimationFrame(token);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll)};
 },[links]);
 return active;
}
function Header(){
 const [open,toggle]=useState(false);
 const outer=useRef(null);
 const section=useSection(sections);
 useEffect(()=>{
   function escape(e){if(e.key==='Escape')toggle(false)}
   function outside(e){if(!outer.current?.contains(e.target))toggle(false)}
   window.addEventListener('keydown',escape);document.addEventListener('pointerdown',outside);
   return ()=>{window.removeEventListener('keydown',escape);document.removeEventListener('pointerdown',outside)};
 },[]);
 return <header ref={outer}><div className="wrap bar" onClick={e=>{if(e.target.closest('a'))toggle(false)}}><Brand/>
  <nav id="navigation" aria-label="Main" className={open?'open':''}>{sections.map(([label,id])=><a key={id} href={(isHome?'':home)+'#'+id} aria-current={(isHome?section:product||category?'addons':'')===id?'location':undefined}>{label}</a>)}</nav>
  <Discord/><button type="button" aria-label={open?"Close menu":"Open menu"} aria-controls="navigation" aria-expanded={open} className="burger" onClick={()=>toggle(!open)}><Icon name={open?'x':'menu'}/></button>
 </div></header>
}
function ProductLinks(){
 const section=useSection(nav);
 return <div className="product-links"><div className="wrap">
  <a href={home+"#addons"} className="all"><Icon name="left" size={15}/> All add-ons</a>
  <div role="navigation" aria-label={product.name+" sections"}>{nav.map(([name,id])=><a key={id} href={'#'+id} aria-current={section===id?"location":undefined}>{name}</a>)}</div>
  <Download short/>
 </div></div>
}
function Footer(){
 return <footer><div className="wrap"><Brand footer/><span>Unofficial Minecraft fan project.<br/>Mojang and Microsoft do not sponsor or endorse M Centers.</span>
 <Discord link/><a className="round" aria-label="Back to top" href="#top"><Icon name="up"/></a></div>
 <div className="wrap footnav">
 <a href={root+"about/"}>About M Centers</a>
 {categories.map(c=><a key={c.slug} href={categoryUrl(c)}>{c.name} add-ons</a>)}
 <a href={root+"privacy/"}>Privacy</a><Preferences google={google} root={root} measure={measure}/>
 <a href={root+"credits.txt"}>Credits</a>
 </div></footer>
}
function Welcome(){
 return <section id="home" className="welcome">
  <img className="islands" src={media+"islands.webp"} alt="A red brick M on a floating grass island with trees and a waterfall" fetchpriority="high"/>
  <div className="wrap welcome-content">
   <div className="kicker"><Icon name="cube" size={19}/>Minecraft Bedrock Add-ons</div>
   <h1>M Centers</h1>
   <p>Explore free Minecraft Bedrock add-ons. Watch a trailer, see how each creature behaves and pick a pack for your world.</p>
   <a className="btn green" href="#addons">Browse add-ons <Icon name="arrowDown" size={20}/></a>
  </div>
 </section>
}
function Library({group}={}){
 return <section id="addons" className="section wrap library">
   <div className="listing-head"><h2>{group?group.name+" packs":"Add-ons"}<span>.</span></h2>
   {!group&&<div>{categories.map(c=><a className="textlink" key={c.slug} href={categoryUrl(c)}>{c.name} add-ons <Icon name="forward" size={17}/></a>)}</div>}</div>
   <div className="catalog">
    {releases.filter(item=>!group||item.categorySlug===group.slug).map(item=><a className="release" key={item.slug} href={detail(item)} aria-label={"View "+item.name+" add-on"}>
     <div className="splash"><img src={media+item.art} alt=""/></div>
     <div className="release-body">
       <div className="kicker"><span className="bars"/>{item.category}</div>
       <h3>{item.name}</h3><p>{item.summary}</p>
       <div className="meta">Add-on v{item.version} <i/> Bedrock {item.bedrock}+</div>
       <span className="see-product">View add-on <Icon name="forward" size={19}/></span>
     </div>
    </a>)}
   </div>
 </section>
}
function FAQ(){
 return <section id="faq"><div className="wrap section help-grid">
  <div><div className="kicker"><span className="bars"/>Support</div><h2>Common questions<span>.</span></h2>
  <p>Need help with an add-on? Tell us which pack, Minecraft version and device you’re using.</p><Discord/></div>
  <div className="answers">
   <details><summary>Which edition do I need?</summary><p>M Centers add-ons are built for Minecraft Bedrock Edition. Check the minimum game version on the add-on’s page before downloading.</p></details>
   <details><summary>How do I install an add-on?</summary><p>Open the downloaded .mcaddon file with Minecraft. After import, activate the behavior pack in your world settings and check the resource pack is active. Each product page lists the steps for that release.</p></details>
   <details><summary>Where can I find the latest version?</summary><p>Choose an add-on from the <a href="#addons">catalog</a>. Its page lists the version and links directly to the current file. Back up an existing world before updating its packs.</p></details>
   <details><summary>How do I report a bug?</summary><p>Visit our <a href={discord} target="_blank" rel="noopener noreferrer">Discord support server</a>. Include what happened, what you expected, and the steps to repeat it. A screenshot or a short clip also helps.</p></details>
  </div>
 </div></section>
}
function Home(){return <><Welcome/><Library/><FAQ/><AdSlot/></>}

function Trailer(){
 const dialog=useRef(null);
 const [showing,setShowing]=useState(false);
 const [online,setOnline]=useState(undefined);
 const [backup,setBackup]=useState(false);
 const [failed,setFailed]=useState(false);
 const local=product.localTrailer && media+product.localTrailer;
 useEffect(()=>{
   let active=true;
   if(location.protocol==="file:")setOnline(null);
   else fetchVideo(root+"videos.json",product.slug).then(result=>{if(active)setOnline(result)});
   return ()=>{active=false};
 },[]);
 function open(){
   setBackup(false);setFailed(false);setShowing(true);track("trailer_open");
   dialog.current.showModal();
 }
 const provider=online?.provider||"YouTube";
 const external=online&&!backup;
 const player=external?provider:'local';
 useEffect(()=>{if(showing&&online!==undefined) track('trailer_source',{provider:player})},[showing,online,player]);
 if(!local && !online)return null;
 return <>
  {local&&<a className="btn glass nojs" style={{display:"none"}} href={local}>Watch Trailer</a>}
  <button className="btn glass" onClick={open}><Icon name="play" size={17}/>Watch Trailer</button>
  <dialog className="trailer" ref={dialog} onClose={()=>setShowing(false)}
    aria-label={product.name+" trailer"} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <div className="player-top">
    <strong>{product.name} <span>Official trailer</span></strong>
    <button className="round" aria-label="Close trailer" onClick={()=>dialog.current.close()}><Icon name="x"/></button>
   </div>
   {showing && <div className="movie">
    {online===undefined?<span role="status">Loading trailer…</span>
    :external&&online.embed?<iframe title={product.name+" on "+provider} src={online.embed}
       referrerPolicy="strict-origin-when-cross-origin" allowFullScreen
       allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"/>
    :failed?<span role="status">Playback unavailable. {local&&<a href={local} download>Save the local MP4</a>}</span>
    :<video key={player} autoPlay controls playsInline src={external?online.mp4:local} onPlaying={e=>{if(!e.target.dataset.started){e.target.dataset.started="yes";track("trailer_start",{provider:player})}}} onEnded={()=>track("trailer_complete",{provider:player})} poster={product.poster?media+product.poster:undefined}
      onError={()=>setFailed(true)} aria-label={product.name+" trailer"}/>}
   </div>}
   {online&&<div className="player-links">
     {local&&<button onClick={()=>{setFailed(false);setBackup(!backup)}}><Icon name="play" size={14}/>{backup?"Use "+provider+" player":"Play local video"}</button>}
     <a href={online.watch} target="_blank" rel="noopener noreferrer">Open {provider} <Icon name="external" size={16}/></a>
   </div>}
  </dialog>
 </>
}

function Hero(){
 const [photo,set]=useState(0);
 return <section className="hero" id="overview">
 <div className="photo"><img className={'scene s'+photo} alt={cover[photo]} src={media+'wild'+photo+'.webp'} fetchpriority="high" key={photo}/></div>
 <div className="wrap lead"><div className="pitch">
 <div className="kicker"><Icon name="cube" size={19}/>Minecraft Bedrock Add-On</div>
 <h1><span className="sr-only">Red Panda Add-on for Minecraft Bedrock</span><img className="red" alt="" src={media+"red.png"}/><img className="sprig" alt="" src={media+"sprig.png"}/><img className="panda" alt="" src={media+"panda.png"}/></h1>
 <p>Find wild red pandas in bamboo jungles. Bring bamboo to lead one home, or watch it curl up at night.</p>
 <div className="actions"><Download/><Trailer/></div>
 <div className="meta">Add-on v{product.version} <i/> Bedrock {product.bedrock}+ <i/> {PACK_SIZE}</div>
 </div>
 <div className="carousel" aria-label="Panda gallery"><button className="round" aria-label="Previous image" onClick={()=>set((photo+2)%3)}><Icon name="left" size={19}/></button>
 <div className="steps">{cover.map((d,i)=><button key={i} aria-current={i===photo?'true':undefined} onClick={()=>set(i)} aria-label={d}/>)}</div>
 <button className="round" aria-label="Next image" onClick={()=>set((photo+1)%3)}><Icon name="right" size={19}/></button></div>
 </div>
</section>
}
function Reactions(){
 const [selected,pick]=useState(0),[paused,freeze]=useState(true);
 useEffect(()=>{freeze(matchMedia('(prefers-reduced-motion: reduce)').matches)},[]);
 const vid=useRef(null);
 useEffect(()=>{if(!paused)vid.current.play().catch(()=>freeze(true));else vid.current.pause()},[paused,selected]);
 return <section id="behaviors" className="section wrap">
 <div className="kicker"><span className="bars"/>23 animations</div>
 <h2>See how they react<span>.</span></h2>
 <div className="demo">
 <div className="monitor"><video key={selected} ref={vid} loop playsInline muted preload="metadata" aria-label={features[selected][1]+' animation preview'} src={media+'cue'+selected+'.mp4'} poster={media+'pose'+[4,3,1,2][selected]+'.webp'}/>
 <button className="round" aria-label={paused?"Play animation":"Pause animation"} onClick={()=>freeze(!paused)}><Icon name={paused?'play':'pause'} size={17}/></button></div>
 <div className="options">{features.map(([icon,title,desc],i)=><button key={title} aria-pressed={i===selected} onClick={()=>pick(i)}><Icon name={icon} size={24}/><span><strong>{title}</strong><small hidden={i!==selected} className={i!==selected?"nojs":undefined}>{desc}</small></span><Icon name={i===selected?'check':'right'} size={18}/></button>)}</div>
 </div></section>
}
function Command({children}){
 const [status,show]=useState("Copy");
 async function copy(){try{await navigator.clipboard.writeText(children);show("Copied")}catch{show("Select text")}setTimeout(()=>show("Copy"),2600)}
 return <div className="command"><code>{children}</code><button onClick={copy} aria-label={'Copy '+children}><Icon name={status==='Copied'?'check':'copy'} size={16}/>{status}</button></div>
}
function Guide(){
 return <section id="guide"><div className="guide wrap section"><div className="craft">
 <div className="recipe" aria-label="Combine one book and one bamboo in any order">
 <img alt="Book" src={media+"book.svg"}/><Icon name="plus" size={19}/><img alt="Bamboo" src={media+"bamboo.svg"}/><Icon name="right" size={24}/><img alt="Red Panda Field Guide" className="result" src={media+"guide.png"}/></div><span>Shapeless recipe</span>
 </div><div><div className="kicker"><Icon name="book" size={19}/>In-game field guide</div>
 <h2>Read the field guide<span>.</span></h2>
 <p>Each player gets one guide per world. An existing copy counts. If your inventory is full, free a slot and wait a moment. To craft a spare, combine <b>one book</b> and <b>one bamboo</b>. Hold the guide in first person to see the printed pages.</p>
 <p>Aim at open air. Press <b>Use</b> to turn forward or <b>Sneak + Use</b> to go back. Go back once from the first spread for the Discord and website QR codes.</p>
 <p><a className="book-proof" href={media+"field-guide.png"} target="_blank" rel="noopener noreferrer">Preview the book <Icon name="external" size={16}/></a></p>
 <p>With cheats enabled, you can also use this command.</p>
 <Command>/give @s mcenters:field_guide</Command></div></div></section>
}
function Install(){return <section className="section wrap install" id="install"><div className="kicker"><span className="bars"/>Getting started</div><h2>Install the add-on<span>.</span></h2>
 <ol>{[
 ['Download the file',<>Use Minecraft Bedrock {product.bedrock} or later. Save the <b>.mcaddon</b> file without unzipping it.</>],
 ['Open with Minecraft',<>Open the file with Minecraft and wait for both M Centers packs to finish importing.</>],
 ['Choose your world',<>Back up an existing world first. Activate <b>Red Panda Behavior</b> and check <b>Red Panda Resources</b> is active. Leave experiments off.</>]
 ].map(([a,b],i)=><li key={a}><span>0{i+1}</span><strong>{a}</strong><p>{b}</p></li>)}</ol>
 <div className="get"><Download placement="install"/><span>Add-on v{product.version} · {PACK_SIZE} · Bedrock {product.bedrock}+</span></div>
 <details><summary>Where can I find a red panda?</summary><p>Look for groups of two or three on grass or podzol in a bamboo jungle. You can also use the Red Panda Spawn Egg in Creative, or summon one with cheats enabled.</p><Command>/summon mcenters:red_panda ~ ~ ~</Command></details>
 <details><summary>Can I tame or breed them?</summary><p>They stay wild. Hold bamboo to get their attention or feed them to restore health.</p></details>
 <details><summary>Can I update an existing world?</summary><p>Back up your world and exit before importing. M Centers 2.1.2 and 2.1.3 share the same pack and red panda IDs. Check that both active packs show {product.version} before you play. Older Canopy worlds use a different entity ID and require their original packs.</p></details>
 <ReleaseInfo/>
 </section>}
function RedPanda(){return <><Hero/><ProductLinks/><ProductTrail/><Reactions/><Guide/><Install/></>}
// A release gets a functional page immediately. Custom sections can be added per slug.
function StandardRelease(){
 return <section id="overview" className="section wrap standard">
  <a href={home+"#addons"} className="all"><Icon name="left" size={15}/> All add-ons</a>
  <div className="demo"><img className="monitor" src={media+product.art} alt=""/>
  <div><div className="kicker">{product.category}</div><h1>{product.name}</h1><p>{product.summary}</p>
  <div className="meta">Add-on v{product.version} <i/> Bedrock {product.bedrock}+ <i/> {PACK_SIZE}</div>
  <div className="actions"><Download/><Trailer/></div></div></div><ProductTrail/><ReleaseInfo/>
 </section>
}
const views={"red-panda":RedPanda};
function ProductTrail(){
 return <div className="wrap trail"><a href={home}>M Centers</a><span>›</span><a href={categoryUrl(category)}>{category.name}</a><span>›</span><b>{product.name}</b></div>
}
function ReleaseInfo(){
 const [copied,mark]=useState("");
 const url=baseUrl+'addons/'+product.slug+'/';
 const embed='<iframe title="'+product.name+' by M Centers" src="'+baseUrl+'embed/'+product.slug+'/" width="620" height="320" style="border:0;max-width:100%" loading="lazy"></iframe>';
 async function copy(value,k){
   try{await navigator.clipboard.writeText(value);mark(k);track('share',{method:k})}
   catch{mark('manual-'+k)}
 }
 return <>
  {product.notes&&<details className="notes"><summary>What changed in v{product.version}?</summary>
  {Object.entries(product.notes).map(([v,lines])=><div key={v}><h3>Version {v}</h3><ul>{lines.map(t=><li key={t}>{t}</li>)}</ul></div>)}</details>}
  <details><summary>Check the download</summary><p>Compare the SHA-256 checksum of your downloaded file with the value below.</p>
  <div className="hash">{product.download}<br/>{product.sha256}</div><a className="textlink" href="./version.txt">Release details <Icon name="right" size={16}/></a></details>
  <details><summary>Share or embed this add-on</summary><p>Share the product link or add a live release card to your own site. The card follows new versions.</p>
  {[[url,'link','Copy link'],[embed,'embed','Copy embed code']].map(([value,k,label])=>
   <div className="copyrow" key={k}><input aria-label={label} value={value} readOnly onFocus={e=>e.target.select()}/><button onClick={()=>copy(value,k)}>{copied===k?'Copied':copied==='manual-'+k?'Select text':label}</button></div>)}
  <a className="textlink" href={root+'embed/'+product.slug+'/'}>Preview card <Icon name="right" size={16}/></a></details>
 </>
}
function AdSlot(){
 return google.adsenseClient&&google.adsenseSlot?<aside className="wrap ad-unit" data-mc-ad="" hidden aria-label="Advertisement">Advertisement</aside>:null;
}
function Collection(){
 const wildlife=category.slug==='wildlife';
 return <>
 <section className="collection"><img src={media+category.art} alt=""/><div className="wrap">
 <a className="all" href={home+"#addons"}><Icon name="left" size={17}/> All add-ons</a>
 <div className="kicker">Minecraft Bedrock</div>
 <h1>{category.name} add-ons<span>.</span></h1><p>{category.summary}</p></div></section>
 <Library group={category}/>
 {wildlife&&<section className="fieldnotes"><div className="wrap section">
  <div className="kicker"><Icon name="book"/>Field notes</div><h2>Spot a red panda<span>.</span></h2>
  <div className="notelist">{[
    ["wild0.webp","Search the bamboo","Check patches of grass and podzol in a bamboo jungle. Wild groups usually have two or three pandas. A spawn egg lets you try the pack in Creative."],
    ["wild1.webp","Walk, then sprint","Approach slowly with bamboo to lead a panda. Sprint within five blocks to see its raised paws. Give it a few seconds to settle."],
    ["wild2.webp","Stay for nightfall","Wait until night in the Overworld. Put the bamboo away, step back more than four blocks and watch a calm panda settle down."]
  ].map(([img,title,copy])=><article key={title}><img loading="lazy" src={media+img} alt=""/><h3>{title}</h3><p>{copy}</p></article>)}</div>
 </div></section>}
 <AdSlot/></>
}
function InfoPage(){
 const privacy=page.kind==='privacy';
 return <article className="wrap section info">
  <a href={home} className="all"><Icon name="left" size={17}/> Back to M Centers</a>
  <div className="kicker">{privacy?'Site information':'Minecraft Bedrock creators'}</div>
  <h1>{privacy?'Privacy & cookies':'About M Centers'}<span>.</span></h1>
  {privacy?<>
   <p>You can browse and download add-ons without an M Centers account. GitHub Pages hosts the files and may log network requests, including your IP address. Read the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub privacy statement</a>.</p>
   <h2>Optional tracking</h2>
   {google.ga4||google.tagManager||google.adsId||google.adsenseSlot?<><p>With your permission, analytics may measure pages viewed, add-on download clicks, trailer interactions and Discord clicks. Advertising may measure conversions or show ads. These services may use cookies, IP addresses and browser or device information. See <a href="https://policies.google.com/technologies/partner-sites">how Google uses data</a>.</p><p>Use Cookie settings in the footer to reject or change your choices. We save your selection locally in this browser for up to 180 days. Changing your settings reloads the page if tags are active. You can clear earlier cookies in your browser.</p></>:<p>Analytics, Google Ads and AdSense are disabled on this build. The site does not set advertising or analytics cookies.</p>}
   <h2>Video and community links</h2>
   <p>Local videos play from this site. Opening a trailer hosted on YouTube, Vimeo or another video host connects to that provider, which may use its own cookies. Following a Discord link opens an external service. Their privacy policies apply. Please avoid sending personal information in support messages.</p>
   <h2>Questions</h2><p><a href={discord}>Contact M Centers on Discord</a> for site or privacy questions.</p>
  </>:<>
   <p>We make free add-ons for Minecraft Bedrock Edition. Our wildlife packs give you more to observe while you explore, from an animal’s first reaction to a snack to the way it falls asleep.</p>
   <h2>Start with a pack</h2><p>Browse <a href={home+'#addons'}>all add-ons</a> or explore <a href={root+'categories/wildlife/'}>wildlife</a>. Each product page lists the minimum Bedrock version, a direct download and its file checksum. The Bedrock mobile edition is sometimes called MCPE. Java Edition uses a different mod format.</p>
   <h2>Updates and support</h2><p>Back up your world before installing an update. If an add-on behaves unexpectedly, tell us your device, Minecraft version, add-on version and what happened. You can find the current version beside the download.</p>
   <Discord/>
  </>}
 </article>
}
const View=product?(views[product.slug]||StandardRelease):category?Collection:isHome?Home:InfoPage;
function App(){
 useEffect(()=>{
   if(location.protocol==='file:'){
     for(const a of document.links){
       const u=new URL(a.href);
       if(u.protocol==='file:'&&u.pathname.endsWith('/')){u.pathname+='index.html';a.href=u.href}
     }
   }
   const id=location.hash.slice(1);
   if(id)document.getElementById(id)?.scrollIntoView({behavior:"instant"});
   function follow(e){if(e.target.closest?.('a')?.href===discord)track('discord_click')}
   document.addEventListener("click",follow);
   return ()=>document.removeEventListener("click",follow);
 },[]);
 return <><a className="skip" href="#content">Skip to content</a><Header/><main id="content"><View/></main><Footer/></>
}
return App;
}
