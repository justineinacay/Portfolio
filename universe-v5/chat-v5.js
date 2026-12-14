/* JL Universe V5 Portfolio Guide
 * Source-backed answers by default. Optional secure endpoint for natural AI chat.
 * No model key, personal data store, or fabricated facts in the browser.
 */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const launcher=$('#askLauncher'),dock=$('#askDock'),panel=$('#askPanel');
  const close=$('#askClose'),form=$('#askForm'),input=$('#askInput');
  const messages=$('#askMessages'),prompts=$('#askPrompts'),mic=$('#askMic'),send=$('#askSend');
  if(!launcher||!panel||!messages||!form||!input) return;
  const facts=Array.isArray(window.JLUniverseFacts)?window.JLUniverseFacts:[];
  const endpoint=typeof window.JL_UNIVERSE_CHAT_ENDPOINT==='string' && /^https:\/\//.test(window.JL_UNIVERSE_CHAT_ENDPOINT)
    ?window.JL_UNIVERSE_CHAT_ENDPOINT : '';
  const disclosure=$('.ask-disclosure');
  if(endpoint && disclosure)disclosure.textContent='Your questions are sent to a secure AI service for processing. Answers are constrained by approved portfolio facts, and AI can still make mistakes.';
  const stopwords=new Set('who what where when why how are is was were does did the and this those that with into about have from your you his her them for can tell me show please some its their who has do a an of to in on by it be been work works'.split(' '));
  let history=[],pending=false,open=false,firstOpen=true,dictating=false,recognition=null,lastFocus=null;
  const normalized=text=>String(text||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9+#% ]/g,' ').replace(/\s+/g,' ').trim();
  const tokens=text=>normalized(text).split(' ').filter(x=>x.length>2&&!stopwords.has(x));
  const labels={corp:'Professional experience',job:'Job Collectives',code:'Code Collectives',cre:'Creative Collectives',civ:'Civic Collectives',orb:'Orbit',vis:'Future vision'};
  const statusPhrase=f=>['Live','In development','Vision','Delivered'].includes(f.status)?'Status: '+f.status+'. ':'';

  function output(text,who='assistant',relatedId=null){
    const item=document.createElement('div');
    item.className='ask-msg '+who;
    item.setAttribute('role','article');
    const content=document.createElement('span');
    content.textContent=String(text).slice(0,1500);
    item.appendChild(content);
    if(who==='assistant'&&relatedId&&facts.some(f=>f.id===relatedId)){
      const button=document.createElement('button');
      button.type='button';
      button.className='ask-focus';
      button.textContent='Show this star in the universe ↗';
      button.addEventListener('click',()=>{
        if(window.JLUniverseFocus?.(relatedId)){dismiss(false);launcher.focus({preventScroll:true})}
      });
      item.appendChild(button);
    }
    if(who==='assistant'&&'speechSynthesis'in window){
      const say=document.createElement('button');
      say.type='button';say.className='ask-focus';
      say.textContent='Listen to answer';
      say.setAttribute('aria-label','Read this answer aloud');
      say.addEventListener('click',()=>{
        speechSynthesis.cancel();
        const utterance=new SpeechSynthesisUtterance(String(text).slice(0,700));
        utterance.rate=.97;utterance.pitch=1;
        speechSynthesis.speak(utterance);
      });
      item.appendChild(say);
    }
    messages.appendChild(item);
    while(messages.children.length>25)messages.removeChild(messages.firstChild);
    messages.scrollTop=messages.scrollHeight;
    return item;
  }

  function score(f,q,tks){
    const title=normalized(f.title),detail=normalized(f.description),group=normalized(labels[f.group]||f.group),status=normalized(f.status);
    let points=0;
    const full=normalized(q);
    if(full.length>5 && title.includes(full))points+=18;
    for(const word of tks){
      if(title.includes(word))points+=6;
      if(group.includes(word))points+=4;
      if(detail.includes(word))points+=2;
      if(status.includes(word))points+=3;
    }
    return points;
  }
  function bestFacts(query,group='',count=3){
    const tk=tokens(query);
    return facts
      .filter(f=>!group||f.group===group)
      .map(f=>({...f,relevance:score(f,query,tk)}))
      .filter(f=>f.relevance>0)
      .sort((a,b)=>b.relevance-a.relevance)
      .slice(0,count);
  }
  function quote(f){return f.title+'. '+statusPhrase(f)+f.description}

  function answerFromPortfolio(query){
    const q=normalized(query);
    if(!q) return {answer:'Ask me about Justine’s marketing experience, the Collectives, or a project in the universe.'};

    if(/who is justine|who is he|about justine|introduce|what does justine do|what do you do/.test(q)){
      return {
        answer:'Justine Luis Inacay is a marketing and growth strategist and venture builder based in Metro Manila, Philippines. This universe connects his professional work to The Collectives: Job, Code, Creative, and Civic. You can explore the documented work through individual stars.',
        relatedId:facts.find(f=>f.group==='corp')?.id
      };
    }
    if(/contact|hire|book a call|discuss|collaborat|email|reach out/.test(q)){
      return {answer:'You can discuss a marketing engagement, a collaboration, or one of the ventures by emailing justineluisinacay@gmail.com. The “Discuss a project” link in the navigation also opens an email.'};
    }
    if(/four collectives|collectives are|the collectives|divisions|whole ecosystem|what are the businesses/.test(q) && !/\b(code|job|creative|civic)\b/.test(q)){
      const exemplars=['job','code','cre','civ'].map(g=>{
        const groupFacts=facts.filter(f=>f.group===g);
        const main=groupFacts.find(f=>/collective|agency|product shops/i.test(f.title))||groupFacts[0];
        return (labels[g]||g)+': '+(main?.description||'Details are still being documented.');
      });
      return {answer:'The Collectives is organized into four divisions, connected by Orbit.\n\n'+exemplars.join('\n\n')+'\n\nProject statuses vary, so select a star to see what is live, delivered, in development, or still a vision.',relatedId:'orb'};
    }
    if(/\b(results?|metrics?|numbers?|performance|outcomes?|achievements?|growth)\b/.test(q) && !/venture|code|job|creative|civic/.test(q)){
      const measurable=facts.filter(f=>f.group==='corp'&&/%|\$|percentage|increas|reduc|growth|cost per lead/i.test(f.description)).slice(0,3);
      if(measurable.length){
        return {answer:'Here are outcomes reported in the published résumé-based portfolio. They should not be interpreted as independently audited or solely attributable results:\n\n'+measurable.map(f=>'• '+quote(f)).join('\n\n'),relatedId:measurable[0].id};
      }
    }
    if(/(?:what|tell|explain).*orbit|orbit star|what is orbit/.test(q)){
      const f=facts.find(f=>f.id==='orb')||facts.find(f=>f.group==='orb');
      if(f)return {answer:quote(f),relatedId:f.id};
      return {answer:'Orbit is the violet connector between Job, Code, Creative, and Civic Collectives, rather than a fifth division.'};
    }
    const specific=facts
      .filter(f=>normalized(f.title).length>4)
      .sort((a,b)=>normalized(b.title).length-normalized(a.title).length)
      .find(f=>q.includes(normalized(f.title)));
    if(specific)return {answer:quote(specific),relatedId:specific.id};

    let group='';
    if(/\b(virtual assistant|talent|recruitment|job collectives|hiring|va agency)\b/.test(q))group='job';
    else if(/\b(code collectives|software|apps|naknak|jelix|marketing os|technology products)\b/.test(q))group='code';
    else if(/\b(creative collectives|design|invitation|etsy|raket|websites|shops)\b/.test(q))group='cre';
    else if(/\b(civic collectives|civic|barangay|public services|government)\b/.test(q))group='civ';
    else if(/\b(corporate|career|experience|marketing|employers|worked)\b/.test(q))group='corp';
    else if(/\b(vision|colleges|connect|jl town)\b/.test(q))group='vis';

    const matches=bestFacts(query,group,2);
    if(matches.length) return {
      answer:'From the published portfolio:\n\n'+matches.map(f=>'• '+quote(f)).join('\n\n')+'\n\nSelect a connected star for more context.',
      relatedId:matches[0].id
    };
    if(group){
      const some=facts.filter(f=>f.group===group).slice(0,2);
      if(some.length)return {answer:'Here is what the published portfolio says about '+labels[group]+':\n\n'+some.map(f=>'• '+quote(f)).join('\n\n'),relatedId:some[0].id};
    }
    return {answer:'I couldn’t verify an answer to that question from the published portfolio material. I can explain Justine’s marketing experience, documented results, or the four Collectives. For anything else, you can ask Justine directly at justineluisinacay@gmail.com.'};
  }

  async function answerViaEndpoint(question){
    if(!endpoint)return answerFromPortfolio(question);
    const abort=new AbortController();
    const timeout=setTimeout(()=>abort.abort(),12000);
    try{
      const response=await fetch(endpoint,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({question,history:history.slice(0,-1).slice(-6),context:'JL Universe portfolio'}),
        signal:abort.signal,
        credentials:'omit'
      });
      if(!response.ok)throw Error('AI service unavailable');
      const data=await response.json();
      if(typeof data.answer!=='string'||!data.answer.trim())throw Error('No answer');
      return {answer:data.answer.slice(0,1500),relatedId:typeof data.relatedId==='string'?data.relatedId:null};
    }catch(err){
      const fallback=answerFromPortfolio(question);
      return {...fallback,answer:fallback.answer+'\n\nThe live AI service is unavailable, so this response uses the published portfolio guide.'};
    }finally{clearTimeout(timeout)}
  }

  function show(){
    if(open)return;
    lastFocus=document.activeElement;open=true;
    panel.hidden=false;launcher.setAttribute('aria-expanded','true');
    dock.hidden=true;
    if(firstOpen){
      firstOpen=false;
      output(endpoint?'Welcome to the JL Universe. Ask about Justine’s career, work, and ventures. I’ll answer from approved portfolio material.':'Welcome to the JL Universe portfolio guide. Ask about Justine’s experience, documented marketing results, projects, or The Collectives. This preview answers from the published facts, not a live AI model.');
    }
    input.focus({preventScroll:true});
  }
  function dismiss(restore=true){
    if(!open)return;
    open=false;panel.hidden=true;dock.hidden=false;
    launcher.setAttribute('aria-expanded','false');
    if(recognition&&dictating){recognition.stop();dictating=false}
    if(restore)(lastFocus?.isConnected?lastFocus:launcher).focus({preventScroll:true});
  }

  async function ask(question){
    const q=String(question||'').trim().slice(0,500);
    if(!q||pending)return;
    output(q,'user');input.value='';
    history.push({role:'user',content:q});pending=true;send.disabled=true;
    const typing=output('Looking through the portfolio…');
    try{
      const answer=await answerViaEndpoint(q);
      typing.remove();
      output(answer.answer,'assistant',answer.relatedId);
      history.push({role:'assistant',content:answer.answer.slice(0,1000)});
      history=history.slice(-10);
    }catch(err){
      typing.remove();
      output('I couldn’t retrieve that answer. Please try again or contact Justine through the portfolio.');
    }finally{pending=false;send.disabled=false;input.focus({preventScroll:true})}
  }

  launcher.addEventListener('click',show);
  close.addEventListener('click',()=>dismiss());
  form.addEventListener('submit',event=>{event.preventDefault();ask(input.value)});
  prompts?.addEventListener('click',event=>{
    const button=event.target.closest('button[data-ask]');
    if(button)ask(button.dataset.ask);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&open){event.stopPropagation();dismiss()}
  });
  window.addEventListener('jl-cinema-start',()=>dismiss(false));

  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SpeechRecognition){
    mic.hidden=false;
    mic.addEventListener('click',()=>{
      if(!recognition){
        recognition=new SpeechRecognition();
        recognition.lang='en-PH';recognition.interimResults=false;recognition.maxAlternatives=1;
        recognition.onresult=event=>{
          const transcript=event.results?.[0]?.[0]?.transcript||'';
          input.value=transcript.slice(0,500);input.focus({preventScroll:true});
        };
        recognition.onerror=()=>{dictating=false;mic.removeAttribute('aria-pressed')};
        recognition.onend=()=>{dictating=false;mic.removeAttribute('aria-pressed')};
      }
      if(dictating){recognition.stop();return}
      try{recognition.start();dictating=true;mic.setAttribute('aria-pressed','true')}
      catch(error){dictating=false}
    });
  }
})();
