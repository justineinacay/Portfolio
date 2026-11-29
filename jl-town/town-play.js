/* Optional town activities share the existing movement, rooms, and portfolio. */
(()=>{
const viewport=hub.parentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let saved={};
try{saved=JSON.parse(localStorage.getItem('jlTownPlay')||'{}')||{}}catch{}
const persist=()=>localStorage.setItem('jlTownPlay',JSON.stringify(saved));
const cafeArt='assets/creative-work/sweetheart-summer.webp';
const platterArt='assets/creative-work/chainsmoker-platter.webp';
const teaserArt='assets/creative-work/chainsmoker-teaser.webp';
const choices={
  visits:{
    title:'Afternoon café visits',audience:'People nearby looking for a mid-afternoon break',
    offer:'A cold drink and pastry pairing, 2–5 p.m. on weekdays',
    upside:'Fills a quiet period and gives customers a reason to visit in person.',
    risk:'The café must serve extra guests without slowing down the counter.',
    outcome:'More counter visits in the quiet period, with demand concentrated into a short window.',
    create:'Put the pairing and the 2–5 p.m. window near the top. Show the café’s location next to the call to action.',
    code:'Give the counter an offer code and log redemptions by hour. A click on directions doesn’t confirm a visit.',
    orbit:'Get the shift lead to confirm pastry stock and staffing before the first placement goes live.'
  },
  delivery:{
    title:'Delivery orders',audience:'Nearby office teams ordering an afternoon snack together',
    offer:'A shareable pastry bundle with a dedicated order link',
    upside:'Reaches customers who can’t leave work and encourages group orders.',
    risk:'Packaging, delivery fees, and handoff capacity could reduce the margin.',
    outcome:'More group orders, with net revenue sensitive to fees and fulfillment costs.',
    create:'Show how many people the bundle serves. Put delivery coverage and the order link beside the offer.',
    code:'Track completed orders with a tagged link or checkout code. Review net revenue after delivery fees.',
    orbit:'Confirm packaging stock, delivery coverage, and the order cutoff with the fulfillment lead.'
  }
};
const steps=[
  ['projects','Inspect the café reference'],
  ['skills','Choose an audience and offer'],
  ['results','Review the launch simulation']
];
let closeView=false,cameraX=0,cameraY=0,ride=false,rest=false,bikeVX=0,bikeVY=0,bikeSpeed=0;
let arrival=null,loop=[],loopIndex=0,markerUntil=0,noticeTimer=0;
let scoutWalk=null;
let scoutDisplay=null;
const cssPosition=(node,[x,y])=>{node.style.left=x+'%';node.style.top=y+'%'};
const panel=document.createElement('dialog');
panel.className='town-play-dialog';
panel.setAttribute('aria-labelledby','townPlayTitle');
panel.innerHTML='<button type="button" class="dialog-close" aria-label="Close activity">×</button><article></article>';
document.body.append(panel);
const body=panel.querySelector('article');
const tools=document.createElement('div');
tools.className='town-play-tools';
tools.innerHTML='<button data-town-play="cafe" class="town-cafe-entry"></button><details><summary>Town activities</summary><div class="town-play-menu"><button data-town-play="wave">Wave</button><button data-town-play="coin">Toss a coin</button><button data-town-play="bench">Rest on the bench</button><button data-town-play="bike">Professor’s bike</button><button data-town-play="view">Closer view</button></div></details>';
viewport.before(tools);
const scoutEntry=document.createElement('button');
scoutEntry.type='button';
scoutEntry.className='town-scout-entry';
scoutEntry.dataset.townPlay='scout';
const scoutPause=document.createElement('button');
scoutPause.type='button';
scoutPause.className='town-scout-pause';
scoutPause.dataset.townPlay='scout-pause';
scoutPause.setAttribute('aria-controls','scout-tour-questions');
scoutPause.hidden=true;
const quickEntry=document.createElement('button');
quickEntry.type='button';
quickEntry.className='town-quick-entry';
quickEntry.dataset.path='quick';
quickEntry.textContent='Quick portfolio';
tools.querySelector('details').before(scoutPause,scoutEntry,quickEntry);
const world=document.createElement('div');
world.className='town-play-props';
world.innerHTML='<svg class="town-play-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline></polyline></svg><span class="town-route-pin" hidden></span><span class="town-water-ripple" hidden></span><button class="town-prop" data-town-play="coin" aria-label="Toss a coin">◉</button><button class="town-prop" data-town-play="bench" aria-label="Rest on the bench">Ⅱ</button><span class="town-phone-bench" aria-hidden="true"></span>';
hub.append(world);
const pin=world.querySelector('.town-route-pin');
const trail=world.querySelector('polyline');
const ripple=world.querySelector('.town-water-ripple');
const notice=document.createElement('div');
notice.className='town-play-notice';
notice.setAttribute('role','status');
notice.hidden=true;
viewport.after(notice);
const scoutQuestions=document.createElement('section');
scoutQuestions.id='scout-tour-questions';
scoutQuestions.className='scout-tour-questions';
scoutQuestions.setAttribute('aria-labelledby','scout-questions-heading');
scoutQuestions.hidden=true;
tools.after(scoutQuestions);
const depth=document.createElement('div');
depth.className='town-depth';
depth.setAttribute('aria-hidden','true');
depth.innerHTML='<span class="town-depth-tree"></span><span class="town-depth-bench"></span>';
hub.append(depth);
const bike=document.createElement('div');
bike.className='town-player-bike';
bike.setAttribute('aria-hidden','true');
bike.innerHTML='<i></i><i></i><b></b><span></span>';
explorer.append(bike);

function showNotice(message,duration=3200){
  notice.textContent=message;
  notice.hidden=false;
  clearTimeout(noticeTimer);
  if(duration)noticeTimer=setTimeout(()=>{notice.hidden=true},duration);
}

let returnFocus;
let view='';
function dismiss(){
  panel.close();
  returnFocus?.focus({preventScroll:true});
}
panel.querySelector('.dialog-close').onclick=dismiss;
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
panel.addEventListener('click',e=>{if(e.target===panel)dismiss()});
function screen(id,kicker,title,markup,focus=true){
  if(!panel.open){
    const previous=document.querySelector('dialog[open]');
    previous?.querySelector('.dialog-close,.room-content-close')?.click();
    if(previous?.open)previous.close();
    returnFocus=document.activeElement;
    cancelJourney();
    panel.showModal();
  }
  view=id;
  const scroll=panel.scrollTop;
  body.innerHTML=`<span class="kicker">${kicker}</span><h2 id="townPlayTitle" tabindex="-1">${title}</h2>${markup}`;
  if(focus){
    body.querySelector('h2').focus({preventScroll:true});
    panel.scrollTop=0;
  }else{
    panel.scrollTop=scroll;
  }
}

const next=()=>!saved.reference?0:!choices[saved.choice]?1:2;
function update(){
  const control=tools.querySelector('.town-cafe-entry');
  control.innerHTML=`<small>Café Launch</small><strong>${saved.report?'Review your launch':saved.started?steps[next()][1]:'Start the café quest'}</strong>`;
  scoutEntry.textContent=scoutWalk||scoutDisplay?'Go there now':scoutResult()?'Scout quest ✓':'Scout quest';
  scoutEntry.dataset.townPlay=scoutWalk||scoutDisplay?'scout-compare':'scout';
  scoutPause.hidden=!scoutWalk;
  scoutPause.textContent=scoutWalk?.paused?'Resume tour':'Pause & ask';
  scoutPause.setAttribute('aria-expanded',String(!!scoutWalk?.paused));
  tools.classList.toggle('scout-in-transit',!!scoutWalk);
  tools.classList.toggle('scout-paused',!!scoutWalk?.paused);
  tools.querySelector('[data-town-play="view"]').textContent=closeView?'Full town view':'Closer view';
  tools.querySelector('[data-town-play="bike"]').textContent=ride?'Get off the bike':'Professor’s bike';
  hub.querySelectorAll('.destinations [data-scene-link]').forEach(button=>{
    const room=button.dataset.sceneLink;
    button.classList.toggle('town-quest-stop',scoutWalk?room==='projects':saved.started&&!saved.report&&room===steps[next()][0]);
  });
}
function save(){persist();update()}
function cafe(){
  if(!saved.started){
    screen('cafe','Town quest · 3 stops','Café Launch',`<div class="town-play-card"><strong>Create · Client brief</strong><p>A neighborhood café wants more weekday afternoon sales. The owner can support one opening offer. You’ll inspect a real creative example, choose who to reach, and see how that choice plays out.</p></div><button data-town-play="start">Accept Create’s brief</button>`);
    return;
  }
  if(saved.report||current===steps[next()][0]){
    openStage(saved.report?2:next());
    return;
  }
  const [room,label]=steps[next()];
  screen('cafe','Café Launch · Next objective',label,`<p>Head to <strong>${JLRooms[room].name}</strong> to continue.</p>${travelButtons(room)}`);
}
function travelButtons(room){
  return `<div class="town-play-actions"><button data-town-route="${room}">Walk to ${JLRooms[room].name}</button><button class="town-secondary" data-town-skip="${room}">Go there now</button></div>`;
}
function openStage(stage){
  if(!saved.started||stage>next()){cafe();return}
  if(stage===0){
    screen('reference','Café Launch · Portfolio Center','Study the café reference',`
      <div class="town-play-reference"><button data-town-play="art" aria-label="Enlarge Sweet Heart Café artwork"><img src="${cafeArt}" alt="Sweet Heart Café Summer’s Showstoppers campaign"></button><div><h3>Summer’s Showstoppers</h3><p>Justine’s Sweet Heart Café creative pairs product imagery with a seasonal reason to order.</p><p>Choose what to borrow for the new café.</p></div></div>
      <div class="town-play-options"><button data-town-reference="product">Lead with the product and offer</button><button data-town-reference="occasion">Lead with the afternoon occasion</button></div>`);
  }else if(stage===1){
    screen('plan','Café Launch · Marketing Gym','Choose the launch offer',`<p>Pick one audience and offer for the café’s weekday opening push.</p><div class="town-play-options">${Object.entries(choices).map(([id,c])=>`<button data-town-choice="${id}" aria-pressed="${saved.choice===id}"><strong>${c.title}</strong><span>${c.audience}</span><span>${c.offer}</span><small>${c.upside} ${c.risk}</small></button>`).join('')}</div>`);
  }else{
    const c=choices[saved.choice];
    if(!c){cafe();return}
    const feedback={create:(saved.reference==='occasion'?'Make the afternoon occasion visible. ':'Show the product pairing clearly. ')+c.create,code:c.code,orbit:c.orbit};
    screen('report','Café Launch · Campaign Arena','Review your launch',`<div class="town-play-card"><strong>${c.title}</strong><p>${c.offer}</p><p><strong>Simulated outcome</strong> · ${c.outcome}</p><p>Watch for this tradeoff. ${c.risk}</p></div>
      <details><summary>Create · Creative review</summary><p>${feedback.create}</p></details>
      <details><summary>Code · Measurement gap</summary><p>${feedback.code}</p></details>
      <details><summary>Orbit · Launch dependency</summary><p>${feedback.orbit}</p></details>
      <div class="town-play-actions">${saved.report?'<button data-town-play="retry">Try the other offer</button>':'<button data-town-play="stamp">Save result to passport</button>'}<button class="town-secondary" data-town-play="case">Read the real hospitality case study</button></div>`);
  }
}

const pieces=[
  [cafeArt,'Sweet Heart Café · Summer offer','Make the offer recognizable at a glance.'],
  [platterArt,'Chainsmoker · Platter','Give customers a closer look at the product.'],
  [teaserArt,'Chainsmoker · Teaser','Give customers a reason to look for the launch.']
];

const scoutArt={
  teaser:{
    src:teaserArt,title:'New location teaser',
    alt:'Chainsmoker BBQ poster announces a new location and says “We are coming soon.”',
    feedback:'The teaser builds curiosity before opening. For guests deciding what to order today, use the platter poster. It shows the actual dish and makes the sharing occasion clear.'
  },
  platter:{
    src:platterArt,title:'Big Barbecue Platter',
    alt:'Chainsmoker BBQ poster shows a platter of smoked meats and says “Meant to be shared.”',
    feedback:'The platter poster fits this goal. It shows guests what they can order and gives a group a reason to choose it. The teaser serves a different moment, when the location is about to open.'
  }
};
function scoutResult(){
  return Object.hasOwn(scoutArt,saved.scout?.choice)?scoutArt[saved.scout.choice]:null;
}
function scoutScreen(stage){
  if(stage==='feedback'){
    const result=scoutResult();
    if(!result){scoutScreen('brief');return}
    screen('scout-feedback','Scout quest · 2 of 2','Professor Justine’s feedback',`
      <div class="town-play-card scout-speaker">
        ${JLCharacters.portrait('professor','scout-portrait')}
        <div><strong>Your choice · ${result.title}</strong><p>${result.feedback}</p></div>
      </div>
      <div class="scout-earned">${JLIcon('check')}<div><strong>Scout’s First Find stamp earned</strong><span>Saved in your Explorer Passport.</span></div></div>
      <div class="town-play-actions">
        <button data-journey="board">Continue to a campaign</button>
        <button class="town-secondary" data-town-play="case">See the real hospitality case study</button>
        <button class="town-secondary" data-plus="passport">Open passport</button>
        <button class="town-secondary" data-town-play="scout-compare">Compare again</button>
        <button class="town-secondary" data-path="quick">Quick portfolio</button>
      </div>`);
    return;
  }
  if(stage==='compare'){
    screen('scout-compare','Scout quest · 2 of 2 · Portfolio Center','Pick the creative that fits',`
      <p>Chainsmoker BBQ is open. In this practice brief, help a table of friends decide what to order and share today.</p>
      <div class="scout-art-grid">${Object.entries(scoutArt).map(([id,piece])=>`
        <button type="button" class="scout-art-choice" data-town-play="scout-pick-${id}" aria-labelledby="scout-choice-${id}" aria-describedby="scout-poster-${id}">
          <img id="scout-poster-${id}" src="${piece.src}" alt="${piece.alt}">
          <strong id="scout-choice-${id}">Choose ${piece.title}</strong>
        </button>`).join('')}</div>
      <div class="town-play-actions"><button class="town-secondary" data-town-play="scout-brief">Review Scout’s brief</button><button class="town-secondary" data-path="quick">Quick portfolio</button></div>`);
    return;
  }
  screen('scout-brief','Town Scout · Optional · About 1 minute','Scout’s First Find',`
    <div class="town-play-card scout-speaker">
      ${JLCharacters.portrait('scout','scout-portrait')}
      <div><strong>Town Scout</strong><p>Could you help a group of diners choose something to share? Two real Chainsmoker BBQ posters are on display. Find the one you’d show a table that’s ready to order.</p></div>
    </div>
    <div class="town-play-actions">
      ${current==='projects'?'<button data-town-play="scout-compare">Compare the posters</button>':'<button data-town-play="scout-walk">Walk with Scout</button><button class="town-secondary" data-town-play="scout-compare">Go there now</button>'}
      <button class="town-secondary" data-path="quick">Quick portfolio</button>
    </div>`);
}
function openScout(){
  scoutScreen(scoutResult()?'feedback':saved.scout?.started&&current==='projects'?'compare':'brief');
}

function compareScoutPosters(){
  saved.scout={...saved.scout,started:true};
  save();
  if(current!=='projects'){
    if(panel.open)dismiss();
    showScene('projects');
  }
  scoutScreen('compare');
}

const scoutLandmarks=[
  ['fountain','That’s the town fountain. You can toss a coin here.','You can toss a coin or inspect the fountain for a wish. Pick a growth goal and the fountain will suggest a place to explore.'],
  ['results','That’s Campaign Arena. You can review your decisions there.','The Evidence Terminal explains the results Justine reported and the context behind them. You can also review your practice campaign here.'],
  ['skills','That’s Marketing Gym. You can practise planning a campaign there.','Try the Planning Table to choose an audience and an offer, then visit the Campaign Board to see how those choices fit into a campaign.'],
  ['tools','That’s the Tools Shop. It’s where you put together a campaign toolkit.','Try the Workflow Bench to see how a sample inquiry moves from a form to follow-up.'],
  ['experience','That’s Justine’s Lab. His career and project records are inside.','The Career Wall shows Justine’s roles over time. The Engagement Files give you more detail about what he worked on in each role.'],
  ['about','That’s My House. Start there to learn about Justine’s approach.','Start at the Strategy Desk to see how Justine connects a business goal to creative work and measurement.']
];
const landmarkName=id=>id==='fountain'?'Town fountain':JLRooms[id].name;

function answerScoutQuestion(id){
  if(!scoutWalk?.paused||!scoutWalk.mentioned.has(id))return;
  const [, , answer]=scoutLandmarks.find(([place])=>place===id);
  scoutQuestions.querySelector('.scout-landmark-answer').textContent='Scout: '+answer;
  for(const button of scoutQuestions.querySelectorAll('[data-scout-question]')){
    button.setAttribute('aria-pressed',String(button.dataset.scoutQuestion===id));
  }
}

function toggleScoutPause(){
  if(!scoutWalk)return;
  scoutWalk.paused=!scoutWalk.paused;
  walker.keys.clear();
  walker.stickX=walker.stickY=0;
  update();
  notice.hidden=scoutWalk.paused;
  scoutQuestions.hidden=!scoutWalk.paused;
  if(!scoutWalk.paused){
    scoutPause.focus({preventScroll:true});
    return;
  }
  const stops=[...scoutWalk.mentioned].reverse();
  scoutQuestions.innerHTML=`<h2 id="scout-questions-heading" tabindex="-1">Ask the Scout</h2>
    ${stops.length?`<div class="scout-question-buttons" role="group" aria-label="Places on this tour">
      ${stops.map(id=>`<button type="button" data-scout-question="${id}" aria-pressed="false">${landmarkName(id)}</button>`).join('')}
    </div><p class="scout-landmark-answer" aria-live="polite">Pick a place to ask the Scout about it.</p>`:
    '<p>Resume the tour and pause again when the Scout points out a place.</p>'}`;
  scoutQuestions.querySelector('h2').focus({preventScroll:true});
}

scoutQuestions.addEventListener('click',event=>{
  const id=event.target.closest('[data-scout-question]')?.dataset.scoutQuestion;
  if(id)answerScoutQuestion(id);
});

function guideAlongRoute(elapsed){
  scoutWalk.time+=elapsed;
  if(scoutWalk.time<scoutWalk.cueUntil||!route.length)return;
  const fountain=document.body.dataset.townLayout==='portrait'?[50,79]:[50,48.5];
  let cue=null,distance=21;
  for(const [id,line] of scoutLandmarks){
    if(scoutWalk.mentioned.has(id))continue;
    const [x,y]=id==='fountain'?fountain:approaches[id];
    const separation=Math.hypot(walker.x-x,walker.y-y);
    if(separation<distance){cue={id,line};distance=separation}
  }
  if(!cue)return;
  scoutWalk.mentioned.add(cue.id);
  scoutWalk.cueUntil=scoutWalk.time+2.4;
  scoutWalk.highlight?.classList.remove('scout-landmark');
  scoutWalk.highlight=hub.querySelector(cue.id==='fountain'?'[data-secret="0"]':`[data-building="${cue.id}"]`);
  scoutWalk.highlight?.classList.add('scout-landmark');
  showNotice('Scout: '+cue.line,0);
}

function arriveWithScout(){
  showScene('projects',{announce:false});
  scoutDisplay=document.querySelector('.scene.active [data-object="scout"]');
  if(!scoutDisplay){compareScoutPosters();return}
  scoutDisplay.classList.add('scout-display');
  scoutDisplay.insertAdjacentHTML('beforeend',`<span class="scout-display-guide">${JLCharacters.npc('scout')}</span><span class="scout-display-label" id="scout-display-label">Chainsmoker posters</span>`);
  scoutDisplay.setAttribute('aria-describedby','scout-display-label');
  tools.hidden=false;
  tools.classList.add('scout-arrival');
  update();
  showNotice('Scout: The Chainsmoker posters are at the highlighted display. Select it to compare them.',0);
}

function beginScoutWalk(){
  dismiss();
  if(current!=='hub')showScene('hub');
  cancelJourney();
  if(ride)setRide(false);
  const destination=approaches.projects;
  const points=pathTo(...destination);
  if(!points.length&&Math.hypot(walker.x-destination[0],walker.y-destination[1])<1.4){
    saved.scout={...saved.scout,started:true};
    save();
    arriveWithScout();
    return;
  }
  if(!window.JLCompanions?.startScoutWalk(points)){
    scoutScreen('brief');
    body.querySelector('.town-play-actions').insertAdjacentHTML('beforebegin','<p role="status">The Scout couldn’t reach this path. Move to an open path and try again, or go there now.</p>');
    return;
  }
  saved.scout={...saved.scout,started:true};
  scoutWalk={destination,leading:false,time:0,cueUntil:0,mentioned:new Set(),highlight:null};
  route=points;
  mark(destination);
  save();
  showNotice('Scout is on her way. Destination: Portfolio Center.',0);
  hub.focus({preventScroll:true});
}
function wall(focus=true){
  const order=saved.wall||[null,null,null];
  const slots=['First impression','Show the product','Leave an offer'];
  const optionLabels=['Sweet Heart Café','Chainsmoker · Platter','Chainsmoker · Teaser'];
  const filled=order.filter(id=>id!==null).length;
  screen('wall','Portfolio Center · Display wall','Curate the campaign wall',`
    <p>Choose a hospitality piece for each position on the wall.</p>
    <div class="town-wall-grid">${order.map((id,i)=>{
      const piece=pieces[id];
      return `<section class="town-wall-card" aria-labelledby="wall-slot-${i}">
        <h3 id="wall-slot-${i}">${slots[i]}</h3>
        <div class="town-wall-preview">${piece?`<img src="${piece[0]}" alt="${piece[1]}">`:'<span>Choose artwork below</span>'}</div>
        <select aria-labelledby="wall-slot-${i}" data-town-wall="${i}"><option value="">Choose artwork</option>${optionLabels.map((label,n)=>`<option value="${n}" ${id===n?'selected':''}>${label}</option>`).join('')}</select>
        ${piece?`<p>${piece[2]}</p>`:''}
      </section>`;
    }).join('')}</div>
    <footer class="town-wall-footer"><p role="status">${filled===3?'All three pieces are arranged and saved.':`${filled} of 3 pieces placed. Each artwork can appear once.`}</p>
    <button class="town-secondary" data-town-play="clear-wall" ${filled?'':'disabled'}>Clear wall</button></footer>`,focus);
}

const toolsByStage=[['WordPress form','Native lead form'],['HubSpot','Zoho CRM'],['Zapier handoff','CRM follow-up rule']];
let toolRun=0,runTimer=0;
function workbench(focus=true){
  const stack=saved.stack||[];
  const messages=['Sample inquiry captured','Sample record added and sorted in the CRM','Sample follow-up queued for the assigned owner'];
  screen('workbench','Tools Shop · Workflow bench','Connect a lead workflow',`<p>Pick a capture tool, CRM, and follow-up step. Run the sample inquiry to see the handoffs.</p><div class="town-workflow">${toolsByStage.map((options,i)=>`<label>${['Capture','Organize','Follow up'][i]}<select data-town-stack="${i}"><option value="">Choose a tool</option>${options.map((name,j)=>`<option value="${j}" ${stack[i]===j?'selected':''}>${name}</option>`).join('')}</select><small>${toolRun>i?messages[i]:'Waiting for sample inquiry'}</small></label>`).join('')}</div><p id="townRunStatus" role="status">${toolRun===3?'Simulation complete. No inquiry was sent.':toolRun?'Passing the sample inquiry between tools…':'This simulation uses a fictional inquiry.'}</p><button data-town-play="run" ${toolsByStage.every((_,i)=>Number.isInteger(stack[i]))?'':'disabled'}>Run workflow</button>`,focus);
}
function runWorkflow(){
  clearInterval(runTimer);
  toolRun=0;
  const button=body.querySelector('[data-town-play="run"]');
  button.disabled=true;
  const status=body.querySelector('#townRunStatus');
  const outputs=body.querySelectorAll('.town-workflow small');
  outputs.forEach(el=>{el.textContent='Waiting for sample inquiry';el.classList.remove('done')});
  status.textContent='Passing the sample inquiry between tools…';
  const messages=['Sample inquiry captured','Sample record added and sorted in the CRM','Sample follow-up queued for the assigned owner'];
  const advance=()=>{
    outputs[toolRun].textContent=messages[toolRun];
    outputs[toolRun].classList.add('done');
    if(++toolRun===3){
      clearInterval(runTimer);
      status.textContent='Simulation complete. No inquiry was sent.';
      button.disabled=false;
    }
  };
  if(reduced.matches){messages.forEach(advance);return}
  runTimer=setInterval(advance,500);
}

function points(){
  return document.body.dataset.townLayout==='portrait'
    ? {coin:[37,87],water:[53,80],bench:[21,91],seat:[27,94],rest:[27,94.7],mail:[12,26]}
    : {coin:[58.5,52.4],water:[53,51],bench:[16.5,46],rest:[18.4,45.1],mail:[14,37]};
}
function floorNear(point){
  if(!blocked(...point))return point;
  for(let radius=1;radius<=14;radius++){
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6;
      const p=[point[0]+Math.cos(angle)*radius,point[1]+Math.sin(angle)*radius];
      if(!blocked(...p))return p;
    }
  }
  return [walker.x,walker.y];
}
function setProps(){
  const p=points();
  for(const key of ['coin','bench'])cssPosition(world.querySelector(`[data-town-play="${key}"]`),p[key]);
  cssPosition(ripple,p.water);
  if(p.seat)cssPosition(world.querySelector('.town-phone-bench'),p.seat);
  world.dataset.layout=document.body.dataset.townLayout;
}
function mark(point){
  cssPosition(pin,point);
  pin.hidden=false;
  markerUntil=performance.now()+850;
}
function travelTo(point,complete){
  const target=floorNear(point);
  cancelJourney();
  route=pathTo(...target);
  mark(target);
  if(!route.length&&Math.hypot(target[0]-walker.x,target[1]-walker.y)>1){
    showNotice('That spot is out of reach. Try another path.');
    return;
  }
  arrival={target,complete};
  hub.focus({preventScroll:true});
}
function wave(){
  if(explorer.classList.contains('is-waving'))return;
  const nearby=window.JLCompanions?.snapshot().filter(a=>a.activity!=='sleeping').map(a=>({...a,d:pixelDistance(a.x,a.y)})).sort((a,b)=>a.d-b.d)[0];
  const guide=townNPCs.guide;
  const guideDistance=pixelDistance(...guide);
  const radius=Math.max(110,Math.min(hubSize.width*.16,185));
  const isGuide=guideDistance<radius&&guideDistance<=(nearby?.d??Infinity);
  const id=isGuide?'guide':nearby?.d<radius?nearby.id:'';
  const replies={guide:['✋','The Guide waves back.'],job:['♪','Job plays a greeting.'],code:['›_','Code sends a hello.'],create:['✦','Create sketches a star.'],orbit:['✓','Orbit gives you a nod.']};
  const actor=isGuide?hub.querySelector('[data-npc="guide"]'):id?hub.querySelector(`[data-agent="${id}"]`):null;
  const animate=(el,glyph)=>{
    if(!el)return;
    const emote=document.createElement('span');
    emote.className='town-emote';
    emote.textContent=glyph;
    emote.setAttribute('aria-hidden','true');
    el.append(emote);
    el.classList.add('is-waving');
    setTimeout(()=>{emote.remove();el.classList.remove('is-waving')},950);
  };
  animate(explorer,'✋');
  if(actor&&!actor.classList.contains('is-waving'))animate(actor,replies[id][0]);
  showNotice(actor?replies[id][1]:'You wave. Try it near the Guide or a companion.');
}
function pixelDistance(x,y){return Math.hypot((x-walker.x)*hubSize.width,(y-walker.y)*hubSize.height)/100}
function bikePanel(){
  if(ride){setRide(false);showNotice('You’re back on foot.');return}
  if(!saved.bike){
    screen('bike','Town errand · Professor Justine','Pick up the bike parts',saved.parcel
      ?'<p>You have the parcel. Deliver it to the professor to borrow his bicycle.</p><button data-town-play="deliver">Walk to the professor</button>'
      :'<p>The professor is expecting a parcel at the town mailbox. Pick it up and bring it to him to borrow his bike.</p><button data-town-play="parcel">Walk to the mailbox</button>');
    return;
  }
  screen('bike','Town activity · Bicycle','Ride around town','<p>Ride the outer loop or steer using the usual walking controls. Riding builds speed and takes wider turns.</p><div class="town-play-actions"><button data-town-play="ride">Ride the outer loop</button><button class="town-secondary" data-town-play="free-ride">Steer myself</button></div>');
}
function setRide(on){
  ride=on;
  bikeVX=bikeVY=bikeSpeed=0;
  if(!on){loop=[];route=[]}
  explorer.classList.toggle('is-riding',on);
  update();
}
function outerLoop(){
  const corners=[[14,94],[7,87],[7,15],[14,9],[86,9],[93,15],[93,87],[86,94]];
  const first=corners.reduce((best,p,i)=>pixelDistance(...p)<pixelDistance(...corners[best])?i:best,0);
  loop=corners.map((_,i)=>floorNear(corners[(i+first)%corners.length]));
  loop.push(loop[0]);
  loopIndex=0;
  route=pathTo(...loop[0]);
}
function action(id){
  tools.querySelector('details').open=false;
  if(id==='scout'){openScout();return}
  if(id==='scout-brief'){scoutScreen('brief');return}
  if(id==='scout-walk'){beginScoutWalk();return}
  if(id==='scout-compare'){compareScoutPosters();return}
  if(id==='scout-pause'){toggleScoutPause();return}
  if(view==='scout-compare'&&panel.open&&id.startsWith('scout-pick-')){
    const choice=id.slice('scout-pick-'.length);
    if(!Object.hasOwn(scoutArt,choice))return;
    saved.scout={started:true,choice};
    save();
    scoutScreen('feedback');
    return;
  }
  if(id==='cafe'){cafe();return}
  if(id==='start'){saved.started=true;save();cafe();return}
  if(id==='wall'){wall();return}
  if(id==='workbench'){workbench();return}
  if(id==='clear-wall'){delete saved.wall;save();wall();return}
  if(id==='run'){runWorkflow();return}
  if(id==='case'){dismiss();window.dispatchEvent(new CustomEvent('jl-case-open',{detail:'hospitality'}));return}
  if(id==='art'){
    screen('art','Portfolio reference','Sweet Heart Café',`<img class="town-art-full" src="${cafeArt}" alt="Summer’s Showstoppers, original Sweet Heart Café artwork"><button data-town-play="back-reference">Return to quest</button>`);
    return;
  }
  if(id==='back-reference'){openStage(0);return}
  if(id==='retry'){delete saved.choice;delete saved.report;save();openStage(1);return}
  if(id==='stamp'){
    saved.report=true;
    saved.stamp={choice:saved.choice,reference:saved.reference};
    save();
    openStage(2);
    window.dispatchEvent(new CustomEvent('jl-cafe-complete',{detail:cafeCompletion()}));
    showNotice('Café Launch stamp earned.');
    return;
  }
  if(id==='stamp-view'){window.JLTownPlay.showStamp();return}
  if(id==='bike'){bikePanel();return}
  if(id==='view'){closeView=!closeView;camera();update();return}
  if(id==='wave'){wave();return}
  if(id==='coin'){
    travelTo(points().coin,()=>{
      ripple.hidden=false;
      ripple.getAnimations().forEach(a=>a.cancel());
      ripple.offsetWidth;
      ripple.animate([{opacity:1,transform:'translate(-50%, -50%) scale(.3)'},{opacity:.05,transform:'translate(-50%, -50%) scale(2.5)'}],{duration:reduced.matches?1:850}).finished.then(()=>{ripple.hidden=true}).catch(()=>{});
      window.JLTownEffects?.('coin');
      showNotice('Your coin ripples across the fountain.');
    });
    return;
  }
  if(id==='bench'){
    if(ride)setRide(false);
    travelTo(points().rest,()=>{
      rest=true;walker.direction='front';explorer.classList.add('is-resting');
      showNotice('Taking a break. Move to stand up.');
    });
    return;
  }
  if(id==='parcel'){
    dismiss();
    travelTo(points().mail,()=>{saved.parcel=true;save();bikePanel()});
    return;
  }
  if(id==='deliver'){
    dismiss();
    travelTo([townNPCs.professor[0]-2,townNPCs.professor[1]+2],()=>{
      saved.bike=true;delete saved.parcel;save();showNotice('Bicycle unlocked. Visit Town activities to ride.');
    });
    return;
  }
  if(id==='ride'||id==='free-ride'){
    dismiss();setRide(true);if(id==='ride')outerLoop();
  }
}
let lastCamera='';
function camera(){
  const scale=closeView?(hubSize.width<650?1.65:1.35):1;
  viewport.classList.toggle('is-close',closeView);
  if(!closeView){cameraX=cameraY=0;lastCamera='';return}
  const updateAxis=(offset,size,coordinate)=>{
    const screen=coordinate*size*scale/100+offset;
    const shift=screen<size*.29?size*.29-screen:screen>size*.71?size*.71-screen:0;
    return clamp(offset+shift,size*(1-scale),0);
  };
  cameraX=updateAxis(cameraX,hubSize.width,walker.x);
  cameraY=updateAxis(cameraY,hubSize.height,walker.y);
  const key=`${cameraX.toFixed(2)}/${cameraY.toFixed(2)}/${scale}`;
  if(lastCamera===key)return;
  lastCamera=key;
  hub.style.setProperty('--camera-x',cameraX.toFixed(2)+'px');
  hub.style.setProperty('--camera-y',cameraY.toFixed(2)+'px');
  hub.style.setProperty('--camera-scale',scale);
}
function motion(dt,dx,dy){
  if(scoutWalk){
    if(scoutWalk.paused)return true;
    if(dx||dy){
      cancelActivityRoute();
      return false;
    }
    const speed=17;
    const step=window.JLCompanions.advanceScoutWalk(dt,speed);
    if(step==='unavailable'){
      cancelJourney();
      showNotice('Scout’s path was interrupted. Open Scout quest to try again or go there now.');
    }else if(step==='leading'){
      if(!scoutWalk.leading){
        scoutWalk.leading=true;
        showNotice('Scout: Follow me to the Portfolio Center.',0);
      }
      guideAlongRoute(dt);
      advanceRoute(walker,route,speed*dt,blocked);
    }
    return true;
  }
  if(!ride)return false;
  if(dx||dy){
    loop=[];route=[];
    const length=Math.max(1,Math.hypot(dx,dy));
    const easing=1-Math.exp(-dt*5);
    bikeVX+=(dx/length*31-bikeVX)*easing;
    bikeVY+=(dy/length*31-bikeVY)*easing;
    moveOnFloor(walker,bikeVX*dt,bikeVY*dt,blocked);
  }else if(route.length){
    bikeVX=bikeVY=0;
    bikeSpeed=Math.min(33,bikeSpeed+dt*34);
    const end=route.at(-1);
    const remaining=Math.hypot(walker.x-end[0],walker.y-end[1]);
    advanceRoute(walker,route,Math.min(bikeSpeed,Math.max(8,remaining*5))*dt,blocked);
  }else{
    bikeVX=bikeVY=bikeSpeed=0;
  }
  return true;
}
let lastTrail='';
function frame(time,moving,manual){
  if(scoutWalk?.leading&&!route.length){
    if(scoutWalk.paused||scoutWalk.time<scoutWalk.cueUntil)return;
    const [x,y]=scoutWalk.destination;
    if(Math.hypot(walker.x-x,walker.y-y)<1.4)arriveWithScout();
    else{
      cancelJourney();
      showNotice('Scout’s path was interrupted. Open Scout quest to try again or go there now.');
    }
    return;
  }
  if(manual)arrival=null;
  if(rest&&moving){rest=false;explorer.classList.remove('is-resting');notice.hidden=true}
  if(arrival&&!route.length){
    const target=arrival;
    arrival=null;
    if(Math.hypot(target.target[0]-walker.x,target.target[1]-walker.y)<1)target.complete();
  }
  if(ride&&loop.length&&!route.length&&!manual){
    if(++loopIndex===loop.length){setRide(false);showNotice('You completed the town loop.')}
    else route=pathTo(...loop[loopIndex]);
  }
  const visibleRoute=route.length&&!reduced.matches?`${walker.x},${walker.y} ${route.map(p=>p.join(',')).join(' ')}`:'';
  if(lastTrail!==visibleRoute){trail.setAttribute('points',visibleRoute);lastTrail=visibleRoute}
  if(!scoutWalk&&!pin.hidden&&time>markerUntil)pin.hidden=true;
  hub.classList.toggle('behind-tree',walker.x<14&&walker.y>=34&&walker.y<48);
  hub.classList.toggle('behind-bench',!rest&&walker.x>13&&walker.x<23&&walker.y>=37&&walker.y<44.7);
  camera();
}
function cancelActivityRoute(){
  if(scoutWalk){
    scoutWalk.highlight?.classList.remove('scout-landmark');
    scoutWalk=null;
    scoutQuestions.hidden=true;
    window.JLCompanions?.endScoutWalk();
    notice.hidden=true;
    pin.hidden=true;
    update();
  }
  arrival=null;loop=[];rest=false;bikeVX=bikeVY=bikeSpeed=0;
  explorer.classList.remove('is-resting');
}
function resetMovement(){
  cancelActivityRoute();
  if(ride)setRide(false);
}
function travel(room,walk){
  dismiss();
  if(walk){
    if(current!=='hub')showScene('hub');
    beginDoorJourney(room);
    mark(approaches[room]);
  }else{
    showScene(room);
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-town-play],[data-town-route],[data-town-skip],[data-town-reference],[data-town-choice]');
  if(!b)return;
  if(b.dataset.townPlay){action(b.dataset.townPlay);return}
  if(b.dataset.townRoute||b.dataset.townSkip){travel(b.dataset.townRoute||b.dataset.townSkip,!!b.dataset.townRoute);return}
  if(b.dataset.townReference){
    saved.reference=b.dataset.townReference;save();
    screen('cafe','Café Launch · Reference studied','Take your idea to Marketing Gym',`<p>You’ll match the reference to an audience and a practical offer.</p>${travelButtons('skills')}`);
    return;
  }
  if(choices[b.dataset.townChoice]){
    saved.choice=b.dataset.townChoice;delete saved.report;save();
    if(current==='results'){openStage(2);return}
    screen('cafe','Café Launch · Offer selected','Take your plan to Campaign Arena',`<p>${choices[saved.choice].title} is ready for the launch simulation.</p>${travelButtons('results')}`);
  }
});
panel.addEventListener('change',e=>{
  const select=e.target;
  if(select.dataset.townWall!==undefined){
    const n=Number(select.dataset.townWall),id=select.value===''?null:Number(select.value);
    const order=saved.wall||[null,null,null];
    const previous=order.indexOf(id);
    if(id!==null&&previous>=0)order[previous]=order[n];
    order[n]=id;saved.wall=order;save();wall(false);
    body.querySelector(`[data-town-wall="${n}"]`).focus({preventScroll:true});
  }
  if(select.dataset.townStack!==undefined){
    clearInterval(runTimer);
    const n=Number(select.dataset.townStack);
    saved.stack??=[];
    saved.stack[n]=select.value===''?null:Number(select.value);
    toolRun=0;save();workbench(false);
    body.querySelector(`[data-town-stack="${n}"]`).focus({preventScroll:true});
  }
});
panel.addEventListener('close',()=>{clearInterval(runTimer);if(view==='workbench')toolRun=0});
window.addEventListener('jl-scene',e=>{
  if(scoutDisplay){
    scoutDisplay.classList.remove('scout-display');
    scoutDisplay.querySelectorAll('.scout-display-guide,.scout-display-label').forEach(el=>el.remove());
    scoutDisplay.removeAttribute('aria-describedby');
    scoutDisplay=null;
    tools.classList.remove('scout-arrival');
  }
  resetMovement();setProps();update();tools.hidden=e.detail!=='hub';notice.hidden=true;
  if(panel.open)dismiss();
  if(saved.started&&!saved.report&&e.detail===steps[next()][0]){
    showNotice(steps[next()][1]+' at the Café Launch marker.');
  }
});
window.addEventListener('resize',setProps);
hub.addEventListener('pointerdown',e=>{
  if(scoutWalk?.paused&&!e.target.closest('button'))e.stopImmediatePropagation();
},true);
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&scoutWalk?.paused&&!document.querySelector('dialog[open]')){
    e.preventDefault();
    e.stopImmediatePropagation();
    toggleScoutPause();
    return;
  }
  if(current==='hub'&&e.key.toLowerCase()==='g'&&!e.repeat&&!document.querySelector('dialog[open]'))wave();
},true);
new ResizeObserver(setProps).observe(hub);
tools.hidden=current!=='hub';
setProps();update();
function cafeCompletion(){
  return choices[saved.stamp?.choice]?{id:'cafe',title:'Café Launch',result:saved.stamp.choice}:null;
}
window.JLTownPlay={
  cafeCompletion,
  mark,motion,frame,floorNear,cancel:cancelActivityRoute,
  riding:()=>ride,
  cafeProgress:()=>!saved.started?'new':saved.report?'complete':steps[next()][0],
  open:id=>id==='cafe-room'?(saved.started?openStage({projects:0,skills:1,results:2}[current]):cafe()):action(id),
  surface:()=>document.body.dataset.townLayout==='portrait'
    ?Math.abs(walker.x-50)<5||[31,56,77,94].some(y=>Math.abs(y-walker.y)<3)
    :Math.abs(walker.x-50)<7||Math.abs(walker.y-48)<5||Math.abs(walker.x-50)<25&&walker.y>55,
  passportMarkup:()=>[
    scoutResult()?`<section class="town-passport-stamp scout-passport-stamp"><strong>Scout’s First Find stamp</strong><span>Creative choice · ${scoutResult().title}</span><div><button data-town-play="scout">Review Professor Justine’s feedback</button></div></section>`:'',
    saved.stamp&&choices[saved.stamp.choice]?`<section class="town-passport-stamp"><strong>Café Launch stamp</strong><span>${choices[saved.stamp.choice].title}</span><div><button data-town-play="stamp-view">Review decisions and results</button><button data-town-play="case">Hospitality case study</button></div></section>`:''
  ].join(''),
  showStamp:()=>{
    const record=saved.stamp,c=choices[record?.choice];
    if(!c)return;
    screen('stamp','Explorer passport · Café Launch','Your saved launch',`<div class="town-play-card"><p><strong>${c.title}</strong></p><p>${c.audience}</p><p>${c.offer}</p><p>Creative direction · ${record.reference==='occasion'?'Lead with the afternoon occasion':'Lead with the product and offer'}</p><p><strong>Simulated outcome</strong> · ${c.outcome}</p></div><button data-town-play="case">Read the real hospitality case study</button>`);
  }
};
})();
