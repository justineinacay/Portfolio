/* JL Universe V9 · cinematic camera, physically staged starlight, accessible interactions */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { makeGalaxy } from './galaxy.js?v=18';
import { buildInterface } from './ui.js?v=19';
import { createStorySpark } from './story-spark-v11.js?v=1';

const $=id=>document.getElementById(id);
const data=window.JL_V9_DATA;
if(!data)throw Error('Portfolio facts are unavailable');
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const stage=$('renderer');
const INITIAL_Z=42,FOV=45;
const homePosition=new THREE.Vector3(0,0,INITIAL_Z);
const homeTarget=new THREE.Vector3();
const pointer=new THREE.Vector2();
const raycaster=new THREE.Raycaster();
let renderer=null,camera=null,controls=null,composer=null,bloom=null,galaxy=null,storySpark=null;
const sparkAheadPosition=new THREE.Vector3(),sparkAheadLook=new THREE.Vector3();
let width=1,height=1,mobile=false,frame=0,lastTime=0,paused=false,loaded=false;
let fly=null,tour=null,resizeTimer=0,lowFrames=0,avgFPS=0,qualityReduced=false;
let qualityTier=0,lastQualityChange=0,smoothFocus=INITIAL_Z,filmFov=FOV;
const filmLens={who:45,experience:42,lessons:39.5,'turning-point':46,job:41,code:41,creative:42,civic:43,connected:47,visitor:42,finale:49};
function starQuality(){return qualityTier===2?.28:qualityTier===1?.55:1}
let audio=null,audioOn=false;
let settings={glow:.60,density:.75,blur:true,twinkle:true,core:true,performance:false,shootingStars:true};
const camDrag={x:0,y:0,active:false};
let lastUniverseInteraction=0;
function ambientPan(dt,time){
 if(reduceMotion.matches||settings.performance||!settings.twinkle||document.body.classList.contains('portrait-playing')||
  camDrag.active||ui.current()||time-lastUniverseInteraction<6500||
  ['atmosPanel','chatPanel','projectInquiry','v11ObservatoryPanel','v11PassportPanel','v11ConstellationMenu'].some(id=>{const el=$(id);return el&&!el.hidden}))return;
 const offset=camera.position.clone().sub(controls.target);
 const radians=dt*(mobile?.011:.016);
 const x=offset.x,z=offset.z;
 offset.x=x*Math.cos(radians)+z*Math.sin(radians);
 offset.z=z*Math.cos(radians)-x*Math.sin(radians);
 camera.position.copy(controls.target).add(offset);
 camera.lookAt(controls.target);
}
// Single editable screenplay shared by portrait captions and the 3D chapter director.
const storyBeats=(window.JL_V11_STORY?.beats||[]).filter(beat=>
 beat&&typeof beat.id==='string'&&Number.isFinite(beat.duration)&&beat.duration>=1500);
let pausedAt=0;

function pixelRatio(){return Math.min(window.devicePixelRatio||1,qualityTier===2?1:qualityTier===1?(mobile?1:1.18):(mobile?1.35:1.75))}
function applySettings(s){
 settings={...settings,...s};
 if(renderer){
  const desired=settings.performance?Math.min(1,pixelRatio()):pixelRatio();
  if(Math.abs(renderer.getPixelRatio()-desired)>.05){
   renderer.setPixelRatio(desired);renderer.setSize(width,height,false);
   composer?.setPixelRatio(desired);composer?.setSize(width,height);
  }
 }
 if(galaxy){
  galaxy.setCoreVisible?.(settings.core);
  galaxy.setDistantStarsVisible?.(!settings.performance);
  galaxy.configure({
   glow:settings.glow,density:settings.density*(settings.performance?.7:1),blur:settings.performance||qualityTier===2?false:settings.blur,
   motion:settings.twinkle&&!reduceMotion.matches,
   meteors:settings.shootingStars&&!reduceMotion.matches&&qualityTier!==2,
   pixelRatio:renderer?.getPixelRatio()||1,
   focusDistance:smoothFocus,quality:starQuality()
  });
 }
 if(bloom){
  bloom.strength=((mobile?.15:.21)+(mobile?.26:.47)*settings.glow)*(qualityTier===1?.76:1);
  bloom.threshold=.88;
  bloom.radius=mobile?.16:.24;
 }
}
function clearFlight(){
 fly=null;
 if(controls)controls.enabled=true;
}
function flyTo(position,target,ms=1350){
 if(!camera||!controls)return;
 fly={
  from:camera.position.clone(),to:position.clone(),lookFrom:controls.target.clone(),
  lookTo:target.clone(),start:performance.now(),ms:reduceMotion.matches?1:ms
 };
 controls.enabled=false;
}
function focusGroup(id){
 if(!galaxy?.groups[id])return;
 if(tour)stopTour(false);
 const p=galaxy.groups[id].position;
 const offset=new THREE.Vector3(mobile?.2:3.6,.7,mobile?12.5:15.8);
 flyTo(p.clone().add(offset),p,2700);
}
function focusFact(id,group){
 if(!galaxy)return;
 const product=galaxy.products.find(item=>item.fact.id===id);
 if(!product){focusGroup(group);return}
 if(tour)stopTour(false);
 const p=product.position;
 flyTo(p.clone().add(new THREE.Vector3(mobile?.1:2.0,.3,mobile?10.8:12.2)),p,2350);
}
function focusProject(id,group){
 if(!galaxy)return;
 const star=galaxy.projectStars?.find(item=>item.project.id===id);
 if(!star){focusGroup(group);return}
 if(tour)stopTour(false);
 const p=star.position;
 flyTo(p.clone().add(new THREE.Vector3(mobile?.15:2.15,.35,mobile?10.7:11.8)),p,2350);
}
function focusBrand(id,group){
 if(!galaxy)return;
 const star=galaxy.brandStars?.find(item=>item.brand.id===id);
 if(!star){focusGroup(group);return}
 if(tour)stopTour(false);
 const p=star.position;
 flyTo(p.clone().add(new THREE.Vector3(mobile?.13:1.95,.25,mobile?10.6:11.7)),p,2350);
}
function overview(){
 if(tour)stopTour(false);
 ui.closeStory(false);
 flyTo(homePosition,homeTarget,2800);
}
function zoom(scale){
 if(!controls||!camera)return;
 const v=camera.position.clone().sub(controls.target);
 v.setLength(clamp(v.length()/scale,8,90));
 flyTo(controls.target.clone().add(v),controls.target,reduceMotion.matches?1:520);
}
/* The guide stays situated in the same world throughout the film and
   subsequent free exploration. Facts only come from the local authored data. */
