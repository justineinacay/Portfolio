/* V26: optional device speech, explicit visitor intentions, session-only preferences. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const profiles={
 career:{label:'Career',prompt:"I'm a recruiter",answer:"Welcome. Let's focus on Justine's marketing leadership, professional experience and documented results. You can review his résumé or follow a guided career journey.",ids:['corporate','brand-kovatron','brand-chainsmoker']},
 client:{label:'Hire',prompt:"I'm a prospective client",answer:"Welcome. Let's look at work relevant to your business: marketing, branding, websites and product development. You can explore selected client projects and discuss your own project directly.",ids:['creative','project-ezam-tours-travel','code']},
 partner:{label:'Partner',prompt:"I'm interested in partnering",answer:"Welcome. Let's explore The Collectives, its divisions and the products connecting them. I can guide you through relevant ventures and collaboration opportunities.",ids:['orbit','job','project-nexus']},
 explorer:{label:'Explore',prompt:"I'm here to explore",answer:"Welcome. Let's explore the galaxy at your pace, from Orbit and Atmosphere SDK to the products across The Collectives.",ids:['orbit','project-atmosphere-sdk','project-habee']}
};
let profile=null;
const normalize=s=>String(s||'').toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim();
function choose(question){
 const q=normalize(question);
 if(['clear my visitor preference','reset my visitor preference'].includes(q)){profile=null;return {answer:'Your visitor preference has been cleared. We can explore any part of the portfolio.',ids:[],route:null}}
 for(const [route,p] of Object.entries(profiles)){
  if(q===normalize(p.prompt)||q===route+' journey'||(route==='career'&&q==='recruiter journey')){
   profile=route;return {answer:p.answer,ids:p.ids,route};
  }
 }
 return null;
}
function context(){return profile?{role:'user',content:'My explicitly selected visitor goal is '+profiles[profile].prompt+'. Tailor recommendations to that goal unless I ask otherwise.'}:null}
const paths={
 mic:'<path d="M12 15a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v7a3 3 0 0 0 3 3Z"/><path d="M19 11v1a7 7 0 0 1-14 0v-1m7 8v3m-4 0h8"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
 speak:'<path d="M11 5 6 9H3v6h3l5 4V5Zm5 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
 muted:'<path d="M11 5 6 9H3v6h3l5 4V5Zm5 4 6 6m0-6-6 6"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'}
function button(label,glyph,fn){const b=document.createElement('button');b.type='button';b.className='jl26-voice-control';b.setAttribute('aria-label',label);b.title=label;b.innerHTML=icon(glyph);b.addEventListener('click',fn);return b}
function init(){
 const panel=$('chatPanel'),form=$('chatForm'),question=$('chatQuestion'),messages=$('chatMessages'),status=$('orbitLiveStatus');
 if(!panel||!form||!question||!messages)return;
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const voiceEndpoint="https://jl-universe-orbit-ai.collectives-preview-justine.workers.dev/voice";
 let recognition=null,approved=false,readReplies=false,readButton,micButton,originalDraft='',player=null,request=null,audioUrl=null,serial=0; const replyAudio=new WeakMap();
 const announce=text=>{if(status)status.textContent=text};
 function haltSpeech(){serial++;request?.abort();request=null;if(player){player.pause();player=null}if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}}
 function haltMic(){
  const current=recognition;recognition=null;
  if(current)try{current.abort()}catch{}
  refreshMic();
 }
 function refreshMic(){if(!micButton)return;micButton.innerHTML=icon(recognition?'stop':'mic');micButton.setAttribute('aria-pressed',String(!!recognition));micButton.setAttribute('aria-label',recognition?'Stop listening':'Dictate a question');micButton.title=micButton.getAttribute('aria-label')}
 async function read(bubble,explicit=false){
  if((!readReplies&&!explicit)||panel.hidden||document.hidden||recognition||!bubble)return;
  const result=replyAudio.get(bubble);if(!result?.voice){announce('Cloned voice unavailable · text remains available');return}
  haltSpeech();const generation=serial;const controller=request=new AbortController();
  announce('Preparing Justine’s AI voice…');
  try{
   const r=await fetch(voiceEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:result.answer,token:result.voice}),signal:controller.signal});
   if(!r.ok)throw Error(r.status===429?'limit':'unavailable');
   const blob=await r.blob();if(generation!==serial||panel.hidden||document.hidden)return;
   audioUrl=URL.createObjectURL(blob);const a=player=new Audio(audioUrl);a.volume=.88;
   a.onended=()=>{if(player===a){haltSpeech();announce('AI connected')}};
   await a.play();if(generation===serial)announce('Speaking · Justine’s AI voice');
  }catch(e){if(generation!==serial)return;haltSpeech();announce(e.message==='limit'?'Voice limit reached · text remains available':'Cloned voice unavailable · text remains available')}
 }
 function attachVoice(bubble,result){
  if(!result?.voice){if(readReplies)announce('Cloned voice unavailable · text remains available');return}
  replyAudio.set(bubble,result);
  const play=button('Play this reply in Justine’s AI voice','speak',()=>read(bubble,true));
  play.style.marginTop='8px';bubble.append(play);
  if(readReplies)read(bubble);
 }
 readButton=button('Enable Justine’s AI voice','muted',()=>{
   readReplies=!readReplies;readButton.setAttribute('aria-pressed',String(readReplies));readButton.innerHTML=icon(readReplies?'speak':'muted');readButton.title=readReplies?'Mute spoken replies':'Enable Justine’s AI voice';readButton.setAttribute('aria-label',readButton.title);
   if(readReplies){const last=[...messages.querySelectorAll('.bubble.guide')].at(-1);if(last&&replyAudio.has(last))read(last);else announce('Cloned voice enabled for the next AI reply')}
   else{haltSpeech();announce('Spoken replies muted')}
 });readButton.setAttribute('aria-pressed','false');
 panel.querySelector('.chat-heading')?.insertBefore(readButton,$('closeChat'));
 window.JL26Voice={enabled:()=>readReplies,attach:attachVoice};
 if(Speech){
  micButton=button('Dictate a question','mic',()=>{
   if(recognition){try{recognition.stop()}catch{haltMic()}return}
   if(!approved){
    approved=window.confirm('Use your microphone to dictate a question? Your browser may process speech through its speech service. The transcript stays in the input until you press Send.');
    if(!approved)return;
   }
   haltSpeech();originalDraft=question.value;
   let instance;try{instance=new Speech();instance.lang=navigator.language||'en-US';instance.continuous=false;instance.interimResults=true;recognition=instance;
    instance.onstart=()=>{if(recognition===instance)announce('Listening…')};
    instance.onresult=event=>{if(recognition!==instance)return;let transcript='';for(let i=0;i<event.results.length;i++)transcript+=event.results[i][0].transcript+' ';question.value=(originalDraft+' '+transcript).trim().slice(0,400)};
    instance.onerror=event=>{if(recognition!==instance)return;recognition=null;refreshMic();announce(event.error==='not-allowed'?'Microphone permission denied · type instead':'Voice input unavailable · type instead')};
    instance.onend=()=>{if(recognition!==instance)return;recognition=null;refreshMic();announce('Review your question, then send')};
    instance.start();refreshMic();
   }catch{recognition=null;refreshMic();announce('Voice input unavailable · type instead')}
  });micButton.setAttribute('aria-pressed','false');form.insertBefore(micButton,$('chatSend'));
  form.addEventListener('submit',haltMic,true);
 }
 function sync(){if(panel.hidden){haltMic();haltSpeech();readReplies=false;if(readButton){readButton.setAttribute('aria-pressed','false');readButton.innerHTML=icon('muted');readButton.title='Enable Justine’s AI voice';readButton.setAttribute('aria-label',readButton.title)}}}
 new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){haltMic();haltSpeech()}});
 for(const name of ['jl:story-started','jl:portrait-started'])document.addEventListener(name,()=>{haltMic();haltSpeech()});
}
window.JL26=Object.freeze({choose,context,profiles,voiceEnabled:()=>window.JL26Voice?.enabled()||false,attachVoice:(bubble,result)=>window.JL26Voice?.attach(bubble,result)});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
