/* JL Universe V11.9 — the single guiding spark.
   A persistent real Three.js object, not a cursor overlay or an invented
   constellation. It leads the same continuous camera rail through the story. */
export function createStorySpark(THREE,scene,{mobile=false,reducedMotion=false}={}){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=128;
 const c=canvas.getContext('2d');
 if(!c)return null;
 const haloPaint=c.createRadialGradient(64,64,0,64,64,62);
 haloPaint.addColorStop(0,'rgba(255,255,255,1)');
 haloPaint.addColorStop(.065,'rgba(255,255,255,.98)');
 haloPaint.addColorStop(.15,'rgba(236,239,255,.76)');
 haloPaint.addColorStop(.32,'rgba(169,185,255,.29)');
 haloPaint.addColorStop(.68,'rgba(104,113,228,.045)');
 haloPaint.addColorStop(1,'rgba(104,113,228,0)');
 c.fillStyle=haloPaint;c.fillRect(0,0,128,128);
 const texture=new THREE.CanvasTexture(canvas);
 if(THREE.SRGBColorSpace)texture.colorSpace=THREE.SRGBColorSpace;
 const central=new THREE.SpriteMaterial({
  map:texture,transparent:true,opacity:0,depthWrite:false,depthTest:false,
  blending:THREE.AdditiveBlending,toneMapped:false,color:0xffffff
 });
 const aura=new THREE.SpriteMaterial({
  map:texture,transparent:true,opacity:0,depthWrite:false,depthTest:false,
  blending:THREE.AdditiveBlending,toneMapped:false,color:0xa4b5ff
 });
 const head=new THREE.Sprite(central),glow=new THREE.Sprite(aura);
 head.scale.set(mobile?1.1:1.35,mobile?1.1:1.35,1);
 glow.scale.set(mobile?2.65:3.35,mobile?2.65:3.35,1);
 head.renderOrder=70;glow.renderOrder=69;
 scene.add(glow);scene.add(head);
 const length=mobile?14:27;
 const positions=new Float32Array(length*3);
 const ages=new Float32Array(length);
 for(let i=0;i<length;i++)ages[i]=i/(length-1);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
 geometry.setAttribute('aAge',new THREE.BufferAttribute(ages,1));
 const material=new THREE.ShaderMaterial({
  uniforms:{uColor:{value:new THREE.Color('#d6e2ff')},uFade:{value:0},uPixelRatio:{value:1}},
  vertexShader:[
   'precision highp float;',
   'attribute float aAge;',
   'uniform float uPixelRatio;',
   'varying float vAge;',
   'void main(){',
   'vAge=aAge;',
   'vec4 view=modelViewMatrix*vec4(position,1.);',
   'gl_Position=projectionMatrix*view;',
   'float attenuation=clamp(32./max(1.,-view.z),.55,1.9);',
   'gl_PointSize=max(1.,mix(3.9,1.1,aAge)*attenuation*uPixelRatio);',
   '}'
  ].join('\n'),
  fragmentShader:[
   'precision highp float;',
   'uniform vec3 uColor;uniform float uFade;',
   'varying float vAge;',
   'void main(){',
   'float radius=length(gl_PointCoord-.5)*2.;',
   'float core=1.-smoothstep(.20,.92,radius);',
   'float opacity=pow(1.-vAge,2.0)*core*uFade*.46;',
   'if(opacity<.001)discard;',
   'gl_FragColor=vec4(uColor,opacity);',
   '}'
  ].join('\n'),
  transparent:true,depthWrite:false,depthTest:false,
  blending:THREE.AdditiveBlending,toneMapped:false
 });
 const dust=new THREE.Points(geometry,material);
 dust.frustumCulled=false;dust.renderOrder=68;scene.add(dust);
 const current=new THREE.Vector3(),wanted=new THREE.Vector3();
 let active=false,fade=0,historyReady=false,lastSample=0,lastTime=0,phase=0;
 const palette={
  corporate:'#eff6ff',brand:'#ecf2ff',orbit:'#b9a6ff',
  job:'#91bdff',code:'#83e9d3',creative:'#ffe08c',
  civic:'#ff9aa8',visitor:'#d7c0ff',home:'#e8e9ff'
 };
 function updateColor(region){
  const color=palette[region]||palette.home;
  central.color.set(color);aura.color.set(color);material.uniforms.uColor.value.set(color);
 }
 function reset(position){
  current.copy(position);wanted.copy(position);
  for(let i=0;i<length;i++){
   positions[i*3]=position.x;positions[i*3+1]=position.y;positions[i*3+2]=position.z;
  }
  geometry.attributes.position.needsUpdate=true;
  historyReady=true;
 }
 function show(position,region='home'){
  if(!position)return;
  updateColor(region);reset(position);
  active=true;fade=0;lastTime=0;lastSample=0;phase=0;
 }
 function hide(){active=false}
 function update(position,seconds,pixelRatio=1,region='home'){
  if(position){wanted.copy(position);if(!historyReady)reset(position)}
  const delta=lastTime?Math.min(.06,Math.max(0,seconds-lastTime)):.016;
  lastTime=seconds;
  const goal=active?1:0;
  fade+=(goal-fade)*(1-Math.exp(-delta*(active?4.6:3.0)));
  if(fade<.002&&!active){
   head.visible=false;glow.visible=false;dust.visible=false;return;
  }
  head.visible=true;glow.visible=true;dust.visible=true;
  if(!reducedMotion&&active)current.lerp(wanted,1-Math.exp(-delta*13));
  else current.copy(wanted);
  phase+=delta;
  head.position.copy(current);glow.position.copy(current);
  const breathe=1+.045*Math.sin(phase*2.1);
  head.scale.set((mobile?1.1:1.35)*breathe,(mobile?1.1:1.35)*breathe,1);
  central.opacity=.91*fade;
  aura.opacity=.26*fade;
  material.uniforms.uFade.value=fade;
  material.uniforms.uPixelRatio.value=pixelRatio;
  if(!historyReady)reset(current);
  if(seconds-lastSample>(mobile?.045:.030)||!lastSample){
   for(let i=length-1;i>0;i--){
    positions[i*3]=positions[(i-1)*3];
    positions[i*3+1]=positions[(i-1)*3+1];
    positions[i*3+2]=positions[(i-1)*3+2];
   }
   positions[0]=current.x;positions[1]=current.y;positions[2]=current.z;
   geometry.attributes.position.needsUpdate=true;lastSample=seconds;
  }
  updateColor(region);
 }
 function dispose(){
  scene.remove(head);scene.remove(glow);scene.remove(dust);
  central.dispose();aura.dispose();texture.dispose();
  geometry.dispose();material.dispose();
 }
 return {show,hide,update,dispose,getPosition:()=>current.clone(),getState:()=>({active,fade,visible:head.visible})};
}