let presenceKey='',lastPresenceSample=0;
function readUniverseContext(){
 const selected=ui?.current?.()||null;
 const beat=tour?.steps[Math.max(0,tour.index)]||null;
 const chosenBrand=selected?(data.brands||[]).find(x=>x.id===selected):null;
 const chosenProject=selected?(data.projects||[]).find(x=>x.id===selected):null;
 const chosenGroup=selected?(data.groups||[]).find(x=>x.id===selected):null;
 let region=null,focusName=null,stage='exploring';
 if(beat){
  region=beat.target==='brand'?'corporate':beat.target==='home'?null:beat.target;
  if(beat.brand)focusName=(data.brands||[]).find(x=>x.id===beat.brand)?.title||null;
  stage='story';
 }else if(chosenBrand){region='corporate';focusName=chosenBrand.title}
 else if(chosenProject){region=chosenProject.group;focusName=chosenProject.title}
 else if(chosenGroup){region=chosenGroup.id;focusName=chosenGroup.title}
 else if(galaxy&&controls){
  // Only identify a region when the camera really is looking near its star.
  let near=null,distance=Infinity;
  for(const [id,point] of Object.entries(galaxy.groups)){
   const d=controls.target.distanceTo(point.position);
   if(d<distance){near=id;distance=d}
  }
  if(distance<6.8)region=near;
 }
 const group=(data.groups||[]).find(g=>g.id===region)||null;
 const title=focusName||group?.title||'The Living Universe';
 const detail=stage==='story'?'Traveling through the story':chosenProject?
  'A project star in '+(group?.title||'The Collectives'):chosenBrand?
  'A corporate experience':group?'Exploring this constellation':
  'Explore at your own pace';
 return {universe:'JL Universe',stage,region:region||'universe',title,detail,
  selected:selected||null,section:beat?.section||null,beatId:beat?.id||null,
  isInsideUniverse:true};
}
function updateUniverseContext(time){
 if(time-lastPresenceSample<180)return;
 lastPresenceSample=time;
 const state=readUniverseContext(),key=[state.stage,state.region,state.title,state.selected].join('|');
 if(key===presenceKey)return;
 presenceKey=key;
 if($('v11PresenceName'))$('v11PresenceName').textContent=state.title;
 if($('v11PresenceDetail'))$('v11PresenceDetail').textContent=state.detail;
 document.dispatchEvent(new CustomEvent('jl:universe-context',{detail:state}));
}

