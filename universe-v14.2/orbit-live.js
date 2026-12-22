/* Live Orbit: bounded, in-memory context; no API credentials in the browser. */
(()=>{
'use strict';
const ENDPOINT='https://jl-universe-orbit-ai.collectives-preview-justine.workers.dev/ask';
const $=id=>document.getElementById(id),data=window.JL_V9_DATA;
const records=new Map([...data.groups,...data.projects,...data.brands,...data.facts].map(r=>[r.id,r]));
const history=[];let busy=false;
function status(text){const node=$('orbitLiveStatus');if(node)node.textContent=text}
function remember(question,answer){history.push({role:'user',content:question.slice(0,400)},{role:'assistant',content:answer.slice(0,500)});if(history.length>6)history.splice(0,history.length-6)}
async function ask(question,selected){
 if(busy)return null;
 busy=true;$('chatSend').disabled=true;$('chatForm').setAttribute('aria-busy','true');status('Thinking…');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
 try{
  const r=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,selected:records.has(selected)?selected:null,history}),signal:controller.signal,credentials:'omit',cache:'no-store'});
  if(!r.ok)throw Error(r.status===429?'limit':'unavailable');
  const answer=await r.json();
  if(answer.source!=='ai'||typeof answer.answer!=='string'||!answer.answer.trim())throw Error('invalid');
  remember(question,answer.answer);status('AI connected');
  return {answer:answer.answer.slice(0,1600),ids:Array.isArray(answer.ids)?answer.ids.filter(id=>records.has(id)).slice(0,3):[],route:['career','client','partner','explorer'].includes(answer.route)?answer.route:null};
 }catch(e){status(e.message==='limit'?'Catalogue guide · AI limit reached':'Catalogue guide · AI unavailable');return null}
 finally{clearTimeout(timer);busy=false;$('chatSend').disabled=false;$('chatForm').removeAttribute('aria-busy')}
}
function attach(bubble,result){
 if(!bubble)return;bubble.dataset.jl17='true';
 function append(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;bubble.append(b)}
 for(const id of result.ids){const r=records.get(id);if(r){append('Explore '+r.title,()=>{$('closeChat').click();window.JL_V14_ATLAS?.showRecord(id)});if(window.JL19)append('Locate '+r.title,()=>window.JL19.navigate(id))}}
 if(result.route)append('Start guided journey',()=>{$('closeChat').click();result.route==='career'&&window.JL19?window.JL19.career():window.JL_V14_ATLAS?.startRoute(result.route)})
}
window.JLOrbitLive={ask,attach,remember,pending:()=>busy};
})();
