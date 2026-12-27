(()=>{'use strict';
const $=id=>document.getElementById(id),api=()=>window.JLOrbitLive;
const m=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const b=(text,fn,cls='o32-btn')=>{const e=m('button',cls,text);e.type='button';e.addEventListener('click',fn);return e};
const trim=(x,n)=>String(x||'').replace(/\s+/g,' ').trim().slice(0,n);
const GUIDE={goal:"What are you aiming to build or achieve? I'd love to hear what you're working on.",stage:"Where are you in your plans right now? Are you exploring an idea, building something, or looking to grow?",career:"Are you exploring professional collaboration or a recruitment opportunity? I can help you find the right next step."};
const panels=['atmosPanel','storyPanel','projectInquiry','v11ObservatoryPanel','v11PassportPanel','v11ConstellationMenu'];
let last=performance.now(),promptCount=0,promptShown=false,guideVoice=false,recognition=null,voiceConsent=false,voiceAuto=false,guideSpeaking=false,shownSummary=false,initialSession=null;
window.JLIdleLastActivity=last;
function summary(history){
 const questions=history.filter(x=>x.role==='user').map(x=>trim(x.content,120));
 const answers=history.filter(x=>x.role==='assistant').map(x=>trim(x.content,600));
 if(!questions.length)return '';
 const q=questions.slice(-2).map(x=>'“'+x+'”').join(' and ');
 const recent=answers.at(-1)||'';const first=recent.match(/[^.!?]+[.!?]+(?:\s|$)/)?.[0]||recent;
 return 'Last time, you asked '+q+'. '+(first?'We discussed: '+trim(first,170):'Let’s continue where we left off.');
}
function bubble(text,role='guide'){const el=m('div','bubble '+role);el.append(m('span','',text));$('chatMessages').append(el);return el}
function openOrbit(){const shell=$('shell');shell.classList.add('v30-intro-dismissed');window.JL_V32_OPEN_ORBIT?.();if($('chatPanel').hidden){$('chatQuestion').focus();return false}return true}
function showIntro(){
 const node=$('o32Intro'),session=api().session();
 node.hidden=session.introduced;$('chatForm').hidden=!session.introduced;$('chatMessages').hidden=!session.introduced;
 $('o32MicStatus').hidden=!session.introduced;$('o32Actions').hidden=!session.introduced;$('o32VoiceOptions').hidden=!session.introduced;
 if(!session.introduced){$('chatMessages').replaceChildren();$('o32Name').focus({preventScroll:true})}
 else if(!$('chatMessages').children.length){greet()}
}
function greet(){
 const state=api().session(),name=state.name,log=$('chatMessages');
 log.replaceChildren();bubble(state.history.length?(name?'Welcome back, '+name+'!':'Welcome back!'):(name?'Welcome, '+name+'! I’m Orbit, Justine’s AI voice. What brings you here today?':'Welcome! I’m Orbit, Justine’s AI voice. What brings you here today?'));
 if(state.history.length){
  const s=summary(state.history);if(s)bubble(s);
  const details=m('details','o32-history');details.append(m('summary','','Recent conversation'));
  for(const h of state.history){const item=m('div','o32-history-line');item.append(m('strong','',h.role==='user'?'You':'Orbit'),m('p','',h.content));details.append(item)}
  log.append(details);
 }
 shownSummary=true;requestAnimationFrame(()=>log.scrollTop=log.scrollHeight);
}
function finishIntro(skip=false){
 const name=skip?'':trim($('o32Name').value,40);
 if(!skip&&!name){$('o32Name').focus();return}
 api().setSession({introduced:true,name,remember:$('o32Remember').checked});
 showIntro();greet();$('chatQuestion').focus({preventScroll:true})
}
function inquiry(kind){
 const state=api().session(),apiForm=window.JL_V11_PROJECT_INQUIRY;
 if(!apiForm){location.href='mailto:justineluisinacay@gmail.com?subject='+encodeURIComponent(kind==='recruitment'?'Recruitment inquiry':'Professional inquiry');return}
 apiForm.open();
 // Existing draft wins. Consent and submission are always visitor-controlled.
 const fields={inquiryName:state.name||'',inquiryType:kind==='recruitment'?'Recruitment or career opportunity':'Business or partnership',inquiryTitle:kind==='recruitment'?'Recruitment inquiry':'Professional inquiry'};
 for(const [id,val] of Object.entries(fields)){const el=$(id);if(el&&!el.value&&val){el.value=val;el.dispatchEvent(new Event('input',{bubbles:true}))}}
 const story=$('inquiryStory');
 if(story&&!story.value){story.placeholder=kind==='recruitment'?'Tell Justine about the role, company and next steps.':'Tell Justine about your project, goal and where you need help.'}
 // No transcript is copied or sent without a visitor pressing the explicit button.
 if(story&&state.history.length&&!$('o32UseSummary')){
  const use=b('Use recent chat summary',()=>{const s=summary(api().session().history);if(!s)return;if(story.value&&!confirm('Append the recent chat summary to your inquiry?'))return;story.value=trim((story.value?story.value+'\n\n':'')+s,6000);story.dispatchEvent(new Event('input',{bubbles:true}));story.focus()});use.id='o32UseSummary';story.parentElement.append(use)
 }
}
function stopMic(){const rec=recognition;recognition=null;try{rec?.abort()}catch{};const el=$('o32Mic');if(el){el.setAttribute('aria-pressed','false');el.title='Speak a question';el.setAttribute('aria-label','Speak a question')}}
function mic(){
 const input=$('chatQuestion'),Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!api().session().introduced){openOrbit();showIntro();return}
 if(recognition){try{recognition.stop()}catch{stopMic()}return}
 if(!Speech){$('o32MicStatus').textContent='Voice input is not supported by this browser. You can still type your question.';return}
 if(!voiceConsent){
  if(!confirm('Allow voice input? Your browser speech service may process the microphone audio. You can review the transcript before sending, or enable automatic sending below.'))return;voiceConsent=true;
 }
 if(!openOrbit())return;api().stop();wake();
 let rec;try{rec=new Speech()}catch{$('o32MicStatus').textContent='Microphone unavailable. Type your question instead.';return}
 let final='',base=input.value.trim();recognition=rec;rec.lang=$('o32Language').value;rec.interimResults=true;rec.continuous=false;
 $('o32Mic').setAttribute('aria-pressed','true');$('o32Mic').title='Stop recording';$('o32Mic').setAttribute('aria-label','Stop recording');$('o32MicStatus').textContent='Listening…';
 rec.onresult=e=>{if(recognition!==rec)return;let interim='';final='';for(let i=0;i<e.results.length;i++){const part=e.results[i][0].transcript;if(e.results[i].isFinal)final+=' '+part;else interim+=' '+part}input.value=trim([base,final,interim].join(' '),400)};
 rec.onerror=e=>{if(recognition!==rec)return;stopMic();$('o32MicStatus').textContent=e.error==='not-allowed'?'Microphone permission declined. You can type instead.':'Could not transcribe. You can type or try again.'};
 rec.onend=()=>{if(recognition!==rec)return;recognition=null;$('o32Mic').setAttribute('aria-pressed','false');$('o32Mic').setAttribute('aria-label','Speak a question');$('o32Mic').title='Speak a question';if(final.trim()){input.value=trim([base,final].join(' '),400);$('o32MicStatus').textContent='Transcript ready.';if(voiceAuto&&!api().pending())$('chatForm').requestSubmit();else input.focus()}else $('o32MicStatus').textContent='No speech detected. Try again or type.'};
 try{rec.start()}catch{stopMic();$('o32MicStatus').textContent='Microphone unavailable.'}
}
function canGuide(){return guideVoice&&!document.hidden&&!api().pending()&&!recognition&&$('chatPanel').hidden&&!panels.some(id=>$(id)&&!$(id).hidden)&&!document.body.classList.contains('story-film')&&!document.body.classList.contains('portrait-playing')&&!document.querySelector('dialog[open]')}
function guideAllowed(){return guideSpeaking&&canGuide()}
function wake(){
 last=performance.now();window.JLIdleLastActivity=last;
}
function idleOK(){return document.visibilityState==='visible'&&$('shell').classList.contains('v30-intro-dismissed')&&!api().pending()&&!recognition&&!api().speaking()&&!document.body.classList.contains('story-film')&&!document.body.classList.contains('portrait-playing')&&!document.querySelector('dialog[open]')&&!panels.some(id=>$(id)&&!$(id).hidden)&&!document.activeElement?.matches('input,textarea,select,[contenteditable=true],button:focus-visible,a:focus-visible')&&$('chatPanel').hidden}
function userActivity(e){wake();if(guideSpeaking&&!e.target?.closest?.('#o32Float')){guideSpeaking=false;api().stop()}}
function dismissPrompt(){const node=$('o32Float');if(node)node.hidden=true;if(guideSpeaking){api().stop();guideSpeaking=false}}
function floatPrompt(title,text,id){
 const node=$('o32Float');node.replaceChildren();node.hidden=false;
 const header=m('div','o32-float-header');header.append(m('strong','',title),b('×',()=>{dismissPrompt();wake()},'o32-close'));header.lastElementChild.setAttribute('aria-label','Dismiss Orbit prompt');node.append(header,m('p','',text));
 const actions=m('div','o32-row');actions.append(b('Continue with Orbit',()=>{dismissPrompt();openOrbit();showIntro();if(api().session().introduced)$('chatQuestion').focus()}));
 if(id){const listen=b('Listen',()=>{if(listen.textContent==='Stop'){guideSpeaking=false;api().stop();return}guideVoice=true;$('o32GuideVoice').checked=true;guideSpeaking=true;api().guide(id,listen)});actions.append(listen);if(canGuide()){guideSpeaking=true;api().guide(id,listen)}}
 node.append(actions)
}
function afterReply(bubble,result){
 const history=api().session().history;
 const latest=history.filter(h=>h.role==='user').at(-1)?.content||'';
 if(/\b(?:hire|recruit|job|role|resume|recruitment|candidate|interview|career|position)\b/i.test(latest)){bubble.append(b('Recruitment inquiry',()=>inquiry('recruitment')))}
 else if(/\b(?:build|website|app|campaign|business|work together|collaborate|project|quotation|pricing|hire|contact|marketing|partnership)\b/i.test(latest)){bubble.append(b('Discuss your project',()=>inquiry('professional')))}
}
function init(){
 const panel=$('chatPanel'),form=$('chatForm'),session=api()?.session();if(!panel||!form||!session)return;
 initialSession=session;
 const intro=m('section','o32-intro');intro.id='o32Intro';intro.hidden=true;
 intro.append(m('h3','','Before we start'),m('p','','What should I call you?'));
 const input=m('input','o32-name');input.id='o32Name';input.type='text';input.maxLength=40;input.autocomplete='given-name';input.placeholder='Your first name';input.setAttribute('aria-label','Your first name');intro.append(input);
 const lab=m('label','o32-check');const keep=m('input');keep.type='checkbox';keep.id='o32Remember';keep.checked=true;lab.append(keep,document.createTextNode('Remember this conversation in this browser tab'));intro.append(lab);
 const introButtons=m('div','o32-row');introButtons.append(b('Continue',()=>finishIntro()),b('Continue without name',()=>finishIntro(true)));intro.append(introButtons);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();finishIntro()}});
 panel.insertBefore(intro,$('chatMessages'));
 const actions=m('div','o32-actions');actions.id='o32Actions';actions.append(b('Professional inquiry',()=>inquiry('professional')),b('Recruitment inquiry',()=>inquiry('recruitment')),b('Clear chat',()=>{if(api().pending()){alert('Please wait for Orbit’s reply before clearing the conversation.');return}if(!confirm('Clear your name and conversation from this tab?'))return;stopMic();api().stop();api().forget();$('chatMessages').replaceChildren();$('o32Name').value='';$('chatQuestion').value='';shownSummary=false;showIntro()}));panel.insertBefore(actions,panel.querySelector('.chat-disclaimer'));
 const options=m('details','o32-options');options.id='o32VoiceOptions';options.append(m('summary','','Voice settings'));
 const voiceLine=m('label','o32-check'),auto=m('input');auto.type='checkbox';auto.addEventListener('change',()=>voiceAuto=auto.checked);voiceLine.append(auto,document.createTextNode('Send voice questions automatically'));
 const lang=m('select');lang.id='o32Language';lang.setAttribute('aria-label','Voice input language');for(const [value,label] of [['en-PH','English'],['fil-PH','Filipino / Taglish']]){const op=m('option','',label);op.value=value;lang.append(op)}options.append(voiceLine,lang);panel.insertBefore(options,panel.querySelector('.chat-disclaimer'));
 const micBtn=b('',mic,'o32-mic');micBtn.id='o32Mic';micBtn.setAttribute('aria-label','Speak a question');micBtn.setAttribute('aria-pressed','false');micBtn.title='Speak a question';micBtn.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-3 0h6"/></svg>';form.insertBefore(micBtn,$('chatSend'));
 const micStatus=m('div','o32-status');micStatus.id='o32MicStatus';micStatus.setAttribute('role','status');panel.insertBefore(micStatus, panel.querySelector('.chat-disclaimer'));
 form.addEventListener('submit',e=>{if(!api().session().introduced){e.preventDefault();e.stopImmediatePropagation();openOrbit();showIntro();return}if(recognition){e.preventDefault();e.stopImmediatePropagation();try{recognition.stop()}catch{stopMic()} }},true);
 let wasOpen=false;const observe=()=>{const now=!panel.hidden;if(now&&!wasOpen){dismissPrompt();if(!api().session().introduced)showIntro();else if(!shownSummary){greet();showIntro()}else showIntro();wasOpen=true}else if(!now&&wasOpen){wasOpen=false;stopMic();form.hidden=false;wake()}};new MutationObserver(observe).observe(panel,{attributes:true,attributeFilter:['hidden']});
 const float=m('aside','o32-float');float.id='o32Float';float.hidden=true;float.setAttribute('role','region');float.setAttribute('aria-label','Orbit guide');$('shell').append(float);
 const atmosphere=$('atmosPanel');if(atmosphere){
  const controls=m('section','o32-atmos');controls.append(m('h3','','Orbit and idle motion'));
  const cam=m('input');cam.type='checkbox';cam.checked=true;const cLab=m('label','o32-check');cLab.append(cam,document.createTextNode('Slow idle camera movement'));cam.addEventListener('change',()=>{$('shell').dataset.idleCamera=cam.checked?'on':'off';wake()});
  const talk=m('input');talk.type='checkbox';talk.id='o32GuideVoice';talk.checked=false;const tLab=m('label','o32-check');tLab.append(talk,document.createTextNode('Speak occasional idle guide prompts'));talk.addEventListener('change',()=>{guideVoice=talk.checked;if(!guideVoice)dismissPrompt();wake()});
  const prompts=m('input');prompts.type='checkbox';prompts.checked=true;const pLab=m('label','o32-check');pLab.append(prompts,document.createTextNode('Show idle guide prompts'));prompts.addEventListener('change',()=>{promptShown=!prompts.checked;if(!prompts.checked)dismissPrompt();wake()});
  controls.append(cLab,pLab,tLab);atmosphere.append(controls);
 }
 for(const type of ['pointerdown','pointermove','wheel','keydown','focusin','touchstart'])document.addEventListener(type,userActivity,{passive:true});
 document.addEventListener('visibilitychange',()=>{wake();if(document.hidden){stopMic();dismissPrompt()}});
 for(const type of ['jl:story-started','jl:portrait-started'])document.addEventListener(type,()=>{stopMic();dismissPrompt();wake()});
 // At most two idle prompts per page visit; do not open the chat or mic on their behalf.
 setInterval(()=>{if(promptShown||promptCount>=2||!idleOK()||!float.hidden||performance.now()-last<(promptCount===0?30000:90000))return;const id=promptCount===0?'goal':'stage';promptCount++;floatPrompt('Orbit',GUIDE[id],id);wake()},1800);
 // A refresh in the same tab offers the conversation recap even before a new question is sent.
 if(initialSession.introduced&&initialSession.history.length)setTimeout(()=>{if(!$('chatPanel').hidden||document.hidden||document.body.classList.contains('story-film')||document.body.classList.contains('portrait-playing'))return;floatPrompt(initialSession.name?'Welcome back, '+initialSession.name+'!':'Welcome back!',summary(initialSession.history),null)},850);
 observe();
}
window.JLOrbitPersonal={afterReply,guideAllowed,summary};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
