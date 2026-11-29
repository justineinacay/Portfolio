// Canonical scene names and one shared campaign practice record.
const JLRooms={about:{name:'My House',purpose:'Meet Justine and understand his approach'},experience:{name:'Justine’s Lab',purpose:'Explore career responsibilities and engagements'},skills:{name:'Marketing Gym',purpose:'Learn the method and practise campaign decisions'},projects:{name:'Portfolio Center',purpose:'Inspect actual materials and campaign case files'},results:{name:'Campaign Arena',purpose:'Connect reported outcomes to their professional context'},tools:{name:'Tools Shop',purpose:'Choose tools for a campaign execution plan'},contact:{name:'Quest Board',purpose:'Prepare your brief and choose the next conversation'}};
const JLCampaign=(()=>{const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')}catch{return {}}};const p=read('jlCampaign'),legacy=read('jlPassport'),old=read('jlAdventure');const answers={...(legacy.answers||{}),...(p.answers||{})};const correct=[1,0,2];const solved=new Set(p.solved||[]);for(const [i,j]of Object.entries(answers))if(correct[Number(i)]===Number(j))solved.add(Number(i));if(old.challenge&&Object.keys(old.challenge).length===4&&Object.values(old.challenge).every(v=>v==='connected'))solved.add(0);const state={answers,solved:[...solved]};const save=()=>{localStorage.setItem('jlCampaign',JSON.stringify(state));window.dispatchEvent(new CustomEvent('jl-campaign-progress'))};save();return {state,count:()=>state.solved.length,answer:(i,j)=>{state.answers[i]=j;if(correct[i]===j&&!state.solved.includes(i))state.solved.push(i);save()}}})();
let cancelJourney=()=>{};
const sceneOrder=['about','experience','skills','projects','results','tools','contact'];
const state={avatar:localStorage.getItem('jlAvatar')||'boy',name:localStorage.getItem('jlName')||'Explorer',visited:new Set(JSON.parse(localStorage.getItem('jlVisited')||'[]'))};
const scenes=[...document.querySelectorAll('.scene[data-id]')];
const topbar=document.querySelector('.topbar');
const controls=document.querySelector('.scene-controls');
const nextButton=document.querySelector('#nextDestination');
let current='title';
let navigatingBack=false;
const sceneTrail=[];

function showScene(id,{announce=true}={}){
  cancelJourney();
  const target=document.querySelector(`.scene[data-id="${id}"]`); if(!target)return;
  if(id==='hub'&&sceneOrder.includes(current)&&window.JLTownPlay){
    const [x,y]=approaches[current];
    walker.x=x;walker.y=y;walker.direction='front';
  }
  if(!navigatingBack&&current!==id)sceneTrail.push(current);
  scenes.forEach(s=>{s.classList.toggle('active',s===target);s.setAttribute('aria-hidden',s===target?'false':'true')});
  current=id; document.querySelector('.game').dataset.scene=id;
  const inPortfolio=id==='hub'||sceneOrder.includes(id);
  topbar.hidden=!inPortfolio; controls.hidden=!sceneOrder.includes(id);
  document.querySelectorAll('[data-scene-link]').forEach(b=>b.setAttribute('aria-current',b.dataset.sceneLink===id?'true':'false'));
  if(sceneOrder.includes(id)){
    const isNew=!state.visited.has(id); state.visited.add(id); localStorage.setItem('jlVisited',JSON.stringify([...state.visited])); updateProgress();
    const i=sceneOrder.indexOf(id); const next=sceneOrder[(i+1)%sceneOrder.length]; nextButton.dataset.target=next; nextButton.textContent=i===sceneOrder.length-1?'Return to JL Town →':`Next: ${label(next)} →`;
    if(isNew&&announce){const a=document.querySelector('#achievement');a.classList.add('show');setTimeout(()=>a.classList.remove('show'),2200)}
  }
  history.replaceState(null,'',`#${id}`); target.scrollTop=0; target.querySelector('h1,h2,button,input')?.focus({preventScroll:true});
  window.dispatchEvent(new CustomEvent('jl-scene',{detail:id}));
}
function label(id){return ({about:'About Me',experience:'Experience',skills:'Skills',projects:'Case Studies',results:'Results',tools:'Tools',contact:'Contact'})[id]||id}
function updateProgress(){const count=sceneOrder.filter(x=>state.visited.has(x)).length;document.querySelector('#progressText').textContent=`${count} / 7 explored`;document.querySelector('#progressBar').style.width=`${count/7*100}%`}
document.addEventListener('click',e=>{
  const sceneLink=e.target.closest('[data-scene-link]');if(sceneLink){if(current==='hub'&&sceneLink.closest('.destinations'))beginDoorJourney(sceneLink.dataset.sceneLink);else showScene(sceneLink.dataset.sceneLink)}
  const action=e.target.closest('[data-action]')?.dataset.action;if(action){if(action==='story')showNextStory();else if(action==='hub')showScene('hub');else showScene(action)}
  const avatar=e.target.closest('[data-avatar]');if(avatar){state.avatar=avatar.dataset.avatar;localStorage.setItem('jlAvatar',state.avatar);document.querySelectorAll('[data-avatar]').forEach(b=>{const on=b===avatar;b.classList.toggle('selected',on);b.setAttribute('aria-checked',String(on))});JLCharacters.render(document.querySelector('#hubAvatar'),state.avatar,'back',0)}
});
document.querySelector('#backButton').addEventListener('click',()=>{navigatingBack=true;showScene(sceneTrail.pop()||'hub',{announce:false});navigatingBack=false});
document.querySelector('#nameForm').addEventListener('submit',e=>{e.preventDefault();state.name=(new FormData(e.currentTarget).get('name')||'Explorer').trim();localStorage.setItem('jlName',state.name);document.querySelectorAll('[data-name]').forEach(el=>el.textContent=state.name);showScene('welcome')});
nextButton.addEventListener('click',()=>nextButton.textContent.startsWith('Return')?showScene('hub'):showScene(nextButton.dataset.target));
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&current!=='title'&&!document.querySelector('dialog[open]'))showScene('hub')});
updateProgress(); const initial=location.hash.slice(1); if(initial&&document.querySelector(`.scene[data-id="${initial}"]`))showScene(initial,{announce:false});

