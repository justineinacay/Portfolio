/* Collective agents are local animated town companions, not live AI sessions. */
(()=>{
const agents={"job": {"src": "assets/characters/collective-agents/collective-atlas-v55.png", "width": 1774, "height": 887, "frames": [[78, 44, 293, 368], [78, 489, 293, 363]], "name": "Job", "role": "Talent & opportunities", "activity": "Scouting opportunities", "section": "experience", "color": "#5c9dff", "sleep": {"src": "assets/characters/collective-agents/sleeping-atlas-v57.png", "width": 2172, "height": 724, "frame": [86, 147, 397, 459]}}, "code": {"src": "assets/characters/collective-agents/collective-atlas-v55.png", "width": 1774, "height": 887, "frames": [[546, 34, 239, 378], [546, 480, 240, 372]], "name": "Code", "role": "Build & automate", "activity": "Building a workflow", "section": "tools", "color": "#57dfc2", "sleep": {"src": "assets/characters/collective-agents/sleeping-atlas-v57.png", "width": 2172, "height": 724, "frame": [657, 141, 318, 465]}}, "create": {"src": "assets/characters/collective-agents/collective-atlas-v55.png", "width": 1774, "height": 887, "frames": [[963, 35, 292, 377], [958, 480, 297, 372]], "name": "Create", "role": "Design & produce", "activity": "Painting a new idea", "section": "projects", "color": "#f6ce69", "sleep": {"src": "assets/characters/collective-agents/sleeping-atlas-v57.png", "width": 2172, "height": 724, "frame": [1161, 141, 388, 465]}}, "orbit": {"src": "assets/characters/collective-agents/collective-atlas-v55.png", "width": 1774, "height": 887, "frames": [[1421, 39, 261, 373], [1422, 484, 260, 368]], "name": "Orbit", "role": "Manage & coordinate", "activity": "Checking the town plan", "section": "skills", "color": "#b489ff", "sleep": {"src": "assets/characters/collective-agents/sleeping-atlas-v57.png", "width": 2172, "height": 724, "frame": [1717, 147, 359, 459]}}};

const walkSheet={"src": "assets/characters/collective-agents/walking-atlas-v67.png", "width": 1448, "height": 1086, "frames": {"job": [[98, 34, 243, 302], [98, 388, 243, 294], [98, 741, 242, 302]], "code": [[462, 27, 196, 309], [462, 382, 196, 300], [462, 734, 196, 309]], "create": [[772, 27, 240, 308], [772, 382, 241, 300], [772, 734, 241, 309]], "orbit": [[1137, 32, 215, 304], [1137, 386, 215, 295], [1137, 739, 215, 304]]}};
const reduce=matchMedia('(prefers-reduced-motion:reduce)'),layer=document.createElement('div');layer.className='collective-companions';hub.append(layer);
function art(id){const a=agents[id];return `<span class="agent-art" aria-hidden="true">${a.frames.map(([x,y,w,h],i)=>`<span class="agent-frame agent-frame-${i}" style="--agent-aspect:${w/h}"><img src="${a.src}" alt="" style="width:${a.width/w*100}%;height:${a.height/h*100}%;left:${-x/w*100}%;top:${-y/h*100}%" loading="eager"></span>`).join('')}${walkArt(id)}${sleepArt(a)}<span class="agent-sleep-symbol">z Z</span></span>`}
function walkArt(id) {
  const frames=walkSheet.frames[id], height=Math.max(...frames.map(frame=>frame[3]));
  return frames.map(([x,y,w,h],index)=>
    `<span class="agent-frame agent-walk agent-walk-${index}" style="--walk-width:${w/height};--walk-height:${h/height}"><img src="${walkSheet.src}" alt="" style="width:${walkSheet.width/w*100}%;height:${walkSheet.height/h*100}%;left:${-x/w*100}%;top:${-y/h*100}%"></span>`
  ).join('');
}
function sleepArt(a){const [x,y,w,h]=a.sleep.frame;return `<span class="agent-frame agent-frame-sleep" style="--agent-aspect:${w/h}"><img src="${a.sleep.src}" alt="" style="width:${a.sleep.width/w*100}%;height:${a.sleep.height/h*100}%;left:${-x/w*100}%;top:${-y/h*100}%" loading="eager"></span>`}
const people=Object.entries(agents).map(([id,a],index)=>{const button=document.createElement('button');button.type='button';button.className='collective-agent is-working';button.dataset.agent=id;button.setAttribute('aria-label',`${a.name} · ${a.role}. Inspect companion`);button.style.setProperty('--agent-color',a.color);button.innerHTML=art(id)+`<span class="agent-caption"><strong>${a.name}</strong><span>${a.activity}</span></span>`;layer.append(button);return{id,...a,button,index,x:0,y:0,route:[],stop:1.5+index*1.8,point:0}});
const arrival=document.createElement('div');arrival.className='arrival-companions';arrival.setAttribute('aria-hidden','true');arrival.innerHTML=Object.entries(agents).map(([id,a],i)=>`<div class="arrival-companion" data-agent="${id}" style="--companion-order:${i};--agent-color:${a.color}">${art(id)}<span>${a.name}</span></div>`).join('');document.querySelector('#arrivalLoader').insertBefore(arrival,document.querySelector('.arrival-copy'));
let clearanceX=2,clearanceY=5;
function agentBlocked(x,y){return blocked(x,y)||blocked(x,y-clearanceY)||blocked(x-clearanceX,y-clearanceY*.5)||blocked(x+clearanceX,y-clearanceY*.5)}
function safe(x,y){x=Math.round(x);y=Math.round(y);if(!agentBlocked(x,y))return[x,y];for(let r=1;r<20;r++)for(let d=-r;d<=r;d++)for(const [dx,dy]of [[d,-r],[d,r],[-r,d],[r,d]])if(!agentBlocked(x+dx,y+dy))return[x+dx,y+dy];return[50,97]}
function path(from,to){
  const goal=safe(...to);
  if(Math.hypot(goal[0]-from[0],goal[1]-from[1])<.01)return [];
  return findWalkPath(from,goal,agentBlocked);
}
function anchors(){const morning=['dawn','morning'].includes(game.dataset.daylight);return document.body.dataset.townLayout==='portrait'?{job:[[47,42],[50,45],[53,47]],code:[[16,81],[34,81],[46,76]],create:[morning?[32,79]:[62,56],[83,56],[54,59]],orbit:[[86,75],[90,79],[86,81]]}:{job:[[24,50],[29,51],[33,51]],code:[[74,87],[81,92],[91,86]],create:[morning?[62,52]:[13,85],[24,91],[35,86]],orbit:[[57,42],[65,47],[72,44]]}}
// Each companion has a distinct visible station beside its part of town.
const sleepSpots = {
  portrait: {job:[48,43], code:[22,81], create:[86,54], orbit:[86,82]},
  landscape: {job:[24,49], code:[84,90], create:[14,89], orbit:[64,43]}
};
let geometry='',last=0,area={width:0,height:0},stepLength=8,actorSize=0;
const bedtime = () => ['dusk','night'].includes(game.dataset.daylight);
const actorGap=5;

function actorBounds(person,x=person.x,y=person.y){
  const px=x*area.width/100,py=y*area.height/100;
  return {left:px-person.halfWidth,right:px+person.halfWidth,top:py-person.height,bottom:py};
}

function overlapsActor(a,b){
  return a.left<b.right+actorGap&&a.right>b.left-actorGap&&a.top<b.bottom+actorGap&&a.bottom>b.top-actorGap;
}

function clearCastPosition(person,x,y,occupied){
  const bounds=actorBounds(person,x,y);
  return bounds.left>=0&&bounds.right<=area.width&&bounds.top>=0&&
    !occupied.some(other=>overlapsActor(bounds,other));
}

// The explorer keeps the walking route. Nearby characters yield just enough to clear the sprite.
function yieldPosition(person,occupied){
  const {x,y}=person;
  if(clearCastPosition(person,x,y,occupied))return;
  const xs=[x],ys=[y];
  for(const other of occupied){
    const gap=actorGap+.1;
    xs.push((other.left-gap-person.halfWidth)*100/area.width,(other.right+gap+person.halfWidth)*100/area.width);
    ys.push((other.top-gap)*100/area.height,(other.bottom+gap+person.height)*100/area.height);
  }
  const floor=person.route?agentBlocked:blocked;
  const candidates=xs.flatMap(nx=>ys.map(ny=>[nx,ny]))
    .filter(([nx,ny])=>!floor(nx,ny)&&clearCastPosition(person,nx,ny,occupied))
    .sort(([ax,ay],[bx,by])=>Math.hypot((ax-x)*area.width,(ay-y)*area.height)-Math.hypot((bx-x)*area.width,(by-y)*area.height));
  const point=candidates.find(candidate=>clearWalkSegment([x,y],candidate,floor))||candidates[0];
  if(point)[person.x,person.y]=point;
}

function playerBounds(){
  const riding=explorer.classList.contains('is-riding');
  const resting=explorer.classList.contains('is-resting');
  return actorBounds({x:walker.x,y:walker.y,halfWidth:actorSize*(riding?.45:.38),height:actorSize*(riding?1.17:resting?.92:1.03)});
}

function placeCast(){
  const occupied=[playerBounds()];
  for(const person of [...residents,...people]){
    if(!person.halfWidth||(!person.anchor&&!person.route))continue;
    yieldPosition(person,occupied);
    occupied.push(actorBounds(person));
    if(person.route)place(person);
    else {
      const [x,y]=person.anchor;
      const translation=`${(person.x-x)*area.width/100}px ${(person.y-y)*area.height/100}px`;
      if(person.button.style.translate!==translation)person.button.style.translate=translation;
      const target=townNPCs[person.id];
      if(target[0]!==person.x||target[1]!==person.y)townNPCs[person.id]=[person.x,person.y];
    }
  }
}

function place(agent) {
  const translation=`${agent.x * area.width / 100}px ${agent.y * area.height / 100}px`;
  if(agent.button.style.translate!==translation)agent.button.style.translate=translation;
  const depth=String(15+Math.round(agent.y));
  if(agent.button.style.zIndex!==depth)agent.button.style.zIndex=depth;
}

function setActivity(agent, activity) {
  const sketching=agent.id==='create'&&activity==='working'&&agent.point===0&&['dawn','morning'].includes(game.dataset.daylight);
  const description = {sleeping:'Sleeping until dawn', 'heading-home':agent.patrolling?'Making a last round':'Heading to bed', walking:agent.activity, working:sketching?'Sketching at the fountain':agent.activity}[activity];
  if (agent.button.dataset.activity === activity&&agent.button.dataset.description===description) return;
  agent.button.dataset.description=description;
  agent.button.dataset.activity = activity;
  if(activity==='walking'||activity==='heading-home'){
    if(!agent.button.classList.contains('is-walking')){
      agent.distance=0;
      agent.button.dataset.stride='1';
    }
  }
  agent.button.classList.toggle('is-sleeping', activity === 'sleeping');
  agent.button.classList.toggle('is-working', activity === 'working');
  agent.button.classList.toggle('is-walking', activity === 'walking' || activity === 'heading-home');
  agent.button.querySelector('.agent-caption>span').textContent = description;
  agent.button.setAttribute('aria-label', `${agent.name} · ${description}. Inspect companion`);
}

function planBedtime(agent, settle = false) {
  const layout = document.body.dataset.townLayout || 'landscape';
  const [x,y] = safe(...sleepSpots[layout][agent.id]);
  agent.patrolling=agent.id==='orbit'&&game.dataset.daylight==='dusk'&&!settle&&!reduce.matches;
  const check=layout==='portrait'?[91,82]:[68,61];
  const finalRound=agent.patrolling?path([agent.x,agent.y],check):[];
  agent.route=settle||reduce.matches ? [] : finalRound.concat(path(finalRound.at(-1)||[agent.x,agent.y],[x,y]));
  agent.patrolling=!!finalRound.length;
  if (!agent.route.length) {
    agent.x = x;
    agent.y = y;
    setActivity(agent,'sleeping');
  } else {
    setActivity(agent,'heading-home');
  }
  place(agent);
}

function reset(rect) {
  const key = `${rect.width}/${rect.height}/${document.body.dataset.townLayout}`;
  if (geometry === key || !rect.width || !rect.height) return;
  geometry = key;
  endConversation();
  area = {width:rect.width,height:rect.height};
  actorSize=parseFloat(getComputedStyle(hub).getPropertyValue('--hub-actor'));
  const size = actorSize * .98;
  stepLength=Math.max(6,size*.15);
  clearanceX = size / rect.width * 19;
  clearanceY = size / rect.height * 26;
  const routes = anchors();
  for(const resident of residents){
    resident.halfWidth=actorSize*(resident.id==='guide'?.33:.29);
    resident.height=actorSize*.98;
  }
  for (const agent of people) {
    const height=agent.button.offsetHeight;
    const aspect=Math.max(...[...agent.frames,agent.sleep.frame].map(([, , w,h])=>w/h));
    agent.halfWidth=height*(aspect/2+.025);
    agent.height=height*1.04;
    [agent.x,agent.y] = safe(...routes[agent.id][0]);
    agent.point = 0;
    agent.route = [];
    agent.stop = 1.5 + agent.index * 1.8;
    if (bedtime()) planBedtime(agent, true);
    else { setActivity(agent,'working'); place(agent); }
  }
}

function walkStep(agent, distance) {
  const x=agent.x, y=agent.y;
  advanceRoute(agent,agent.route,distance,agentBlocked);
  const dx=agent.x-x,dy=agent.y-y;
  if(Math.abs(dx)>.008){
    const direction=dx<0?'-1':'1';
    if(agent.direction!==direction){
      agent.direction=direction;
      agent.button.style.setProperty('--agent-direction',direction);
    }
  }
  agent.distance=(agent.distance||0)+Math.hypot(dx*area.width,dy*area.height)/100;
  const stride=String([0,1,2,1][Math.floor(agent.distance/stepLength)%4]);
  if(agent.button.dataset.stride!==stride)agent.button.dataset.stride=stride;
}

// Companions meet on reachable floor, then take turns speaking.
const agentPairs=[['job','orbit'],['create','code'],['orbit','create'],['code','job']];
const conversations={
  professor:{
    dawn:['Morning, Professor. What should we check first?','Let’s make sure the first brief has a clear goal.'],
    day:['The next campaign brief is ready to review.','Good. Start with what the customer needs to do next.'],
    dusk:['I’m wrapping up. What should I leave ready?','A short note on the next decision will help us tomorrow.']
  },
  guide:{
    dawn:['Good morning, Scout. Where should I start?','Check the path to the Quest Board before travelers arrive.'],
    day:['A traveler asked me where to begin.','Send them to me. I can point them toward a quest or the portfolio.'],
    dusk:['I’m heading home after this round.','I’ll show the last travelers the way back to the plaza.']
  },
  fountain:{
    dawn:['The fountain’s catching the first light.','Let’s go check the noticeboard before it gets busy.'],
    day:['I’ve been sketching ideas by the fountain.','Let’s see which one makes the café offer easiest to spot.']
  },
  gallery:{day:['The display wall is ready to rearrange.','Put a piece with a clear offer where visitors will see it first.']},
  arena:{day:['Did the last traveler review their campaign?','Yes. They can revisit their choices from the campaign board.']},
  shop:{day:['The sample form is ready to test.','Let’s check where the inquiry goes next.']},
  plaza:{
    dawn:['The plaza’s quiet this morning.','A good time to check what’s on the Quest Board.'],
    day:['Anyone need a hand at the Quest Board?','I’ll check it on my next round.']
  }
};
function areaAt(x,y){
  const fountain=document.body.dataset.townLayout==='portrait'?[50,79]:[50,48.5];
  const landmarks=[['fountain',fountain],['gallery',approaches.projects],['arena',approaches.results],['shop',approaches.tools],['lab',approaches.experience]];
  let nearest='plaza',distance=16;
  for(const [id,[px,py]] of landmarks){
    const separation=Math.hypot(x-px,y-py);
    if(separation<distance){nearest=id;distance=separation}
  }
  return nearest;
}
const residentTopics={
  professor:{
    lab:['I’m taking a brief into the Lab.','Bring one audience and one action. We’ll test the plan from there.'],
    fountain:['Could this café idea work outside the plaza?','It could. Start with the audience nearest the café.'],
    gallery:['I’ve brought a new piece for the display wall.','Show the artwork first, then explain what the campaign asked people to do.'],
    arena:['The campaign review is ready.','Read the score alongside the brief and the decisions behind it.'],
    shop:['I’ve connected the form and the follow-up step.','Try a sample response and check that it reaches the right person.']
  },
  guide:{
    lab:['Is this the entrance to the Lab?','Yes. Head inside to see the projects behind Justine’s work.'],
    fountain:['Travelers keep stopping here by the fountain.','Point out the coin toss. They can pick up the quest whenever they’re ready.'],
    gallery:['Someone asked where they can see real artwork.','Send them to the Portfolio Center and show them the display wall.'],
    arena:['A traveler just finished the practice campaign.','Remind them to open the debrief before they leave the Arena.'],
    shop:['Where can a traveler try the tools?','The Tools Shop has a sample workflow they can run.']
  }
};
const agentById = Object.fromEntries(people.map(agent=>[agent.id,agent]));
const conversationBubble=document.createElement('div');
conversationBubble.className='agent-conversation-bubble';
conversationBubble.hidden=true;
conversationBubble.innerHTML='<strong class="conversation-speaker"></strong><span class="conversation-line"></span><button type="button" class="conversation-join">Join conversation</button>';
hub.append(conversationBubble);
const joinButton=conversationBubble.querySelector('.conversation-join');
let meeting=null,nextConversation=4,conversationIndex=0,chatPhase='',duskChatUsed=false;
function routeLength(start,route){
  let length=0,previous=start;
  for(const point of route){
    length+=Math.hypot(point[0]-previous[0],point[1]-previous[1]);
    previous=point;
  }
  return length;
}
function endConversation(){
  if(!meeting)return;
  for(const person of meeting.speakers){
    person.button.classList.remove('is-chatting');
    if(!agentById[person.id])continue;
    person.route=[];
    person.stop=2;
    if(bedtime())planBedtime(person,current!=='hub'||reduce.matches);
  }
  if(conversationBubble.contains(document.activeElement))hub.focus({preventScroll:true});
  conversationBubble.hidden=true;
  meeting=null;
}
function reserveMeeting(speakers,targets,phase,zone){
  const occupied=[playerBounds(),...[...residents,...people]
    .filter(person=>!speakers.includes(person)&&person.halfWidth)
    .map(person=>actorBounds(person))];
  const routes=[];
  for(const [i,person] of speakers.entries()){
    const goal=targets[i],origin=[person.x,person.y];
    let end=origin;
    if(agentById[person.id]){
      if(agentBlocked(...goal))return false;
      const route=path(origin,goal);
      if(routeLength(origin,route)>(phase==='dusk'?26:44))return false;
      if(!route.length&&Math.hypot(origin[0]-goal[0],origin[1]-goal[1])>1.5)return false;
      end=route.at(-1)||origin;
      routes.push([person,route,end]);
    }
    if(!clearCastPosition(person,...end,occupied))return false;
    occupied.push(actorBounds(person,...end));
  }
  const context=phase==='morning'?'day':phase;
  const host=speakers.find(person=>!agentById[person.id]);
  const localized=phase==='morning'&&host?residentTopics[host.id]?.[zone]:null;
  const topic=host?conversations[host.id]:conversations[zone]||conversations.plaza;
  const lines=localized||topic[context]||conversations.plaza[context];
  meeting={speakers,routes,lines,phase,zone,remaining:phase==='dusk'?7:11,speaker:-1};
  for(const [agent,route] of routes)agent.route=route;
  return true;
}
function beginConversation(phase){
  if(!area.width)return false;
  const available=person=>!(person.id==='guide'&&scoutWalk)&&!person.button.matches(':hover,:focus-visible')&&person.button.dataset.activity!=='sleeping';
  const offset=Math.max(4,(actorSize*.84+actorGap)*100/area.width);
  const groupOrder=phase==='dusk'?['guide','professor']:['professor','guide','agents'];
  for(let i=0;i<groupOrder.length;i++){
    const index=(conversationIndex+i)%groupOrder.length;
    const group=groupOrder[index];
    const host=residents.find(person=>person.id===group);
    if(host&&available(host)){
      const companions=people.filter(available).sort((a,b)=>Math.hypot(a.x-host.x,a.y-host.y)-Math.hypot(b.x-host.x,b.y-host.y));
      const [x,y]=[host.x,host.y];
      const slots=[[x+offset,y+1],[x-offset,y+1],[x,y+Math.min(6,30/area.height*100)]];
      const nearby=areaAt(x,y);
      const zone=nearby==='plaza'?(host.id==='professor'?'lab':'arena'):nearby;
      for(const agent of companions){
        if(slots.some(point=>reserveMeeting([agent,host],[point,[x,y]],phase,zone))){
          conversationIndex=index+1;
          return true;
        }
      }
    }
    if(group!=='agents')continue;
    for(const [left,right] of agentPairs){
      const agents=[agentById[left],agentById[right]];
      if(!agents.every(available))continue;
      const positions=agents.map(({x,y})=>[x,y]);
      const middle=[(agents[0].x+agents[1].x)/2,(agents[0].y+agents[1].y)/2];
      for(const [x,y] of [middle,...positions]){
        if(x<16||x>84||y<24||y>91)continue;
        if(reserveMeeting(agents,[[x-offset/2,y],[x+offset/2,y]],phase,areaAt(x,y))){
          conversationIndex=index+1;
          return true;
        }
      }
    }
  }
  return false;
}
function showLine(index){
  const agent=meeting.speakers[index];
  conversationBubble.querySelector('.conversation-speaker').textContent=agent.name;
  conversationBubble.querySelector('.conversation-line').textContent=meeting.lines[index];
  const label=window.JLTownDialogue.newReaction(meeting.speakers)?'Join · quest update':'Join conversation';
  joinButton.textContent=label;
  joinButton.setAttribute('aria-label',label+' with '+meeting.speakers.map(person=>person.name).join(' and '));
  conversationBubble.dataset.place=meeting.zone;
  conversationBubble.dataset.phase=meeting.phase;
  conversationBubble.dataset.speaker=agent.id;
  conversationBubble.style.setProperty('--chat-color',agent.color);
  conversationBubble.style.left=agent.x+'%';
  conversationBubble.style.top=agent.y+'%';
  conversationBubble.style.setProperty('--chat-height',agent.button.offsetHeight+'px');
  conversationBubble.hidden=false;
  const world=hub.getBoundingClientRect();
  const scale=world.width/area.width||1;
  const talkButtons=[...hub.querySelectorAll('.npc-bubble')].map(node=>node.getBoundingClientRect());
  const speakerX=agent.x*area.width/100;
  const halfWidth=conversationBubble.offsetWidth/2;
  const shifts=[0,58,-58,105,-105];
  for(const shift of shifts){
    const center=clamp(speakerX+shift,halfWidth+4,area.width-halfWidth-4);
    conversationBubble.style.setProperty('--chat-shift',center-speakerX+'px');
    const bounds=conversationBubble.getBoundingClientRect();
    const clear=bounds.left>=world.left+scale&&bounds.right<=world.right-scale
      &&talkButtons.every(target=>bounds.right+4<target.left||bounds.left>target.right+4||bounds.bottom+4<target.top||bounds.top>target.bottom+4);
    if(clear)break;
  }
  meeting.speakers.forEach((person,i)=>person.button.classList.toggle('is-chatting',i===index));
}
function updateConversation(elapsed,active){
  const phase=game.dataset.daylight||'morning';
  if(phase!==chatPhase){
    endConversation();
    chatPhase=phase;
    duskChatUsed=false;
    nextConversation=phase==='dusk'?0:phase==='dawn'?2:4;
  }
  if(!active||phase==='night'||reduce.matches){
    endConversation();
    return;
  }
  if(!meeting){
    if(phase==='dusk'&&duskChatUsed)return;
    nextConversation-=elapsed;
    if(nextConversation>0)return;
    const started=beginConversation(phase);
    if(phase==='dusk')duskChatUsed=started;
    nextConversation=started?14:2;
    return;
  }
  if(!conversationBubble.hidden&&joinButton.matches(':hover,:focus-visible'))return;
  if(!conversationBubble.hidden){
    const speaker=meeting.speakers[meeting.speaker];
    conversationBubble.style.left=speaker.x+'%';
    conversationBubble.style.top=speaker.y+'%';
  }
  meeting.remaining-=elapsed;
  if(meeting.speaker<0&&meeting.routes.every(([agent])=>!agent.route.length)){
    if(meeting.routes.some(([agent,,goal])=>Math.hypot(agent.x-goal[0],agent.y-goal[1])>1.5)){endConversation();return}
    meeting.speaker=0;
    meeting.remaining=phase==='dusk'?3:4;
    showLine(0);
  }else if(meeting.remaining<=0){
    if(meeting.speaker===0){
      meeting.speaker=1;
      meeting.remaining=phase==='dusk'?3:4;
      showLine(1);
    }else endConversation();
  }
}

const residents=[
  {id:'professor',name:'Professor Justine',color:'#ffda86'},
  {id:'guide',name:'Scout',color:'#97eddf'}
].map((person,index)=>({
  ...person,index,button:hub.querySelector(`.resident[data-npc="${person.id}"]`),
  x:0,y:0,anchor:null,target:null,delay:2+index*3
}));
const scout=residents.find(person=>person.id==='guide');
const scoutCallout=scout.button.querySelector('.npc-bubble b');
let scoutWalk=null;

function startScoutWalk(points){
  if(!area.width||!scout.anchor||!points.length)return false;
  const lead={x:walker.x,y:walker.y};
  let onward=points.slice();
  const distance=110*actorSize/Math.min(area.width,area.height);
  advanceRoute(lead,onward,distance,blocked);
  const meetingPoint=[lead.x,lead.y];
  const explorerBounds=playerBounds();
  const blockedOnApproach=(x,y)=>blocked(x,y)||overlapsActor(actorBounds(scout,x,y),explorerBounds);
  const position=[scout.x,scout.y];
  const approach=findWalkPath(position,meetingPoint,blockedOnApproach);
  const walkTogether=!approach.length&&Math.hypot(scout.x-lead.x,scout.y-lead.y)>1;
  if(walkTogether){
    // In a narrow passage the explorer makes room by moving first.
    const destination=points.at(-1);
    onward=findWalkPath(position,destination,blocked);
    if(!onward.length&&Math.hypot(scout.x-destination[0],scout.y-destination[1])>1)return false;
  }
  if(meeting?.speakers.includes(scout))endConversation();
  scout.target=null;
  scout.returning=false;
  scoutWalk={approach,onward,meetingPoint,leading:walkTogether,walkTogether};
  scout.button.dataset.scoutWalking='';
  scoutCallout.textContent=walkTogether?'Follow Scout':'Scout is coming';
  return true;
}

function advanceScoutWalk(elapsed,speed){
  if(!scoutWalk)return 'unavailable';
  const {approach,onward,meetingPoint,leading}=scoutWalk;
  const points=leading?onward:approach;
  advanceRoute(scout,points,(scoutWalk.walkTogether?speed+5:leading?speed:24)*elapsed,blocked);
  scout.button.classList.toggle('is-pacing',!!points.length);
  if(leading)return 'leading';
  if(approach.length)return 'meeting';
  if(Math.hypot(scout.x-meetingPoint[0],scout.y-meetingPoint[1])>1)return 'unavailable';
  scoutWalk.leading=true;
  scoutCallout.textContent='Follow Scout';
  return 'leading';
}

function endScoutWalk(){
  if(!scoutWalk)return;
  scoutWalk=null;
  delete scout.button.dataset.scoutWalking;
  scoutCallout.textContent='Talk to Scout';
  scout.button.classList.remove('is-pacing');
  if(reduce.matches)return;
  scout.target=findWalkPath([scout.x,scout.y],scout.anchor,blocked);
  scout.returning=!!scout.target.length;
}
const hintDialog=document.createElement('dialog');
hintDialog.className='agent-dialog town-hint-dialog';
hintDialog.setAttribute('aria-labelledby','townHintTitle');
hintDialog.innerHTML=`<button class="dialog-close" type="button" aria-label="Close conversation">×</button>
  <div class="kicker" data-hint-context></div><h2 id="townHintTitle" tabindex="-1">Join the conversation</h2>
  <p class="town-hint-greeting"></p>
  <aside class="town-chat-followup" hidden><strong></strong><p></p></aside>
  <section class="town-quest-offers" aria-label="Follow-up offers" hidden></section>
  <div class="town-hint-choices" role="group" aria-labelledby="townHintTopics">
    <h3 id="townHintTopics">Ask about</h3>
    <button data-hint-topic="campaign" type="button">Campaign progress</button>
    <button data-hint-topic="cafe" type="button">Café Launch</button>
    <button data-hint-topic="local" type="button">What’s happening nearby</button>
  </div>
  <section class="town-hint-response" aria-live="polite" hidden><h3></h3><p></p><p class="town-chat-callback" hidden></p></section>
  <div class="town-chat-replies" role="group" aria-labelledby="townHintReplies" hidden>
    <h3 id="townHintReplies">Your reply</h3><div class="town-chat-reply-options"></div>
  </div>
  <section class="town-chat-branch" aria-live="polite" hidden><p class="town-chat-player"></p><strong></strong><p class="town-chat-answer"></p></section>
  <div class="town-hint-footer"><button data-hint-action type="button" hidden></button><button data-hint-close type="button">Back to town</button></div>`;
document.body.append(hintDialog);
let joined=null,hintReturn=null,replySet=null;
const placeNames={lab:'Lab path',fountain:'Fountain',gallery:'Portfolio Center',arena:'Campaign Arena',shop:'Tools Shop',plaza:'Town plaza'};
const phaseNames={dawn:'Dawn',morning:'Morning',dusk:'Dusk',night:'Night'};
const progressHints={
  brief:['Pick the client whose problem you’d like to solve. The brief gives you a goal to judge each decision against.','Choose a client brief','data-journey','board'],
  plan:['Choose a specific audience and give them one clear reason to act. Use the client brief to decide which audience and offer fit together.','Plan at Marketing Gym','data-journey-visit','plan'],
  creative:['Look for an example that makes the offer easy to understand. Save a reference and explain how it supports the action you want people to take.','Choose creative at Portfolio Center','data-journey-visit','creative'],
  tools:['Pick tools for the steps your plan actually needs, especially the handoff from the first response to follow-up.','Build a toolkit at Tools Shop','data-journey-visit','tools'],
  review:['Choose a measure that reflects the client’s goal, then plan what happens after a customer responds.','Run the review at Campaign Arena','data-journey-visit','review'],
  complete:['Your campaign is complete. Open the debrief to see which decision is worth revisiting.','Review the campaign debrief','data-journey','feedback']
};
const cafeHints={
  new:['Create has a café brief waiting. You’ll study a real poster before choosing between walk-ins and delivery.','Open Café Launch'],
  projects:['Look at how the café poster gives people a reason to order. Decide whether your campaign should lead with the product or the occasion.','Find the café reference'],
  skills:['Think through who can visit in the afternoon and who is more likely to order from work. Choose the offer that fits.','Choose the café offer'],
  results:['Compare what your offer could achieve with what the café would need to deliver it. Save the simulation to your passport when you’re done.','Review the café launch'],
  complete:['Your launch is saved. Try the other offer to compare its tradeoffs, or review the hospitality case study.','Open your café recap']
};
function describeTime(phase){
  return {
    dawn:'It’s early, so this is a good time to pick one thing to work on.',
    morning:'The town is active this morning.',
    dusk:'We’re winding down. Pick one short step, or pick up your saved plan tomorrow.',
    night:'The companions are asleep. I can still point you to your next campaign step.'
  }[phase]||'';
}
function localHint(phase,zone){
  const places={
    fountain:'Look for the coin marker if you’d like to make a wish by the fountain.',
    lab:'Justine’s Lab has the career wall and the work behind his campaigns.',
    gallery:'The display wall in Portfolio Center lets you arrange pieces from real hospitality campaigns.',
    arena:'Campaign Arena has the campaign review and the context behind Justine’s reported results.',
    shop:'The sample workflow in Tools Shop shows how an inquiry moves from capture to follow-up.',
    plaza:'The Quest Board and the Scout can help you find your next stop.'
  };
  return describeTime(phase)+' '+places[zone];
}
function closeHints(){
  hintDialog.close();
  if(hintReturn?.isConnected&&!hintReturn.closest('[hidden],dialog:not([open])'))hintReturn.focus({preventScroll:true});
  else if(current==='hub')hub.focus({preventScroll:true});
}
function askHint(topic){
  const {phase,zone,speakers}=joined;
  const specialist={campaign:['professor','orbit','guide'],cafe:['create','code','professor'],local:['guide','job']};
  const speaker=specialist[topic].map(id=>speakers.find(person=>person.id===id)).find(Boolean)||speakers[0];
  const response=hintDialog.querySelector('.town-hint-response');
  const nextButton=hintDialog.querySelector('[data-hint-action]');
  const stage=window.JLJourney?.active()?(window.JLJourney.nextStage()||'complete'):'brief';
  const cafe=window.JLTownPlay?.cafeProgress()||'new';
  const [text,label,attribute,value]=topic==='campaign'?progressHints[stage]
    :topic==='cafe'?[...cafeHints[cafe],'data-town-play','cafe']:[localHint(phase,zone)];
  for(const name of ['data-journey','data-journey-visit','data-town-play'])nextButton.removeAttribute(name);
  if(attribute)nextButton.setAttribute(attribute,value);
  nextButton.textContent=label||'';
  nextButton.hidden=!label;
  response.querySelector('h3').textContent=speaker.name;
  const timing=topic==='local'||phase==='morning'?'':describeTime(phase)+' ';
  response.querySelector('p').textContent=timing+text;
  const callback=response.querySelector('.town-chat-callback');
  const replyTopic=topic==='cafe'&&cafe==='complete'?'cafeRecap':topic;
  const past=window.JLTownDialogue.recall([speaker],replyTopic);
  callback.textContent=past?.text||'';
  callback.hidden=!past;
  response.hidden=false;
  const choices=hintDialog.querySelector('.town-chat-replies');
  const options=window.JLTownDialogue.replyOptions(replyTopic,stage);
  replySet={topic:replyTopic,speaker,options};
  choices.querySelector('.town-chat-reply-options').replaceChildren(...options.map(([label],index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.hintReply=index;
    button.textContent=label;
    button.setAttribute('aria-pressed','false');
    return button;
  }));
  choices.hidden=!options.length;
  hintDialog.querySelector('.town-chat-branch').hidden=true;
  for(const button of hintDialog.querySelectorAll('[data-hint-topic]'))button.setAttribute('aria-pressed',String(button.dataset.hintTopic===topic));
}
function reactToReply(index){
  const option=replySet?.options[index];
  if(!option)return;
  const {speaker,topic}=replySet;
  window.JLTownDialogue.remember(joined.speakers,topic,option);
  const branch=hintDialog.querySelector('.town-chat-branch');
  branch.querySelector('.town-chat-player').textContent='You: “'+option[0]+'”';
  branch.querySelector('strong').textContent=speaker.name;
  branch.querySelector('.town-chat-answer').textContent=option[2]+' '+window.JLTownDialogue.voice(speaker.id);
  branch.hidden=false;
  for(const button of hintDialog.querySelectorAll('[data-hint-reply]'))button.setAttribute('aria-pressed',String(Number(button.dataset.hintReply)===index));
  branch.scrollIntoView({block:'nearest'});
}
function openHints(speakers,phase,zone,line=''){
  hintReturn=captureModalOrigin(hintDialog);
  cancelJourney();
  const active=document.querySelector('dialog[open]');
  if(active&&active!==hintDialog)active.querySelector('.dialog-close')?.click();
  joined={speakers,phase,zone};
  hintDialog.querySelector('[data-hint-context]').textContent=phaseNames[phase]+' · '+placeNames[zone];
  hintDialog.querySelector('h2').textContent=speakers.length>1?'Talk with '+speakers.map(person=>person.name).join(' and '):'Chat with '+speakers[0].name;
  hintDialog.querySelector('.town-hint-greeting').textContent=line||'Ask about your campaign or what’s nearby.';
  hintDialog.querySelector('.town-hint-response').hidden=true;
  hintDialog.querySelector('[data-hint-action]').hidden=true;
  hintDialog.querySelector('.town-chat-replies').hidden=true;
  hintDialog.querySelector('.town-chat-branch').hidden=true;
  replySet=null;
  const milestone=window.JLTownDialogue.newReaction(speakers);
  const remembered=milestone?{speaker:milestone.speaker.name,text:window.JLTownDialogue.acknowledge(milestone)}:window.JLTownDialogue.recall(speakers);
  const followup=hintDialog.querySelector('.town-chat-followup');
  followup.querySelector('strong').textContent=remembered?.speaker||'';
  followup.querySelector('p').textContent=remembered?.text||'';
  const offers=hintDialog.querySelector('.town-quest-offers');
  offers.innerHTML=window.JLFollowups?.conversationOffers(speakers)||'';
  offers.hidden=!offers.childElementCount;
  const repeatsReply=remembered?.summary&&[...offers.children].some(offer=>offer.dataset.offerMemory===remembered.summary);
  followup.hidden=!remembered||!!repeatsReply;
  for(const button of hintDialog.querySelectorAll('[data-hint-topic]'))button.setAttribute('aria-pressed','false');
  if(!hintDialog.open)hintDialog.showModal();
  hintDialog.scrollTop=0;
  hintDialog.querySelector('h2').focus({preventScroll:true});
}
function canJoin(){
  if(!meeting||conversationBubble.hidden)return false;
  return meeting.speakers.some(person=>Math.hypot((person.x-walker.x)*area.width,(person.y-walker.y)*area.height)/100<Math.max(75,stepLength*7));
}
function joinConversation(){
  if(!meeting||conversationBubble.hidden)return false;
  const {speakers,phase,zone,lines,speaker}=meeting;
  openHints(speakers,phase,zone,speakers[speaker].name+': “'+lines[speaker]+'”');
  endConversation();
  return true;
}
joinButton.addEventListener('click',joinConversation);
hintDialog.querySelector('.dialog-close').onclick=closeHints;
hintDialog.addEventListener('cancel',event=>{event.preventDefault();closeHints()});
hintDialog.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(button?.dataset.hintTopic)askHint(button.dataset.hintTopic);
  if(button?.dataset.hintReply!==undefined)reactToReply(Number(button.dataset.hintReply));
  if(button?.matches('[data-hint-close],[data-hint-action]'))closeHints();
});
document.addEventListener('click',event=>{
  const id=event.target.closest('[data-town-hint]')?.dataset.townHint;
  if(!id)return;
  const person=residents.find(person=>person.id===id)||agentById[id];
  if(person&&person.button.dataset.activity!=='sleeping')openHints([person],game.dataset.daylight||'morning',areaAt(person.x,person.y));
});

