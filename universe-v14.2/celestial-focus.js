(()=>{'use strict';
const $=id=>document.getElementById(id),shell=$('shell'),panel=$('storyPanel'),chat=$('chatPanel');
if(!shell||!panel||!chat)return;
const title=$('panelTitle'),top=panel.querySelector('.story-topline'),back=$('v36DivisionBack'),related=panel.querySelector('.story-related'),end=panel.querySelector('.story-end');
if(back)top.prepend(back);
const make=(id,text,action)=>{const b=document.createElement('button');b.id=id;b.type='button';b.textContent=text;b.onclick=action;return b};
const ask=make('v39Ask','Ask Orbit',()=>{window.JL_V32_OPEN_ORBIT?.();$('chatQuestion').focus({preventScroll:true})});end.prepend(ask);
const details=make('v39Details','Back to details',()=>{$('closeChat').click();$('closeStory').focus({preventScroll:true})});top.prepend(details);
const toggle=make('v39Related','Related stars',()=>{const open=panel.dataset.v39Related!=='open';panel.dataset.v39Related=open?'open':'closed';toggle.setAttribute('aria-expanded',String(open))});
toggle.className='v39-related-toggle';toggle.setAttribute('aria-controls','panelFacts');related.prepend(toggle);toggle.hidden=true;
let previous=null;
function sync(){
 const c=window.JL_V11_CONTEXT?.getState?.(),id=!panel.hidden?c?.selected:null;
 if(!id){delete shell.dataset.v39Selected;previous=null;document.querySelectorAll('.v39-current').forEach(el=>el.classList.remove('v39-current'));return}
 shell.dataset.v39Selected=id;
 const group=id===c.region;panel.dataset.v39Kind=group?'division':'detail';
 if(id!==previous){
  previous=id;
  panel.dataset.v39Related=group?'open':'closed';toggle.hidden=group;toggle.setAttribute('aria-expanded',String(group));
  panel.scrollTop=0;
  for(const el of [panel.querySelector('.v15-panel-heading'),$('panelSummary'),related]){
   el.classList.remove('v39-content-in');void el.offsetWidth;el.classList.add('v39-content-in')
  }
  document.querySelectorAll('#labels :is(.anchor-label,.project-label,.brand-label)').forEach(el=>el.classList.toggle('v39-current',[el.dataset.id,el.dataset.project,el.dataset.brand].includes(id)));
 }
 ask.setAttribute('aria-label','Ask Orbit about '+title.textContent);
 $('chatQuestion').placeholder=chat.hidden?'Ask Orbit about '+title.textContent+'…':'Ask Orbit…';
}
new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(sync).observe(title,{childList:true,characterData:true,subtree:true});
new MutationObserver(sync).observe(chat,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('jl:universe-context',sync);
sync();
})();