// User-controlled background music supplied for this portfolio.
const musicToggle=document.querySelector('#musicToggle');
const backgroundMusic=document.querySelector('#backgroundMusic');
const musicLabel=document.querySelector('#musicLabel');
musicToggle.addEventListener('click',()=>window.JLMusic.toggle());

// Local preview count: useful while reviewing the portfolio, without pretending to be production analytics.
if(!sessionStorage.getItem('jlViewCounted')){localStorage.setItem('jlPreviewViews',String((Number(localStorage.getItem('jlPreviewViews'))||0)+1));sessionStorage.setItem('jlViewCounted','1')}
document.querySelector('#viewCount').textContent=localStorage.getItem('jlPreviewViews')||'1';

const game=document.querySelector('.game');
// Keep the floating counter outside filtered ancestors, which otherwise change its fixed-position reference.
document.body.append(document.querySelector('.view-preview'));
const themeToggle=document.querySelector('#themeToggle');
// The town clock starts in the morning and advances while the game is visible.
const townCycleSeconds = 240;
let townTime = 0;
let clockTick = performance.now();
let displayedPhase, displayedShade;

function paintTownTime() {
  const dusk = townTime >= 140 && townTime < 165;
  const dawn = townTime >= 220;
  const dark = townTime >= 165 && !dawn;
  const phase = dusk ? 'Dusk' : dawn ? 'Dawn' : dark ? 'Night' : 'Morning';
  const progress = dusk ? (townTime - 140) / 25 : dawn ? (240 - townTime) / 20 : Number(dark);
  const shade = progress * progress * (3 - 2 * progress);
  const shadeKey=shade.toFixed(3);
  if(shadeKey!==displayedShade){
    displayedShade=shadeKey;
    game.style.setProperty('--town-night',shadeKey);
    game.style.setProperty('--town-lamps',Math.max(0,(shade-.12)/.88).toFixed(3));
  }
  if (phase === displayedPhase) return;
  displayedPhase = phase;
  game.dataset.daylight = phase.toLowerCase();
  game.dataset.theme = dark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-label', phase + '. Skip to ' + (townTime >= 140 ? 'morning' : 'dusk'));
  themeToggle.innerHTML = (progress >= .5 ? '☾' : '☀') + ' <span>' + phase + '</span>';
}

