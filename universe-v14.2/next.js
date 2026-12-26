/* Portfolio evolution: actions, recruiter view, public previews, aggregate activity. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),data=window.JL_V9_DATA;
const records=new Map([...data.groups,...data.projects,...data.brands,...data.facts].map(r=>[r.id,r]));
const ORIGIN='https://jl-universe-orbit-ai.collectives-preview-justine.workers.dev';
const normalized=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const aliases={'project-nexus':['nexus'],'project-constellation':['constellation hq','constellation ai agents hq','constellation'],'project-atmosphere-sdk':['atmosphere'],'brand-kovatron':['kovatron'],'brand-chainsmoker':['chainsmoker'],'brand-remoteline':['remote line','remoteline'],'brand-autohub':['autohub','suzuki','mg'],'brand-autoflare':['autoflare','jetour','dongfeng'],'job':['job collectives'],'code':['code collectives'],'creative':['creative collectives'],'civic':['civic collectives'],'corporate':['corporate','corporate experience'],'orbit':['orbit']};
function match(name){let n=normalized(name).replace(/^(the |a |an )/,'').replace(/ please$/,'');return [...records.values()].find(r=>[normalized(r.title),...(aliases[r.id]||[])].includes(n));}
const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const btn=(txt,fn,cls='jl19-button')=>{const b=mk('button',cls,txt);b.type='button';b.onclick=fn;return b};
const link=(txt,url,cls='jl19-button')=>{const a=mk('a',cls,txt);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
function navigate(id){
 if(!records.has(id))return false;
 $('closeChat')?.click();
 if($('v14Atlas')?.open)$('v14Atlas').close();
 if(id==='project-constellation'){window.JLLaunchConstellation?.();return true}
 if(window.JL_V9_READY&&window.JL_V14_SELECT){window.JL_V14_SELECT(id);return true}
 window.JL_V14_ATLAS?.showRecord(id);return true;
}
function command(question){
 const q=normalized(question);
 if(/^(?:open|show|start|enter) (?:the )?(?:career|recruiter)(?: mode| view| overview)?$/.test(q))return {answer:'Here is Justine’s career overview, with his experience, credentials and résumé.',ids:[],career:true};
 if(/^(?:go|take me|return|navigate) (?:to )?(?:the )?(?:home|overview|galaxy|universe)$/.test(q))return {answer:'Let’s return to the wider universe.',ids:[],overview:true};
 const m=q.match(/^(?:take me to|go to|navigate to|locate|find|visit|open|show me) (.+)$/);
 const r=m&&match(m[1]);if(!r)return null;
 return {answer:'Let’s explore '+r.title+'.',ids:[r.id],navigate:r.id};
}
function perform(result){if(result.career){$('closeChat')?.click();career();return}if(result.overview){$('closeChat')?.click();window.JL_V11_DIAGNOSTICS?.overview?.();return}if(result.navigate)navigate(result.navigate)}
// No visitor ID, fingerprints, IP addresses, questions or form contents are stored.
// Browser session deduplication; respect Do Not Track / Global Privacy Control.
const seen=new Set();const key='portfolio.activity.optout';
const preferredOff=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
function permitted(){try{return !preferredOff()&&localStorage.getItem(key)!=='1'}catch{return false}}
function track(event,target='portfolio'){
 if(true||!permitted()||!['visit','story','journey','website','preview','resume','inquiry'].includes(event))return;
 if(!records.has(target)&&!['portfolio','career','client','partner','explorer'].includes(target))return;
 let k=event+':'+target;
 if(seen.has(k))return;try{if(sessionStorage.getItem('jl19:'+k))return;sessionStorage.setItem('jl19:'+k,'1')}catch{}
 seen.add(k);
 fetch(ORIGIN+'/event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event,target}),credentials:'omit',keepalive:true,cache:'no-store'}).catch(()=>{});
}
function career(){
 const atlas=window.JL_V14_ATLAS;if(!atlas)return;
 atlas.open();const browse=$('v14Browse');if(!browse)return;
 let pane=$('jl19Career');if(!pane){pane=mk('section','jl19-career');pane.id='jl19Career';browse.prepend(pane)}
 pane.replaceChildren();
 const back=btn('‹ All journeys',()=>{pane.hidden=true;[...browse.children].forEach(x=>{if(x!==pane)x.hidden=false});atlas.open()});
 const head=mk('div','jl19-career-head');head.append(mk('h1','','Justine Inacay'),mk('p','',data.role),mk('p','jl19-muted','Professional experience and selected work.'));
 const buttons=mk('div','jl19-actions');buttons.append(link('Download résumé','../assets/Justine_Inacay_Resume.pdf'),link('Professional portfolio','../portfolio.html'),btn('Guided career journey',()=>{pane.hidden=true;[...browse.children].forEach(x=>{if(x!==pane)x.hidden=false});atlas.startRoute('career')}));
 buttons.firstElementChild.setAttribute('download','');buttons.firstElementChild.addEventListener('click',()=>track('resume','career'));
 head.append(buttons);pane.append(back,head,mk('h2','','Experience'));
 const list=mk('div','jl19-career-list');
 for(const r of data.brands){const item=btn('',()=>{pane.hidden=true;[...browse.children].forEach(x=>{if(x!==pane)x.hidden=false});atlas.showRecord(r.id)},'jl19-career-item');item.append(mk('strong','',r.title),mk('span','',r.role),mk('small','',r.period));list.append(item)}
 pane.append(list,mk('h2','','Credentials'),mk('p','',data.facts.find(x=>/education/i.test(x.title))?.description||'See the résumé for education and credentials.'),link('Contact Justine','mailto:'+data.email));
 [...browse.children].forEach(x=>{if(x!==pane)x.hidden=true});pane.hidden=false;$('v14Atlas').scrollTop=0;track('journey','career');
}
function preview(id,src,url){
 const r=records.get(id);if(!r||typeof src!=='string'||!src.startsWith('./media/previews/'))return;
 let dialog=$('jl19Preview');if(!dialog){dialog=mk('dialog','jl19-preview-dialog');dialog.id='jl19Preview';dialog.setAttribute('aria-label','Website preview');document.body.append(dialog)}
 dialog.replaceChildren();const header=mk('div','jl19-preview-head');header.append(mk('strong','',r.title),btn('×',()=>dialog.close()));header.lastElementChild.setAttribute('aria-label','Close preview');
 const img=mk('img');img.src=src;img.alt=r.title+' public website screenshot';const visit=link('Visit website',url);visit.addEventListener('click',()=>track('website',id));dialog.append(header,img,visit);dialog.showModal();track('preview',id);
}
function init(){
 track('visit');
 const obs=$('v11ObservatoryPanel');if(obs){
  const privacy=mk('section','jl19-privacy'),label=mk('label');const input=mk('input');input.type='checkbox';input.checked=permitted();input.disabled=preferredOff();label.append(input,document.createTextNode(' Share anonymous activity counts'));privacy.append(label,mk('p','jl19-muted','Only daily totals of portfolio actions are recorded. No visitor identities, messages or inquiry details are stored in these counts.'));
  if(preferredOff())privacy.append(mk('p','jl19-muted','Your browser privacy preference is respected.'));input.onchange=()=>{try{localStorage.setItem(key,input.checked?'0':'1')}catch{}};
  obs.append(privacy)
 }
 const success=$('projectInquirySuccess');if(success)new MutationObserver(()=>{if(!success.hidden)track('inquiry')}).observe(success,{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('jl:universe-context',e=>{const id=e.detail?.selected;if(id&&e.detail?.stage==='exploring'&&!$('storyPanel')?.hidden)track('story',id)});
}
let registryPromise;
function siteStatus(id,parent){
 registryPromise??=fetch('./project-registry.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
 registryPromise.then(registry=>{const row=registry?.projects?.find(p=>p.id===id);if(row?.state==='reachable'&&parent.isConnected){parent.append(mk('small','jl19-muted','Public page checked '+registry.checked));}});
}
window.JL19={command,perform,navigate,career,preview,track,siteStatus};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
