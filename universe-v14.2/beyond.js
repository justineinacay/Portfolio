/* JL Universe V17 — catalogue grounded guide, previews, adaptive defaults. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),data=window.JL_V9_DATA;
if(!data)return;
const norm=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const groups=Object.fromEntries(data.groups.map(g=>[g.id,g]));
const aliases={'brand-kovatron':['kovatron'],'brand-chainsmoker':['chainsmoker'],'brand-remoteline':['remoteline','remote line'],'brand-wbridges':['w bridges','wbridges'],'brand-autohub':['autohub','suzuki','morris garage','mg'],'brand-autoflare':['autoflare','jetour','dongfeng'],'project-atmosphere-sdk':['atmosphere'],'project-twinkle':['astra','twinkle'],'project-confetti-live':['confetti'],'project-diskart-e':['diskarte','diskart e'],'project-golden-teeth-ortho-dental-center':['golden teeth'],'project-ezam-tours-travel':['ezam'],'project-nexus':['nexus'],'project-orbit-ai':['orbit ai']};
const all=[...data.groups.map(g=>({...g,type:'Constellation',group:g.id,description:g.summary})),...data.projects.map(p=>({...p,type:'Project',description:p.definition})),...data.brands.map(b=>({...b,type:'Organization',group:'corporate',status:b.period})),...data.facts.map(f=>({...f,type:'Portfolio evidence'}))];
let last=null,queued=null,route=null;
function named(q,records=all){
 const matches=records.flatMap(r=>[norm(r.title),...(aliases[r.id]||[])].filter(x=>x.length>1&&(' '+q+' ').includes(' '+x+' ')).map(x=>({r,len:x.length})));
 return matches.sort((a,b)=>b.len-a.len)[0]?.r;
}
function context(){const selected=window.JL_V11_CONTEXT?.getState?.()?.selected;return all.find(r=>r.id===selected)||null}
function answer(question,records){
 const q=norm(question);route=null;
 const explicit=named(q,records);
 const inquiry=/\b(hire|contact|email|book|quote|discuss|collaborate)\b/.test(q)&&!explicit;
 if(inquiry&&/\b(contact|email|book|quote|discuss|hire)\b/.test(q))return null;
 if(!explicit&&/\b(recruiter|recruiters|employer|career journey|job interview|resume|cv)\b/.test(q)){route='career';return {text:'Start with Justine’s professional experience: current growth work, restaurant campaigns, automotive marketing and recruitment. The recruiter journey takes you through those records and credentials.',group:'corporate'}}
 if(!explicit&&/\b(client|clients|agency|marketing services|design services|website services)\b/.test(q)){route='client';return {text:'Explore the client journey for marketing, brand identity and website examples. The case studies distinguish documented work from results that have not been published.',group:'creative'}}
 if(!explicit&&/\b(partner|partners|collaborate|partnership)\b/.test(q)){route='partner';return {text:'The Collectives brings Job, Code, Creative and Civic together. The partner journey shows the divisions and Nexus, with links to the public portfolio records.',group:'orbit'}}
 const follow=/\b(it|this|that|its|the project|the website|more|status|live|launched|link)\b/.test(q);
 let r=explicit||((follow&&!/\b(where am i|what is this place)\b/.test(q))?(context()||last):null);
 if(r){last=r;queued=r.id;let text=[r.title,r.role||r.category||r.subtitle,r.description||r.definition].filter(Boolean).join('\n\n');
  const status=r.status||r.period;if(status)text+='\n\n'+(r.type==='Project'?'Portfolio status: ':'')+status+'.';
  if(/\b(website|link|live|launch|demo|try|visit|open)\b/.test(q)){if(r.id==='project-constellation')text+='\n\nOpen the Constellation HQ to explore the public walkthrough.';else text+=r.url?'\n\nA public website is linked in the story. A website is not proof that the full application is deployed.':'\n\nNo dedicated public website is recorded here.'}
  return {text,group:groups[r.group]?r.group:null,project:r.type==='Project'?r.id:null};
 }
 // Only use relevant catalogue records; no inferred accomplishments or private data.
 const words=q.split(' ').filter(w=>w.length>=4&&!['what','which','about','tell','show','does','have','justine','work','with','from','this','that','projects','project','portfolio'].includes(w));
 if(words.length&&/\b(recommend|examples|projects|built|products|experience|skills|show|find)\b/.test(q)){
  const matches=records.filter(r=>r.type==='Project'||r.type==='Organization').map(r=>({r,score:words.filter(w=>norm([r.title,r.category,r.description,r.role].join(' ')).includes(w)).length})).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,4);
  if(matches.length){last=matches[0].r;queued=last.id;return {text:'Relevant portfolio records:\n\n'+matches.map(({r})=>r.title+' — '+(r.role||r.category||r.status||r.type)).join('\n')+'\n\nOpen the first story for context and links.',group:last.group,project:last.type==='Project'?last.id:null}}
 }
 return null;
}
window.JL17Guide={answer};
const form=$('chatForm'),messages=$('chatMessages');
if(form&&messages){
 form.addEventListener('submit',()=>{queued=null;route=null;const q=norm($('chatQuestion').value);const r=named(q);if(r){last=r;queued=r.id}},true);
 new MutationObserver(()=>{
  const bubble=messages.lastElementChild;if(!bubble?.classList.contains('guide')||bubble.dataset.jl17)return;
  bubble.dataset.jl17='true';
  const attach=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);bubble.append(b)};
  if(queued&&!bubble.querySelector('button')){const id=queued;attach('View story',()=>{$('closeChat').click();window.JL_V14_ATLAS?.showRecord(id)})}
  if(route){const id=route;attach('Start journey',()=>{$('closeChat').click();window.JL_V14_ATLAS?.startRoute(id)})}
  queued=null;route=null;
 }).observe(messages,{childList:true});
 const suggestions=document.createElement('div');suggestions.className='jl17-suggestions';suggestions.setAttribute('aria-label','Suggested questions');
 function suggest(){
  suggestions.replaceChildren();
  const current=context();const prompts=current?['Tell me about '+current.title,'Is '+current.title+' available online?']:["I'm a recruiter", "I'm a prospective client", "I'm interested in partnering", "I'm here to explore"];
  for(const prompt of prompts){const b=document.createElement('button');b.type='button';b.textContent=prompt==="I'm a recruiter"?'Career':prompt==="I'm a prospective client"?'Hire':prompt==="I'm interested in partnering"?'Partner':prompt==="I'm here to explore"?'Explore':prompt.startsWith('Tell me about ')?'About this star':'Availability';b.title=prompt;b.setAttribute('aria-label',prompt);b.onclick=()=>{$('chatQuestion').value=prompt;form.requestSubmit()};suggestions.append(b)}
 }
 $('chatPanel').insertBefore(suggestions,messages);
 document.addEventListener('jl:universe-context',suggest);suggest();
}
// Keep presets/manual settings in the official Atmosphere host adapter. Only select
// an initial preference when neither the SDK nor native controls have a saved choice.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const slow=()=>reduced.matches||navigator.connection?.saveData||(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4);
function adaptive(){
 const choice=slow()?'eco':matchMedia('(pointer:coarse)').matches||innerWidth<850?'balanced':'cinematic';
 const b=document.querySelector('[data-jl-preset="'+choice+'"]');if(b){b.click();$('jl17Auto')?.setAttribute('data-choice',choice)}
}
function init(){
 const panel=$('atmosPanel');if(!panel)return;
 const auto=document.createElement('button');auto.id='jl17Auto';auto.type='button';auto.textContent='Auto select';auto.title='Select graphics quality for this device';auto.onclick=adaptive;
 panel.querySelector('.jl-atmos-presets')?.after(auto);
 try{if(!window.JL17HasVisualPrefs&&!localStorage.getItem('jl-universe.v17.initial')){adaptive();localStorage.setItem('jl-universe.v17.initial','1')}}catch{}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
window.JL17Catalogue=Object.freeze({version:17,projects:data.projects.length,organizations:data.brands.length,groups:data.groups.length,records:all.length});
})();
