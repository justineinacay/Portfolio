/* JL Universe V9 · one genuinely three-dimensional, art-directed stellar environment. */
import * as THREE from 'three';

const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=n=>{const k=Math.sin(n*127.13+91.7)*43758.54531;return k-Math.floor(k)};
const hex={corporate:'#e5edff',orbit:'#8B51F5',job:'#2474ED',code:'#10AD89',creative:'#FFC400',civic:'#CE1126',visitor:'#76A6FF'};
const identity={corporate:'corp',orbit:'orb',job:'job',code:'code',creative:'cre',civic:'civ',visitor:'vis'};
const anchorsDesktop={
 corporate:[.255,.269,1.1],orbit:[.483,.451,2.4],job:[.696,.178,.7],
 code:[.740,.324,-.3],creative:[.715,.502,1.0],civic:[.715,.696,-1.2],
 visitor:[.126,.770,3.4]
};
const anchorsMobile={
 corporate:[.24,.215,1.3],orbit:[.45,.420,2.2],job:[.74,.210,.3],
 code:[.76,.357,-.6],creative:[.74,.563,.8],civic:[.72,.719,-1.1],
 visitor:[.19,.825,3.6]
};

function positionFromFraction(fraction,cameraZ,fov,aspect){
 const depth=cameraZ-fraction[2];
 const h=2*Math.tan(THREE.MathUtils.degToRad(fov/2))*depth;
 const w=h*aspect;
 return new THREE.Vector3((fraction[0]-.5)*w,(.5-fraction[1])*h,fraction[2]);
}
export function constellationLocations({aspect,mobile=false,cameraZ=42,fov=45}){
 const src=mobile?anchorsMobile:anchorsDesktop,points={};
 for(const [id,fraction] of Object.entries(src))points[id]=positionFromFraction(fraction,cameraZ,fov,aspect);
 return points;
}
function starRecordsToGeometry(records){
 const n=records.length,pos=new Float32Array(n*3),col=new Float32Array(n*3),
  luminosity=new Float32Array(n),sizes=new Float32Array(n),bokeh=new Float32Array(n),
  seeds=new Float32Array(n);
 const color=new THREE.Color();
 for(let i=0;i<n;i++){
  const s=records[i],k=i*3;
  pos[k]=s.x;pos[k+1]=s.y;pos[k+2]=s.z;
  color.set(s.color||'#e4ecff');
  col[k]=color.r;col[k+1]=color.g;col[k+2]=color.b;
  luminosity[i]=s.lum===undefined?.1:s.lum;
  sizes[i]=s.size||1;
  bokeh[i]=s.bokeh||0;seeds[i]=rnd(i*11+7);
 }
 const geometry=new THREE.BufferGeometry();
 for(const [name,array,itemSize] of [
  ['position',pos,3],['aColor',col,3],['aLum',luminosity,1],
  ['aSize',sizes,1],['aBokeh',bokeh,1],['aSeed',seeds,1]
 ])geometry.setAttribute(name,new THREE.BufferAttribute(array,itemSize));
 return geometry;
}
function stellarMaterial(){
 const vs=[
  'precision highp float;',
  'attribute vec3 aColor;attribute float aLum;attribute float aSize;attribute float aBokeh;attribute float aSeed;',
  'uniform float uTime;uniform float uPixelRatio;uniform float uFocusDistance;',
  'uniform float uAperture;uniform float uDensity;uniform float uLuminosity;uniform float uTwinkle;',
  'varying vec3 vColor;varying float vAlpha;varying float vDefocus;varying float vSeed;',
  'void main(){',
  'vec4 eye=modelViewMatrix*vec4(position,1.0);',
  'float depth=max(1.0,-eye.z);',
  'float focusError=abs(depth-uFocusDistance)/max(uFocusDistance,9.);',
  'float dof=clamp(focusError*uAperture*1.9,0.,1.)*aBokeh;',
  'float atten=clamp(40.0/depth,.20,2.5);',
  'gl_PointSize=clamp(aSize*atten*uPixelRatio*(1.0+dof*5.5),.58*uPixelRatio,20.0*uPixelRatio);',
  'gl_Position=projectionMatrix*eye;',
  'float flicker=mix(1.0,.89+.11*sin(uTime*(.35+aSeed*.75)+aSeed*32.),uTwinkle);',
  'float rare=step(.82,aLum);',
  'float alpha=aLum*uLuminosity*flicker;',
  'alpha*=mix(step(aSeed,uDensity),1.0,rare);',
  'alpha*=1.0-.17*smoothstep(85.,210.,depth);',
  'vAlpha=alpha;vColor=aColor;vDefocus=dof;vSeed=aSeed;',
  '}'
 ].join('\n');
 const fs=[
  'precision highp float;',
  'varying vec3 vColor;varying float vAlpha;varying float vDefocus;varying float vSeed;',
  'void main(){',
  'float r=length(gl_PointCoord-.5)*2.;',
  'float core=1.0-smoothstep(.22,.44,r);',
  'float halo=.11*pow(max(0.,1.-r),9.);',
  'float optical=exp(-r*r*3.3);',
  'float a=mix(core+halo,optical*.36,vDefocus)*vAlpha;',
  'if(a<.002)discard;',
  'vec3 tint=mix(vColor,vec3(1.0),core*.38*(1.-vDefocus));',
  'gl_FragColor=vec4(tint,a);',
  '}'
 ].join('\n');
 return new THREE.ShaderMaterial({
  vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,
  depthTest:true,blending:THREE.AdditiveBlending,toneMapped:false,
  uniforms:{
   uTime:{value:0},uPixelRatio:{value:1},uFocusDistance:{value:41},
   uAperture:{value:.8},uDensity:{value:.73},uLuminosity:{value:1},uTwinkle:{value:1}
  }
 });
}
function makePoints(records,shader){
 if(!records.length)return null;
 const mesh=new THREE.Points(starRecordsToGeometry(records),shader);
 mesh.frustumCulled=false;
 return mesh;
}
function glowSpriteTexture(){
 const c=document.createElement('canvas');c.width=c.height=192;
 const g=c.getContext('2d'),gradient=g.createRadialGradient(96,96,0,96,96,95);
 for(const [stop,color] of [
  [0,'rgba(255,255,255,1)'],[.025,'rgba(255,255,255,.93)'],
  [.075,'rgba(255,255,255,.43)'],[.18,'rgba(255,255,255,.15)'],
  [.42,'rgba(255,255,255,.026)'],[1,'rgba(255,255,255,0)']
 ])gradient.addColorStop(stop,color);
 g.fillStyle=gradient;g.fillRect(0,0,192,192);
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
 return texture;
}
function addHalo(scene,p,color,diameter,opacity,texture){
 const material=new THREE.SpriteMaterial({map:texture,color,opacity,transparent:true,
  depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
 const glow=new THREE.Sprite(material);glow.position.copy(p);glow.scale.set(diameter,diameter,1);
 glow.renderOrder=6;scene.add(glow);return glow;
}
function addCore(scene,p,color='#ffffff',radius=.08){
 const mesh=new THREE.Mesh(
  new THREE.SphereGeometry(radius,12,9),
  new THREE.MeshBasicMaterial({color,toneMapped:false})
 );
 mesh.position.copy(p);mesh.renderOrder=7;scene.add(mesh);return mesh;
}
function hiddenHit(scene,p,userData,size=.49){
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(size,8,6),
  new THREE.MeshBasicMaterial({visible:false}));
 // Invisible material does not participate in raycasting consistently; use transparent opacity=0.
 mesh.material.visible=true;mesh.material.transparent=true;mesh.material.opacity=0;
 mesh.material.depthWrite=false;mesh.position.copy(p);
 mesh.userData=userData;scene.add(mesh);return mesh;
}
function strand(scene,curve,color,opacity=.2,count=120,points=[]){
 const solid=new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(curve.getPoints(170)),
  new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false})
 );
 scene.add(solid);
 for(let i=1;i<count;i++){
  const p=curve.getPoint(i/count);
  const peak=i%19===0;
  points.push({x:p.x,y:p.y,z:p.z,color,
   lum:peak?.88:i%5===0?.39:.14,size:peak?2.6:1.2,bokeh:0});
 }
 return solid;
}
function curvedLink(a,b,i,direction=1){
 const dx=b.x-a.x,dy=b.y-a.y;
 const len=Math.hypot(dx,dy);
 const perp=new THREE.Vector3(-dy/len,dx/len,0);
 const swing=i===0?2.8:i===5?-5.5:1.2+i*.25;
 const c1=a.clone().lerp(b,.30).addScaledVector(perp,swing*direction);
 const c2=a.clone().lerp(b,.68).addScaledVector(perp,-swing*.35);
 c1.z+=2.7;c2.z-=1.7;
 return new THREE.CatmullRomCurve3([a.clone(),c1,c2,b.clone()],false,'centripetal');
}
function createRing(scene,p,r,color,opacity=0.25,tilt=0){
 const pts=[];
 for(let i=0;i<=144;i++){
  const a=i/144*TAU;
  pts.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0));
 }
 const ring=new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(pts),
  new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false})
 );
 ring.position.copy(p);ring.rotation.x=.22;ring.rotation.z=tilt;scene.add(ring);
 return ring;
}
function generateBackground(n,aspect,cameraZ,fov){
 const points=[],temp=THREE.MathUtils.degToRad(fov*.5),tan=Math.tan(temp);
 for(let i=0;i<n;i++){
  const z=-12-Math.pow(rnd(i*17+7),.76)*165;
  const h=tan*(cameraZ-z),w=h*aspect;
  const s=rnd(i*7+17);
  // Dark voids and stellar density variations without hard rectangular holes.
  const x=(rnd(i*31+11)*2-1)*w*1.2,y=(rnd(i*13+3)*2-1)*h*1.15;
  const voidR=Math.hypot(x/(w*.63)-.21,y/(h*.74)+.13);
  const inVoid=voidR<.48&&rnd(i*47+14)<.62;
  if(inVoid)continue;
  const luminous=s>.9991?.95:s>.982?.39:s>.91?.13:.011+rnd(i*23+4)*.026;
  const size=s>.9991?4.0:s>.982?2.2:1.12;
  const color=i%29===0?'#ffd8b4':i%13===0?'#9ebeff':'#d9e5ff';
  points.push({x,y,z,lum:luminous,size,color,bokeh:s>.989?.58:0});
 }
 return points;
}
function generateForeground(n,aspect,cameraZ,fov){
 const points=[],tan=Math.tan(THREE.MathUtils.degToRad(fov*.5));
 for(let i=0;i<n;i++){
  const z=i%3===0?13+rnd(i*7+3)*13:-3-rnd(i*19+9)*29;
  const depth=cameraZ-z,halfH=tan*depth,halfW=halfH*aspect;
  const s=rnd(i*11+47),color=i%8===0?'#ffd2a4':'#b6caff';
  points.push({x:(rnd(i*23+17)*2-1)*halfW,y:(rnd(i*31+21)*2-1)*halfH,z,
   color,lum:i%9===0?.60:i%4===0?.37:.17,
   size:2.4+s*5.5,bokeh:1});
 }
 return points;
}
function galaxyCloud(center,scale,colA,colB,count,twist=1.15){
 const points=[];
 const cA=new THREE.Color(colA),cB=new THREE.Color(colB),c=new THREE.Color();
 for(let i=0;i<count;i++){
  const p=rnd(i*37+29),ring=Math.pow(p,.67),arm=i%3;
  const theta=i*2.399963+arm*(TAU/3)+twist*ring*TAU*.91;
  const jitter=(rnd(i*19+7)-.5)*.38;
  const r=scale*(ring+.02+jitter*.28);
  const x=center[0]+Math.cos(theta)*r;
  const y=center[1]+Math.sin(theta)*r*.36;
  const z=center[2]+Math.sin(theta)*r*.14+(rnd(i*13+6)-.5)*.45*scale;
  const q=rnd(i*17+4);
  const alpha=q>.994?.66:q>.94?.21:.015+rnd(i*7+12)*.05;
  c.copy(cA).lerp(cB,clamp(ring,.1,.95));
  points.push({x,y,z,color:'#'+c.getHexString(),lum:alpha,
   size:q>.995?2.0:1.0,bokeh:0});
 }
 return points;
}
function constellationDust(parent,id,count,mobile){
 const records=[],temp=hex[id];
 for(let i=0;i<count;i++){
  const angle=i*2.399963+rnd(i*17+id.length)*.30;
  const f=Math.sqrt(rnd(i*23+id.length)),k=rnd(i*9+47);
  const radius=f*(mobile?1.05:3.8);
  const filament=Math.sin(angle*3.0+radius*.8)*.15*radius;
  const x=parent.x+Math.cos(angle)*radius+filament;
  const y=parent.y+Math.sin(angle)*radius*.66;
  const z=parent.z+(rnd(i*13+id.length)-.5)*(mobile?2.5:6.4);
  const lum=k>.997?.78:k>.961?.32:k>.75?.09:.013+rnd(i*5+81)*.026;
  records.push({x,y,z,color:i%12===0?temp:'#d8e6ff',lum,
   size:k>.997?2.6:k>.96?1.55:1.0,bokeh:k>.996?.15:0});
 }
 return records;
}
function addFactNodes(scene,groups,data,glowTexture,hotspots,mobile,stellarPoints){
 const counts={},results=[],alias={corp:'corporate',orb:'orbit',job:'job',code:'code',
 creative:'creative',cre:'creative',civic:'civic',civ:'civic',vis:'orbit'};
 for(const f of data.facts){
  const id=alias[f.group]||'orbit',parent=groups[id];if(!parent)continue;
  const i=counts[id]||0;counts[id]=i+1;
  const phi=i*2.399963+.31;
  const r=(mobile?.65:1.20)+Math.sqrt(i+.4)*(mobile?.26:.49);
  const point=parent.position.clone().add(new THREE.Vector3(
   Math.cos(phi)*r,Math.sin(phi)*r*.73,Math.sin(i*2.3)*.81
  ));
  const core=addCore(scene,point,i%6===0?'#ffffff':hex[id],.032+(i%6===0?.019:0));
  if(i%4===0)addHalo(scene,point,hex[id],.60,.19,glowTexture);
  const hit=hiddenHit(scene,point,{kind:'fact',group:id,fact:f,id:f.id},mobile?.34:.27);
  hotspots.push(hit);
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([parent.position,point]),
   new THREE.LineBasicMaterial({color:hex[id],transparent:true,opacity:.13,depthWrite:false}));
  scene.add(line);
  stellarPoints.push({x:point.x,y:point.y,z:point.z,lum:.64,size:1.7,color:hex[id],bokeh:0});
  results.push({fact:f,position:point,hit,core});
 }
 return results;
}
function addProjectStars(scene,groups,data,glowTexture,hotspots,mobile,stellarPoints){
 const results=[],counts={};
 for(const project of (data.projects||[])){
  const group=project.group,parent=groups[group];
  if(!parent)continue;
  const i=counts[group]||0;counts[group]=i+1;
  const angle=i*2.399963+group.length*.35;
  const spread=mobile?1.10:2.9;
  const step=mobile?.23:.56;
  const radius=spread+Math.sqrt(i+.45)*step;
  const p=parent.position.clone().add(new THREE.Vector3(
   Math.cos(angle)*radius,
   Math.sin(angle)*radius*.70,
   Math.cos(i*1.95+group.length)*(.63+(mobile?.19:.44)*Math.sqrt(i+.5))
  ));
  const featured=!!project.featured;
  const core=addCore(scene,p,featured?'#ffffff':hex[group],featured?.071:.037);
  const halo=featured?addHalo(scene,p,hex[group],mobile?.66:.96,.24,glowTexture):null;
  const hit=hiddenHit(scene,p,{kind:'project',group,id:project.id,project},mobile?.30:.30);
  hotspots.push(hit);
  scene.add(new THREE.Line(
   new THREE.BufferGeometry().setFromPoints([parent.position,p]),
   new THREE.LineBasicMaterial({color:hex[group],transparent:true,opacity:featured?.18:.075,depthWrite:false})
  ));
  stellarPoints.push({x:p.x,y:p.y,z:p.z,color:hex[group],lum:featured?.91:.46,size:featured?2.1:1.15,bokeh:0});
  results.push({project,position:p,hit,core,halo});
 }
 return results;
}
export function makeGalaxy({aspect,mobile=false,data,cameraZ=42,fov=45,pixelRatio=1}){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#010207');
 scene.fog=new THREE.FogExp2('#010207',.0032);
 const positions=constellationLocations({aspect,mobile,cameraZ,fov});
 const sharedGlow=glowSpriteTexture(),groups={},hotspots=[],rotatables=[];
 for(const group of data.groups){
  const id=group.id,p=positions[id];if(!p)continue;
  const core=addCore(scene,p,'#ffffff',id==='visitor'?.12:id==='corporate'?.105:id==='orbit'?.094:.074);
  const halo=addHalo(scene,p,hex[id],id==='visitor'?4.4:id==='corporate'?3.3:id==='orbit'?3.1:2.2,
   id==='visitor'?.65:id==='corporate'?.57:id==='orbit'?.52:.30,sharedGlow);
  const hit=hiddenHit(scene,p,{kind:'group',group:id,id},mobile?.45:.58);
  groups[id]={position:p,core,halo,hit};hotspots.push(hit);
 }
 const ambientPoints=generateBackground(mobile?4600:13900,aspect,cameraZ,fov);
 const foregroundPoints=generateForeground(mobile?34:105,aspect,cameraZ,fov);
 const softGalaxies=[];
 const w=2*Math.tan(THREE.MathUtils.degToRad(fov/2))*cameraZ*aspect;
 const h=w/aspect;
 const galSpec=[
  {x:.096,y:.20,z:-51,size:mobile?1.45:4.15,count:mobile?540:1800,from:'#ffe0b6',to:'#829bff'},
  {x:.41,y:.77,z:-32,size:mobile?1.75:5.2,count:mobile?650:2200,from:'#cbaeff',to:'#6096ff'},
  {x:.92,y:.87,z:-68,size:mobile?1.5:6.1,count:mobile?520:1950,from:'#ffe0b2',to:'#96b1ff'}
 ];
 for(const g of galSpec){
  const center=positionFromFraction([g.x,g.y,g.z],cameraZ,fov,aspect);
  softGalaxies.push(...galaxyCloud([center.x,center.y,g.z],g.size,g.from,g.to,g.count,1.4));
 }
 const dustPoints=[];
 for(const [id,obj] of Object.entries(groups)){
  const amount=mobile?(id==='visitor'?200:500):(id==='corporate'?1900:id==='orbit'?1600:id==='visitor'?500:1100);
  dustPoints.push(...constellationDust(obj.position,id,amount,mobile));
 }
 const shapePoints=[],trails=[];
 // The long visitor path bends naturally through space, with secondary arcs like the visual reference.
 const links=[
  ['corporate','orbit','#98aefa',.19,0,1],
  ['visitor','orbit','#6b9cff',.35,1,1],
  ['orbit','job','#6f9fff',.22,2,1],
  ['orbit','code','#5cdbca',.20,3,1],
  ['orbit','creative','#ffd47e',.18,4,1],
  ['orbit','civic','#d9698e',.17,5,1],
 ];
 for(const [a,b,color,opacity,i,sign] of links){
  const curve=curvedLink(groups[a].position,groups[b].position,i,sign);
  strand(scene,curve,color,opacity,a==='visitor'?(mobile?110:205):(mobile?65:125),shapePoints);
  const light=addCore(scene,curve.getPoint(0), '#ffffff',a==='visitor'?.079:.051);
  const halo=addHalo(scene,curve.getPoint(0),color,a==='visitor'?.97:.69,a==='visitor'?.31:.18,sharedGlow);
  trails.push({curve,light,halo,speed:a==='visitor'?.028:.014,phase:rnd(i*37+21)});
 }
 if(!mobile){
  const curve=curvedLink(groups.visitor.position,groups.orbit.position,1,-1);
  strand(scene,curve,'#6284ff',.12,105,shapePoints);
 }
 const corporateP=groups.corporate.position,orbitP=groups.orbit.position;
 for(const radius of [.85,1.35,1.83]){
  const ring=createRing(scene,corporateP,radius,'#cbd8ef',radius===.85?.37:.14,.11);
  rotatables.push({mesh:ring,seed:radius});
 }
 for(const radius of [.94,1.52,2.15]){
  const ring=createRing(scene,orbitP,radius,'#a389ff',radius===.94?.30:.10,.15);
  rotatables.push({mesh:ring,seed:radius});
 }
 const poly=new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(.74,1)),
  new THREE.LineBasicMaterial({color:'#b9a1ff',opacity:.48,transparent:true,depthWrite:false}));
 poly.position.copy(orbitP);scene.add(poly);
 // Four division constellations receive actual geometric structure, not identical random star swarms.
 const layouts={
  job:[[-1.9,-.6],[-.9,.8],[.3,.4],[1.7,1.3],[2.3,.1],[.4,-1.1]],
  code:[[-2,0],[-1,.8],[.3,1.15],[1.9,.25],[1.8,-1.35],[-.2,-1.1]],
  creative:[[-1.8,-.9],[-.9,.65],[.5,1.15],[1.7,.5],[1.8,-1],[.3,-1.15]],
  civic:[[-1.9,.4],[-.7,1],[.8,.5],[1.9,-.5],[.6,-1.35],[-.8,-.85]]
 };
 for(const id of ['job','code','creative','civic']){
  const p=groups[id].position,pts=layouts[id].map(([x,y],i)=>p.clone().add(new THREE.Vector3(x*(mobile?.58:1),y*(mobile?.58:1),Math.sin(i*1.7)*.6)));
  const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,5],[2,4]];
  for(const [a,b] of edges){
   scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([pts[a],pts[b]]),
    new THREE.LineBasicMaterial({color:hex[id],opacity:.22,transparent:true,depthWrite:false})));
  }
  pts.forEach((point,i)=>{
   addCore(scene,point,i%3===0?'#ffffff':hex[id],i%3===0?.058:.035);
   if(i%3===0)addHalo(scene,point,hex[id],.86,.17,sharedGlow);
  });
 }
 const products=addFactNodes(scene,groups,data,sharedGlow,hotspots,mobile,shapePoints);
 const projectStars=addProjectStars(scene,groups,data,sharedGlow,hotspots,mobile,shapePoints);
 const shader=stellarMaterial();
 const points=[
  makePoints(ambientPoints,shader),
  makePoints(foregroundPoints,shader),
  makePoints(softGalaxies,shader),
  makePoints(dustPoints,shader),
  makePoints(shapePoints,shader)
 ].filter(Boolean);
 points.forEach((mesh,index)=>{mesh.renderOrder=index===1?1:0;scene.add(mesh)});
 let glow=.6,density=.73,aperture=.8,twinkle=true,focusDist=cameraZ;
 function configure({glow:g=glow,density:d=density,blur=true,motion=true,pixelRatio:pr=pixelRatio,focusDistance:fd=focusDist}={}){
  glow=clamp(g,0,1);density=clamp(d,.15,1);aperture=blur?.8:0;twinkle=motion;
  focusDist=fd;
  shader.uniforms.uPixelRatio.value=pr;
  shader.uniforms.uLuminosity.value=.70+glow*.69;
  shader.uniforms.uAperture.value=aperture;
  shader.uniforms.uDensity.value=density;
  shader.uniforms.uFocusDistance.value=focusDist;
  shader.uniforms.uTwinkle.value=twinkle?1:0;
  for(const [id,o] of Object.entries(groups)){
   const baseline=id==='visitor'?.65:id==='corporate'?.57:id==='orbit'?.52:.30;
   o.halo.material.opacity=baseline*(.30+glow*1.07);
  }
 }
 function update(time){
  shader.uniforms.uTime.value=time;
  if(!twinkle)return;
  for(const t of trails){
   const p=t.curve.getPoint((time*t.speed+t.phase)%1);
   t.light.position.copy(p);t.halo.position.copy(p);
  }
  poly.rotation.y=time*.065;poly.rotation.z=time*.035;
  for(const item of rotatables)item.mesh.rotation.z=Math.sin(time*.13+item.seed)*.07;
 }
 function dispose(){
  // Important: all point groups share one material. Dispose resources uniquely.
  const geos=new Set(),materials=new Set();
  scene.traverse(object=>{
   if(object.geometry)geos.add(object.geometry);
   if(object.material){
    const ms=Array.isArray(object.material)?object.material:[object.material];
    ms.forEach(m=>materials.add(m));
   }
  });
  geos.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());sharedGlow.dispose();
 }
 configure();
 return {scene,groups,hotspots,products,projectStars,update,dispose,configure,
  counts:{deep:ambientPoints.length,near:foregroundPoints.length,galaxies:softGalaxies.length,
   constellations:dustPoints.length,trails:shapePoints.length,facts:products.length,projects:projectStars.length}};
}
