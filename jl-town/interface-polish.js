/* A single navigation strip and contextual interactions, preserving legacy action handlers. */
(()=>{
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toolbar=document.querySelector('.adventure-toolbar'),bar=document.querySelector('.topbar');
const controls=document.createElement('div');controls.className='compact-controls';controls.innerHTML='<button data-ui="journey">'+JLIcon('book')+'<span>Journey</span></button>';
for(const [selector,label,icon]of [['[data-plus="passport"]','Passport','profile'],['[data-game="audio"]','Sound','sound']]){const b=toolbar.querySelector(selector);b.innerHTML=(icon==='sound'?'<svg class="jl-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM17 8a6 6 0 0 1 0 8M20 5a10 10 0 0 1 0 14"/></svg>':JLIcon(icon))+'<span>'+label+'</span>';b.setAttribute('aria-label',label);controls.append(b)}bar.querySelector('.nav-scroll').after(controls);
const d=document.createElement('dialog');d.className='navigation-dialog';d.innerHTML='<button class="dialog-close" aria-label="Close journey">×</button><div class="navigation-body"></div>';document.body.append(d);let back;
function close(){d.close();back?.isConnected&&back.focus({preventScroll:true})}
function dismissOthers(){for(const dialog of document.querySelectorAll('dialog[open]')){if(dialog===d)continue;const close=dialog.querySelector('.room-content-close,.dialog-close,#missionClose');if(close)close.click();else dialog.close()}}
function campaign(){const {record:r,spec:s}=window.JLJourney.snapshot();if(!r)return{title:'Choose your first client brief',caption:'A five-stage practice campaign across JL Town.',button:'Start a campaign',next:'Choose a client brief',done:false};const phases=[['plan','Plan the audience and offer'],['creative','Choose campaign materials'],['toolkit','Equip the campaign tools'],['review','Defend your campaign decisions']];const pending=phases.find(([id])=>!r[id]);return{title:s.title,caption:(pending?'Next: '+pending[1]:'Completed · 5/5 stages')+' · Fictional practice',button:pending?'Continue campaign':'Review completed campaign',next:pending?pending[1]:'Campaign complete · Review your debrief',done:!pending}}
function followupCard(){
  const {next,found,total}=window.JLFollowups.journalSummary();
  return `<section class="journey-feature journey-followups">
    <span>${JLIcon('book')}</span>
    <div>
      <small>FOLLOW-UP QUESTS</small>
      <h3>${next?esc(next.title):'Quest journal'}</h3>
      <p>${next?`Next stop · ${esc(next.room)}`:`${found} of ${total} endings discovered`}</p>
      <div class="journey-card-actions">
        ${next?`<button type="button" data-followup-view="${esc(next.id)}">Resume quest →</button>`:''}
        <button type="button" data-followups>${next?'View quest journal':'Open quest journal →'}</button>
      </div>
    </div>
  </section>`;
}
function journey(){
  back=document.activeElement;
  cancelJourney();
  dismissOthers();
  const c=campaign();
  d.querySelector('.navigation-body').innerHTML=`
    <span class="kicker">JL Town</span><h2>Your journey</h2>
    <div class="journey-feature-grid">
      <section class="journey-feature">
        <span>${JLIcon(c.done?'trophy':'target')}</span>
        <div><small>${c.done?'CAMPAIGN COMPLETE':'YOUR CAMPAIGN'}</small>
          <h3>${esc(c.title)}</h3><p>${esc(c.caption)}</p>
          <button data-launch="campaign">${c.button} →</button>
        </div>
      </section>
      ${followupCard()}
    </div>
    <div class="journey-sections">
      <section>
        <h3>Explore the portfolio</h3>
        <p>Jump to a room or follow a three-room route.</p>
        <div class="room-directory">${Object.entries(JLRooms).map(([id,r])=>`<button data-nav-room="${id}">${JLIcon({about:'profile',experience:'briefcase',skills:'target',projects:'gallery',results:'trophy',tools:'tools',contact:'mail'}[id])}<span>${r.name}</span></button>`).join('')}</div>
        <button class="text-action" data-launch="routes">See exploration routes →</button>
      </section>
      <section>
        <h3>Your adventure</h3>
        <div class="journey-utilities">
          <button data-launch="shelf">Collection shelf</button>
          <button data-launch="playground">Campaign playground</button>
          <button data-launch="recap">Journey recap</button>
          <button data-launch="guide">Controls &amp; town guide</button>
        </div>
        <details><summary>Professional shortcuts</summary>
          <div class="journey-utilities">
            <button data-launch="quick">Quick portfolio</button>
            <button data-launch="route">Plan a portfolio route</button>
            <button data-launch="inquiry">Prepare an inquiry</button>
          </div>
        </details>
      </section>
    </div>`;
  d.showModal();
  d.scrollTop=0;
  d.querySelector('.dialog-close').focus();
}
window.addEventListener('keydown',e=>{if(d.open){e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close()}}},true);
d.querySelector('.dialog-close').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close()});
const launch={campaign:()=>toolbar.querySelector('[data-journey="board"]').click(),routes:()=>toolbar.querySelector('[data-game="journal"]').click(),shelf:()=>window.dispatchEvent(new CustomEvent('jl-playground-open',{detail:'shelf'})),playground:()=>window.dispatchEvent(new CustomEvent('jl-playground-open',{detail:'hub'})),recap:()=>document.querySelector('[data-plus="recap"]')?.click(),guide:()=>window.dispatchEvent(new CustomEvent('jl-talk',{detail:'sign'})),quick:()=>toolbar.querySelector('[data-path="quick"]').click(),route:()=>window.dispatchEvent(new CustomEvent('jl-portfolio-open',{detail:'route'})),inquiry:()=>window.dispatchEvent(new CustomEvent('jl-portfolio-open',{detail:'inquiry'}))};
// A permanent bridge retains recap access even before an NPC has rendered its shortcuts.
const recap=document.createElement('button');recap.hidden=true;recap.dataset.plus='recap';document.body.append(recap);
document.addEventListener('click',e=>{const b=e.target.closest('[data-ui],[data-launch],[data-nav-room]');if(!b)return;if(b.dataset.ui==='journey'){journey();return}close();if(b.dataset.navRoom){showScene(b.dataset.navRoom);return}launch[b.dataset.launch]?.()});
const objective=document.createElement('button');objective.className='compact-objective';objective.dataset.ui='journey';document.body.append(objective);
function update(){const c=campaign(),text=c.next;if(objective.dataset.copy!==text){objective.innerHTML=JLIcon(c.done?'check':'target')+'<span><small>'+ (c.done?'COMPLETED CAMPAIGN':'NEXT OBJECTIVE')+'</small>'+esc(text)+'</span><b aria-hidden="true">→</b>';objective.dataset.copy=text}}
window.addEventListener('jl-journey-progress',update);window.addEventListener('jl-scene',update);update();
})();
