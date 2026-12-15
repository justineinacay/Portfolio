/* JL Universe V9 — accessible story, navigation and source-backed portfolio chat. */
const $=id=>document.getElementById(id);
const groupAlias={corp:'corporate',orb:'orbit',job:'job',code:'code',cre:'creative',civ:'civic',vis:'orbit'};
const plain=s=>String(s||'').toLowerCase().replace(/[^a-z0-9 +%#]/g,' ').replace(/\s+/g,' ').trim();
const stopwords=new Set('who what where when why how justine tell about this that the and with from into what does did was were your you for are have has a an to of it work works my me'.split(' '));
const words=s=>plain(s).split(' ').filter(w=>w.length>2&&!stopwords.has(w));

export function buildInterface(data,callbacks){
 const groups=Object.fromEntries(data.groups.map(g=>[g.id,g]));
 let priorDiscoveries=[];
 try{const saved=JSON.parse(localStorage.getItem('jl-universe-v11-passport')||'[]');if(Array.isArray(saved))priorDiscoveries=saved.filter(x=>data.anchorOrder.includes(x))}catch(_){}
 const labels=new Map(),projectLabels=new Map(),brandLabels=new Map(),seen=new Set(priorDiscoveries);
 let open=null,chatOpen=false,lastFocus=null,touring=false,chatOrigin=null;
 const ids=data.anchorOrder;
 const safeText=(parent,tag,value,cls)=>{
  const e=document.createElement(tag);
  if(cls)e.className=cls;e.textContent=String(value||'');parent.appendChild(e);return e;
 };
 for(const g of data.groups){
  const el=document.createElement('button');el.type='button';el.className='anchor-label';
  el.dataset.id=g.id;el.style.setProperty('--color',g.color);
  const mark=safeText(el,'span','','anchor-mark');mark.setAttribute('aria-hidden','true');
  const title=safeText(el,'span','','anchor-title');
  safeText(title,'span',g.id==='visitor'?'You':g.title);
  const displaySubtitles={
    corporate:'Marketing leadership · Proven results',
    orbit:'The nexus · Systems · People · Ideas',
    job:'Talent · Opportunity · Business support',
    code:'Products · Systems · Automation',
    creative:'Brand · Design · Digital experiences',
    civic:'Technology for the common good',
    visitor:'A new spark'
  };
  const projectCount=(data.projects||[]).filter(p=>p.group===g.id).length;
  safeText(title,'small',(projectCount?projectCount+' projects · ':'')+(displaySubtitles[g.id]||g.subtitle));
  el.setAttribute('aria-label','Explore '+g.title+' constellation');
  el.addEventListener('click',()=>showGroup(g.id,el));
  $('labels').appendChild(el);labels.set(g.id,el);
 }
 // Every project has a keyboard-accessible label. Only featured labels show
 // from the overview; more appear contextually when a constellation is focused.
 for(const project of (data.projects||[])){
  const el=document.createElement('button');
  el.type='button';el.className='project-label';el.hidden=true;
  el.dataset.project=project.id;el.dataset.group=project.group;
  el.style.setProperty('--color',groups[project.group]?.color||'#b4c5ea');
  el.textContent=project.title;
  el.title=project.category+' · '+project.status;
  el.setAttribute('aria-label',project.title+', '+project.status+'. Explore project.');
  el.addEventListener('click',()=>showProject(project,el));
  $('labels').appendChild(el);
  projectLabels.set(project.id,el);
 }

 for(const brand of (data.brands||[])){
  const el=document.createElement('button');el.type='button';el.className='brand-label';el.hidden=true;
  el.textContent=brand.title;el.title=brand.role;el.dataset.brand=brand.id;
  el.setAttribute('aria-label','Explore corporate brand '+brand.title);
  el.addEventListener('click',()=>showBrand(brand,el));
  $('labels').appendChild(el);brandLabels.set(brand.id,el);
 }
 for(const id of ids){
  const el=document.createElement('button');el.type='button';el.title=groups[id].title;
  el.setAttribute('aria-label','Open '+groups[id].title+' story');
  el.addEventListener('click',()=>showGroup(id,el));
  $('progressDots').appendChild(el);
  el.dataset.id=id;
 }
 function progress(){
  $('progressLabel').textContent=seen.size+' of '+ids.length+' stories';
  for(const b of $('progressDots').children)b.classList.toggle('seen',seen.has(b.dataset.id));
  try{localStorage.setItem('jl-universe-v11-passport',JSON.stringify([...seen]))}catch(_){}
  document.dispatchEvent(new CustomEvent('jl:progress',{detail:{seen:[...seen],total:ids.length,current:open}}));
 }
 function placeLabel(id,x,y,visible,w,h){
  const el=labels.get(id);if(!el)return;
  el.hidden=!visible;
  if(!visible)return;
  el.style.left=x+'px';el.style.top=y+'px';
  const flipped=x>w*(w<800?.60:.82);
  el.style.flexDirection=flipped?'row-reverse':'row';
  el.style.textAlign=flipped?'right':'left';
  el.style.transform=flipped?'translate(calc(-100% + 11px),-50%)':'translate(-11px,-50%)';
  const cramped=w<690;
  if(cramped && (y<75||y>h-112))el.style.opacity='.60';else el.style.opacity='1';
 }
 /* Atlas readability: reserve the main interface's space and prevent
    constellation titles from writing across each other while the camera moves. */
 /* Reserve actual interface and label rectangles in the same viewport
    coordinate system. Approximate text widths caused visible collisions. */
 let reservedUiRects=[];
 const rectOf=el=>{
  const r=el.getBoundingClientRect();
  return {x:r.left,y:r.top,w:r.width,h:r.height};
 };
 const collides=(a,b,pad=7)=>
  a.x<b.x+b.w+pad&&a.x+a.w+pad>b.x&&
  a.y<b.y+b.h+pad&&a.y+a.h+pad>b.y;
 const inside=(r,b,margin=4)=>
  r.w>0&&r.h>0&&r.x>=b.left+margin&&r.y>=b.top+margin&&
  r.x+r.w<=b.right-margin&&r.y+r.h<=b.bottom-margin;
 function interfaceRects(){
  const selectors=[
   '.brand-left','.top-actions','.v11-nav',
   '#v11Presence:not([hidden])','.v11-journey',
   '#v11BottomTray:not([hidden])','.zoom-controls',
   '.atmos-fab','.collectives-fab',
   '#narration:not([hidden])','.focus-hint.show',
   '.story-panel:not([hidden])','.v11-menu:not([hidden])',
   '.v11-sheet:not([hidden])','.atmos-panel:not([hidden])',
   '.chat-panel:not([hidden])','.v11-reference-dock:not([hidden])'
  ];
  const occupied=[];
  for(const selector of selectors){
   for(const element of document.querySelectorAll(selector)){
    if(element.hidden||!element.getClientRects().length)continue;
    const style=getComputedStyle(element);
    if(style.display==='none'||style.visibility==='hidden'||Number(style.opacity)<.02)continue;
    const box=rectOf(element);
    if(box.w>1&&box.h>1)occupied.push(box);
   }
  }
  return occupied;
 }
 function resolveAnchorLabels(anchors,width,height){
  const bounds=$('labels')?.getBoundingClientRect();
  if(!bounds)return anchors;
  reservedUiRects=interfaceRects();
  const occupied=[...reservedUiRects];
  const order=['orbit','corporate','job','code','creative','civic','visitor'];
  const sorted=[...anchors].filter(item=>item.visible)
   .sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  for(const item of sorted){
   const el=labels.get(item.id);
   if(!el||el.hidden)continue;
   const r=rectOf(el);
   const fits=inside(r,bounds,5)&&r.y>=bounds.top+(width<860?103:80)&&
    r.y+r.h<=bounds.bottom+(width<860?-112:-87);
   if(!fits||occupied.some(other=>collides(r,other,9))){
    el.hidden=true;item.visible=false;
   }else occupied.push(r);
  }
  return anchors;
 }
 function occupiedWithAnchors(anchors){
  const occupied=[...reservedUiRects];
  for(const item of anchors){
   if(!item.visible)continue;
   const el=labels.get(item.id);
   if(el&&!el.hidden)occupied.push(rectOf(el));
  }
  return occupied;
 }
 function placeProjectLabels(items,width,height,focusedGroup,anchors=[]){
  const overviewDesktop=new Set([
   'project-nexus','project-atmosphere-sdk','project-constellation',
   'project-the-job-collectives','project-axis','project-naknak',
   'project-prism','project-confetti-live',
   'project-balangayos','project-ciudados'
  ]);
  const overviewMobile=new Set(['project-nexus','project-atmosphere-sdk']);
  const leftSide=new Set(['project-nexus','project-atmosphere-sdk','project-superyouman']);
  const mobile=width<760;
  const bounds=$('labels')?.getBoundingClientRect();
  if(!bounds)return;
  const occupied=occupiedWithAnchors(anchors);
  const priority=p=>p.id==='project-nexus'||p.id==='project-atmosphere-sdk'?5:p.featured?3:1;
  const sorted=[...items].sort((a,b)=>priority(b)-priority(a)||a.title.localeCompare(b.title));
  for(const item of sorted){
   const el=projectLabels.get(item.id);
   if(!el)continue;
   const selected=focusedGroup===item.group;
   const eligible=selected||(mobile?overviewMobile:overviewDesktop).has(item.id);
   const x=item.x,y=item.y;
   if(!eligible||!item.visible||x<22||x>width-22||y<(mobile?105:84)||y>height-(mobile?144:112)){
    el.hidden=true;continue;
   }
   const parentAnchor=anchors.find(a=>a.id===item.group);
   const left=leftSide.has(item.id)||(parentAnchor&&x<parentAnchor.x-17)||(x>width*.79);
   el.style.left=x+'px';el.style.top=y+'px';
   el.style.transform=left?'translate(calc(-100% - 11px),-17px)':'translate(12px,-17px)';
   el.classList.toggle('in-focus',selected);
   el.hidden=false;
   const real=rectOf(el);
   const pad=selected?5:9;
   if(!inside(real,bounds,6)||occupied.some(other=>collides(real,other,pad))){
    el.hidden=true;continue;
   }
   occupied.push(real);
  }
 }
 function placeBrandLabels(items,width,height,focusedGroup,anchors=[]){
  const curated=new Set(['brand-kovatron','brand-chainsmoker','brand-remoteline','brand-suzuki']);
  const mobile=width<760;
  const bounds=$('labels')?.getBoundingClientRect();
  if(!bounds)return;
  const occupied=occupiedWithAnchors(anchors);
  for(const el of projectLabels.values()){
   if(!el.hidden&&el.getClientRects().length)occupied.push(rectOf(el));
  }
  for(const item of items){
   const label=brandLabels.get(item.id);
   if(!label)continue;
   const show=focusedGroup==='corporate'||(!mobile&&curated.has(item.id));
   if(!show||!item.visible||item.x<30||item.x>width-30||
       item.y<90||item.y>height-(mobile?160:110)){
    label.hidden=true;continue;
   }
   const left=item.x>width*.34;
   label.style.left=item.x+'px';label.style.top=item.y+'px';
   label.style.transform=left?'translate(calc(-100% - 13px),-50%)':'translate(13px,-50%)';
   label.classList.toggle('in-focus',focusedGroup==='corporate');
   label.hidden=false;
   const real=rectOf(label);
   if(!inside(real,bounds,6)||occupied.some(other=>collides(real,other,6))){
    label.hidden=true;continue;
   }
   occupied.push(real);
  }
 }
 function closeStory(restore=true){
  if($('storyPanel').hidden)return;
  $('storyPanel').hidden=true;open=null;
  labels.forEach(el=>el.classList.remove('selected'));
  if(restore&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
 }
 function setLinkNavigation(link,url){
  if(/^https:\/\//i.test(url)){
   link.target='_blank';link.rel='noopener noreferrer';
   link.title='Opens in a new tab so you can return to JL Universe';
  }else{
   link.removeAttribute('target');link.removeAttribute('rel');
   link.removeAttribute('title');
  }
 }
 function setPanelContext(id){
  const panel=$('storyPanel');
  panel.dataset.panelGroup=id;
  $('panelLink').hidden=id==='visitor';
  $('panelContactButton').hidden=id!=='visitor';
 }
 function renderVisitorInvite(){
  const root=$('panelFacts');root.replaceChildren();
  const invite=document.createElement('div');invite.className='visitor-invite';
  safeText(invite,'strong','What if your idea became the next star?');
  safeText(invite,'p','Tell me what sparked it, what you would love to change, and why it matters. You do not need a finished brief.');
  const btn=safeText(invite,'button','Start with your story');btn.type='button';btn.setAttribute('data-story-contact','');
  root.appendChild(invite);
 }
 function linkFor(id){
  if(id==='job')return {url:'https://ourjobcollectives.github.io/home/',title:'Explore Job Collectives'};
  if(id==='code')return {url:'https://ourcodecollectives.github.io/home/',title:'Explore Code Collectives'};
  if(id==='creative')return {url:'https://ourcreativecollectives.github.io/home/',title:'Explore Creative Collectives'};
  if(id==='orbit'||id==='civic')return {url:'https://ourcollectives.github.io/home/',title:'Discover The Collectives'};
  if(id==='visitor')return {url:'#tell-your-story',title:'Tell your project story'};
  return {url:'../portfolio.html',title:'View professional portfolio'};
 }
 function renderRelated(facts=[],projects=[],active=null,brands=[]){
  const container=$('panelFacts');container.replaceChildren();

  if(brands.length){
   const head=safeText(container,'div','BRANDS & ORGANIZATIONS  ·  '+brands.length,'project-list-heading');
   head.setAttribute('role','heading');head.setAttribute('aria-level','3');
   const list=document.createElement('div');list.className='brand-card-list';
   for(const brand of brands){
    const button=document.createElement('button');button.type='button';button.className='brand-card';
    if(brand.id===active)button.classList.add('is-current');
    safeText(button,'span',brand.title.slice(0,1),'brand-card-initial');
    const copy=safeText(button,'span','','brand-card-copy');
    safeText(copy,'strong',brand.title);
    safeText(copy,'small',brand.role);
    safeText(copy,'span',brand.period,'brand-card-period');
    button.title='Explore '+brand.title+' · '+brand.role;
    button.addEventListener('click',()=>showBrand(brand,button));
    list.appendChild(button);
   }
   container.appendChild(list);
  }

  const sorted=[...projects].sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)||a.title.localeCompare(b.title));
  if(sorted.length){
   const heading=safeText(container,'div','PROJECTS  ·  '+sorted.length,'project-list-heading');
   heading.setAttribute('role','heading');heading.setAttribute('aria-level','3');
   for(const p of sorted){
    const card=document.createElement('button');card.type='button';card.className='project-card';
    card.style.setProperty('--project-color',groups[p.group]?.color||'#a8b8dc');
    card.setAttribute('aria-label','Explore '+p.title+'. '+p.status);
    if(p.id===active)card.classList.add('is-current');
    const upper=safeText(card,'span','','project-card-top');
    safeText(upper,'strong',p.title);
    safeText(upper,'span',p.status,'project-status');
    safeText(card,'small',p.category,'project-category');
    safeText(card,'p',p.definition,'project-definition');
    card.addEventListener('click',()=>showProject(p,card));
    container.appendChild(card);
   }
  }
  if(facts.length){
   const heading=safeText(container,'div','ADDITIONAL PORTFOLIO NOTES  ·  '+facts.length,'project-list-heading');
   heading.setAttribute('role','heading');heading.setAttribute('aria-level','3');
   for(const f of facts){
    const card=document.createElement('div');card.className='fact-card';
    safeText(card,'span',f.status||'Status to verify');
    safeText(card,'strong',f.title);
    safeText(card,'p',f.description);
    container.appendChild(card);
   }
  }
  if(!sorted.length&&!facts.length&&!brands.length){
   const p=safeText(container,'p','A new collaboration could become the next star. Start a conversation to learn more.');
   p.className='project-empty';
  }
 }
 function showGroup(id,source,skipFocus=false){
  if(touring)callbacks.stopTour?.();
  const g=groups[id];if(!g)return;
  closeChat(false);
  lastFocus=source||document.activeElement;
  open=id;seen.add(id);progress();
  const panel=$('storyPanel');panel.hidden=false;
  setPanelContext(id);
  $('panelKicker').textContent=g.eyebrow||'THE JL UNIVERSE';
  $('panelStatus').textContent=g.status||'PORTFOLIO STORY';
  $('panelTitle').textContent=g.title;
  $('panelSubtitle').textContent=g.subtitle;
  $('panelSummary').textContent=g.summary;
  panel.style.setProperty('--story-color',g.color);
  panel.querySelector('.story-orb').style.setProperty('--star-color',g.color);
  const projects=(data.projects||[]).filter(p=>p.group===id);
  const facts=data.facts.filter(f=>g.factGroups?.includes(f.group) &&
    !projects.some(p=>plain(p.title)===plain(f.title)));
  renderRelated(facts,projects,null,id==='corporate'?(data.brands||[]):[]);
  if(id==='visitor')renderVisitorInvite();
  const link=linkFor(id),a=$('panelLink');
  a.href=link.url;setLinkNavigation(a,link.url);a.replaceChildren(document.createTextNode(link.title+' '));
  const arrow=safeText(a,'span','↗');arrow.setAttribute('aria-hidden','true');
  labels.forEach((el,key)=>el.classList.toggle('selected',key===id));
  if(!skipFocus){
   if(source)window.JL_V11_SOUND?.onStarSelect?.(id,'group');
   callbacks.focus?.(id);
  }
  $('closeStory').focus({preventScroll:true});
  $('liveStatus').textContent='Opened '+g.title+' portfolio story';
 }
 function showFact(f,source){
  if(touring)callbacks.stopTour?.();
  const id=groupAlias[f.group]||'orbit',g=groups[id];
  closeChat(false);lastFocus=source||document.activeElement;
  open=f.id;seen.add(id);progress();
  $('storyPanel').hidden=false;
  setPanelContext(id);
  $('panelKicker').textContent=g.title.toUpperCase()+' / A CONNECTED STAR';
  $('panelStatus').textContent=f.status||'Status to verify';
  $('panelTitle').textContent=f.title;
  $('panelSubtitle').textContent=g.title;
  $('panelSummary').textContent=f.description;
  $('storyPanel').querySelector('.story-orb').style.setProperty('--star-color',g.color);
  renderRelated(data.facts.filter(x=>x.group===f.group&&x.id!==f.id).slice(0,4),
    (data.projects||[]).filter(p=>p.group===id).slice(0,5));
  const a=$('panelLink');const link=linkFor(id);
  a.href=link.url;setLinkNavigation(a,link.url);a.replaceChildren(document.createTextNode(link.title+' '));
  const span=safeText(a,'span','↗');span.setAttribute('aria-hidden','true');
  if(source)window.JL_V11_SOUND?.onStarSelect?.(id,'fact');
  callbacks.focusFact?.(f.id,id);
  $('closeStory').focus({preventScroll:true});
  $('liveStatus').textContent='Opened '+f.title;
 }

 function showBrand(brand,source){
  if(touring)callbacks.stopTour?.();
  closeChat(false);
  lastFocus=source||document.activeElement;open=brand.id;seen.add('corporate');progress();
  const panel=$('storyPanel');panel.hidden=false;
  setPanelContext('corporate');
  $('panelKicker').textContent='CORPORATE / BRAND EXPERIENCE';
  $('panelStatus').textContent=brand.period;
  $('panelTitle').textContent=brand.title;
  $('panelSubtitle').textContent=brand.role;
  $('panelSummary').textContent=brand.description;
  panel.style.setProperty('--story-color','#d2e2ff');
  panel.querySelector('.story-orb').style.setProperty('--star-color','#d2e2ff');
  renderRelated([],[],brand.id,(data.brands||[]).filter(b=>b.id!==brand.id));
  const link=$('panelLink');link.href='../experience.html';setLinkNavigation(link,link.href);
  link.replaceChildren(document.createTextNode('View professional experience '));
  const glyph=safeText(link,'span','↗');glyph.setAttribute('aria-hidden','true');
  labels.forEach((el,key)=>el.classList.toggle('selected',key==='corporate'));
  if(source)window.JL_V11_SOUND?.onStarSelect?.('corporate','brand');
  callbacks.focusBrand?.(brand.id,'corporate');
  $('closeStory').focus({preventScroll:true});
  $('liveStatus').textContent='Opened corporate brand '+brand.title;
 }
 function showProject(p,source){
  if(touring)callbacks.stopTour?.();
  const id=p.group,g=groups[id];if(!g)return;
  closeChat(false);
  lastFocus=source||document.activeElement;
  open=p.id;seen.add(id);progress();
  const panel=$('storyPanel');panel.hidden=false;
  setPanelContext(id);
  $('panelKicker').textContent=g.title.toUpperCase()+' / PROJECT STAR';
  $('panelStatus').textContent=p.status||'Status to verify';
  $('panelTitle').textContent=p.title;
  $('panelSubtitle').textContent=p.category+' · '+g.title;
  $('panelSummary').textContent=p.definition;
  panel.style.setProperty('--story-color',g.color);
  panel.querySelector('.story-orb').style.setProperty('--star-color',g.color);
  renderRelated([], (data.projects||[]).filter(x=>x.group===id&&x.id!==p.id).slice(0,7),p.id);
  const a=$('panelLink');
  const link=p.url?{url:p.url,title:'Open project website'}:linkFor(id);
  a.href=link.url;setLinkNavigation(a,link.url);a.replaceChildren(document.createTextNode(link.title+' '));
  const arrow=safeText(a,'span','↗');arrow.setAttribute('aria-hidden','true');
  labels.forEach((label,key)=>label.classList.toggle('selected',key===id));
  if(source)window.JL_V11_SOUND?.onStarSelect?.(id,'project');
  callbacks.focusProject?.(p.id,id);
  $('closeStory').focus({preventScroll:true});
  $('liveStatus').textContent='Opened '+p.title+' in '+g.title;
 }
 function closeChat(restore=true){
  if(!chatOpen)return;
  chatOpen=false;$('chatPanel').hidden=true;chatOrigin=null;
  if(restore&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
 }
 function appendChat(content,role='guide',link=null,projectId=null){
  const m=document.createElement('div');m.className='bubble '+role;
  safeText(m,'span',content);
  if(projectId){
   const project=(data.projects||[]).find(p=>p.id===projectId);
   if(project){const b=safeText(m,'button','Open '+project.title+' ↗');b.type='button';b.addEventListener('click',()=>showProject(project,b));}
  }else if(link&&groups[link]){
   const b=safeText(m,'button','Visit '+groups[link].title+' constellation ↗');
   b.type='button';b.addEventListener('click',()=>showGroup(link,b));
  }
  $('chatMessages').appendChild(m);
  while($('chatMessages').children.length>24)$('chatMessages').firstChild.remove();
  $('chatMessages').scrollTop=$('chatMessages').scrollHeight;
 }
 function openChat(){
  if(chatOpen)return;
  // Keep the exact selected star in context when the panel is put away.
  chatOrigin=window.JL_V11_CONTEXT?.getState?.()||null;
  closeStory(false);
  lastFocus=document.activeElement;chatOpen=true;$('chatPanel').hidden=false;
  if(!$('chatMessages').children.length){
   const context=window.JL_V11_CONTEXT?.getState?.();
   const place=context?.title||'The Living Universe';
   appendChat('You are still inside JL Universe, currently viewing '+place+'. I can explain the star you are looking at or guide you toward Justine’s experience, the four Collectives, and their projects. My answers use the published portfolio, not an external AI model.');
  }
 }
 function answer(query){
  const s=plain(query),w=words(query);
  const liveContext=window.JL_V11_CONTEXT?.getState?.();
  const context=liveContext?.selected?liveContext:
   chatOrigin?.selected&&liveContext?.region===chatOrigin.region?chatOrigin:liveContext;
  const currentGroup=groups[context?.region]||null;
  const currentProject=(data.projects||[]).find(p=>p.id===context?.selected);
  const currentBrand=(data.brands||[]).find(b=>b.id===context?.selected);
  if(/where am i|where are we|am i still in|still in the universe|what am i looking at|what is this place|which constellation|where in the universe/.test(s)){
   const detail=currentProject?currentProject.definition:currentBrand?
    currentBrand.description:currentGroup?.summary||'This is the full constellation atlas, connecting professional experience, ventures and their projects.';
   return {text:'You are still in JL Universe. Right now you are looking at '+(context?.title||'the wider universe')+'.\n\n'+detail+
    '\n\nYou can continue exploring without leaving the galaxy.',group:currentGroup?.id||'orbit',project:currentProject?.id||null};
  }
  if(/tell me (more )?about (this|here|what i see)|explain this (star|constellation|area)|what is (nearby|around me|here)/.test(s)){
   const title=context?.title||'JL Universe';
   const asksConstellation=/constellation|area|nearby/.test(s);
   const detail=(asksConstellation?currentGroup?.summary:null)||currentProject?.definition||
    currentBrand?.description||currentGroup?.summary||
    'The four divisions of The Collectives connect through Orbit. Corporate holds career and brand experience.';
   return {text:title+'\n\n'+detail+'\n\nSelect a nearby star to explore its documented story.',group:currentGroup?.id||'orbit',project:currentProject?.id||null};
  }
  if(/where (should|can) i go next|what can i (see|explore|do) next|guide me|show me the next|what else (is here|can i explore)/.test(s)){
   const sequence=['corporate','orbit','job','code','creative','civic','visitor'];
   const i=sequence.indexOf(context?.region),next=sequence[(i+1+sequence.length)%sequence.length];
   const destination=groups[next]||groups.corporate;
   return {text:'You are exploring '+(context?.title||'JL Universe')+'. A natural next stop is '+destination.title+
    '.\n\n'+destination.summary+'\n\nSelect the linked constellation to travel there.',group:destination.id};
  }
  if(/^(hi|hello|hey|good morning|good day)/.test(s))return {text:'Welcome. Explore professional experience, verified results, ventures, and products. What would you like to learn?'};
  if(/hire|contact|email|collaborat|partner|discuss|work with|reach/.test(s))
   return {text:'Every project begins with a story. You can describe what you want to build, what inspired it, and how I can reach you, without leaving JL Universe.',inquiry:true};
  if(/who is|who are|about justine|what does justine do|introduce/.test(s))
   return {text:data.name+' is a marketing and growth strategist and venture builder in Metro Manila, Philippines. The Corporate galaxy maps published professional experience; Orbit connects the businesses and products being developed.',group:'corporate'};
  if(/collectives|four divisions|my ventures|the ventures|ecosystem/.test(s)&&!/\b(job|code|creative|civic)\b/.test(s))
   return {text:'The Collectives is organized into four divisions: Job (talent and workforce services), Code (software and systems), Creative (design and experiences), and Civic (public-service technology concepts). Orbit connects the four divisions; it is not a fifth.',group:'orbit'};
  const directBrand=(data.brands||[]).find(b=>plain(b.title).length>=4&&s.includes(plain(b.title)));
  if(directBrand)return {text:directBrand.title+' · '+directBrand.period+'\n'+directBrand.role+'\n\n'+directBrand.description,group:'corporate'};
  if(/brands|companies|employers|clients/i.test(s)){
   return {text:'Corporate brands and organizations in the professional portfolio:\n\n'+
     (data.brands||[]).map(b=>b.title+' — '+b.role).join('\n')+
     '\n\nSelect Corporate to explore each connected star.',group:'corporate'};
  }
  const projectDivisions=['job','code','creative','civic','orbit'];
  const requested=projectDivisions.find(g=>s.includes(g));
  if(requested&&/projects|products|list|everything|all|building/.test(s)){
   const entries=(data.projects||[]).filter(p=>p.group===requested);
   return {text:groups[requested].title+' includes '+entries.length+' project entries.\n\n'+
      entries.map(p=>p.title+' ('+p.status+')').join(' · ')+
      '\n\nSelect the constellation to read definitions and individual project stories.',group:requested};
  }
  const projectCandidates=(data.projects||[]).map(p=>{
   const name=plain(p.title),description=plain(p.definition);
   let score=name.length>=4&&s.includes(name)?30:0;
   for(const token of w){if(name.split(' ').includes(token))score+=7;else if(name.includes(token))score+=3;if(description.includes(token))score+=.4;}
   return {project:p,score};
  }).sort((a,b)=>b.score-a.score);
  if(projectCandidates[0]?.score>=6){
   const p=projectCandidates[0].project;
   return {text:p.title+' · '+p.status+'\n'+p.category+'\n\n'+p.definition+
    '\n\nThis is a project description, not a claim of public launch.',group:p.group,project:p.id};
  }
  const candidates=data.facts.map(f=>{
   const name=plain(f.title),detail=plain(f.description);
   let score=s.includes(name)&&name.length>4?22:0;
   for(const token of w){if(name.includes(token))score+=6;if(detail.includes(token))score+=1.4;}
   return {fact:f,score};
  }).sort((a,b)=>b.score-a.score);
  const best=candidates[0];
  const lookup={corp:'corporate',orb:'orbit',vis:'orbit',job:'job',code:'code',cre:'creative',civ:'civic'};
  if(best?.score>=4)return {text:best.fact.title+' · '+best.fact.status+'\n\n'+best.fact.description+'\n\nOpen its constellation to explore connected evidence.',group:lookup[best.fact.group]};
  let group=null;
  if(/(marketing|campaign|career|corporate|growth|leads|results|experience|conversion|cpl)/.test(s))group='corporate';
  if(/(job|recruitment|virtual assistant|talent)/.test(s))group='job';
  if(/(code|software|naknak|apps|systems|products)/.test(s))group='code';
  if(/(creative|branding|invitation|design)/.test(s))group='creative';
  if(/(civic|barangay|city government|public)/.test(s))group='civic';
  if(group){
   const g=groups[group],facts=data.facts.filter(f=>g.factGroups.includes(f.group)).slice(0,2);
   return {text:g.title+' — '+g.summary+'\n\n'+facts.map(f=>f.title+': '+f.description).join('\n\n'),group};
  }
  return {text:'I could not verify that answer in the published portfolio. Ask about marketing experience, documented campaign results, the Collectives, or contact Justine directly at '+data.email+'.'};
 }
 $('chatForm').addEventListener('submit',e=>{
  e.preventDefault();const input=$('chatQuestion'),question=input.value.trim().slice(0,400);
  if(!question)return;openChat();appendChat(question,'user');input.value='';
  const result=answer(question);
  appendChat(result.text,'guide',result.group,result.project);
  if(result.inquiry){
   const response=$('chatMessages').lastElementChild;
   if(response){
    const button=safeText(response,'button','Tell me your story');
    button.type='button';button.addEventListener('click',()=>window.JL_V11_PROJECT_INQUIRY?.open?.());
   }
  }
 });
 document.querySelectorAll('[data-prompt]').forEach(b=>b.addEventListener('click',()=>{
  $('chatQuestion').value=b.dataset.prompt;$('chatForm').requestSubmit();
 }));
 document.querySelectorAll('[data-group]').forEach(b=>b.addEventListener('click',()=>showGroup(b.dataset.group,b)));
 $('closeStory').addEventListener('click',()=>closeStory());
 $('closeChat').addEventListener('click',()=>closeChat());
 $('resetButton').addEventListener('click',()=>{closeStory(false);closeChat(false);callbacks.reset?.()});
 $('tourButton').addEventListener('click',()=>callbacks.tour?.());
 $('skipTour').addEventListener('click',()=>callbacks.stopTour?.());
 $('zoomIn').addEventListener('click',()=>callbacks.zoom?.(1.19));
 $('zoomOut').addEventListener('click',()=>callbacks.zoom?.(.83));
 const atmos=$('atmosPanel');
 const atmosToggle=()=>{atmos.hidden=!atmos.hidden;$('atmosButton').setAttribute('aria-expanded',String(!atmos.hidden))};
 $('atmosButton').addEventListener('click',atmosToggle);
 $('closeAtmos').addEventListener('click',()=>{atmos.hidden=true;$('atmosButton').setAttribute('aria-expanded','false')});
 const updateSettings=()=>{
  const val=Number($('glowSlider').value)/100;
  const density=Number($('densitySlider').value)/100;
  $('glowValue').textContent=Math.round(val*100)+'%';
  $('densityValue').textContent=Math.round(density*100)+'%';
  callbacks.settings?.({glow:val,density,blur:$('depthToggle').checked,twinkle:$('twinkleToggle').checked});
 };
 $('glowSlider').addEventListener('input',updateSettings);
 $('densitySlider').addEventListener('input',updateSettings);
 $('depthToggle').addEventListener('change',updateSettings);
 $('twinkleToggle').addEventListener('change',updateSettings);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   if(touring){callbacks.stopTour?.();return}
   if(!atmos.hidden){atmos.hidden=true;$('atmosButton').setAttribute('aria-expanded','false');return}
   if(chatOpen){closeChat();return}
   if(!$('storyPanel').hidden){closeStory();return}
  }
  if(e.altKey||e.metaKey||e.ctrlKey||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;
  if(e.key==='Home'){e.preventDefault();callbacks.reset?.()}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();
   const i=ids.indexOf(open);const next=e.key==='ArrowRight'?(i+1+ids.length)%ids.length:(i+ids.length-1)%ids.length;
   showGroup(ids[next],labels.get(ids[next]));
  }
 });
 function status(text){$('liveStatus').textContent=text}
 function setTourState(value,text,chapter='THE JL UNIVERSE'){
  touring=value;
  $('narration').hidden=!value;
  $('tourButton').textContent=value?'Skip story':'Watch story';
  if(value){$('narrationChapter').textContent=chapter;$('narrationLine').textContent=text||'';}
  document.body.classList.toggle('touring',value);
 }
 function setLoaded(){
  progress();
  $('loading').hidden=true;
  $('focusHint').classList.add('show');setTimeout(()=>$('focusHint').classList.remove('show'),4500);
 }
 function fallback(reason='3D rendering unavailable'){
  $('loading').hidden=true;$('fallback').hidden=false;
  $('fallbackNav').replaceChildren();
  for(const id of ids){
   const b=safeText($('fallbackNav'),'button',groups[id].title);b.type='button';b.addEventListener('click',()=>showGroup(id,b));
  }
  status(reason);
 }
 return {labels,projectLabels,brandLabels,placeLabel,resolveAnchorLabels,placeProjectLabels,placeBrandLabels,showGroup,showFact,showProject,showBrand,closeStory,setLoaded,fallback,progress,status,setTourState,
   setTourBeat:(text,chapter)=>{$('narrationLine').textContent=text;$('narrationChapter').textContent=chapter},
   current:()=>open,isTouring:()=>touring};
}