(()=>{
 const $=id=>document.getElementById(id), engine=window.JL_V11_SOUND;
 const durations={intro:2.16,who:7.74,experience:13.5,lessons:10.2,'turning-point':10.44,job:9.24,code:9.78,creative:10.32,civic:10.68,connected:10.62,visitor:10.44,finale:11.64};
 const clips={}, gate=$('cinemaGate'), status=$('mixStatus');
 let ctx,music,voice,bed,current,paused=false,muted=false,enabled=false,ready,started=false;
 const adjust=()=>{
  if(!ctx)return;
  const speak=!!(current&&!muted&&enabled&&$('voiceLevel').value>0);
  voice.gain.setTargetAtTime(enabled&&!muted?Number($('voiceLevel').value)/100:0,ctx.currentTime,.024);
  music.gain.setTargetAtTime(enabled?Number($('musicVolume').value)/100*(speak?.24:.83):0,ctx.currentTime,speak?.065:.42);
 };
 function load(){
  if(ready)return ready;
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  music=ctx.createGain();voice=ctx.createGain();
  music.gain.value=voice.gain.value=0;music.connect(ctx.destination);voice.connect(ctx.destination);
  const decode=async id=>{
   try{
    const raw=window.JL_AUDIO?.[id];
    const bytes=raw?Uint8Array.from(atob(raw),c=>c.charCodeAt(0)).buffer:await (await fetch('./audio/'+id+'.mp3')).arrayBuffer();
    clips[id]=await ctx.decodeAudioData(bytes);
   }catch{status.textContent='Some audio is unavailable. Captions remain on.'}
  };
  ready=Promise.all(['orbit',...Object.keys(durations)].map(decode)).then(()=>{
   if(clips.orbit){
    engine.setExternalMusic(true);
    bed=ctx.createBufferSource();bed.buffer=clips.orbit;bed.loop=true;bed.connect(music);bed.start();
   }
   adjust();
  });
  return ready;
 }
 function stop(){
  if(current){current.onended=null;current.stop();current.disconnect();current=null}
  adjust();
 }
 function cue(id){
  stop();
  if(!clips[id])return;
  const s=current=ctx.createBufferSource();s.buffer=clips[id];s.connect(voice);
  s.onended=()=>{if(s===current){current=null;adjust()}s.disconnect()};
  adjust();s.start(ctx.currentTime+.18);
 }
 function transport(){
  if(ctx)(paused||document.hidden?ctx.suspend():ctx.resume()).catch(()=>{});
 }
 for(const id of ['musicVolume','voiceLevel'])$(id).addEventListener('input',()=>{
  $('voicePercent').textContent=$('voiceLevel').value+'%';adjust();
 });
 $('voiceSwitch').onclick=()=>{
  muted=!muted;$('voiceSwitch').textContent=muted?'Voice off':'Voice on';
  $('voiceSwitch').setAttribute('aria-pressed',String(!muted));adjust();
 };
 document.addEventListener('jl:sound-enabled',e=>{
  enabled=e.detail.enabled;
  if(enabled&&!ready)load().catch(()=>{});
  transport();adjust();
 });
 document.addEventListener('visibilitychange',transport);
 document.addEventListener('jl:portrait-started',()=>{stop();paused=false;transport()});
 document.addEventListener('jl:portrait-finished',()=>stop());
 document.addEventListener('jl:story-stopped',()=>{stop();paused=false;transport()});
 window.JL_MIX={cue,duration:id=>Math.ceil(1000*(durations[id]||0))+1300,pause:value=>{paused=value;transport()}};
 async function enter(play){
  if(started)return;started=true;
  if(play){
   $('playFilm').textContent='Preparing audio…';
   try{const p=load();transport();engine.setEnabled(true);await p}
   catch{status.textContent='Audio unavailable. Captions are enabled.'}
  }
  gate.close();gate.remove();
  if(play)window.JL_V11_PORTRAIT?.replayStory();
 }
 $('playFilm').onclick=()=>enter(true);$('enterAtlas').onclick=()=>enter(false);
 gate.addEventListener('cancel',e=>{e.preventDefault();enter(false)});
 if(/(?:^|[?&])(project|brand|collective|explore|tour)=/.test(location.search))enter(false);
 else gate.showModal();
})();
// A captioned player for devices without WebGL or a connection to the 3D library.
(()=>{
 const $=id=>document.getElementById(id);
 let active=false,step=0,remaining=0,last=0,paused=false,frame;
 const beats=window.JL_V11_STORY.beats, panel=$('narration');
 function close(){
  active=false;cancelAnimationFrame(frame);panel.hidden=true;
  document.body.classList.remove('story-film','touring');
  document.dispatchEvent(new CustomEvent('jl:story-stopped'));
  if(!window.JL_V9_READY){$('loading').hidden=true;$('fallback').hidden=false}
 }
 function select(i){
  if(i>=beats.length){close();return}
  step=Math.max(0,i);const b=beats[step];remaining=JL_MIX.duration(b.id);
  $('narrationChapter').textContent=b.section;
  $('narrationLine').textContent=b.text;
  $('v11FilmPrevious').disabled=step===0;
  JL_MIX.cue(b.id);last=performance.now();
 }
 function tick(t){
  if(!active)return;
  if(!paused&&!document.hidden)remaining-=Math.max(0,t-last);
  last=t;if(remaining<=0)select(step+1);
  if(active)frame=requestAnimationFrame(tick);
 }
 document.addEventListener('visibilitychange',()=>last=performance.now());
 document.addEventListener('jl:portrait-finished',e=>{
  if(e.detail.skipped||window.JL_V9_READY)return;
  window.JL_V11_STORY_PENDING=false;
  active=true;paused=false;panel.hidden=false;
  document.body.classList.add('story-film','touring');
  $('loading').hidden=true;$('fallback').hidden=true;
  select(0);frame=requestAnimationFrame(tick);
 });
 document.addEventListener('click',e=>{
  if(!active)return;
  const id=e.target.closest('button')?.id;
  if(!['skipTour','v11FilmNext','v11FilmPrevious','v11FilmPause','soundToggle'].includes(id))return;
  e.stopImmediatePropagation();
  if(id==='skipTour')close();
  if(id==='soundToggle')JL_V11_SOUND.toggle();
  if(id==='v11FilmNext')select(step+1);
  if(id==='v11FilmPrevious')select(step-1);
  if(id==='v11FilmPause'){paused=!paused;JL_MIX.pause(paused);$('v11FilmPause').textContent=paused?'Resume':'Pause'}
 },true);
})();
