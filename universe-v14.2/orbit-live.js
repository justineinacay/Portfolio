(()=>{'use strict';
const $=id=>document.getElementById(id);
let audio=null,active=null,voice=true,busy=false;
const ENDPOINT="https://jl-universe-orbit-ai.collectives-preview-justine.workers.dev/ask";
function stop(){if(audio){audio.pause();audio=null}if(active){active.textContent='Listen';active=null}$('orbitLiveStatus').textContent='Orbit ready'}
function play(key,b){if(active===b){stop();return}stop();audio=new Audio('./voice-v29/reply-'+key+'.mp3');active=b;b.textContent='Stop';$('orbitLiveStatus').textContent='Speaking in Justine’s AI voice';audio.onended=stop;audio.onerror=stop;audio.play().catch(()=>{stop();$('orbitLiveStatus').textContent='Tap Listen to hear the reply'})}
document.addEventListener('jl:portrait-started',stop);
async function ask(q){
 const local=orbitAnswer(q);let r=local;
 if(local.key==='fallback'&&!questionRestricted(q)&&String(q).trim()){
  busy=true;$('chatSend').disabled=true;$('chatForm').setAttribute('aria-busy','true');
  $('orbitLiveStatus').textContent='Thinking…';const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{const response=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:String(q).slice(0,400)}),signal:controller.signal,credentials:'omit',cache:'no-store'});
   if(response.ok){const body=await response.json();if(body.policy==='approved-v30.1'&&Object.hasOwn(ANSWERS,body.key)&&ANSWERS[body.key]===body.answer)r={key:body.key,text:body.answer};}
  }catch{}finally{clearTimeout(timer);busy=false;$('chatSend').disabled=false;$('chatForm').removeAttribute('aria-busy')}
 }
 return {...r,answer:r.text}
}
function attach(b,result){b.dataset.jl17='true';const button=document.createElement('button');button.type='button';button.className='v30-listen';button.textContent='Listen';button.setAttribute('aria-label','Play or stop this reply in Justine’s AI voice');button.onclick=()=>play(result.key,button);b.append(button);if(voice)play(result.key,button);requestAnimationFrame(()=>$('chatMessages').scrollTop=$('chatMessages').scrollHeight)}
function layout(){
 const panel=$('chatPanel'),form=$('chatForm'),messages=$('chatMessages'),shell=$('shell'),dock=form?.parentElement;
 if(!panel||!form||!dock||!shell)return;
 const composer=document.createElement('div');composer.className='jl20-composer';panel.insertBefore(composer,panel.querySelector('.chat-disclaimer'));
 const symbol=panel.querySelector('.assistant-symbol'),logo=$('v11SearchButton')?.querySelector('img');if(symbol&&logo){symbol.replaceChildren(logo.cloneNode(true))}
 const disclaimer=panel.querySelector('.chat-disclaimer');if(disclaimer){disclaimer.textContent='Approved answers in Justine’s AI voice. Questions outside the approved topics may be classified by AI. Please avoid sharing sensitive information.'}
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