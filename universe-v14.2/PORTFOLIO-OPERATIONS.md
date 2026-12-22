# Portfolio operating guide
- Orbit uses exact commands for navigation, e.g. “Open Nexus”, “Take me to Constellation HQ”, “Show recruiter mode”, or “Return to the galaxy”. Other questions use the existing live AI with local fallback.
- Career mode is available in the Atlas. It presents verified portfolio roles and links the existing public résumé.
- Public-site previews are dated screenshots. Use the external link to visit the actual website; a reachable page is not proof of a production-ready app.
- The daily Catalogue Review workflow checks the existing catalogue and discovers public repositories from known owners. Results are a private-to-repository review artifact (public repo access rules apply); manually approve new records in catalogue.js and refresh the checked registry from the artifact. Removed projects do not return automatically.
- Visitor activity is optional, respects DNT/GPC and stores aggregate day/event/target counts only, with no persistent visitor IDs, questions or inquiry contents. Change the setting in Observatory. Cloudflare applies transient IP rate limiting. Counts are directional rather than unique visitors or reliable attribution. No public reporting endpoint exists.
- Authorized owner reporting: Cloudflare D1 → portfolio-visitor-intelligence → Console:
  `SELECT day,event,target,count FROM activity ORDER BY day DESC,count DESC;`
- Worker quotas: existing AI 60 calls/day and activity 1,000 events/day; rate limits also apply. Website remains usable when either service is unavailable.