themeToggle.addEventListener('click', () => {
  townTime = townTime >= 140 ? 0 : 145;
  paintTownTime();
});
document.addEventListener('visibilitychange', () => { clockTick = performance.now(); });
setInterval(() => {
  const now = performance.now();
  if (!document.hidden && (current === 'hub' || document.body.classList.contains('inside-playable'))) {
    townTime = (townTime + Math.min((now - clockTick) / 1000, 1)) % townCycleSeconds;
    paintTownTime();
  }
  clockTick = now;
}, 250);
paintTownTime();

const storyLines=[
  'I started by connecting creative ideas to measurable business goals—because a campaign should be memorable and accountable.',
  'Across recruitment, hospitality, automotive, retail, and lifestyle brands, I learned to adapt the channel mix without losing the strategy.',
  'JL Town turns that journey into places you can explore. Each building holds a different chapter of the work.'
];
let storyIndex=0;
function showNextStory(){const story=document.querySelector('#welcomeStory');story.textContent=storyLines[storyIndex++%storyLines.length];story.style.animation='none';requestAnimationFrame(()=>{story.style.animation='dialogueIn .45s ease both'})}

// Click/tap and keyboard movement on the town hub using the supplied directional sprite frames.
const hub=document.querySelector('.hub-scene');
const explorer=document.querySelector('#hubAvatar');
let hubSize={width:hub.clientWidth,height:hub.clientHeight};
new ResizeObserver(entries=>{const box=entries[0].contentRect;hubSize={width:box.width,height:box.height}}).observe(hub);
const walker={x:50,y:99,targetX:50,targetY:99,keys:new Set(),stickX:0,stickY:0,direction:'back',lastSrc:''};
const doorTargets={about:[20,36],experience:[50,35],skills:[79,36],projects:[20,71],results:[50,79],tools:[79,71],contact:[91,50]};
const approachTargets={about:[20,43],experience:[50,42],skills:[79,43],projects:[20,79],results:[50,88],tools:[79,79],contact:[88,54]};
let pendingScene='',arrivalTimer=0,entryPhase='';
const spriteRoot={boy:'assets/characters/boy/JL_Town_Boy_Character_Assets/walking',girl:'assets/characters/girl/walk_frames'};
const boyFrames={front:['walk_front_01.png','walk_front_02.png','walk_front_03.png'],back:['walk_back_01.png','walk_back_02.png','walk_back_03.png'],left:['walk_left_01.png','walk_left_02.png','walk_left_03.png'],right:['walk_right_01.png','walk_right_02.png','walk_right_03.png']};
const girlFrames={front:['walk_front_01.png','walk_front_02.png','walk_front_03.png'],back:['walk_back_01.png','walk_back_02.png','walk_back_03.png'],left:['walk_left_01.png','walk_left_02.png','walk_left_03.png'],right:['walk_right_01.png','walk_right_02.png','walk_right_03.png']};
function clamp(v,min,max){return Math.max(min,Math.min(max,v))}
const obstacles=[[7,11,33,43],[37,7,63,38],[66,11,92,43],[7,52,33,83],[36,59,64,93],[66,52,92,83],[39,47,61,64]];
const townNPCs={professor:[35,44],guide:[65,92],sign:[5,56]};
const approaches={about:[20,46],experience:[50,40],skills:[79,46],projects:[20,86],results:[50,96],tools:[79,86],contact:[95,57]};
let route=[],lastTick=0;
function blocked(x,y){return x<3||x>97||y<8||y>98||obstacles.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d)}
function clearWalkSegment(from, to, isBlocked) {
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const samples = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 8));
  for (let i = 1; i <= samples; i++) {
    if (isBlocked(from[0] + dx * i / samples, from[1] + dy * i / samples)) return false;
  }
  return true;
}

