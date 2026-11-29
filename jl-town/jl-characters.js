/* One character atlas system for portraits, walking, residents and the arrival. */
(()=>{
const sheets={"boy-walk": {"src": "assets/characters/jl-universe/boy-walk-v60.png", "width": 1448, "height": 1086, "frames": [[122, 19, 177, 329], [460, 19, 175, 329], [787, 19, 194, 329], [1133, 19, 194, 329], [122, 378, 177, 331], [460, 378, 175, 331], [787, 378, 194, 327], [1133, 378, 194, 327], [119, 739, 180, 328], [461, 739, 174, 328], [787, 739, 194, 327], [1133, 739, 194, 327]], "anchors": [210.5, 547.5, 884.0, 1230.0]}, "girl-walk": {"src": "assets/characters/jl-universe/girl-walk-v60.png", "width": 1448, "height": 1086, "frames": [[127, 20, 172, 324], [463, 23, 170, 322], [778, 22, 220, 322], [1111, 22, 222, 323], [127, 383, 172, 322], [464, 385, 169, 320], [778, 385, 220, 320], [1112, 385, 222, 320], [125, 743, 175, 322], [461, 746, 173, 319], [778, 745, 220, 320], [1111, 746, 222, 320]], "anchors": [213.0, 548.0, 888.0, 1222.0]}, "npc-front": {"src": "assets/characters/jl-universe/npc-front-v57.png", "width": 1774, "height": 887, "frames": [[266, 64, 411, 787], [1057, 64, 474, 787]]}, "portraits": {"src": "assets/characters/jl-universe/portraits-v56.png", "width": 2172, "height": 724, "frames": [[14, 71, 506, 602], [574, 79, 492, 595], [1105, 82, 492, 592], [1636, 79, 522, 595]]}};
for (const name of ['boy-walk','girl-walk']) {
  const sheet=sheets[name];
  sheet.gaitHeight=Math.max(...sheet.frames.map(frame=>frame[3]));
}
const gait = new WeakMap();
const records=new WeakMap(),ro=new ResizeObserver(entries=>{for(const entry of entries){const r=records.get(entry.target);if(r){r.size={width:entry.contentRect.width,height:entry.contentRect.height};fit(r)}}});
function fit(r){const [x,y,w,h]=r.frame,box=r.size;if(!box?.width||!box?.height)return;const height=Math.min(box.height,box.width*h/w)*(r.referenceHeight?h/r.referenceHeight:1),width=height*w/h;r.window.style.setProperty('width',width+'px','important');r.window.style.setProperty('height',height+'px','important');const offset=r.anchor===undefined?0:(x+w/2-r.anchor)*height/h*(r.mirrored?-1:1);r.window.style.setProperty('left','calc(50% + '+offset+'px)','important')}
function mount(el,sheet,index,key,mirrored=false){if(!el)return;const spec=sheets[sheet],frame=spec.frames[index];if(!frame)return;let r=records.get(el);if(r?.key===key)return;if(!r){el.classList.add('jl-character');el.innerHTML='<span class="jl-sprite-window" aria-hidden="true"><img alt=""></span>';const box=el.firstElementChild;r={el,window:box,img:box.firstElementChild};records.set(el,r);ro.observe(el)}r.key=key;r.frame=frame;r.referenceHeight=spec.gaitHeight;r.mirrored=mirrored;r.window.style.scale=mirrored?'-1 1':'';r.anchor=spec.anchors?.[index%4];el.dataset.jlFrame=key;const [x,y,w,h]=frame;if(r.src!==spec.src){r.img.src=spec.src;r.src=spec.src;}for(const [name,value]of Object.entries({width:spec.width/w*100+'%',height:spec.height/h*100+'%',left:-x/w*100+'%',top:-y/h*100+'%'}))r.img.style.setProperty(name,value,'important');fit(r)}
const cols={front:0,back:1,left:2,right:3};
function render(el, avatar='boy', direction='back', phase=0) {
  if(worldSprites.has(el)){paintWalk(el,avatar,direction,phase);return}
  const name = avatar === 'girl' ? 'girl' : 'boy';
  const dir = Object.hasOwn(cols,direction) ? direction : 'front';
  const row = Math.max(0,Math.min(2,phase));
  // A mirrored rear step alternates the lead foot while keeping the symmetric gear aligned.
  const mirrorRearStep = dir === 'back' && row === 2;
  const frame = (mirrorRearStep ? 1 : row) * 4 + cols[dir];
  mount(el,name+'-walk',frame,name+'/'+dir+'/'+row,mirrorRearStep);
  el.dataset.character = name;
  el.dataset.direction = dir;
  el.dataset.phase = String(row);
}
// Cache each animation crop once, so changing foot poses never resizes DOM boxes.
const walkAtlases=new Map();
const worldSprites=new WeakMap();
const spriteCanvasSize=112;
const worldSpriteResize=new ResizeObserver(entries=>{
  for(const entry of entries){const sprite=worldSprites.get(entry.target);if(sprite)sprite.height=entry.contentRect.height}
});

function walkAtlas(avatar) {
  if(walkAtlases.has(avatar))return walkAtlases.get(avatar);
  const spec=sheets[avatar+'-walk'];
  const img=new Image();
  const atlas={img,spec,frames:new Map()};
  img.src=spec.src;
  walkAtlases.set(avatar,atlas);
  return atlas;
}

function cachedWalkFrame(atlas, index, mirrored) {
  const key=index+(mirrored?'m':'');
  if(atlas.frames.has(key))return atlas.frames.get(key);
  const {spec,img}=atlas;
  const [x,y,w,h]=spec.frames[index], scale=spriteCanvasSize/spec.gaitHeight;
  const frame=document.createElement('canvas');
  frame.width=frame.height=spriteCanvasSize;
  const ctx=frame.getContext('2d',{willReadFrequently:true});
  ctx.imageSmoothingEnabled=false;
  if(mirrored){ctx.translate(spriteCanvasSize,0);ctx.scale(-1,1)}
  const anchor=spec.anchors?.[index%4]??(x+w/2);
  ctx.drawImage(img,x,y,w,h,Math.round(spriteCanvasSize/2+(x-anchor)*scale),spriteCanvasSize-Math.round(h*scale),Math.round(w*scale),Math.round(h*scale));
  // File previews may block reads from the canvas. The regular crop still renders.
  if(location.protocol!=='file:'||img.src.startsWith('data:')){
    const pixels=ctx.getImageData(0,0,spriteCanvasSize,spriteCanvasSize);
    for(let i=3;i<pixels.data.length;i+=4)pixels.data[i]=pixels.data[i]>=230?255:0;
    ctx.putImageData(pixels,0,0);
  }
  atlas.frames.set(key,frame);
  return frame;
}

for(const avatar of ['boy','girl']){
  const atlas=walkAtlas(avatar);
  const warm=()=>atlas.spec.frames.forEach((_,index)=>cachedWalkFrame(atlas,index===9?5:index,index===9));
  if(atlas.img.complete&&atlas.img.naturalWidth)warm();
  else atlas.img.addEventListener('load',warm,{once:true});
}

function paintWalk(el, avatar, direction, phase, seated=false) {
  const name=avatar==='girl'?'girl':'boy';
  const atlas=walkAtlas(name);
  if(!atlas.img.complete||!atlas.img.naturalWidth){if(!worldSprites.has(el))render(el,name,direction,phase);return}
  const key=name+'/'+direction+'/'+(seated?'seated':phase);
  let sprite=worldSprites.get(el);
  if(sprite?.key===key)return;
  if(!sprite){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=spriteCanvasSize;
    canvas.className='jl-world-sprite';
    canvas.setAttribute('aria-hidden','true');
    el.append(canvas);
    el.classList.add('jl-character','has-world-sprite');
    sprite={ctx:canvas.getContext('2d')};
    worldSprites.set(el,sprite);
    worldSpriteResize.observe(el);
  }
  const mirrored=direction==='back'&&phase===2;
  const index=(mirrored?1:phase)*4+cols[direction];
  const frame=cachedWalkFrame(atlas,index,mirrored);
  sprite.ctx.clearRect(0,0,spriteCanvasSize,spriteCanvasSize);
  if(seated){
    const hip=Math.round(spriteCanvasSize*.76);
    const legHeight=spriteCanvasSize-hip;
    const bentHeight=Math.round(legHeight*.59);
    const drop=legHeight-bentHeight;
    sprite.ctx.imageSmoothingEnabled=false;
    sprite.ctx.drawImage(frame,0,0,spriteCanvasSize,hip,0,drop,spriteCanvasSize,hip);
    sprite.ctx.drawImage(frame,0,hip,spriteCanvasSize,legHeight,0,drop+hip,spriteCanvasSize,bentHeight);
  }else sprite.ctx.drawImage(frame,0,0);
  sprite.key=key;
  el.dataset.jlFrame=key;
  el.dataset.character=name;
  el.dataset.direction=direction;
  el.dataset.phase=String(phase);
}

// Step in proportion to distance travelled so slow approaches do not slide in place.
function walk(el, avatar, direction, distance) {
  if(el.classList.contains('is-resting')&&!(distance>.0001)){
    gait.delete(el);
    paintWalk(el,avatar,'front',0,true);
    return;
  }
  if (!(distance > .0001)) {
    gait.delete(el);
    paintWalk(el,avatar,direction,0);
    return;
  }
  let cycle=gait.get(el);
  if (!cycle || cycle.avatar!==avatar || cycle.direction!==direction) {
    cycle={avatar,direction,distance:0};
    gait.set(el,cycle);
  }
  cycle.distance+=distance;
  const stride=(records.get(el)?.size?.height || worldSprites.get(el)?.height || 88)*.26;
  const phase=[1,0,2,0][Math.floor(cycle.distance/stride)%4];
  paintWalk(el,avatar,direction,phase);
}

function portrait(id,extra=''){if(!['professor','boy','girl','scout'].includes(id))id='boy';return '<span class="jl-portrait '+extra+'" data-jl-portrait="'+id+'" role="img" aria-label="'+({professor:'Justine',boy:'Blue explorer',girl:'Yellow explorer',scout:'Scout guide'}[id]||id)+'"></span>'}
function npc(id){return '<span class="jl-npc-art" data-jl-npc="'+id+'" aria-hidden="true"></span>'}
function init(root){const nodes=[];if(root.matches?.('[data-jl-portrait],[data-jl-npc]'))nodes.push(root);root.querySelectorAll?.('[data-jl-portrait],[data-jl-npc]').forEach(e=>nodes.push(e));for(const el of nodes){if(el.dataset.jlPortrait){const index={professor:0,boy:1,girl:2,scout:3}[el.dataset.jlPortrait];if(index!==undefined)mount(el,'portraits',index,'portrait/'+el.dataset.jlPortrait)}else mount(el,'npc-front',el.dataset.jlNpc==='scout'?1:0,'npc/'+el.dataset.jlNpc)}}
const old=document.querySelector('#hubAvatar');if(old?.tagName==='IMG'){const host=document.createElement('span');for(const a of old.attributes)if(!['src','alt'].includes(a.name))host.setAttribute(a.name,a.value);host.setAttribute('role','img');host.setAttribute('aria-label','Your explorer');old.replaceWith(host);render(host,localStorage.getItem('jlAvatar')||'boy','back',0)}
new MutationObserver(changes=>{for(const change of changes)for(const node of change.addedNodes)if(node.nodeType===1)init(node)}).observe(document.body,{childList:true,subtree:true});init(document);
window.JLCharacters={render,walk,portrait,npc,mount,sheets,sources:[...new Set(Object.values(sheets).map(s=>s.src))],inspect:el=>records.get(el)?.key};
})();
