/* Original generative space score: synthesized locally with Web Audio.
   No copyrighted recording, autoplay, cookies or network requests. */
(() => {
 'use strict';
 const AC=window.AudioContext||window.webkitAudioContext;
 const header=document.querySelector('.site-header');
 if(!header)return;
 const button=document.createElement('button');
 button.type='button';button.className='sound-toggle';button.id='universeSound';
 button.setAttribute('aria-label','Turn universe soundtrack on');
 button.setAttribute('aria-pressed','false');
 button.innerHTML='<span class="sound-glyph" aria-hidden="true">♫</span><span class="sound-label">Sound off</span>';
 header.append(button);
 let ctx,master,filter,voices=[],clock=null,playing=false,step=0;
 const chords=[[110,164.81,220,329.63],[98,146.83,196,293.66],[87.31,130.81,174.61,261.63],[103.83,155.56,207.65,311.13]];
 function init(){
   if(!AC)return false;
   if(ctx)return true;
   try{
     ctx=new AC();
     master=ctx.createGain();master.gain.value=0;
     filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1050;filter.Q.value=.15;
     filter.connect(master);master.connect(ctx.destination);
     for(let i=0;i<4;i++){
       const osc=ctx.createOscillator(),tone=ctx.createGain();
       osc.type=i===0?'sine':'triangle';osc.frequency.value=chords[0][i];
       tone.gain.value=i===0?.24:.085;
       osc.connect(tone);tone.connect(filter);osc.start();voices.push(osc);
     }
     // The slow swell gives the score a breathing, cinematic character.
     const lfo=ctx.createOscillator(),depth=ctx.createGain();
     lfo.frequency.value=.067;depth.gain.value=100;
     lfo.connect(depth);depth.connect(filter.frequency);lfo.start();
     return true;
   }catch(e){return false}
 }
 function progress(){
   if(!ctx||!playing)return;
   const now=ctx.currentTime,notes=chords[step%chords.length];
   voices.forEach((osc,i)=>{
     osc.frequency.cancelScheduledValues(now);
     osc.frequency.setValueAtTime(Math.max(40,osc.frequency.value),now);
     osc.frequency.exponentialRampToValueAtTime(notes[i],now+3.8);
   });
   step++;
 }
 function sync(){
   button.setAttribute('aria-pressed',String(playing));
   button.setAttribute('aria-label',playing?'Mute universe soundtrack':'Play universe soundtrack');
   button.querySelector('.sound-label').textContent=playing?'Sound on':'Sound off';
   button.querySelector('.sound-glyph').textContent=playing?'♫':'♪';
 }
 async function start(){
   if(!init()){button.querySelector('.sound-label').textContent='Audio unavailable';button.disabled=true;return}
   try{await ctx.resume()}catch(e){return}
   playing=true;progress();
   if(clock===null)clock=setInterval(progress,9200);
   master.gain.cancelScheduledValues(ctx.currentTime);
   master.gain.setTargetAtTime(.095,ctx.currentTime,1.8);
   sync();
 }
 function stop(){
   playing=false;
   if(clock!==null){clearInterval(clock);clock=null}
   if(ctx&&master){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(0,ctx.currentTime,.35)}
   sync();
 }
 button.addEventListener('click',()=>playing?stop():start());
 const begin=document.getElementById('beginUniverse');
 begin?.addEventListener('click',()=>{if(!playing)start()});
 document.getElementById('skipUniverseGate')?.addEventListener('click',stop);
 document.addEventListener('visibilitychange',()=>{
   if(!ctx||!master||!playing)return;
   master.gain.setTargetAtTime(document.hidden?0:.095,ctx.currentTime,.35);
 });
 window.addEventListener('pagehide',stop);
 window.JLUniverseSound={play:start,mute:stop,isPlaying:()=>playing};
})();
