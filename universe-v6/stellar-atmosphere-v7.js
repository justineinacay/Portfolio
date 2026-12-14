/* JL Universe V7 — optical star atmosphere.
   Authored, deterministic star atlas: no stock sky texture, no external packages.
   Semantic nebulae follow the real portfolio anchors; far stars have separate parallax.
*/
(()=>{
'use strict';
const deep=document.getElementById('spaceBackdrop');
const near=document.getElementById('clusterAtmosphere');
if(!deep||!near)return;
const deepCtx=deep.getContext('2d',{alpha:true}),nearCtx=near.getContext('2d',{alpha:true});
if(!deepCtx||!nearCtx)return;
const TAU=Math.PI*2;
const hash=n=>{const s=Math.sin(n*127.1+78.233)*43758.5453123;return s-Math.floor(s)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const colors={corporate:[218,230,255],orbit:[155,125,255],job:[78,139,255],
 code:[47,206,171],creative:[251,202,104],civic:[238,98,139],visitor:[125,173,255]};
const rgba=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';
let w=1,h=1,dpr=1,compact=false,originCenters={};
let farCanvas=null,nearCanvas=null,farStars=[],nearStars=[],shimmers=[],glowSprites={};
let textureReady=false,intensity=1,frameCost=0;
function layer(){
 const c=document.createElement('canvas');
 c.width=Math.max(1,Math.round(w*dpr));c.height=Math.max(1,Math.round(h*dpr));
 const context=c.getContext('2d',{alpha:true});
 context.setTransform(dpr,0,0,dpr,0,0);
 return {canvas:c,ctx:context};
}
function makeGlow(color,scale=1){
 const n=128,off=document.createElement('canvas');off.width=n;off.height=n;
 const c=off.getContext('2d');const g=c.createRadialGradient(64,64,0,64,64,63);
 g.addColorStop(0,rgba(color,.48));
 g.addColorStop(.045,rgba(color,.24));
 g.addColorStop(.12,rgba(color,.08));
 g.addColorStop(.34,rgba(color,.019));
 g.addColorStop(1,rgba(color,0));
 c.fillStyle=g;c.fillRect(0,0,n,n);return off;
}
function star(ctx,x,y,size,color,alpha,glow=false){
 if(alpha<=.004)return;
 if(glow){
  const token=color.join('_');
  const img=glowSprites[token]||(glowSprites[token]=makeGlow(color));
  const diameter=Math.max(22,size*22);
  ctx.globalAlpha=Math.min(1,alpha*.70);
  ctx.drawImage(img,x-diameter/2,y-diameter/2,diameter,diameter);
 }
 // Small, sharply edged optical core; no large blurry sprites.
 ctx.fillStyle=rgba(color,alpha);
 if(size<.72)ctx.fillRect(Math.round(x)+.1,Math.round(y)+.1,Math.max(.46,size),Math.max(.46,size));
 else{ctx.beginPath();ctx.arc(x,y,size*.53,0,TAU);ctx.fill()}
 if(glow&&size>1.4){
  ctx.fillStyle='rgba(255,255,255,'+clamp(alpha*.84,0,.97)+')';
  ctx.beginPath();ctx.arc(x,y,Math.max(.39,size*.25),0,TAU);ctx.fill();
 }
 ctx.globalAlpha=1;
}
function createField(centers){
 const far=layer(),nearLayer=layer();
 farCanvas=far.canvas;nearCanvas=nearLayer.canvas;
 farStars=[];nearStars=[];shimmers=[];
 const deepCount=compact?540:1420;
 const midCount=compact?130:350;
 // Distance field: 85% barely visible, a few distinct cold/hot stellar temperatures.
 for(let i=0;i<deepCount;i++){
  const depth=hash(i*11+21),hue=hash(i*17+34);
  const color=hue<.68?[193,211,247]:hue<.88?[225,232,255]:[255,214,170];
  const x=(hash(i*47+1)*1.10-.05)*w,y=(hash(i*59+9)*1.10-.05)*h;
  const alpha=.035+Math.pow(hash(i*7+92),5)*.34;
  const radius=.26+depth*.63;
  farStars.push({x,y,alpha,radius,color,depth:depth*.15+.05});
  star(far.ctx,x,y,radius,color,alpha,false);
 }
 // Middle-distance stars are brighter, still a physically sparse field.
 for(let i=0;i<midCount;i++){
  const x=hash(37001+i*37)*w,y=hash(72001+i*13)*h;
  const alpha=.12+Math.pow(hash(i*19+503),3)*.46;
  const radius=.56+hash(i*43+72)*.7;
  const color=i%8===0?[245,228,211]:[207,226,255];
  star(far.ctx,x,y,radius,color,alpha,i%31===0);
 }
 // Structured stellar concentrations: every region corresponds to a portfolio chapter.
 const settings=[
  ['corporate',compact?110:280,compact?22:77],
  ['orbit',compact?105:210,compact?25:66],
  ['job',compact?80:165,compact?19:76],
  ['code',compact?80:165,compact?19:76],
  ['creative',compact?75:150,compact?19:76],
  ['civic',compact?70:150,compact?19:71],
  ['visitor',compact?65:118,compact?22:70]
 ];
 let serial=0;
 for(const [id,count,rad] of settings){
  const c=centers[id];if(!c)continue;
  const col=colors[id],temperature=[220,230,255];
  // Very restrained local interstellar light. No opaque nebulous blobs.
  let halo=nearLayer.ctx.createRadialGradient(c.x,c.y,0,c.x,c.y,rad*2.5);
  halo.addColorStop(0,rgba(col,id==='orbit'?.031:.017));
  halo.addColorStop(.22,rgba(col,.013));
  halo.addColorStop(.61,rgba(col,.004));
  halo.addColorStop(1,rgba(col,0));
  nearLayer.ctx.fillStyle=halo;
  nearLayer.ctx.fillRect(c.x-rad*2.5,c.y-rad*2.5,rad*5,rad*5);
  for(let i=0;i<count;i++){
   const k=++serial,phase=hash(k*13+44)*TAU,arm=i%4;
   // Multiple arcs, not uniform circular clouds.
   const dist=rad*(.18+Math.pow(hash(k*7+6),.75)*1.28);
   const angle=phase*.66+(arm*Math.PI/2.0)+dist/rad*.45;
   const flatten=id==='corporate'?.66:id==='orbit'?.83:.70;
   const x=c.x+Math.cos(angle)*dist+Math.cos(angle*2)*rad*.07;
   const y=c.y+Math.sin(angle)*dist*flatten+Math.sin(angle*3)*rad*.045;
   const bucket=hash(k*23+7);
   const alpha=bucket>.977?.88:bucket>.91?.57:bucket>.72?.28:.065+hash(k*11)*.09;
   const radius=bucket>.977?1.55:bucket>.91?1.09:bucket>.72?.78:.43;
   const actual=i%13===0?col:temperature;
   const record={x,y,alpha,radius,color:actual,id,depth:.27+hash(k*37)*.5,seed:k};
   nearStars.push(record);
   star(nearLayer.ctx,x,y,radius,actual,alpha,bucket>.96);
   if(bucket>.965)shimmers.push(record);
  }
  // Filamentary knots, a very small number of brighter, deliberate reference stars.
  const knotCount=id==='corporate'?5:3;
  for(let q=0;q<knotCount;q++){
   const k=q+serial+703,angle=(q/knotCount)*TAU+.55;
   const radius=rad*(.55+hash(k*3)*.8);
   const x=c.x+Math.cos(angle)*radius,y=c.y+Math.sin(angle)*radius*.73;
   const rec={x,y,radius:1.9+hash(k)*.9,color:q===0?col:[229,236,255],alpha:.88,seed:k,depth:.9};
   shimmers.push(rec);
   star(nearLayer.ctx,x,y,rec.radius,rec.color,rec.alpha,true);
  }
 }
 textureReady=true;
}
function setSize(args={}){
 const bounds=deep.getBoundingClientRect();
 const nextW=Math.max(1,Math.round(bounds.width)),nextH=Math.max(1,Math.round(bounds.height));
 const small=nextW<851;
 const nextDpr=Math.min(window.devicePixelRatio||1,small?1.45:1.85);
 if(nextW===w&&nextH===h&&small===compact&&Math.abs(nextDpr-dpr)<.03&&textureReady)return;
 w=nextW;h=nextH;compact=small;dpr=nextDpr;
 deep.width=Math.round(w*dpr);deep.height=Math.round(h*dpr);
 near.width=Math.round(w*dpr);near.height=Math.round(h*dpr);
 deepCtx.setTransform(dpr,0,0,dpr,0,0);
 nearCtx.setTransform(dpr,0,0,dpr,0,0);
 const raw=args.centers||originCenters;
 const centers={};
 for(const [id,p] of Object.entries(raw)){
  centers[id]={x:p.x,y:p.y};
 }
 originCenters=centers;
 glowSprites={};
 createField(centers);
 render(0,{x:0,y:0,z:1},true);
}
function resize(args={}){
 const rect=deep.getBoundingClientRect();
 w=Math.max(1,Math.round(rect.width));h=Math.max(1,Math.round(rect.height));
 compact=!!args.mobile;
 dpr=Math.min(window.devicePixelRatio||1,compact?1.45:1.85);
 const input=args.centers||{};
 const centers={};
 const designW=args.designW||w,designH=args.designH||h;
 for(const [id,p] of Object.entries(input)){
  centers[id]={x:p.x/designW*w,y:p.y/designH*h};
 }
 originCenters=centers;
 deep.width=Math.round(w*dpr);deep.height=Math.round(h*dpr);
 near.width=Math.round(w*dpr);near.height=Math.round(h*dpr);
 deepCtx.setTransform(dpr,0,0,dpr,0,0);
 nearCtx.setTransform(dpr,0,0,dpr,0,0);
 glowSprites={};createField(centers);
 render(0,{x:0,y:0,z:1},true);
}
function lightSpike(ctx,x,y,color,alpha,scale){
 const r=7*scale,mid=2.5*scale;
 ctx.strokeStyle=rgba(color,alpha*.28);ctx.lineWidth=.45;
 ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);
 ctx.moveTo(x,y-r*1.35);ctx.lineTo(x,y+r*1.35);ctx.stroke();
 ctx.strokeStyle=rgba([240,247,255],alpha*.64);ctx.lineWidth=.5;
 ctx.beginPath();ctx.moveTo(x-mid,y);ctx.lineTo(x+mid,y);
 ctx.moveTo(x,y-mid);ctx.lineTo(x,y+mid);ctx.stroke();
}
function render(time,camera={x:0,y:0,z:1},staticView=false){
 if(!textureReady)return;
 const t=time*.001;
 deepCtx.clearRect(0,0,w,h);nearCtx.clearRect(0,0,w,h);
 // Depth separation: distant celestial stars move less than semantic stars on camera pan.
 deepCtx.globalAlpha=intensity;
 const offsetX=clamp(camera.x*.052,-26,26);
 const offsetY=clamp(camera.y*.045,-20,20);
 deepCtx.drawImage(farCanvas,offsetX,offsetY,w,h);
 nearCtx.globalAlpha=intensity;
 nearCtx.drawImage(nearCanvas,0,0,w,h);
 // A few diffraction glints are animated. Thousands of ordinary stars never shimmer in sync.
 if(!staticView){
  nearCtx.globalCompositeOperation='screen';
  for(let i=0;i<shimmers.length;i++){
   const s=shimmers[i],period=2.6+hash(s.seed*2)*5.7;
   const pulse=Math.pow(Math.max(0,Math.sin(t*TAU/period+s.seed*.3)),9);
   if(pulse<.06)continue;
   const a=pulse*.47*intensity;
   const size=s.radius*(1+.5*pulse);
   nearCtx.fillStyle=rgba(s.color,a);
   nearCtx.beginPath();nearCtx.arc(s.x,s.y,size*1.3,0,TAU);nearCtx.fill();
   if(s.radius>1.7)lightSpike(nearCtx,s.x,s.y,s.color,a,size);
  }
  nearCtx.globalCompositeOperation='source-over';
 }
 deepCtx.globalAlpha=1;nearCtx.globalAlpha=1;
}
window.JL_STELLAR_ATMOSPHERE={resize,render,setIntensity:n=>{intensity=clamp(n,0,1)},stats:()=>({far:farStars.length,near:nearStars.length,rareLuminous:shimmers.length,deviceDpr:dpr,compact})};
})();
