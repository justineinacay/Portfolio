/* JL Universe — native audio only, no narration and no video embed.
   Preferred source: an authorized MP3 placed at audio/universe-soundtrack.mp3.
   The selected track's cue is 00:25. Until supplied, use the existing original
   procedural ambient score; never mislabel that fallback as the YouTube track. */
(()=>{
 'use strict';
 const engine=()=>window.JL_V11_SOUND;
 const slider=document.getElementById('musicVolume');
 const tip=document.querySelector('.soundtrack-tip');
 if(!slider||!tip)return;
 const media=new Audio();
 media.preload='none';
 media.loop=true;
 media.setAttribute('playsinline','');
 const mp3URL=new URL('./audio/universe-soundtrack.mp3',location.href);
 const cue=25;
 let available=false,started=false,wanted=true,explicitMute=false,checked=false,pending=false,playEpoch=0;
 let mode='checking';
 function report(text){tip.textContent=text;}
 function volume(){media.volume=Math.max(0,Math.min(1,Number(slider.value)/100));}
 function fallback(reason){
  mode='original';
  available=false;
  engine()?.setExternalMusic?.(false);
  report(reason||'Original ambient music is active. The selected MP3 has not been installed.');
 }
 function pause(){
  ++playEpoch;media.pause();
 }
 function play(){
  if(!available||!wanted||explicitMute)return;
  const epoch=++playEpoch;
  volume();
  engine()?.setExternalMusic?.(true);
  media.play().then(()=>{
   if(epoch!==playEpoch)return;
   if(!wanted||explicitMute){media.pause();return}
   mode='mp3';report('Cinematic soundtrack · MP3');
   engine()?.setEnabled?.(true);
  }).catch(error=>{
   if(epoch!==playEpoch)return;
   if(error.name==='NotAllowedError'){
    mode='ready';report('Tap the sound button to start the soundtrack.');
   }else fallback('MP3 unavailable. Using the original ambient soundtrack.');
  });
 }
 media.addEventListener('loadedmetadata',()=>{
  if(!started){
   started=true;
   if(Number.isFinite(media.duration)&&media.duration>cue+1)media.currentTime=cue;
  }
 });
 media.addEventListener('ended',()=>{if(wanted&&!explicitMute)play()});
 media.addEventListener('error',()=>{if(available)fallback('MP3 unavailable. Using the original ambient soundtrack.')});
 slider.addEventListener('input',volume);
 document.addEventListener('jl:sound-enabled',e=>{
  wanted=!!e.detail?.enabled;explicitMute=!wanted;
  if(!wanted){pause();return}
  if(available)play();
 });
 // Trusted first interaction supplies the browser audio permission if necessary.
 // Explicit mute always wins; no automatic restart after a user mutes.
 function firstInteraction(e){
  if(!e.isTrusted||explicitMute||e.target?.closest?.('#soundToggle,#v11PortraitSound'))return;
  if(!wanted)return;
  if(!engine()?.isRunning?.())engine()?.setEnabled?.(true);
  if(available&&media.paused)play();
 }
 document.addEventListener('pointerup',firstInteraction,true);
 document.addEventListener('keydown',firstInteraction,true);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause();
  else if(wanted&&!explicitMute&&available&&engine()?.isEnabled?.())play();
 });
 window.addEventListener('pagehide',pause);
 window.JL_V11_BACKGROUND_MUSIC={
  state:()=>({mode,available,playing:available&&!media.paused,source:available?mp3URL.href:'original-generated-score',cue}),
  start:()=>{explicitMute=false;wanted=true;engine()?.setEnabled?.(true);if(available)play()}
 };
 // Avoid a permanent broken media request: test the public asset once.
 async function initialize(){
  if(checked||pending)return;
  pending=true;
  try{
   const response=await fetch(mp3URL,{method:'HEAD',cache:'no-store'});
   const type=response.headers.get('content-type')||'';
   if(!response.ok||!(/audio\//i.test(type)||/application\/octet-stream/i.test(type))){fallback();return}
   available=true;mode='ready';
   engine()?.setExternalMusic?.(true);
   media.src=mp3URL.href;
   media.preload='auto';
   if(wanted&&!explicitMute)play();
  }catch(_){fallback()}
  finally{checked=true;pending=false}
 }
 // Try audible playback at entry. AudioContext and media policies may require a gesture.
 if(!engine()?.isEnabled?.())engine()?.setEnabled?.(true);
 initialize();
})();
