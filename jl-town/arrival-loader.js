/* Automatic evening-to-morning loading sequence; always returns to the home screen. */
(()=>{
const root=document.querySelector('#arrivalLoader'),copy=root.querySelector('.arrival-copy'),status=root.querySelector('.arrival-status'),bar=root.querySelector('[role=progressbar]'),percent=root.querySelector('[data-arrival-percent]'),motion=root.querySelector('[data-arrival=motion]'),sound=root.querySelector('[data-arrival=sound]');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');let open=false,leaving=false,muted=[],returnFocus=null,done=0,total=0,failures=0,ready=false,paused=false,closingTimer;
const dawnDuration=5200;let dawnElapsed=0,dawnDone=reduce.matches,dawnLast=0,dawnPhase='';
function paintDawn(p){root.style.setProperty('--arrival-dawn',String(p));root.style.setProperty('--arrival-stars',String(Math.max(0,1-p*2.5)));root.style.setProperty('--arrival-dawn-glow',String(Math.sin(p*Math.PI)*.24));const phase=p<.28?'Evening departure':p<.78?'First light · On the way':'Morning in JL Town';root.dataset.daylight=p<.28?'evening':p<.78?'dawn':'morning';if(phase!==dawnPhase){dawnPhase=phase;root.querySelector('[data-arrival-time]').textContent=phase}}
function canAutoEnter(){return ready&&open&&!leaving&&dawnDone}
function dawnFrame(t){const dt=Math.min(t-dawnLast,100)||0;dawnLast=t;if(open&&!leaving&&!paused&&!document.hidden&&!dawnDone){dawnElapsed+=dt;paintDawn(Math.min(1,dawnElapsed/dawnDuration));if(dawnElapsed>=dawnDuration){dawnDone=true;update();if(canAutoEnter())dismiss()}}requestAnimationFrame(dawnFrame)}requestAnimationFrame(dawnFrame);
function measure(){root.style.setProperty('--arrival-copy-height',copy.getBoundingClientRect().height+'px')}new ResizeObserver(measure).observe(copy);
function mute(){muted=[];for(const el of document.body.children){if(el===root||['SCRIPT','STYLE'].includes(el.tagName)||el.inert)continue;el.inert=true;el.dataset.arrivalMuted='true';muted.push(el)}}
function restore(){for(const el of muted){el.inert=false;delete el.dataset.arrivalMuted}muted=[]}
function finish(){if(!open)return;clearTimeout(closingTimer);document.documentElement.classList.remove('arrival-loading');root.classList.remove('is-leaving');open=false;leaving=false;root.dataset.state='closed';restore();showScene('title',{announce:false});try{const url=new URL(location.href);url.searchParams.delete('arrival');history.replaceState(history.state,'',url)}catch{}document.querySelector('.title-scene [data-action=intro],.title-scene [data-action]')?.focus({preventScroll:true})}
function dismiss(){if(!open||leaving)return;dawnDone=true;dawnElapsed=dawnDuration;paintDawn(1);leaving=true;root.dataset.state='leaving';root.classList.add('is-leaving');if(reduce.matches){finish();return}closingTimer=setTimeout(finish,500)}root.addEventListener('transitionend',e=>{if(e.target===root&&e.propertyName==='opacity'&&leaving)finish()});
function syncSound(){const s=window.JLMusic.state();sound.textContent=s.playing?'Sound on':s.blocked?'Enable sound':'Sound off';sound.setAttribute('aria-pressed',String(s.playing));sound.setAttribute('aria-label',s.playing?'Pause background music':s.blocked?'Enable background music; your browser requires an interaction':'Play background music')}
function update(){const p=total?Math.round(done/total*100):0;root.style.setProperty('--arrival-progress',String(p/100));bar.setAttribute('aria-valuenow',String(p));percent.textContent=p+'%';root.setAttribute('aria-busy',String(!ready));const text=ready?(failures?'Finishing your arrival. Some artwork is unavailable.':dawnDone?'Opening your portfolio home screen…':'Riding into the morning. Your portfolio is ready.'):'Preparing your portfolio and meeting your companions…';if(status.textContent!==text)status.textContent=text;root.querySelector('[data-arrival-label]').textContent=ready?'HOME SCREEN OPENS AUTOMATICALLY':'PREPARING YOUR ADVENTURE'}
function start(){if(open)restore();else returnFocus=document.activeElement;for(const d of document.querySelectorAll('dialog[open]')){const b=d.querySelector('.dialog-close,.room-content-close,.portfolio-reader-close,#missionClose');if(b)b.click();else d.close()}showScene('title',{announce:false});paused=false;root.classList.remove('is-paused');motion.textContent='Pause motion';motion.setAttribute('aria-pressed','false');dawnElapsed=reduce.matches?dawnDuration:0;dawnDone=reduce.matches;dawnLast=performance.now();paintDawn(dawnDone?1:0);open=true;leaving=false;root.classList.remove('is-leaving');root.dataset.state=ready?'ready':'loading';document.documentElement.classList.add('arrival-loading');mute();motion.hidden=reduce.matches;update();measure();sound.focus({preventScroll:true});syncSound();window.JLMusic.start();if(canAutoEnter())requestAnimationFrame(dismiss)}
function imageReady(url,priority="auto"){return new Promise(resolve=>{const img=new Image();img.fetchPriority=priority;let settled=false;const finish=ok=>{if(settled)return;settled=true;clearTimeout(timer);img.onload=img.onerror=null;resolve(ok)};const timer=setTimeout(()=>finish(false),7000);img.onload=()=>img.decode?img.decode().catch(()=>{}).then(()=>finish(true)):finish(true);img.onerror=()=>finish(false);img.src=url;if(img.complete&&img.naturalWidth){if(img.decode)img.decode().catch(()=>{}).then(()=>finish(true));else finish(true)}})}
const sources=[...new Set([...document.querySelectorAll('.building-node>img,.resident img,.prop-art,#hubAvatar,.fountain-gif,#arrivalLoader img')].map(img=>img.getAttribute('src')).filter(Boolean).concat(JLCharacters.sources,[
 'assets/backgrounds/valley-journey.webp',
 'assets/backgrounds/town-plaza-clean.webp',
 'assets/backgrounds/academy-building.webp',
 'assets/backgrounds/academy-plaza.webp'
]))];total=sources.length+1;
start();function settled(ok){done++;if(!ok)failures++;if(done===total){ready=true;root.dataset.state='ready'}update();if(canAutoEnter())requestAnimationFrame(dismiss)}for(const url of sources)imageReady(url).then(settled);Promise.race([document.fonts?.ready||Promise.resolve(),new Promise(resolve=>setTimeout(resolve,3000))]).then(()=>settled(true),()=>settled(false));clearTimeout(window.__jlArrivalFallback);
// Warm the next scenes once the title, town and picker are ready.
const laterScenery = [
  'assets/backgrounds/garden-gate.webp', 'assets/backgrounds/lakeside-park.webp',
  'assets/interiors/about.webp', 'assets/interiors/experience.webp',
  'assets/interiors/skills.webp', 'assets/interiors/projects.webp',
  'assets/interiors/results.webp', 'assets/interiors/tools.webp', 'assets/interiors/contact.webp'
];
function warmLaterScenery(event) {
  if (event.detail !== 'title' || open) return;
  window.removeEventListener('jl-scene',warmLaterScenery);
  for (const url of laterScenery) imageReady(url,'low');
}
window.addEventListener('jl-scene',warmLaterScenery);
root.addEventListener('click',e=>{const b=e.target.closest('[data-arrival]');if(!b)return;if(b.dataset.arrival==='sound')window.JLMusic.toggle();else if(b.dataset.arrival==='motion'){paused=!paused;root.classList.toggle('is-paused',paused);motion.textContent=paused?'Resume motion':'Pause motion';motion.setAttribute('aria-pressed',String(paused))}});
window.addEventListener('jl-music-state',syncSound);window.addEventListener('keydown',e=>{if(!open)return;if(e.key==='Escape'){e.preventDefault();dismiss()}if(e.key==='Tab'){const list=[...root.querySelectorAll('button')].filter(b=>!b.hidden);if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===list.at(-1)){e.preventDefault();list[0].focus()}}e.stopImmediatePropagation()},true);
document.addEventListener('visibilitychange',()=>root.classList.toggle('is-page-hidden',document.hidden));reduce.addEventListener('change',()=>{motion.hidden=reduce.matches;if(reduce.matches){dawnDone=true;dawnElapsed=dawnDuration;paintDawn(1);if(leaving)finish();else if(canAutoEnter())dismiss()}});
const replay=document.createElement('button');replay.className='arrival-replay';replay.type='button';replay.dataset.arrivalReplay='true';replay.textContent='Replay arrival';document.querySelector('.title-scene').append(replay);document.addEventListener('click',e=>{if(e.target.closest('[data-arrival-replay]'))start()});
new MutationObserver(()=>{const host=document.querySelector('.navigation-dialog details .journey-utilities');if(host&&!host.querySelector('[data-arrival-replay]')){const b=document.createElement('button');b.dataset.arrivalReplay='true';b.textContent='Replay the arrival animation';host.append(b)}}).observe(document.body,{childList:true,subtree:true});
window.JLArrival={replay:start,state:()=>({open,ready,completed:done,total,failures,paused,manual:false,automatic:true,dawn:Math.min(1,dawnElapsed/dawnDuration),dawnDone})};
})();