function updateResidents(elapsed,active){
  for(const resident of residents){
    const {id,button,index}=resident;
    const base=[parseFloat(button.style.getPropertyValue('--x')),parseFloat(button.style.getPropertyValue('--y'))];
    if(!base.every(Number.isFinite))continue;
    if(!resident.anchor||resident.anchor.some((value,i)=>value!==base[i])){
      resident.anchor=base;
      [resident.x,resident.y]=base;
      resident.target=null;
      resident.delay=2+index*3;
      button.style.translate='';
      button.classList.remove('is-pacing');
      townNPCs[id]=base;
    }
    if(!active||reduce.matches||!area.width)continue;
    if(resident===scout&&scoutWalk)continue;
    if(meeting?.speakers.includes(resident)){button.classList.remove('is-pacing');continue;}
    const avatarDistance=Math.hypot((resident.x-walker.x)*area.width,(resident.y-walker.y)*area.height)/100;
    if(avatarDistance<40||button.matches(':hover,:focus-visible')){
      button.classList.remove('is-pacing');
      continue;
    }
    if(!resident.target){
      if((resident.delay-=elapsed)>0)continue;
      const dx=Math.min(3,1400/area.width)*(index===0?-1:1);
      const dy=Math.min(1.6,800/area.height);
      const atHome=Math.hypot(resident.x-base[0],resident.y-base[1])<.1;
      const options=atHome?[[base[0]+dx,base[1]+dy],[base[0]-dx,base[1]+dy],[base[0],base[1]+dy]]:[base];
      const destination=options.find(point=>clearWalkSegment([resident.x,resident.y],point,blocked));
      if(!destination){resident.delay=3;continue}
      resident.target=[destination];
    }
    advanceRoute(resident,resident.target,(resident.returning?12:2.6)*elapsed,blocked);
    button.classList.toggle('is-pacing',!!resident.target.length);
    if(!resident.target.length){
      resident.target=null;
      resident.returning=false;
      resident.delay=2.8+index*.7;
    }
  }
}

