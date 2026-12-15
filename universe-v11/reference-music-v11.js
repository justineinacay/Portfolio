/* JL Universe — the selected YouTube soundtrack, from 0:25.
   Use the official, visible player. Never extract audio or hide active playback. */
(()=>{
 'use strict';
 if(new URLSearchParams(location.search).has('voice-studio'))return;
 const panel=document.getElementById('atmosPanel');
 const target=document.getElementById('musicVolume')?.nextElementSibling;
 if(!panel||!target)return;
 const videoId='ztVV54sPOns',startSeconds=25;
 const watch='https://www.youtube.com/watch?v='+videoId+'&t=25s';
 const section=document.createElement('section');
 section.className='v11-reference-music';
 section.setAttribute('aria-label','Universe soundtrack');
 section.innerHTML='<div class="v11-reference-heading"><strong>Universe soundtrack</strong><span>YouTube</span></div>'+
 '<p>The selected cinematic soundtrack starts at the opening of the portfolio, from the 25-second cue.</p>'+
 '<button type="button" class="v11-reference-open" id="v11ReferenceOpen" aria-expanded="false" aria-controls="v11ReferenceDock">Open soundtrack player</button>'+
 '<div class="v11-reference-actions"><button type="button" id="v11ReferenceCloseFromPanel" hidden>Close music player</button>'+
 '<a href="'+watch+'" target="_blank" rel="noopener noreferrer">Open on YouTube</a></div>'+
 '<small>If the browser blocks sound on entry, press Play. Narration and star chimes use the separate cinematic sound engine.</small>';
 target.insertAdjacentElement('afterend',section);
 const dock=document.createElement('aside');
 dock.className='v11-reference-dock';
 dock.id='v11ReferenceDock';
 dock.hidden=true;
 dock.setAttribute('aria-label','YouTube soundtrack player');
 dock.innerHTML='<div class="v11-reference-dock-top"><span>UNIVERSE SOUNDTRACK</span>'+
 '<button type="button" id="v11ReferenceClose" aria-label="Close and stop soundtrack">Close ×</button></div>'+
 '<div class="v11-reference-frame" id="v11ReferenceFrame"></div>'+
 '<div class="v11-reference-dock-bottom"><button type="button" id="v11ReferencePlay" hidden>Play soundtrack</button><span id="v11ReferenceStatus" role="status">Connecting music…</span>'+
 '<a href="'+watch+'" target="_blank" rel="noopener noreferrer">YouTube</a></div>';
 document.body.appendChild(dock);
 const frame=document.getElementById('v11ReferenceFrame'),opener=document.getElementById('v11ReferenceOpen');
 const closer=document.getElementById('v11ReferenceClose'),closerPanel=document.getElementById('v11ReferenceCloseFromPanel');
 const playButton=document.getElementById('v11ReferencePlay'),status=document.getElementById('v11ReferenceStatus');
 const slider=document.getElementById('musicVolume');
 let player=null,iframe=null,ready=false,wanted=true,playing=false,muted=false,speaking=false,apiLoading=false,firstGesture=true,loadEpoch=0;
 function setStatus(message,offerPlay=false){status.textContent=message;playButton.hidden=!offerPlay}
 function setVolume(){
  const volume=Number(slider?.value||40);
  if(ready&&player)try{player.setVolume(Math.round(volume*(speaking?.30:1)))}catch(_){}
 }
 function preferReference(active=true){window.JL_V11_SOUND?.setExternalMusic?.(active)}
 function requestPlay(){
  if(!wanted||muted||dock.hidden)return;
  preferReference(true);
  if(!ready||!player){setStatus('Use Play in YouTube');return}
  try{setVolume();player.playVideo()}catch(_){setStatus('Tap to play',true)}
 }
 function onState(event){
  if(event.target!==player)return;
  const wasPlaying=playing;
  playing=event.data===1;
  if(playing){
   if(muted||!wanted){event.target.pauseVideo();return}
   preferReference(true);setStatus('Now playing');
   // When audible autoplay is allowed, prepare the authentic voice and chimes as well.
   if(!window.JL_V11_SOUND?.isEnabled?.())window.JL_V11_SOUND?.setEnabled?.(true);
  }else if(event.data===2){
   if(wasPlaying&&!muted)wanted=false;
   setStatus('Music paused',true);
  }else if(event.data===0){
   wanted=false;setStatus('Play again',true);
  }
 }
 function attachPlayer(epoch){
  if(epoch!==loadEpoch||dock.hidden||!iframe||player||!window.YT?.Player)return;
  try{
   player=new YT.Player(iframe,{events:{
    onReady:event=>{
     if(epoch!==loadEpoch)return;
     ready=true;player=event.target;setVolume();
     if(wanted&&!muted)requestPlay();else setStatus('Tap to play',true);
    },
    onStateChange:onState,
    onAutoplayBlocked:()=>{if(epoch===loadEpoch){playing=false;setStatus('Tap to start music',true)}},
    onError:()=>{if(epoch===loadEpoch){playing=false;preferReference(false);setStatus('Open on YouTube')}}
   }});
  }catch(_){setStatus('Use Play in YouTube')}
 }
 function ensureAPI(epoch){
  if(window.YT?.Player){attachPlayer(epoch);return}
  if(apiLoading)return;
  apiLoading=true;
  const previous=window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady=()=>{
   apiLoading=false;
   if(typeof previous==='function')try{previous()}catch(_){}
   attachPlayer(loadEpoch);
  };
  const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;
  script.onerror=()=>{apiLoading=false;setStatus('Use Play in YouTube')};
  document.head.appendChild(script);
 }
 function close(){
  wanted=false;muted=true;playing=false;ready=false;loadEpoch++;
  if(player)try{player.destroy()}catch(_){}
  player=null;iframe=null;frame.replaceChildren();dock.hidden=true;
  opener.hidden=false;opener.setAttribute('aria-expanded','false');closerPanel.hidden=true;
  // Keep the soundtrack off after a deliberate close; star effects still work.
  preferReference(true);
 }
 function open(){
  wanted=true;muted=false;
  if(!dock.hidden){requestPlay();return}
  const epoch=++loadEpoch;
  iframe=document.createElement('iframe');
  iframe.id='v11YouTubeSoundtrack';
  iframe.title='Universe soundtrack — YouTube music and video';
  const params=new URLSearchParams({start:String(startSeconds),autoplay:'0',controls:'1',playsinline:'1',rel:'0',enablejsapi:'1',origin:location.origin});
  iframe.src='https://www.youtube-nocookie.com/embed/'+videoId+'?'+params;
  iframe.width='280';iframe.height='200';
  iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  iframe.setAttribute('referrerpolicy','strict-origin-when-cross-origin');iframe.setAttribute('allowfullscreen','');
  frame.replaceChildren(iframe);dock.hidden=false;
  opener.hidden=true;opener.setAttribute('aria-expanded','true');closerPanel.hidden=false;
  preferReference(true);setStatus('Connecting music…');ensureAPI(epoch);
 }
 function userPlay(){
  wanted=true;muted=false;
  window.JL_V11_SOUND?.setEnabled?.(true);
  if(dock.hidden)open();else requestPlay();
 }
 opener.addEventListener('click',userPlay);
 playButton.addEventListener('click',userPlay);
 closer.addEventListener('click',close);
 closerPanel.addEventListener('click',close);
 slider?.addEventListener('input',setVolume);
 document.addEventListener('jl:narration-audio',e=>{speaking=!!e.detail?.speaking;setVolume()});
 document.addEventListener('jl:sound-enabled',e=>{
  muted=!e.detail?.enabled;
  if(muted){wanted=false;if(ready&&player)try{player.pauseVideo()}catch(_){};setStatus('Music muted',true)}
  else{wanted=true;if(dock.hidden)open();else if(!playing)requestPlay()}
 });
 // One ordinary first gesture is a fallback for browser-blocked audible autoplay.
 // Never restart after a visitor has deliberately closed or muted the music.
 function onFirstGesture(event){
  if(!firstGesture||!event.isTrusted)return;
  firstGesture=false;
  if(event.target?.closest?.('#soundToggle,#v11PortraitSound,#v11ReferenceDock,#v11ReferenceOpen,#v11ReferenceCloseFromPanel'))return;
  if(wanted&&!muted){
   window.JL_V11_SOUND?.setEnabled?.(true);
   if(!playing)requestPlay();
  }
 }
 document.addEventListener('pointerup',onFirstGesture,true);
 document.addEventListener('click',onFirstGesture,true);
 window.addEventListener('pagehide',()=>{if(ready&&player)try{player.pauseVideo()}catch(_){}});
 window.JL_V11_REFERENCE_MUSIC={open:userPlay,close,state:()=>({ready,playing,wanted,muted,startSeconds})};
 // Mount immediately, including during the portrait. The real player stays visible.
 open();
})();
