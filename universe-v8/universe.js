/* JL Universe V8 — camera, selective bloom, interaction and cinematic flight. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { makeUniverse } from './starfield.js?v=2';
import { buildInterface } from './ui.js?v=2';

const $=id=>document.getElementById(id);
const data=window.JL_V8_DATA;
if(!data)throw new Error('JL Universe portfolio data is unavailable');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const ease=t=>t*t*(3-2*t);
const viewport=$('webgl');
let renderer=null,camera=null,controls=null,composer=null,bloom=null,renderPass=null;
let world=null,mobile=false,width=1,height=1,frame=0,lastFrame=0,paused=false;
let fly=null,tour=null,settings={glow:.50,density:.65,blur:true,twinkle:true},qualityReduced=false;
let elapsed=0,slowFrames=0,lastProgress=0,avgFps=0,firstRendered=false;
const raycaster=new THREE.Raycaster();
const pointer=new THREE.Vector2();
const framePointer={x:0,y:0,active:false};
const initialCamera=new THREE.Vector3(0,0,29);
const initialTarget=new THREE.Vector3(0,0,0);
const tourOrder=['corporate','orbit','job','code','creative','civic','visitor'];
const tourCopy={
 corporate:['THE FOUNDATION','The experience that shaped my approach to strategy.'],
 orbit:['THE CONNECTION','Different worlds, united by a common purpose.'],
 job:['JOB COLLECTIVES','Connecting talent and opportunity.'],
 code:['CODE COLLECTIVES','Building tools for everyday challenges.'],
 creative:['CREATIVE COLLECTIVES','Turning ideas into meaningful experiences.'],
 civic:['CIVIC COLLECTIVES','Exploring technology for the common good.'],
 visitor:['A NEW SPARK','Every star has a story. The next one could begin with you.']
};

function ratio(){return mobile?Math.min(window.devicePixelRatio||1,1.45):Math.min(window.devicePixelRatio||1,1.85)}
function focus(id,manual=true){
 if(!world||!world.anchors[id])return;
 if(tour)stopTour();
 const target=world.anchors[id].position.clone();
 const offset=mobile?new THREE.Vector3(0,.15,14):new THREE.Vector3(2.5,.5,13.4);
 flyTo(target.clone().add(offset),target,1350);
}
function focusFact(id,group){
 if(!world)return;
 if(tour)stopTour();
 const fact=world.products.find(p=>p.fact.id===id);
 if(!fact)return focus(group);
 const target=fact.position.clone();
 flyTo(target.clone().add(new THREE.Vector3(mobile?0:1.8,.3,mobile?13:10.5)),target,1280);
}
function flyTo(destination,focusTarget,ms=1200){
 if(!camera||!controls)return;
 fly={
  t0:performance.now(),duration:ms,
  origin:camera.position.clone(),end:destination,
  targetStart:controls.target.clone(),targetEnd:focusTarget
 };
 controls.enabled=false;
}
function reset(){
 if(tour)stopTour();
 ui.closeStory(false);
 flyTo(initialCamera.clone(),initialTarget.clone(),1400);
}
function zoom(factor){
 if(!camera||!controls)return;
 const delta=camera.position.clone().sub(controls.target);
 const next=clamp(delta.length()/factor,8,65);
 delta.setLength(next);
 flyTo(controls.target.clone().add(delta),controls.target.clone(),570);
}
function updateSettings(s){
 settings=s;
 if(world){
  world.setGlow(s.glow);
  world.configure({dpr:renderer.getPixelRatio(),lum:.67+.45*s.glow,
   blur:s.blur,twinkle:s.twinkle&&!reduceMotion.matches,density:s.density});
 }
 if(bloom){
  bloom.strength=(mobile?.18:.30)+s.glow*(mobile?.25:.42);
  bloom.threshold=.95;
  bloom.radius=.16;
 }
}
const ui=buildInterface(data,{
 focus,focusFact,reset,zoom,tour:startTour,stopTour,settings:updateSettings
});
function initRenderer(){
 try{
  renderer=new THREE.WebGLRenderer({antialias:!matchMedia('(max-width:720px)').matches,
   powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:false});
 }catch(error){
  console.warn('3D renderer unavailable',error);
  ui.fallback('WebGL unavailable; accessible portfolio stories are still available.');
  return false;
 }
 renderer.setClearColor('#010207',1);
 renderer.setPixelRatio(ratio());
 renderer.setSize(Math.max(1,viewport.clientWidth),Math.max(1,viewport.clientHeight));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.08;
 renderer.domElement.setAttribute('aria-label','3D universe. Drag to explore, zoom, or select bright stars.');
 renderer.domElement.setAttribute('tabindex','0');
 viewport.appendChild(renderer.domElement);
 camera=new THREE.PerspectiveCamera(46,1,.08,480);
 camera.position.copy(initialCamera);
 controls=new OrbitControls(camera,renderer.domElement);
 controls.enableDamping=true;
 controls.dampingFactor=.045;
 controls.enablePan=true;controls.enableZoom=true;controls.enableRotate=true;
 controls.minDistance=7.5;controls.maxDistance=75;
 controls.minPolarAngle=.65;controls.maxPolarAngle=2.47;
 controls.rotateSpeed=.38;controls.zoomSpeed=.7;controls.panSpeed=.62;
 controls.target.copy(initialTarget);
 controls.update();
 return true;
}
function setupComposer(){
 if(!renderer||!world)return;
 if(composer){
  composer.dispose?.();composer=null;
 }
 try{
  composer=new EffectComposer(renderer);
  renderPass=new RenderPass(world.scene,camera);
  bloom=new UnrealBloomPass(new THREE.Vector2(width,height),mobile?.30:.48,.19,.95);
  composer.addPass(renderPass);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(width,height);
 }catch(error){
  console.warn('Selective bloom unavailable, using base WebGL rendering',error);
  composer=null;bloom=null;renderPass=null;
 }
}
function makeWorld(){
 const nextMobile=window.innerWidth<=720;
 mobile=nextMobile;
 if(world)world.dispose();
 world=makeUniverse({mobile,aspect:width/height,data,dpr:renderer.getPixelRatio()});
 if(renderPass)renderPass.scene=world.scene;
 else setupComposer();
 updateSettings(settings);
}
function resize(){
 if(!renderer)return;
 width=Math.max(1,viewport.clientWidth);height=Math.max(1,viewport.clientHeight);
 const nextMobile=window.innerWidth<=720;
 const prev=mobile;
 renderer.setPixelRatio(qualityReduced?Math.min(1.2,ratio()):ratio());
 renderer.setSize(width,height,false);
 camera.aspect=width/height;camera.updateProjectionMatrix();
 if(!world||nextMobile!==prev){
  makeWorld();
  camera.position.copy(initialCamera);controls.target.copy(initialTarget);
  controls.update();fly=null;
 }
 if(composer){
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(width,height);
 }
 world?.configure({dpr:renderer.getPixelRatio(),lum:.67+.45*settings.glow,
   blur:settings.blur,twinkle:settings.twinkle&&!reduceMotion.matches,density:settings.density});
}
function updateLabels(){
 if(!world||!camera)return;
 for(const [id,a] of Object.entries(world.anchors)){
  const p=a.position.clone().project(camera);
  const x=(p.x*.5+.5)*width;
  const y=(-p.y*.5+.5)*height;
  const visible=p.z>=-1&&p.z<=1&&p.x>=-1.12&&p.x<=1.12&&p.y>=-1.09&&p.y<=1.09;
  ui.placeLabel(id,x,y,visible,width,height);
 }
}
function updateFly(now){
 if(!fly)return;
 const t=clamp((now-fly.t0)/fly.duration,0,1);
 const a=ease(t);
 camera.position.lerpVectors(fly.origin,fly.end,a);
 controls.target.lerpVectors(fly.targetStart,fly.targetEnd,a);
 camera.lookAt(controls.target);
 if(t>=1){fly=null;controls.enabled=true}
}
function tourCamera(id){
 const p=world.anchors[id].position;
 return p.clone().add(new THREE.Vector3(mobile?.7:2.1,.85,mobile?13.6:12.6));
}
function startTour(){
 if(reduceMotion.matches){ui.status('Reduced motion is enabled. Select a constellation to explore.');return}
 if(!world)return;
 if(tour)stopTour();
 ui.closeStory(false);
 controls.enabled=false;fly=null;
 const places=[camera.position.clone()];
 const targets=[controls.target.clone()];
 for(const id of tourOrder){places.push(tourCamera(id));targets.push(world.anchors[id].position.clone())}
 places.push(initialCamera.clone());targets.push(initialTarget.clone());
 tour={
  curve:new THREE.CatmullRomCurve3(places,false,'centripetal'),
  targets,ids:['overview',...tourOrder,'overview'],
  started:performance.now(),duration:34500,lastChapter:-1
 };
 ui.setTourState(true,'Follow the connections that became a universe.','THE JL UNIVERSE');
}
function stopTour(){
 if(!tour)return;
 tour=null;
 ui.setTourState(false);
 controls.enabled=true;
 if(!reduceMotion.matches)flyTo(initialCamera.clone(),initialTarget.clone(),1200);
}
function updateTour(now){
 if(!tour)return;
 const t=clamp((now-tour.started)/tour.duration,0,1);
 camera.position.copy(tour.curve.getPoint(t));
 const position=t*(tour.targets.length-1);
 const i=Math.min(tour.targets.length-2,Math.floor(position));
 const f=ease(position-i);
 controls.target.lerpVectors(tour.targets[i],tour.targets[i+1],f);
 camera.lookAt(controls.target);
 const key=tour.ids[Math.min(tour.ids.length-1,Math.round(position))];
 const chapter=tourCopy[key];
 if(chapter&&i!==tour.lastChapter){
  tour.lastChapter=i;
  ui.setTourBeat(chapter[1],chapter[0]);
 }
 if(t>=1)stopTour();
}
function pick(clientX,clientY){
 if(!renderer||!world)return;
 const rect=renderer.domElement.getBoundingClientRect();
 pointer.x=((clientX-rect.left)/rect.width)*2-1;
 pointer.y=-((clientY-rect.top)/rect.height)*2+1;
 raycaster.setFromCamera(pointer,camera);
 const matches=raycaster.intersectObjects(world.pickables,false);
 if(!matches.length)return;
 const metadata=matches[0].object.userData;
 if(metadata.kind==='group')ui.showGroup(metadata.group,renderer.domElement);
 if(metadata.kind==='fact')ui.showFact(metadata.fact,renderer.domElement);
}
function pointerControls(){
 const dom=renderer.domElement;
 dom.addEventListener('pointerdown',e=>{
  framePointer.x=e.clientX;framePointer.y=e.clientY;framePointer.active=true;
 });
 dom.addEventListener('pointerup',e=>{
  if(!framePointer.active)return;
  const moved=Math.hypot(e.clientX-framePointer.x,e.clientY-framePointer.y);
  framePointer.active=false;
  if(moved<5&&!tour)pick(e.clientX,e.clientY);
 });
 dom.addEventListener('pointercancel',()=>{framePointer.active=false});
 dom.addEventListener('dblclick',e=>{e.preventDefault();reset()});
 dom.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&ui.current()===null){e.preventDefault();ui.showGroup('corporate',dom)}
 });
}
function draw(time){
 if(paused){frame=0;return}
 frame=requestAnimationFrame(draw);
 const seconds=time*.001;
 const dt=lastFrame?Math.min(.08,(time-lastFrame)/1000):.016;
 lastFrame=time;elapsed+=dt;
 if(tour)updateTour(time);
 else if(fly)updateFly(time);
 else controls.update();
 world?.update(seconds);
 updateLabels();
 try{
  if(composer)composer.render();else renderer.render(world.scene,camera);
 }catch(error){
  console.warn('3D postprocessing failed',error);
  if(composer){
   composer=null;bloom=null;
   try{renderer.render(world.scene,camera)}
   catch(fatal){ui.fallback('The graphics renderer could not complete a frame. Portfolio navigation remains available.');pause();return}
  }else{ui.fallback('The graphics renderer could not complete a frame. Portfolio navigation remains available.');pause();return}
 }
 if(!firstRendered){firstRendered=true;ui.setLoaded();window.JL_V8_READY=true}
 if(dt>0){
  avgFps=avgFps?avgFps*.96+(1/dt)*.04:1/dt;
  if(dt>.028)slowFrames++;else slowFrames=Math.max(0,slowFrames-2);
  if(slowFrames>100&&!qualityReduced){
   qualityReduced=true;
   const lower=mobile?1:1.2;
   renderer.setPixelRatio(Math.min(renderer.getPixelRatio(),lower));
   renderer.setSize(width,height,false);
   composer?.setPixelRatio(renderer.getPixelRatio());
   composer?.setSize(width,height);
   if(bloom)bloom.strength*=.66;
   world?.configure({dpr:renderer.getPixelRatio(),lum:.67+.45*settings.glow,
    blur:settings.blur,twinkle:settings.twinkle&&!reduceMotion.matches,density:settings.density});
   ui.status('Performance mode enabled to keep the universe smooth');
  }
 }
}
function pause(){paused=true;if(frame)cancelAnimationFrame(frame);frame=0;lastFrame=0}
function resume(){if(!paused)return;paused=false;lastFrame=0;frame=requestAnimationFrame(draw)}
function boot(){
 if(!initRenderer())return;
 resize();pointerControls();
 frame=requestAnimationFrame(draw);
 window.addEventListener('resize',resize,{passive:true});
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
 reduceMotion.addEventListener?.('change',()=>{
  if(reduceMotion.matches&&tour)stopTour();
  updateSettings(settings);
 });
 window.JL_V8_DIAGNOSTICS={
  version:'V8 Three.js 0.187.0',
  status:()=>({renderer:'WebGL',fpsEstimate:Math.round(avgFps),counts:world?.counts,qualityReduced,mobile,
   glow:settings.glow,density:settings.density,defocus:settings.blur,twinkle:settings.twinkle,
   selectedStory:ui.current(),bloomEnabled:!!composer}),
  focus:id=>ui.showGroup(id),
  overview:reset
 };
 ui.status('3D universe ready with seven connected stories');
}
try{boot()}
catch(error){
 console.error('Universe startup failed',error);
 try{ui.fallback('3D renderer could not start; the story navigation is still available.')}catch(_){} 
}