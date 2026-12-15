/* JL Universe V11.6 — original procedural cinematic sound design.
   No external recordings or licensed music. The browser requires a click to unlock audio. */
(()=>{
 'use strict';
 const AC=window.AudioContext||window.webkitAudioContext;
 const portraitButton=document.getElementById('v11PortraitSound');
 const headerButton=document.getElementById('soundToggle');
 let ctx=null,master=null,bed=null,enabled=false,noiseBuffer=null,flight=null,lastTravelLevel=-1;
 const activeNodes=new Set();
 
 /* The score is original and generated locally. Harmonic progression:
    D minor → B flat major → F major → C major; no streamed or sampled music. */
 const SCORE_CHORDS=[
  [73.42,146.83,174.61,220.00],
  [58.27,116.54,146.83,174.61],
  [87.31,130.81,174.61,261.63],
  [65.41,130.81,164.81,196.00]
 ];
 let score=null,scoreTimer=null,scoreStep=0,scoreNext=0,scoreVolume=.40,scoreIntensity=.55,externalMusic=false,narrationActive=false;
 let lastStarSound=-Infinity;
 function scoreNote(freq,at,duration,level=.022,wave='sine'){
  if(!enabled||!ctx||!score||!Number.isFinite(freq))return;
  const osc=ctx.createOscillator(),gain=ctx.createGain(),low=ctx.createBiquadFilter();
  osc.type=wave;
  osc.frequency.setValueAtTime(freq,at);
  low.type='lowpass';low.frequency.value=wave==='triangle'?1550:2200;
  gain.gain.setValueAtTime(.0001,at);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002,level),at+Math.min(.18,duration*.21));
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(low);low.connect(gain);gain.connect(score.bus);
  osc.start(at);osc.stop(at+duration+.025);
  osc.onended=()=>{osc.disconnect();low.disconnect();gain.disconnect()};
 }
 function scoreGain(){
  if(!score||!ctx)return;
  const t=ctx.currentTime;
  score.bus.gain.cancelScheduledValues(t);
  score.bus.gain.setTargetAtTime(externalMusic?0:Math.max(.00001,scoreVolume*.82*(.52+scoreIntensity*.60)),t,.85);
 }
 function scoreTick(){
  if(!enabled||!score||!ctx||ctx.state!=='running')return;
  const now=ctx.currentTime;
  if(scoreNext<now-.5)scoreNext=now+.08;
  let safety=0;
  while(scoreNext<now+.50&&safety++<4){
   const measure=Math.floor(scoreStep/16),pos=scoreStep%16;
   const chord=SCORE_CHORDS[measure%SCORE_CHORDS.length];
   if(pos===0){
    score.pad.forEach(({osc},i)=>osc.frequency.setTargetAtTime(chord[i],scoreNext,1.35));
    scoreNote(chord[0]/2,scoreNext,4.1,.093,'sine');
    scoreNote(chord[1],scoreNext+.18,3.5,.016,'triangle');
   }
   // Soft eight-note motif, including intentional rests for spaciousness.
   if([2,4,6,10,12,14].includes(pos)){
    const choice=[2,3,1,2,3,1][[2,4,6,10,12,14].indexOf(pos)];
    scoreNote(chord[choice]*2,scoreNext,1.15,
     .019+scoreIntensity*.012,pos===6||pos===14?'triangle':'sine');
   }
   if(pos===8&&scoreIntensity>.65){
    scoreNote(chord[3]*2,scoreNext,2.4,.024,'sine');
   }
   scoreStep++;
   scoreNext+=.41; // ~73 BPM; four-part slow cinematic progression.
  }
 }
 function startScore(){
  if(!enabled||!ctx||score)return;
  const bus=ctx.createGain();bus.gain.value=0;
  const dark=ctx.createBiquadFilter();dark.type='lowpass';dark.frequency.value=2200;
  bus.connect(dark);dark.connect(master);
  // Small, low-feedback echo supplies spatial depth without external audio.
  const delay=ctx.createDelay(.8),feedback=ctx.createGain(),wet=ctx.createGain();
  delay.delayTime.value=.39;feedback.gain.value=.19;wet.gain.value=.13;
  dark.connect(delay);delay.connect(feedback);feedback.connect(delay);
  delay.connect(wet);wet.connect(master);
  const pad=SCORE_CHORDS[0].map((freq,i)=>{
   const osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type=i===0?'sine':'triangle';osc.frequency.value=freq;
   gain.gain.value=[.13,.070,.054,.032][i];
   osc.connect(gain);gain.connect(bus);osc.start();
   return {osc,gain};
  });
  score={bus,dark,delay,feedback,wet,pad};
  scoreNext=ctx.currentTime+.10;
  scoreGain();
  scoreTick();
  scoreTimer=setInterval(scoreTick,160);
 }
 function stopScore(){
  if(scoreTimer!==null){clearInterval(scoreTimer);scoreTimer=null}
  if(!score||!ctx)return;
  const previous=score;score=null;
  const t=ctx.currentTime;
  previous.bus.gain.cancelScheduledValues(t);
  previous.bus.gain.setTargetAtTime(0,t,.23);
  previous.pad.forEach(({osc,gain})=>{
   try{osc.stop(t+1.4)}catch(_){}
   osc.onended=()=>{try{osc.disconnect();gain.disconnect()}catch(_){}};
  });
  // The echo trail decays naturally after the oscillators have retired.
  setTimeout(()=>{
   try{previous.bus.disconnect();previous.dark.disconnect();
    previous.delay.disconnect();previous.feedback.disconnect();previous.wet.disconnect()}catch(_){}
  },2500);
 }
 function setScoreIntensity(value){
  scoreIntensity=clamp(value,0,1);scoreGain();
 }
 function setScoreVolume(value){
  scoreVolume=clamp(Number(value)||0,0,1);scoreGain();
  const output=document.getElementById('musicVolumeValue');
  if(output)output.textContent=Math.round(scoreVolume*100)+'%';
  return scoreVolume;
 }
 document.getElementById('musicVolume')?.addEventListener('input',event=>setScoreVolume(Number(event.target.value)/100));
 function setExternalMusic(active){
  externalMusic=!!active;scoreGain();
  if(bed&&ctx)bed.group.gain.setTargetAtTime(externalMusic?0:.006,ctx.currentTime,.26);
 }


 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const sceneTones={who:[196,261.6],experience:[174.6,261.6],lessons:[220,293.7],
  'turning-point':[130.8,196],job:[146.8,220],code:[164.8,246.9],
  creative:[196,293.7],civic:[174.6,261.6],connected:[130.8,196],
  visitor:[220,329.6],finale:[174.6,261.6]};
 function sync(){
  if(portraitButton){
   const voicePresent=!!window.JL_V11_VOICE?.available?.();
   portraitButton.textContent=enabled?(voicePresent?'Narration and sound on':'Cinematic sound on'):
    (voicePresent?'Hear Justine’s voice + score':'Enable cinematic score');
   portraitButton.setAttribute('aria-pressed',String(enabled));
   portraitButton.title=enabled?'Mute cinematic sound':'Enable cinematic sound';
  }
  if(headerButton){
   headerButton.setAttribute('aria-pressed',String(enabled));
   headerButton.setAttribute('aria-label',enabled?'Mute cinematic soundtrack':'Enable cinematic soundtrack');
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
  group.gain.linearRampToValueAtTime(externalMusic?0:.006,now+1.2);
  group.connect(master);
  const oscillators=[73.42,110.00,146.83].map((f,i)=>{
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
  if(value===enabled&&(!value||ctx?.state==='running'))return enabled;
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
   startScore();
   tone(392,at+.04,.58,.022);
   tone(587.33,at+.12,.85,.013);
  }else if(ctx){
   const at=ctx.currentTime;
   master.gain.cancelScheduledValues(at);
   master.gain.setTargetAtTime(0,at,.10);
   stopBed();
   stopScore();
   if(flight)flight.gain.gain.setTargetAtTime(0,at,.12);
   lastTravelLevel=-1;
  }
  document.dispatchEvent(new CustomEvent('jl:sound-enabled',{detail:{enabled}}));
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
  narrationActive=!!speaking;
  document.dispatchEvent(new CustomEvent('jl:narration-audio',{detail:{speaking:narrationActive}}));
  if(!enabled||!ctx||ctx.state!=='running')return;
  // Leave dialogue clear and gentle rather than competing with sound effects.
  master.gain.setTargetAtTime(speaking?.15:.60,ctx.currentTime,.18);
 }
 function onPortraitPhase(phase){
  if(!enabled||!ctx)return;
  const t=ctx.currentTime;
  if(phase==='assembling'){setScoreIntensity(.57);breeze(1.55,.038,true);tone(164.81,t+.06,2,.015)}
  if(phase==='formed'){setScoreIntensity(.68);tone(329.63,t,.98,.036);tone(493.88,t+.22,1.15,.023)}
  if(phase==='release'){setScoreIntensity(.88);breeze(1.65,.055,false);tone(261.63,t+.16,1.45,.024)}
 }
 function onChapter(beat,i){
  if(!enabled||!ctx)return;
  const at=ctx.currentTime,frequencies=sceneTones[beat?.id]||[174.6,261.6];
  setScoreIntensity(beat?.id==='finale'||beat?.id==='connected'?1:beat?.id==='turning-point'?.91:.66+Math.min(i,7)*.036);
  breeze(.55,i===0?.026:.030,i%2===0);
  tone(frequencies[0],at+.05,.85,.022);
  tone(frequencies[1],at+.15,1.12,.013);
  if(beat?.id==='finale'){tone(392,at+.35,1.9,.018);breeze(1.65,.038,true)}
 }
 /* Original synthesized star-selection chimes: no external sample downloads. */
 function onStarSelect(region='orbit',kind='group'){
  if(!enabled||!ctx)return;
  if(ctx.state!=='running'){
   // The first trusted star click can unlock Web Audio just before the chime.
   ctx.resume().then(()=>{if(enabled&&ctx.state==='running')onStarSelect(region,kind)}).catch(()=>{});
   return;
  }
  const at=ctx.currentTime;
  if(at-lastStarSound<.20)return;
  lastStarSound=at;
  const roots={corporate:523.25,orbit:493.88,job:440,code:587.33,creative:659.25,civic:392,visitor:554.37};
  const root=roots[region]||493.88,level=narrationActive?.016:kind==='group'?.065:.046;
  tone(root,at+.005,.42,level);
  tone(root*1.5,at+.045,.63,level*.62);
  if(kind==='group')tone(root*2,at+.095,.85,level*.30);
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
  else if(enabled)ctx.resume().then(()=>{if(!score)startScore()}).catch(()=>{});
 });
 // Story buttons are direct user gestures: audio can legally begin here.
 document.addEventListener('click',event=>{
  if(enabled)return;
  if(event.target.closest('#v11JourneyButton,#tourButton,#v11PortraitReplay,[data-v11-action="journey"]'))setEnabled(true);
 },true);
 window.addEventListener('pagehide',()=>{if(ctx){master.gain.value=0;stopScore()}});
 window.JL_V11_SOUND={toggle:()=>setEnabled(!enabled),setEnabled,setScoreVolume,setExternalMusic,onPortraitPhase,onChapter,onMeteor,onTravel,onStarSelect,setNarrationActive,
  isEnabled:()=>enabled,available:!!AC};
 sync();
})();