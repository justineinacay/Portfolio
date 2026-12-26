(()=>{'use strict';
const $=id=>document.getElementById(id);
let audio=null,active=null,voice=true,busy=false,controller=null,serial=0,currentIds=[],history=[];
const ROOT="https://jl-universe-orbit-ai.collectives-preview-justine.workers.dev";
const status=t=>{$('orbitLiveStatus').textContent=t};
const blobs=new Map();
function stop(){serial++;controller?.abort();controller=null;if(audio){audio.pause();if(audio.src.startsWith('blob:'))URL.revokeObjectURL(audio.src);audio=null}if(active){active.textContent='Listen';active=null}status('Orbit ready')}
async function play(result,b){
 if(active===b){stop();return}
 stop();const run=serial;active=b;b.textContent='Stop';let src;
 try{
  if(Object.hasOwn(ANSWERS,result.key)&&ANSWERS[result.key]===result.answer){src='./voice-v29/reply-'+result.key+'.mp3'}
  else{
   let blob=blobs.get(result.answer);
   if(!blob){
    if(!result.voice)throw Error('Voice unavailable');
    status('Preparing Justine’s AI voice…');const request=controller=new AbortController();
    const r=await fetch(ROOT+'/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:result.answer,token:result.voice}),signal:request.signal});
    if(!r.ok)throw Error(r.status===429?'Voice limit reached':'Voice unavailable');
    blob=await r.blob();if(!blob.type.startsWith('audio/'))throw Error('Voice unavailable');
    if(blobs.size>=16)blobs.delete(blobs.keys().next().value);blobs.set(result.answer,blob)
   }
   if(run!==serial)return;src=URL.createObjectURL(blob)
  }
  if(run!==serial)return;const player=audio=new Audio(src);player.onended=()=>{if(audio===player)stop()};player.onerror=()=>{if(audio===player){stop();status('Voice unavailable · text remains available')}};await player.play();if(run===serial)status('Speaking in Justine’s AI voice')
 }catch(e){if(run!==serial)return;stop();status(e.message==='Voice limit reached'?'Voice limit reached · text remains available':'Tap Listen or read the reply · voice unavailable')}
}
document.addEventListener('jl:portrait-started',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
async function ask(q,selected){
 stop();busy=true;$('chatSend').disabled=true;$('chatForm').setAttribute('aria-busy','true');
 status('Thinking…');const request=new AbortController(),timer=setTimeout(()=>request.abort(),30000);
 try{
  const context=currentIds.length?currentIds:(typeof selected==='string'?[selected]:[]);
  const r=await fetch(ROOT+'/ask-v31',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:String(q).slice(0,400),context,history:history.slice(-6),selected:typeof selected==='string'?selected:null}),signal:request.signal,credentials:'omit',cache:'no-store'});
  if(!r.ok)throw Error(r.status===429?'Orbit is busy. Please try again shortly.':'Orbit is temporarily unavailable. Please try again.');
  const body=await r.json();
  if(body.policy!=='concierge-v31'||typeof body.answer!=='string'||!body.answer.trim()||body.answer.length>1200)throw Error('Orbit is temporarily unavailable. Please try again.');
  if(Array.isArray(body.ids)&&body.ids.length)currentIds=body.ids.slice(0,3);
  else if(body.key!=='fallback')currentIds=[];
  history.push({role:'user',content:String(q).slice(0,400)},{role:'assistant',content:body.answer.slice(0,600)});history=history.slice(-6);status('Orbit ready');return body;
 }catch(e){status('Orbit unavailable');return {answer:e.name==='AbortError'?'Orbit took too long to respond. Please try again.':(e.message.startsWith('Orbit')?e.message:'Orbit is temporarily unavailable. Please try again.'),error:true}}
 finally{clearTimeout(timer);busy=false;$('chatSend').disabled=false;$('chatForm').removeAttribute('aria-busy')}
}
function attach(b,result){b.dataset.jl17='true';if(!result.error){const button=document.createElement('button');button.type='button';button.className='v30-listen';button.textContent='Listen';button.setAttribute('aria-label','Play or stop this reply in Justine’s AI voice');button.onclick=()=>play(result,button);b.append(button);if(voice)play(result,button)}requestAnimationFrame(()=>$('chatMessages').scrollTop=$('chatMessages').scrollHeight)}
function layout(){
 const panel=$('chatPanel'),form=$('chatForm'),messages=$('chatMessages'),shell=$('shell'),dock=form?.parentElement;
 if(!panel||!form||!dock||!shell)return;
 const composer=document.createElement('div');composer.className='jl20-composer';panel.insertBefore(composer,panel.querySelector('.chat-disclaimer'));
 const symbol=panel.querySelector('.assistant-symbol'),logo=$('v11SearchButton')?.querySelector('img');if(symbol&&logo){symbol.replaceChildren(logo.cloneNode(true))}
 const disclaimer=panel.querySelector('.chat-disclaimer');if(disclaimer){disclaimer.textContent='Orbit uses my public portfolio and recent chat context to answer. Please avoid sharing sensitive information.'}
 function sync(){
  const open=!panel.hidden;if(!open)stop();shell.toggleAttribute('data-orbit-open',open);
  if(open&&form.parentElement!==composer){
   const focused=document.activeElement===$('chatQuestion');composer.append(form);
   if(focused)$('chatQuestion').focus({preventScroll:true});
   requestAnimationFrame(()=>messages.scrollTop=messages.scrollHeight);
  }else if(!open&&form.parentElement!==dock)dock.prepend(form);
 }
 function viewport(){
  const v=window.visualViewport,height=v?.height||window.innerHeight,offset=v?.offsetTop||0;
  panel.style.setProperty('--orbit-vh',height+'px');
  panel.style.setProperty('--orbit-bottom',Math.max(0,window.innerHeight-height-offset)+'px');
  panel.toggleAttribute('data-keyboard',window.innerHeight-height>120);
 }
 new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['hidden']});
 window.visualViewport?.addEventListener('resize',viewport);window.visualViewport?.addEventListener('scroll',viewport);window.addEventListener('resize',viewport);
 const toggle=document.createElement('button');toggle.type='button';toggle.className='v30-voice';toggle.textContent='Voice on';toggle.setAttribute('aria-pressed','true');toggle.onclick=()=>{voice=!voice;toggle.textContent=voice?'Voice on':'Voice off';toggle.setAttribute('aria-pressed',String(voice));if(!voice)stop()};panel.querySelector('.chat-heading').insertBefore(toggle,$('closeChat'));viewport();sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',layout,{once:true});else layout();

window.JLOrbitLive={ask,attach,remember(){},pending:()=>busy};window.JLPrivateOrbit={stop,answer:orbitAnswer};
})();