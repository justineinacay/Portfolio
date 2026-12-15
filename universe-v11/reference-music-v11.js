/* JL Universe V11.14 — use the official visible YouTube player.
   Keep the video visible and interactive during exploration. No audio extraction,
   hidden video, forced autoplay or bundled third-party recording. */
(()=>{
 'use strict';
 const panel=document.getElementById('atmosPanel');
 const target=document.getElementById('musicVolume')?.nextElementSibling;
 if(!panel||!target)return;
 const section=document.createElement('section');
 section.className='v11-reference-music';
 section.setAttribute('aria-label','Optional music from YouTube');
 section.innerHTML='<div class="v11-reference-heading"><strong>Music for the universe</strong><span>YouTube</span></div>'+
 '<p>Travel the Universe While Relaxation. Choose this reference soundtrack while exploring.</p>'+
 '<button type="button" class="v11-reference-open" id="v11ReferenceOpen" aria-expanded="false" aria-controls="v11ReferenceDock">Open visible music player</button>'+
 '<div class="v11-reference-actions"><button type="button" id="v11ReferenceCloseFromPanel" hidden>Close music player</button>'+
 '<a href="https://www.youtube.com/watch?v=ztVV54sPOns" target="_blank" rel="noopener noreferrer">Open on YouTube</a></div>'+
 '<small>Tap Play in YouTube. Its volume is separate from the original cinematic score. The player stays visible when Atmosphere is closed.</small>';
 target.insertAdjacentElement('afterend',section);
 const dock=document.createElement('aside');
 dock.className='v11-reference-dock';
 dock.id='v11ReferenceDock';
 dock.hidden=true;
 dock.setAttribute('aria-label','Visible YouTube music player');
 dock.innerHTML='<div class="v11-reference-dock-top"><span>YOUR UNIVERSE SOUNDTRACK</span>'+
 '<button type="button" id="v11ReferenceClose" aria-label="Close YouTube soundtrack">Close ×</button></div>'+
 '<div class="v11-reference-frame" id="v11ReferenceFrame"></div>'+
 '<div class="v11-reference-dock-bottom"><span>Play and adjust volume in YouTube</span>'+
 '<a href="https://www.youtube.com/watch?v=ztVV54sPOns" target="_blank" rel="noopener noreferrer">YouTube</a></div>';
 document.body.appendChild(dock);
 const frame=document.getElementById('v11ReferenceFrame');
 const opener=document.getElementById('v11ReferenceOpen');
 const closer=document.getElementById('v11ReferenceClose');
 const closerPanel=document.getElementById('v11ReferenceCloseFromPanel');
 function close(){
  frame.replaceChildren();
  dock.hidden=true;
  opener.hidden=false;
  opener.setAttribute('aria-expanded','false');
  closerPanel.hidden=true;
  window.JL_V11_SOUND?.setExternalMusic?.(false);
 }
 function open(){
  if(!dock.hidden)return;
  const iframe=document.createElement('iframe');
  iframe.title='Travel the Universe While Relaxation — YouTube video and music';
  iframe.src='https://www.youtube-nocookie.com/embed/ztVV54sPOns?controls=1&playsinline=1&rel=0';
  iframe.width='280';iframe.height='200';
  iframe.allow='accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
  iframe.setAttribute('allowfullscreen','');
  frame.replaceChildren(iframe);
  dock.hidden=false;
  opener.hidden=true;
  opener.setAttribute('aria-expanded','true');
  closerPanel.hidden=false;
  window.JL_V11_SOUND?.setExternalMusic?.(true);
 }
 opener.addEventListener('click',open);
 closer.addEventListener('click',close);
 closerPanel.addEventListener('click',close);
 window.addEventListener('pagehide',close);
})();