function renderLabelPositions(){
 if(!galaxy||!camera)return;
 const anchorPixels=[];
 for(const [id,group] of Object.entries(galaxy.groups)){
  const v=group.position.clone().project(camera);
  const sx=(v.x+1)*.5*width,sy=(1-v.y)*.5*height;
  const inside=v.z>=-1&&v.z<=1&&v.x>=-1.1&&v.x<=1.1&&v.y>=-1.08&&v.y<=1.08;
  ui.placeLabel(id,sx,sy,inside,width,height);
  anchorPixels.push({id,x:sx,y:sy,visible:inside});
 }
 ui.resolveAnchorLabels?.(anchorPixels,width,height);
 // Project names are deliberately smaller and contextual. At overview,
 // only selected high-priority names appear; zooming into a division reveals more.
 const distance=camera.position.distanceTo(controls.target);
 let nearest=null,nearestDistance=Infinity;
 for(const [id,group] of Object.entries(galaxy.groups)){
  if(id==='visitor')continue;
  const delta=controls.target.distanceTo(group.position);
  if(delta<nearestDistance){nearest=id;nearestDistance=delta}
 }
 const focusedGroup=distance<25&&nearestDistance<8?nearest:null;
 const projected=[];
 for(const star of (galaxy.projectStars||[])){
  const v=star.position.clone().project(camera);
  projected.push({
   id:star.project.id,group:star.project.group,title:star.project.title,
   featured:!!star.project.featured,
   x:(v.x+1)*.5*width,y:(1-v.y)*.5*height,
   visible:v.z>=-1&&v.z<=1&&v.x>=-1.05&&v.x<=1.05&&v.y>=-1.05&&v.y<=1.05
  });
 }
 ui.placeProjectLabels(projected,width,height,focusedGroup,anchorPixels);
 const brandProjected=(galaxy.brandStars||[]).map(star=>{
  const p=star.position.clone().project(camera);
  return {id:star.brand.id,title:star.brand.title,x:(p.x+1)*.5*width,
   y:(1-p.y)*.5*height,visible:p.z>=-1&&p.z<=1&&p.x>=-1&&p.x<=1&&p.y>=-1&&p.y<=1};
 });
 ui.placeBrandLabels(brandProjected,width,height,focusedGroup,anchorPixels);
}
function updateFly(time){
 if(!fly)return;
 const t=clamp((time-fly.start)/fly.ms,0,1),e=ease(t);
 camera.position.lerpVectors(fly.from,fly.to,e);
 controls.target.lerpVectors(fly.lookFrom,fly.lookTo,e);
 camera.lookAt(controls.target);
 if(t>=1)clearFlight();
}

/* Cinematic playback is driven by the same clock as the 3D camera rail. */
function paintFilmControls(elapsed,force=false){
 if(!tour)return;
 const key=tour.index+':'+!!tour.pauseAt;
 if(!force&&tour.lastFilmTick===key)return;
 tour.lastFilmTick=key;
 const pauseButton=$('v11FilmPause');
 if(pauseButton){
  const isPaused=!!tour.pauseAt;
  pauseButton.textContent=isPaused?'Resume':'Pause';
  pauseButton.setAttribute('aria-label',isPaused?'Resume story':'Pause story');
  pauseButton.setAttribute('aria-pressed',String(isPaused));
 }
 if($('v11FilmPrevious'))$('v11FilmPrevious').disabled=tour.index<=0;
 if($('v11FilmNext'))$('v11FilmNext').disabled=tour.index>=tour.steps.length-1;
}
function toggleFilmPause(){
 if(!tour)return;
 const now=performance.now();
 if(tour.pauseAt){
  tour.start+=now-tour.pauseAt;
  tour.pauseAt=0;
  window.JL_V11_VOICE?.resume?.();
 }else{
  tour.pauseAt=now;
  window.JL_V11_VOICE?.pause?.();
  window.JL_V11_SOUND?.onTravel?.(0,false);
 }
 document.body.classList.toggle('story-paused',!!tour.pauseAt);
 paintFilmControls(clamp((tour.pauseAt||now)-tour.start,0,tour.duration),true);
}
function jumpFilmChapter(offset){
 if(!tour)return;
 const index=clamp(Math.max(0,tour.index)+offset,0,tour.steps.length-1);
 const now=performance.now();
 tour.start=now-tour.steps[index].start;
 if(tour.pauseAt)tour.pauseAt=now;
 tour.index=-1;
 tour.previousTime=0;
 tour.velocity=0;
 window.JL_V11_VOICE?.stop?.();
 updateTour(now);
 if(tour?.pauseAt)window.JL_V11_VOICE?.pause?.();
 paintFilmControls(tour?.steps[index].start||0,true);
}
function stopTour(returnHome=true){
 if(!tour)return;
 window.JL_V11_VOICE?.stop?.();
 tour=null;ui.setTourState(false);controls.enabled=true;
 storySpark?.hide();
 window.JL_V11_SOUND?.onTravel?.(0,false);
 document.body.classList.remove('story-film','story-paused');
 delete document.body.dataset.storyChapter;
 delete document.body.dataset.storyBeat;
 if(returnHome)flyTo(homePosition,homeTarget,2500);
 document.dispatchEvent(new CustomEvent('jl:story-stopped',{detail:{skipped:returnHome}}));
}
/* One spatially and temporally continuous 3D camera rail.
   A cubic Hermite path is C1-continuous across every scene boundary. */
