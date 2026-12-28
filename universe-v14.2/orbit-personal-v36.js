(()=>{'use strict';
const $=id=>document.getElementById(id),api=()=>window.JLOrbitLive;
const m=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const b=(text,fn,cls='o32-btn')=>{const e=m('button',cls,text);e.type='button';e.addEventListener('click',fn);return e};
const trim=(x,n)=>String(x||'').replace(/\s+/g,' ').trim().slice(0,n);
const GUIDE={"how": "How are you doing today?", "ideas": "Share an idea you have been thinking about. I'd love to hear it.", "motivation": "What keeps you going when things get difficult?", "plan": "What is your plan for the next few months?", "goal": "What are you aiming to build or achieve? I'd love to hear what you're working on.", "stage": "Where are you in your plans right now? Are you exploring an idea, building something, or looking to grow?", "career": "Are you exploring professional collaboration or a recruitment opportunity? I can help you find the right next step.", "next": "What would make your next step easier?"};
const GUIDE_SEQUENCE=["how","ideas","motivation","plan","goal","stage","career","next"];
const panels=['atmosPanel','storyPanel','projectInquiry','v11ObservatoryPanel','v11PassportPanel','v11ConstellationMenu'];
let last=performance.now(),promptCount=0,promptShown=false,guideVoice=false,recognition=null,voiceConsent=false,voiceAuto=false,guideSpeaking=false,shownSummary=false,initialSession=null;
window.JLIdleLastActivity=last;
function summary(history){
 const questions=history.filter(x=>x.role==='user').map(x=>trim(x.content,120));
 const answers=history.filter(x=>x.role==='assistant').map(x=>trim(x.content,600));
 if(!questions.length)return '';
 const q=questions.slice(-2).map(x=>'“'+x+'”').join(' and ');
 const recent=answers.at(-1)||'';const first=recent.match(/[^.!?]+[.!?]+(?:\s|$)/)?.[0]||recent;
 return 'Last time, we discussed '+q+'. '+(first?trim(first,110):'Let’s continue.');
}
function bubble(text,role='guide'){const el=m('div','bubble '+role);el.append(m('span','',text));$('chatMessages').append(el);return el}
function openOrbit(){const shell=$('shell');shell.classList.add('v30-intro-dismissed');window.JL_V32_OPEN_ORBIT?.();if($('chatPanel').hidden){$('chatQuestion').focus();return false}return true}
function showIntro(){
 const state=api().session();$('chatForm').hidden=false;$('chatMessages').hidden=false;$('chatQuestion').placeholder=state.introduced?'Ask Orbit…':'Your name, or ask me anything…';
 if(!shownSummary)greet();
}
function greet(){
 const state=api().session(),log=$('chatMessages');log.replaceChildren();
 const name=state.name;
 if(state.history.length){const recap=summary(state.history);bubble((name?'Welcome back, '+name+'!':'Welcome back!')+(recap?' '+recap:''))}
 else bubble(name?'Welcome, '+name+'. What would you like to explore?':'Welcome. I’m Orbit. What should I call you?');
 shownSummary=true;requestAnimationFrame(()=>log.scrollTop=log.scrollHeight);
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
function canGuide(){const open=!$('chatPanel').hidden;return (open?api().voiceEnabled():guideVoice&&api().voiceEnabled())&&!document.hidden&&!api().pending()&&!recognition&&!$('chatQuestion')?.value.trim()&&!$('o33Menu')?.open&&!panels.some(id=>$(id)&&!$(id).hidden)&&!document.body.classList.contains('story-film')&&!document.body.classList.contains('portrait-playing')&&!document.querySelector('dialog[open]')}
function guideAllowed(){return guideSpeaking&&canGuide()}
function wake(){
 last=performance.now();window.JLIdleLastActivity=last;
}
function idleOK(){return document.visibilityState==='visible'&&$('shell').classList.contains('v30-intro-dismissed')&&!api().pending()&&!recognition&&!api().speaking()&&!$('chatQuestion')?.value.trim()&&!$('o33Menu')?.open&&!document.body.classList.contains('story-film')&&!document.body.classList.contains('portrait-playing')&&!document.querySelector('dialog[open]')&&!panels.some(id=>$(id)&&!$(id).hidden)&&!document.activeElement?.matches('textarea,select,[contenteditable=true],input:not(#chatQuestion)')}
function conversationPrompt(id){
 const text=GUIDE[id],el=bubble(text);api().recordGuide(text);requestAnimationFrame(()=>{$('chatMessages').scrollTop=$('chatMessages').scrollHeight});
 if(canGuide()){const listen=b('Listen',()=>{guideSpeaking=true;api().guide(id,listen,true).finally(()=>{if(!api().speaking())guideSpeaking=false})},'v30-listen');el.append(listen);guideSpeaking=true;api().guide(id,listen,true).finally(()=>{if(!api().speaking())guideSpeaking=false})}
}

function userActivity(e){wake();if(guideSpeaking&&!e.target?.closest?.('#o32Float')){guideSpeaking=false;api().stop()}}
function dismissPrompt(){const node=$('o32Float');if(node)node.hidden=true;if(guideSpeaking){api().stop();guideSpeaking=false}}
function floatPrompt(title,text,id){
 const node=$('o32Float');node.replaceChildren();node.hidden=false;
 const header=m('div','o32-float-header');header.append(m('strong','',title),b('×',()=>{dismissPrompt();promptCount=GUIDE_SEQUENCE.length;wake()},'o32-close'));header.lastElementChild.setAttribute('aria-label','Dismiss Orbit prompt');node.append(header,m('p','',text));
 const actions=m('div','o32-row');actions.append(b('Continue with Orbit',()=>{dismissPrompt();openOrbit();showIntro();$('chatQuestion').focus();if(id){const prompt=bubble(GUIDE[id]);api().recordGuide(GUIDE[id]);requestAnimationFrame(()=>{$('chatMessages').scrollTop=$('chatMessages').scrollHeight})}}));
 if(id){const listen=b('Listen',()=>{if(listen.textContent==='Stop'){guideSpeaking=false;api().stop();return}guideVoice=true;$('o32GuideVoice').checked=true;guideSpeaking=true;api().guide(id,listen)});actions.append(listen);if(canGuide()){guideSpeaking=true;api().guide(id,listen)}}
 node.append(actions)
}
function afterReply(el,result){
 $('chatQuestion').placeholder='Ask Orbit…';
 const latest=api().session().history.filter(h=>h.role==='user').at(-1)?.content||'';
 if(result.key==='service-inquiry'||/\b(?:send (?:an? )?inquiry|contact|email|book (?:a )?call|work together|hire you|recruit you|job offer|recruitment inquiry)\b/i.test(latest)){
 const type=/\b(?:recruit|job|role|hire you)\b/i.test(latest)?'recruitment':'professional';el.append(b('Open inquiry',()=>inquiry(type),'o33-inquiry'));
 }
}
function init(){
 const panel=$('chatPanel'),form=$('chatForm'),session=api()?.session();if(!panel||!form||!session)return;
 initialSession=session;
 const actions=m('details','o33-menu');actions.id='o33Menu';const menuTitle=m('summary','','');menuTitle.setAttribute('aria-label','Conversation history');menuTitle.title='Conversation history';menuTitle.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M3 12a9 9 0 1 1 2.7 6.4M3 7v5h5m4-5v5l3 2"/></svg>';actions.append(menuTitle);
 const drawer=m('div','o33-menu-body');const title=m('strong','o34-history-title','Conversation history');const transcript=m('div','o33-transcript');drawer.append(title,transcript);
 actions.addEventListener('toggle',()=>{if(!actions.open)return;transcript.replaceChildren();const records=api().session().history;if(!records.length)transcript.append(m('p','','No conversation yet.'));for(const h of records){const item=m('div','o32-history-line');item.append(m('strong','',h.role==='user'?'You':'Orbit'),m('p','',h.content));transcript.append(item)}transcript.scrollTop=transcript.scrollHeight});
 const inner=m('details','o34-settings');inner.append(m('summary','','Settings & inquiries'));drawer.append(inner);inner.append(b('Professional inquiry',()=>{actions.open=false;inquiry('professional')}),b('Recruitment inquiry',()=>{actions.open=false;inquiry('recruitment')}));
 const toggle=panel.querySelector('.v30-voice');if(toggle)inner.append(toggle);const replay=b('Listen to last reply',()=>api().replay(replay));inner.append(replay);
 const persist=m('label','o32-check'),device=m('input');device.type='checkbox';device.checked=!!session.device;device.addEventListener('change',()=>{if(device.checked&&!confirm('Remember your name and conversation on this browser, even after closing it? You can clear it anytime. Recent context is sent to the AI service when you ask a question.')){device.checked=false;return}api().setSession({device:device.checked,remember:true})});persist.append(device,document.createTextNode('Remember on this device'));inner.append(persist);
 const voiceLine=m('label','o32-check'),auto=m('input');auto.type='checkbox';auto.addEventListener('change',()=>voiceAuto=auto.checked);voiceLine.append(auto,document.createTextNode('Send voice questions automatically'));inner.append(voiceLine);
 const lang=m('select');lang.id='o32Language';lang.setAttribute('aria-label','Voice input language');for(const [value,label] of [['en-PH','English'],['fil-PH','Filipino / Taglish']]){const op=m('option','',label);op.value=value;lang.append(op)}inner.append(lang);
 inner.append(b('Clear conversation',()=>{if(api().pending())return;if(!confirm('Clear your name and conversation from this browser?'))return;stopMic();api().stop();api().forget();device.checked=false;shownSummary=false;greet();showIntro();actions.open=false}),m('p','o33-privacy','Recent chat context is sent to the AI service. Keep sensitive information private. Conversation memory stays in this browser.'));actions.append(drawer);form.prepend(actions);
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&actions.open){e.stopPropagation();actions.open=false;menuTitle.focus()}},true);
 const micBtn=b('',mic,'o32-mic');micBtn.id='o32Mic';micBtn.setAttribute('aria-label','Speak a question');micBtn.setAttribute('aria-pressed','false');micBtn.title='Speak a question';micBtn.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-3 0h6"/></svg>';form.insertBefore(micBtn,$('chatSend'));
 const micStatus=m('div','o32-status');micStatus.id='o32MicStatus';micStatus.setAttribute('role','status');panel.insertBefore(micStatus, panel.querySelector('.chat-disclaimer'));$('chatQuestion').addEventListener('input',()=>{if(!recognition)micStatus.textContent=''})
 form.addEventListener('submit',e=>{actions.open=false;promptCount=0;wake();if(!shownSummary){openOrbit();showIntro()}if(recognition){e.preventDefault();e.stopImmediatePropagation();try{recognition.stop()}catch{stopMic()} }},true);
 let wasOpen=false;const observe=()=>{const now=!panel.hidden;if(now&&!wasOpen){dismissPrompt();showIntro();wasOpen=true}else if(!now&&wasOpen){wasOpen=false;stopMic();form.hidden=false;wake()}};new MutationObserver(observe).observe(panel,{attributes:true,attributeFilter:['hidden']});
 const welcome=m('div','o34-welcome',session.name?'Welcome back, '+session.name+'.':'Welcome. I’m Orbit.');welcome.id='o34Welcome';welcome.setAttribute('role','status');form.parentElement.prepend(welcome);
 const dismissWelcome=()=>{welcome.hidden=true};
 if(session.history.length)welcome.hidden=true;
 form.addEventListener('focusin',e=>{if(e.target===$('chatQuestion'))dismissWelcome()});
 const shell=$('shell');let welcomeStarted=false;const welcomeSync=()=>{if(!welcomeStarted&&shell.classList.contains('v30-intro-dismissed')){welcomeStarted=true;setTimeout(dismissWelcome,7500)}if(!panel.hidden)dismissWelcome()};
 new MutationObserver(welcomeSync).observe(shell,{attributes:true,attributeFilter:['class','data-orbit-open']});welcomeSync();
 const float=m('aside','o32-float');float.id='o32Float';float.hidden=true;float.setAttribute('role','region');float.setAttribute('aria-label','Orbit guide');$('shell').append(float);
 for(const id of panels){const node=$(id);if(node)new MutationObserver(()=>{if(!node.hidden){dismissPrompt();wake()}}).observe(node,{attributes:true,attributeFilter:['hidden']})}
 const atmosphere=$('atmosPanel');if(atmosphere){
  const controls=m('section','o32-atmos');controls.append(m('h3','','Orbit and idle motion'));
  const cam=m('input');cam.type='checkbox';cam.checked=true;const cLab=m('label','o32-check');cLab.append(cam,document.createTextNode('Continuous cinematic camera'));cam.addEventListener('change',()=>{$('shell').dataset.idleCamera=cam.checked?'on':'off';wake()});
  const talk=m('input');talk.type='checkbox';talk.id='o32GuideVoice';talk.checked=false;const tLab=m('label','o32-check');tLab.append(talk,document.createTextNode('Speak idle prompts while exploring'));talk.addEventListener('change',()=>{guideVoice=talk.checked;if(!guideVoice)dismissPrompt();wake()});
  const prompts=m('input');prompts.type='checkbox';prompts.checked=true;const pLab=m('label','o32-check');pLab.append(prompts,document.createTextNode('Continue conversation during silence'));prompts.addEventListener('change',()=>{promptShown=!prompts.checked;if(!prompts.checked)dismissPrompt();wake()});
  controls.append(cLab,pLab,tLab);atmosphere.append(controls);
 }
 for(const type of ['pointerdown','pointermove','wheel','keydown','focusin','touchstart'])document.addEventListener(type,userActivity,{passive:true});
 document.addEventListener('visibilitychange',()=>{wake();if(document.hidden){stopMic();dismissPrompt()}});
 for(const type of ['jl:story-started','jl:portrait-started'])document.addEventListener(type,()=>{stopMic();dismissPrompt();wake()});
 // Conversational nudges only after silence, not while reading a section, typing, dictating or listening.
 // A bounded round of prompts, then quiet until the visitor actually sends a new question.
 function idleTick36(){
  if(promptShown||promptCount>=GUIDE_SEQUENCE.length||!idleOK()||performance.now()-last<(promptCount===0?30000:55000))return;
  const id=GUIDE_SEQUENCE[promptCount++];if(!$('chatPanel').hidden)conversationPrompt(id);else floatPrompt('Orbit',GUIDE[id],id);wake()
 }
 setInterval(idleTick36,1800);
 // A refresh in the same tab offers the conversation recap even before a new question is sent.
 if(initialSession.introduced&&initialSession.history.length)setTimeout(()=>{if(!$('chatPanel').hidden||document.hidden||document.body.classList.contains('story-film')||document.body.classList.contains('portrait-playing'))return;floatPrompt(initialSession.name?'Welcome back, '+initialSession.name+'!':'Welcome back!',summary(initialSession.history),null)},850);
 observe();
}
window.JLOrbitPersonal={afterReply,guideAllowed,summary};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
