/* The two paths are in the same order as each follow-up's opening choices. */
const followupPaths={
  'audience-fit':[
    ['Qualified conversations','results','The smaller audience brought fewer clicks and more relevant conversations.','How will you explain the result to the client?',
      ['Lead with qualified conversations','The client can see how well the ad reached people with a real need.'],
      ['Include reach and qualifications','The client can weigh the quality gain against the smaller audience.']],
    ['The reach audit','tools','Cheap clicks brought in a wide range of people, so the sales team needs help sorting them.','How will you identify useful inquiries?',
      ['Ask one qualification question','A question about their current need gives sales a clearer starting point.'],
      ['Run a short call review','Reviewing a sample of calls reveals which needs the broad ad attracted.']]
  ],
  'offer-pressure':[
    ['The sold-out notice','projects','The open-ended offer got attention, but customers kept arriving after the bundles sold out.','What will you show on the revised notice?',
      ['Show today’s live availability','Visitors can check stock before making the trip. The café needs someone to keep it current.'],
      ['Post tomorrow’s release time','Visitors know when to come back, and the team can update a single daily notice.']],
    ['The pickup pilot','tools','The limited batch stayed within capacity, but some customers asked to reserve a bundle.','How will you handle reservations?',
      ['Reserve a few timed pickup slots','The team can spread out pickups while leaving some bundles for walk-ins.'],
      ['Keep first-come pickup and show stock','Customers can see what’s left, while the team keeps a simple counter process.']]
  ],
  'portfolio-route':[
    ['The overwhelmed visitor','projects','The visitor got through a few rooms and still wants an answer about results.','How will you help them recover the visit?',
      ['Show one case and its outcome','The visitor gets a concrete example they can finish in the time they have.'],
      ['Offer the results page to revisit','The visitor can save the overview and compare the evidence later.']],
    ['The evidence stop','results','The visitor found the outcome but asked what campaign work helped produce it.','What will you show next?',
      ['Show how the case was executed','The visitor can connect the reported figures to the work behind them.'],
      ['Show the result’s context and limits','The visitor knows whose work the figure describes and how to interpret it.']]
  ],
  'cafe-directions':[
    ['The last-turn check','results','Customers arrived on time, but a few missed the turn off the main road.','What would help people at the last turn?',
      ['Test a landmark on the sign','Visitors have something recognizable to look for beside the turn.'],
      ['Add a pin from the main road','Visitors using maps can follow the short route without guessing which entrance to use.']],
    ['The wayfinding repair','projects','People liked the photo, but the notice left them asking where and when to go.','Where will you add the missing details?',
      ['Put location and hours beside the offer','People reading the original notice can use the offer without searching.'],
      ['Link a directions card beside the photo','You keep the large photo and give visitors a separate place to check directions.']]
  ],
  'visitor-fit':[
    ['The broad audience check','results','The broad audience likes the café pictures, but most followers live too far away for an afternoon break.','How will you learn who can act on the offer?',
      ['Try one nearby work area','A small location test shows whether people nearby turn interest into visits.'],
      ['Ask existing guests when they can visit','Their answers give you a practical starting point for timing the next offer.']],
    ['The repeat visit test','projects','Nearby workers can visit in the quiet window. Now the café wants to see who comes back.','How would you invite a second visit?',
      ['Give regulars next week’s pairing','The café gives people a fresh reason to return during the same quiet window.'],
      ['Try a return card for a second visit','The card makes repeat visits easy to count, though it adds a step at the counter.']]
  ],
  'lead-fit':[
    ['The useful first call','tools','The sales team reached the prospect with the matching need and timeline. They’re ready for a practical next step.','What should the follow-up include?',
      ['Send a focused quote checklist','The prospect knows what to share to get a quote relevant to their need.'],
      ['Offer a brief discovery call','The team can confirm scope early, at the cost of one more conversation.']],
    ['The inbox triage','results','The most engaged prospect needed advice the company doesn’t offer. The matching prospect is still waiting.','How will you protect the next handoff?',
      ['Prioritize by service and timing','The next matching prospect reaches sales before engagement metrics distract the team.'],
      ['Add a quick manual screening step','A person can catch unusual requests, though the team needs time to review each one.']]
  ],
  'delivery-measure':[
    ['The missing order signal','results','Clicks looked strong, but the café cannot tell which of them became orders.','How will you close that gap on the next run?',
      ['Use a unique checkout code','Completed orders can be counted when customers remember to enter the code.'],
      ['Use a tagged checkout link','Orders through the link are visible with less effort from the customer.']],
    ['The delivery margin check','experience','Tagged orders show the offer is being used. The delivery fee still changes what the café earns.','What goes in the next report?',
      ['Show orders and net revenue together','The café can see both demand and whether the offer pays after fees.'],
      ['Compare margin by delivery area','The café can decide where the offer is worth keeping, using a more detailed report.']]
  ],
  'handoff-test':[
    ['The unassigned lead repair','skills','The sample reached the CRM, but there was no owner for the follow-up.','What would you test next?',
      ['Assign by service and submit another lead','The next test checks that a matching inquiry goes straight to the right owner.'],
      ['Give unmatched inquiries a fallback owner','Even an unusual inquiry reaches someone who can route it onward.']],
    ['The missed follow-up trace','results','A real inquiry came in before anyone saw the broken handoff. The team needs to find out where it stopped.','Where will you start?',
      ['Trace the inquiry from form to task','Checking each step shows exactly where the handoff failed.'],
      ['Recover the waiting reply first','The customer gets attention now. The team can trace the failure immediately afterward.']]
  ],
  'cafe-signboard':[
    ['The counter question','results','The offer was easy to read, but guests still asked whether the deal applied on weekends.','What will you change after the test?',
      ['Put “weekdays only” in the main line','The sign answers the common question before guests reach the counter.'],
      ['Add a small day-and-time strip','The team can adjust the schedule without replacing the main message.']],
    ['The crowded menu repair','skills','Passersby saw lots of dishes but missed the afternoon pairing.','What will you test on the replacement sign?',
      ['Feature just the pairing and pickup time','The sign makes one offer visible at a glance.'],
      ['Show one pairing with a small menu link','The pairing stays clear, and interested visitors can still see the full menu.']]
  ],
  'message-test':[
    ['The tangled test','skills','The results moved, but three changes at once made it hard to tell which one helped.','How will you recover a useful comparison?',
      ['Test the headline with the original image and audience','You isolate the headline’s effect without throwing away what you learned about the broader launch.'],
      ['First run a small message comprehension check','A quick read with a few people can help you pick the headline worth testing next.']],
    ['The winning headline check','results','The new headline earned more responses while the image and audience stayed steady.','What should the team check before adopting it?',
      ['Check whether the responses fit the offer','The extra replies only help if they come from people who can use the offer.'],
      ['Repeat the comparison on a fresh sample','A second sample checks whether the gain holds up beyond the first test.']]
  ],
  'launch-capacity':[
    ['The full pickup window','tools','The cap kept the first hour manageable, but the earliest slots filled immediately.','What should the next run offer?',
      ['Open a quieter later window','Customers get another option without overloading the first hour.'],
      ['Offer a clear waitlist','The café sees extra demand without promising a pickup time it cannot meet.']],
    ['The queue recovery','contact','Demand exceeded the kitchen’s pace. Some customers are still waiting for an update.','What will you tell customers first?',
      ['Give a revised time and a cancellation option','Customers can decide whether to wait, and the café can plan for the orders that remain.'],
      ['Pause new orders and contact the queue in order','The team protects the existing queue and gives each waiting customer an update.']]
  ],
  'followup-owner':[
    ['The shared inbox rescue','tools','Everyone could see the inquiries, but two went unanswered because no one owned them.','How will you get those replies moving?',
      ['Assign owners and a deadline now','Each waiting customer has a point of contact and the team can check when they replied.'],
      ['Assign a duty owner for the whole shift','A single person can quickly clear the queue, but the role needs a clear handover.']],
    ['The escalation drill','experience','The owner replied on time. One unusual request still needed a decision from someone else.','What will you add to the handoff?',
      ['Name a backup for unusual requests','The team has a clear escalation path without guessing who can approve an exception.'],
      ['Set a time for the lead to review exceptions','The team can batch decisions, and customers still get a reliable next update.']]
  ]
};
