/* JL Universe V16 — host adapter for the unmodified Collectives Atmosphere SDK. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
function init(){
 const shell=$('shell'),panel=$('atmosPanel'),main=$('mainContent'),trigger=$('atmosButton'),scrim=$('jlAtmosScrim');
 if(!shell||!panel||!trigger||!main||!scrim)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const presets={
  cinematic:{glow:85,density:85,depth:true,twinkle:true,core:true,meteor:true,performance:false,sdk:'high'},
  balanced:{glow:65,density:65,depth:true,twinkle:true,core:true,meteor:false,performance:false,sdk:'adaptive'},
  eco:{glow:40,density:35,depth:false,twinkle:false,core:false,meteor:false,performance:true,sdk:'eco'}
 };
 const ids={glow:'glowSlider',density:'densitySlider',depth:'depthToggle',twinkle:'twinkleToggle',core:'v11GalacticCoreToggle',meteor:'v11MeteorToggle',performance:'v11PerformanceToggle'};
 const read=key=>{let el=$(ids[key]);return el.type==='checkbox'?el.checked:Number(el.value)};
 let syncing=false,mode='adaptive',idleTimer,open=false;
 const sdk=window.Atmosphere;
 function refreshPreset(){
  for(const b of panel.querySelectorAll('[data-jl-preset]')){
   let p=presets[b.dataset.jlPreset];b.setAttribute('aria-pressed',String(Object.keys(ids).every(k=>read(k)===p[k])));
  }
 }
 function update(key,value){
  const e=$(ids[key]);if(read(key)===value)return;
  if(e.type==='checkbox')e.checked=value;else e.value=value;
  e.dispatchEvent(new Event(e.type==='checkbox'?'change':'input',{bubbles:true}));
 }
 function applyRenderer(){
  const d=window.JL_V11_DIAGNOSTICS||window.JL_V9_DIAGNOSTICS;
  d?.setAppearance?.({glow:read('glow')/100,density:read('density')/100,blur:read('depth'),twinkle:read('twinkle')&&!reduced.matches,core:read('core'),shootingStars:read('meteor')&&!reduced.matches,performance:read('performance')});
  $('glowValue').textContent=read('glow')+'%';$('densityValue').textContent=read('density')+'%';
  refreshPreset();
 }
 function syncSDK(detail){
  const p=detail?.preferences;if(!p)return;syncing=true;
  try{
   mode=p.performance||'adaptive';
   update('glow',Math.min(100,Math.max(0,Math.round(p.intensity/5)*5)));
   update('twinkle',p.motion>0);
   update('performance',p.performance==='eco');
   applyRenderer();
  }finally{syncing=false}
 }
 function setSDK(patch){if(!sdk||syncing)return;try{sdk.set(patch)}catch(e){console.warn('Atmosphere preference update unavailable',e)}}
 if(sdk){
   try{
    // Headless SDK prevents a second floating launcher/background/audio engine.
    sdk.init({product:'jl-universe',division:'orbit',ui:false,
     features:{backgrounds:false,physics:false,surfaces:false,audio:false},
     defaults:{appearance:'dark',transition:'instant',intensity:read('glow'),motion:read('twinkle')?65:0,performance:read('performance')?'eco':'adaptive',sound:false,ambient:false,haptics:false},
     onChange:syncSDK});
    if(sdk.getPreferences().appearance!=='dark')sdk.set({appearance:'dark',transition:'instant'});
   }catch(e){console.warn('Atmosphere SDK unavailable; native controls retained',e)}
 }
 for(const [k,id] of Object.entries(ids)){
   const el=$(id);el.addEventListener('input',refreshPreset);
   el.addEventListener('change',()=>{
     if(syncing)return;
     if(k==='glow')setSDK({intensity:read(k)});
     if(k==='twinkle')setSDK({motion:read(k)?65:0});
     if(k==='performance')setSDK({performance:read(k)?'eco':'adaptive'});
     applyRenderer();
   });
 }
 panel.querySelectorAll('[data-jl-preset]').forEach(b=>b.addEventListener('click',()=>{
   const p=presets[b.dataset.jlPreset];if(!p)return;syncing=true;
   try{for(const k of Object.keys(ids))update(k,p[k]);mode=p.sdk;applyRenderer()}finally{syncing=false}
   setSDK({intensity:p.glow,motion:p.twinkle?65:0,performance:p.sdk});
 }));
 // Existing render controls store custom toggles. Audio remains in the original mixer.
 // Persist soundtrack and narration levels independently without mutating audio assets.
 const volumeKey='jl-universe.immersion.audio';
 try{const prefs=JSON.parse(localStorage.getItem(volumeKey)||'null');if(prefs)for(const id of ['musicVolume','voiceLevel']){const e=$(id);if(Number.isFinite(prefs[id])){e.value=Math.max(0,Math.min(100,prefs[id]));e.dispatchEvent(new Event('input',{bubbles:true}))}}}catch{}
 for(const id of ['musicVolume','voiceLevel'])$(id).addEventListener('change',()=>{try{localStorage.setItem(volumeKey,JSON.stringify({musicVolume:Number($('musicVolume').value),voiceLevel:Number($('voiceLevel').value)}))}catch{}});
 // The settings sheet owns its own stack, scroll region, focus trap and dismiss layer.
 function sheetState(){
  const now=!panel.hidden;if(open===now)return;open=now;
  main.classList.toggle('jl-atmos-open',open);scrim.hidden=!open;
  trigger.setAttribute('aria-expanded',String(open));
  wake();
  if(open){panel.scrollTop=0;$('closeAtmos').focus({preventScroll:true})}
  else trigger.focus({preventScroll:true});
 }
 new MutationObserver(sheetState).observe(panel,{attributes:true,attributeFilter:['hidden']});
 scrim.addEventListener('click',()=>{$('closeAtmos').click()});
 panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.stopPropagation();e.preventDefault();$('closeAtmos').click();return}
  if(e.key!=='Tab')return;
  const f=[...panel.querySelectorAll('button,input,summary')].filter(el=>!el.disabled&&el.getClientRects().length);
  if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1)?.focus()}
  else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0]?.focus()}
 });
 const panels=['atmosPanel','chatPanel','storyPanel','projectInquiry','v11ObservatoryPanel','v11PassportPanel','v11ConstellationMenu','v14Atlas'];
 const busy=()=>document.hidden||reduced.matches||document.body.classList.contains('story-film')||document.body.classList.contains('portrait-playing')||shell.dataset.chatLaunch==='true'||panels.some(id=>{const e=$(id);return e&&((e.tagName==='DIALOG'&&e.open)||(e.tagName!=='DIALOG'&&!e.hidden))})||document.querySelector('#cinemaGate[open]')||document.activeElement?.matches('input,textarea,select,[contenteditable=true],button:focus-visible,a:focus-visible');
 function wake(){shell.classList.remove('jl-idle');clearTimeout(idleTimer);idleTimer=setTimeout(()=>{if(!busy())shell.classList.add('jl-idle')},7500)}
 for(const type of ['pointermove','pointerdown','touchstart','keydown','focusin','wheel'])document.addEventListener(type,wake,{passive:true});
 document.addEventListener('visibilitychange',wake);
 for(const type of ['jl:story-started','jl:story-stopped','jl:story-completed','jl:portrait-started','jl:portrait-finished','jl:universe-context'])document.addEventListener(type,wake);
 reduced.addEventListener?.('change',()=>{applyRenderer();wake()});
 // The native module can initialize after this script. Apply the same settings once it is ready.
 let tries=0;const ready=setInterval(()=>{if(window.JL_V9_READY||++tries>100){clearInterval(ready);applyRenderer()}},100);
 refreshPreset();wake();
 window.JLImmersion={preset:()=>panel.querySelector('[data-jl-preset][aria-pressed=true]')?.dataset.jlPreset||'custom',sdkVersion:sdk?.version||null,settings:()=>Object.fromEntries(Object.keys(ids).map(k=>[k,read(k)])),mode:()=>mode};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
