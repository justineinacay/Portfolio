/* Group secondary actions on narrow touchscreens without replacing existing game handlers. */
(() => {
  const media = matchMedia('(max-width: 650px) and (pointer: coarse)');
  // The phone header is icon-only; announce its actions clearly to screen readers.
  const journeyButton = document.querySelector('.compact-controls [data-ui="journey"]');
  if (journeyButton) {
    journeyButton.setAttribute('aria-label', 'Open journey and navigation');
    journeyButton.setAttribute('title', 'Journey');
  }
  const tools = document.querySelector('.town-play-tools');
  const details = tools?.querySelector('details');
  const menu = details?.querySelector('.town-play-menu');
  const cafe = tools?.querySelector('.town-cafe-entry');
  const scoutPause = tools?.querySelector('.town-scout-pause');
  const quick = tools?.querySelector('.town-quick-entry');
  const portfolio = document.querySelector('.portfolio-float-toggle');
  const summary = details?.querySelector('summary');
  if (!tools || !details || !menu || !cafe || !scoutPause || !quick || !portfolio || !summary) return;
  const originalParent = portfolio.parentNode;
  const originalNext = portfolio.nextSibling;
  let compact = false;

  function apply() {
    if (media.matches === compact) return;
    compact = media.matches;
    details.open = false;
    if (compact) {
      menu.prepend(cafe, quick);
      tools.append(portfolio);
      summary.textContent = 'Quests';
      summary.setAttribute('aria-label', 'Open quests and town activities');
    } else {
      tools.insertBefore(cafe, scoutPause.parentNode === tools ? scoutPause : details);
      tools.insertBefore(quick, details);
      if (originalNext && originalNext.parentNode === originalParent) originalParent.insertBefore(portfolio, originalNext);
      else originalParent.append(portfolio);
      summary.textContent = 'Town activities';
      summary.removeAttribute('aria-label');
    }
  }

  document.addEventListener('pointerdown', (event) => {
    if (compact && details.open && !details.contains(event.target)) details.open = false;
  }, true);
  window.addEventListener('jl-scene', () => { if (details.open) details.open = false; });
  media.addEventListener('change', apply);
  apply();
})();
