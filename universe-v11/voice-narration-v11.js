/* JL Universe V11.13 — authentic enhanced narration prioritized on the published portfolio.
   Playback uses recordings made by Justine, never synthetic imitation.
   All clips are opt-in. The public voicepack contains owner-approved enhanced audio.
   Local recording studio uses IndexedDB; it does not transmit microphone
   data or silently publish a person's voice. */
(()=>{
 'use strict';
 const PACK_URL='./narration/justine-voice.json?v=3';
 const studioPreview=new URLSearchParams(location.search).has('voice-studio');
 const DB_NAME='jl-universe-justine-voice-v1',STORE='voice-clips';
 const allowed=new Set(['intro',...(window.JL_V11_STORY?.beats||[]).map(x=>x.id)]);
 let clips=new Map(),urlCache=new Map(),enabled=false,current=null,currentId=null,ready=false;
 let voicePlayer=null,lastPosition=0,manuallyPaused=false;
 const valid=entry=>entry&&typeof entry.mime==='string'&&/^audio\//i.test(entry.mime)&&
  Number.isFinite(Number(entry.duration))&&Number(entry.duration)>=.25&&Number(entry.duration)<60;
 function openDB(){
  if(!('indexedDB' in window))return Promise.resolve(null);
  return new Promise(resolve=>{
   const request=indexedDB.open(DB_NAME,1);
   request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'id'})};
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>resolve(null);request.onblocked=()=>resolve(null);
  });
 }
 async function readLocal(){
  const db=await openDB();if(!db)return[];
  return new Promise(resolve=>{
   const tx=db.transaction(STORE,'readonly'),req=tx.objectStore(STORE).getAll();
   req.onsuccess=()=>{db.close();resolve(req.result||[])};
   req.onerror=()=>{db.close();resolve([])};
  });
 }
 function releaseUrls(){for(const url of urlCache.values())URL.revokeObjectURL(url);urlCache.clear()}
 function choosePack(pack){
  if(pack?.format!=='jl-voicepack-v1'||!pack.segments||typeof pack.segments!=='object')return;
  for(const [id,item]of Object.entries(pack.segments)){
   if(!allowed.has(id)||!valid(item)||typeof item.data!=='string'||item.data.length>24000000)continue;
   clips.set(id,{mime:item.mime,duration:Number(item.duration),data:item.data});
  }
 }
 async function refresh(){
  releaseUrls();
  const published=await fetch(PACK_URL,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
  clips.clear();choosePack(published);
  // Public listeners should hear the published enhanced recordings even
  // if this browser still stores noisy originals from the recording studio.
  for(const item of await readLocal())if(allowed.has(item.id)&&valid(item)&&item.blob instanceof Blob)
   if(studioPreview||!clips.has(item.id))
    clips.set(item.id,{mime:item.mime,duration:Number(item.duration),blob:item.blob});
  ready=true;
  document.dispatchEvent(new CustomEvent('jl:voice-ready',{detail:{clips:clips.size,source:clips.size?'published-or-local':'no-recording'}}));
  // Loading a voicepack may outlast the 3D scene's opening. Rejoin the
  // actual current chapter instead of silently omitting the whole film.
  if(enabled&&!currentId&&!document.hidden&&!document.body.classList.contains('story-paused')){
   const p=window.JL_V11_PORTRAIT?.state?.();
   if(p?.playing&&p.elapsed>=2850&&p.elapsed<6000)play('intro');
   else if(document.body.classList.contains('story-film')){
    const id=document.body.dataset.storyBeat;
    if(id&&clips.has(id))play(id);
   }
  }
  return clips.size;
 }
 function blobFor(item){
  if(item.blob)return item.blob;
  try{
   const bytes=atob(item.data);
   const array=new Uint8Array(bytes.length);
   for(let i=0;i<bytes.length;i++)array[i]=bytes.charCodeAt(i);
   return new Blob([array],{type:item.mime});
  }catch{return null}
 }
 function stop(){
  if(voicePlayer){
   voicePlayer.pause();voicePlayer.removeAttribute('src');voicePlayer.load();
  }
  current=null;currentId=null;manuallyPaused=false;
  window.JL_V11_SOUND?.setNarrationActive?.(false);
 }
 function play(id){
  if(!enabled||!ready||!clips.has(id)||document.hidden)return false;
  if(currentId===id&&voicePlayer&&!voicePlayer.ended)return true;
  stop();
  const item=clips.get(id);
  if(!voicePlayer)voicePlayer=new Audio();
  let url=urlCache.get(id);
  if(!url){
   const blob=blobFor(item);if(!blob)return false;
   url=URL.createObjectURL(blob);urlCache.set(id,url);
  }
  voicePlayer.src=url;voicePlayer.volume=.96;voicePlayer.preload='auto';
  current=id;currentId=id;lastPosition=0;
  voicePlayer.onended=()=>{
   if(currentId!==id)return;
   current=null;currentId=null;
   window.JL_V11_SOUND?.setNarrationActive?.(false);
  };
  voicePlayer.onerror=()=>{current=null;currentId=null;window.JL_V11_SOUND?.setNarrationActive?.(false)};
  window.JL_V11_SOUND?.setNarrationActive?.(true);
  const promise=voicePlayer.play();
  if(promise?.catch)promise.catch(()=>{
   current=null;currentId=null;window.JL_V11_SOUND?.setNarrationActive?.(false);
   document.dispatchEvent(new CustomEvent('jl:voice-playback-blocked',{detail:{id}}));
  });
  document.dispatchEvent(new CustomEvent('jl:voice-speaking',{detail:{id}}));
  return true;
 }
 /* Pause and resume the authentic voice in lockstep with the film. */
 function pause(){
  manuallyPaused=true;
  if(voicePlayer&&currentId&&!voicePlayer.paused){
   lastPosition=voicePlayer.currentTime||0;
   voicePlayer.pause();
   window.JL_V11_SOUND?.setNarrationActive?.(false);
  }
 }
 function resume(){
  manuallyPaused=false;
  if(!enabled||document.hidden||!voicePlayer||!currentId||voicePlayer.ended)return;
  const promise=voicePlayer.play();
  if(promise?.then)promise.then(()=>window.JL_V11_SOUND?.setNarrationActive?.(true))
   .catch(()=>window.JL_V11_SOUND?.setNarrationActive?.(false));
 }
 function setEnabled(value){
  enabled=!!value;
  if(!enabled)stop();
  else if(ready&&clips.has('intro')&&window.JL_V11_PORTRAIT?.state?.().playing){
   const elapsed=window.JL_V11_PORTRAIT.state().elapsed;
   // A click during the assembled portrait may start the opening line.
   if(elapsed>2800&&elapsed<5900)play('intro');
  }
  return enabled;
 }
 function onPortraitPhase(phase){
  if(phase==='formed')play('intro');
  if(phase==='assembling')stop();
 }
 function onChapter(beat){if(beat?.id)play(beat.id)}
 function durationFor(id,fallback=0){
  const d=Number(clips.get(id)?.duration||0);
  if(!d)return fallback;
  return Math.max(fallback,Math.ceil((d+1.0)*1000));
 }
 document.addEventListener('visibilitychange',()=>{
  if(!voicePlayer||!current)return;
  if(document.hidden){lastPosition=voicePlayer.currentTime||0;voicePlayer.pause()}
  else if(enabled&&!manuallyPaused&&!document.body.classList.contains('project-inquiry-open')&&!voicePlayer.ended){
   voicePlayer.currentTime=lastPosition;
   resume();
  }
 });
 document.addEventListener('jl:portrait-started',stop);
 document.addEventListener('jl:portrait-skipped',stop);
 document.addEventListener('jl:story-stopped',stop);
 window.JL_V11_VOICE={
  ready:refresh(),refresh,play,stop,pause,resume,setEnabled,onPortraitPhase,onChapter,durationFor,
  introDuration:()=>Number(clips.get('intro')?.duration||0),
  available:()=>ready&&clips.size>0,has:id=>clips.has(id),
  state:()=>({loaded:ready,clips:[...clips.keys()],enabled,playing:currentId})
 };
})();
