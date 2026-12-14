/* JL Universe V6 — original interactive astronomical atlas inspired by the approved visual.
   Pure Canvas + precise SVG: zero runtime dependencies and no exposed AI keys. */
(() => {
  'use strict';
  const data=window.JL_V6_DATA;
  if(!data||!Array.isArray(data.groups))return;
  const $=id=>document.getElementById(id);
  const root=$('shell');
  const NS='http://www.w3.org/2000/svg';
  const scene=$('spaceSvg'),mapWindow=$('mapWindow'),world=$('world');
  const svgParts={network:$('networkLines'),dots:$('routeParticles'),satellites:$('satellites'),orbits:$('orbitGeometry'),lights:$('travelLights')};
  const anchors=$('anchorLayer'),canvas=$('spaceBackdrop'),context=canvas.getContext('2d',{alpha:true});
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const deviceMobile=matchMedia('(max-width: 850px)');
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  const rand=i=>{const x=Math.sin(i*99.713+5.19)*43758.545;return x-Math.floor(x)};
  const groupById=Object.fromEntries(data.groups.map(g=>[g.id,g]));
  const rootColor={silver:'#e5edff',visitor:'#76a6ff',orbit:'#9e7dff'};
  let W=1663,H=945,viewportWidth=1440,viewportHeight=900,dpr=1,mobile=false,frame=0,prevTime=0,playing=true;
  let selected=null,visited=new Set(),nodes={},pathInfo=[],orbitShapes=[],stars=[],backgroundDots=[],pointerDown=null;
  let target={x:0,y:0,z:1},camera={x:0,y:0,z:1},ticker=0,firstMapPaint=true;
  let chatOpen=false,lastFocus=null,detailFocus=null,audio=null,cinema=null;
  const activeColor=id=>groupById[id]?.color||'#a4bbff';

  function svg(tag,attrs={},parent=null){
    const el=document.createElementNS(NS,tag);
    for(const [name,value] of Object.entries(attrs)){
      if(name==='textContent')el.textContent=String(value);
      else el.setAttribute(name,String(value));
    }
    if(parent)parent.appendChild(el);
    return el;
  }
  function coord(id){return nodes[id]}
  function bezier(a,b,c1,c2){
    return 'M '+a.x.toFixed(2)+' '+a.y.toFixed(2)+' C '+c1.x.toFixed(2)+' '+c1.y.toFixed(2)+' '+c2.x.toFixed(2)+' '+c2.y.toFixed(2)+' '+b.x.toFixed(2)+' '+b.y.toFixed(2);
  }
  function point(id,dx=0,dy=0){const p=coord(id);return{x:p.x+dx,y:p.y+dy}}
  function mixColor(color,alpha){return color}
  function layout(){
    const r=mapWindow.getBoundingClientRect();viewportWidth=Math.max(1,r.width);viewportHeight=Math.max(1,r.height);
    mobile=viewportWidth<=850;
    if(!mobile){
      W=1663;H=945;
      nodes={
        corporate:{x:446,y:230},orbit:{x:935,y:393},
        job:{x:1168,y:154},code:{x:1298,y:296},
        creative:{x:1291,y:465},civic:{x:1227,y:620},
        visitor:{x:229,y:765},'new-spark':{x:430,y:570}
      };
    }else if(viewportWidth<=500){
      W=390;H=844;
      nodes={
        corporate:{x:89,y:220},orbit:{x:191,y:364},
        job:{x:304,y:143},code:{x:305,y:279},
        creative:{x:306,y:466},civic:{x:293,y:595},
        visitor:{x:54,y:665},'new-spark':{x:95,y:518}
      };
    }else{
      W=768;H=1024;
      nodes={
        corporate:{x:189,y:225},orbit:{x:381,y:445},
        job:{x:580,y:195},code:{x:603,y:335},
        creative:{x:604,y:570},civic:{x:579,y:705},
        visitor:{x:105,y:770},'new-spark':{x:205,y:606}
      };
    }
    scene.setAttribute('viewBox','0 0 '+W+' '+H);
    for(const p of Object.values(svgParts))p.replaceChildren();
    pathInfo=[];
    renderTrails();
    renderSatelliteSystems();
    renderOrbit();
    renderLabels();
    applyCamera();
  }

  function addPath(from,to,color,controls={},opts={}){
    const A=coord(from),B=coord(to);
    const C1=controls.c1||{x:lerp(A.x,B.x,.31),y:A.y};
    const C2=controls.c2||{x:lerp(A.x,B.x,.74),y:B.y};
    const d=bezier(A,B,C1,C2);
    const p=svg('path',{d,class:'route-stroke'+(opts.secondary?' secondary':'')+(opts.bright?' bright':''),stroke:color,'stroke-dasharray':opts.dashed?'2.5 7':'none'},svgParts.network);
    const len=p.getTotalLength();
    const spacing=opts.bright?(mobile?17:25):(mobile?23:34);
    const n=Math.min(110,Math.floor(len/spacing));
    const dots=[];
    for(let i=1;i<n;i++){
      const pt=p.getPointAtLength(len*(i/n));
      const r=opts.bright?(i%5===0?1.65:1.04):.58+(i%8===0?.5:0);
      const circle=svg('circle',{cx:pt.x.toFixed(2),cy:pt.y.toFixed(2),r,fill:opts.bright?'#a1bdff':color,opacity:opts.bright?(i%4===0?.95:.72):(.19+(i%7)*.07),class:'route-dot'+(i%9===0?' is-luminous':'')},svgParts.dots);
      dots.push(circle);
    }
    const aura=svg('circle',{cx:A.x,cy:A.y,r:opts.bright?8:5,fill:color,opacity:opts.bright?.36:.22,class:'travel-aura'},svgParts.lights);
    const emitter=svg('circle',{cx:A.x,cy:A.y,r:opts.bright?2.1:1.35,fill:'#fff',class:'travel-light'},svgParts.lights);
    pathInfo.push({from,to,p,len,emitter,aura,bright:!!opts.bright,speed:opts.bright?.018:.007,phase:rand(pathInfo.length*9+7),color});
  }

  function controls(from,to,desktop,mobileCoords){
    const c=mobile?mobileCoords:desktop;
    return {c1:{x:c[0],y:c[1]},c2:{x:c[2],y:c[3]}};
  }
  function renderTrails(){
    addPath('corporate','orbit','#b7c5df',
      controls('corporate','orbit',[625,365,779,407],[lerp(coord('corporate').x,coord('orbit').x,.6),coord('corporate').y+40,coord('orbit').x-51,coord('orbit').y-18]),
      {secondary:true});
    addPath('orbit','job','#507dff',
      controls('orbit','job',[1040,212,1071,151],[coord('orbit').x+80,coord('orbit').y-120,coord('job').x-58,coord('job').y+65]));
    addPath('orbit','code','#24c5af',
      controls('orbit','code',[1052,337,1134,306],[coord('orbit').x+74,coord('orbit').y-8,coord('code').x-70,coord('code').y+11]));
    addPath('orbit','creative','#f0bd44',
      controls('orbit','creative',[1051,418,1136,441],[coord('orbit').x+73,coord('orbit').y+20,coord('creative').x-70,coord('creative').y-21]),
      {secondary:true});
    addPath('orbit','civic','#db5577',
      controls('orbit','civic',[1021,559,1110,637],[coord('orbit').x+54,coord('orbit').y+82,coord('civic').x-62,coord('civic').y-43]),
      {secondary:true});
    addPath('visitor','new-spark','#83abff',
      controls('visitor','new-spark',[280,678,366,588],[coord('visitor').x+13,coord('visitor').y-42,coord('new-spark').x-27,coord('new-spark').y+33]),
      {bright:true});
    addPath('new-spark','orbit','#739dff',
      controls('new-spark','orbit',[576,469,742,410],[coord('new-spark').x+60,coord('new-spark').y-39,coord('orbit').x-55,coord('orbit').y+16]),
      {bright:true});
  }

  function wire(from,to,color,alpha=.28){
    svg('path',{d:'M '+from.x.toFixed(1)+' '+from.y.toFixed(1)+' L '+to.x.toFixed(1)+' '+to.y.toFixed(1),
      stroke:color,opacity:alpha,class:'satellite-path'},svgParts.satellites);
  }
  function starAt(x,y,color,size=1.3,brightness=.8){
    svg('circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:size*4.8,fill:color,opacity:brightness*.12,filter:'url(#softGlow)'},svgParts.satellites);
    svg('circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:size*.95,fill:'#f1f5ff',opacity:brightness,class:'satellite-core'},svgParts.satellites);
    svg('circle',{cx:x.toFixed(1),cy:y.toFixed(1),r:size*2.2,fill:color,opacity:brightness*.16,filter:'url(#tightGlow)'},svgParts.satellites);
  }
  function constellation(id,count=8,radius=68){
    const c=coord(id),color=activeColor(id);
    const pts=[];
    const sc=mobile?(W===390?.37:.61):1;
    for(let i=0;i<count;i++){
      const angle=((i*2.4+id.length*.9)%6.283),distance=radius*(.45+rand(i*8+id.length)*.66)*sc;
      const x=c.x+Math.cos(angle)*distance,y=c.y+Math.sin(angle)*distance*.77;
      pts.push({x,y});
      if(i%3!==1)wire(c,{x,y},color,i%3===0?.36:.18);
      if(i>0&&i%3!==0)wire(pts[i-1],{x,y},color,.23);
      starAt(x,y,color,i%4===0?1.75:.98,i%5===0?.95:.66);
    }
    if(pts.length>=6){wire(pts[0],pts[4],color,.20);wire(pts[2],pts[5],color,.15)}
  }
  function renderSatelliteSystems(){
    const m=mobile?(W===390?.45:.7):1;
    const corp=coord('corporate');
    [[-88,-42],[-136,21],[-93,76],[74,-78],[102,48],[13,-111],[-2,88]].forEach(([x,y],i)=>{
      const p={x:corp.x+x*m,y:corp.y+y*m};
      wire(corp,p,'#e7ecff',i%2===0?.28:.16);
      starAt(p.x,p.y,'#dce7ff',i%3===0?1.7:1.05,.78)
    });
    constellation('job',10,83);
    constellation('code',9,79);
    constellation('creative',9,76);
    constellation('civic',8,73);
    // A few orbit satellites connect the four systems without creating cloudy clusters.
    const orb=coord('orbit');
    [[-46,-9],[42,-14],[-24,36],[30,40],[13,-53],[-56,26]].forEach(([dx,dy],i)=>{
      const p={x:orb.x+dx*m,y:orb.y+dy*m};
      wire(orb,p,'#aa8bfc',.19);
      starAt(p.x,p.y,'#ad95ff',i===0?1.2:.8,.58);
    });
  }
  function ellipse(cx,cy,rx,ry,color,kind,extra={}){
    return svg('ellipse',{cx,cy,rx,ry,stroke:color,class:kind,...extra},svgParts.orbits);
  }
  function renderOrbit(){
    orbitShapes=[];
    const corp=coord('corporate'),orb=coord('orbit');
    const f=mobile?(W===390?.55:.74):1;
    ellipse(corp.x,corp.y,65*f,65*f,'#b2c2e4','corporate-ring');
    ellipse(corp.x,corp.y,94*f,94*f,'#a4b9e1','corporate-ring orbit-outer');
    ellipse(corp.x,corp.y,42*f,42*f,'#d2dcf0','corporate-ring');
    ellipse(orb.x,orb.y,57*f,57*f,'#b195ff','orbit-ring');
    ellipse(orb.x,orb.y,86*f,86*f,'#8c71d4','orbit-ring orbit-outer');
    ellipse(orb.x,orb.y,41*f,41*f,'#bda7ff','orbit-ring');
    const outer=svg('g',{},svgParts.orbits),inner=svg('g',{},svgParts.orbits);
    const rr=mobile?(W===390?20:30):36;
    const a=[],b=[];
    for(let i=0;i<6;i++){
      const t=i*2*Math.PI/6-Math.PI/2;
      a.push({x:orb.x+Math.cos(t)*rr,y:orb.y+Math.sin(t)*rr});
      b.push({x:orb.x+Math.cos(t+.24)*rr*.74,y:orb.y+Math.sin(t+.24)*rr*.74});
    }
    const line=(p1,p2,container,opacity)=>{
      svg('path',{d:'M '+p1.x+' '+p1.y+' L '+p2.x+' '+p2.y,stroke:'#c0adff',class:'wire-line',opacity},container);
    };
    for(let i=0;i<6;i++){
      line(a[i],a[(i+1)%6],outer,.61);
      line(b[i],b[(i+1)%6],inner,.49);
      line(a[i],b[i],outer,.35);
      line(a[i],b[(i+2)%6],outer,.22);
    }
    orbitShapes.push({element:outer,angle:0,center:orb,speed:1},{element:inner,angle:0,center:orb,speed:-.64});
  }

  function anchorButton(id,groupId=null){
    const group=groupById[groupId||id]||groupById.visitor;
    const button=document.createElement('button');
    button.type='button';button.className='anchor';
    button.dataset.id=id;button.dataset.story=group.id;
    button.style.setProperty('--star-color',group.color);
    const core=document.createElement('span');core.className='star-core';core.setAttribute('aria-hidden','true');
    const halo=document.createElement('span');halo.className='star-halo';halo.setAttribute('aria-hidden','true');
    const pulse=document.createElement('span');pulse.className='anchor-label-pulse';pulse.setAttribute('aria-hidden','true');
    const copy=document.createElement('span');copy.className='anchor-copy';
    const title=document.createElement('span');title.className='anchor-title';
    const subt=document.createElement('span');subt.className='anchor-subtitle';
    const label=id==='new-spark'?'A New Spark':id==='visitor'?'You':group.title;
    const summary=id==='new-spark'?"Let's build what's next.":id==='visitor'?'A new spark':group.subtitle;
    title.textContent=label;subt.textContent=summary;
    copy.append(title,subt);
    button.append(halo,pulse,core,copy);
    button.setAttribute('aria-label',label+': '+summary+'. Open story');
    button.addEventListener('click',event=>{event.stopPropagation();openStory(group.id,button)});
    button.addEventListener('pointerdown',event=>event.stopPropagation());
    return button;
  }
  function renderLabels(){
    anchors.replaceChildren();
    for(const id of [...data.anchorOrder,'new-spark']){
      const p=coord(id);
      const button=anchorButton(id,id==='new-spark'?'visitor':null);
      button.style.left=(p.x/W*100)+'%';button.style.top=(p.y/H*100)+'%';
      if(id==='visitor')button.style.zIndex='11';
      anchors.appendChild(button);
    }
  }

  function setProgress(){
    const count=visited.size;
    $('progressText').textContent=count+' of '+data.anchorOrder.length+' stories';
    for(const button of $('storyDots').children){
      const id=button.dataset.group;
      button.classList.toggle('is-viewed',visited.has(id));
      button.setAttribute('aria-pressed',String(visited.has(id)));
    }
  }
  function initProgress(){
    $('storyDots').replaceChildren();
    data.anchorOrder.forEach((id,i)=>{
      const button=document.createElement('button');button.type='button';
      button.dataset.group=id;button.title=groupById[id].title;
      button.setAttribute('aria-label','Open story '+(i+1)+': '+groupById[id].title);
      button.addEventListener('click',()=>openStory(id,button));
      $('storyDots').appendChild(button);
    });
    setProgress();
  }

  function cleanPanel(){
    const p=$('details');p.hidden=true;selected=null;
    document.querySelectorAll('.anchor.is-selected').forEach(b=>b.classList.remove('is-selected'));
    if(detailFocus?.isConnected)detailFocus.focus({preventScroll:true});
    detailFocus=null;
  }
  function chooseLink(id){
    if(id==='corporate')return {label:'View my professional portfolio',href:'../portfolio.html'};
    if(id==='job')return {label:'Discover Job Collectives',href:'https://jobcollectives.github.io/home/'};
    if(id==='code')return {label:'Explore product work',href:'../products.html'};
    if(id==='creative')return {label:'Explore creative projects',href:'../work.html'};
    if(id==='civic'||id==='orbit')return {label:'Discover The Collectives',href:'https://ourcollectives.github.io/home/'};
    return {label:'Discuss a project',href:'mailto:'+data.email+'?subject=Let%27s%20build%20something'};
  }
  function openStory(id,source=null){
    const group=groupById[id];if(!group)return;
    stopCinema();
    closeChat(false);
    selected=id;
    visited.add(id);setProgress();
    detailFocus=source||document.activeElement;
    const panel=$('details');
    panel.hidden=false;panel.style.setProperty('--selected-color',group.color);
    $('detailsEyebrow').textContent=group.eyebrow;
    $('detailsStatus').textContent=group.status;
    $('detailsTitle').textContent=group.title;
    $('detailsSubtitle').textContent=group.subtitle;
    $('detailsSummary').textContent=group.summary;
    const list=$('detailsFacts');list.replaceChildren();
    const related=data.facts.filter(f=>group.factGroups.includes(f.group));
    if(!related.length){
      const note=document.createElement('div');note.className='story-fact';
      note.textContent='A new connection is an invitation to collaborate. Select “Discuss a project” to introduce your idea.';
      list.appendChild(note);
    }
    for(const fact of related){
      const item=document.createElement('article');item.className='story-fact';
      const status=document.createElement('span');status.className='fact-status';status.textContent=fact.status;
      const title=document.createElement('h4');title.textContent=fact.title;
      const text=document.createElement('p');text.textContent=fact.description;
      item.append(status,title,text);list.appendChild(item);
    }
    const link=chooseLink(id);
    const linkNode=$('detailsLink');linkNode.href=link.href;
    linkNode.replaceChildren(document.createTextNode(link.label+' '));
    const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';linkNode.appendChild(arrow);
    for(const b of anchors.querySelectorAll('.anchor'))b.classList.toggle('is-selected',b.dataset.story===id);
    focusNode(id,true);
    $('detailsClose').focus({preventScroll:true});
    $('liveStatus').textContent=group.title+' story opened';
  }

  function smoothMove(x,y,z){target={x,y,z:clamp(z,.7,2.4)}}
  function focusNode(id,zoom=true){
    const p=coord(id);if(!p)return;
    const scale=zoom?(mobile?1.02:1.28):1;
    const desiredX=viewportWidth*(mobile?.47:.40),desiredY=viewportHeight*(mobile?.24:.43);
    smoothMove(desiredX-p.x/W*viewportWidth*scale,desiredY-p.y/H*viewportHeight*scale,scale);
  }
  function resetCamera(){
    selected=null;smoothMove(0,0,1);
    $('details').hidden=true;
    document.querySelectorAll('.anchor.is-selected').forEach(b=>b.classList.remove('is-selected'));
    $('liveStatus').textContent='Constellation overview';
  }
  function applyCamera(){world.style.transform='translate3d('+camera.x.toFixed(2)+'px,'+camera.y.toFixed(2)+'px,0) scale('+camera.z.toFixed(4)+')'}
  function onResize(){
    const oldMobile=mobile;layout();
    if(oldMobile!==mobile){camera={x:0,y:0,z:1};target={x:0,y:0,z:1}}
    window.JL_CINEMATIC_PARTICLES?.resize();
    const r=canvas.getBoundingClientRect();
    dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));
    context.setTransform(dpr,0,0,dpr,0,0);
    createStars(Math.round(r.width),Math.round(r.height));
    if(selected)focusNode(selected,true);
    applyCamera();
  }

  function createStars(width,height){
    if(window.JL_STELLAR_ATMOSPHERE){
      window.JL_STELLAR_ATMOSPHERE.resize({
        centers:nodes,designW:W,designH:H,mobile
      });
      return;
    }
    stars=[];
    const num=mobile?66:132;
    for(let i=0;i<num;i++){
      stars.push({x:rand(i*3+1)*width,y:rand(i*7+2)*height,r:i%29===0?1.3:i%8===0?.85:.43+rand(i*13+2)*.2,
        a:.09+rand(i*11+2)*.34,p:rand(i*5+7)*6.28,kind:i%17===0?1:0});
    }
  }
  function drawBackground(time){
    if(window.JL_STELLAR_ATMOSPHERE){
      window.JL_STELLAR_ATMOSPHERE.render(
        time,camera,reduceMotion.matches||document.hidden
      );
      return;
    }
    const width=canvas.clientWidth,height=canvas.clientHeight;
    context.clearRect(0,0,width,height);
    const t=time*.001;
    for(const s of stars){
      context.globalAlpha=reduceMotion.matches?s.a:clamp(s.a+Math.sin(t*.42+s.p)*.075,.04,.6);
      context.fillStyle=s.kind?'#97b6ff':'#d7e4ff';
      context.beginPath();context.arc(s.x,s.y,s.r,0,Math.PI*2);context.fill();
      if(s.kind){
        context.globalAlpha=.035;
        context.fillStyle='#97b6ff';
        context.beginPath();context.arc(s.x,s.y,s.r*8,0,Math.PI*2);context.fill();
      }
    }
    context.globalAlpha=1;
    if(!mobile){
      // A distant spiral galaxy, deliberately faint and outside the semantic star system.
      for(const [cx,cy,scale] of [[width*.13,height*.41,.9],[width*.9,height*.80,.65]]){
        for(let i=0;i<52;i++){
          const rr=Math.sqrt((i+.5)/52),angle=i*.48+rr*4.3;
          const x=cx+Math.cos(angle)*rr*21*scale,y=cy+Math.sin(angle)*rr*9*scale;
          context.fillStyle='rgba(123,149,210,'+(.025+rand(i*9)*.09)+')';
          context.beginPath();context.arc(x,y,.55+rand(i*3)*.5,0,Math.PI*2);context.fill();
        }
      }
    }
  }

  function updateMotion(time){
    const dt=prevTime?clamp((time-prevTime)/1000,.001,.07):.016;prevTime=time;
    const smoothing=reduceMotion.matches?1:1-Math.exp(-dt*4.3);
    camera.x=lerp(camera.x,target.x,smoothing);
    camera.y=lerp(camera.y,target.y,smoothing);
    camera.z=lerp(camera.z,target.z,smoothing);
    if(Math.abs(camera.x-target.x)<.02)camera.x=target.x;
    if(Math.abs(camera.y-target.y)<.02)camera.y=target.y;
    if(Math.abs(camera.z-target.z)<.0002)camera.z=target.z;
    applyCamera();
    if(!reduceMotion.matches){
      for(const item of pathInfo){
        const t=(time*.001*item.speed+item.phase)%1;
        const p=item.p.getPointAtLength(t*item.len);
        item.emitter.setAttribute('cx',p.x.toFixed(2));
        item.emitter.setAttribute('cy',p.y.toFixed(2));
        item.aura.setAttribute('cx',p.x.toFixed(2));
        item.aura.setAttribute('cy',p.y.toFixed(2));
      }
      for(const wire of orbitShapes){
        const angle=(time*.001*wire.speed*1.55)%360;
        wire.element.setAttribute('transform','rotate('+angle.toFixed(3)+' '+wire.center.x+' '+wire.center.y+')');
      }
    }
    drawBackground(time);
    updateCinema(time,dt);
    ticker+=dt;
  }
  function animate(time){
    if(!playing){frame=0;return}
    frame=requestAnimationFrame(animate);
    if(mobile && time-prevTime<1000/32-.5)return;
    updateMotion(time);
  }
  function beginRendering(){
    if(playing&&frame)return;
    playing=true;prevTime=0;
    window.JL_CINEMATIC_PARTICLES?.resume();
    if(!frame)frame=requestAnimationFrame(animate);
  }
  function suspendRendering(){
    playing=false;
    if(frame)cancelAnimationFrame(frame);
    frame=0;prevTime=0;
    window.JL_CINEMATIC_PARTICLES?.pause();
  }

  function dragInteractions(){
    const touches=new Map();
    let pinch=null;
    function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
    function touchPair(){const a=[...touches.values()];return a.length>=2?[a[0],a[1]]:null}
    mapWindow.addEventListener('pointerdown',event=>{
      if(event.target.closest('button'))return;
      if(event.pointerType==='touch'){
        touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
        const pair=touchPair();
        if(pair){
          pointerDown=null;
          pinch={
            dist:Math.max(10,dist(pair[0],pair[1])),
            zoom:target.z,
            tx:target.x,ty:target.y,
            cx:(pair[0].x+pair[1].x)/2,cy:(pair[0].y+pair[1].y)/2
          };
        }
      }
      if(event.button!==0 && event.pointerType!=='touch')return;
      if(!pinch){
        pointerDown={id:event.pointerId,x:event.clientX,y:event.clientY,tx:target.x,ty:target.y,moved:false};
      }
      try{mapWindow.setPointerCapture(event.pointerId)}catch(e){}
    });
    mapWindow.addEventListener('pointermove',event=>{
      if(event.pointerType==='touch'&&touches.has(event.pointerId)){
        touches.set(event.pointerId,{x:event.clientX,y:event.clientY});
        if(pinch){
          const pair=touchPair();
          if(pair){
            const distance=Math.max(10,dist(pair[0],pair[1]));
            const next=clamp(pinch.zoom*distance/pinch.dist,.72,2.35);
            const factor=next/pinch.zoom;
            const centerX=(pair[0].x+pair[1].x)/2;
            const centerY=(pair[0].y+pair[1].y)/2;
            target.z=next;
            target.x=centerX-(pinch.cx-pinch.tx)*factor;
            target.y=centerY-(pinch.cy-pinch.ty)*factor;
          }
          return;
        }
      }
      if(!pointerDown||event.pointerId!==pointerDown.id)return;
      const dx=event.clientX-pointerDown.x,dy=event.clientY-pointerDown.y;
      if(Math.abs(dx)+Math.abs(dy)>4)pointerDown.moved=true;
      if(pointerDown.moved){
        mapWindow.classList.add('dragging');
        target.x=pointerDown.tx+dx;
        target.y=pointerDown.ty+dy;
      }
    });
    const end=event=>{
      if(event.pointerType==='touch')touches.delete(event.pointerId);
      if(touches.size<2)pinch=null;
      if(!pointerDown||event.pointerId!==pointerDown.id)return;
      const wasMoved=pointerDown.moved;
      pointerDown=null;mapWindow.classList.remove('dragging');
      if(!wasMoved&&selected===null&&chatOpen)closeChat();
    };
    mapWindow.addEventListener('pointerup',end);
    mapWindow.addEventListener('pointercancel',end);
    mapWindow.addEventListener('lostpointercapture',end);
    mapWindow.addEventListener('wheel',event=>{
      event.preventDefault();
      const old=target.z,newScale=clamp(old*Math.exp(-event.deltaY*.0011),.72,2.35);
      const px=event.clientX,py=event.clientY;
      const factor=newScale/old;
      target.x=px-(px-target.x)*factor;
      target.y=py-(py-target.y)*factor;
      target.z=newScale;
    },{passive:false});
  }
  function cameraControls(){
    $('zoomIn').onclick=()=>smoothMove(target.x-viewportWidth*.08,target.y-viewportHeight*.08,target.z*1.2);
    $('zoomOut').onclick=()=>smoothMove(target.x+viewportWidth*.05,target.y+viewportHeight*.05,target.z/1.2);
    $('resetView').onclick=()=>resetCamera();
    $('exploreTop').onclick=()=>resetCamera();
    $('detailsClose').onclick=()=>cleanPanel();
    $('introToggle').onclick=()=>cinema?stopCinema(true):startCinema();
    $('cinemaSkip').onclick=()=>stopCinema(true);
    for(const b of $('quickNav').querySelectorAll('button[data-group]')){
      b.onclick=()=>openStory(b.dataset.group,b);
    }
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'){
        if(cinema){stopCinema(true);return}
        if(chatOpen){closeChat();return}
        if(!$('details').hidden){cleanPanel();resetCamera();return}
      }
      if(/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')||event.altKey||event.metaKey||event.ctrlKey)return;
      if(event.key==='Home'){event.preventDefault();resetCamera()}
      if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
        event.preventDefault();
        const i=selected?data.anchorOrder.indexOf(selected):-1;
        const next=event.key==='ArrowRight'?((i+1)%data.anchorOrder.length):((i+data.anchorOrder.length-1)%data.anchorOrder.length);
        openStory(data.anchorOrder[next],document.activeElement);
      }
    });
  }

  function addChatMessage(text,who='guide',related=null){
    const bubble=document.createElement('div');bubble.className='chat-bubble '+(who==='user'?'from-user':'from-guide');
    const span=document.createElement('span');span.textContent=text;bubble.appendChild(span);
    if(related&&groupById[related]){
      const btn=document.createElement('button');btn.type='button';btn.textContent='Visit '+groupById[related].title+' ↗';
      btn.onclick=()=>{closeChat(false);openStory(related,btn)};
      bubble.appendChild(btn);
    }
    $('chatMessages').appendChild(bubble);
    while($('chatMessages').children.length>20)$('chatMessages').firstChild.remove();
    $('chatMessages').scrollTop=$('chatMessages').scrollHeight;
  }
  function openChat(){
    if(chatOpen)return;
    stopCinema();
    $('details').hidden=true;
    lastFocus=document.activeElement;
    chatOpen=true;
    $('chatPanel').hidden=false;
    if(!$('chatMessages').children.length){
      addChatMessage('Welcome to the JL Universe. Ask about documented marketing experience, the four Collectives, individual products, or collaboration opportunities. Answers come from published portfolio information.');
    }
    $('askInput').focus({preventScroll:true});
  }
  function closeChat(restore=true){
    if(!chatOpen)return;
    chatOpen=false;$('chatPanel').hidden=true;
    if(restore)(lastFocus?.isConnected?lastFocus:$('askInput')).focus({preventScroll:true});
  }
  function tokens(q){
    const stop=new Set(['who','what','why','how','when','where','with','are','the','and','about','justine','have','his','her','can','does','did','for','from','into','your','you','this','that','does','work','works','me','my','tell','please','could','would','which']);
    return (q.toLowerCase().replace(/[^a-z0-9+#% ]/g,' ').split(/\s+/).filter(x=>x.length>2&&!stop.has(x)));
  }
  function answer(q){
    const s=q.toLowerCase().trim(),tk=tokens(q);
    if(/^(hello|hi|hey|good day|good morning)/.test(s))return {text:'Welcome. You can explore Justine’s professional experience, documented campaign results, products, and the four Collectives. What would you like to know?'};
    if(/contact|work with|collaborat|partner|hire|email|reach|discuss/.test(s))return {text:'To discuss a project or potential opportunity, email '+data.email+'. Every new collaboration begins with a conversation.',group:'visitor'};
    if(/who is|about justine|what does justine do|introduce/.test(s))return {text:data.name+' is a marketing and growth strategist and venture builder based in Metro Manila, Philippines. This universe connects his professional experience to the four divisions of The Collectives.',group:'corporate'};
    if(/collectives|ventures|ecosystem|divisions/.test(s) && !/\b(job|code|creative|civic)\b/.test(s)){
      return {text:'The Collectives includes Job (talent and business support), Code (software and systems), Creative (design and digital products), and Civic (technology for the common good). The violet Orbit star connects all four divisions.',group:'orbit'};
    }
    let matched=null,score=0;
    for(const f of data.facts){
      const name=f.title.toLowerCase(),description=f.description.toLowerCase();
      let n=0;
      if(s.includes(name)&&name.length>4)n+=28;
      for(const word of tk){
        if(name.includes(word))n+=6;
        if(description.includes(word))n+=1.6;
      }
      if(n>score){score=n;matched=f}
    }
    let group=null;
    if(/\b(results?|metrics?|figures?|outcomes?|achievements?|growth)\b/.test(s))group='corporate';
    else if(/\b(job|hiring|recruitment|va|assistants|talent)\b/.test(s))group='job';
    else if(/\b(code|systems?|software|naknak|automation|products?)\b/.test(s))group='code';
    else if(/\b(creative|invitations?|digital products?|etsy|raket|website|design)\b/.test(s))group='creative';
    else if(/\b(civic|government|public|barangay)\b/.test(s))group='civic';
    else if(/\b(corporate|career|marketing|experience|employer|professional)\b/.test(s))group='corporate';
    if(matched&&score>=4){
      const map={corp:'corporate',job:'job',code:'code',cre:'creative',civ:'civic',orb:'orbit',vis:'orbit'};
      return{text:matched.title+' · '+matched.status+'\n\n'+matched.description+'\n\nOpen the connected constellation to explore more published context.',group:map[matched.group]||group};
    }
    if(group){
      const g=groupById[group],related=data.facts.filter(f=>g.factGroups.includes(f.group)).slice(0,2);
      return{text:g.title+' — '+g.summary+(related.length?'\n\n'+related.map(f=>f.title+': '+f.description).join('\n\n'):''),group};
    }
    return{text:'I couldn’t verify an answer to that question from the published portfolio. Try asking about marketing experience, the Collectives, individual products, or contact Justine directly at '+data.email+'.'};
  }
  function chatInteractions(){
    $('askForm').addEventListener('submit',event=>{
      event.preventDefault();
      const input=$('askInput'),q=input.value.trim().slice(0,400);
      if(!q)return;
      openChat();addChatMessage(q,'user');input.value='';
      const a=answer(q);addChatMessage(a.text,'guide',a.group);
      $('chatMessages').scrollTop=$('chatMessages').scrollHeight;
    });
    $('chatClose').onclick=()=>closeChat();
    $('quickNav').querySelectorAll('[data-question]').forEach(b=>{
      b.addEventListener('click',()=>{$('askInput').value=b.dataset.question;$('askForm').requestSubmit()});
    });
    const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(SpeechRecognition){
      const mic=$('askMic');mic.hidden=false;
      let recognition=null;
      mic.onclick=()=>{
        if(recognition){recognition.stop();return}
        recognition=new SpeechRecognition();recognition.lang='en-PH';recognition.interimResults=false;
        recognition.onresult=e=>{
          const text=e.results?.[0]?.[0]?.transcript||'';
          $('askInput').value=text;$('askInput').focus();
        };
        recognition.onerror=()=>{recognition=null};
        recognition.onend=()=>{recognition=null};
        try{recognition.start()}catch(e){recognition=null}
      };
    }
  }

  function soundControls(){
    let playingAudio=false;
    $('soundToggle').addEventListener('click',()=>{
      const btn=$('soundToggle');
      if(!audio){
        try{
          const AudioCtx=window.AudioContext||window.webkitAudioContext;
          const ctx=new AudioCtx(),gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
          const oscA=ctx.createOscillator(),oscB=ctx.createOscillator();
          oscA.type='sine';oscB.type='sine';
          oscA.frequency.value=110;oscB.frequency.value=164.81;
          oscA.connect(gain);oscB.connect(gain);oscA.start();oscB.start();
          audio={ctx,gain,oscA,oscB};
        }catch(e){btn.title='Sound is unavailable';return}
      }
      playingAudio=!playingAudio;
      if(audio.ctx.state==='suspended')audio.ctx.resume();
      audio.gain.gain.setTargetAtTime(playingAudio?.009:0,audio.ctx.currentTime,.35);
      btn.setAttribute('aria-pressed',String(playingAudio));
      btn.setAttribute('aria-label',playingAudio?'Mute ambient sound':'Enable ambient sound');
      btn.title=playingAudio?'Mute ambient sound':'Enable ambient sound';
    });
  }

  // One shared timeline directs portrait particles, camera travel, subtitles and speech.
  const filmBeats=[
    {at:0.0,model:'spark',title:'THE SPARK',text:'Curiosity has a shape. This is mine.',reveal:0},
    {at:3.4,model:'portrait',title:'THE PERSON',text:"Hi, I'm Justine.",reveal:0},
    {at:6.7,model:'portrait',title:'THE PERSON',text:"I'm a marketing strategist and a builder.",reveal:0},
    {at:10.0,model:'mind',title:'THE THINKING',text:'Questions became strategies.',reveal:0},
    {at:13.5,model:'mind',title:'THE THINKING',text:'Strategies became meaningful work.',reveal:0},
    {at:16.9,model:'galaxy',title:'THE CONNECTION',text:'And slowly, the sparks began to connect.',reveal:.17},
    {at:20.3,model:'galaxy',title:'CORPORATE',text:'Experience gave those ideas direction.',focus:'corporate',reveal:1},
    {at:24.0,model:'galaxy',title:'THE VENTURES',text:'Then I started building connected worlds.',focus:'orbit',reveal:1},
    {at:27.8,model:'galaxy',title:'JOB COLLECTIVES',text:'Connecting talent with opportunity.',focus:'job',reveal:1},
    {at:31.1,model:'galaxy',title:'CODE COLLECTIVES',text:'Building tools for everyday challenges.',focus:'code',reveal:1},
    {at:34.3,model:'galaxy',title:'CREATIVE COLLECTIVES',text:'Turning ideas into experiences.',focus:'creative',reveal:1},
    {at:37.2,model:'galaxy',title:'CIVIC COLLECTIVES',text:'Imagining technology for the common good.',focus:'civic',reveal:1},
    {at:40.7,model:'galaxy',title:'THE NEXT CHAPTER',text:'Every star has a story.',focus:'visitor',reveal:1},
    {at:43.0,model:'galaxy',title:'A NEW SPARK',text:'The next one could begin with you.',focus:'visitor',reveal:1}
  ];
  const FILM_LENGTH=45;
  function narrateBeat(beat){
    if(!cinema||!window.speechSynthesis||
       $('soundToggle').getAttribute('aria-pressed')!=='true')return;
    try{
      speechSynthesis.cancel();
      const token=++cinema.voiceToken;
      cinema.voiceBusy=true;cinema.voiceStartedAt=performance.now();
      const utterance=new SpeechSynthesisUtterance(beat.text);
      const voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
      if(voices.length)utterance.voice=voices.find(v=>/natural|enhanced/i.test(v.name))||voices[0];
      utterance.lang=utterance.voice?.lang||'en-US';utterance.rate=.97;utterance.pitch=1;
      const done=()=>{if(cinema&&token===cinema.voiceToken)cinema.voiceBusy=false};
      utterance.onend=done;utterance.onerror=done;
      speechSynthesis.speak(utterance);
    }catch(error){if(cinema)cinema.voiceBusy=false}
  }
  function enterBeat(i,time){
    if(!cinema)return;
    const beat=filmBeats[i];cinema.beat=i;cinema.hold=0;
    $('cinemaChapter').textContent=beat.title;
    $('cinemaSubtitle').textContent=beat.text;
    if(beat.model!==cinema.model){
      cinema.model=beat.model;
      const morphLength=beat.model==='portrait'?2900:beat.model==='mind'?2700:beat.model==='galaxy'?3500:900;
      window.JL_CINEMATIC_PARTICLES?.morph(beat.model,morphLength,time);
    }
    if(beat.focus)focusNode(beat.focus);
    root.style.setProperty('--galaxy-reveal',String(beat.reveal));
    narrateBeat(beat);
  }
  function updateCinema(time,dt){
    const particles=window.JL_CINEMATIC_PARTICLES;
    if(!cinema){particles?.tick(time);return}
    if(cinema.lastTick===0){cinema.lastTick=time}
    const proposed=cinema.elapsed+dt;
    const nextIndex=cinema.beat+1;
    const boundary=nextIndex<filmBeats.length?filmBeats[nextIndex].at:FILM_LENGTH;
    // An active browser voice may extend its beat by up to four seconds.
    const speaking=cinema.voiceBusy&&time-cinema.voiceStartedAt<7500;
    if(proposed>=boundary&&speaking&&cinema.hold<4){
      cinema.hold+=dt;
      cinema.elapsed=Math.max(0,boundary-.02);
    }else{
      cinema.elapsed=proposed;
    }
    if(cinema.voiceBusy&&time-cinema.voiceStartedAt>7500)cinema.voiceBusy=false;
    if(nextIndex<filmBeats.length&&cinema.elapsed>=boundary){
      enterBeat(nextIndex,time);
    }
    if(cinema.elapsed>=FILM_LENGTH){
      stopCinema(true);
      particles?.tick(time);
      return;
    }
    // Particles stay allocated throughout the film and remain as sparse dust afterward.
    if(cinema.model==='galaxy'){
      const spread=clamp((cinema.elapsed-16.9)/4.2,0,1);
      particles?.setAlpha(.65-.31*spread);
    }else particles?.setAlpha(1);
    particles?.tick(time);
  }
  function startCinema(){
    if(reduceMotion.matches){stopCinema(true);return}
    if(cinema)stopCinema();
    closeChat(false);
    $('details').hidden=true;
    resetCamera();
    root.classList.add('cinema-active');
    root.style.setProperty('--galaxy-reveal','0');
    $('cinemaText').hidden=false;
    $('introToggle').textContent='Skip film';
    $('introToggle').setAttribute('aria-label','Skip cinematic film');
    cinema={elapsed:0,beat:-1,model:null,hold:0,lastTick:0,voiceBusy:false,voiceToken:0,voiceStartedAt:0};
    const particles=window.JL_CINEMATIC_PARTICLES;
    particles?.resume();
    particles?.morph('spark',1,performance.now());
    particles?.setAlpha(1);
    enterBeat(0,performance.now());
    $('liveStatus').textContent='Cinematic portfolio story playing. Select Skip film to explore immediately.';
    try{sessionStorage.setItem('jl-v6-cinematic-seen','1')}catch(error){}
  }
  function stopCinema(reset=false){
    const wasPlaying=!!cinema;
    if(cinema){cinema.voiceToken++;cinema.voiceBusy=false}
    cinema=null;
    root.classList.remove('cinema-active');
    root.style.setProperty('--galaxy-reveal','1');
    $('cinemaText').hidden=true;
    $('introToggle').textContent='Replay film';
    $('introToggle').setAttribute('aria-label','Replay cinematic film');
    if(wasPlaying){try{speechSynthesis.cancel()}catch(error){}}
    const particles=window.JL_CINEMATIC_PARTICLES;
    particles?.morph('galaxy',1300,performance.now());
    particles?.setAlpha(.30);
    if(reset)resetCamera();
    $('liveStatus').textContent='Cinematic finished. Explore the seven constellations.';
  }

  function init(){
    initProgress();layout();onResize();
    dragInteractions();cameraControls();chatInteractions();soundControls();
    window.addEventListener('resize',()=>onResize(),{passive:true});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){suspendRendering();if(cinema&&window.speechSynthesis)speechSynthesis.pause()}
      else{if(!reduceMotion.matches)beginRendering();if(cinema&&window.speechSynthesis)speechSynthesis.resume()}
    });
    if(reduceMotion.matches){playing=false;drawBackground(0);applyCamera();window.JL_CINEMATIC_PARTICLES?.disableMotion();}
    else frame=requestAnimationFrame(animate);
    if(reduceMotion.addEventListener)reduceMotion.addEventListener('change',event=>{
      if(event.matches){suspendRendering();stopCinema(true);window.JL_CINEMATIC_PARTICLES?.disableMotion();drawBackground(0)}
      else{window.JL_CINEMATIC_PARTICLES?.resume();beginRendering()}
    });
    $('liveStatus').textContent='JL Universe loaded. Play film for the particle story or explore seven constellations.';
    // First visit shows the animation. Replays are available at any time.
    let hasSeen=false;
    try{hasSeen=sessionStorage.getItem('jl-v6-cinematic-seen')==='1'}catch(error){}
    const params=new URLSearchParams(location.search);
    const forceFilm=params.get('film')==='1';
    const exploreFirst=params.get('explore')==='1';
    if(!reduceMotion.matches&&!exploreFirst&&(forceFilm||!hasSeen)){
      setTimeout(()=>{if(!cinema&&!chatOpen&&!selected&&!document.hidden)startCinema()},850);
    }
  }
  init();
})();
