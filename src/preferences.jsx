import React,{useState,useEffect,useRef} from 'react';
import {available,off,saved} from './google.mjs';

export function Preferences({google,measure,root}){
 const enabled=available(google);
 const [current,setCurrent]=useState(off),[show,setShow]=useState(false);
 const dialog=useRef(null);
 useEffect(()=>{
   if(!enabled.analytics&&!enabled.ads)return;
   const prior=saved(google);
   if(prior){setCurrent(prior);measure.change(prior)}
   else setShow(true);
   function sync(e){if(!e.key||e.key==='mcenters:privacy:v1'){const p=saved(google)||off;setCurrent(p);measure.change(p)}}
   window.addEventListener('storage',sync);
   return ()=>window.removeEventListener('storage',sync);
 },[]);
 if(!enabled.analytics&&!enabled.ads)return null;
 function commit(p){setCurrent(p);setShow(false);dialog.current.close();measure.change(p,true)}
 function manage(){setCurrent(saved(google)||off);dialog.current.showModal()}
 return <>
  <button className="privacy-control" onClick={manage}>Cookie settings</button>
  {show&&<aside className="choices" aria-label="Cookie choices"><div>
   <strong>Choose what to allow</strong>
   <p>{enabled.analytics?'Optional analytics measure visits and download clicks. ':''}{enabled.ads?'Optional advertising can show ads and measure campaigns. ':''}You can download without accepting. <a href={root+'privacy/'}>Privacy</a></p></div>
   <div className="consent-actions"><button onClick={()=>commit(off)}>Reject all</button><button onClick={manage}>Customize</button><button onClick={()=>commit(enabled)}>Accept all</button></div>
  </aside>}
  <dialog ref={dialog} className="privacy-panel" aria-labelledby="settings-heading">
    <h2 id="settings-heading">Cookie settings</h2>
    <p>We remember your choice on this browser for up to 180 days. You can change it in the footer.</p>
    {enabled.analytics&&<label><input type="checkbox" checked={current.analytics} onChange={e=>setCurrent({...current,analytics:e.target.checked})}/> Analytics and interaction data</label>}
    {enabled.ads&&<label><input type="checkbox" checked={current.ads} onChange={e=>setCurrent({...current,ads:e.target.checked})}/> Advertising and conversion measurement</label>}
    <div className="consent-actions"><button onClick={()=>commit(off)}>Reject all</button><button onClick={()=>dialog.current.close()}>Cancel</button><button onClick={()=>commit(current)}>Save choices</button></div>
  </dialog>
 </>
}