function findWalkPath(from, to, isBlocked) {
  if (isBlocked(...to)) return [];
  if (clearWalkSegment(from, to, isBlocked)) return [to];

  function gridPoint(point) {
    const [x, y] = point;
    return [Math.floor(x), Math.ceil(x)].flatMap(a => [Math.floor(y), Math.ceil(y)].map(b => [a,b]))
      .filter(candidate => clearWalkSegment(point, candidate, isBlocked))
      .sort((a,b) => Math.hypot(a[0]-x,a[1]-y) - Math.hypot(b[0]-x,b[1]-y))[0];
  }
  const start = gridPoint(from), goal = gridPoint(to);
  if (!start || !goal) return [];
  const queue = [start], seen = new Map([[start.join(','), null]]);
  for (let i = 0; i < queue.length; i++) {
    const point = queue[i];
    if (point[0] === goal[0] && point[1] === goal[1]) {
      const gridRoute = [to];
      for (let step = point; step; step = seen.get(step.join(','))) gridRoute.push(step);
      gridRoute.reverse();

      // Skip the grid steps that are reachable by a straight walk.
      const route = [];
      let position = from;
      for (let next = 0; next < gridRoute.length;) {
        let farthest = gridRoute.length - 1;
        while (farthest > next && !clearWalkSegment(position, gridRoute[farthest], isBlocked)) farthest--;
        position = gridRoute[farthest];
        route.push(position);
        next = farthest + 1;
      }
      return route;
    }
    for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const next = [point[0]+dx,point[1]+dy], key = next.join(',');
      if (seen.has(key) || !clearWalkSegment(point,next,isBlocked)) continue;
      seen.set(key,point);
      queue.push(next);
    }
  }
  return [];
}

function pathTo(x,y) { return findWalkPath([walker.x,walker.y], [x,y], blocked); }
function walkFacing(dx, dy, previous) {
  const wasVertical = previous==='front' || previous==='back';
  // A small dead band keeps shallow diagonal routes from flickering between directions.
  const cutoff = wasVertical ? .72 : 1.05;
  return Math.abs(dy)>Math.abs(dx)*cutoff ? (dy<0?'back':'front') : (dx<0?'left':'right');
}
cancelJourney=()=>{window.JLTownPlay?.cancel();clearTimeout(arrivalTimer);arrivalTimer=0;pendingScene='';entryPhase='';route=[];walker.keys.clear();walker.stickX=walker.stickY=0;walker.targetX=walker.x;walker.targetY=walker.y;explorer.classList.remove('entering');document.querySelectorAll('.door-open').forEach(n=>n.classList.remove('door-open'))};
function beginDoorJourney(scene){cancelJourney();const point=approaches[scene];if(!point){showScene(scene);return}pendingScene=scene;entryPhase='approaching';route=pathTo(...point);window.JLTownPlay?.mark(point);hub.focus({preventScroll:true})}
function updateDoorProximity(){
 if(current!=='hub'||!pendingScene||entryPhase!=='approaching'||route.length)return;
 const p=approaches[pendingScene];if(Math.hypot(p[0]-walker.x,p[1]-walker.y)>1.4)return;
 const destination=pendingScene;entryPhase='ready';window.dispatchEvent(new CustomEvent('jl-ready',{detail:destination}));
 window.dispatchEvent(new CustomEvent('jl-enter',{detail:destination}));
}
// Spend the full frame's distance at corners, carrying leftover distance into the next segment.
function advanceRoute(position, points, budget, isBlocked) {
  while(points.length){
    const [x,y]=points[0];
    const dx=x-position.x, dy=y-position.y, distance=Math.hypot(dx,dy);
    if(distance<1e-6){points.shift();continue}
    if(budget<=0)break;
    const step=Math.min(budget,distance);
    const nx=step===distance?x:position.x+dx*step/distance;
    const ny=step===distance?y:position.y+dy*step/distance;
    if(!clearWalkSegment([position.x,position.y],[nx,ny],isBlocked)){points.length=0;break}
    position.x=nx;
    position.y=ny;
    budget-=step;
    if(step===distance)points.shift();
  }
}

