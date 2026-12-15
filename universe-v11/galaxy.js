/* JL Universe V9 · one genuinely three-dimensional, art-directed stellar environment. */
import * as THREE from 'three';

const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=n=>{const k=Math.sin(n*127.13+91.7)*43758.54531;return k-Math.floor(k)};
const hex={corporate:'#e5edff',orbit:'#8B51F5',job:'#2474ED',code:'#10AD89',creative:'#FFC400',civic:'#CE1126',visitor:'#76A6FF'};
const identity={corporate:'corp',orbit:'orb',job:'job',code:'code',creative:'cre',civic:'civ',visitor:'vis'};
const anchorsDesktop={
 corporate:[.388,.258,1.1],orbit:[.642,.260,2.4],job:[.793,.407,.7],
 code:[.796,.579,-.3],creative:[.667,.746,1.0],civic:[.439,.784,-1.2],
 visitor:[.175,.723,3.4]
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
  'float dof=smoothstep(.035,.84,focusError*uAperture)*aBokeh;',
  'float atten=clamp(40.0/depth,.20,2.5);',
  'float bright=smoothstep(.32,.82,aLum);',
  'gl_PointSize=clamp(aSize*atten*uPixelRatio*(1.0+dof*3.8+bright*.22),.58*uPixelRatio,16.0*uPixelRatio);',
  'gl_Position=projectionMatrix*eye;',
  'float slowPulse=sin(uTime*(.34+aSeed*.87)+aSeed*32.);',
  'float microGlint=sin(uTime*(1.35+aSeed*3.1)+aSeed*57.);',
  'float rareFlare=pow(max(0.,sin(uTime*(.13+aSeed*.25)+aSeed*91.)),24.)*step(.974,aSeed);',
  'float flicker=mix(1.0,clamp(.80+.16*slowPulse+.085*microGlint+.22*rareFlare,.57,1.25),uTwinkle);',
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
  'vec2 uv=(gl_PointCoord-.5)*2.;',
  'float r=length(uv);',
  'float core=1.0-smoothstep(.16,.46,r);',
  'float halo=.22*exp(-r*r*8.)*(1.-smoothstep(.64,1.,r));',
  'float optical=exp(-r*r*4.3)*(1.-smoothstep(.76,1.,r));',
  'float rare=step(.50,vAlpha)*step(.83,vSeed)*(1.-vDefocus);',
  'float rays=(exp(-abs(uv.x)*25.)+exp(-abs(uv.y)*25.))*pow(max(0.,1.-r),1.65)*rare*.23;',
  'float a=mix(core+halo+rays,optical*.30,vDefocus)*vAlpha;',
  'if(a<.002)discard;',
  'vec3 tint=mix(vColor,vec3(1.0),core*.48*(1.-vDefocus));',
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
// Subpixel filaments: crisp center line and two faint displaced lines
// create a lightly feathered edge without blurring anchor stars.
function featheredLine(scene,coords,color,opacity=.2){
 const geometry=new THREE.BufferGeometry().setFromPoints(coords);
 const make=(o,dx,dy,dz)=>{
  const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({
   color,transparent:true,opacity:o,depthWrite:false,depthTest:true
  }));
  line.position.set(dx,dy,dz);scene.add(line);return line;
 };
 const core=make(opacity*.60,0,0,0);
 make(opacity*.16,-.050,.034,-.08);
 make(opacity*.12,.061,-.029,.11);
 return core;
}
function strand(scene,curve,color,opacity=.2,count=120,points=[]){
 const solid=featheredLine(scene,curve.getPoints(170),color,opacity);
 for(let i=1;i<count;i++){
  const p=curve.getPoint(i/count);
  const peak=i%19===0;
  points.push({x:p.x,y:p.y,z:p.z,color,
   lum:peak?.84:i%5===0?.34:.10,size:peak?2.5:1.25,bokeh:peak?0:.42});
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

/* A real 1,000,000-vertex distant starfield, generated directly in typed arrays.
   No million-object JS list and only one GPU draw call. The shader is deliberately
   lightweight: it is cheaper than the elaborate foreground star material. */
/* V11.3: one million faint, naturally scattered stars in a real 3D
   spherical volume. No planar canvas-width / rectangular FOV coordinates.
   Packed GPU attributes: one draw call, no individual star meshes. */
function createDeepStarfield(count,aspect,cameraZ,fov){
 const positions=new Float32Array(count*3);
 const colors=new Uint8Array(count*3);
 const luminosity=new Uint8Array(count);
 const seeds=new Uint8Array(count);
 const unit=1/4294967296;
 const radiusMin3=185*185*185,radiusSpan3=555*555*555-radiusMin3;
 for(let i=0;i<count;i++){
  let h=(Math.imul(i+1,747796405)+2891336453)>>>0;
  const next=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)*unit};
  // Uniform direction over the ENTIRE sky, rather than a squared FOV plane.
  const axial=2*next()-1;
  const angle=next()*Math.PI*2;
  const around=Math.sqrt(Math.max(0,1-axial*axial));
  // Volume-uniform radius gives genuine parallax as the camera moves.
  const distance=Math.cbrt(radiusMin3+next()*radiusSpan3);
  const j=i*3;
  positions[j]=Math.cos(angle)*around*distance;
  positions[j+1]=Math.sin(angle)*around*distance;
  positions[j+2]=axial*distance;
  // Desaturated star-temperature variations; no competing constellation glows.
  const colorKind=next();
  if(colorKind>.975){colors[j]=235;colors[j+1]=206;colors[j+2]=182}
  else if(colorKind>.84){colors[j]=168;colors[j+1]=189;colors[j+2]=228}
  else{colors[j]=190;colors[j+1]=204;colors[j+2]=232}
  const q=next();
  // 0.004–0.016 typical opacity; only the rarest approach ~0.08.
  luminosity[i]=q>.9997?22:q>.988?9:q>.85?5:2+Math.floor(q*2);
  seeds[i]=Math.floor(next()*255);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
 geometry.setAttribute('aColor',new THREE.Uint8BufferAttribute(colors,3,true));
 geometry.setAttribute('aLum',new THREE.Uint8BufferAttribute(luminosity,1,true));
 geometry.setAttribute('aSeed',new THREE.Uint8BufferAttribute(seeds,1,true));
 const material=new THREE.ShaderMaterial({
  vertexShader:[
   'precision highp float;',
   'attribute vec3 aColor;attribute float aLum;attribute float aSeed;',
   'uniform float uTime;uniform float uDensity;uniform float uPixelRatio;uniform float uGlow;uniform float uMotion;',
   'varying vec3 vColor;varying float vAlpha;',
   'void main(){',
   'vec4 eye=modelViewMatrix*vec4(position,1.);',
   'gl_Position=projectionMatrix*eye;',
   'float depth=max(1.,-eye.z);',
   'gl_PointSize=clamp((.64+.24*aSeed)*uPixelRatio*clamp(165./depth,.58,1.),.55*uPixelRatio,1.04*uPixelRatio);',
   'float pulse=mix(1.,.95+.05*sin(uTime*(.27+.72*aSeed)+aSeed*25.),uMotion);',
   'vAlpha=aLum*uGlow*pulse*step(aSeed,uDensity);',
   'vColor=aColor;',
   '}'
  ].join('\n'),
  fragmentShader:[
   'precision highp float;',
   'varying vec3 vColor;varying float vAlpha;',
   'void main(){',
   'float r=length(gl_PointCoord-.5)*2.;',
   'float opacity=vAlpha*(1.-smoothstep(.22,1.,r));',
   'if(opacity<.001)discard;',
   'gl_FragColor=vec4(vColor,opacity);',
   '}'
  ].join('\n'),
  transparent:true,depthWrite:false,depthTest:true,
  blending:THREE.AdditiveBlending,toneMapped:false,
  uniforms:{uTime:{value:0},uDensity:{value:1},uPixelRatio:{value:1},
   uGlow:{value:1},uMotion:{value:1}}
 });
 const points=new THREE.Points(geometry,material);
 points.frustumCulled=false;
 points.renderOrder=-3;
 return {points,material,count,distribution:'spherical-volume'};
}

/* Occasional moving shooting stars. Each meteor is one lightweight animated
   trail + an optical halo, so it does not simulate physics or add heavy meshes. */
function createShootingStars(scene,aspect,mobile,cameraZ,fov,glowTexture){
 const segments=15;
 const paths=[];
 for(let k=0;k<(mobile?2:3);k++){
  const positions=new Float32Array(segments*2*3);
  const rgb=new Float32Array(segments*2*3);
  for(let i=0;i<segments;i++){
   const intensity=Math.pow(1-i/segments,1.55);
   const shade=[.78*intensity,.87*intensity,1.*intensity];
   for(let v=0;v<2;v++){
    const o=(i*2+v)*3;
    rgb[o]=shade[0];rgb[o+1]=shade[1];rgb[o+2]=shade[2];
   }
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
  geom.setAttribute('color',new THREE.BufferAttribute(rgb,3));
  const mat=new THREE.LineBasicMaterial({transparent:true,opacity:0,vertexColors:true,
   depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending});
  const trail=new THREE.LineSegments(geom,mat);trail.frustumCulled=false;trail.renderOrder=3;
  scene.add(trail);
  const halo=addHalo(scene,new THREE.Vector3(0,0,-18-k*7),'#d8e9ff',mobile?.52:.80,0,glowTexture);
  halo.renderOrder=4;trail.visible=false;halo.visible=false;
  paths.push({
   trail,halo,positions,geom,mat,
   period:8.5+k*3.85,offset:2.3+k*3.15,duration:1.00+k*.13,
   startU:.19+rnd(k*31+7)*.48,startV:.11+rnd(k*23+9)*.26,
   travelU:.16+rnd(k*19+1)*.08,travelV:.19+rnd(k*17+3)*.11,
   z:-15-k*9
  });
 }
 function hide(){for(const p of paths){p.trail.visible=false;p.halo.visible=false}}
 function update(time){
  for(const p of paths){
   const phase=(time+p.offset)%p.period;
   const active=phase<p.duration;
   p.trail.visible=active;p.halo.visible=active;
   if(!active)continue;
   const t=phase/p.duration;
   const rise=Math.min(1,t*8),fall=Math.min(1,(1-t)*5);
   const fade=Math.max(0,Math.min(rise,fall));
   const head=positionFromFraction([
    p.startU+p.travelU*t,p.startV+p.travelV*t,p.z
   ],cameraZ,fov,aspect);
   p.halo.position.copy(head);p.halo.material.opacity=fade*.54;
   p.mat.opacity=fade*.73;
   const screenScale=2*Math.tan(THREE.MathUtils.degToRad(fov*.5))*(cameraZ-p.z);
   for(let i=0;i<segments;i++){
    const tail0=i/segments,tail1=(i+1)/segments;
    const j=i*6;
    p.positions[j]=head.x-(p.travelU*tail0*screenScale*aspect*.28);
    p.positions[j+1]=head.y+(p.travelV*tail0*screenScale*.28);
    p.positions[j+2]=p.z;
    p.positions[j+3]=head.x-(p.travelU*tail1*screenScale*aspect*.28);
    p.positions[j+4]=head.y+(p.travelV*tail1*screenScale*.28);
    p.positions[j+5]=p.z;
   }
   p.geom.attributes.position.needsUpdate=true;
  }
 }
 return {update,hide,count:paths.length};
}

/* Scattered ambient starlight also uses a spherical shell, avoiding the
   secondary faint rectangle left by the original camera-plane projection. */
function generateBackground(n,aspect,cameraZ,fov){
 const points=[];
 for(let i=0;i<n;i++){
  const axial=rnd(i*29+7)*2-1,angle=rnd(i*11+17)*Math.PI*2;
  const radial=Math.sqrt(Math.max(0,1-axial*axial));
  const radius=55+Math.cbrt(rnd(i*41+8)) * 180;
  const x=Math.cos(angle)*radial*radius;
  const y=Math.sin(angle)*radial*radius;
  const z=axial*radius;
  const q=rnd(i*7+17);
  // Dim supporting stars; prominent named stars retain the visual priority.
  const luminous=q>.9991?.85:q>.982?.25:q>.91?.085:.006+rnd(i*23+4)*.020;
  const size=q>.9991?3.6:q>.982?1.85:.80+rnd(i*31+2)*.34;
  const color=i%29===0?'#f1d8c9':i%13===0?'#9fb5dd':'#b7c8e5';
  points.push({x,y,z,lum:luminous,size,color,bokeh:q>.997?.38:0});
 }
 return points;
}

function makeNebulaWisps(aspect,mobile,cameraZ,fov){
 const result=[];
 const veins=[
  {u:.13,v:.60,z:-86,span:mobile?4:13,tilt:.23,a:'#5d8cce',b:'#9b68d2',count:mobile?135:540},
  {u:.50,v:.13,z:-102,span:mobile?3.7:12,tilt:-.30,a:'#7486d9',b:'#6ac0ce',count:mobile?115:470},
  {u:.86,v:.81,z:-96,span:mobile?4:12,tilt:.45,a:'#ae7eae',b:'#688fc7',count:mobile?120:450},
  {u:.74,v:.12,z:-74,span:mobile?3.1:10,tilt:.18,a:'#6f8cdd',b:'#ad74ce',count:mobile?80:370},
  {u:.28,v:.86,z:-72,span:mobile?3.5:14,tilt:-.34,a:'#9c60e6',b:'#537bdc',count:mobile?115:520},
   {u:.31,v:.35,z:-105,span:mobile?5:20,tilt:.42,a:'#503bdc',b:'#9c6cf9',count:mobile?165:740},
   {u:.73,v:.62,z:-113,span:mobile?5:21,tilt:-.52,a:'#3259c8',b:'#7654dd',count:mobile?160:690},
   {u:.57,v:.88,z:-130,span:mobile?4:18,tilt:.22,a:'#526bde',b:'#9b62e8',count:mobile?115:560}
 ];
 const ca=new THREE.Color(),cb=new THREE.Color(),mix=new THREE.Color();
 for(const vein of veins){
  const center=positionFromFraction([vein.u,vein.v,vein.z],cameraZ,fov,aspect);
  ca.set(vein.a);cb.set(vein.b);
  for(let i=0;i<vein.count;i++){
   const t=rnd(i*29+5)*2-1;
   const bend=Math.sin(t*3.5+vein.tilt)*vein.span*.15;
   const spread=(rnd(i*17+6)-.5)*vein.span*.29;
   const along=t*vein.span;
   const x=center.x+along*.80+bend*.16-spread*vein.tilt;
   const y=center.y+along*vein.tilt*.5+bend+spread;
   const z=vein.z+(rnd(i*43+3)-.5)*11;
   mix.copy(ca).lerp(cb,rnd(i*11+8));
   const q=rnd(i*7+9);
   result.push({x,y,z,color:'#'+mix.getHexString(),
     lum:q>.994?.16:.013+rnd(i*13+11)*.039,
     size:q>.98?3.4:1.3+rnd(i*47+3)*2.9,bokeh:q>.55?.42:0});
  }
 }
 return result;
}
function generateForeground(n,aspect,cameraZ,fov){
 const points=[],tan=Math.tan(THREE.MathUtils.degToRad(fov*.5));
 for(let i=0;i<n;i++){
  const z=i%4===0?16+rnd(i*7+3)*11:-3-rnd(i*19+9)*36;
  const depth=cameraZ-z,halfH=tan*depth,halfW=halfH*aspect;
  const s=rnd(i*11+47),color=i%9===0?'#ffe0b5':i%5===0?'#e9e5ff':'#b6caff';
  points.push({x:(rnd(i*23+17)*2-1)*halfW,y:(rnd(i*31+21)*2-1)*halfH,z,
   color,lum:i%13===0?.57:i%4===0?.29:.10+s*.10,
   size:1.65+Math.pow(s,1.8)*4.15,bokeh:.72+s*.28});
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
  const primary=id==='corporate'||id==='job'||id==='code'||id==='creative'||id==='civic';
  const lum=k>.997?(primary?.88:.73):k>.961?(primary?.38:.29):k>.75?(primary?.11:.075):.012+rnd(i*5+81)*.021;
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
  featheredLine(scene,[parent.position,point],hex[id],.14);
  stellarPoints.push({x:point.x,y:point.y,z:point.z,lum:.64,size:1.7,color:hex[id],bokeh:0});
  results.push({fact:f,position:point,hit,core});
 }
 return results;
}
function addProjectStars(scene,groups,data,glowTexture,hotspots,mobile,stellarPoints){
 const results=[],counts={};
 // Nexus, Atmosphere SDK and Constellation cluster in the same Orbit neighborhood.
 const orbitCluster={
  'project-nexus':[-3.15,-1.25,.8],
  'project-atmosphere-sdk':[-1.35,-3.25,1.35],
  'project-constellation':[1.85,-2.15,-.65]
 };
 for(const project of (data.projects||[])){
  const group=project.group,parent=groups[group];
  if(!parent)continue;
  const i=counts[group]||0;counts[group]=i+1;
  const angle=i*2.399963+group.length*.35;
  const spread=mobile?1.10:2.9;
  const step=mobile?.23:.56;
  const radius=spread+Math.sqrt(i+.45)*step;
  const reserved=group==='orbit'?orbitCluster[project.id]:null;
  const p=parent.position.clone().add(reserved
   ?new THREE.Vector3(...reserved).multiplyScalar(mobile?.67:1)
   :new THREE.Vector3(
     Math.cos(angle)*radius,
     Math.sin(angle)*radius*.70,
     Math.cos(i*1.95+group.length)*(.63+(mobile?.19:.44)*Math.sqrt(i+.5))
   ));
  const featured=!!project.featured;
  const core=addCore(scene,p,featured?'#ffffff':hex[group],featured?.071:.037);
  const halo=featured?addHalo(scene,p,hex[group],mobile?.66:.96,.24,glowTexture):null;
  const hit=hiddenHit(scene,p,{kind:'project',group,id:project.id,project},mobile?.30:.30);
  hotspots.push(hit);
  featheredLine(scene,[parent.position,p],hex[group],featured?.16:.065);
  stellarPoints.push({x:p.x,y:p.y,z:p.z,color:hex[group],lum:featured?.91:.46,size:featured?2.1:1.15,bokeh:0});
  results.push({project,position:p,hit,core,halo});
 }
 return results;
}

function addBrandStars(scene,groups,data,glowTexture,hotspots,mobile,stellarPoints){
 const results=[],parent=groups.corporate;if(!parent)return results;
 for(const [i,brand] of (data.brands||[]).entries()){
  const theta=2.399963*i+1.25;
  const radius=(mobile?.88:2.0)+Math.sqrt(i+1)*(mobile?.32:.68);
  const p=parent.position.clone().add(new THREE.Vector3(
   Math.cos(theta)*radius,Math.sin(theta)*radius*(mobile?.70:.68),
   Math.sin(i*1.7)*(.60+(mobile?.15:.31)*Math.sqrt(i+1))
  ));
  const core=addCore(scene,p,brand.featured?'#ffffff':'#cad7fb',brand.featured?.063:.038);
  const halo=brand.featured?addHalo(scene,p,'#c2d5ff',mobile?.43:.77,.19,glowTexture):null;
  const hit=hiddenHit(scene,p,{kind:'brand',group:'corporate',id:brand.id,brand},mobile?.30:.35);
  hotspots.push(hit);featheredLine(scene,[parent.position,p],'#b8c9ee',brand.featured?.11:.052);
  stellarPoints.push({x:p.x,y:p.y,z:p.z,color:'#cbdcff',lum:brand.featured?.88:.46,
    size:brand.featured?1.8:1.25,bokeh:0});
  results.push({brand,position:p,hit,core,halo});
 }
 return results;
}

/* The exact 8,000 portrait point IDs become persistent world stars.
   One morphable THREE.Points object survives the portrait-to-galaxy handoff.
   Source portrait mask is the V6 studio-photo point cloud (not a bitmap). */
function makeStellarContinuum(scene,{aspect,mobile,cameraZ,fov}){
 const source=window.JL_PORTRAIT_POINTS;
 if(!source||source.length!==24000)return null;
 const n=mobile?4000:8000,step=mobile?2:1;
 const start=new Float32Array(n*3),target=new Float32Array(n*3);
 const colors=new Uint8Array(n*3),power=new Uint8Array(n),seed=new Uint8Array(n);
 const viewportW=Math.max(1,window.innerWidth),viewportH=Math.max(1,window.innerHeight);
 const faceScale=Math.min((mobile?.86:.61)*viewportW/360,(mobile?.55:.70)*viewportH/405,2.35);
 const faceCenterX=viewportW*.5,faceCenterY=viewportH*(mobile?.415:.46);
 const startZ=9,halfH=Math.tan(THREE.MathUtils.degToRad(fov*.5))*(cameraZ-startZ);
 const halfW=halfH*aspect;
 const colorMap=[[233,240,255],[172,191,230],[227,207,255],[210,225,244],[236,210,183]];
 const positions=constellationLocations({aspect,mobile,cameraZ,fov});
 for(let i=0;i<n;i++){
  const k=i*step,off=i*3,px=source[k*3],py=source[k*3+1];
  const light=source[k*3+2]/255;
  const screenX=faceCenterX+(px-180)*faceScale;
  const screenY=faceCenterY+(py-203)*faceScale;
  start[off]=((screenX/viewportW)*2-1)*halfW;
  start[off+1]=(1-screenY/viewportH*2)*halfH;
  start[off+2]=startZ;
  // The portrait doesn't turn into a new packed blob: most of its own
  // stars drift into deep celestial space, while smaller groups join Orbit
  // and the four divisions as faint supporting points.
  const category=rnd(i*31+4);
  if(category<.22){
   const a=i*2.399963+rnd(i*47+9)*.4;
   const radius=7+Math.sqrt(rnd(i*13+1))*24;
   const center=positionFromFraction([.515,.535,-25],cameraZ,fov,aspect);
   target[off]=center.x+Math.cos(a)*radius;
   target[off+1]=center.y+Math.sin(a)*radius*.58;
   target[off+2]=center.z+(rnd(i*7+7)-.5)*22;
  }else if(category<.43){
   const groupIds=['corporate','orbit','job','code','creative','civic','visitor'];
   const point=positions[groupIds[i%groupIds.length]];
   const a=i*2.399963,r=8+Math.sqrt(rnd(i*17+5))*21;
   target[off]=point.x+Math.cos(a)*r;
   target[off+1]=point.y+Math.sin(a)*r*.74;
   target[off+2]=point.z+(rnd(i*11+21)-.5)*19;
  }else{
   const theta=rnd(i*19+1)*Math.PI*2,z=rnd(i*23+5)*2-1;
   const rad=90+Math.cbrt(rnd(i*53+7))*240;
   const xy=Math.sqrt(Math.max(0,1-z*z))*rad;
   target[off]=Math.cos(theta)*xy;
   target[off+1]=Math.sin(theta)*xy;
   target[off+2]=z*rad;
  }
  // The portrait's very first point becomes the guide spark's origin.
  // Both are the same indexed, real 3D destination: no visual reset.
  if(i===0){target[off]=0;target[off+1]=0;target[off+2]=0}
  const tone=colorMap[i%19===0?4:i%13===0?2:i%4===0?3:i%3===0?1:0];
  colors[off]=tone[0];colors[off+1]=tone[1];colors[off+2]=tone[2];
  power[i]=Math.floor((.23+.77*Math.pow(light,.65))*255);
  seed[i]=Math.floor(rnd(i*17+9)*255);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(target,3));
 geometry.setAttribute('aPortrait',new THREE.BufferAttribute(start,3));
 geometry.setAttribute('aColor',new THREE.Uint8BufferAttribute(colors,3,true));
 geometry.setAttribute('aPower',new THREE.Uint8BufferAttribute(power,1,true));
 geometry.setAttribute('aSeed',new THREE.Uint8BufferAttribute(seed,1,true));
 const material=new THREE.ShaderMaterial({
  vertexShader:[
   'precision highp float;',
   'attribute vec3 aPortrait;attribute vec3 aColor;attribute float aPower;attribute float aSeed;',
   'uniform float uTravel;uniform float uTime;uniform float uPixelRatio;uniform float uHandoff;',
   'varying vec3 vColor;varying float vAlpha;',
   'void main(){',
   'float t=clamp(uTravel,0.,1.);',
   't=t*t*(3.-2.*t);',
   'vec3 p=mix(aPortrait,position,t);',
   'float wave=sin(uTime*.53+aSeed*29.)*(1.-t)*.08;',
   'p.x+=wave;p.y+=wave*.5;',
   'vec4 eye=modelViewMatrix*vec4(p,1.);',
   'gl_Position=projectionMatrix*eye;',
   'float depth=max(1.,-eye.z);',
   'float atten=clamp(38./depth,.4,1.9);',
   'gl_PointSize=clamp(mix(2.3,1.15,t)*atten*uPixelRatio,.58*uPixelRatio,4.8*uPixelRatio);',
   'vAlpha=aPower*mix(.84,.14,t)*uHandoff*(.94+.06*sin(uTime*.42+aSeed*35.));',
   'vColor=aColor;',
   '}'
  ].join('\n'),
  fragmentShader:[
   'precision highp float;',
   'varying vec3 vColor;varying float vAlpha;',
   'void main(){',
   'float rr=length(gl_PointCoord-.5)*2.;',
   'float core=1.-smoothstep(.26,.94,rr);',
   'float a=vAlpha*core;',
   'if(a<.002)discard;',
   'gl_FragColor=vec4(vColor,a);',
   '}'
  ].join('\n'),
  transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,toneMapped:false,
  uniforms:{uTravel:{value:1},uHandoff:{value:1},uTime:{value:0},uPixelRatio:{value:1}}
 });
 const mesh=new THREE.Points(geometry,material);
 mesh.frustumCulled=false;mesh.renderOrder=2;
 scene.add(mesh);
 const v=new THREE.Vector3();
 return {
  count:n,mesh,target,start,
  guideOrigin:()=>new THREE.Vector3(target[0],target[1],target[2]),
  setProgress:value=>{material.uniforms.uTravel.value=clamp(value,0,1)},
  progress:()=>material.uniforms.uTravel.value,
  setHandoff:value=>{material.uniforms.uHandoff.value=clamp(value,0,1)},
  handoff:()=>material.uniforms.uHandoff.value,
  update:(time,pixelRatio)=>{
   material.uniforms.uTime.value=time;
   material.uniforms.uPixelRatio.value=pixelRatio;
  },
  // Same indexed destination positions let the portrait's Canvas2D stars
  // travel toward exactly the stars rendered in Three.js (no separate replacements).
  projectedTargets:(camera,w,h)=>{
   const out=new Float32Array(n*2);
   for(let i=0;i<n;i++){
    const j=i*3,k=i*2;
    v.set(target[j],target[j+1],target[j+2]).project(camera);
    if(v.z>1||v.z< -1){
     const theta=rnd(i*19+1)*Math.PI*2;
     out[k]=w*.5+Math.cos(theta)*w*1.3;
     out[k+1]=h*.5+Math.sin(theta)*h*1.3;
    }else{
     out[k]=(v.x*.5+.5)*w;
     out[k+1]=(-v.y*.5+.5)*h;
    }
   }
   return out;
  }
 };
}

export function makeGalaxy({aspect,mobile=false,data,cameraZ=42,fov=45,pixelRatio=1}){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#010207');
 const continuum=makeStellarContinuum(scene,{aspect,mobile,cameraZ,fov});
 scene.fog=new THREE.FogExp2('#010207',.0032);
 const positions=constellationLocations({aspect,mobile,cameraZ,fov});
 const sharedGlow=glowSpriteTexture(),groups={},hotspots=[],rotatables=[];
 for(const group of data.groups){
  const id=group.id,p=positions[id];if(!p)continue;
  const primary=id==='corporate'||['job','code','creative','civic'].includes(id);
  const core=addCore(scene,p,'#ffffff',
    id==='visitor'?.12:id==='corporate'?.145:primary?.113:id==='orbit'?.108:.074);
  const halo=addHalo(scene,p,hex[id],
    id==='visitor'?4.4:id==='corporate'?4.3:primary?3.35:id==='orbit'?3.45:2.2,
    id==='visitor'?.65:id==='corporate'?.69:primary?.48:id==='orbit'?.57:.30,sharedGlow);
  const atmosphere=addHalo(scene,p,hex[id],primary?7.2:id==='orbit'?6.1:4.9,
    primary?.105:.075,sharedGlow);
  const hit=hiddenHit(scene,p,{kind:'group',group:id,id},mobile?.45:.58);
  groups[id]={position:p,core,halo,atmosphere,hit};hotspots.push(hit);
 }
 const ambientPoints=generateBackground(mobile?3300:12500,aspect,cameraZ,fov);
 const millionStarfield=createDeepStarfield(mobile?60000:1000000,aspect,cameraZ,fov);
 scene.add(millionStarfield.points);
 const meteors=createShootingStars(scene,aspect,mobile,cameraZ,fov,sharedGlow);
 const foregroundPoints=generateForeground(mobile?63:154,aspect,cameraZ,fov);
 const nebulaPoints=makeNebulaWisps(aspect,mobile,cameraZ,fov);
 // World-space gas clouds remain behind all named stars and move with camera parallax.
 const nebulaHalos=[
  [.15,.45,-99,'#5147cf',mobile?18:57,.14],
  [.34,.27,-110,'#7042d7',mobile?16:49,.12],
  [.70,.64,-106,'#385fcf',mobile?19:59,.14],
  [.83,.28,-126,'#5e3cc5',mobile?15:46,.10],
  [.49,.82,-124,'#6a55d7',mobile?18:54,.09]
 ].map(([u,v,z,color,size,opacity])=>{
  const cloud=addHalo(scene,positionFromFraction([u,v,z],cameraZ,fov,aspect),color,size,opacity,sharedGlow);
  cloud.material.depthTest=true;cloud.renderOrder=-2;
  return {cloud,opacity};
 });
 const softGalaxies=[];
 const w=2*Math.tan(THREE.MathUtils.degToRad(fov/2))*cameraZ*aspect;
 const h=w/aspect;
 const galSpec=[
  {x:.096,y:.20,z:-51,size:mobile?1.45:4.15,count:mobile?480:1750,from:'#ffe0b6',to:'#829bff'},
  {x:.41,y:.77,z:-32,size:mobile?1.75:5.2,count:mobile?530:1950,from:'#cbaeff',to:'#6096ff'},
  {x:.92,y:.87,z:-68,size:mobile?1.5:6.1,count:mobile?450:1820,from:'#ffe0b2',to:'#96b1ff'}
 ];
 for(const g of galSpec){
  const center=positionFromFraction([g.x,g.y,g.z],cameraZ,fov,aspect);
  softGalaxies.push(...galaxyCloud([center.x,center.y,g.z],g.size,g.from,g.to,g.count,1.4));
 }
 const dustPoints=[];
 for(const [id,obj] of Object.entries(groups)){
  const amount=mobile?(id==='visitor'?130:id==='corporate'?340:285):
   (id==='corporate'?1750:id==='orbit'?1250:id==='visitor'?360:965);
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
   featheredLine(scene,[pts[a],pts[b]],hex[id],.24);
  }
  pts.forEach((point,i)=>{
   addCore(scene,point,i%3===0?'#ffffff':hex[id],i%3===0?.058:.035);
   if(i%3===0)addHalo(scene,point,hex[id],.86,.17,sharedGlow);
  });
 }
 const products=addFactNodes(scene,groups,data,sharedGlow,hotspots,mobile,shapePoints);
 const projectStars=addProjectStars(scene,groups,data,sharedGlow,hotspots,mobile,shapePoints);
 const brandStars=addBrandStars(scene,groups,data,sharedGlow,hotspots,mobile,shapePoints);
 // The supporting infrastructure forms its own identifiable micro-constellation
 // beside Orbit: Nexus and Atmosphere share one fine, slightly feathered link.
 const nexus=projectStars.find(p=>p.project.id==='project-nexus');
 const atmosphere=projectStars.find(p=>p.project.id==='project-atmosphere-sdk');
 if(nexus&&atmosphere){
  const mid=nexus.position.clone().lerp(atmosphere.position,.5);
  mid.z+=.35;
  strand(scene,new THREE.CatmullRomCurve3(
   [nexus.position.clone(),mid,atmosphere.position.clone()],false,'centripetal'
  ),'#bfa9ff',.20,mobile?22:41,shapePoints);
  createRing(scene,atmosphere.position,.36,'#bb9bff',.24,.20);
 }
 const shader=stellarMaterial();
 // A real, slowly rotating THREE.Points spiral — not a baked screenshot.
 // Positioned behind interactive stars so raycast targets remain usable.
 const coreCenter=positionFromFraction([mobile?.53:.515,mobile?.54:.535,-25],cameraZ,fov,aspect);
 const centralGroup=new THREE.Group();centralGroup.position.copy(coreCenter);
 const centralSpiral=galaxyCloud([0,0,0],mobile?7.3:17.2,'#ffe1ca','#8c84d8',mobile?1700:7650,1.57);
 for(const star of centralSpiral)star.lum*=.61;
 const spiralPoints=makePoints(centralSpiral,shader);
 if(spiralPoints)centralGroup.add(spiralPoints);
 scene.add(centralGroup);
 const centralHalo=addHalo(scene,coreCenter,'#c8a5ff',mobile?6.5:16.2,.15,sharedGlow);
 const centralWarmHalo=addHalo(scene,coreCenter,'#ffdfb5',mobile?2.0:5.4,.18,sharedGlow);
 // Shared textures provide another two depth planes without extra geometry.
 const outerCoreHalo=addHalo(scene,coreCenter.clone().add(new THREE.Vector3(0,0,-3.5)),'#7e77e7',mobile?10:25,.065,sharedGlow);
 const innerCoreHalo=addHalo(scene,coreCenter.clone().add(new THREE.Vector3(0,0,1.6)),'#f6d6bd',mobile?1.25:3.0,.11,sharedGlow);
 const points=[
  makePoints(ambientPoints,shader),
  makePoints(foregroundPoints,shader),
  makePoints(nebulaPoints,shader),
  makePoints(softGalaxies,shader),
  makePoints(dustPoints,shader),
  makePoints(shapePoints,shader)
 ].filter(Boolean);
 points.forEach((mesh,index)=>{mesh.renderOrder=index===1?1:0;scene.add(mesh)});
 let glow=.6,density=.73,aperture=.8,twinkle=true,focusDist=cameraZ,shootingStars=true,quality=1;
 function configure({glow:g=glow,density:d=density,blur=true,motion=true,meteors:meteorEnabled=shootingStars,pixelRatio:pr=pixelRatio,focusDistance:fd=focusDist,quality:q=quality}={}){
  glow=clamp(g,0,1);density=clamp(d,.15,1);aperture=blur?.8:0;twinkle=motion;
  focusDist=fd;
  const nextQuality=clamp(q,.20,1);
  if(nextQuality!==quality){
   quality=nextQuality;
   millionStarfield.points.geometry.setDrawRange(0,Math.floor(millionStarfield.count*quality));
  }
  shader.uniforms.uPixelRatio.value=pr;
  for(const {cloud,opacity} of nebulaHalos)cloud.material.opacity=opacity*(.55+glow*.70)*(quality<.4?.62:1);
  shader.uniforms.uLuminosity.value=.70+glow*.69;
  shader.uniforms.uAperture.value=aperture;
  shader.uniforms.uDensity.value=density;
  shader.uniforms.uFocusDistance.value=focusDist;
  shader.uniforms.uTwinkle.value=twinkle?1:0;
  shootingStars=!!meteorEnabled;
  millionStarfield.material.uniforms.uDensity.value=density;
  millionStarfield.material.uniforms.uPixelRatio.value=pr;
  pixelRatio=pr;
  continuum?.update(shader.uniforms.uTime.value,pr);
  millionStarfield.material.uniforms.uGlow.value=.24+glow*.27;
  millionStarfield.material.uniforms.uMotion.value=twinkle?1:0;
  for(const [id,o] of Object.entries(groups)){
   const primary=['corporate','job','code','creative','civic'].includes(id);
   const baseline=id==='visitor'?.65:id==='corporate'?.69:primary?.48:id==='orbit'?.57:.30;
   o.halo.material.opacity=baseline*(.31+glow*.96);
   o.atmosphere.material.opacity=(primary?.10:.067)*(.38+glow*.64);
  }
 }
 function update(time){
  continuum?.update(time,pixelRatio);
  shader.uniforms.uTime.value=time;
  millionStarfield.material.uniforms.uTime.value=time;
  if(shootingStars&&twinkle)meteors.update(time);else meteors.hide();
  if(twinkle)centralGroup.rotation.z=time*.0036;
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
 return {scene,groups,hotspots,products,projectStars,brandStars,continuum,update,dispose,configure,
  setCoreVisible:visible=>{for(const item of [centralGroup,centralHalo,centralWarmHalo,outerCoreHalo,innerCoreHalo])item.visible=!!visible},
  setDistantStarsVisible:visible=>{millionStarfield.points.visible=!!visible},
  getRenderedDeepStars:()=>millionStarfield.points.visible?Math.floor(millionStarfield.count*quality):0,
   counts:{nebulaClouds:nebulaHalos.length,portraitContinuum:continuum?.count||0,millionStarfield:millionStarfield.count,shootingStars:meteors.count,central:centralSpiral.length,deep:ambientPoints.length,near:foregroundPoints.length,nebula:nebulaPoints.length,galaxies:softGalaxies.length,
   constellations:dustPoints.length,trails:shapePoints.length,facts:products.length,projects:projectStars.length,brands:brandStars.length}};
}