function frame(time) {
  const elapsed = Math.min((time-last)/1000,.085) || 0;
  last = time;
  const active = current === 'hub' && !document.hidden && !document.querySelector('dialog[open]') &&
    !document.documentElement.classList.contains('arrival-loading');
  layer.classList.toggle('is-still', reduce.matches || !active);
  updateResidents(elapsed,active);
  if (active&&area.width) {
    const routes = anchors();
    for (const agent of people) {
      if(meeting?.speakers.includes(agent)){
        if(agent.route.length)walkStep(agent,9*elapsed);
        setActivity(agent,agent.route.length?'walking':'working');
        continue;
      }
      if (bedtime()) {
        if (agent.button.dataset.activity !== 'heading-home') continue;
        walkStep(agent, 12 * elapsed);
        if (!agent.route.length) setActivity(agent,'sleeping');
      } else {
        if (reduce.matches || agent.button.matches(':hover,:focus-visible')) continue;
        if (agent.route.length) {
          walkStep(agent, 5.3 * elapsed);
          if (!agent.route.length) agent.stop = 4 + agent.index * .7;
        } else if ((agent.stop -= elapsed) <= 0) {
          agent.point = (agent.point + 1) % routes[agent.id].length;
          agent.route = path([agent.x,agent.y],routes[agent.id][agent.point]);
          if (!agent.route.length) agent.stop = 3;
        }
        setActivity(agent,agent.route.length ? 'walking' : 'working');
      }
    }
    placeCast();
  }
  updateConversation(elapsed,active);
  requestAnimationFrame(frame);
}

