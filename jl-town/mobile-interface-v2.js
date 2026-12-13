/* JL Town mobile experience v2: reversible navigation without changing game mechanics. */
(() => {
  'use strict';
  const mq = matchMedia('(max-width: 650px) and (pointer: coarse)');
  const tools = document.querySelector('.town-play-tools');
  const details = tools?.querySelector('details');
  const menu = details?.querySelector('.town-play-menu');
  const summary = details?.querySelector('summary');
  const scout = tools?.querySelector('.town-scout-entry');
  const pause = tools?.querySelector('.town-scout-pause');
  const passport = document.querySelector('.compact-controls [data-plus="passport"]');
  const cafe = tools?.querySelector('.town-cafe-entry');
  const quick = tools?.querySelector('.town-quick-entry');
  const chat = document.querySelector('.agent-conversation-bubble .conversation-join');
  if (!tools || !details || !menu || !summary || !scout || !pause || !cafe || !quick) return;

  const nodes = [scout, pause, passport].filter(Boolean);
  const anchors = new Map(nodes.map(node => {
    const anchor = document.createComment('mobile-menu-original-position');
    node.parentNode.insertBefore(anchor, node);
    return [node, anchor];
  }));
  const missions = document.createElement('span');
  missions.className = 'mobile-menu-heading';
  missions.textContent = 'Your missions';
  const activities = document.createElement('span');
  activities.className = 'mobile-menu-heading';
  activities.textContent = 'Town activities';
  let mobile = false;

  function update() {
    if (mq.matches === mobile) return;
    mobile = mq.matches;
    details.open = false;
    if (mobile) {
      menu.prepend(missions, scout, pause, cafe, quick);
      if (passport) menu.append(passport);
      const firstActivity = menu.querySelector('[data-town-play="wave"]');
      if (firstActivity) menu.insertBefore(activities, firstActivity);
      summary.textContent = 'Explore Town';
      summary.setAttribute('aria-label', 'Explore quests and town activities');
      if (chat) chat.textContent = 'Join chat';
    } else {
      for (const [node, anchor] of anchors) {
        if (anchor.parentNode) anchor.parentNode.insertBefore(node, anchor.nextSibling);
      }
      missions.remove();
      activities.remove();
      summary.textContent = 'Town activities';
      summary.removeAttribute('aria-label');
      if (chat) chat.textContent = 'Join conversation';
    }
  }

  details.addEventListener('click', event => {
    if (mobile && event.target.closest('.town-play-menu button')) details.open = false;
  });
  document.addEventListener('keydown', event => {
    if (mobile && details.open && event.key === 'Escape') {
      details.open = false;
      summary.focus({preventScroll: true});
      event.preventDefault();
    }
  });
  mq.addEventListener('change', update);
  update();
})();
