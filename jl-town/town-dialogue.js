/* Branches, memories, and quest reactions for town conversations. */
(()=>{
const storageKey='jlTownDialogue';
let saved;
try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
const memory={people:saved?.people||{},quests:saved?.quests||{},sequence:Number(saved?.sequence)||0};
const persist=()=>localStorage.setItem(storageKey,JSON.stringify(memory));
const repliesByTopic={
  brief:[
    ['I want to help a business reach the right people.','wanted to help a business find the right people','Start with Better qualified leads. Use the client’s problem to judge whether each idea brings in useful inquiries.'],
    ['I’d rather tell a brand’s story.','wanted to tell a brand’s story','The brand-story brief is a good fit. Look for one idea that can carry through the message, creative and follow-up.']
  ],
  plan:[
    ['I’ll start with the audience.','wanted to start with the audience','Write down who has the need now and what would make them take action. Test your offer against that person.'],
    ['I’ll start with the offer.','wanted to start with the offer','Name the benefit and one next action. Then check which audience would value that promise enough to respond.']
  ],
  creative:[
    ['I’ll look for a clear call to action.','wanted to compare calls to action','Cover the logo for a moment. Can you still tell what the viewer should do? That’s a useful test for your reference.'],
    ['I’ll compare how the examples set the mood.','wanted to compare the mood of the artwork','Look at what the image makes the viewer expect. Pick a mood that suits your offer and the moment in which people see it.']
  ],
  tools:[
    ['I want to keep the workflow simple.','wanted a simpler workflow','Start with three steps: capture the response, give it an owner, and send the follow-up. Add a tool only when it helps one of those steps.'],
    ['I want to track the handoff.','wanted to track the handoff','Run one test inquiry. Check where the campaign source is recorded and who receives the follow-up task.']
  ],
  review:[
    ['I’ll focus on a business outcome.','wanted to measure a business outcome','Choose a measure that matches the brief. For example, qualified conversations tell you more about lead quality than impressions alone.'],
    ['I’ll check what happens after the response.','wanted to improve follow-up','Follow one response from the first click or visit. Note what the customer expects next and who can deliver it.']
  ],
  complete:[
    ['I’ll revisit one decision.','wanted to revisit a campaign decision','Open your debrief and pick one decision to change. Keep the other choices steady so you can explain what changed.'],
    ['I’m ready for a different client.','wanted to try a different client','Try a brief with a different goal. Notice which parts of your approach transfer and which need to change.']
  ],
  cafe:[
    ['I’m leaning toward walk-ins.','were leaning toward walk-ins','Think about the quietest time at the café. Give people a reason to visit then, and check if the counter can handle the extra orders.'],
    ['I’m leaning toward delivery.','were leaning toward delivery','Think about people ordering from work. Keep the offer clear and factor in packaging, fees and delivery capacity.']
  ],
  cafeRecap:[
    ['I picked the offer that fit the audience.','picked the café offer based on the audience','Look at whether those customers could act on the offer. That’s a good reason to compare the walk-in and delivery runs.'],
    ['I picked the launch the café could handle.','picked the café offer based on capacity','Check the busiest part of the offer in your simulation. Keep the launch small enough to meet the promise before expanding it.']
  ],
  local:[
    ['I’ll explore this area.','wanted to explore nearby','Take a look around. When you’re ready, the town map can take you to your next campaign stop.'],
    ['I’ll get back to my quest.','wanted to get back to the quest','The campaign board shows which step is next. You can pick up there whenever you’re ready.']
  ]
};
const voices={
  professor:'Tie your choice back to the brief.',
  guide:'If you need directions, I’ll point you to the right stop.',
  job:'Picture the person on the other side of that decision.',
  code:'Think about how you would check that it worked.',
  create:'Try making that choice clear in a single line of copy.',
  orbit:'Give the next step an owner before you move on.'
};
const questReactions={
  professor:'Open your debrief and name one decision you would keep or change.',
  guide:'Your passport can help you look back at what you’ve done before choosing the next stop.',
  job:'Look back at the audience you picked. Who was the campaign most useful for?',
  code:'Think about which result you could measure, and what you’d need to track it.',
  create:'Which creative choice made the offer easiest to understand?',
  orbit:'Think about who would own the next step if you launched this for real.'
};
function replyOptions(topic,stage){
  return repliesByTopic[topic==='campaign'?stage:topic]||[];
}
function remember(speakers,topic,option){
  const entry={label:option[0],summary:option[1],order:++memory.sequence};
  for(const person of speakers){
    const record=memory.people[person.id]||{};
    memory.people[person.id]={...record,last:entry,topics:{...record.topics,[topic]:entry}};
  }
  persist();
}
function recall(speakers,topic){
  const entries=speakers.map(person=>({
    name:person.name,
    entry:topic?memory.people[person.id]?.topics?.[topic]:memory.people[person.id]?.last
  }));
  const recent=entries.filter(({entry})=>entry).sort((a,b)=>b.entry.order-a.entry.order)[0];
  return recent?{speaker:recent.name,summary:recent.entry.summary,text:'Last time, you '+recent.entry.summary+'.'}:null;
}
function recordQuest(quest){
  if(memory.quests[quest.id]?.result===quest.result)return;
  memory.quests[quest.id]={...quest,order:++memory.sequence};
  persist();
}
function newReaction(speakers){
  const pending=Object.values(memory.quests).sort((a,b)=>b.order-a.order);
  for(const quest of pending){
    const speaker=speakers.find(person=>memory.people[person.id]?.seen?.[quest.id]!==quest.result);
    if(speaker)return {speaker,quest};
  }
  return null;
}
function acknowledge({speaker,quest}){
  const record=memory.people[speaker.id]||{};
  memory.people[speaker.id]={...record,seen:{...record.seen,[quest.id]:quest.result}};
  persist();
  const preference=memory.people[speaker.id]?.topics?.cafe?.summary;
  const result=quest.id==='cafe'
    ?(quest.result==='visits'?' You went with walk-ins.':' You went with delivery.')
    :'';
  const followUp=quest.id.startsWith('followup:')
    ?(quest.ending?quest.ending+' '+(voices[speaker.id]||''):'Your recap is in Follow-up quests.')
    :questReactions[speaker.id];
  const callback=quest.id==='cafe'&&preference?.includes('walk-ins')&&quest.result==='delivery'
    ?' You were leaning toward walk-ins when we spoke. What made delivery the better fit?'
    :quest.id==='cafe'&&preference?.includes('delivery')&&quest.result==='visits'
    ?' You were leaning toward delivery when we spoke. What made walk-ins the better fit?'
    :followUp?' '+followUp:'';
  return 'You finished '+quest.title+'!'+result+callback;
}
function syncCampaigns(){
  for(const quest of window.JLJourney.completedQuests())recordQuest(quest);
}
function syncWarmups(){
  const titles=['The lead-quality problem','The quiet restaurant','A scattered brand story'];
  for(const id of JLCampaign.state.solved){
    if(titles[id])recordQuest({id:'warmup:'+id,title:titles[id],result:'solved'});
  }
}
window.addEventListener('jl-journey-progress',syncCampaigns);
window.addEventListener('jl-campaign-progress',syncWarmups);
window.addEventListener('jl-cafe-complete',event=>recordQuest(event.detail));
window.addEventListener('jl-followup-complete',event=>recordQuest(event.detail));
document.addEventListener('DOMContentLoaded',()=>{
  syncCampaigns();
  syncWarmups();
  const cafe=window.JLTownPlay.cafeCompletion();
  if(cafe)recordQuest(cafe);
});
function followupContext(id){
  return {
    replies:Object.values(memory.people[id]?.topics||{}).sort((a,b)=>b.order-a.order),
    finished:Object.values(memory.quests).map(quest=>({...quest,kind:quest.id.split(':')[0]})).sort((a,b)=>b.order-a.order)
  };
}
window.JLTownDialogue={followupContext,replyOptions,remember,recall,newReaction,acknowledge,voice:id=>voices[id]||''};
})();
