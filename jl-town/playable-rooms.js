/* Each object owns one in-room action; cross-room travel is explicit. */
(()=>{
const $=s=>document.querySelector(s),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const items={about:[['strategy','Strategy desk','How I connect strategy to execution','briefcase',25,48],['profile','Profile display','Meet Justine','profile',76,44],['resume','Résumé folio','Download résumé (DOCX)','file',50,55]],experience:[['career','Career wall','Read the complete career timeline','briefcase',25,44],['engagement','Engagement files','Inspect one role and its responsibilities','file',77,48],['methods','Research notes','Understand engagement types and evidence limits','book',50,54]],skills:[['practice','Planning table','Plan the active brief or practise warm-up decisions','target',25,47],['process','Campaign board','Inspect the six-stage campaign method','clipboard',76,43],['practice-review','Training record','Review your solved decisions','chart',50,55]],projects:[['gallery','Campaign exhibits','Inspect original artwork and captions','gallery',23,46],['archive','Archive desk','Browse all original materials here','book',78,46],['cases','Case-file desk','Explore briefs, execution and evidence','briefcase',50,55]],results:[['awards','Achievement display','See the reported outcome summary','trophy',25,44],['evidence','Evidence terminal','Inspect source and attribution for each result','chart',77,47],['career-record','Career record','Read company and role context here','briefcase',50,54]],tools:[['equipment','Equipment bench','Inspect platforms by function','tools',24,46],['tool-plan','Campaign workstation','Choose tools for your goal','target',77,46],['tool-review','Execution brief','Review your saved toolkit','clipboard',50,55]],contact:[['reception','Reception desk','Build and review a campaign inquiry','mail',24,46],['journal','Mission board','Review the active client mission','clipboard',77,46],['next-steps','Next-step ledger','Review badges, résumé and contact actions','file',50,55]]};
items.about.push(['collection','Collection shelf','Inspect saved concepts, favorites and explorer gear','book',16,70]);items.skills.push(['sandbox','Budget sandbox','Allocate fictional planning points','chart',16,70]);items.projects.push(['assembly','Creative assembly desk','Build a live campaign concept','gallery',16,70]);items.results.push(['constraints','Constraint challenge','Try an optional campaign constraint','target',16,70]);items.contact.push(['client-inbox','Client replies','Respond to a simulated client update','mail',16,70]);
for(const room of ['projects','skills','results'])items[room].push(['cafe-room','Café Launch', 'Continue the café quest', 'target',34,68]);
items.projects.push(['wall','Display wall','Arrange real work on the gallery wall','gallery',66,70]);
items.projects.push(['scout','Scout’s First Find','Compare two real Chainsmoker BBQ posters','target',50,70]);
items.tools.push(['workbench','Workflow bench','Build and run a sample lead workflow','tools',66,70]);
let pos={x:50,y:83},keys=new Set(),target=null,nearest=null,last=0,dir='back',openScene='',returnFocus;
const held=k=>keys.has(k)||walker.keys.has(k);
$('.joystick').addEventListener('pointerdown',()=>{if(items[current])target=null});
const hud=document.createElement('div');hud.className='room-play-hud';hud.innerHTML='<strong id="roomLocation"></strong><span>Walk with WASD / arrows · Click the floor to move</span><button id="roomInspect" hidden></button><button id="roomExit">Leave building</button>';document.body.append(hud);
const inspect=document.createElement('dialog');inspect.className='room-content-dialog room-dossier';inspect.innerHTML='<button class="room-content-close" aria-label="Close inspection">×</button><div class="room-content-body"></div>';document.body.append(inspect);let borrowed,home;
function dismiss(){inspect.close();if(borrowed&&home)home.append(borrowed);borrowed=null;home=null;keys.clear();target=null;returnFocus?.focus?.({preventScroll:true})}
inspect.querySelector('button').onclick=dismiss;inspect.addEventListener('cancel',e=>{e.preventDefault();dismiss()});inspect.addEventListener('click',e=>{if(e.target===inspect)dismiss()});
function dossier(title,html){returnFocus=document.activeElement;const body=inspect.querySelector('.room-content-body');body.innerHTML=`<article class="room-dossier-card"><span class="kicker">${JLRooms[current].name} · ${JLRooms[current].purpose}</span><h2 id="roomDossierTitle">${title}</h2>${html}</article>`;inspect.setAttribute('aria-labelledby','roomDossierTitle');if(!inspect.open)inspect.showModal();inspect.querySelector('button').focus();keys.clear()}
function clone(selector){return $(selector)?.outerHTML||'<p>This record is unavailable.</p>'}
function careerRows(){return [...document.querySelectorAll('[data-id="experience"] .career-row')]}
function careerRecord(){const arena=current==='results';const rows=careerRows().map(row=>{const copy=row.cloneNode(true);if(arena)copy.querySelectorAll('ul').forEach(n=>n.remove());return copy.outerHTML}).join('');dossier(arena?'Career record':'Career timeline',`<p>${arena?'Company, role, dates and engagement references for reading the outcome records. Responsibilities and accomplishments are explored separately in Justine’s Lab.':'Explore the six engagements, responsibilities and reported accomplishments.'} This inspection stays inside ${JLRooms[current].name}.</p>${arena?'<p>The 75% recruitment result belongs to W. Bridges; the 120K+ micro-influencer figure belongs to the hospitality engagement. The 3× engagement and 30% automotive summaries do not identify exact company/measurement windows here; those associations remain unassigned.</p>':''}<div class="dossier-career">${rows}</div>${arena?'<button data-room-travel="experience">Visit Justine’s Lab for full responsibilities →</button>':''}`)}
function engagement(index){const rows=careerRows();if(index===undefined){dossier('Engagement files',`<p>Select a role to inspect its responsibilities and reported accomplishments.</p><div class="dossier-options">${rows.map((r,i)=>`<button data-engagement="${i}">${esc(r.querySelector('h3')?.textContent)}<small>${esc(r.querySelector('time')?.textContent)}</small></button>`).join('')}</div>`)}else dossier('Engagement record',rows[index].outerHTML+'<button data-dossier-action="engagement">Back to engagement files</button>')}
const outcomes=[{name:'75% · applications and walk-ins',role:'W. Bridges Manpower Corporation · Head of Marketing & Creatives · Feb–Aug 2025',context:'Reported growth in verified applications and candidate walk-ins during peak hiring periods.',limit:'Engagement-level résumé report; not an individual ad attribution or forecast.'},{name:'3× · social engagement',role:'Company and measurement period are not identified in the supplied summary.',context:'The existing results summary associates this with audience-led short-form content.',limit:'Baseline, reporting window and supporting analytics export are unavailable here. Do not assign this number to a particular employer.'},{name:'120K+ · organic views',role:'Chainsmoker BBQ & Sweet Heart Café · Marketing Manager · Aug 2025–Aug 2026',context:'Reported organic views per micro-influencer campaign in the hospitality engagement.',limit:'Résumé-reported campaign figure; not a guarantee for an individual creative or new campaign.'},{name:'30% · traffic and inquiries',role:'Automotive campaign context; exact company and comparison window are not identified in this summary.',context:'Reported improvement in showroom traffic and inbound automotive inquiries.',limit:'The original measurement report is not supplied. The career record shows the automotive roles without assigning this figure to a specific one.'}];
function evidence(i){if(i===undefined){dossier('Evidence terminal',`<p>Choose an outcome to inspect its context and source limits.</p><div class="dossier-options">${outcomes.map((o,i)=>`<button data-evidence="${i}">${esc(o.name)}</button>`).join('')}</div>`)}else{const o=outcomes[i];dossier(o.name,`<h3>Professional context</h3><p>${esc(o.role)}</p><h3>What is reported</h3><p>${o.context}</p><h3>Source and limits</h3><p>Source: the existing portfolio and supplied résumé.</p><p>${o.limit}</p><button data-dossier-action="evidence">Back to outcome records</button>`)}}
const platforms={Meta:'Audience and creative testing',Google:'Search intent and acquisition',LinkedIn:'Professional audience acquisition',HubSpot:'Lead routing and nurture',Zapier:'Workflow connections',GA4:'Conversion measurement',GTM:'Event tagging',Canva:'Creative production',WordPress:'Campaign landing pages',Notion:'Publishing and execution planning'};
let toolkit;try{toolkit=JSON.parse(localStorage.getItem('jlToolkit')||'null')}catch{toolkit=null}
function toolPlan(){dossier('Build your execution toolkit',`<p>Select a goal and the platforms you would use. This is a planning exercise, not a live integration.</p><form id="roomToolkit"><fieldset class="tool-goals"><legend>Campaign goal</legend>${["Qualified leads","Visits and orders","Brand consistency"].map((goal,i)=>`<label class="tool-goal"><input type="radio" name="goal" value="${goal}" required ${(toolkit?.goal||"Qualified leads")===goal?"checked":""}>${JLIcon(["target","chart","profile"][i])}<span>${goal}</span></label>`).join("")}</fieldset><fieldset><legend>Choose at least one platform</legend>${Object.entries(platforms).map(([id,use])=>`<label class="tool-choice"><input type="checkbox" name="platform" value="${id}" ${toolkit?.platforms?.includes(id)?'checked':''}><span><strong>${id}</strong> · ${use}</span></label>`).join('')}</fieldset><p id="toolkitError" role="alert"></p><button type="submit">Save my execution brief</button></form>`)}
function toolReview(){dossier('Your execution brief',toolkit?`<h3>${esc(toolkit.goal)}</h3><ul>${toolkit.platforms.map(id=>`<li><strong>${id}</strong> — ${platforms[id]}</li>`).join('')}</ul><p>These selections are saved on this device. Platform choice should be assessed against your audience, budget, measurement and follow-up needs.</p><button data-dossier-action="tool-plan">Revise toolkit</button>`:'<p>You have not selected a toolkit yet. Use the Campaign Workstation to choose your goal and supporting platforms.</p><button data-dossier-action="tool-plan">Build my toolkit</button>')}
function practiceReview(){const titles=['Qualified lead acquisition','Weekday restaurant visits','Consistent brand messaging'];dossier('Your warm-up training record',`<p>${JLCampaign.count()}/3 warm-up decisions solved. This is the same practice record used in the journal, passport and activity badges.</p><ol>${titles.map((title,i)=>`<li>${title}: <strong>${JLCampaign.state.solved.includes(i)?'Solved':'Ready to practise'}</strong></li>`).join('')}</ol><button data-dossier-action="practice">Continue campaign practice</button>`)}
function openPortfolio(view){dismiss();window.dispatchEvent(new CustomEvent('jl-portfolio-open',{detail:view}))}
function showContent(){const scene=$(`.scene[data-id="${current}"]`),card=scene.querySelector('.content-card');returnFocus=document.activeElement;home=card.parentElement;borrowed=card;inspect.querySelector('.room-content-body').replaceChildren(card);const h=card.querySelector('h2');if(h)inspect.setAttribute('aria-labelledby',h.id);inspect.showModal();inspect.querySelector('button').focus()}
window.addEventListener('jl-room-action',e=>{if(items[current])act(e.detail)});
function act(id=nearest?.[0]){if(!id)return;
if(['cafe-room','wall','workbench','scout'].includes(id)){dismiss();window.JLTownPlay?.open(id);return}
if(['collection','sandbox','assembly','constraints','client-inbox'].includes(id)){dismiss();window.dispatchEvent(new CustomEvent('jl-playground-open',{detail:({'collection':'shelf','sandbox':'budget','assembly':'studio','constraints':'challenge','client-inbox':'reply'})[id]}));return}
if(id==='strategy')dossier('How I approach the work','<p>I connect strategy, creative execution, paid acquisition and marketing operations into campaigns teams can execute and measure.</p><ol><li>Clarify the business objective, audience and constraints.</li><li>Connect the offer, creative and next customer action.</li><li>Prepare tracking and a practical sales handoff.</li><li>Use reported performance to decide what to refine.</li></ol><p>For the complete six-stage method, explicitly visit the Marketing Gym.</p><button data-room-travel="skills">Visit Marketing Gym →</button>');
else if(id==='profile')dossier('Meet Justine Inacay',clone('[data-id="about"] .profile-card')+'<p>Marketing & Growth Strategist · Metro Manila, Philippines.</p><p>Experience across recruitment, hospitality, automotive, retail and lifestyle brands, through leadership, contractual work and independent consulting.</p>');
else if(id==='resume'){const a=document.createElement('a');a.href='assets/downloads/Justine-Inacay-Resume.docx';a.download='Justine-Inacay-Resume.docx';a.click()}
else if(id==='career'||id==='career-record')careerRecord();
else if(id==='engagement')engagement();
else if(id==='methods')dossier('Reading the career evidence','<h3>Engagement types</h3><p>The career wall distinguishes full-time leadership, contractual work and freelance consulting. Overlapping dates describe the engagements listed in the résumé.</p><h3>How to read results</h3><p>Reported outcomes describe engagement-level work. They do not independently verify sole attribution, a controlled test, or a forecast for future clients.</p><p>For individual outcome records, use the Campaign Arena.</p><button data-room-travel="results">Visit Campaign Arena →</button>');
else if(id==='practice'){dismiss();if(window.JLJourney?.active())window.JLJourney.openStage('plan');else window.dispatchEvent(new CustomEvent('jl-campaign-open'))}
else if(id==='practice-review')practiceReview();
else if(id==='process')dossier('The campaign method',clone('[data-id="skills"] .power-grid'));
else if(id==='gallery')showContent();
else if(id==='archive')showContent();
else if(id==='cases')openPortfolio('route');
else if(id==='awards')dossier('Reported outcome summary',clone('[data-id="results"] .results-list')+'<p>These are existing résumé-reported outcomes. Inspect the Evidence Terminal for source and attribution limits.</p>');
else if(id==='evidence')evidence();
else if(id==='equipment')dossier('Platforms by execution function',clone('[data-id="tools"] .tool-groups'));
else if(id==='tool-plan')toolPlan();
else if(id==='tool-review')toolReview();
else if(id==='reception')openPortfolio('inquiry');
else if(id==='journal'){dismiss();$('.adventure-toolbar [data-game="journal"]').click()}
else if(id==='next-steps')openPortfolio('finish');
}
inspect.addEventListener('click',e=>{const b=e.target.closest('[data-dossier-action],[data-engagement],[data-evidence],[data-room-travel]');if(!b)return;if(b.dataset.engagement!==undefined)engagement(Number(b.dataset.engagement));else if(b.dataset.evidence!==undefined)evidence(Number(b.dataset.evidence));else if(b.dataset.roomTravel){dismiss();showScene(b.dataset.roomTravel)}else act(b.dataset.dossierAction)});
inspect.addEventListener('submit',e=>{if(e.target.id!=='roomToolkit')return;e.preventDefault();const form=new FormData(e.target),selected=form.getAll('platform');if(!selected.length){$('#toolkitError').textContent='Choose at least one platform before saving.';return}toolkit={goal:form.get('goal'),platforms:selected};localStorage.setItem('jlToolkit',JSON.stringify(toolkit));window.dispatchEvent(new CustomEvent('jl-toolkit-saved',{detail:toolkit}));toolReview()});
// Floor footprints and BFS routes keep feet clear of desks/display bases.
const footprints={about:[[12,52,36,59],[71,52,87,55]],experience:[[12,52,35,55],[71,52,88,57]],skills:[[13,52,35,56],[70,52,88,54]],projects:[[12,52,33,55],[72,52,88,55]],results:[[12,52,35,55],[71,52,88,56]],tools:[[12,52,34,55],[71,52,88,55]],contact:[[12,52,34,55],[71,52,88,55]]};
const blocked=(x,y)=>x<10||x>90||y<52||y>85||(footprints[current]||[]).some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d);
function pathTo(x,y) {
  const goal = [Math.max(10,Math.min(90,x)), Math.max(52,Math.min(85,y))];
  return findWalkPath([pos.x,pos.y],goal,blocked);
}
function approach(item){const goal={x:item[4],y:Math.max(60,item[5]+11)};const route=pathTo(goal.x,goal.y);target=route.length?{route,item}:null}
const roomSizes=new WeakMap();
const roomResize=new ResizeObserver(entries=>{
  for(const entry of entries)roomSizes.set(entry.target,entry.contentRect);
});
function setup(id){if(!items[id]){document.body.classList.remove('inside-playable');target=null;nearest=null;openScene='';keys.clear();$('#roomInspect').hidden=true;return}document.body.classList.add('inside-playable');if(openScene!==id){pos={x:50,y:83};target=null;nearest=null;openScene=id}$('#roomLocation').textContent=JLRooms[id].name;const scene=$(`.scene[data-id="${id}"]`);if(scene.querySelector('.room-world'))return;const world=document.createElement('div');world.className='room-world';world.innerHTML=items[id].map(i=>`<button class="room-object" style="left:${i[4]}%;top:${Math.max(27,i[5]-9)}%" data-object="${i[0]}" aria-label="${i[1]}"><span class="object-marker">${JLIcon(i[3])}</span><span class="marker-tooltip"><strong>${i[1]}</strong><small>${i[2]}</small><span class="marker-action">Click to approach · E to inspect</span></span></button>`).join('')+'<span class="room-player" role="img" aria-label="Your explorer inside the room"></span><button class="room-exit-object">Exit to JL Town ↓</button>';const help=document.createElement('div');help.className='room-help';help.innerHTML='<strong>'+JLRooms[id].name+'</strong>'+JLRooms[id].purpose+'<br>Click a marker to approach · E to inspect';world.append(help);scene.append(world);roomResize.observe(world);world.querySelectorAll('[data-object]').forEach(b=>b.onclick=()=>{const item=items[id].find(i=>i[0]===b.dataset.object);if(nearest===item)act(item[0]);else approach(item)});world.querySelector('.room-exit-object').onclick=()=>showScene('hub');world.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=world.getBoundingClientRect();const route=pathTo((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);target=route.length?{route}:null})}
window.addEventListener('jl-scene',e=>{if(inspect.open)dismiss();setup(e.detail)});$('#roomExit').onclick=()=>showScene('hub');$('#roomInspect').onclick=()=>act();
document.addEventListener('keydown',e=>{if(!items[current]||document.querySelector('dialog[open]')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k);target=null}if(k==='e'||k==='enter'&&!e.target.closest('button,a')){e.preventDefault();act()}},true);window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-move]').forEach(b=>{b.addEventListener('pointerdown',()=>{if(items[current]){keys.add(b.dataset.move);target=null}});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>keys.delete(b.dataset.move))});$('.touch-controls [data-game="interact"]').addEventListener('click',()=>{if(items[current])act()});
let lastMarkerUpdate=0;
function loop(t) {
  const dt=last?Math.min((t-last)/1000,.085):0;
  last=t;
  if(items[current]&&!document.hidden){
    const world=$(`.scene[data-id="${current}"] .room-world`);
    const img=world?.querySelector('.room-player'),size=roomSizes.get(world);
    if(img&&size){
      const x=pos.x,y=pos.y;
      if(!document.querySelector('dialog[open]')){
        const keyX=Number(held('d')||held('arrowright'))-Number(held('a')||held('arrowleft'));
        const keyY=Number(held('s')||held('arrowdown'))-Number(held('w')||held('arrowup'));
        const dx=keyX||keyY?keyX:walker.stickX,dy=keyX||keyY?keyY:walker.stickY;
        if(target?.route.length)advanceRoute(pos,target.route,20*dt,blocked);
        else if(dx||dy){
          const speed=20*dt/Math.max(1,Math.hypot(dx,dy));
          moveOnFloor(pos,dx*speed,dy*speed,blocked);
        }
        if(target&&!target.route.length)target=null;
      }
      const dx=pos.x-x,dy=pos.y-y;
      if(dx||dy)dir=walkFacing(dx*size.width,dy*size.height,dir);
      const translation=`${pos.x*size.width/100}px ${pos.y*size.height/100}px`;
      if(img.style.translate!==translation)img.style.translate=translation;
      JLCharacters.walk(img,state.avatar,dir,Math.hypot(dx*size.width,dy*size.height)/100);
      if(t-lastMarkerUpdate>=60){
        lastMarkerUpdate=t;
        const distance=item=>Math.hypot(item[4]-pos.x,Math.max(60,item[5]+11)-pos.y);
        nearest=items[current].filter(item=>distance(item)<6).sort((a,b)=>distance(a)-distance(b))[0];
        world.querySelectorAll('.room-object').forEach(el=>{
          const near=nearest?.[0]===el.dataset.object;
          el.classList.toggle('within-reach',near);
          const action=el.querySelector('.marker-action'),text=near?'E / Enter · Inspect':'Click to approach';
          if(action.textContent!==text)action.textContent=text;
        });
        const button=$('#roomInspect'),text=nearest?'E · '+nearest[1]:'';
        if(button.hidden===!!nearest)button.hidden=!nearest;
        if(button.textContent!==text)button.textContent=text;
      }
    }
  }
  requestAnimationFrame(loop);
}
setup(current);
requestAnimationFrame(loop);
document.addEventListener('click',e=>{if(e.target.closest('[data-room]'))setTimeout(()=>{if(items[current])act(items[current][0][0])},30)});
})();
