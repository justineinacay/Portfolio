/* Reference music uses YouTube's official visible player with controls.
   No extraction, downloaded audio, hidden autoplay or substituted licensed file. */
(()=>{
 'use strict';
 const panel=document.getElementById('atmosPanel');
 if(!panel)return;
 const target=document.getElementById('musicVolume')?.nextElementSibling;
 if(!target)return;
 const section=document.createElement('section');
 section.className='v11-reference-music';
 section.setAttribute('aria-label','Music from YouTube');
 section.innerHTML='<div class="v11-reference-heading"><strong>Space music reference</strong><span>YouTube player</span></div>'+
 '<p>Travel the Universe While Relaxation. Play the original here while exploring.</p>'+
 '<button type="button" class="v11-reference-open" id="v11ReferenceOpen">Open YouTube player</button>'+
 '<div class="v11-reference-frame" id="v11ReferenceFrame" hidden></div>'+
 '<div class="v11-reference-actions"><button type="button" id="v11ReferenceClose" hidden>Close player</button>'+
 '<a href="https://www.youtube.com/watch?v=ztVV54sPOns" target="_blank" rel="noopener noreferrer">View on YouTube</a></div>'+
 '<small>The YouTube player needs a separate Play tap. Sound level is controlled inside YouTube. The original score is muted while this player is open.</small>';
 target.insertAdjacentElement('afterend',section);
 const frame=document.getElementById('v11ReferenceFrame');
 const opener=document.getElementById('v11ReferenceOpen');
 const closer=document.getElementById('v11ReferenceClose');
 function close(){
  frame.replaceChildren();
  frame.hidden=true;opener.hidden=false;closer.hidden=true;
  window.JL_V11_SOUND?.setExternalMusic?.(false);
 }
 function open(){
  const iframe=document.createElement('iframe');
  iframe.title='Travel the Universe While Relaxation — YouTube video and soundtrack';
  iframe.src='https://www.youtube-nocookie.com/embed/ztVV54sPOns?controls=1&playsinline=1&rel=0';
  iframe.width='260';iframe.height='200';
  iframe.allow='accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share';
  iframe.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
  iframe.setAttribute('allowfullscreen','');
  frame.replaceChildren(iframe);
  frame.hidden=false;opener.hidden=true;closer.hidden=false;
  window.JL_V11_SOUND?.setExternalMusic?.(true);
 }
 opener.addEventListener('click',open);
 closer.addEventListener('click',close);
 new MutationObserver(()=>{
  if(panel.hidden&&!frame.hidden)close();
 }).observe(panel,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('pagehide',close);
})();
