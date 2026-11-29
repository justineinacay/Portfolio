/* Direct reading reuses the original portfolio nodes and restores them on close. */
(()=>{
const sections=[['about','About','profile'],['experience','Experience','briefcase'],['skills','Skills','target'],['projects','Projects','gallery'],['results','Results','chart'],['tools','Tools','tools'],['contact','Contact','mail']];
const buttons=()=>sections.map(([id,label,icon])=>`<button type="button" data-read-section="${id}">${JLIcon(icon)}<span>${label}</span></button>`).join('');
const dock=document.createElement('nav');dock.className='portfolio-float-dock';dock.setAttribute('aria-label','Read portfolio directly');dock.innerHTML='<span class="portfolio-dock-label">Portfolio</span>'+buttons();document.body.append(dock);
const mobile=document.createElement('button');mobile.type='button';mobile.className='portfolio-float-toggle';mobile.innerHTML=JLIcon('gallery')+'<span>Portfolio</span>';mobile.setAttribute('aria-haspopup','dialog');mobile.setAttribute('aria-label','Open portfolio sections directly');document.body.append(mobile);
// The board is replaced by the professional shortcuts; controls remain available in Journey.
const sign=document.querySelector('[data-npc=sign]');if(sign){sign.hidden=true;sign.setAttribute('aria-hidden','true')}
const dialog=document.createElement('dialog');dialog.className='portfolio-reader';dialog.setAttribute('aria-labelledby','portfolioReaderHeading');dialog.innerHTML='<header class="portfolio-reader-header"><div><small>JUSTINE INACAY</small><h2 id="portfolioReaderHeading">Portfolio</h2></div><button type="button" class="portfolio-reader-close" aria-label="Close portfolio">×</button></header><nav class="portfolio-reader-tabs" aria-label="Portfolio sections">'+buttons()+'</nav><div class="portfolio-reader-content"></div>';document.body.append(dialog);
let borrowed=null,marker=null,focus=null,active='about';
function restore(){if(borrowed&&marker?.parentNode)marker.replaceWith(borrowed);borrowed=null;marker=null}
function close(){dialog.close();restore();walker.keys.clear();focus?.isConnected&&focus.focus({preventScroll:true})}
function open(id='about'){
 if(!sections.some(s=>s[0]===id))return;
 if(!dialog.open){focus=document.activeElement;cancelJourney();walker.keys.clear();for(const d of document.querySelectorAll('dialog[open]')){const b=d.querySelector('.room-content-close,.dialog-close');if(b)b.click();else d.close()}}
 restore();const card=document.querySelector(`.scene[data-id="${id}"] .content-card`);if(!card)return;active=id;borrowed=card;marker=document.createComment('Portfolio section home');card.before(marker);dialog.querySelector('.portfolio-reader-content').replaceChildren(card);
 dialog.querySelector('h2').textContent=sections.find(s=>s[0]===id)[1];dialog.querySelectorAll('[data-read-section]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.readSection===id)));
 state.visited.add(id);localStorage.setItem('jlVisited',JSON.stringify([...state.visited]));updateProgress();
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;dialog.querySelector('.portfolio-reader-close').focus({preventScroll:true});
 window.dispatchEvent(new CustomEvent('jl-portfolio-read',{detail:id}));
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-read-section]');if(b)open(b.dataset.readSection)});mobile.onclick=()=>open(active);dialog.querySelector('.portfolio-reader-close').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('close',()=>{if(!dialog.open)restore()});
// Restore borrowed source before launching an existing workflow that reads those nodes.
dialog.addEventListener('click',e=>{if(e.target.closest('[data-path],[data-plus],[data-journey],[data-room-travel],[data-game],[data-scene-link],[data-room],[data-visit]')){dialog.close();restore()}},true);
window.addEventListener('keydown',e=>{if(dialog.open&&e.key==='Escape'&&![...document.querySelectorAll('dialog[open]')].some(d=>d!==dialog)){e.preventDefault();e.stopImmediatePropagation();close()}},true);
document.addEventListener('click',e=>{if(dialog.open&&!dialog.contains(e.target)&&e.target.closest('[data-scene-link],[data-room],[data-visit],[data-room-travel],[data-launch],[data-ui]'))close()},true);
window.addEventListener('jl-scene',()=>{if(dialog.open)close()});window.JLPortfolio={open,close,state:()=>({open:dialog.open,section:active,borrowed:!!borrowed})};
})();
