(()=>{'use strict';
const $=id=>document.getElementById(id);
let audio=null,active=null,voice=true,busy=false,controller=null,serial=0,currentIds=[],history=[];
let rememberChat=true;const sessionKey="orbit-v33-browser-session",legacyKey="orbit-v32-browser-session",deviceKey="orbit-v33-remember-device";
const MAX_HISTORY=200;
function validName(x){const t=String(x||"").trim().replace(/\s+/g," ");return t.length<=40&&/^[\p{L}\p{M}][\p{L}\p{M}'’-]*(?: [\p{L}\p{M}][\p{L}\p{M}'’-]*){0,3}$/u.test(t)&&!/^\b(?:ignore|pretend|system|hello|hi|hey|yes|no|skip|anonymous|what|who|how|why|where|when|can|could|tell|help|show|build|need|want|i|my|you|website|orbit)\b/i.test(t)?t:""}
function restoreSession(){try{const tab=sessionStorage.getItem(sessionKey)||sessionStorage.getItem(legacyKey);const local=localStorage.getItem(deviceKey)==="yes"?localStorage.getItem(sessionKey):null;const x=JSON.parse(tab||local||"null");if(x&&Array.isArray(x.history)){history=x.history.filter(h=>h&&["user","assistant"].includes(h.role)&&typeof h.content==="string").slice(-MAX_HISTORY).map(h=>({role:h.role,content:h.content.slice(0,1000)}));return {...x,version:2,name:validName(x.name),device:!!local&&localStorage.getItem(deviceKey)==="yes"}}}catch{}return null}
let session=restoreSession()||{version:2,introduced:false,name:"",remember:true,device:false};rememberChat=session.remember!==false;
function saveSession(){try{const data=JSON.stringify({...session,history:history.slice(-MAX_HISTORY)});if(rememberChat)sessionStorage.setItem(sessionKey,data);else sessionStorage.removeItem(sessionKey);sessionStorage.removeItem(legacyKey);if(session.device&&rememberChat){localStorage.setItem(deviceKey,"yes");localStorage.setItem(sessionKey,data)}else{localStorage.removeItem(deviceKey);localStorage.removeItem(sessionKey)}}catch{}}
function setSession(x){session={...session,...x};rememberChat=session.remember!==false;saveSession()}
function forget(){lastResult=null;blobs.clear();history=[];currentIds=[];session={version:2,introduced:false,name:"",remember:true,device:false};rememberChat=true;try{sessionStorage.removeItem(sessionKey);sessionStorage.removeItem(legacyKey);localStorage.removeItem(sessionKey);localStorage.removeItem(deviceKey)}catch{}}
function readName(q){let t=String(q||"").trim();const match=t.match(/(?:^|[.!?]\s*|^no,?\s*|^actually,?\s*)(?:my name is |call me |i(?:'m| am) called |ang pangalan ko ay |ako si )([\p{L}\p{M}'’ -]{1,40})(?:[.!?,]|$)/iu);const short=t.match(/^I(?:'m| am) ([A-Z][\p{L}\p{M}'’-]*(?: [A-Z][\p{L}\p{M}'’-]*){0,2})[.!]?$/u);if(short)return validName(short[1]);if(match)return validName(match[1].replace(/\s+(?:and|but|po|please|and i).*$/i,""));if(!session.introduced&&!/\?|\d/.test(t)&&t.split(/\s+/).length<=2&&!/\b(?:collectives|marketing|creative|code|job|civic|app|portfolio|hello|hey|thanks|good|morning|evening|afternoon|help|project|design|campaign|business|website|web|brand|pricing|price|test|resume|recruitment)\b/i.test(t))return validName(t);return ""}
function contextHistory(q){const recent=history.slice(-16),older=history.slice(0,-16);const terms=new Set(q.toLowerCase().match(/[a-z]{3,}/g)||[]);const ranked=older.map((h,i)=>({h,i,score:(h.content.toLowerCase().match(/[a-z]{3,}/g)||[]).filter(w=>terms.has(w)).length+(h.role==="user"?1:0)})).filter(x=>x.h.role==="user").sort((a,b)=>b.score-a.score||b.i-a.i).slice(0,10).sort((a,b)=>a.i-b.i).map(x=>({role:"user",content:x.h.content.slice(0,300)}));return {recent:recent.map(h=>({role:h.role,content:h.content.slice(0,500)})),recalled:ranked}}
const ROOT="https://jl-universe-orbit-ai.collectives-preview-justine.workers.dev";
const status=t=>{const el=$('orbitLiveStatus');if(el)el.textContent=['Orbit ready','Speaking in Justine’s AI voice','Preparing Justine’s AI voice…'].includes(t)?'':t};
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
    if(!r.ok){
     let err;try{err=(await r.json()).error}catch{}
     throw Error(r.status===429?(err==='rate_limit'||err==='voice_busy'?'Voice cooldown':'Voice resting'):'Voice unavailable');
    }
    blob=await r.blob();if(!blob.type.startsWith('audio/'))throw Error('Voice unavailable');
    if(blobs.size>=16)blobs.delete(blobs.keys().next().value);blobs.set(result.answer,blob)
   }
   if(run!==serial)return;src=URL.createObjectURL(blob)
  }
  if(run!==serial)return;const player=audio=new Audio(src);player.onended=()=>{if(audio===player)stop()};player.onerror=()=>{if(audio===player){stop();status('My voice is unavailable right now, but we can keep chatting.')}};await player.play();if(run===serial)status('Speaking in Justine’s AI voice')
 }catch(e){if(run!==serial)return;stop();status(e.message==='Voice cooldown'?'Give my voice a moment. You can still chat.':e.message==='Voice resting'?'My voice is resting for now, but we can keep chatting.':'My voice is unavailable right now, but we can keep chatting.')}
}
document.addEventListener('jl:portrait-started',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
async function ask(q,selected){
 stop();busy=true;$('chatSend').disabled=true;$('chatForm').setAttribute('aria-busy','true');
 status('Thinking…');const request=new AbortController(),timer=setTimeout(()=>request.abort(),30000);
 try{
  const name=readName(q),first=!session.introduced;if(name)setSession({name,introduced:true});else if(first)setSession({introduced:true});const memory=contextHistory(q);
  const context=currentIds.length?currentIds:(typeof selected==='string'?[selected]:[]);
  const r=await fetch(ROOT+'/ask-v34',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:String(q).slice(0,400),context,history:memory.recent,remembered:memory.recalled,visitorName:session.name,nameChanged:!!name,selected:typeof selected==='string'?selected:null}),signal:request.signal,credentials:'omit',cache:'no-store'});
  if(!r.ok)throw Error(r.status===429?'Orbit is busy. Please try again shortly.':'Orbit is temporarily unavailable. Please try again.');
  const body=await r.json();
  if(body.policy!=='concierge-v34'||typeof body.answer!=='string'||!body.answer.trim()||body.answer.length>1200)throw Error('Orbit is temporarily unavailable. Please try again.');
  if(Array.isArray(body.ids)&&body.ids.length)currentIds=body.ids.slice(0,3);
  else if(body.key!=='fallback')currentIds=[];
  history.push({role:'user',content:String(q).slice(0,400)},{role:'assistant',content:body.answer.slice(0,600)});history=history.slice(-MAX_HISTORY);saveSession();status('Orbit ready');return body;
 }catch(e){status('Orbit unavailable');return {answer:e.name==='AbortError'?'Orbit took too long to respond. Please try again.':(e.message.startsWith('Orbit')?e.message:'Orbit is temporarily unavailable. Please try again.'),error:true}}
 finally{clearTimeout(timer);busy=false;$('chatSend').disabled=false;$('chatForm').removeAttribute('aria-busy')}
}
let lastResult=null;function attach(b,result){b.dataset.jl17='true';if(!result.error){lastResult=result;const button=document.createElement('button');button.type='button';button.className='v30-listen';button.textContent='Listen';button.setAttribute('aria-label','Play or stop this reply in Justine’s AI voice');button.onclick=()=>play(result,button);b.append(button);if(voice)play(result,button);window.JLOrbitPersonal?.afterReply?.(b,result)}requestAnimationFrame(()=>$('chatMessages').scrollTop=$('chatMessages').scrollHeight)}
function layout(){
 const panel=$('chatPanel'),form=$('chatForm'),messages=$('chatMessages'),shell=$('shell'),dock=form?.parentElement;
 if(!panel||!form||!dock||!shell)return;
 const composer=document.createElement('div');composer.className='jl20-composer';panel.insertBefore(composer,panel.querySelector('.chat-disclaimer'));
 const symbol=panel.querySelector('.assistant-symbol'),logo=$('v11SearchButton')?.querySelector('img');if(symbol&&logo){symbol.replaceChildren(logo.cloneNode(true))}
 const disclaimer=panel.querySelector('.chat-disclaimer');if(disclaimer){disclaimer.textContent='You’re talking to Orbit, Justine’s AI voice.'}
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
 const toggle=document.createElement('button');toggle.type='button';toggle.className='v30-voice';toggle.textContent='Voice on';toggle.setAttribute('aria-pressed','true');toggle.onclick=()=>{voice=!voice;toggle.textContent=voice?'Voice on':'Voice off';toggle.setAttribute('aria-pressed',String(voice));if(!voice)stop()};panel.querySelector('.chat-heading').insertBefore(toggle,$('closeChat'));const st=$('orbitLiveStatus');st.setAttribute('role','status');panel.insertBefore(st,panel.querySelector('.chat-disclaimer'));viewport();sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',layout,{once:true});else layout();

async function guide(id,button,inChat=false){if(!voice||busy||active)return false;try{const r=await fetch(ROOT+'/guide-v32',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id}),credentials:'omit',cache:'no-store'});if(!r.ok)return false;const body=await r.json();if(!body.voice||!body.answer)return false;if(!button.isConnected||document.hidden||busy||!window.JLOrbitPersonal?.guideAllowed?.())return false;if(inChat)lastResult=body;await play(body,button);return true}catch{return false}}
window.JLOrbitLive={ask,attach,recordGuide(text){if(typeof text==="string"&&text.trim()){history.push({role:"assistant",content:text.slice(0,600)});history=history.slice(-MAX_HISTORY);saveSession()}},replay(button){if(lastResult)play(lastResult,button)},remember(){},pending:()=>busy,session:()=>({...session,history:history.map(h=>({...h}))}),setSession,forget,stop,voiceEnabled:()=>voice,speaking:()=>!!active,guide};window.JLPrivateOrbit={stop,answer:orbitAnswer};
})();