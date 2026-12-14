/* JL Universe V8 — a continuous 3D astronomical world with physical perspective. */
import * as THREE from 'three';
const TAU=Math.PI*2;
const hash=n=>{const x=Math.sin(n*127.1+32.9)*43758.5453;return x-Math.floor(x)};
const fract=n=>n-Math.floor(n);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const colorHex={corporate:'#e7edff',orbit:'#8B51F5',job:'#2474ED',code:'#10AD89',creative:'#FFC400',civic:'#CE1126',visitor:'#76a6ff'};
export function positionsFor(mobile){
 return mobile?{
  corporate:[-2.7,6.15,-.6],orbit:[-1.6,.35,1.3],job:[3,5.4,-2.1],
  code:[3.25,2.1,-1.3],creative:[2.9,-2.7,-1],civic:[2.3,-5.9,-2.3],
  visitor:[-3.2,-6.7,1.8]
 }:{
  corporate:[2.3,.4,1.2],orbit:[-5.5,-1.5,1.9],job:[12.0,8.1,-2.1],
  code:[13.1,2.2,-1.9],creative:[12.3,-3.9,-1.4],civic:[7.6,-7.8,-2.7],
  visitor:[-15.3,-7.4,1.6]
 };
}
function makePoints(records,lum=1){
 const n=records.length,p=new Float32Array(n*3),col=new Float32Array(n*3),
 sizes=new Float32Array(n),alphas=new Float32Array(n),blurs=new Float32Array(n),seeds=new Float32Array(n);
 for(let i=0;i<n;i++){
  const s=records[i],c=new THREE.Color(s.c);
  p.set([s.x,s.y,s.z],i*3);
  col.set([c.r,c.g,c.b],i*3);
  sizes[i]=s.s;alphas[i]=s.a;blurs[i]=s.b||0;seeds[i]=hash(i*17+7);
 }
 const g=new THREE.BufferGeometry();
 for(const [key,arr,num] of [
  ['position',p,3],['aColor',col,3],['aSize',sizes,1],['aOpacity',alphas,1],
  ['aDefocus',blurs,1],['aSeed',seeds,1]
 ])g.setAttribute(key,new THREE.BufferAttribute(arr,num));
 const vs=[
  'attribute vec3 aColor; attribute float aSize; attribute float aOpacity;',
  'attribute float aDefocus; attribute float aSeed;',
  'uniform float uTime; uniform float uDpr; uniform float uLum;',
  'uniform float uDefocus; uniform float uTwinkle;',
  'varying vec3 vColor; varying float vOpacity; varying float vDefocus; varying float vSeed;',
  'void main(){',
  'vec4 eye=modelViewMatrix*vec4(position,1.);',
  'float depth=max(-eye.z,1.);',
  'vDefocus=aDefocus*uDefocus;',
  'float ratio=clamp(34./depth,.23,2.5);',
  'gl_PointSize=clamp(aSize*ratio*uDpr*mix(1.,2.1,vDefocus),.55*uDpr,13.*uDpr);',
  'gl_Position=projectionMatrix*eye;',
  'float twinkle=.90+.10*sin(uTime*(.33+aSeed*.9)+aSeed*32.);',
  'vOpacity=aOpacity*uLum*mix(1.,twinkle,uTwinkle);',
  'vOpacity*=1.-.22*smoothstep(68.,160.,depth);',
  'vColor=aColor; vSeed=aSeed;',
  '}'
 ].join('\n');
 const fs=[
  'precision highp float;',
  'varying vec3 vColor; varying float vOpacity; varying float vDefocus; varying float vSeed;',
  'uniform float uDensity;',
  'void main(){',
  'float r=length(gl_PointCoord-.5)*2.;',
  'float hard=1.-smoothstep(.19,.38,r);',
  'float halo=.042*pow(max(0.,1.-r),6.);',
  'float soft=exp(-r*r*3.2);',
  'if(vSeed>uDensity && vOpacity<.24)discard;',
  'float a=mix(hard+halo,soft*.36,vDefocus)*vOpacity;',
  'if(a<.0025)discard;',
  'vec3 c=mix(vColor,vec3(1.),hard*.24*(1.-vDefocus));',
  'gl_FragColor=vec4(c,a);',
  '}'
 ].join('\n');
 const mat=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,
  transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  uniforms:{uTime:{value:0},uDpr:{value:1},uLum:{value:lum},
   uDefocus:{value:1},uTwinkle:{value:1},uDensity:{value:.65}},toneMapped:false
 });
 return new THREE.Points(g,mat);
}
function glowTexture(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,63);
 for(const [p,col] of [[0,'rgba(255,255,255,.91)'],[.04,'rgba(255,255,255,.52)'],
 [.15,'rgba(255,255,255,.13)'],[.36,'rgba(255,255,255,.019)'],[1,'rgba(255,255,255,0)']])g.addColorStop(p,col);
 x.fillStyle=g;x.fillRect(0,0,128,128);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function halo(scene,point,hex,scale,opacity,tex){
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:hex,transparent:true,
 opacity,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
 sprite.position.copy(point);sprite.scale.set(scale,scale,1);
 sprite.renderOrder=5;scene.add(sprite);return sprite;
}
function core(scene,pos,hex=.0,r=.065){
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),
  new THREE.MeshBasicMaterial({color:hex,toneMapped:false}));
 mesh.position.copy(pos);scene.add(mesh);return mesh;
}
function clickSphere(scene,pos,metadata,size=.42){
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(size,9,8),
  new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));
 mesh.position.copy(pos);mesh.userData=metadata;scene.add(mesh);return mesh;
}
function ring(scene,p,r,color,opacity,rotateX=.3){
 const coords=[];for(let i=0;i<=128;i++){
  const a=i/128*TAU;
  coords.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0));
 }
 const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(coords),
  new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));
 line.position.copy(p);line.rotation.x=rotateX;scene.add(line);return line;
}
function curve3(a,b,i){
 const d=new THREE.Vector3().subVectors(b,a);
 return new THREE.CatmullRomCurve3([
  a.clone(),
  a.clone().lerp(b,.26).add(new THREE.Vector3(i%2?1.3:-1.2,1.1+(i%3),2.0)),
  a.clone().lerp(b,.70).add(new THREE.Vector3(i%2?-1.8:1.8,i%2?.9:-1.5,-1.7)),
  b.clone()
 ],false,'centripetal');
}
function farStars(mobile,aspect){
 const bright=[],soft=[];
 const n=mobile?4300:13000;
 const tangent=Math.tan(THREE.MathUtils.degToRad(23));
 for(let i=0;i<n;i++){
  const z=-5-Math.pow(hash(i*11+5),.8)*110;
  const h=tangent*(29-z),w=h*aspect;
  const k=hash(i*17+19);
  const a=k>.998?.84:k>.973?.33:k>.87?.075:.008+hash(i*5+27)*.023;
  bright.push({x:(hash(i*13+21)*2-1)*w*1.12,y:(hash(i*9+17)*2-1)*h*1.1,z,
   a,s:k>.998?3.5:k>.973?2.3:1.07,
   c:i%23===0?'#f7d9bb':i%11===0?'#a6c4ff':'#d4e0ff',b:0});
 }
 for(let i=0;i<(mobile?33:105);i++){
  const z=i%3===0?6+hash(i*9)*9:-8-hash(i*11)*65;
  const h=tangent*(29-z);
  soft.push({x:(hash(i*7+14)*2-1)*h*aspect,y:(hash(i*5+22)*2-1)*h,z,
    a:i%11===0?.71:i%4===0?.32:.13,
    s:4.7+hash(i*3+9)*6.1,c:i%9===0?'#ffd7b8':'#b6d1ff',b:1});
 }
 return {bright,soft};
}
function clusterDust(anchors,mobile){
 const pts=[];const ids=Object.keys(anchors);
 for(let gi=0;gi<ids.length;gi++){
  const id=ids[gi],p=anchors[id].position,base=mobile?320:760;
  const n=id==='visitor'?Math.round(base*.46):id==='corporate'?Math.round(base*1.17):base;
  for(let i=0;i<n;i++){
   const k=i+gi*19001,angle=hash(k*13+8)*TAU,radius=Math.sqrt(hash(k*5+39))*(mobile?1.25:3.55);
   const a=hash(k*7+3);
   pts.push({x:p.x+Math.cos(angle)*radius,y:p.y+Math.sin(angle)*radius*.72,
    z:p.z+(hash(k*17+7)-.5)*(mobile?2.8:5.2),
    c:k%14===0?colorHex[id]:'#e3eaff',
    a:a>.996?.8:a>.961?.39:a>.82?.12:.016+hash(k*9+10)*.034,
    s:a>.996?2.55:a>.96?1.8:1.12,b:0});
  }
 }
 return pts;
}
export function makeUniverse({mobile,aspect,data,dpr=1}){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x010207);
 scene.fog=new THREE.FogExp2(0x010207,.007);
 const posList=positionsFor(mobile),texture=glowTexture(),anchors={},pickables=[];
 for(const g of data.groups){
  const pos=posList[g.id];if(!pos)continue;
  const position=new THREE.Vector3(...pos),id=g.id,color=colorHex[id];
  const star=core(scene,position,0xffffff,id==='visitor'?.095:id==='corporate'?.105:.073);
  const light=halo(scene,position,color,
   id==='visitor'?3.8:id==='corporate'?3.0:id==='orbit'?2.4:1.85,
   id==='visitor'?.54:id==='corporate'?.53:id==='orbit'?.43:.32,texture);
  const hit=clickSphere(scene,position,{kind:'group',id,group:id},.52);
  anchors[id]={position,star,light,hit};
  pickables.push(hit);
 }
 const products=[],groupAlias={corp:'corporate',orb:'orbit',job:'job',code:'code',cre:'creative',civ:'civic',vis:'orbit'};
 const groupCounts={};
 for(const f of data.facts){
  const g=groupAlias[f.group]||'orbit',parent=anchors[g];
  if(!parent)continue;
  const i=groupCounts[g]||0;groupCounts[g]=i+1;
  const th=i*2.399963+.36;
  const rad=(mobile?.62:1.18)+Math.sqrt(i+.5)*(mobile?.27:.49);
  const p=parent.position.clone().add(new THREE.Vector3(Math.cos(th)*rad,Math.sin(th)*rad*.73,Math.sin(i*2.3)*.65));
  core(scene,p,i%5===0?0xffffff:new THREE.Color(colorHex[g]),.032);
  if(i%4===0)halo(scene,p,colorHex[g],.64,.18,texture);
  const hit=clickSphere(scene,p,{kind:'fact',id:f.id,group:g,fact:f},mobile?.35:.28);
  pickables.push(hit);products.push({fact:f,position:p});
  const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([parent.position,p]),
   new THREE.LineBasicMaterial({color:colorHex[g],transparent:true,opacity:.12,depthWrite:false}));
  scene.add(l);
 }
 const field=farStars(mobile,aspect);
 const far=makePoints(field.bright,.94),bokeh=makePoints(field.soft,.92);
 const dust=makePoints(clusterDust(anchors,mobile),1),dustCount=dust.geometry.getAttribute('position').count;
 scene.add(far,bokeh,dust);
 const signals=[],dots=[];
 const edges=[
  ['corporate','orbit','#b9caff',.19],
  ['orbit','job','#628bff',.27],
  ['orbit','code','#62dac5',.15],
  ['orbit','creative','#e7ca68',.14],
  ['orbit','civic','#dc698a',.12],
  ['visitor','orbit','#80aaff',.36]
 ];
 edges.forEach(([a,b,col,opacity],i)=>{
  const curve=curve3(anchors[a].position,anchors[b].position,i);
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(185)),
   new THREE.LineBasicMaterial({color:col,transparent:true,opacity,depthWrite:false}));
  scene.add(line);
  const n=a==='visitor'?170:115;
  for(let j=1;j<n;j++){
   const p=curve.getPoint(j/n);
   dots.push({x:p.x,y:p.y,z:p.z,a:j%16===0?.64:j%5===0?.27:.10,
    s:j%16===0?2.5:1.1,c:col});
  }
  const spark=core(scene,curve.getPoint(.1),0xffffff,a==='visitor'?.07:.042);
  const shine=halo(scene,curve.getPoint(.1),col,a==='visitor'?1.15:.77,a==='visitor'?.35:.18,texture);
  signals.push({curve,spark,shine,speed:a==='visitor'?.08:.038,phase:hash(i*17+9)});
 });
 const trails=makePoints(dots,.82);scene.add(trails);
 const ringGroups=[],rotateGroup=[];
 for(const id of ['corporate','orbit']){
  const p=anchors[id].position;
  for(let i=0;i<3;i++){
   const r=(id==='corporate'?.72:.87)*(1+i*.41);
   const x=ring(scene,p,r,id==='corporate'?'#d1defd':'#b296ff',i===0?.29:.13,i===1?.82:.22);
   rotateGroup.push({obj:x,original:x.rotation.z,idx:i});
  }
 }
 const wire=new THREE.LineSegments(
  new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(.84,0)),
  new THREE.LineBasicMaterial({color:'#bf9eff',transparent:true,opacity:.29,depthWrite:false}));
 wire.position.copy(anchors.orbit.position);scene.add(wire);
 const all=[far,bokeh,dust,trails];
 let glowing=.5,depthEnabled=true,motionEnabled=true;
 function configure({dpr=1,lum=1,blur=true,twinkle=true,density=.65}={}){
  depthEnabled=blur;motionEnabled=twinkle;
  for(const p of all){
   const u=p.material.uniforms;
   u.uDpr.value=dpr;u.uLum.value=lum;
   u.uDefocus.value=blur?1:0;u.uTwinkle.value=twinkle?1:0;
   u.uDensity.value=clamp(density,.15,1);
  }
 }
 function setGlow(v){
  glowing=clamp(v,0,1);
  for(const [id,s] of Object.entries(anchors)){
   const base=id==='visitor'?.54:id==='corporate'?.53:id==='orbit'?.43:.32;
   s.light.material.opacity=base*(.38+glowing*1.06);
  }
  for(const x of signals)x.shine.material.opacity=.18*(.35+glowing);
 }
 function update(time){
  for(const p of all)p.material.uniforms.uTime.value=time;
  if(!motionEnabled)return;
  for(const s of signals){
   const point=s.curve.getPoint(fract(s.phase+time*s.speed*.1));
   s.spark.position.copy(point);s.shine.position.copy(point);
  }
  for(const x of rotateGroup)x.obj.rotation.z=x.original+Math.sin(time*.15+x.idx)*.08;
  wire.rotation.y=time*.05;wire.rotation.z=time*.028;
 }
 function dispose(){
  scene.traverse(o=>{
   o.geometry?.dispose();
   if(o.material){
    const arr=Array.isArray(o.material)?o.material:[o.material];
    arr.forEach(m=>m.dispose());
   }
  });
  texture.dispose();
 }
 configure({dpr});
 return {scene,anchors,products,pickables,signals,update,dispose,configure,setGlow,
  counts:{background:field.bright.length,defocused:field.soft.length,dust:dustCount,portfolio:products.length}};
}