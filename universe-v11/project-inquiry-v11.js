/* JL Universe V11.10 — in-page inquiry, no mailto navigation.
   FormSubmit AJAX delivery requires a one-time recipient-email verification.
   Do not treat a successful HTTP response as a guarantee of inbox delivery. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const modal=$('projectInquiry'),form=$('projectInquiryForm');
 if(!modal||!form)return;
 const closeBtn=$('projectInquiryClose'),doneBtn=$('projectInquiryDone');
 const againBtn=$('projectInquiryAgain'),sendBtn=$('inquirySubmit'),status=$('inquiryStatus');
 const success=$('projectInquirySuccess'),successMsg=$('projectInquirySuccessMessage');
 const draftKey='jl-universe-project-story-draft-v1';
 const rateKey='jl-universe-project-story-last-submission';
 const draftFields=['project_story','name','email','project_title','project_type','timeline','reference_link'];
 let previousFocus=null,previousInert=false,sending=false,openedAt=0,activeController=null;
 const nodes=Object.fromEntries(draftFields.map(name=>[name,form.elements.namedItem(name)]));
 const quietly=(callback)=>{try{return callback()}catch{return null}};
 function draft(){
  const values={};
  for(const name of draftFields)values[name]=String(nodes[name]?.value||'').slice(0,6000);
  return values;
 }
 function save(){
  if(sending||modal.hidden)return;
  quietly(()=>sessionStorage.setItem(draftKey,JSON.stringify(draft())));
 }
 function restore(){
  const values=quietly(()=>JSON.parse(sessionStorage.getItem(draftKey)||'null'));
  if(!values||typeof values!=='object')return;
  for(const name of draftFields)if(typeof values[name]==='string'&&nodes[name])nodes[name].value=values[name];
 }
 function showMessage(text,isError=true){
  status.textContent=text||'';
  status.dataset.status=isError?'error':'note';
 }
 function open(){
  if(!modal.hidden)return;
  previousFocus=document.activeElement;
  const shell=$('shell');previousInert=!!shell?.inert;
  if(shell)shell.inert=true;
  document.body.classList.add('project-inquiry-open');
  modal.hidden=false;
  form.hidden=false;success.hidden=true;
  showMessage('');restore();openedAt=Date.now();
  requestAnimationFrame(()=>$('inquiryStory')?.focus({preventScroll:true}));
 }
 function close(){
  if(modal.hidden)return;
  if(sending){
   activeController?.abort();
   sending=false;sendBtn.disabled=false;sendBtn.textContent='Send your story ✦';
  }
  save();
  modal.hidden=true;document.body.classList.remove('project-inquiry-open');
  const shell=$('shell');if(shell)shell.inert=previousInert;
  if(previousFocus?.isConnected&&!previousFocus.closest?.('[hidden]'))
   previousFocus.focus({preventScroll:true});
  else $('v11PassportQuick')?.focus({preventScroll:true});
  previousFocus=null;
 }
 function activeFocusable(){
  return [...modal.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href]')]
   .filter(el=>el.getClientRects().length>0&&el.tabIndex>=0);
 }
 function validate(){
  const story=nodes.project_story.value.trim(),name=nodes.name.value.trim(),email=nodes.email.value.trim();
  if(story.length<20){showMessage('Please tell me a little more about your idea (at least 20 characters).');nodes.project_story.focus();return false}
  if(!name){showMessage('Please add your name so I know who shared the story.');nodes.name.focus();return false}
  if(!email||!nodes.email.checkValidity()){showMessage('Please enter a valid email address so I can reply.');nodes.email.focus();return false}
  const link=nodes.reference_link.value.trim();
  if(link&&!nodes.reference_link.checkValidity()){showMessage('The reference link needs a full URL starting with https://.');nodes.reference_link.focus();return false}
  if(!$('inquiryConsent').checked){showMessage('Please confirm you agree to send your details through the form delivery service.');$('inquiryConsent').focus();return false}
  showMessage('');
  return true;
 }
 function payload(){
  const fields=draft();
  const context=window.JL_V11_CONTEXT?.getState?.()||{};
  return {
   _subject:'New JL Universe project story',
   _template:'table',
   _captcha:'false',
   _honey:String(form.elements.namedItem('_honey')?.value||''),
   name:fields.name.trim(),email:fields.email.trim(),
   project_story:fields.project_story.trim(),
   project_title:fields.project_title.trim()||'Not named yet',
   project_type:fields.project_type||'Still exploring',
   timeline:fields.timeline||'No fixed timeline',
   reference_link:fields.reference_link.trim()||'Not provided',
   source:'JL Universe · Tell me your story',
   explored_region:String(context.title||'The Living Universe').slice(0,160)
  };
 }
 async function send(event){
  event.preventDefault();
  if(sending||!validate())return;
  if(form.elements.namedItem('_honey')?.value)return; // bot trap
  const last=Number(quietly(()=>sessionStorage.getItem(rateKey))||0);
  if(last>0&&Date.now()-last<60000){
   showMessage('This story was just submitted from this browser. Please avoid sending duplicates immediately.');
   return;
  }
  if(Date.now()-openedAt<1200){
   showMessage('Please review your story before submitting.');
   return;
  }
  sending=true;sendBtn.disabled=true;sendBtn.textContent='Sending your story…';
  showMessage('Sending securely through the form service…',false);
  const controller=new AbortController();activeController=controller;
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{
   const response=await fetch(form.action,{
    method:'POST',
    headers:{'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify(payload()),signal:controller.signal,
    mode:'cors',credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin'
   });
   let result=null;
   try{result=await response.json()}catch(_){}
   const successValue=result?.success;
   if(!response.ok||successValue===false||successValue==='false'||successValue===0)
    throw Error('The delivery service could not accept this story.');
   if(result===null)throw Error('The delivery service did not return a confirmation.');
   const reply=String(result.message||'');
   const needsVerification=/activation|activate|confirm.*email|verify.*email/i.test(reply);
   quietly(()=>sessionStorage.setItem(rateKey,String(Date.now())));
   quietly(()=>sessionStorage.removeItem(draftKey));
   form.hidden=true;success.hidden=false;
   successMsg.textContent=needsVerification?
    'Your story reached the form service. The portfolio owner needs to verify the receiving address before it can be forwarded.':
    'Thank you for sharing your idea. The form service accepted your submission for delivery; you can keep exploring the universe.';
   doneBtn.focus({preventScroll:true});
   document.dispatchEvent(new CustomEvent('jl:project-story-submitted',{detail:{delivery:'accepted-by-form-service'}}));
  }catch(error){
   if(error?.name==='AbortError')showMessage('The request was interrupted. Your story is saved in this tab. You can try sending it again.');
   else showMessage('The story could not be sent. Your draft remains saved here; please retry when your connection is available.');
   save();
  }finally{
   clearTimeout(timeout);activeController=null;sending=false;sendBtn.disabled=false;
   sendBtn.textContent='Send your story ✦';
  }
 }
 document.addEventListener('click',event=>{
  const trigger=event.target.closest?.('[data-story-contact]');
  if(!trigger)return;
  event.preventDefault();open();
 });
 form.addEventListener('submit',send);
 for(const name of draftFields)nodes[name]?.addEventListener('input',save);
 form.querySelector('.project-inquiry-extras')?.addEventListener('change',save);
 closeBtn.addEventListener('click',close);doneBtn.addEventListener('click',close);
 againBtn.addEventListener('click',()=>{
  form.reset();quietly(()=>sessionStorage.removeItem(draftKey));
  form.hidden=false;success.hidden=true;showMessage('');openedAt=Date.now();
  nodes.project_story.focus({preventScroll:true});
 });
 modal.addEventListener('click',event=>{if(event.target===modal)close()});
 document.addEventListener('keydown',event=>{
  if(modal.hidden)return;
  if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();close();return}
  if(event.key==='Tab'){
   const focusable=activeFocusable();
   if(!focusable.length)return;
   const first=focusable[0],last=focusable[focusable.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  }
 });
 window.JL_V11_PROJECT_INQUIRY={open,close,state:()=>({open:!modal.hidden,sending,hasDraft:!!quietly(()=>sessionStorage.getItem(draftKey))})};
})();
