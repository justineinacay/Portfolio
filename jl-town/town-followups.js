/* Optional quests offered by town characters after a completed adventure. */
(()=>{
const quests=[
  {
    id:'audience-fit',giver:'professor',title:'Find the audience fit',source:'campaign',room:'skills',
    matches:['audience','right people','business outcome'],
    prompt:'The client can fund one test. The ad gets plenty of clicks, but only a few prospects have the need the service solves. What should you test?',
    options:['An offer for people with that need, measured by qualified inquiries','A broader audience, measured by the cheapest clicks'],
    feedback:'A tighter test connects the audience to the actual business goal. Click cost is useful context once you know who is responding.'
  },
  {
    id:'offer-pressure',giver:'professor',title:'Put the offer under pressure',source:'cafe',room:'skills',
    matches:['with the offer','capacity','simpler'],
    prompt:'The café can serve twenty bundles each afternoon. How would you phrase an offer that can survive a busy launch?',
    options:['Promise bundles whenever customers arrive, then adjust if stock runs out','Name the bundle, pickup window and limited batch in the offer'],
    feedback:'A clear window and batch limit let customers act on a promise the café can keep.'
  },
  {
    id:'portfolio-route',giver:'guide',title:'A shortcut for a busy visitor',source:'campaign',also:'warmup',room:'contact',
    matches:['explore nearby','brand’s story'],
    prompt:'A visitor has five minutes and asks to see how Justine’s work performed. What route would the Scout recommend?',
    options:['Ask them to visit every room in the default order','Point them to the Campaign Arena, then suggest one relevant case study'],
    feedback:'Start where the visitor can answer their question, then offer one stop for context.'
  },
  {
    id:'cafe-directions',giver:'guide',title:'Directions for the café launch',source:'cafe',room:'contact',
    matches:['back to the quest','walk-ins'],
    prompt:'A first-time visitor wants the afternoon bundle. The café is easy to miss from the main road. What should the Scout put on the notice?',
    options:['The café location, the time window and how to claim the bundle','An oversized photo with a general invitation to visit town'],
    feedback:'Directions, timing and the next action give a new visitor enough information to use the offer.'
  },
  {
    id:'visitor-fit',giver:'job',title:'Find the afternoon regulars',source:'cafe',room:'skills',
    matches:['walk-ins','based on the audience'],
    prompt:'The café has empty seats between 2 and 5 p.m. Which audience would you invite for the first test?',
    options:['People across the city who follow café accounts','People who work nearby and can take a short afternoon break'],
    feedback:'The nearby audience can act during the quiet window. That makes it a better test of repeat visits.'
  },
  {
    id:'lead-fit',giver:'job',title:'Sort two new inquiries',source:'campaign',room:'experience',
    matches:['business find the right people','audience','after the response'],
    prompt:'Two prospects respond. One wants a quote for a service the client offers next month. The other clicked for free advice on a different service. Who gets the first sales call?',
    options:['The prospect with a matching need and timeline','The prospect who clicked the most links'],
    feedback:'Prioritize fit and timing. Engagement can help guide follow-up after you understand what the person needs.'
  },
  {
    id:'delivery-measure',giver:'code',title:'Prove a delivery order came from the ad',source:'cafe',room:'tools',
    matches:['delivery','business outcome'],
    prompt:'The café wants to know which orders came from the bundle ad. What would you measure?',
    options:['All clicks on the photo, counted as orders','Completed orders tied to a tagged link or checkout code'],
    feedback:'A tag or code connects the campaign to an order. It still helps to check fees when you compare results.'
  },
  {
    id:'handoff-test',giver:'code',title:'Test the first lead handoff',source:'campaign',room:'tools',
    matches:['handoff','workflow','after the response','follow-up'],
    prompt:'You have a form and a CRM. What is the quickest useful test before the campaign goes live?',
    options:['Submit one sample lead and check its source, owner and follow-up task','Check that both tools open, then wait for a real lead to arrive'],
    feedback:'One test submission shows whether the steps connect and gives you a chance to fix a missed handoff.'
  },
  {
    id:'cafe-signboard',giver:'create',title:'Make a café sign people can act on',source:'cafe',room:'projects',
    matches:['walk-ins','café offer based on the audience'],
    prompt:'People passing the café can give the sign only a quick glance. Which draft is ready to test?',
    options:['Show the pairing, the weekday hours and a simple “Ask at the counter”','Lead with a collage of all the café’s menu items and leave the afternoon details for later'],
    feedback:'A passerby can see the offer and act on it in seconds. The rest of the menu can wait.'
  },
  {
    id:'message-test',giver:'create',title:'Run a one-change creative test',source:'campaign',room:'projects',
    matches:['mood','calls to action','brand’s story'],
    prompt:'You want to learn whether the headline makes people understand the offer. Which test would give you a clearer answer?',
    options:['Change the headline, audience and image at the same time','Keep the image and audience steady while changing the headline'],
    feedback:'Changing one thing makes it easier to explain which headline made the offer clearer.'
  },
  {
    id:'launch-capacity',giver:'orbit',title:'Plan for the bundle rush',source:'cafe',room:'results',
    matches:['capacity','delivery','offer'],
    prompt:'The café can prepare ten bundles per hour and expects more orders in the first hour. What would you change before launch?',
    options:['Add pickup slots or cap the hourly orders, and name who watches the queue','Keep orders open with the same pickup promise and ask the team to catch up'],
    feedback:'A cap or slots match the offer to capacity. An assigned owner can act when one time window fills.'
  },
  {
    id:'followup-owner',giver:'orbit',title:'Give the next step an owner',source:'campaign',room:'results',
    matches:['follow-up','handoff','after the response'],
    prompt:'Interested prospects are waiting after the first campaign response. What will prevent replies from slipping through?',
    options:['Put all requests in a shared inbox and let anyone reply when they can','Assign an owner, a reply deadline and an escalation path'],
    feedback:'Every inquiry now has someone responsible and a clear path forward if the first reply is missed.'
  }
];
const byId=Object.fromEntries(quests.map(quest=>[quest.id,quest]));
const names={professor:'Professor Justine',guide:'Scout',job:'Job',code:'Code',create:'Create',orbit:'Orbit'};
const storageKey='jlTownFollowups';
let saved;
try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
const records=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};
function branchAt(quest,index){
  const entry=Number.isInteger(index)?followupPaths[quest.id]?.[index]:null;
  if(!entry)return null;
  const [title,room,consequence,prompt,...options]=entry;
  return {title,room,consequence,prompt,options};
}
const endingKey=(branch,ending)=>branch+':'+ending;
for(const [id,record] of Object.entries(records)){
  if(!Object.hasOwn(byId,id)||!['accepted','complete'].includes(record?.status)){
    delete records[id];
    continue;
  }
  const quest=byId[id];
  const validEnding=entry=>Number.isInteger(entry?.ending)&&!!branchAt(quest,entry.branch)?.options[entry.ending];
  const previous=Array.isArray(record.endings)?record.endings.filter(validEnding):[];
  // Version 75 saved only the most recent ending. Keep it before any replay clears the active route.
  if(record.status==='complete'&&validEnding(record))previous.push({branch:record.branch,ending:record.ending});
  record.endings=[...new Map(previous.map(entry=>[endingKey(entry.branch,entry.ending),entry])).values()];
  if(record.status==='complete'&&!record.endings.length)record.legacyComplete=true;
}
const status=quest=>records[quest.id]?.status;
const discoveries=quest=>records[quest.id]?.endings||[];
const finished=quest=>!!records[quest.id]?.legacyComplete||discoveries(quest).length>0;
const endingsTotal=quest=>followupPaths[quest.id].reduce((total,path)=>total+path.length-4,0);
const pathFor=quest=>branchAt(quest,records[quest.id]?.branch);
const destination=quest=>pathFor(quest)?.room||quest.room;

const accepted=()=>quests.filter(quest=>status(quest)==='accepted');
const save=()=>{localStorage.setItem(storageKey,JSON.stringify(records));syncEntries()};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function recommendations(people){
  return people.flatMap(({id})=>{
    const context=window.JLTownDialogue.followupContext(id);
    const available=quests.filter(quest=>quest.giver===id).flatMap(quest=>{
      const source=context.finished.find(record=>record.kind===quest.source||record.kind===quest.also);
      if(!source||status(quest)==='complete')return [];
      const preference=context.replies.find(reply=>quest.matches.some(match=>reply.summary.includes(match)));
      return [{quest,source,preference}];
    });
    // An accepted quest stays available even when the player later gives another answer.
    const inProgress=available.find(offer=>status(offer.quest)==='accepted');
    if(inProgress)return [inProgress];
    available.sort((a,b)=>Number(!!b.preference)-Number(!!a.preference)
      ||(b.preference?.order||0)-(a.preference?.order||0)||b.source.order-a.source.order);
    return available.slice(0,1);
  });
}

const dialog=document.createElement('dialog');
dialog.className='agent-dialog followup-dialog';
dialog.setAttribute('aria-labelledby','followup-title');
dialog.innerHTML='<button class="dialog-close" type="button" aria-label="Close follow-up quests">×</button><article></article>';
document.body.append(dialog);
const body=dialog.querySelector('article');
let origin,viewQuest,walkTo;
function close(){
  dialog.close();
  if(origin?.isConnected&&!origin.closest('[hidden],dialog:not([open])'))origin.focus({preventScroll:true});
  else if(current==='hub')hub.focus({preventScroll:true});
}
dialog.querySelector('.dialog-close').onclick=close;
dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
function open(title,html,kicker='Follow-up quests'){
  cancelJourney();
  if(!dialog.open){
    origin=captureModalOrigin(dialog);
    for(const other of document.querySelectorAll('dialog[open]')){
      const closeButton=other.querySelector('.dialog-close,.room-content-close');
      if(closeButton)closeButton.click();else other.close();
    }
    dialog.showModal();
  }
  body.innerHTML=`<span class="kicker">${esc(kicker)}</span><h2 id="followup-title" tabindex="-1">${esc(title)}</h2>${html}`;
  dialog.scrollTop=0;
  body.querySelector('h2').focus({preventScroll:true});
}
function journeyCard(quest){
  const inProgress=status(quest)==='accepted',hasEndings=finished(quest),path=pathFor(quest);
  const summary=[names[quest.giver],inProgress&&(path?.title||JLRooms[destination(quest)].name),inProgress&&hasEndings?'Replay in progress':inProgress?'In progress':null].filter(Boolean).join(' · ');
  const buttons=`${inProgress?`<button data-followup-view="${quest.id}" type="button">${hasEndings?'Resume replay':'Continue'}</button>`:''}${hasEndings?`<button data-followup-archive="${quest.id}" type="button">View endings</button>`:''}`;
  return `<div class="followup-journal-row"><div><strong>${quest.title}</strong><small>${summary}</small>${hasEndings?`<small>${discoveries(quest).length} of ${endingsTotal(quest)} endings discovered</small>`:''}</div><div class="followup-row-actions">${buttons}</div></div>`;
}
function journalSummary(){
  const pending=accepted(),completed=quests.filter(finished);
  return {
    next:pending[0]?{id:pending[0].id,title:pathFor(pending[0])?.title||pending[0].title,room:JLRooms[destination(pending[0])].name}:null,
    found:completed.reduce((total,quest)=>total+discoveries(quest).length,0),
    total:quests.reduce((total,quest)=>total+endingsTotal(quest),0)
  };
}
function journal(){
  viewQuest=null;
  const pending=accepted(),completed=quests.filter(quest=>finished(quest)&&status(quest)!=='accepted');
  const {found,total}=journalSummary();
  open('Your follow-up quests',`
    <p class="followup-progress"><strong>${found} / ${total}</strong><span>Endings discovered</span></p>
    <div class="followup-journal-group">
      <h3>In progress <span>${pending.length}</span></h3>
      ${pending.length?pending.map(journeyCard).join(''):'<p>Finish a campaign, Café Launch, or a town request, then chat with the characters to discover new quests.</p>'}
    </div>
    ${completed.length?`<div class="followup-journal-group"><h3>Completed <span>${completed.length}</span></h3>${completed.map(journeyCard).join('')}</div>`:''}`);
}
function archive(quest,recent=null){
  viewQuest=quest;
  const found=discoveries(quest);
  const hidden=endingsTotal(quest)-found.length;
  const inProgress=status(quest)==='accepted';
  const groups=followupPaths[quest.id].map((_,index)=>{
    const visited=found.filter(entry=>entry.branch===index);
    if(!visited.length)return '';
    const path=branchAt(quest,index);
    const endings=visited.map(({ending})=>{
      const [label,outcome]=path.options[ending];
      return `<article class="followup-ending${recent?.key===endingKey(index,ending)?' just-visited':''}"><h4>${label}</h4><p>${outcome}</p></article>`;
    }).join('');
    const replay=inProgress?'':`<button type="button" data-followup-replay="${index}">Replay this path</button>`;
    return `<section class="followup-path-group"><h3>${path.title}</h3>
      <p class="followup-archive-choice"><strong>Opening choice</strong> · ${quest.options[index]}</p>
      <div class="followup-ending-grid">${endings}</div>${replay}</section>`;
  }).join('');
  const earlier=records[quest.id].legacyComplete?`<details class="followup-legacy"><summary>Earlier completion</summary><p>${quest.feedback}</p></details>`:'';
  const recap=recent?`<div class="followup-feedback"><strong>${recent.newEnding?'New ending discovered':'Ending revisited'}</strong></div>`:'';
  const next=inProgress?`<button type="button" class="followup-primary" data-followup-view="${quest.id}">Resume replay</button>`:'<button type="button" class="followup-primary" data-followup-replay="opening">Replay from the beginning</button>';
  open(quest.title,`<p class="followup-progress"><strong>${found.length} of ${endingsTotal(quest)} endings discovered</strong>${hidden?` · ${hidden} still hidden`:''}</p>
    ${recap}${groups}${earlier}<div class="followup-actions">${next}<button type="button" data-followups>Back to follow-up quests</button></div>`,'Quest endings · '+names[quest.giver]);
}

function describeOffer({source,preference}){
  return preference?`After you finished ${source.title}, I remembered you ${preference.summary}.`:`You finished ${source.title}. Here’s something you can try next.`;
}
function offer(quest){
  const choice=recommendations([{id:quest.giver}]).find(item=>item.quest===quest);
  if(!choice){journal();return}
  viewQuest=quest;
  open(quest.title,`<p>${esc(describeOffer(choice))}</p><p>Meet at <strong>${JLRooms[quest.room].name}</strong> to make the opening decision. Your choice sets the next stop.</p><div class="followup-actions"><button class="followup-primary" data-followup-accept>Accept follow-up</button><button data-followup-close>Maybe later</button></div>`,names[quest.giver]+' · Quest offer');
}
function details(quest){
  viewQuest=quest;
  const path=pathFor(quest),room=destination(quest);
  const back='<button data-followups>Back to follow-up quests</button>';
  if(status(quest)==='complete'){archive(quest);return}
  if(status(quest)!=='accepted'){offer(quest);return}
  if(current===room){
    const options=path?path.options.map(([label])=>label):quest.options;
    const description=path?`<div class="followup-feedback">${path.consequence}</div><p>${path.prompt}</p>`:`<p>${quest.prompt}</p><p class="followup-stage-note">Your choice opens a different next stop.</p>`;
    open(path?.title||quest.title,`${description}<div class="followup-options" role="group" aria-label="Choose your approach">${options.map((option,i)=>{
      const found=discoveries(quest);
      const annotation=path
        ?(found.some(entry=>entry.branch===records[quest.id].branch&&entry.ending===i)?'Ending discovered':'')
        :found.some(entry=>entry.branch===i)?`${found.filter(entry=>entry.branch===i).length} of ${branchAt(quest,i).options.length} endings found on this path`:'';
      return `<button type="button" data-followup-answer="${i}">${option}${annotation?`<small>${annotation}</small>`:''}</button>`;
    }).join('')}</div><div class="followup-actions">${back}</div>`,JLRooms[room].name+' · '+names[quest.giver]+' · Decision '+(path?'2':'1')+' of 2');
    return;
  }
  const description=path?`<div class="followup-feedback">${path.consequence}</div><p>Continue at <strong>${JLRooms[room].name}</strong>.</p>`:`<p>Accepted from ${names[quest.giver]}. Head to <strong>${JLRooms[room].name}</strong> to start the quest.</p>`;
  open(path?.title||quest.title,`${description}<div class="followup-actions"><button class="followup-primary" data-followup-travel="walk">Walk to ${JLRooms[room].name}</button><button data-followup-travel="direct">Go there now</button>${back}</div>`,path?'Your next stop':'Follow-up accepted');
}

function conversationOffers(people){
  return recommendations(people).map(({quest,source,preference})=>
    `<div class="followup-offer" data-offer-memory="${status(quest)==='accepted'?'':esc(preference?.summary||'')}"><span>${names[quest.giver]} · ${status(quest)==='accepted'?'Accepted follow-up':'Follow-up quest'}</span><strong>${quest.title}</strong><p>${status(quest)==='accepted'?[pathFor(quest)?.title,JLRooms[destination(quest)].name].filter(Boolean).join(' · '):esc(describeOffer({source,preference}))}</p><button type="button" data-followup-view="${quest.id}">${status(quest)==='accepted'?'Continue quest':'View offer'}</button></div>`
  ).join('');
}

const menu=document.querySelector('.town-play-menu');
const journalButton=document.createElement('button');
journalButton.type='button';
journalButton.dataset.followups='';
journalButton.textContent='Follow-up quests';
menu.append(journalButton);
const roomLink=document.createElement('button');
roomLink.type='button';
roomLink.className='room-followup';
roomLink.hidden=true;
document.querySelector('#roomExit').before(roomLink);
function syncEntries(){
  const pending=accepted();
  journalButton.textContent=pending.length?`Follow-up quests (${pending.length})`:'Follow-up quests';
  const here=pending.filter(quest=>destination(quest)===current);
  roomLink.hidden=!here.length;
  if(here.length===1)roomLink.dataset.followupView=here[0].id;
  else delete roomLink.dataset.followupView;
  roomLink.textContent=here.length>1?'Follow-ups here':'Follow-up quest';
}
roomLink.addEventListener('click',()=>{if(!roomLink.dataset.followupView)journal()});
window.addEventListener('jl-scene',event=>{
  syncEntries();
  const quest=byId[walkTo];
  if(quest&&event.detail===destination(quest)&&status(quest)==='accepted'){
    walkTo=null;
    details(quest);
  }else if(event.detail!=='hub')walkTo=null;
});
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-followups],[data-followup-view],[data-followup-accept],[data-followup-close],[data-followup-travel],[data-followup-answer],[data-followup-archive],[data-followup-replay]');
  if(!button)return;
  if(button.hasAttribute('data-followups')){
    button.closest('details')?.removeAttribute('open');
    journal();
  }else if(button.dataset.followupView&&Object.hasOwn(byId,button.dataset.followupView)){
    details(byId[button.dataset.followupView]);
  }else if(button.dataset.followupArchive&&Object.hasOwn(byId,button.dataset.followupArchive)&&finished(byId[button.dataset.followupArchive])){
    archive(byId[button.dataset.followupArchive]);
  }else if(button.dataset.followupReplay&&viewQuest&&status(viewQuest)==='complete'&&finished(viewQuest)){
    const branch=Number(button.dataset.followupReplay);
    if(button.dataset.followupReplay!=='opening'&&!discoveries(viewQuest).some(entry=>entry.branch===branch))return;
    const record=records[viewQuest.id];
    record.status='accepted';
    delete record.branch;
    delete record.ending;
    if(button.dataset.followupReplay!=='opening')record.branch=branch;
    save();
    details(viewQuest);
  }else if(button.hasAttribute('data-followup-close')){
    close();
  }else if(button.hasAttribute('data-followup-accept')&&viewQuest&&recommendations([{id:viewQuest.giver}]).some(item=>item.quest===viewQuest)){
    records[viewQuest.id]={status:'accepted'};
    save();
    details(viewQuest);
  }else if(button.dataset.followupTravel&&viewQuest){
    const quest=viewQuest;
    close();
    if(button.dataset.followupTravel==='walk'){
      if(current!=='hub')showScene('hub');
      walkTo=quest.id;
      beginDoorJourney(destination(quest));
    }else{
      walkTo=null;
      showScene(destination(quest));
      details(quest);
    }
  }else if(button.dataset.followupAnswer!==undefined&&viewQuest&&status(viewQuest)==='accepted'&&current===destination(viewQuest)){
    const index=Number(button.dataset.followupAnswer),quest=viewQuest;
    const record=records[quest.id],path=pathFor(quest);
    if(!path){
      if(!followupPaths[quest.id]?.[index])return;
      record.branch=index;
      save();
      details(quest);
      return;
    }
    const ending=path.options[index];
    if(!ending)return;
    const alreadyFound=discoveries(quest).some(entry=>entry.branch===record.branch&&entry.ending===index);
    if(!alreadyFound)record.endings=[...discoveries(quest),{branch:record.branch,ending:index}];
    record.ending=index;
    record.status='complete';
    save();
    const key=endingKey(record.branch,index);
    if(!alreadyFound){
      window.dispatchEvent(new CustomEvent('jl-followup-complete',{detail:{
        id:'followup:'+quest.id+':'+key,title:quest.title,result:key,ending:ending[1]
      }}));
    }
    archive(quest,{key,newEnding:!alreadyFound});
  }
});
syncEntries();
window.JLFollowups={conversationOffers,journalSummary};
})();