function storyShot(beat){
 if(beat.target==='home')return {
  position:beat.id==='who'?homePosition.clone().add(new THREE.Vector3(-1.9,1.1,-7.0)):homePosition.clone(),
  // The spark leaves the portrait's center and begins the journey immediately.
  look:beat.id==='who'?new THREE.Vector3(-2.3,1.05,-3.7):homeTarget.clone()
 };
 const target=beat.target==='brand'?
  (galaxy.brandStars||[]).find(x=>x.brand.id===beat.brand)?.position||galaxy.groups.corporate?.position:
  galaxy.groups[beat.target]?.position;
 if(!target)return {position:homePosition.clone(),look:homeTarget.clone()};
 const angles={
  experience:[-3.1,1.7,20.0],lessons:[2.4,.1,17.5],
  'turning-point':[-3.5,2.3,20.5],job:[2.2,1.7,19.0],
  code:[-2.1,.5,19.3],creative:[3.1,1.8,20.0],
  civic:[-2.6,1.4,20.3],connected:[3.5,.6,24.0],
  visitor:[-2.5,1.9,22.0]
 };
 const [x,y,z]=angles[beat.id]||[2.0,.7,15.4];
 const offset=new THREE.Vector3(mobile?x*.33:x,mobile?y*.66:y,mobile?z*.84:z);
 return {position:target.clone().add(offset),look:target.clone()};
}
function tangent(nodes,index,field){
 const prev=nodes[Math.max(0,index-1)],next=nodes[Math.min(nodes.length-1,index+1)];
 const seconds=Math.max(.001,(next.time-prev.time)*.001);
 const velocity=next[field].clone().sub(prev[field]).divideScalar(seconds);
 // Cap tangents at the slower adjacent segment to prevent overshoot on short beats.
 const current=nodes[index];
 if(index===nodes.length-1)return velocity.multiplyScalar(0);
 if(index===0)return velocity.multiplyScalar(.65);
 const incoming=current[field].distanceTo(prev[field])/Math.max(.001,(current.time-prev.time)*.001);
 const outgoing=next[field].distanceTo(current[field])/Math.max(.001,(next.time-current.time)*.001);
 return velocity.clampLength(0,Math.min(incoming,outgoing)*1.35);
}
function makeCameraRail(steps,origin=null){
 const nodes=[{time:0,position:(origin?.position||camera.position).clone(),look:(origin?.look||controls.target).clone()}];
 for(const beat of steps)nodes.push({time:beat.end,...storyShot(beat)});
 for(let i=0;i<nodes.length;i++){
  nodes[i].velocity=tangent(nodes,i,'position');
  nodes[i].lookVelocity=tangent(nodes,i,'look');
 }
 return nodes;
}
function interpolateRail(nodes,index,elapsed,outPosition,outLook){
 const a=nodes[index],b=nodes[index+1],span=Math.max(1,b.time-a.time);
 const u=clamp((elapsed-a.time)/span,0,1),u2=u*u,u3=u2*u;
 const h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2;
 const sec=span*.001;
 function sample(field,slope,out){
  const p=a[field],q=b[field],v=a[slope],w=b[slope];
  out.set(
   p.x*h00+v.x*sec*h10+q.x*h01+w.x*sec*h11,
   p.y*h00+v.y*sec*h10+q.y*h01+w.y*sec*h11,
   p.z*h00+v.z*sec*h10+q.z*h01+w.z*sec*h11
  );
 }
 sample('position','velocity',outPosition);
 sample('look','lookVelocity',outLook);
}
function startTour(){
 if(!galaxy||!loaded){window.JL_V11_STORY_PENDING=true;return}
 if(tour)stopTour(false);
 if(!storyBeats.length){ui.status('Story unavailable. Explore the stars directly.');return}
 ui.closeStory(false);clearFlight();
 let elapsed=0;
 const steps=storyBeats.map((beat,index)=>{
  // Let every shot breathe after its narration, without a visible countdown.
  const reading=window.JL_V11_VOICE?.durationFor?.(beat.id,beat.duration)||beat.duration;
  const duration=Math.max(beat.duration*1.70,reading+2200);
  const part={...beat,index,duration,start:elapsed,end:elapsed+duration};
  elapsed+=duration;return part;
 });
 const rail=makeCameraRail(steps);
 storySpark?.show(galaxy.continuum?.guideOrigin?.()||rail[0].look,'home');
 tour={start:performance.now(),duration:elapsed,steps,rail,index:-1,
  velocity:0,previous:camera.position.clone(),previousTime:0,pauseAt:0,lastFilmTick:-1,initialFov:camera.fov};
 controls.enabled=false;
 ui.setTourState(true,storyBeats[0].text,storyBeats[0].section);
 document.body.classList.add('story-film');
 document.body.classList.remove('story-paused');
 $('skipTour')?.focus({preventScroll:true});
 document.dispatchEvent(new CustomEvent('jl:story-started',{detail:{chapters:steps.length,duration:elapsed}}));
 paintFilmControls(0,true);
}
function requestFullStory(){
 if(window.JL_V11_PORTRAIT?.state?.().playing)return;
 if(tour)stopTour(false);
 if(window.JL_V11_PORTRAIT?.replayStory)window.JL_V11_PORTRAIT.replayStory();
 else startTour();
}
function updateTour(time){
 if(!tour)return;
 const elapsed=clamp((tour.pauseAt||time)-tour.start,0,tour.duration);
 let index=tour.steps.findIndex(beat=>elapsed<beat.end);
 if(index<0)index=tour.steps.length-1;
 const beat=tour.steps[index];
 if(index!==tour.index){
  tour.index=index;
  ui.setTourBeat(beat.text,beat.section);
  window.JL_V11_SOUND?.onChapter?.(beat,index);
  window.JL_V11_VOICE?.onChapter?.(beat,index);
  if(tour.pauseAt)window.JL_V11_VOICE?.pause?.();
  document.body.dataset.storyChapter=beat.target;
  document.body.dataset.storyBeat=beat.id;
  const subtitle=$('narrationLine');
  if(subtitle&&!reduceMotion.matches&&typeof subtitle.animate==='function'){
   subtitle.animate([{opacity:.10,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],
    {duration:600,easing:'cubic-bezier(.22,1,.36,1)'});
  }
 }
 // No scene-specific ease-to-stop. Adjacent sections share the same rail
 // derivative, so both camera position and viewing direction keep moving.
 if(reduceMotion.matches){
  camera.position.copy(tour.rail[index+1].position);
  controls.target.copy(tour.rail[index+1].look);
 }else interpolateRail(tour.rail,index,elapsed,camera.position,controls.target);
 const local=clamp((elapsed-beat.start)/Math.max(1,beat.duration),0,1);
 const previousLens=index===0?tour.initialFov:(filmLens[tour.steps[index-1].id]||FOV);
 const desiredLens=filmLens[beat.id]||FOV;
 filmFov=reduceMotion.matches?FOV:lerp(previousLens,desiredLens,ease(local));
 if(mobile)filmFov=lerp(FOV,filmFov,.5);
 const advance=Math.min(tour.duration,elapsed+(mobile?380:550));
 let aheadIndex=tour.steps.findIndex(item=>advance<item.end);
 if(aheadIndex<0)aheadIndex=tour.steps.length-1;
 interpolateRail(tour.rail,aheadIndex,advance,sparkAheadPosition,sparkAheadLook);
 // The guiding spark moves through the authored 3D destinations slightly
 // ahead of the viewer. The camera follows its path, never swapping scenes.
 sparkAheadLook.lerp(controls.target,.24);
 controls.target.lerp(sparkAheadLook,reduceMotion.matches?0:.15);
 camera.lookAt(controls.target);
 storySpark?.update(sparkAheadLook,time*.001,renderer?.getPixelRatio()||1,beat.target);
 const dt=(elapsed-tour.previousTime)*.001;
 if(dt>.003){
  const instantaneous=camera.position.distanceTo(tour.previous)/dt;
  tour.velocity=lerp(tour.velocity,clamp(instantaneous,0,27),.10);
  tour.previous.copy(camera.position);tour.previousTime=elapsed;
  window.JL_V11_SOUND?.onTravel?.(tour.velocity,true);
 }
 paintFilmControls(elapsed);
 if(elapsed>=tour.duration){
  stopTour(false);
  document.dispatchEvent(new CustomEvent('jl:story-completed'));
  ui.status('The story has ended. The universe is yours to explore.');
 }
}
function configureRenderer(){
 mobile=window.innerWidth<=760;
 renderer=new THREE.WebGLRenderer({
  antialias:!matchMedia('(max-width: 760px)').matches,
  alpha:false,depth:true,stencil:false,
  powerPreference:'high-performance',preserveDrawingBuffer:false
 });
 renderer.setClearColor('#010207',1);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.07;
 renderer.setPixelRatio(pixelRatio());
 renderer.domElement.setAttribute('tabindex','0');
 renderer.domElement.setAttribute('aria-label','Three-dimensional constellation map. Drag to orbit, scroll to zoom or select a star.');
 stage.appendChild(renderer.domElement);
 camera=new THREE.PerspectiveCamera(FOV,1,.05,680);
 camera.position.copy(homePosition);
 controls=new OrbitControls(camera,renderer.domElement);
 controls.enableDamping=!reduceMotion.matches;
 controls.dampingFactor=.045;
 controls.enablePan=true;
 controls.enableZoom=true;
 controls.enableRotate=true;
 controls.minDistance=7.5;controls.maxDistance=90;
 controls.minPolarAngle=.50;controls.maxPolarAngle=2.60;
 controls.zoomSpeed=.71;controls.rotateSpeed=.35;controls.panSpeed=.55;
 controls.target.copy(homeTarget);
 controls.update();
}
function setupPostprocess(){
 if(composer){try{composer.dispose?.()}catch(e){}composer=null}
 bloom=null;
 try{
  composer=new EffectComposer(renderer);
  composer.addPass(new RenderPass(galaxy.scene,camera));
  bloom=new UnrealBloomPass(new THREE.Vector2(width,height),.43,.24,.88);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(width,height);
 }catch(error){
  console.warn('Postprocessing unavailable. Falling back to the 3D renderer.',error);
  composer=null;bloom=null;
 }
}
function refreshScene(){
 const old=galaxy;
 storySpark?.dispose();storySpark=null;
 mobile=width<=760;
 galaxy=makeGalaxy({aspect:width/height,mobile,data,cameraZ:INITIAL_Z,fov:FOV,pixelRatio:renderer.getPixelRatio()});
 storySpark=createStorySpark(THREE,galaxy.scene,{mobile,reducedMotion:reduceMotion.matches});
 if(tour){
  tour.rail=makeCameraRail(tour.steps,tour.rail[0]);
  storySpark?.show(controls.target,tour.steps[Math.max(0,tour.index)]?.target||'home');
 }
 const portraitState=window.JL_V11_PORTRAIT?.state?.();
 galaxy.continuum?.setProgress(portraitState?.playing?portraitState.travel:1);
 galaxy.continuum?.setHandoff(portraitState?.playing?portraitState.handoff:1);
 if(old)old.dispose();
 setupPostprocess();
 applySettings(settings);
}
function resize(){
 if(!renderer)return;
 width=Math.max(1,stage.clientWidth);height=Math.max(1,stage.clientHeight);
 mobile=width<=760;
 renderer.setPixelRatio(pixelRatio());renderer.setSize(width,height,false);
 camera.aspect=width/height;camera.updateProjectionMatrix();
 refreshScene();
 if(!tour){
  camera.position.copy(homePosition);controls.target.copy(homeTarget);controls.update();
  smoothFocus=INITIAL_Z;clearFlight();
 }else controls.enabled=false;
}
function scheduleResize(){
 clearTimeout(resizeTimer);
 resizeTimer=setTimeout(resize,150);
}
function identifyStar(x,y){
 if(!galaxy||!camera)return;
 const rect=renderer.domElement.getBoundingClientRect();
 pointer.x=(x-rect.left)/rect.width*2-1;
 pointer.y=-(y-rect.top)/rect.height*2+1;
 raycaster.setFromCamera(pointer,camera);
 const intersections=raycaster.intersectObjects(galaxy.hotspots,false);
 if(!intersections.length)return;
 const hit=intersections[0].object.userData;
 if(hit.kind==='group')ui.showGroup(hit.group,renderer.domElement);
 else if(hit.kind==='fact')ui.showFact(hit.fact,renderer.domElement);
 else if(hit.kind==='project')ui.showProject(hit.project,renderer.domElement);
 else if(hit.kind==='brand')ui.showBrand(hit.brand,renderer.domElement);
}
function interaction(){
 const el=renderer.domElement;
 const markInteraction=()=>{lastUniverseInteraction=performance.now()};
 controls.addEventListener('start',markInteraction);
 el.addEventListener('wheel',markInteraction,{passive:true});
 el.addEventListener('pointerdown',e=>{camDrag.active=true;camDrag.x=e.clientX;camDrag.y=e.clientY});
 el.addEventListener('pointerup',e=>{
  if(!camDrag.active)return;
  const displacement=Math.hypot(e.clientX-camDrag.x,e.clientY-camDrag.y);
  camDrag.active=false;
  if(displacement<5&&!tour)identifyStar(e.clientX,e.clientY);
 });
 el.addEventListener('pointercancel',()=>{camDrag.active=false});
 el.addEventListener('dblclick',e=>{e.preventDefault();overview()});
 el.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!ui.current()){e.preventDefault();ui.showGroup('corporate',el)}
 });
 $('exploreTop').addEventListener('click',overview);
 $('soundToggle').addEventListener('click',toggleAudio);
 $('fullscreenToggle').addEventListener('click',toggleFullscreen);
 document.addEventListener('fullscreenchange',()=>{
  $('fullscreenToggle').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen');
 });
}
function toggleAudio(){
 if(window.JL_V11_SOUND){window.JL_V11_SOUND.toggle();return}
 const btn=$('soundToggle');
 if(!audio){
  try{
   const Ctx=window.AudioContext||window.webkitAudioContext;
   if(!Ctx)throw Error('Audio unavailable');
   const ctx=new Ctx(),volume=ctx.createGain();volume.gain.value=0;volume.connect(ctx.destination);
   const oscillators=[110,164.81,220].map((frequency,i)=>{
    const o=ctx.createOscillator(),tone=ctx.createGain();
    o.type='sine';o.frequency.value=frequency;
    tone.gain.value=[.42,.20,.09][i];o.connect(tone);tone.connect(volume);o.start();return o;
   });
   audio={ctx,volume,oscillators};
  }catch(e){btn.title='Audio is unavailable';return}
 }
 audioOn=!audioOn;
 if(audio.ctx.state==='suspended')audio.ctx.resume();
 audio.volume.gain.setTargetAtTime(audioOn?.007:0,audio.ctx.currentTime,.4);
 btn.setAttribute('aria-pressed',String(audioOn));
 btn.setAttribute('aria-label',audioOn?'Mute ambient sound':'Enable ambient sound');
 btn.title=audioOn?'Mute ambient sound':'Enable ambient sound';
}
function toggleFullscreen(){
 try{
  if(document.fullscreenElement)document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen();
 }catch(error){ui.status('Fullscreen is not supported by this browser')}
}
const ui=buildInterface(data,{
 focus:focusGroup,focusFact,focusProject,focusBrand,reset:overview,zoom,tour:requestFullStory,stopTour,settings:applySettings
});
function frameStep(time){
 if(paused){frame=0;return}
 frame=requestAnimationFrame(frameStep);
 const rawDt=lastTime?Math.max(.001,(time-lastTime)/1000):.016;
 const dt=clamp(rawDt,.001,.10);lastTime=time;
 if(tour)updateTour(time);
 else if(fly)updateFly(time);
 else {controls.update();ambientPan(dt,time)}
 if(!tour)filmFov=FOV;
 const targetLens=reduceMotion.matches?FOV:filmFov;
 const lens=lerp(camera.fov,targetLens,1-Math.exp(-dt*4.5));
 if(Math.abs(lens-camera.fov)>.008){camera.fov=lens;camera.updateProjectionMatrix()}
 if(!tour)storySpark?.update(null,time*.001,renderer?.getPixelRatio()||1);
 if(galaxy){
  galaxy.update(time*.001);
  // Focus follows the currently observed constellation; near and far stars defocus naturally.
  const focalDistance=camera.position.distanceTo(controls.target);
  smoothFocus=lerp(smoothFocus,focalDistance,reduceMotion.matches?1:1-Math.exp(-dt*3.4));
  galaxy.configure({glow:settings.glow,density:settings.density*(settings.performance?.7:1),blur:settings.performance||qualityTier===2?false:settings.blur,
   motion:settings.twinkle&&!reduceMotion.matches,
   meteors:settings.shootingStars&&!reduceMotion.matches&&qualityTier!==2,
   pixelRatio:renderer.getPixelRatio(),focusDistance:smoothFocus,quality:starQuality()});
 }
 renderLabelPositions();
 updateUniverseContext(time);
 try{
  if(composer&&!settings.performance&&qualityTier<2)composer.render();
  else renderer.render(galaxy.scene,camera);
 }catch(error){
  console.warn('3D postprocess failed',error);
  if(composer){
   composer=null;bloom=null;
   try{renderer.render(galaxy.scene,camera)}
   catch(fatal){ui.fallback('Graphics rendering is unavailable. Portfolio stories remain accessible.');pause();return}
  }else{ui.fallback('Graphics rendering is unavailable. Portfolio stories remain accessible.');pause();return}
 }
 if(!loaded){
  loaded=true;window.JL_V9_READY=true;
  $('fallback').hidden=true;ui.setLoaded();
  const params=new URLSearchParams(location.search);
  const project=(data.projects||[]).find(p=>p.id===params.get('project'));
  const brand=(data.brands||[]).find(b=>b.id===params.get('brand'));
  const collective=params.get('collective');
  if(brand)ui.showBrand(brand);
  else if(project)ui.showProject(project);
  else if(data.groups.some(g=>g.id===collective))ui.showGroup(collective);
  // Open on the unobstructed atlas; the visitor chooses a star.
 }
 if(window.JL_V11_STORY_PENDING&&loaded){
  window.JL_V11_STORY_PENDING=false;
  startTour();
 }
 avgFPS=avgFPS?avgFPS*.975+(1/rawDt)*.025:1/rawDt;
 // Sustained slow frames reduce real geometry submissions, not just opacity.
 if(!settings.performance&&loaded&&!document.hidden){
  if(rawDt>(qualityTier===0?.030:.042))lowFrames++;else lowFrames=Math.max(0,lowFrames-2);
  if(lowFrames>90&&qualityTier<2&&time-lastQualityChange>4000){
   qualityTier++;qualityReduced=true;lastQualityChange=time;lowFrames=0;
   applySettings(settings);
   document.body.dataset.stellarQuality=String(qualityTier);
   ui.status('Adaptive quality level '+qualityTier+' enabled to maintain smooth motion.');
  }
 }
}
function pause(){
 pausedAt=performance.now();
 paused=true;if(frame)cancelAnimationFrame(frame);frame=0;lastTime=0;
 if(audio&&audio.ctx.state==='running')audio.ctx.suspend();
}
function resume(){
 if(!paused)return;
 if(tour&&pausedAt){
  const away=performance.now()-pausedAt;
  tour.start+=away;
  if(tour.pauseAt)tour.pauseAt+=away;
 }
 pausedAt=0;
 paused=false;lastTime=0;
 if(audioOn&&audio?.ctx.state==='suspended')audio.ctx.resume();
 frame=requestAnimationFrame(frameStep);
}
function start(){
 window.JL_V11_CONTEXT={getState:readUniverseContext};
 try{configureRenderer();resize();interaction();
  window.JL_V11_CONTINUUM={
   setProgress:t=>galaxy?.continuum?.setProgress(t),
   setHandoff:t=>galaxy?.continuum?.setHandoff(t),
   setIntroPose:progress=>{
    if(!camera||!controls||tour||fly)return;
    const t=clamp(progress,0,1);
    // Gently enter the same universe before the first authored camera beat.
    camera.position.copy(homePosition).addScaledVector(new THREE.Vector3(-.83,.42,-3.9),t);
    controls.target.copy(homeTarget).addScaledVector(new THREE.Vector3(-.72,.22,-1.9),t);
    camera.lookAt(controls.target);
   },
   projectedTargets:()=>galaxy?.continuum?.projectedTargets(camera,width,height)||null,
   count:()=>galaxy?.continuum?.count||0,
   resetCamera:()=>{
     if(!camera||!controls)return;
     clearFlight();filmFov=FOV;camera.fov=FOV;camera.updateProjectionMatrix();smoothFocus=INITIAL_Z;
     camera.position.copy(homePosition);controls.target.copy(homeTarget);controls.update();
    }
  };
  applySettings({core:$('v11GalacticCoreToggle')?.checked!==false,
   performance:$('v11PerformanceToggle')?.checked===true,
   shootingStars:$('v11MeteorToggle')?.checked!==false});}
 catch(error){console.error('Unable to start Three.js',error);
  ui.fallback('3D initialization failed. Portfolio stories remain accessible.');return}
 frame=requestAnimationFrame(frameStep);
 window.addEventListener('resize',scheduleResize,{passive:true});
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
 $('v11FilmPause')?.addEventListener('click',toggleFilmPause);
 $('v11FilmPrevious')?.addEventListener('click',()=>jumpFilmChapter(-1));
 $('v11FilmNext')?.addEventListener('click',()=>jumpFilmChapter(1));
 document.addEventListener('keydown',event=>{
  if(!tour||event.altKey||event.ctrlKey||event.metaKey||event.repeat)return;
  if(event.target?.closest?.('input,textarea,select,button,[contenteditable="true"]'))return;
  if(event.code==='Space'){event.preventDefault();toggleFilmPause()}
 });
 reduceMotion.addEventListener?.('change',()=>{
  if(reduceMotion.matches&&tour)stopTour(false);
  controls.enableDamping=!reduceMotion.matches;
  applySettings(settings);
 });
 document.addEventListener('jl:story-completed',()=>{
  // The final shot never leaves the atlas; inviting questions keeps the
  // visitor in the very same scene with their current camera position.
  $('chatQuestion').placeholder='You are still in JL Universe. Ask where to explore next…';
 });
 document.addEventListener('jl:portrait-started',()=>{
  if(tour)stopTour(false);
  ui.closeStory(false);
  window.JL_V11_CONTINUUM?.resetCamera();
  window.JL_V11_CONTINUUM?.setProgress(0);
  window.JL_V11_CONTINUUM?.setHandoff(0);
 });
 document.addEventListener('jl:portrait-finished',event=>{
  window.JL_V11_CONTINUUM?.setProgress(1);
  window.JL_V11_CONTINUUM?.setHandoff(1);
  if(event.detail?.continueToGalaxy&&!event.detail?.storyPrestarted)
   window.JL_V11_STORY_PENDING=true;
 });
 document.addEventListener('jl:portrait-skipped',()=>{
  window.JL_V11_STORY_PENDING=false;
  if(tour)stopTour(false);
 });
 window.JL_V11_DIAGNOSTICS=window.JL_V9_DIAGNOSTICS={
  status:()=>({
   renderer:'Three.js 0.187.0',fpsEstimate:Math.round(avgFPS),qualityReduced,qualityTier,
   renderedDeepStars:galaxy?.getRenderedDeepStars?.(),lensFov:camera?.fov,focusDistance:smoothFocus,
   counts:galaxy?.counts,starlight:settings.glow,density:settings.density,performance:settings.performance,core:settings.core,shootingStars:settings.shootingStars,
   realCamera:camera?.position.toArray(),bloom:!!composer,
   samePortraitStars:galaxy?.continuum?.count||0,
   portraitCrossfade:galaxy?.continuum?.handoff?.()||0,
   portraitDispersal:galaxy?.continuum?.progress?.()||0,
   depthOfField:settings.blur,selected:ui.current(),mobile
  }),
  focus:id=>ui.showGroup(id),
  story:()=>requestFullStory(),
  skipStory:()=>stopTour(),
  guidingSpark:()=>storySpark?.getState?.()||null,
  setAppearance:s=>applySettings(s),
  overview
 };
 if(new URLSearchParams(location.search).get('tour')==='1')
  window.JL_V11_STORY_PENDING=true;
 ui.status('The JL Universe 3D scene is initializing.');
}
if(new URLSearchParams(location.search).has('voice-studio')){
 // Keep voice recording isolated from the million-point GPU render loop.
 window.JL_V9_READY=true;
 if($('loading'))$('loading').hidden=true;
}else start();
