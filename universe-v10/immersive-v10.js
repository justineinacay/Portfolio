/* V10: Optical tracking and real, non-fabricated traveler session reporting. */
(()=>{
 'use strict';
 const root=document.getElementById('shell');if(!root)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let x=innerWidth*.5,y=innerHeight*.45,tx=x,ty=y,frame=0,visible=!document.hidden;
 const surfaces='.story-panel,.chat-panel,.chat-form,.atmos-panel,.nav-pill,.brand-card';
 function move(event){
  tx=event.clientX;ty=event.clientY;
  const surface=event.target.closest?.(surfaces);
  if(!surface)return;
  const r=surface.getBoundingClientRect();
  surface.style.setProperty('--light-x',((tx-r.left)/Math.max(r.width,1)*100).toFixed(1)+'%');
  surface.style.setProperty('--light-y',((ty-r.top)/Math.max(r.height,1)*100).toFixed(1)+'%');
 }
 function tick(){
  if(!visible||reduced.matches){frame=0;return}
  x+=(tx-x)*.067;y+=(ty-y)*.067;
  root.style.setProperty('--pointer-x',(x/Math.max(innerWidth,1)*100).toFixed(2)+'%');
  root.style.setProperty('--pointer-y',(y/Math.max(innerHeight,1)*100).toFixed(2)+'%');
  frame=requestAnimationFrame(tick);
 }
 root.addEventListener('pointermove',move,{passive:true});
 document.addEventListener('visibilitychange',()=>{
  visible=!document.hidden;if(visible&&!frame&&!reduced.matches)frame=requestAnimationFrame(tick);
 });
 reduced.addEventListener?.('change',()=>{if(reduced.matches){cancelAnimationFrame(frame);frame=0}else if(!frame&&visible)frame=requestAnimationFrame(tick)});
 if(!reduced.matches)frame=requestAnimationFrame(tick);
 const count=document.getElementById('travelerCount'),status=document.getElementById('travelerStatus');
 if(!count||!status)return;
 status.dataset.ready='false';
 status.title='No live count yet. Journeys use privacy-conscious browser sessions, not exact numbers of people.';
 const fmt=new Intl.NumberFormat('en-PH');
 function applyStats(obj){
  const sessions=Number(obj?.unique_sessions);
  if(!Number.isFinite(sessions)||sessions<0)return;
  count.textContent=fmt.format(sessions);
  status.dataset.ready='true';
  status.title=fmt.format(sessions)+' recorded browser journeys across the portfolio. This is not the number of distinct people.';
 }
 document.addEventListener('portfolio-count-ready',e=>applyStats(e.detail));
 if(window.PORTFOLIO_PUBLIC_COUNT)applyStats(window.PORTFOLIO_PUBLIC_COUNT);
 // Reuse the existing public first-party analytics endpoint; never fabricate a number.
 const endpoint=String(window.JUSTINE_ANALYTICS_CONFIG?.endpoint||'').trim().replace(/\/$/,'');
 if(/^https:\/\/[a-z0-9.-]+\/functions\/v1\/portfolio-analytics$/i.test(endpoint) && location.protocol==='https:'){
  fetch(endpoint+'?mode=count',{cache:'no-store',mode:'cors'})
   .then(r=>{if(!r.ok)throw Error('counter unavailable');return r.json()})
   .then(applyStats).catch(()=>{status.title='Analytics service unavailable. Traveler count is not displayed.'});
 }
})();
