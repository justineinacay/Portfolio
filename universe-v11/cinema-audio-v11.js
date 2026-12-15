/* JL Universe V11.6 — original procedural cinematic sound design.
   No external recordings or licensed music. The browser requires a click to unlock audio. */
(()=>{
 'use strict';
 const AC=window.AudioContext||window.webkitAudioContext;
 const portraitButton=document.getElementById('v11PortraitSound');
 const headerButton=document.getElementById('soundToggle');
 let ctx=null,master=null,bed=null,enabled=false,noiseBuffer=null,flight=null,lastTravelLevel=-1;
 const activeNodes=new Set();
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const sceneTones={who:[196,261.6],experience:[174.6,261.6],lessons:[220,293.7],
  'turning-point':[130.8,196],job:[146.8,220],code:[164.8,246.9],
  creative:[196,293.7],civic:[174.6,261.6],connected:[130.8,196],
  visitor:[220,329.6],finale:[174.6,261.6]};
 function sync(){
  if(portraitButton){
   const voicePresent=!!window.JL_V11_VOICE?.available?.();
   portraitButton.textContent=enabled?(voicePresent?'Narration and sound on':'Cinematic sound on'):
    (voicePresent?'Hear Justine’s voice + sound':'Enable cinematic sound');
   portraitButton.setAttribute('aria-pressed',String(enabled));
   portraitButton.title=enabled?'Mute cinematic sound':'Enable cinematic sound';
  }
  if(headerButton){
   headerButton.setAttribute('aria-pressed',String(enabled));
   headerButton.setAttribute('aria-label',enabled?'Mute ambient and cinematic sound':'Enable ambient and cinematic sound');
   headerButton.title=enabled?'Mute cinematic sound':'Enable cinematic sound';
  }
 }
 function init(){
  if(ctx||!AC)return !!ctx;
  try{
   ctx=new AC({latencyHint:'interactive'});
   master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
   const sr=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.floor(sr*1.25),sr);
   const data=buffer.getChannelData(0);
   // Deterministic filtered noise with no network assets.
   let x=0x4a5237b9;
   for(let i=0;i<data.length;i++){
    x^=x<<13;x^=x>>>17;x^=x<<5;data[i]=(x/2147483647)*.7;
   }
   noiseBuffer=buffer;
   return true;
  }catch(e){ctx=null;master=null;return false}
 }
 function tone(freq,at,duration=.8,level=.026,wave='sine'){
  if(!enabled||!ctx||ctx.state!=='running')return;
  const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
  osc.type=wave;osc.frequency.setValueAtTime(Math.max(40,freq),at);
  filter.type='lowpass';filter.frequency.value=1250;
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(Math.max(.001,level),at+.065);
  gain.gain.exponentialRampToValueAtTime(.0001,at+Math.max(.12,duration));
  osc.connect(filter);filter.connect(gain);gain.connect(master);
  osc.start(at);osc.stop(at+duration+.02);
  activeNodes.add(osc);
  osc.onended=()=>{activeNodes.delete(osc);osc.disconnect();filter.disconnect();gain.disconnect()};
 }
 function breeze(duration=.8,intensity=.032,rise=true){
  if(!enabled||!ctx||ctx.state!=='running'||!noiseBuffer)return;
  const at=ctx.currentTime,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
  const gain=ctx.createGain();
  source.buffer=noiseBuffer;filter.type='bandpass';filter.Q.value=.65;
  filter.frequency.setValueAtTime(rise?300:1900,at);
  filter.frequency.exponentialRampToValueAtTime(rise?2400:340,at+duration);
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(Math.max(.001,intensity),at+duration*.27);
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  source.connect(filter);filter.connect(gain);gain.connect(master);
  source.start(at);source.stop(at+duration+.02);
  activeNodes.add(source);source.onended=()=>{activeNodes.delete(source);source.disconnect();filter.disconnect();gain.disconnect()};
 }
 function startBed(){
  if(!enabled||!ctx||bed)return;
  const now=ctx.currentTime,group=ctx.createGain();
  group.gain.setValueAtTime(0,now);
  group.gain.linearRampToValueAtTime(.006,now+1.2);
  group.connect(master);
  const oscillators=[82.41,123.47,164.81].map((f,i)=>{
   const osc=ctx.createOscillator(),g=ctx.createGain();
   osc.type=i===0?'sine':'triangle';osc.frequency.value=f;
   g.gain.value=i===0?.55:i===1?.13:.06;
   osc.connect(g);g.connect(group);osc.start();
   return {osc,g};
  });
  bed={group,oscillators};
 }
 function stopBed(){
  if(!bed||!ctx)return;
  const old=bed;bed=null;
  const at=ctx.currentTime;
  old.group.gain.cancelScheduledValues(at);
  old.group.gain.setTargetAtTime(0,at,.20);
  // Retire oscillator resources after the gain release, no long-running intervals.
  for(const {osc,g}of old.oscillators){osc.stop(at+1);osc.onended=()=>{osc.disconnect();g.disconnect()}}
 }
 function setEnabled(value){
  if(value&&!init()){sync();return false}
  enabled=!!value;
  window.JL_V11_VOICE?.setEnabled?.(enabled);
  sync();
  if(ctx&&enabled){
   lastTravelLevel=-1;
   const promise=ctx.resume();
   // Nothing is sent to speakers until the browser authorizes the direct click.
   if(promise?.catch)promise.catch(()=>{enabled=false;sync()});
   const at=ctx.currentTime;
   master.gain.cancelScheduledValues(at);
   master.gain.setTargetAtTime(.60,at,.20);
   startBed();
   tone(392,at+.04,.58,.022);
   tone(587.33,at+.12,.85,.013);
  }else if(ctx){
   const at=ctx.currentTime;
   master.gain.cancelScheduledValues(at);
   master.gain.setTargetAtTime(0,at,.10);
   stopBed();
   if(flight)flight.gain.gain.setTargetAtTime(0,at,.12);
   lastTravelLevel=-1;
  }
  return enabled;
 }
 /* A continuous, speed-reactive airflow follows the actual camera rail.
    It is not a timer or a fresh sound effect for each section. */
 function startTravelBed(){
  if(flight||!enabled||!ctx||!noiseBuffer)return;
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  source.buffer=noiseBuffer;source.loop=true;
  filter.type='bandpass';filter.Q.value=.53;filter.frequency.value=410;
  gain.gain.value=0;
  source.connect(filter);filter.connect(gain);gain.connect(master);
  source.start(ctx.currentTime);flight={source,filter,gain};
 }
 function onTravel(speed,isMoving){
  if(!enabled||!ctx||ctx.state!=='running')return;
  startTravelBed();
  if(!flight)return;
  const level=isMoving?clamp(speed/18,.10,1):0;
  if(Math.abs(lastTravelLevel-level)<.027)return;
  lastTravelLevel=level;
  const t=ctx.currentTime;
  flight.gain.gain.setTargetAtTime(level*.013,t,.18);
  flight.filter.frequency.setTargetAtTime(240+level*1200,t,.27);
 }
 function setNarrationActive(speaking){
  if(!enabled||!ctx||ctx.state!=='running')return;
  // Leave dialogue clear and gentle rather than competing with sound effects.
  master.gain.setTargetAtTime(speaking?.15:.60,ctx.currentTime,.18);
 }
 function onPortraitPhase(phase){
  if(!enabled||!ctx)return;
  const t=ctx.currentTime;
  if(phase==='assembling'){breeze(1.55,.038,true);tone(164.81,t+.06,2,.015)}
  if(phase==='formed'){tone(329.63,t,.98,.036);tone(493.88,t+.22,1.15,.023)}
  if(phase==='release'){breeze(1.65,.055,false);tone(261.63,t+.16,1.45,.024)}
 }
 function onChapter(beat,i){
  if(!enabled||!ctx)return;
  const at=ctx.currentTime,frequencies=sceneTones[beat?.id]||[174.6,261.6];
  breeze(.55,i===0?.026:.030,i%2===0);
  tone(frequencies[0],at+.05,.85,.022);
  tone(frequencies[1],at+.15,1.12,.013);
  if(beat?.id==='finale'){tone(392,at+.35,1.9,.018);breeze(1.65,.038,true)}
 }
 function onMeteor(){
  if(!enabled||!ctx)return;
  tone(740,ctx.currentTime,.24,.008);
 }
 document.addEventListener('jl:voice-ready',sync);
 if(portraitButton){
  portraitButton.addEventListener('click',()=>setEnabled(!enabled));
  if(!AC){portraitButton.disabled=true;portraitButton.textContent='Sound unavailable'}
 }
 document.addEventListener('visibilitychange',()=>{
  if(!ctx)return;
  if(document.hidden){ctx.suspend().catch(()=>{})}
  else if(enabled)ctx.resume().catch(()=>{});
 });
 window.JL_V11_SOUND={toggle:()=>setEnabled(!enabled),setEnabled,onPortraitPhase,onChapter,onMeteor,onTravel,setNarrationActive,
  isEnabled:()=>enabled,available:!!AC};
 sync();
})();