function syncBedtime() {
  if(bedtime())endConversation();
  for (const agent of people) {
    if (bedtime()) {
      if (!['heading-home','sleeping'].includes(agent.button.dataset.activity)) planBedtime(agent,current !== 'hub');
    } else if (['heading-home','sleeping'].includes(agent.button.dataset.activity)) {
      agent.route = [];
      agent.stop = 1 + agent.index;
      if(agent.id==='create'&&!reduce.matches){
        agent.point=0;
        const fountain=anchors().create[0];
        agent.route=path([agent.x,agent.y],fountain);
      }
      setActivity(agent,agent.route.length?'walking':'working');
    }
  }
}

new MutationObserver(syncBedtime).observe(game,{attributes:true,attributeFilter:['data-daylight']});
reduce.addEventListener('change', () => {
  if (reduce.matches && bedtime()) for (const agent of people) planBedtime(agent,true);
});
new ResizeObserver(([entry])=>reset(entry.contentRect)).observe(hub);
requestAnimationFrame(frame);
const dialog=document.createElement('dialog');dialog.className='agent-dialog';dialog.innerHTML='<button class="dialog-close" aria-label="Close companion">×</button><div class="agent-dialog-body"></div>';document.body.append(dialog);let returnFocus;
function close(){dialog.close();returnFocus?.focus({preventScroll:true})}dialog.querySelector('button').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
layer.addEventListener('click',e=>{const b=e.target.closest('[data-agent]');if(!b)return;const a=agents[b.dataset.agent];returnFocus=b;cancelJourney();walker.keys.clear();dialog.querySelector('.agent-dialog-body').innerHTML=`<div class="agent-profile ${b.dataset.activity==='sleeping'?'is-sleeping':'is-working'}">${art(b.dataset.agent)}<div><span class="kicker">Collective companion</span><h2 id="agentHeading">${a.name}</h2><p><strong>${a.role}</strong></p><p>${b.dataset.activity==='sleeping'?'Resting until dawn':b.dataset.activity==='heading-home'?'Heading to bed':a.activity} around JL Town. Explore the portfolio work connected to my specialty.</p></div></div><button class="agent-section" data-companion-section="${a.section}">Open ${ {experience:'experience',tools:'tools & workflows',projects:'creative projects',skills:'campaign expertise'}[a.section]} →</button>${b.dataset.agent==='create'?'<button class="agent-section" data-town-play="cafe">Café Launch quest →</button>':''}${b.dataset.activity!=='sleeping'?`<button class="agent-section" data-town-hint="${b.dataset.agent}">Chat with ${a.name} →</button>`:''}`;dialog.setAttribute('aria-labelledby','agentHeading');dialog.showModal();dialog.querySelector('.dialog-close').focus()});
dialog.addEventListener('click',e=>{const b=e.target.closest('[data-companion-section]');if(b){close();window.JLPortfolio.open(b.dataset.companionSection)}});
window.addEventListener('keydown',e=>{if(dialog.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}},true);
window.JLCompanions={canJoin,joinNearby:()=>canJoin()&&joinConversation(),startScoutWalk,advanceScoutWalk,endScoutWalk,snapshot:()=>people.map(a=>({id:a.id,x:a.x,y:a.y,activity:a.button.dataset.activity,routeLength:a.route.length})),art,agents};
})();
