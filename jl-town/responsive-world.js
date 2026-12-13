/* Fit the complete town by reflowing its buildings; never crop or letterbox the world. */
(()=>{
const viewport=document.createElement('div');viewport.className='map-viewport';hub.before(viewport);viewport.append(hub);
const objective=document.querySelector('.compact-objective');document.querySelector('.brand-mini').after(objective);
const paving=document.createElementNS('http://www.w3.org/2000/svg','svg');paving.classList.add('responsive-paths');paving.setAttribute('viewBox','0 0 100 100');paving.setAttribute('preserveAspectRatio','none');paving.setAttribute('aria-hidden','true');hub.prepend(paving);
const buttons=[...document.querySelectorAll('.destinations [data-scene-link]')];
const boardLabel=document.createElement('span');
boardLabel.className='map-building-label board-label';
boardLabel.setAttribute('aria-hidden','true');
boardLabel.textContent='Quest Board';
buttons.find(button=>button.dataset.sceneLink==='contact').append(boardLabel);
const dimensions={about:1547/1017,experience:1477/1065,skills:1439/1093,projects:1562/1007,results:1598/984,tools:1522/1033};
// Inner panels measured against the original plaques. Keep their gold frames visible.
const plaques = {
 about: [.503,.851,.435,.126],
 experience: [.49,.851,.524,.107],
 skills: [.5,.886,.557,.118],
 projects: [.503,.834,.54,.126],
 results: [.5,.85,.54,.13],
 tools: [.5,.849,.541,.127]
};
for(const node of hub.querySelectorAll('.building-node')){const label=document.createElement('span');label.className='map-building-label';label.textContent=JLRooms[node.dataset.building].name;label.setAttribute('aria-hidden','true');node.append(label)}
const interact=document.querySelector('.touch-controls [data-game=interact]'),prompt=document.querySelector('#interactPrompt');
new MutationObserver(()=>{const text=prompt.hidden?'A · Interact':prompt.textContent.replace('E / Enter ·','A ·');if(interact.textContent!==text)interact.textContent=text}).observe(prompt,{attributes:true,childList:true,subtree:true});
let lastGeometry='', hasSpawned=false;
const set=(el,key,value)=>el.style.setProperty(key,value);
function nearestFloor(x,y){x=Math.round(Math.max(3,Math.min(97,x)));y=Math.round(Math.max(8,Math.min(98,y)));if(!blocked(x,y))return[x,y];for(let r=1;r<100;r++)for(let dx=-r;dx<=r;dx++)for(const dy of [-r,r]){if(!blocked(x+dx,y+dy))return[x+dx,y+dy];if(!blocked(x+dy,y+dx))return[x+dy,y+dx]}return[50,97]}
function layout(){
 const header=Math.ceil(document.querySelector('.topbar').getBoundingClientRect().height||64),short=innerHeight<520,coarse=matchMedia('(pointer:coarse)').matches,safe=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-bottom'))||0;
 const w=innerWidth;
 const hudHeight = coarse ? (short ? 96 : (w <= 650 ? 124 : 160)) : 72;
 const h=Math.max(130,innerHeight-header-safe-hudHeight-46),portrait=w/h<1.12,variant=portrait?'portrait':'landscape',geometry=`${w}/${h}/${variant}`;
 viewport.style.top=(header+46)+'px';viewport.style.height=h+'px';set(hub,'--map-width',w+'px');set(hub,'--map-height',h+'px');set(hub,'--map-transform','none');set(hub,'--map-scale','1');set(hub,'--hub-actor',Math.max(44,Math.min(112,w/7.5,h/9))+'px');set(document.documentElement,'--game-header',header+'px');document.body.dataset.townLayout=variant;document.body.classList.remove('town-overview');hub.classList.toggle('compact-town',portrait||h<550||w<1000);
 const positions=portrait?{about:[25,15,42,21],experience:[75,15,42,21],skills:[25,38,42,21],projects:[75,38,42,21],tools:[25,61,42,21],results:[75,61,42,21]}:{about:[20,23,25,31],experience:[50,21,25,30],skills:[80,23,25,31],projects:[20,73,25,31],results:[50,76,27,34],tools:[80,73,25,31]};
 const footprints=[];
 for(const [id,[x,y,bw,bh]]of Object.entries(positions)){
  const node=hub.querySelector(`[data-building="${id}"]`),ratio=dimensions[id],rw=Math.min(w*bw/100,h*bh/100*ratio),rh=rw/ratio;
  const [plaqueX,plaqueY,plaqueW,plaqueH]=plaques[id];
  for(const [key,value]of Object.entries({'--art-width':rw+'px','--art-height':rh+'px','--bx':x+'%','--by':y+'%','--bw':bw+'%','--bh':bh+'%','--label-x':`calc(50% + ${(plaqueX-.5)*rw}px)`,'--label-y':`calc(50% + ${(plaqueY-.5)*rh}px)`,'--label-width':(rw*plaqueW)+'px','--label-height':(rh*plaqueH)+'px'}))set(node,key,value);
  const target=buttons.find(b=>b.dataset.sceneLink===id);set(target,'--x',x+'%');set(target,'--y',y+'%');set(target,'--hit-width',bw+'%');set(target,'--hit-height',bh+'%');
  approaches[id]=[x,Math.min(96,Math.round(y+rh/h*50+3))];
  footprints.push([x-rw/w*43,y-rh/h*37,x+rw/w*43,y+rh/h*44]);
 }
 const fountain=portrait?[50,79,Math.min(w*.34,h*.21)]:[50,48.5,Math.min(w*.265,h*.315)];
 for(const el of hub.querySelectorAll('.fountain-gif,.fountain-still')){set(el,'--fx',fountain[0]+'%');set(el,'--fy',fountain[1]+'%');set(el,'--fw',fountain[2]+'px')}
 const fx=fountain[0],fy=fountain[1],fw=fountain[2]/w*100,fh=fountain[2]*2/3/h*100;footprints.push([fx-fw*.4,fy-fh*.25,fx+fw*.4,fy+fh*.4]);obstacles.splice(0,obstacles.length,...footprints);
 const npc=portrait?{professor:[50,31],guide:[66,91],sign:[13,92]}:{professor:[35,44],guide:[65,89],sign:[5,56]};
 // Leave room for the Guide's nameplate on the shortest viewports.
 npc.guide[1]=Math.min(npc.guide[1],Math.floor(100-3100/h));
 for(const [id,point]of Object.entries(npc))townNPCs[id]=point;
 for(const el of hub.querySelectorAll('[data-npc]')){const point=npc[el.dataset.npc];if(point){set(el,'--x',point[0]+'%');set(el,'--y',point[1]+'%')}}
 const board=buttons.find(button=>button.dataset.sceneLink==='contact');
 const boardWidth=Math.max(60,portrait?Math.min(w*.18,h*.12):Math.min(w*.115,h*.20));
 const boardCenter=Math.min(w*(portrait?.87:.92),w-boardWidth/2-14);
 set(board,'--x',boardCenter+'px');
 set(board,'--y',(portrait?88:49)+'%');
 set(board,'--board-width',boardWidth+'px');
 approaches.contact=[Math.round(boardCenter/w*100),portrait?96:61];
 const water=hub.querySelector('[data-secret="0"]');water.style.left=fx+'%';water.style.top=fy+'%';const mail=hub.querySelector('[data-secret="1"]');mail.style.left=(portrait?12:14)+'%';mail.style.top=(portrait?26:37)+'%';
 set(hub,'--sign-width',(portrait?Math.min(w*.16,h*.10):Math.min(w*.075,h*.16))+'px');
 paving.innerHTML=portrait?`<defs><pattern id="townPaving" patternUnits="userSpaceOnUse" width="${1400/w}" height="${1400/h}"><rect width="100%" height="100%" fill="#e6c9a0"/><path d="M0 0H${1400/w}V${1400/h}" stroke="#bda383" stroke-width=".2" fill="none"/></pattern></defs><path d="M50 25V98M8 31H92M8 56H92M8 77H92" stroke="#b69a73" stroke-width="5.6" fill="none"/><path d="M50 25V98M8 31H92M8 56H92M8 77H92" stroke="url(#townPaving)" stroke-width="4.4" fill="none"/><ellipse cx="50" cy="79" rx="15" ry="8" fill="url(#townPaving)" stroke="#b69a73" stroke-width=".5"/>`:'';
 if(current==='hub'&&!hasSpawned){
  hasSpawned=true;
  walker.x=portrait?50:Math.floor(footprints[4][0])-3;
  walker.y=97;
 }
 if(geometry!==lastGeometry){if(current==='hub')cancelJourney();const floor=nearestFloor(walker.x,walker.y);[walker.x,walker.y]=floor;walker.targetX=walker.x;walker.targetY=walker.y;lastGeometry=geometry}
}
window.addEventListener('resize',layout);window.addEventListener('jl-scene',layout);new ResizeObserver(layout).observe(document.querySelector('.topbar'));layout();
})();
