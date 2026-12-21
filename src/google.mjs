// Nothing contacts Google before an explicit choice. The site works if scripts
// are blocked, cookies are disabled, or no Google products are configured.
const prefKey='mcenters:privacy:v1';
export const off={analytics:false,ads:false};
export function available(g){
  return {analytics:!!(g.ga4||g.tagManager),ads:!!(g.adsId||g.adsenseSlot||g.tagManager)};
}
export function saved(g){
  try{
    const v=JSON.parse(localStorage.getItem(prefKey));
    if(v?.scope===JSON.stringify(g)&&v.until>Date.now()&&typeof v.analytics==='boolean'&&typeof v.ads==='boolean')
      return {analytics:v.analytics,ads:v.ads};
  }catch{}
  return null;
}
function consent(p){
  const ads=p.ads?'granted':'denied';
  return {analytics_storage:p.analytics?'granted':'denied',ad_storage:ads,ad_user_data:ads,ad_personalization:'denied'};
}
function load(src){
  const el=document.createElement('script');
  el.async=true;if(src.startsWith('https://pagead2.'))el.crossOrigin='anonymous';el.src=src;
  document.head.append(el);
}
export function createMeasurement(g) {
  let allow=off, started=false, live=false;
  const allowed=available(g);
  const tag=function(){window.dataLayer.push(arguments)};
  function start(p){
    if(started||(!p.analytics&&!p.ads))return;
    started=true;
    const ga=p.analytics&&g.ga4,ads=p.ads&&g.adsId;
    if(ga||ads||g.tagManager){
      window.dataLayer=window.dataLayer||[];
      window.gtag=tag;
      live=true;
      tag('consent','default',consent(off));
      tag('set','ads_data_redaction',true);
      tag('consent','update',consent(p));
      if(g.tagManager){
        window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
        load('https://www.googletagmanager.com/gtm.js?id='+g.tagManager);
      }else{
        tag('js',new Date());
        if(ga) tag('config',ga,{allow_google_signals:false,allow_ad_personalization_signals:false});
        if(ads) tag('config',ads,{allow_ad_personalization_signals:false});
        load('https://www.googletagmanager.com/gtag/js?id='+(ga||ads));
      }
    }
    if(p.ads&&g.adsenseClient&&g.adsenseSlot){
      const unit=document.querySelector('[data-mc-ad]');
      if(unit){
        unit.hidden=false;
        const ins=document.createElement('ins');
        ins.className='adsbygoogle';ins.style.display='block';
        Object.assign(ins.dataset,{adClient:g.adsenseClient,adSlot:g.adsenseSlot,adFormat:'auto',fullWidthResponsive:'true'});
        unit.append(ins);
        (window.adsbygoogle=window.adsbygoogle||[]).push({});
        load('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+g.adsenseClient);
      }
    }
  }
  function change(p,remember=false){
    const next={analytics:allowed.analytics&&!!p.analytics,ads:allowed.ads&&!!p.ads};
    if(remember)try{localStorage.setItem(prefKey,JSON.stringify({...next,scope:JSON.stringify(g),until:Date.now()+15552000000}))}catch{}
    const changed=allow.analytics!==next.analytics||allow.ads!==next.ads;
    allow=next;
    if(started&&changed){
      if(live)tag('consent','update',consent(next));
      if(!next.analytics&&g.ga4)window['ga-disable-'+g.ga4]=true;
      location.reload();
      return;
    }
    start(next);
  }
  function track(action,fields={}){
    if(!live)return;
    const download=action==='addon_download';
    if(g.tagManager){
      if(allow.analytics||(allow.ads&&download))window.dataLayer.push({...fields,event:action,mc_analytics:allow.analytics,mc_ads:allow.ads});
      return;
    }
    if(allow.analytics&&g.ga4)tag('event',action,{...fields,send_to:g.ga4});
    if(download&&allow.ads&&g.adsId&&g.downloadConversionLabel)
      tag('event','conversion',{send_to:g.adsId+'/'+g.downloadConversionLabel});
  }
  return {change,track};
}