function moveOnFloor(position, dx, dy, isBlocked) {
  const x=position.x, y=position.y;
  const clear=(nx,ny)=>clearWalkSegment([x,y],[nx,ny],isBlocked);
  if(clear(x+dx,y+dy)){
    position.x+=dx;
    position.y+=dy;
    return;
  }
  // When diagonal input brushes a corner, continue along the unobstructed axis.
  if(dx && dy){
    if(clear(x+dx,y))position.x+=dx;
    if(position.x===x && clear(x,y+dy))position.y+=dy;
  }
}

function walkLoop(time) {
  const dt=lastTick ? Math.min((time-lastTick)/1000,.085) : 0;
  lastTick=time;
  if(current==='hub'&&!document.hidden){
    const x=walker.x,y=walker.y;
    let manual=false;
    if(!document.querySelector('dialog[open]')&&!['opening','entering'].includes(entryPhase)){
      const keyX=Number(walker.keys.has('arrowright')||walker.keys.has('d'))-Number(walker.keys.has('arrowleft')||walker.keys.has('a'));
      const keyY=Number(walker.keys.has('arrowdown')||walker.keys.has('s'))-Number(walker.keys.has('arrowup')||walker.keys.has('w'));
      const dx=keyX||keyY?keyX:walker.stickX, dy=keyX||keyY?keyY:walker.stickY;
      manual=!!(dx||dy);
      if(window.JLTownPlay?.motion(dt,dx,dy)){
        if(manual){pendingScene='';entryPhase=''}
      } else if(manual){
        route=[];pendingScene='';entryPhase='';
        const aspect=hubSize.width/Math.max(1,hubSize.height);
        const vx=dx/Math.sqrt(aspect),vy=dy*Math.sqrt(aspect);
        const speed=20*dt/Math.max(1,Math.hypot(dx,dy));
        moveOnFloor(walker,vx*speed,vy*speed,blocked);
      } else if(route.length){
        advanceRoute(walker,route,20*dt,blocked);
      }
    }
    const dx=walker.x-x,dy=walker.y-y,moving=!!(dx||dy);
    const translation=`${walker.x*hubSize.width/100}px ${walker.y*hubSize.height/100}px`;
    if(explorer.style.translate!==translation)explorer.style.translate=translation;
    if(moving)walker.direction=walkFacing(dx*hubSize.width,dy*hubSize.height,walker.direction);
    if(explorer.classList.contains('walking')!==moving)explorer.classList.toggle('walking',moving);
    JLCharacters.walk(explorer,state.avatar,walker.direction,Math.hypot(dx*hubSize.width,dy*hubSize.height)/100);
    if(!document.querySelector('dialog[open]'))window.JLTownPlay?.frame(time,moving,manual);
    updateDoorProximity();
  }
  requestAnimationFrame(walkLoop);
}
walker.x=50;walker.y=97;
hub.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;cancelJourney();const r=hub.getBoundingClientRect();const tap=[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];const point=window.JLTownPlay?.floorNear(tap)||tap;route=pathTo(...point);if(route.length)window.JLTownPlay?.mark(point);hub.focus({preventScroll:true})});
window.addEventListener('keydown',e=>{if(current!=='hub'||document.querySelector('dialog[open]')||/input|textarea|select/i.test(document.activeElement.tagName))return;const key=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'].includes(key)){e.preventDefault();walker.keys.add(key)}});
window.addEventListener('keyup',e=>walker.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{walker.keys.clear();walker.stickX=walker.stickY=0});

document.querySelectorAll('[data-avatar]').forEach(choice=>{const on=choice.dataset.avatar===state.avatar;choice.classList.toggle('selected',on);choice.setAttribute('aria-checked',String(on))});document.querySelectorAll('[data-name]').forEach(el=>el.textContent=state.name);
requestAnimationFrame(walkLoop);

const missionModal=document.querySelector('#missionModal');
const missionImage=document.querySelector('#missionImage');
document.addEventListener('click',e=>{const art=e.target.closest('[data-art]');if(art){missionImage.src=art.dataset.art;missionImage.alt=art.querySelector('img')?.alt||'Campaign artwork';missionModal.showModal()}if(e.target.id==='missionClose')missionModal.close()});
missionModal.addEventListener('click',e=>{if(e.target===missionModal)missionModal.close()});

// Start during loading where permitted; capture the first gesture even inside the loader.
let musicOptOut=false,musicBlocked=false;
function savedMusicVolume(){try{return Math.max(0,Math.min(1,Number(JSON.parse(localStorage.getItem('jlAdventure')||'{}').volumes?.music??.36)))}catch{return .36}}
function musicState(){return {playing:!backgroundMusic.paused,blocked:musicBlocked,muted:musicOptOut,volume:backgroundMusic.volume}}
function syncMusic(){const on=!backgroundMusic.paused;musicToggle.setAttribute('aria-pressed',String(on));musicToggle.setAttribute('aria-label',on?'Pause background music':'Play background music');musicLabel.textContent=on?'Music on':'Music';window.dispatchEvent(new CustomEvent('jl-music-state',{detail:musicState()}))}
async function startMusic(){if(musicOptOut)return false;if(!backgroundMusic.paused)return true;backgroundMusic.volume=savedMusicVolume();if(!backgroundMusic.volume)return false;try{await backgroundMusic.play();musicBlocked=false;syncMusic();return true}catch{musicBlocked=true;syncMusic();return false}}
function toggleMusic(){if(!backgroundMusic.paused){musicOptOut=true;backgroundMusic.pause();syncMusic();return Promise.resolve(false)}musicOptOut=false;if(!savedMusicVolume())window.dispatchEvent(new CustomEvent('jl-music-volume',{detail:.36}));return startMusic()}
backgroundMusic.addEventListener('play',()=>{musicBlocked=false;syncMusic()});backgroundMusic.addEventListener('pause',syncMusic);
window.JLMusic={start:startMusic,toggle:toggleMusic,state:musicState};startMusic();
for(const event of ['pointerdown','keydown'])window.addEventListener(event,e=>{if(!e.target.closest('#musicToggle,[data-arrival=sound]')&&!musicOptOut)startMusic()},{capture:true});

const motionPreference=matchMedia("(prefers-reduced-motion: reduce)");function fountainMotion(){document.querySelector(".fountain-gif").src=motionPreference.matches?"assets/fountain-still.png":"assets/fountain.gif"}motionPreference.addEventListener("change",fountainMotion);fountainMotion();

// Preserve the world control when an action opens a second dialog.
const modalOrigins=new WeakMap();
function captureModalOrigin(dialog){
  const active=document.activeElement;
  const parent=active?.closest('dialog[open]');
  const origin=modalOrigins.get(parent)||active;
  modalOrigins.set(dialog,origin);
  return origin;
}

// Shared portfolio interaction icons, drawn on one consistent 24px grid.
function JLIcon(name){const paths={
 chat:'<path d="M20 15a2 2 0 0 1-2 2H9l-5 4V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2ZM8 9h8M8 13h5"/>',
 profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12a20 20 0 0 0 18 0M10 13h4"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 gallery:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1"/><path d="m3 17 6-6 5 5 3-3 4 4"/>',
 trophy:'<path d="M8 3h8v7a4 4 0 0 1-8 0V3ZM8 5H3v3a5 5 0 0 0 5 5M16 5h5v3a5 5 0 0 1-5 5M12 14v6M7 21h10"/>',
 tools:'<path d="m14 6 4 4-9 11-6-6L14 6ZM14 6a6 6 0 0 1 7-3l-4 4 3 3 3-3a6 6 0 0 1-7 7"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
 book:'<path d="M12 5C8 2 4 3 2 4v16c4-2 7-1 10 1 3-2 6-3 10-1V4c-3-1-7-2-10 1ZM12 5v16"/>',
 clipboard:'<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6M9 16h6"/>',
 chart:'<path d="M4 3v18h18M8 17v-4M13 17V9M18 17V5"/>',
 file:'<path d="M14 2H5v20h14V7l-5-5ZM14 2v6h5M8 12h8M8 16h8"/>',
 water:'<path d="M12 2S4 10 4 15a8 8 0 0 0 16 0c0-5-8-13-8-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
 check:'<path d="m5 12 4 4L19 6"/>'};return `<svg class="jl-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.clipboard}</svg>`}
