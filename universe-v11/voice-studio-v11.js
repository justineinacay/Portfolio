/* JL Universe V11.12 — voice recording workspace.
   Access with ?voice-studio=1. Microphone audio stays in this browser.
   Exported voice packs can be committed to the website after owner review.
   We never fabricate Justine's voice from typed words or publish audio silently. */
(()=>{
 'use strict';
 const qs=new URLSearchParams(location.search);
 if(!qs.has('voice-studio'))return;
 const story=window.JL_V11_STORY;
 if(!story)return;
 const script=[{id:'intro',section:'THE PORTRAIT',text:story.portrait.voiceIntro||story.portrait.formed},
  ...story.beats.map(beat=>({id:beat.id,section:beat.section,text:beat.text}))];
 const DB_NAME='jl-universe-justine-voice-v1',STORE='voice-clips';
 const root=document.createElement('section');
 root.className='voice-studio';root.id='voiceStudio';
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
 root.setAttribute('aria-labelledby','voiceStudioTitle');
 root.innerHTML=`<div class="voice-studio-shell">
   <header class="voice-studio-header">
    <div><span class="voice-studio-kicker">JL UNIVERSE • ON-DEVICE VOICE STUDIO</span>
    <h1 id="voiceStudioTitle">Give the universe your voice.</h1>
    <p>Record the story as you would tell it. Each clip follows its own camera chapter so the narration flows naturally.</p></div>
    <button type="button" id="voiceStudioClose" aria-label="Close voice recording studio">×</button>
   </header>
   <div class="voice-studio-note"><strong>Your voice remains yours.</strong> Recordings stay on this device until you explicitly export them. An exported voicepack is meant for publication only with your consent, and a publicly deployed pack can be downloaded by website visitors.</div>
   <div class="voice-studio-enhance">
    <div><strong>Enhance your authentic narration</strong><small>Load the published clips, download individual audio files, clean each one in Adobe Podcast, then import the enhanced audio. Nothing is published automatically.</small></div>
    <div class="voice-studio-enhance-actions"><button type="button" id="voiceStudioLoadPublished">Load published clips</button><a href="https://podcast.adobe.com/enhance" target="_blank" rel="noopener noreferrer">Open Adobe Enhance Speech</a></div>
   </div>
   <div class="voice-studio-list" id="voiceStudioList"></div>
   <footer class="voice-studio-footer">
    <div><span id="voiceStudioCount">No recordings yet</span><small id="voiceStudioStatus" role="status" aria-live="polite">Use a quiet room and speak at your natural pace. The opening line should be around 5 seconds.</small></div>
    <div class="voice-studio-footer-actions"><label for="voiceStudioImport">Import saved voicepack<input id="voiceStudioImport" type="file" accept=".json,application/json" hidden></label><button type="button" id="voiceStudioExport" disabled>Export voicepack</button></div>
   </footer>
 </div>`;
 document.body.appendChild(root);
 const $=id=>document.getElementById(id);
 const list=$('voiceStudioList'),count=$('voiceStudioCount'),status=$('voiceStudioStatus');
 const rows=new Map();
 const recs=new Map();
 let db=null,recorder=null,stream=null,activeId=null,startedAt=0,sessionParts=[],preview=null,previewUrl=null;
 const setStatus=msg=>{status.textContent=msg};
 function openDB(){
  return new Promise(resolve=>{
   if(!window.indexedDB){resolve(null);return}
   const request=indexedDB.open(DB_NAME,1);
   request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'id'})};
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>resolve(null);request.onblocked=()=>resolve(null);
  });
 }
 async function localAll(){
  if(!db)return [];
  return new Promise(resolve=>{
   const req=db.transaction(STORE,'readonly').objectStore(STORE).getAll();
   req.onsuccess=()=>resolve(req.result||[]);
   req.onerror=()=>resolve([]);
  });
 }
 function store(item){
  if(!db)return Promise.reject(Error('Local recording storage is unavailable.'));
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(STORE,'readwrite');
   tx.objectStore(STORE).put(item);
   tx.oncomplete=()=>resolve();
   tx.onerror=()=>reject(Error('Could not save your recording.'));
  });
 }
 function remove(id){
  if(!db)return Promise.reject(Error('Local recording storage is unavailable.'));
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(id);
   tx.oncomplete=resolve;tx.onerror=()=>reject(Error('Could not delete recording.'));
  });
 }
 const make=(tag,cls,text)=>{
  const el=document.createElement(tag);if(cls)el.className=cls;
  if(text!==undefined)el.textContent=text;
  return el;
 };
 function repaint(){
  for(const [id,row]of rows){
   const clip=recs.get(id),busy=!!recorder;
   row.element.dataset.recorded=String(!!clip);
   row.action.textContent=activeId===id?'Finish recording':clip?'Record again':'Record';
   row.action.disabled=busy&&activeId!==id;
   row.play.disabled=!clip||busy;
   row.download.disabled=!clip||busy;
   row.importInput.disabled=busy;
   row.remove.disabled=!clip||busy;
   row.note.textContent=activeId===id?'Recording your voice…':clip?
    'Recorded • '+Number(clip.duration||0).toFixed(1)+' seconds':'Not yet recorded';
  }
  count.textContent=recs.size+' of '+script.length+' chapters recorded';
  $('voiceStudioExport').disabled=recs.size===0||!!recorder;
 }
 function build(){
  for(const [index,segment]of script.entries()){
   const row=make('article','voice-studio-row');row.dataset.segment=segment.id;
   const top=make('div','voice-studio-row-top');
   top.append(make('span','voice-studio-section',String(index+1).padStart(2,'0')+' · '+segment.section));
   const note=make('span','voice-studio-recorded','Not yet recorded');
   top.append(note);row.append(top);
   row.append(make('p','voice-studio-line',segment.text));
   const actions=make('div','voice-studio-row-actions');
   const action=make('button','voice-studio-record','Record');action.type='button';
   const play=make('button','voice-studio-play','Listen');play.type='button';
   const del=make('button','voice-studio-delete','Delete');del.type='button';
   const download=make('button','voice-studio-download','Download audio');download.type='button';
   const importLabel=make('label','voice-studio-import-audio','Import enhanced audio');
   const importInput=make('input');importInput.type='file';importInput.accept='audio/*,.wav,.m4a,.mp3,.ogg,.webm';importInput.hidden=true;
   importLabel.append(importInput);
   download.addEventListener('click',()=>downloadClip(segment.id));
   importInput.addEventListener('change',event=>{
    replaceEnhanced(segment.id,event.target.files?.[0]);event.target.value='';
   });
   action.addEventListener('click',()=>record(segment.id));
   play.addEventListener('click',()=>listen(segment.id));
   del.addEventListener('click',()=>erase(segment.id));
   actions.append(action,play,download,importLabel,del);row.append(actions);
   rows.set(segment.id,{element:row,action,play,download,importInput,remove:del,note});list.appendChild(row);
  }
  repaint();
 }
 function stopMic(){
  if(stream){for(const track of stream.getTracks())track.stop();stream=null}
 }
 function bestMime(){
  if(!window.MediaRecorder)return '';
  return ['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus']
   .find(t=>MediaRecorder.isTypeSupported?.(t))||'';
 }
 async function record(id){
  if(activeId===id&&recorder){
   if(recorder.state!=='inactive')recorder.stop();
   return;
  }
  if(recorder)return;
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
   setStatus('This browser cannot record here. Open the HTTPS portfolio in Safari or Chrome and allow microphone access.');return;
  }
  stopPreview();
  try{
   stream=await navigator.mediaDevices.getUserMedia({
    audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}
   });
   const mimeType=bestMime();
   recorder=mimeType?new MediaRecorder(stream,{mimeType}):new MediaRecorder(stream);
   activeId=id;sessionParts=[];startedAt=performance.now();
   const current=recorder;
   current.ondataavailable=e=>{if(e.data?.size)sessionParts.push(e.data)};
   current.onstop=async()=>{
    const ms=performance.now()-startedAt;
    const blob=new Blob(sessionParts,{type:current.mimeType||mimeType||'audio/webm'});
    recorder=null;activeId=null;stopMic();
    try{
     if(blob.size<1000||ms<400)throw Error('That recording was too short. Try speaking the complete sentence.');
     if(id==='intro'&&ms>5600)throw Error('The opening is longer than the portrait reveal. Please rerecord it in about five seconds for a seamless introduction.');
     const item={id,mime:blob.type||'audio/webm',duration:Math.max(.5,ms/1000),blob,updatedAt:Date.now()};
     await store(item);recs.set(id,item);
     setStatus('Saved locally. Listen to the clip, then continue to the next part of your story.');
     await window.JL_V11_VOICE?.refresh?.();
    }catch(e){setStatus(e.message||'Could not save the clip. Please try again.')}
    repaint();
   };
   current.onerror=()=>{recorder=null;activeId=null;stopMic();setStatus('Recording was interrupted. Please try again.');repaint()};
   current.start(250);
   setStatus('Recording. Speak naturally. Press Finish recording when the sentence is complete.');
   repaint();
  }catch(error){
   recorder=null;activeId=null;stopMic();
   setStatus(error?.name==='NotAllowedError'?
    'Microphone access was not granted. Allow it in browser settings to record your voice.':
    'The microphone could not be started. Check permissions and try again.');
   repaint();
  }
 }
 function stopPreview(){
  if(preview){preview.pause();preview.src='';preview=null}
  if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null}
 }
 async function listen(id){
  const clip=recs.get(id);if(!clip)return;
  stopPreview();
  previewUrl=URL.createObjectURL(clip.blob);
  preview=new Audio(previewUrl);
  preview.onended=()=>{stopPreview();setStatus('Playback finished.')};
  try{await preview.play();setStatus('Playing your voice recording for '+id+'.')}
  catch{setStatus('The browser blocked playback. Tap Listen again.')}
 }
 function downloadClip(id){
  const clip=recs.get(id);if(!clip||recorder)return;
  const ext=/mp4|m4a/i.test(clip.mime)?'m4a':/wav/i.test(clip.mime)?'wav':/mpeg|mp3/i.test(clip.mime)?'mp3':/ogg/i.test(clip.mime)?'ogg':'webm';
  const url=URL.createObjectURL(clip.blob),a=document.createElement('a');
  a.download='justine-'+id+'.'+ext;a.href=url;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),15000);
  setStatus('Audio downloaded. Enhance it in Adobe Podcast, then choose Import enhanced audio for this same chapter.');
 }
 function fileDuration(file){
  return new Promise(resolve=>{
   const audio=document.createElement('audio'),url=URL.createObjectURL(file);
   let finished=false;
   const done=value=>{
    if(finished)return;finished=true;
    audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url);
    resolve(Number.isFinite(value)&&value>.2?value:null);
   };
   audio.preload='metadata';
   audio.onloadedmetadata=()=>done(audio.duration);
   audio.onerror=()=>done(null);
   audio.src=url;
   setTimeout(()=>done(null),4000);
  });
 }
 async function replaceEnhanced(id,file){
  if(!file||recorder)return;
  if(file.size>16000000||file.size<1000){setStatus('Choose an audio recording between 1 KB and 16 MB.');return}
  const lower=file.name.toLowerCase();
  const mime=file.type||(lower.endsWith('.mp3')?'audio/mpeg':lower.endsWith('.m4a')?'audio/mp4':'audio/wav');
  if(!mime.startsWith('audio/')){setStatus('Please select a valid audio file.');return}
  try{
   stopPreview();
   const duration=await fileDuration(file)??recs.get(id)?.duration??3;
   if(id==='intro'&&duration>5.6){setStatus('The new intro is too long for the portrait reveal. Keep it under 5.6 seconds.');return}
   const clip={id,mime,duration,blob:file,updatedAt:Date.now()};
   await store(clip);recs.set(id,clip);
   await window.JL_V11_VOICE?.refresh?.();
   repaint();setStatus('Enhanced audio saved locally for '+id+'. Listen and export the complete voicepack when you are satisfied.');
  }catch(e){setStatus(e.message||'Could not import your enhanced audio.')}
 }
 async function erase(id){
  if(!recs.has(id)||recorder)return;
  stopPreview();
  try{await remove(id);recs.delete(id);await window.JL_V11_VOICE?.refresh?.();
   setStatus('Recording deleted from this device.');repaint()}
  catch(e){setStatus(e.message)}
 }
 async function blob64(blob){
  const bytes=new Uint8Array(await blob.arrayBuffer());
  const CHUNK=32768;let text='';
  for(let i=0;i<bytes.length;i+=CHUNK)
   text+=String.fromCharCode(...bytes.subarray(i,i+CHUNK));
  return btoa(text);
 }
 async function exportPack(){
  if(!recs.size||recorder)return;
  const btn=$('voiceStudioExport');btn.disabled=true;
  setStatus('Preparing your narration package locally…');
  try{
   const segments={};
   for(const item of script){
    const clip=recs.get(item.id);if(!clip)continue;
    if(clip.blob.size>16000000)throw Error('One recording is too large. Please re-record a shorter clip.');
    segments[item.id]={mime:clip.mime,duration:Number(clip.duration.toFixed(2)),data:await blob64(clip.blob)};
   }
   const pack={format:'jl-voicepack-v1',speaker:'Justine Inacay',
    createdAt:new Date().toISOString(),segments};
   const file=new Blob([JSON.stringify(pack)],{type:'application/json'});
   const uri=URL.createObjectURL(file);
   const link=document.createElement('a');link.download='justine-voice.json';link.href=uri;
   document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(uri),20000);
   setStatus('Voicepack exported. Your public portfolio will use these recordings after the file is published to universe-v11/narration/justine-voice.json.');
  }catch(e){setStatus(e.message||'Export failed. Your local recordings are safe.')}
  finally{repaint()}
 }
 async function importPack(file){
  if(!file||recorder)return;
  if(file.size>35000000){setStatus('The file is too large. Maximum import size is 35 MB.');return}
  try{
   const pack=JSON.parse(await file.text());
   if(pack.format!=='jl-voicepack-v1'||!pack.segments||typeof pack.segments!=='object')throw Error('Not a JL Universe narration voicepack.');
   let imported=0;
   for(const [id,clip]of Object.entries(pack.segments)){
    if(!script.some(s=>s.id===id)||!clip?.data||!/^audio\//.test(clip.mime||''))continue;
    if(clip.data.length>24000000)continue;
    const binary=atob(clip.data),bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    const blob=new Blob([bytes],{type:clip.mime});
    if(blob.size>16000000)continue;
    const item={id,mime:clip.mime,duration:Number(clip.duration)||3,blob,updatedAt:Date.now()};
    await store(item);recs.set(id,item);imported++;
   }
   await window.JL_V11_VOICE?.refresh?.();repaint();
   setStatus(imported+' voice clips were imported into this browser. Listen before publishing.');
  }catch(e){setStatus(e.message||'Unable to import this file.')}
 }
 $('voiceStudioClose').addEventListener('click',()=>{
  if(recorder&&recorder.state!=='inactive')recorder.stop();
  stopMic();stopPreview();
  location.href='./?explore=1';
 });
 $('voiceStudioLoadPublished').addEventListener('click',async()=>{
  const button=$('voiceStudioLoadPublished');button.disabled=true;
  setStatus('Loading the existing published narration into your private studio…');
  try{
   const response=await fetch('./narration/justine-voice.json?v=3',{cache:'no-store'});
   if(!response.ok)throw Error('Published narration pack could not be loaded.');
   await importPack(await response.blob());
   setStatus('Published narration loaded. Download a chapter, enhance it in Adobe Podcast, import the replacement, and export your finished voicepack.');
  }catch(e){setStatus(e.message||'Unable to load the public clips.')}
  finally{button.disabled=false}
 });
  $('voiceStudioExport').addEventListener('click',exportPack);
 $('voiceStudioImport').addEventListener('change',e=>{
  importPack(e.target.files?.[0]);e.target.value='';
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&preview){e.preventDefault();stopPreview()}
 });
 build();
 (async()=>{
  db=await openDB();
  if(!db){setStatus('Private storage is unavailable. Recordings cannot be preserved. Try Safari or Chrome without private browsing.');return}
  for(const item of await localAll())if(script.some(s=>s.id===item.id)&&item.blob instanceof Blob)recs.set(item.id,item);
  repaint();
  setStatus('Ready. Record the opening line first, then each chapter in order. No audio is uploaded automatically.');
 })();
})();
