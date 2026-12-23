/* Live Orbit: bounded, in-memory context; no API credentials in the browser. */
(()=>{
'use strict';
const ENDPOINT='https://jl-universe-orbit-ai.collectives-preview-justine.workers.dev/ask';
const $=id=>document.getElementById(id),data=window.JL_V9_DATA;
const records=new Map([...data.groups,...data.projects,...data.brands,...data.facts].map(r=>[r.id,r]));
// Collapse a project, summary fact and constellation with the same public name.
const nameKey=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g,' ').replace(/^(the|a|an)\s+/,'').replace(/\s+/g,' ').trim();
const canonicalNames=new Map();
for(const r of records.values()){const key=nameKey(r.title);if(key&&!canonicalNames.has(key))canonicalNames.set(key,r.id)}
const canonical=id=>canonicalNames.get(nameKey(records.get(id)?.title))||id;
function distinct(ids){return [...new Set((Array.isArray(ids)?ids:[]).filter(id=>records.has(id)).map(canonical))].slice(0,3)}
const history=[];let busy=false;
function status(text){const node=$('orbitLiveStatus');if(node)node.textContent=text}
function remember(question,answer){history.push({role:'user',content:question.slice(0,400)},{role:'assistant',content:answer.slice(0,500)});if(history.length>6)history.splice(0,history.length-6)}
async function ask(question,selected){
 if(busy)return null;
 const tailored=window.JL26?.choose(question);if(tailored){remember(question,tailored.answer);status("Personalized guide");return tailored}
 // Simple factual lookups are answered directly from the published catalogue.
 // Broader questions and follow-ups still use live conversational AI.
 const exact=question.trim().match(/^(?:tell me about|what is|what are|explain)\s+(.+?)[?.!]*$/i);
 const record=exact&&records.get(canonicalNames.get(nameKey(exact[1])));
 if(record&&!window.JL26?.voiceEnabled?.()){
  const group=data.groups.find(g=>g.id===record.group);
  const description=record.definition||record.summary||record.description;
  if(description){
   const answer=record.title+(group?' belongs to '+group.title+'. ':'. ')+description+(record.definition&&record.status?' Current status: '+record.status+'.':'');
   remember(question,answer);status('Portfolio record');return {answer,ids:[record.id],route:null};
  }
 }
 busy=true;$('chatSend').disabled=true;$('chatForm').setAttribute('aria-busy','true');status('Thinking…');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
 try{
  const r=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,selected:records.has(selected)?selected:null,history:window.JL26?.context()? [window.JL26.context(),...history.slice(-5)]:history}),signal:controller.signal,credentials:'omit',cache:'no-store'});
  if(!r.ok)throw Error(r.status===429?'limit':'unavailable');
  const answer=await r.json();
  if(answer.source!=='ai'||typeof answer.answer!=='string'||!answer.answer.trim())throw Error('invalid');
  remember(question,answer.answer);status('AI connected');
  return {answer:answer.answer.slice(0,1600),ids:distinct(answer.ids),voice:answer.voice||null,route:['career','client','partner','explorer'].includes(answer.route)?answer.route:null};
 }catch(e){status(e.message==='limit'?'Catalogue guide · AI limit reached':'Catalogue guide · AI unavailable');return null}
 finally{clearTimeout(timer);busy=false;$('chatSend').disabled=false;$('chatForm').removeAttribute('aria-busy')}
}
function attach(bubble,result){
 if(!bubble)return;bubble.dataset.jl17='true';
 const actions=document.createElement('div');actions.className='jl20-orbit-actions';
 function button(label,fn,cls){const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.onclick=fn;return b}
 for(const id of distinct(result.ids)){
  const r=records.get(id),row=document.createElement('div');row.className='jl20-orbit-row';
  const explore=button(r.title,()=>{$('closeChat').click();window.JL_V14_ATLAS?.showRecord(id)},'jl20-orbit-explore');explore.setAttribute('aria-label','Explore '+r.title);explore.title='Explore '+r.title;row.append(explore);
  if(window.JL19){const locate=button('',()=>window.JL19.navigate(id),'jl20-orbit-locate');
   locate.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></svg>';
   locate.title='Locate '+r.title;locate.setAttribute('aria-label',locate.title);row.append(locate)}
  actions.append(row);
 }
 if(result.route)actions.append(button('Start guided journey',()=>{$('closeChat').click();result.route==='career'&&window.JL19?window.JL19.career():window.JL_V14_ATLAS?.startRoute(result.route)},'jl20-orbit-explore'));
 if(actions.childElementCount)bubble.append(actions);
 window.JL26?.attachVoice?.(bubble,result);
 requestAnimationFrame(()=>{const messages=$('chatMessages');if(messages)messages.scrollTop=messages.scrollHeight});
}
// Move the actual existing form, preserving its listeners and draft, into the chat.
function layout(){
 const panel=$('chatPanel'),form=$('chatForm'),messages=$('chatMessages'),shell=$('shell'),dock=form?.parentElement;
 if(!panel||!form||!dock||!shell)return;
 const composer=document.createElement('div');composer.className='jl20-composer';panel.insertBefore(composer,panel.querySelector('.chat-disclaimer'));
 const symbol=panel.querySelector('.assistant-symbol'),logo=$('v11SearchButton')?.querySelector('img');if(symbol&&logo){symbol.replaceChildren(logo.cloneNode(true))}
 const disclaimer=panel.querySelector('.chat-disclaimer');if(disclaimer){disclaimer.textContent='AI via Cloudflare. Optional voice uses ElevenLabs, an AI clone of Justine. Avoid sharing sensitive information.'}
 function sync(){
  const open=!panel.hidden;shell.toggleAttribute('data-orbit-open',open);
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
 viewport();sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',layout,{once:true});else layout();
window.JLOrbitLive={ask,attach,remember,pending:()=>busy};
})();
